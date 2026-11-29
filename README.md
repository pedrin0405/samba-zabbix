# Monitoramento de Samba com Zabbix – Grupo 4

Trabalho final (G2) de **Administração e Gerência de Redes** – ULBRA.
Cenário do Grupo 4: **compartilhamento de documentos com Samba** (empresa fictícia *Documenta*), monitorado pelo **Zabbix 6.4**.

## Integrantes
- Pedro Augusto Silva
- Guilherme Motta
- Werner
- Karyta
- João

## O que o projeto entrega
| Tarefa | Descrição | Situação |
|---|---|---|
| 1 | Template Zabbix (itens, triggers e gráficos) vinculado a um host Samba | Pronto e validado por importação |
| 2 | Ação de notificação pelo Telegram (problema e recuperação) | Configurada; falta token do bot e chat ID |
| 3 | Monitoramento de disco (livre, usado, total; triggers Alta e Desastre; gráfico) | Incluída no template |
| 4 | Monitoramento de CPU (trigger Alta > 30% por 1 min; gráfico) | Incluída no template |
| 5 | Monitoramento de memória (total, livre, utilização; trigger Alta > 30% por 1 min; gráfico) | Incluída no template |
| 6 | Monitoramento do serviço `smbd`, ação de restart remoto e simulação de falha | Item e trigger prontos; restart automático pendente |

Também fazem parte da entrega o **Registro de Execução do Projeto** (diário de bordo) e a apresentação, em 01/12.

## Estrutura do repositório
```
doc/material-aula/              Slides da Aula 13 e material de apoio (instalação do Zabbix)
zabbix/
  template_grupo4_samba.yaml    Template para importar no Zabbix (formato 6.4)
  samba-host/                   Container de teste: Ubuntu 22.04 com Samba + agente Zabbix
  docker-compose.validacao.yml  Ambiente descartável (Zabbix 6.4 + host Samba)
  TAREFA-1-LEIA-ME.md           Guia detalhado das tarefas 1 e 2
```

## Conteúdo do template
| Aplicação | Itens | Triggers |
|---|---|---|
| Disco | `vfs.fs.size[/,free]`, `[/,used]`, `[/,total]`, `[/,pused]` | Alta: uso > 50% e ≤ 60% · Desastre: uso > 60% |
| CPU | `system.cpu.util` | Alta: média de 1 min > 30% |
| Memória | `vm.memory.size[total]`, `[available]`, `[pused]` | Alta: média de 1 min > 30% |
| Serviço | `proc.num[smbd]`, `net.tcp.service[tcp,,445]` | Desastre: `smbd` parado |

Os limites são baixos de propósito, para forçar as notificações na demonstração (em produção seriam 80–90%).

## Como reproduzir

### 1. Ambiente de teste (opcional, em Docker)
```bash
cd zabbix
docker compose -f docker-compose.validacao.yml up -d --build
```
- Interface web: http://127.0.0.1:8081 (login `Admin` / `zabbix`).
- Host Samba de teste: container `samba-documenta`, compartilhamento `documentos`, usuário `usuario` / senha `senha123`.
- Para remover tudo: `docker compose -f docker-compose.validacao.yml down -v`.

### 2. Importar o template
Em **Data collection → Templates → Import**, selecione `zabbix/template_grupo4_samba.yaml`.

### 3. Criar o host monitorado
Em **Data collection → Hosts → Create host**, na máquina que roda o Samba (que **não pode** ser a do Zabbix Server):
- Interface do tipo Agent, com o IP da máquina e a porta 10050.
- Template: `Template Grupo 4 - Samba (Documenta)`.

No Samba, instale o agente (`sudo apt install zabbix-agent`) e ajuste `Server`, `ServerActive` e `Hostname` em `/etc/zabbix/zabbix_agentd.conf`.

### 4. Notificações no Telegram
1. Crie um bot com o `@BotFather` e copie o token.
2. Em **Alerts → Media types → Telegram**, preencha o campo `Token`.
3. Descubra o chat ID em `https://api.telegram.org/bot<TOKEN>/getUpdates`.
4. Em **Users → Admin → Media**, informe o chat ID no campo *Send to*.

## Observações
- A ação de Telegram está criada com marcadores no lugar do token e do chat ID. Sem os dados reais, o Zabbix tenta enviar e registra a falha.
- Se o processo do Samba não se chamar `smbd` na distribuição usada, ajuste a chave `proc.num[...]` no template.
- O `docker-compose.yml` da aula coloca o agente no mesmo host do Server. Para o trabalho, o host monitorado precisa ser outra máquina.
