import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';

// ---------------- RootNavigation mock ----------------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// ---------------- navigation (disable useFocusEffect to avoid websocket/history effects) ----------------
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(), // disable ALL focus effects
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));

// ---------------- AsyncStorage ----------------
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// ---------------- axios ----------------
jest.mock('axios', () => ({ post: jest.fn() }));

// ---------------- SafeArea ----------------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// ---------------- Contacts ----------------
jest.mock('react-native-contacts', () => ({
  openContactForm: jest.fn(() => Promise.resolve(true)),
}));

// ---------------- Socket + EventBus ----------------
jest.mock('../src/utils/socket', () => ({
  connectWebSocket: jest.fn(),
  sendMessageWS: jest.fn(),
  disconnectWebSocket: jest.fn(),
}));
jest.mock('../src/utils/eventBus', () => ({
  on: jest.fn(),
  removeListener: jest.fn(),
}));

// ---------------- Mute component ----------------
jest.mock('../Allcomponents/Mute', () => () => null);

// ---------------- Responsive libs ----------------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// ---------------- Icons: return exact icon names ----------------
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  CancelCircleIcon: 'CancelCircleIcon',
  CheckmarkCircle02Icon: 'CheckmarkCircle02Icon',
  Image01Icon: 'Image01Icon',
  PlusSignCircleIcon: 'PlusSignCircleIcon',
  MoreVerticalIcon: 'MoreVerticalIcon',
  ArrowUpRight01Icon: 'ArrowUpRight01Icon',
  ArrowRight01Icon: 'ArrowRight01Icon',
  ArrowUp01Icon: 'ArrowUp01Icon',
  ArrowDown01Icon: 'ArrowDown01Icon',
  CheckmarkCircle01Icon: 'CheckmarkCircle01Icon',
}));

// HugeiconsIcon render as Text(iconName)
jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text>,
  };
});

// ---------------- imports ----------------
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import ChatTransactionScreen from '../Allcomponents/ChatTransactionScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// ---------------- setup ----------------
beforeAll(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn();
});

afterAll(() => {
  Alert.alert.mockRestore();
  console.log.mockRestore();
  console.warn.mockRestore();
  console.error.mockRestore();
});

// helper for reminders fetch (loadChatReminders uses res.text())
const fetchOkText = (obj) =>
  Promise.resolve({
    ok: true,
    text: async () => JSON.stringify(obj),
  });

const fetchFailText = (status = 500, body = 'err') =>
  Promise.resolve({
    ok: false,
    status,
    text: async () => body,
  });

// Helper: press element more reliably (Text->parent->parent.parent)
const pressDeep = (node) => {
  if (!node) return;
  try { fireEvent.press(node); } catch {}
  try { fireEvent.press(node.parent); } catch {}
  try { fireEvent.press(node.parent?.parent); } catch {}
  try { fireEvent.press(node.parent?.parent?.parent); } catch {}
};

describe('ChatTransactionScreen - extended stable tests', () => {
  const nav = { navigate: jest.fn(), goBack: jest.fn(), setParams: jest.fn() };

  const baseRoute = {
    params: {
      isNewContact: false, // input enabled
      name: 'Ali Khan',
      recipientUpiId: 'ali@upi',

      setMutedUser: jest.fn(),
      onMuteChange: jest.fn(),

      contact: {
        displayName: 'Ali Khan',
        phoneNumbers: [{ number: '9876543210' }],
        recipientUpiId: '', // important to avoid trim crash
      },
    },
  };

  const baseCtx = {
    userData: { uuid: 'uuid-1', phoneNumber: '9999999999' },
    BACKEND_URL: 'https://test-api.com',
    Domain_URL: 'example.com',
    setWithdrawalDepositCheck: jest.fn(),
    ChatReminder: false,
    setChatReminder: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    nav.navigate.mockClear();
    global.fetch.mockReset();

    AsyncStorage.getItem.mockImplementation(async (key) => {
      if (key === 'userData') return JSON.stringify({ uuid: 'uuid-1', phoneNumber: '9999999999' });
      return null;
    });

    // wallet fetch via axios.post (fetchWallet useEffect)
    axios.post.mockResolvedValue({
      data: { mainWalletId: 'mw-1', balance: 1000, subWallets: [] },
      status: 200,
    });
  });

  // -------------------- POSITIVE: Reminders --------------------

  test('POSITIVE: ChatReminder=true -> loads reminders and shows label + Pay', async () => {
    const ctx = { ...baseCtx, ChatReminder: true };

    global.fetch.mockImplementationOnce(() =>
      fetchOkText({
        reminders: [
          {
            reminderId: 'r1',
            id: 'r1',
            duration: 'DAILY',
            amount: '50',
            nextDue: 3,
            remark: 'Test reminder',
            dateTime: '2026-01-01T10:00:00',
            startDate: '2026-01-01',
          },
        ],
      })
    );

    const screen = render(
      <AppContext.Provider value={ctx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    expect(await screen.findByText('3 days due')).toBeTruthy();
    expect(await screen.findByText('Pay')).toBeTruthy();
  });

  test('POSITIVE: Pay press sets input to reminder amount', async () => {
    const ctx = { ...baseCtx, ChatReminder: true };

    global.fetch.mockImplementationOnce(() =>
      fetchOkText({
        reminders: [
          {
            reminderId: 'r1',
            id: 'r1',
            duration: 'DAILY',
            amount: '50',
            nextDue: 3,
            remark: 'Test reminder',
            dateTime: '2026-01-01T10:00:00',
            startDate: '2026-01-01',
          },
        ],
      })
    );

    const screen = render(
      <AppContext.Provider value={ctx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await screen.findByText('Pay');
    pressDeep(screen.getByText('Pay'));

    const input = screen.getByPlaceholderText('Enter amount or chat');
    expect(input.props.value).toBe('50');
  });

  test('POSITIVE: Send after Pay navigates to AuthMPIN with UPI + selectedReminderId', async () => {
    const ctx = { ...baseCtx, ChatReminder: true };

    global.fetch.mockImplementationOnce(() =>
      fetchOkText({
        reminders: [
          {
            reminderId: 'r1',
            id: 'r1',
            duration: 'DAILY',
            amount: '50',
            nextDue: 3,
            remark: 'Test reminder',
            dateTime: '2026-01-01T10:00:00',
            startDate: '2026-01-01',
          },
        ],
      })
    );

    const screen = render(
      <AppContext.Provider value={ctx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await screen.findByText('Pay');
    pressDeep(screen.getByText('Pay'));

    // numeric mode -> Send button visible
    pressDeep(screen.getByText('Send'));

    await waitFor(() => {
      expect(nav.navigate).toHaveBeenCalledWith(
        'AuthMPIN',
        expect.objectContaining({
          fromChat: true,
          recipientUpiId: 'ali@upi',
          amount: '50',
          selectedReminderId: 'r1',
          senderId: 'uuid-1',
          senderPhone: 'uuid-1',
          receiverId: '+919876543210',
        })
      );
    });
  });

  // -------------------- NEGATIVE: validations --------------------

  test('NEGATIVE: amount > 200000 shows validation error', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '200001');

    expect(screen.getByText(/cannot exceed AED 2,00,000/i)).toBeTruthy();
  });

  test('NEGATIVE: amount = 0 then Send -> Invalid Amount alert', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '0');

    // numeric mode -> green Send button exists
    pressDeep(screen.getByText('Send'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Invalid Amount',
      'Please enter an amount greater than zero.'
    );
  });

  test('NEGATIVE: text message send when socket disconnected -> Connection Error alert', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, 'hello');

    // non-numeric => right send icon button is present
    pressDeep(screen.getByText('ArrowRight01Icon'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Connection Error',
      'Please wait, connecting to chat server...'
    );
  });

  // -------------------- MENU TESTS --------------------

  test('POSITIVE: Menu -> Manage Reminder -> reminders exist -> navigates to ManageReminderScreen', async () => {
    jest.useFakeTimers();

    // set fetch mock BEFORE pressing menu item (important)
    global.fetch.mockImplementationOnce(() =>
      fetchOkText({ reminders: [{ reminderId: 'x1' }] })
    );

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    // open menu
    pressDeep(screen.getByText('MoreVerticalIcon'));

    // press Manage Reminder
    pressDeep(screen.getByText('Manage Reminder'));

    // flush setTimeout(150)
    await act(async () => {
      jest.advanceTimersByTime(200);
    });

    await waitFor(() => {
      expect(nav.navigate).toHaveBeenCalledWith(
        'ManageReminderScreen',
        expect.objectContaining({
          contactName: 'Ali Khan',
          contactNumber: '9876543210',
          ROUTE: expect.anything(),
        })
      );
    });

    jest.useRealTimers();
  });

  test('POSITIVE: Menu -> Manage Reminder -> reminders empty -> navigates to Reminderpage', async () => {
    jest.useFakeTimers();

    global.fetch.mockImplementationOnce(() =>
      fetchOkText({ reminders: [] })
    );

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    pressDeep(screen.getByText('MoreVerticalIcon'));
    pressDeep(screen.getByText('Manage Reminder'));

    await act(async () => {
      jest.advanceTimersByTime(200);
    });

    await waitFor(() => {
      expect(nav.navigate).toHaveBeenCalledWith(
        'Reminderpage',
        expect.objectContaining({
          contactName: 'Ali Khan',
          contactNumber: '9876543210',
        })
      );
    });

    jest.useRealTimers();
  });

  test('NEGATIVE: Menu -> Manage Reminder -> fetch error -> fallback navigates to Reminderpage', async () => {
    jest.useFakeTimers();

    global.fetch.mockImplementationOnce(() => fetchFailText(500, 'server error'));

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    pressDeep(screen.getByText('MoreVerticalIcon'));
    pressDeep(screen.getByText('Manage Reminder'));

    await act(async () => {
      jest.advanceTimersByTime(200);
    });

    await waitFor(() => {
      expect(nav.navigate).toHaveBeenCalledWith(
        'Reminderpage',
        expect.objectContaining({
          contactName: 'Ali Khan',
          contactNumber: '9876543210',
        })
      );
    });

    jest.useRealTimers();
  });

  test('POSITIVE: Menu -> History -> navigates to ChatTransactionHistory with formatted receiverId', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <ChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    pressDeep(screen.getByText('MoreVerticalIcon'));
    pressDeep(screen.getByText('History'));

    expect(nav.navigate).toHaveBeenCalledWith(
      'ChatTransactionHistory',
      expect.objectContaining({
        contact: expect.any(Object),
        receiverId: '+919876543210',
      })
    );
  });
});