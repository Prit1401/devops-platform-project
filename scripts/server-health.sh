#!/bin/bash

printf "\n===== SERVER HEALTH REPORT =====\n"

printf "\nHostname: "
hostname

printf "\nMemory Usage:\n"
free -h

printf "\nDisk Usage:\n"
df -h /

printf "\nSSH Service Status:\n"
systemctl is-active ssh

printf "\n===== HEALTH CHECK COMPLETED =====\n"

