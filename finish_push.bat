@echo off
echo --- GIT ADD --- > finish_log.txt
git add README.md >> finish_log.txt 2>&1
echo. >> finish_log.txt
echo --- GIT COMMIT --- >> finish_log.txt
git commit -m "Resolve merge conflict" >> finish_log.txt 2>&1
echo. >> finish_log.txt
echo --- GIT PUSH --- >> finish_log.txt
git push -u origin main >> finish_log.txt 2>&1
