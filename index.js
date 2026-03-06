/**
 * @format
 */
import React from 'react';
import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';
import './global.css';
import { AppProvider } from './Allcomponents/ContextApi';
import 'text-encoding-polyfill';
import './GlobalTextOverride.jsx';
import messaging from '@react-native-firebase/messaging';
import notifee, { EventType } from '@notifee/react-native';
import {
  displayAutoPayNotification,
  handleNotificationAction,
  createNotificationChannel,
} from './Allcomponents/NotificationService';
// Import the config getter
import { getBackendUrl } from './AppConfig';


// ========== POLYFILLS ==========
if (!Array.prototype.findLastIndex) {
  Array.prototype.findLastIndex = function (predicate, thisArg) {
    for (let i = this.length - 1; i >= 0; i--) {
      if (predicate.call(thisArg, this[i], i, this)) {
        return i;
      }
    }
    return -1;
  };
}

// ========== CREATE NOTIFICATION CHANNEL ==========
createNotificationChannel();

// ========== 1. BACKGROUND MESSAGE HANDLER FUNCTION ==========
// This function will be called when app is in background/quit
async function onMessageReceived(remoteMessage) {
  console.log('📨 Background message received:', remoteMessage);

  try {
    //   Check if it's AutoPay confirmation (data-only message)
    if (remoteMessage.data?.type === 'AUTO_PAY_CONFIRMATION') {
      console.log('🔔 Displaying AutoPay notification from background');
      await displayAutoPayNotification(remoteMessage);
    }
  } catch (error) {
    console.error('❌ Error in background handler:', error);
  }

  //   IMPORTANT: Must return a promise
  return Promise.resolve();
}

// ========== 2. REGISTER BACKGROUND MESSAGE HANDLER ==========
messaging().setBackgroundMessageHandler(onMessageReceived);

// ========== 3. REGISTER HEADLESS TASK ==========
// This is required for Android when app is killed
AppRegistry.registerHeadlessTask(
  'ReactNativeFirebaseMessagingHeadlessTask',
  () => onMessageReceived
);

// ========== 4. BACKGROUND NOTIFICATION EVENT HANDLER ==========
// Triggered when user clicks Yes/No buttons while app is in background/quit
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('📨 Background notification event:', type);

  if (type === EventType.ACTION_PRESS) {
    console.log('  User pressed action button:', detail.pressAction?.id);

    const BACKEND_URL = getBackendUrl();
    console.log('📡 Using BACKEND_URL:', BACKEND_URL);


    await handleNotificationAction(detail, BACKEND_URL);
  }

  if (type === EventType.DISMISSED) {
    console.log('❌ Notification dismissed by user');
  }
});

// ========== 5. HANDLE APP OPENED FROM NOTIFICATION (QUIT STATE) ==========
messaging()
  .getInitialNotification()
  .then(remoteMessage => {
    if (remoteMessage) {
      console.log('🚀 App opened from quit state via notification');
      console.log('Data:', remoteMessage.data);
      
      // Handle navigation or actions here if needed
      // Example: Navigate to specific screen based on notification type
    }
  });

// ========== 6. WRAP APP IN CONTEXT PROVIDER ==========
const RootApp = () => (
  <AppProvider>
    <App />
  </AppProvider>
);

// ========== 7. REGISTER APP COMPONENT ==========
AppRegistry.registerComponent(appName, () => RootApp);