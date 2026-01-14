@echo off
echo --- PULL --- > fix_push_log.txt
git pull origin main --no-rebase >> fix_push_log.txt 2>&1
echo. >> fix_push_log.txt

echo --- ADD --- >> fix_push_log.txt
git add . >> fix_push_log.txt 2>&1
echo. >> fix_push_log.txt

echo --- COMMIT --- >> fix_push_log.txt
git commit -m "Deployment config: CORS updates, logging, and guides" >> fix_push_log.txt 2>&1
echo. >> fix_push_log.txt

echo --- PUSH --- >> fix_push_log.txt
git push origin main >> fix_push_log.txt 2>&1
