import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chordkey.app',
  appName: 'Chordkey',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
