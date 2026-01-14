@echo off
echo --- GIT PULL --- > pull_log.txt
git pull origin main --allow-unrelated-histories >> pull_log.txt 2>&1
echo. >> pull_log.txt

echo --- GIT PUSH --- >> pull_log.txt
git push -u origin main >> pull_log.txt 2>&1
echo. >> pull_log.txt
