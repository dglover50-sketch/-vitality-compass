import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.vitalitycompass.app',
  appName: 'Vitality Compass',
  webDir: 'dist',

  // Point to the live server-rendered site. Use the canonical www host directly:
  // the apex domain answers with a 308 redirect, which only adds a blank hop
  // inside the webview before the first paint.
  server: {
    url: 'https://www.hellovitalitycompass.com',
    cleartext: false,
  },

  // Splash screen — teal background to match branding
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: '#0A6E6A',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#0A6E6A',
    },
  },
};

export default config;