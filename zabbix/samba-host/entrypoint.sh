#!/bin/sh
mkdir -p /run/zabbix /var/log/zabbix && chown zabbix:zabbix /run/zabbix /var/log/zabbix
sed -i -e 's/^Server=.*/Server=0.0.0.0\/0/' -e 's/^ServerActive=.*/ServerActive=zabbix-server/' -e 's/^Hostname=.*/Hostname=Samba-Documenta/' /etc/zabbix/zabbix_agentd.conf
sed -i 's/^LogFile=.*/LogFile=\/var\/log\/zabbix\/zabbix_agentd.log/' /etc/zabbix/zabbix_agentd.conf
zabbix_agentd -c /etc/zabbix/zabbix_agentd.conf
smbd -D
exec tail -f /dev/null
