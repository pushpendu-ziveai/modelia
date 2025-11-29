#!/bin/bash

# AI Studio - Quick Setup Script

set -e

echo "🚀 Setting up AI Studio..."

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js version
echo -e "${BLUE}Checking Node.js version...${NC}"
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${YELLOW}Warning: Node.js 18+ is recommended. You have $(node -v)${NC}"
fi

# Install root dependencies
echo -e "${BLUE}Installing root dependencies...${NC}"
npm install

# Setup backend
echo -e "${BLUE}Setting up backend...${NC}"
cd backend
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating backend .env file...${NC}"
    cp .env.example .env
fi
npm install
cd ..

# Setup frontend
echo -e "${BLUE}Setting up frontend...${NC}"
cd frontend
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating frontend .env file...${NC}"
    cp .env.example .env
fi
npm install
cd ..

# Setup E2E tests
echo -e "${BLUE}Setting up E2E tests...${NC}"
cd e2e
npm install
npx playwright install chromium
cd ..

echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo -e "${BLUE}To start the application:${NC}"
echo -e "  ${GREEN}npm run dev${NC}         # Start both frontend and backend"
echo ""
echo -e "${BLUE}Or start individually:${NC}"
echo -e "  ${GREEN}cd backend && npm run dev${NC}"
echo -e "  ${GREEN}cd frontend && npm run dev${NC}"
echo ""
echo -e "${BLUE}To run tests:${NC}"
echo -e "  ${GREEN}cd backend && npm test${NC}      # Backend tests"
echo -e "  ${GREEN}cd frontend && npm test${NC}     # Frontend tests"
echo -e "  ${GREEN}cd e2e && npm run test:e2e${NC}  # E2E tests"
echo ""
echo -e "${BLUE}Application URLs:${NC}"
echo -e "  Frontend: ${GREEN}http://localhost:3000${NC}"
echo -e "  Backend:  ${GREEN}http://localhost:3001${NC}"
echo ""
echo -e "${GREEN}Happy coding! 🎨${NC}"
