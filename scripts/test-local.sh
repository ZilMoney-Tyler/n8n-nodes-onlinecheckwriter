#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 OnlineCheckWriter n8n Node - Local Testing Setup${NC}"
echo "=================================================="

# Check if we're in the right directory
if [ ! -f "package.json" ]; then
    echo -e "${RED}❌ Error: package.json not found. Are you in the n8n-nodes-onlinecheckwriter directory?${NC}"
    exit 1
fi

# Build the node
echo -e "\n${YELLOW}📦 Building the node...${NC}"
npm run build
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Build failed! Please fix errors above.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Build successful!${NC}"

# Create global link
echo -e "\n${YELLOW}🔗 Creating npm link...${NC}"
npm link
echo -e "${GREEN}✅ Node linked globally${NC}"

# Find n8n installation
echo -e "\n${YELLOW}🔍 Looking for n8n installation...${NC}"
N8N_PATH=$(which n8n)
if [ -z "$N8N_PATH" ]; then
    echo -e "${RED}❌ n8n not found. Please install n8n first:${NC}"
    echo "  npm install -g n8n"
    exit 1
fi
echo -e "${GREEN}✅ Found n8n at: $N8N_PATH${NC}"

# Link to n8n
echo -e "\n${YELLOW}🔗 Linking to n8n...${NC}"
cd $(npm root -g)/n8n
npm link n8n-nodes-onlinecheckwriter
cd - > /dev/null
echo -e "${GREEN}✅ Node linked to n8n${NC}"

# Create test credentials file
echo -e "\n${YELLOW}📝 Creating test environment file...${NC}"
cat > .env.test << 'EOF'
# OnlineCheckWriter Test Credentials
OCW_API_KEY_SANDBOX=your_sandbox_api_key_here
OCW_API_KEY_PRODUCTION=your_production_api_key_here
OCW_TEST_BANK_ACCOUNT_ID=your_test_bank_account_id

# Test Data
TEST_PAYEE_NAME=Test Payee
TEST_PAYEE_EMAIL=test@example.com
TEST_CHECK_AMOUNT=100.00
EOF
echo -e "${GREEN}✅ Created .env.test - Please add your API keys${NC}"

echo -e "\n${GREEN}🎉 Setup complete! To start testing:${NC}"
echo "  1. Add your API keys to .env.test"
echo "  2. Run: n8n start"
echo "  3. Go to http://localhost:5678"
echo "  4. Create a new workflow and add the OnlineCheckWriter node"
echo ""
echo -e "${YELLOW}💡 Tip: Use the sandbox environment for testing!${NC}"