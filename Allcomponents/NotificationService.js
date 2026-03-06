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
  const { data } = remoteMessage;

  //   Get title and body from data payload
  const title = data?.title || 'AutoPay Confirmation Required';
  const body = data?.body || 'Do you want to approve this payment?';
  
  //   Extract and convert values to strings (handle undefined)
  const confirmationId = String(data?.confirmationId || '');
  const reminderId = data?.reminderId ? String(data.reminderId) : '';
  const amount = data?.amount ? String(data.amount) : '';
  const contactName = data?.contactName ? String(data.contactName) : '';
  const type = String(data?.type || 'AUTO_PAY_CONFIRMATION');

  console.log('📨 Displaying AutoPay notification:', {
    confirmationId,
    reminderId,
    amount,
    contactName,
    type,
  });

  try {
    //   Build notification data - only include non-empty strings
    const notificationData = {
      type: type,
      confirmationId: confirmationId,
    };

    // Only add optional fields if they exist and are non-empty
    if (reminderId) notificationData.reminderId = reminderId;
    if (amount) notificationData.amount = amount;
    if (contactName) notificationData.contactName = contactName;

    console.log('📦 Notification data being sent:', notificationData);

    await notifee.displayNotification({
      id: confirmationId,
      title: title,
      body: body,
      data: notificationData, //   Only includes defined string values
      android: {
        channelId: CHANNEL_ID,
        importance: AndroidImportance.HIGH,
        ongoing: true,
        autoCancel: false,
        category: AndroidCategory.ALARM,
        visibility: AndroidVisibility.PUBLIC,
        smallIcon: 'ic_launcher',
        color: '#C7A348',
        timeoutAfter: 30 * 60 * 1000,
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
        pressAction: {
          id: 'default',
        },
      },
    });

    console.log('  AutoPay notification displayed:', confirmationId);
  } catch (error) {
    console.error('❌ Error displaying notification:', error);
    console.error('❌ Error details:', JSON.stringify(error, null, 2));
  }
};

// Handle notification action (Yes/No button press)
export const handleNotificationAction = async (detail, BACKEND_URL) => {
  const { notification, pressAction } = detail;

  console.log('🔔 handleNotificationAction called');
  console.log('📦 Notification detail:', notification);
  console.log('👆 Press action:', pressAction);

  if (!notification?.data) {
    console.log('❌ No notification data found');
    return;
  }

  const { confirmationId } = notification.data;

  if (!confirmationId) {
    console.log('❌ No confirmationId found in notification data');
    return;
  }

  try {
    // Get user UUID from AsyncStorage
    const userDataRaw = await AsyncStorage.getItem('userData');
    const userData = userDataRaw ? JSON.parse(userDataRaw) : null;
    const uuid = userData?.uuid;

    if (!uuid) {
      console.warn('❌ User UUID not found');
      return;
    }

    let confirmValue = null;

    if (pressAction?.id === 'yes_action') {
      // YES button pressed
      confirmValue = 'true';
      console.log('  User pressed YES for confirmationId:', confirmationId);
    } else if (pressAction?.id === 'no_action') {
      // NO button pressed
      confirmValue = 'false';
      console.log('❌ User pressed NO for confirmationId:', confirmationId);
    }

    if (confirmValue !== null) {
      // Call the API
      const requestBody = {
        uuid: uuid,
        requestType: 'AUTOPAY_CONFIRMATION',
        confirmationId: confirmationId,
        confirm: confirmValue,
      };

      console.log('📤 Sending to backend:', requestBody);

      const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
      });

      const result = await response.json();
      console.log('📥 Backend response:', result);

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
      console.log('🗑️ Original notification cancelled');
    }
  } catch (error) {
    console.error('❌ Error handling notification action:', error);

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