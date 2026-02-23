import notifee, {
  AndroidImportance,
  AndroidVisibility,
  AndroidCategory,
  EventType,
} from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const CHANNEL_ID = 'autopay_confirmation_channel';

// Create notification channel
export const createNotificationChannel = async () => {
  await notifee.createChannel({
    id: CHANNEL_ID,
    name: 'AutoPay Confirmation',
    importance: AndroidImportance.HIGH,
    visibility: AndroidVisibility.PUBLIC,
    sound: 'default',
    vibration: true,
  });
};

// Display confirmation notification with Yes/No buttons
export const displayAutoPayNotification = async (remoteMessage) => {
  const { notification, data } = remoteMessage;

  const title = notification?.title || 'AutoPay Confirmation Required';
  const body = notification?.body || 'Do you want to approve this payment?';
  const confirmationId = data?.confirmationId;
  const reminderId = data?.reminderId;
  const amount = data?.amount;
  const type = data?.type;

  try {
    await notifee.displayNotification({
      id: confirmationId, // Use confirmationId as notification ID
      title: title,
      body: body,
      data: {
        confirmationId,
        reminderId,
        amount,
        type,
      },
      android: {
        channelId: CHANNEL_ID,
        importance: AndroidImportance.HIGH,

        // Persistent notification - won't auto dismiss
        ongoing: true,
        autoCancel: false,

        // Category for action buttons
        category: AndroidCategory.ALARM,

        // Visibility
        visibility: AndroidVisibility.PUBLIC,

        // Small icon (use your app icon)
        smallIcon: 'ic_launcher',

        // Color
        color: '#C7A348',

        // Notification will auto-cancel after 30 minutes
        timeoutAfter: 30 * 60 * 1000, // 30 minutes

        // Action buttons - YES and NO
        actions: [
          {
            title: '✓ Yes, Approve',
            pressAction: {
              id: 'yes_action',
            },
          },
          {
            title: '✗ No, Reject',
            pressAction: {
              id: 'no_action',
            },
          },
        ],

        // Style
        pressAction: {
          id: 'default',
        },
      },
    });

    console.log('AutoPay notification displayed:', confirmationId);
  } catch (error) {
    console.error('Error displaying notification:', error);
  }
};

// Handle notification action (Yes/No button press)
export const handleNotificationAction = async (detail, BACKEND_URL) => {
  const { notification, pressAction } = detail;

  if (!notification?.data) {
    console.log('No notification data found');
    return;
  }

  const { confirmationId } = notification.data;

  try {
    // Get user UUID from AsyncStorage
    const userDataRaw = await AsyncStorage.getItem('userData');
    const userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    const uuid = userData?.uuid;

    if (!uuid) {
      console.warn('User UUID not found');
      return;
    }

    let confirmValue = null;

    if (pressAction?.id === 'yes_action') {
      // YES button pressed
      confirmValue = 'true';
      console.log('User pressed YES for confirmationId:', confirmationId);
    } else if (pressAction?.id === 'no_action') {
      // NO button pressed
      confirmValue = 'false';
      console.log('User pressed NO for confirmationId:', confirmationId);
    }

    if (confirmValue !== null) {
      // Call the API
      const requestBody = {
        uuid: uuid,
        requestType: 'AUTOPAY_CONFIRMATION',
        confirmationId: confirmationId,
        confirm: confirmValue,
      };

      console.log('Sending to backend:', requestBody);

      const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      console.log('Backend response:', result);

      // Show success feedback notification
      await notifee.displayNotification({
        title: confirmValue === 'true' ? '✓ Payment Approved' : '✗ Payment Rejected',
        body: confirmValue === 'true'
          ? 'AutoPay has been approved successfully.'
          : 'AutoPay has been rejected.',
        android: {
          channelId: CHANNEL_ID,
          autoCancel: true,
          smallIcon: 'ic_launcher',
          color: confirmValue === 'true' ? '#4CAF50' : '#F44336',
        },
      });
    }

    // Cancel the original notification
    if (confirmationId) {
      await notifee.cancelNotification(confirmationId);
    }
  } catch (error) {
    console.error('Error handling notification action:', error);

    // Show error notification
    await notifee.displayNotification({
      title: 'Error',
      body: 'Failed to process your response. Please try again.',
      android: {
        channelId: CHANNEL_ID,
        autoCancel: true,
        smallIcon: 'ic_launcher',
      },
    });
  }
};