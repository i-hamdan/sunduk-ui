/**
 * @format
 */
import React from 'react';
import { AppRegistry, Alert } from 'react-native';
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

// APNA BACKEND URL YAHAN DAAL DO
const BACKEND_URL = `https://1a77-2401-4900-8821-3640-7d66-6b86-bad-4fea.ngrok-free.app`;

// Add polyfill here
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

// Create notification channel on app start
createNotificationChannel();

// Handle background messages
messaging().setBackgroundMessageHandler(async remoteMessage => {
  console.log('📨 Message handled in the background!', remoteMessage);

  // Check if this is an AutoPay confirmation notification
  if (remoteMessage.data?.type === 'AUTO_PAY_CONFIRMATION') {
    await displayAutoPayNotification(remoteMessage);
  }
});

// Handle background notification button presses (Yes/No)
notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('📨 Background notification event:', type, detail);

  if (type === EventType.ACTION_PRESS) {
    await handleNotificationAction(detail, BACKEND_URL);
  }

  if (type === EventType.DISMISSED) {
    console.log('Notification dismissed by user');
  }
});

// Handle notification that opened the app (from quit)
messaging()
  .getInitialNotification()
  .then(remoteMessage => {
    if (remoteMessage) {
      console.log('App opened from quit state via notification:', remoteMessage.notification);
    }
  });

// Foreground listener
messaging().onMessage(async remoteMessage => {
  console.log('Foreground message received:', remoteMessage);

  // Check if this is an AutoPay confirmation notification
  if (remoteMessage.data?.type === 'AUTO_PAY_CONFIRMATION') {
    // Display interactive notification with Yes/No buttons
    await displayAutoPayNotification(remoteMessage);
  } else {
    // Regular notification - show simple alert
    Alert.alert(
      remoteMessage.notification?.title || 'New Message',
      remoteMessage.notification?.body || 'You have a new notification'
    );
  }
});

// Wrap app in context provider
const RootApp = () => (
  <AppProvider>
    <App />
  </AppProvider>
);

AppRegistry.registerComponent(appName, () => RootApp);
