# Thunder Buddy Environment Configuration

The Thunder Buddy application can run in two environments:
- **Local Environment**: For development, connecting to a local backend server
- **Production Environment**: For production use, connecting to the deployed backend

## How to Switch Environments

### Method 1: Using the .env File (Recommended)

1. Locate the `.env` file in the project root directory:
   ```
   thunder-buddy-frontend/.env
   ```

2. Edit the `LOCAL_ENV` variable:
   ```
   # For local development:
   LOCAL_ENV=true
   
   # For production:
   LOCAL_ENV=false
   ```

3. Save the file and restart the application.

### Method 2: Using NPM Scripts

You can also use the predefined npm scripts without modifying the .env file:

```bash
# Start in local environment
npm run web:local     # Web
npm run ios:local     # iOS
npm run android:local # Android

# Start in production environment
npm run web:prod      # Web
npm run ios:prod      # iOS
npm run android:prod  # Android

# Production is also the default
npm run web           # Same as web:prod
npm run start         # Same as start:prod
```

## How to Verify Current Environment

When starting the application, you'll see one of these console messages:

```
⚠️⚠️⚠️ RUNNING IN LOCAL MODE ⚠️⚠️⚠️
🔗 API SERVER: localhost:5001
```

OR

```
✅✅✅ RUNNING IN PRODUCTION MODE ✅✅✅
🔗 API SERVER: thunderbuddy.ddns.net:5000
```

The local environment will also display a warning banner at the top of the app interface.

## Troubleshooting

If environment changes aren't taking effect:

1. Ensure Metro bundler is restarted: `npm start -- --clear`
2. Check the `.env` file format (no spaces around the equals sign)
3. Verify that react-native-dotenv is properly configured in babel.config.js 