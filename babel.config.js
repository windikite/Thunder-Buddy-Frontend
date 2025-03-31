module.exports = function (api) {
  api.cache(true);
  
  // Get the environment from APP_ENV (for logging only)
  const appEnv = process.env.APP_ENV || 'prod';
  console.log(`⚙️ Babel config using environment: ${appEnv}`);
  
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      ["module:react-native-dotenv", {
        "moduleName": "@env",
        "path": ".env",
        "safe": false,
        "allowUndefined": true
      }]
    ]
  };
};
