# Tarefa 1 – Template Zabbix (Grupo 4 – Samba / Documenta)

Arquivo: `template_grupo4_samba.yaml` (formato Zabbix 6.4, importa também no 7.0).

## Conteúdo do template
| Aplicação (tag) | Itens | Triggers | Gráfico |
|---|---|---|---|
| Disco | `vfs.fs.size[/,free]`, `[/,used]`, `[/,total]`, `[/,pused]` (%) | **Alta**: usado > 50% e ≤ 60% · **Desastre**: usado > 60% | Disco / (livre, usado, total) |
| CPU | `system.cpu.util` | **Alta**: média 1 min > 30% | CPU (utilização) |
| Memória | `vm.memory.size[total]`, `[available]`, `vm.memory.utilization` | **Alta**: média 1 min > 30% | Memória (total, livre) |
| Serviço | `proc.num[smbd]`, `net.tcp.service[tcp,,445]` | **Desastre**: `proc.num[smbd]=0` | Serviço smbd |

As triggers de Disco, CPU e Memória usam limites baixos de propósito, para forçar as notificações na demonstração. A trigger de serviço já fica pronta para a Tarefa 6.

## Como importar
1. Zabbix Web → **Data collection → Templates → Import** → escolher o YAML → **Import**.
2. **Data collection → Hosts → Create host** (ou editar um existente) na máquina **que roda o Samba**. Ela **não pode ser** a máquina do Zabbix Server.
   - Interface: Agent, IP da máquina Samba, porta 10050.
   - Templates: `Template Grupo 4 - Samba (Documenta)`.
   - Groups: qualquer grupo existente (ex.: `Linux servers`).
3. Na máquina Samba: `sudo apt install zabbix-agent` e em `/etc/zabbix/zabbix_agentd.conf` ajustar `Server=<IP do Zabbix>`, `ServerActive=<IP do Zabbix>` e `Hostname=<mesmo nome do host no Zabbix>`. Depois `sudo systemctl restart zabbix-agent`.
4. Aguardar 1–2 min e conferir **Monitoring → Latest data** e a bolinha **ZBX** verde.

## Pontos de atenção
- No `docker-compose.yml` do material o agente roda em container no mesmo host do Server. Isso **não vale** para a Tarefa 1: o host monitorado precisa ser outra máquina (VM/WSL/outro PC) com Samba.
- O nome do processo é `smbd` (Ubuntu/Debian). Em outras distros pode ser `smb`; ajustar a chave `proc.num[...]` se for o caso.
- Prints para o **Registro de Execução**: tela do template (itens/triggers/gráficos), host com template vinculado, ZBX verde e Latest data com valores.

---
# Tarefa 2 – Ação via Telegram (configurada)
Ação: **"Grupo 4 - Samba: notificar Telegram (problema e recuperacao)"**, condição *Host = Samba-Documenta*, com operação de **problema** e de **recuperação** enviando mensagem ao usuário `Admin` pelo tipo de mídia **Telegram** (nativo do Zabbix 6.4).

Faltam só 2 dados reais (hoje estão como marcadores):
1. **Token do bot:** Telegram → `@BotFather` → `/newbot` → copiar o token. Colar em *Alerts → Media types → Telegram → Token*.
2. **Chat ID:** mandar uma mensagem ao bot (ou colocá-lo num grupo) e abrir `https://api.telegram.org/bot<TOKEN>/getUpdates` para ler `chat.id`. Colar em *Users → Admin → Media → Telegram → Send to*.

Validação feita: ao surgir um problema, a ação disparou e o Zabbix tentou enviar (alerta com erro `Sending failed: Not Found`, esperado com token falso). Com o token real a mensagem chega.
