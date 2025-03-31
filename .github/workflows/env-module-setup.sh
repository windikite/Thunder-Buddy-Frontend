#!/bin/bash

# Create @env directory
mkdir -p node_modules/@env

# Create index.js file with mock exports
cat > node_modules/@env/index.js << 'EOL'
// Mock environment variables for ESLint resolution
module.exports = {
  LOCAL_ENV: "false",
  API_URL: "",
  API_PORT: "",
  AUTH_DOMAIN: "",
  CLIENT_ID: "",
  WEATHERBIT_API_KEY: ""
};
EOL

echo "Created @env module for ESLint"