@echo off
chcp 65001 >nul
title Like-DD - Emergency Fix
color 0C

echo ============================================
echo    EMERGENCY FIX - File Locked Issue
echo ============================================
echo.

echo [1/4] Killing all Node.js processes...
taskkill /F /IM node.exe >nul 2>&1
taskkill /F /IM Code.exe >nul 2>&1
taskkill /F /IM explorer.exe >nul 2>&1
start explorer.exe
echo.

echo [2/4] Clearing all cache folders...
if exist ".nuxt" rmdir /s /q ".nuxt" >nul 2>&1
if exist ".output" rmdir /s /q ".output" >nul 2>&1
if exist "node_modules\.cache" rmdir /s /q "node_modules\.cache" >nul 2>&1
if exist "dist" rmdir /s /q "dist" >nul 2>&1
echo.

echo [3/4] Recreating admin index file...
echo Creating backup of original file...
if exist "pages\admin\index.vue" copy "pages\admin\index.vue" "pages\admin\index.vue.backup" >nul 2>&1

echo Creating new admin index file...
(
echo ^<template^>
echo   ^<NuxtLayout name="admin"^>
echo     ^<div class="space-y-6"^>
echo       ^<h2^>Admin Dashboard^</h2^>
echo       ^<p^>Emergency fix applied - please refresh browser^</p^>
echo     ^</div^>
echo   ^</NuxtLayout^>
echo ^</template^>
echo.
echo ^<script setup lang="ts"^>
echo definePageMeta^({
echo   layout: false,
echo   middleware: 'admin'
echo }^)
echo ^</script^>
) > "pages\admin\index.vue"

echo.

echo [4/4] Complete!
echo.
echo ✅ Emergency fix applied!
echo.
echo Now run: npm run dev
echo.
pause
