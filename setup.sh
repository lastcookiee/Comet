#!/bin/bash

# Comet Video Editor - Development Setup Script

echo "🚀 Setting up Comet Video Editor..."
echo "=================================="

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ and try again."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if MongoDB is running
if ! pgrep -x "mongod" > /dev/null; then
    echo "⚠️ MongoDB doesn't appear to be running. Please start MongoDB and try again."
    echo "   Start MongoDB with: mongod"
fi

# Check if FFmpeg is installed
if ! command -v ffmpeg &> /dev/null; then
    echo "⚠️ FFmpeg is not installed. Video processing will not work without it."
    echo "   Install FFmpeg:"
    echo "   - Windows: Download from https://ffmpeg.org/download.html"
    echo "   - macOS: brew install ffmpeg"
    echo "   - Linux: sudo apt install ffmpeg"
fi

# Create environment files if they don't exist
echo ""
echo "📝 Setting up environment files..."

# Backend environment
if [ ! -f "backend/.env" ]; then
    cp backend/.env.example backend/.env
    echo "✅ Created backend/.env from template"
    echo "⚠️ Please edit backend/.env with your actual credentials"
else
    echo "✅ Backend .env file already exists"
fi

# Frontend environment
if [ ! -f "frontend/.env.local" ]; then
    cat > frontend/.env.local << EOL
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your-stripe-publishable-key
EOL
    echo "✅ Created frontend/.env.local"
    echo "⚠️ Please edit frontend/.env.local with your Stripe publishable key"
else
    echo "✅ Frontend .env.local file already exists"
fi

# Install backend dependencies
echo ""
echo "📦 Installing backend dependencies..."
cd backend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Backend dependencies installed successfully"
else
    echo "❌ Failed to install backend dependencies"
    exit 1
fi

# Install frontend dependencies
echo ""
echo "📦 Installing frontend dependencies..."
cd ../frontend
npm install
if [ $? -eq 0 ]; then
    echo "✅ Frontend dependencies installed successfully"
else
    echo "❌ Failed to install frontend dependencies"
    exit 1
fi

cd ..

echo ""
echo "🎉 Setup complete!"
echo "=================="
echo ""
echo "Next steps:"
echo "1. Edit backend/.env with your actual credentials:"
echo "   - MongoDB URI"
echo "   - JWT secret"
echo "   - Email settings (Gmail recommended)"
echo "   - Stripe keys"
echo "   - AWS S3 credentials"
echo ""
echo "2. Start the development servers:"
echo "   Backend:  cd backend && npm run dev"
echo "   Frontend: cd frontend && npm run dev"
echo ""
echo "3. Access the application:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:5000"
echo ""
echo "📚 For detailed setup instructions, see README.md"
echo ""
echo "Happy coding! 🎬✨"
