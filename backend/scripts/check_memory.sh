#!/bin/bash
# @name: Check Memory
# @description: Displays free memory and the top 10 processes consuming RAM

echo "=================================================="
echo "        SYSTEM MEMORY USAGE (Free & Used)         "
echo "=================================================="
free -h
echo ""
echo "=================================================="
echo "        TOP 10 MEMORY CONSUMING PROCESSES         "
echo "=================================================="
# Use ps to grab the top memory consumers, sorted by %mem descending. 
# We use awk to format it into a neat table.
ps -eo pid,user,%mem,rss,comm --sort=-%mem | head -n 11 | awk '{
  if (NR==1) {
    printf "%-8s %-12s %-6s %-10s %s\n", "PID", "USER", "%MEM", "RAM(KB)", "COMMAND"
    print "--------------------------------------------------"
  } else {
    printf "%-8s %-12s %-6s %-10s %s\n", $1, $2, $3, $4, $5
  }
}'
echo "=================================================="
