module.exports = function (api) {
  api.cache(true);
  // Get the environment from APP_ENV or default to 'prod'
  const appEnv = process.env.APP_ENV || 'prod';
  console.log(`Using environment: ${appEnv}`);
  
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module:react-native-dotenv',
        {
          moduleName: '@env',
          path: `.env.${appEnv}`,
          blacklist: null,
          whitelist: null,
          safe: false,
          allowUndefined: true,
        },
      ],
    ],
  };
};
