FROM ubuntu:22.04
ENV DEBIAN_FRONTEND=noninteractive
RUN apt-get update && apt-get install -y samba zabbix-agent procps && rm -rf /var/lib/apt/lists/*
RUN useradd -m -s /usr/sbin/nologin usuario && printf 'senha123\nsenha123\n' | smbpasswd -a -s usuario \
 && mkdir -p /srv/documentos && echo "Documento editavel - Documenta" > /srv/documentos/relatorio.txt \
 && chown -R usuario:usuario /srv/documentos && chmod 770 /srv/documentos
COPY smb.conf /etc/samba/smb.conf
COPY entrypoint.sh /entrypoint.sh
RUN chmod +x /entrypoint.sh
EXPOSE 445 10050
ENTRYPOINT ["/entrypoint.sh"]
