import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.chordkey.app',
  appName: 'Chordiano',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
};

export default config;
