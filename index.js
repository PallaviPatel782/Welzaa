/**
 * @format
 */

import { AppRegistry } from 'react-native';
import { registerGlobals } from '@livekit/react-native';
import App from './App';
import { name as appName } from './app.json';
import './src/utils/notificationService';

registerGlobals();

AppRegistry.registerComponent(appName, () => App);
