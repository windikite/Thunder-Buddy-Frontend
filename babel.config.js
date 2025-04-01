module.exports = function (api) {
  api.cache(true);
  
  // Get the environment from APP_ENV (for logging only)
  const appEnv = process.env.APP_ENV || 'prod';
  const isTest = process.env.NODE_ENV === 'test';
  console.log(`⚙️ Babel config using environment: ${appEnv}, isTest: ${isTest}`);
  
  // Don't use react-native-dotenv plugin in test environment to avoid transformation errors
  const plugins = [];
  
  if (!isTest) {
    plugins.push(["module:react-native-dotenv", {
      "moduleName": "@env",
      "path": ".env",
      "safe": false,
      "allowUndefined": true
    }]);
  }
  
  return {
    presets: ['babel-preset-expo'],
    plugins
  };
};
