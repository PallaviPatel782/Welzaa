import { Platform } from 'react-native';

export const ENV = {
  API_BASE_URL: 'https://api.welzaa.com',
  LIVEKIT_WS_URL: 'wss://welzaa-8342e785.livekit.cloud',
  REQUEST_TIMEOUT: 15000,
  ENABLE_LOGS: __DEV__,
  GOOGLE_MAPS_ANDROID_API_KEY: 'AIzaSyDg15zgiRoKqXM7Fh2F2qUgFmtG_qIwdLo',
  GOOGLE_MAPS_IOS_API_KEY: 'AIzaSyB7tqj-GZvwDdRQhqtvCBkehd1RIwjrqUA',
  GOOGLE_MAPS_API_KEY:
    Platform.OS === 'ios'
      ? 'AIzaSyB7tqj-GZvwDdRQhqtvCBkehd1RIwjrqUA'
      : 'AIzaSyDg15zgiRoKqXM7Fh2F2qUgFmtG_qIwdLo',
};

export const PHOTO_URL = ENV.API_BASE_URL;

export const APP_LINKS = {
  ANDROID_STORE_URL: 'https://play.google.com/store/apps/details?id=com.welzaa',
  WEBSITE_URL: 'https://welzaa.com',
};
