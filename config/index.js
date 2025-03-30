// Simple, direct config without dynamic imports
const config = {
  // Set values from environment variables with fallbacks to direct values
  WEATHERBIT_API_KEY: process.env.WEATHERBIT_API_KEY,
  API_URL: process.env.API_URL,
  API_PORT: process.env.API_PORT,
  AUTH_DOMAIN: process.env.AUTH_DOMAIN,
  CLIENT_ID: process.env.CLIENT_ID,
  ENV: process.env.ENV,
  
  // Debug info to display current endpoint status
  debug: {
    testEndpoint: async function() {
      const baseUrl = this.getBaseUrl();
      console.log(`Testing server at: ${baseUrl}`);
      
      try {
        // Test with fetch directly
        const response = await fetch(`${baseUrl}/api/ping`, {
          method: 'GET',
          mode: 'no-cors', // Try no-cors mode for testing
        });
        
        console.log('Direct fetch response:', response);
        return `Status: ${response.status || 'Unknown'}`;
      } catch (error) {
        console.error('Server test failed:', error);
        
        // Try checking if the domain resolves
        try {
          const response = await fetch(`http://thunderbuddy.ddns.net:8080/simple-test.txt`, {
            method: 'GET',
            mode: 'no-cors'
          });
          console.log('Alternative domain test:', response);
          return `Alternative status: ${response.status || 'Unknown'}`;
        } catch (altError) {
          console.error('Alternative test failed:', altError);
          return `Error: ${error.message}`;
        }
      }
    }
  },
  
  // Helper for API base URL construction
  getBaseUrl() {
    // Always use HTTP since backend only supports HTTP
    return `http://${this.API_URL}:${this.API_PORT}`;
  },
  
  // Fetch options that will work with the backend CORS config
  getFetchOptions(method = 'GET', body = null, token = null) {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:8081' // Match an origin allowed in backend CORS
      }
    };
    
    if (body) {
      options.body = JSON.stringify(body);
    }
    
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }
    
    return options;
  }
};

// Log configuration for debugging
console.log('Config loaded with API base URL:', config.getBaseUrl());
console.log('Environment:', config.ENV);
console.log('API URL:', config.API_URL);
console.log('API PORT:', config.API_PORT);

export default config; 