/**
 * Environment configuration using dotenv
 */

import { LOCAL_ENV, API_URL, API_PORT, AUTH_DOMAIN, CLIENT_ID, WEATHERBIT_API_KEY } from '@env';

// Default values in case environment variables are undefined
const defaults = {
  LOCAL_ENV: false,
  API_URL: '',
  API_PORT: '',
  AUTH_DOMAIN: '',
  CLIENT_ID: '',
  WEATHERBIT_API_KEY: ''
};

// Use environment variables with fallbacks to defaults
const USE_LOCAL = LOCAL_ENV === 'true' || LOCAL_ENV === true;
const URL = API_URL || defaults.API_URL;
const PORT = API_PORT || defaults.API_PORT;
const AUTH = AUTH_DOMAIN || defaults.AUTH_DOMAIN;
const CLIENT = CLIENT_ID || defaults.CLIENT_ID;
const WEATHER_API = WEATHERBIT_API_KEY || defaults.WEATHERBIT_API_KEY;

// Configuration object
const config = {
  // Environment info
  ENV: USE_LOCAL ? 'local' : 'prod',
  
  // API endpoints
  API_URL: USE_LOCAL ? 'localhost' : URL,
  API_PORT: USE_LOCAL ? PORT : '5000',
  
  // Auth settings
  AUTH_DOMAIN: AUTH,
  CLIENT_ID: CLIENT,
  WEATHERBIT_API_KEY: WEATHER_API,
  
  // Helper methods
  getBaseUrl() {
    return `http://${this.API_URL}:${this.API_PORT}`;
  },
  
  getFetchOptions(method = 'GET', body = null, token = null) {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Origin': 'http://localhost:8081'
      }
    };
    
    if (body) options.body = JSON.stringify(body);
    if (token) options.headers['Authorization'] = `Bearer ${token}`;
    
    return options;
  }
};

// Display environment banner
if (config.ENV === 'local') {
  console.log('\n🚨🚨🚨 ATTENTION 🚨🚨🚨');
  console.log('⚠️⚠️⚠️ RUNNING IN LOCAL MODE ⚠️⚠️⚠️');
} else {
  console.log('\n🚨🚨🚨 ATTENTION 🚨🚨🚨');
  console.log('✅✅✅ RUNNING IN PRODUCTION MODE ✅✅✅');
}
console.log()
console.log(`🔗 API SERVER: ${config.API_URL}:${config.API_PORT}\n`);

export default config; 