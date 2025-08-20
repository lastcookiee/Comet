@echo off
echo 🚀 Setting up Comet Video Editor...
echo ==================================

:: Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js 18+ and try again.
    pause
    exit /b 1
)

echo ✅ Node.js version:
node --version

:: Check if MongoDB is running (Windows)
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe" >NUL
if %errorlevel% neq 0 (
    echo ⚠️ MongoDB doesn't appear to be running. Please start MongoDB and try again.
    echo    Start MongoDB with: mongod
)

:: Check if FFmpeg is installed
ffmpeg -version >nul 2>&1
if %errorlevel% neq 0 (
    echo ⚠️ FFmpeg is not installed. Video processing will not work without it.
    echo    Download FFmpeg from https://ffmpeg.org/download.html and add to PATH
)

echo.
echo 📝 Setting up environment files...

:: Backend environment
if not exist "backend\.env" (
    copy "backend\.env.example" "backend\.env"
    echo ✅ Created backend\.env from template
    echo ⚠️ Please edit backend\.env with your actual credentials
) else (
    echo ✅ Backend .env file already exists
)

:: Frontend environment
if not exist "frontend\.env.local" (
    echo NEXT_PUBLIC_API_URL=http://localhost:5000 > "frontend\.env.local"
    echo NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key >> "frontend\.env.local"
    echo ✅ Created frontend\.env.local
    echo ⚠️ Please edit frontend\.env.local with your Stripe publishable key
) else (
    echo ✅ Frontend .env.local file already exists
)

:: Install backend dependencies
echo.
echo 📦 Installing backend dependencies...
cd backend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install backend dependencies
    pause
    exit /b 1
)
echo ✅ Backend dependencies installed successfully

:: Install frontend dependencies
echo.
echo 📦 Installing frontend dependencies...
cd ..\frontend
call npm install
if %errorlevel% neq 0 (
    echo ❌ Failed to install frontend dependencies
    pause
    exit /b 1
)
echo ✅ Frontend dependencies installed successfully

cd ..

echo.
echo 🎉 Setup complete!
echo ==================
echo.
echo Next steps:
echo 1. Edit backend\.env with your actual credentials:
echo    - MongoDB URI
echo    - JWT secret
echo    - Email settings (Gmail recommended)
echo    - Stripe keys
echo    - AWS S3 credentials
echo.
echo 2. Start the development servers:
echo    Backend:  cd backend ^&^& npm run dev
echo    Frontend: cd frontend ^&^& npm run dev
echo.
echo 3. Access the application:
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:5000
echo.
echo 📚 For detailed setup instructions, see README.md
echo.
echo Happy coding! 🎬✨
pause
