# ThunderBuddyFrontend

ThunderBuddyFrontend is an Expo-based React Native application that provides a simple login and home screen. It uses React Navigation for manual routing, React Native Paper for UI components, and NativeWind for Tailwind CSS styling.

![ThunderBuddyFrontend Mockup](ThunderBuddyFrontendMockup.png)

## Features

- **Login & Home Screens**: A login screen that simulates authentication (using a fake API) and a home screen that greets the user.
- **Manual Routing with React Navigation**: Uses a native stack navigator to manage screen transitions.
- **Context API for State Management**: Manages user state (username) with React's Context API.
- **Tailwind Styling via NativeWind**: Applies utility-first styling using NativeWind, which integrates Tailwind CSS classes into React Native.

## Environment Configuration

Thunder Buddy supports two environments:
- Local (development)
- Production

To switch between environments, edit the LOCAL_ENV variable in the `.env` file:
```
# For local development:
LOCAL_ENV=true

# For production:
LOCAL_ENV=false
```

For detailed instructions, see [ENVIRONMENT.md](./ENVIRONMENT.md).

## Getting Started

Follow these instructions to clone the repository and set up the project for local development.

### Prerequisites

- [Node.js](https://nodejs.org/) (v20 recommended)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Expo CLI](https://docs.expo.dev/workflow/expo-cli/) (use `npx expo` to run commands locally; avoid using the legacy global expo-cli)

### Installation

1. **Clone the Repository**

```bash
git clone <repository-url>
cd ThunderBuddyFrontend
```

2. **Install Dependencies**

   Using npm:

   ```bash
   npm install
   ```

   Or using yarn:

   ```bash
   yarn install
   ```

3. **Set Up Tailwind (NativeWind)**

   Make sure you have the following configuration files in your project root:

   **babel.config.js**

   ```js
   module.exports = function (api) {
     api.cache(true);
     return {
       presets: ['babel-preset-expo'],
       plugins: ['nativewind/babel'],
     };
   };
   ```

   **tailwind.config.js**

   ```js
   /** @type {import('tailwindcss').Config} */
   module.exports = {
     content: [
       './App.{js,jsx,ts,tsx}',
       './components/**/*.{js,jsx,ts,tsx}',
       './screens/**/*.{js,jsx,ts,tsx}',
     ],
     theme: {
       extend: {},
     },
     plugins: [],
   };
   ```

   **postcss.config.js**

   ```js
   module.exports = {
     plugins: {
       tailwindcss: {},
       autoprefixer: {},
     },
   };
   ```

4. **Run the Project**

   You can run the app in different environments:

   ```bash
   # Run with production environment (default)
   npm start
   # or
   npm run start:prod

   # Run with local development environment
   npm run start:local
   ```

   The app supports two environments:
   - **prod**: Uses thunderbuddy.ddns.net as the API server (default)
   - **local**: Uses localhost for local development

   Environment configurations are stored in `.env.prod` and `.env.local` files.

5. **Custom Environment Setup**

   The app uses a centralized configuration system:
   
   - Environment variables are loaded from `.env.prod` or `.env.local` based on the `APP_ENV` variable
   - The config module (`config/index.js`) provides a unified interface for all configuration values
   - Environment-specific overrides are applied based on the current environment

   To modify environment settings:
   1. Edit the appropriate `.env.*` file
   2. Access values in your code using the config module:
   
   ```javascript
   import config from '../config';
   
   // Get API URL with proper protocol
   const apiUrl = config.getBaseUrl();
   
   // Use environment variables
   const apiKey = config.WEATHERBIT_API_KEY;
   ```

## Project Structure

```
ThunderBuddyFrontend/
├── App.js
├── package.json
├── babel.config.js
├── tailwind.config.js
├── postcss.config.js
├── app/
│   └── components/
│       ├── Home.js
│       └── LogIn.js
├── context/
│   └── UserContext.jsx
├── assets/
│   └── images/
│       ├── icon.png
│       ├── adaptive-icon.png
│       ├── splash-icon.png
│       └── favicon.png  (optional – if not provided, remove favicon reference in app.json)
└── ThunderBuddyFrontendMockup.png
```

## Troubleshooting

- **Favicon Error on Web**:  
  If you encounter an error related to a missing favicon, either add a favicon image at `./assets/images/favicon.png` or remove the "favicon" property from your Expo configuration.

- **Clearing Cache**:  
  If unexpected behavior occurs, try restarting with a clear cache:
  ```bash
  npx expo start -c
  ```

## Learn More

- [Expo Documentation](https://docs.expo.dev/)
- [React Navigation Documentation](https://reactnavigation.org/)
- [NativeWind Documentation](https://www.nativewind.dev/)
- [Tailwind CSS Documentation](https://tailwindcss.com/)

## License

This project is open source and available under the [MIT License](LICENSE).

```

```
