@echo off
echo --- GIT VERSION --- > git_output.txt
git --version >> git_output.txt 2>&1
echo. >> git_output.txt
echo --- GIT STATUS --- >> git_output.txt
git status >> git_output.txt 2>&1
echo. >> git_output.txt
echo --- GIT REMOTE --- >> git_output.txt
git remote -v >> git_output.txt 2>&1
echo. >> git_output.txt
echo --- GIT LOG --- >> git_output.txt
git log -1 >> git_output.txt 2>&1
