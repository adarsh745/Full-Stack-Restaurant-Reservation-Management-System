@echo off
echo --- STATUS --- > git_diag.txt
git status >> git_diag.txt 2>&1
echo. >> git_diag.txt

echo --- LOG --- >> git_diag.txt
git log -n 3 >> git_diag.txt 2>&1
echo. >> git_diag.txt

echo --- PUSH --- >> git_diag.txt
git push origin main >> git_diag.txt 2>&1
