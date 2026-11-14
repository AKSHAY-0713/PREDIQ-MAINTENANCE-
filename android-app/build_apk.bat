@echo off
echo ========================================================
echo   MACHINA AI - Android APK Build Utility
echo ========================================================
echo.

:: Check for Java
where java >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Java JDK is not installed or not in your PATH.
    echo Please install OpenJDK 17 or Android Studio from:
    echo   https://developer.android.com/studio
    echo.
    echo Once installed, reopen this script to build the APK.
    pause
    exit /b 1
)

echo [1/3] Java detected. Setting up Gradle build...
if exist "gradlew.bat" (
    echo [2/3] Building Debug APK using Gradle Wrapper...
    call gradlew.bat assembleDebug
    if %ERRORLEVEL% EQU 0 (
        echo.
        echo ========================================================
        echo [SUCCESS] APK compiled successfully!
        echo Output path: app\build\outputs\apk\debug\app-debug.apk
        echo ========================================================
    ) else (
        echo [ERROR] Build failed. Please ensure Android SDK is installed.
    )
) else (
    echo [ERROR] gradlew.bat not found in current folder.
)

pause
