@echo off
echo --- GIT ADD --- > push_log.txt
git add . >> push_log.txt 2>&1
echo. >> push_log.txt

echo --- GIT COMMIT --- >> push_log.txt
git commit -m "Initial commit" >> push_log.txt 2>&1
echo. >> push_log.txt

echo --- GIT PUSH --- >> push_log.txt
git push -u origin main >> push_log.txt 2>&1
echo. >> push_log.txt
