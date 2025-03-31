// Mock the @env module for Jest tests
jest.mock("@env", () => ({
  LOCAL_ENV: "false",
  API_URL: "test-api.example.com",
  API_PORT: "3000",
  AUTH_DOMAIN: "auth.example.com",
  CLIENT_ID: "test-client-id-12345",
  WEATHERBIT_API_KEY: "test-weather-api-key",
}));

// Mock app/config.js for tests that import directly
jest.mock("./app/config", () => ({
  ENV: "test",
  API_URL: "localhost",
  API_PORT: "3000",
  AUTH_DOMAIN: "auth.example.com",
  CLIENT_ID: "test-client-id-12345",
  WEATHERBIT_API_KEY: "test-weather-api-key",
  getBaseUrl: () => "http://localhost:3000",
  getFetchOptions: (method = "GET", body = null, token = null) => {
    const options = {
      method,
      headers: {
        "Content-Type": "application/json",
        Origin: "http://localhost:8081",
      },
    };
    if (body) options.body = JSON.stringify(body);
    if (token) options.headers["Authorization"] = `Bearer ${token}`;
    return options;
  },
})); 