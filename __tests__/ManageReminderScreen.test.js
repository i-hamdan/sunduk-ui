import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';

// ---------------- RootNavigation mock (ContextApi error avoid) ----------------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  },
  navigate: jest.fn(),
}));

// ---------------- Navigation mocks ----------------
const mockGoBack = jest.fn();
const mockNavigate = jest.fn();
const mockSetParams = jest.fn();

let mockRouteParams = {};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
    setParams: mockSetParams,
  }),
  useRoute: () => ({ params: mockRouteParams }),
  // IMPORTANT: run focus effect immediately, but it has setTimeout(1000)
  useFocusEffect: (cb) => cb(),
  CommonActions: { reset: jest.fn() },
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

// ---------------- SafeArea ----------------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// ---------------- Icons (we render icon name as Text to locate delete button easily) ----------------
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  Delete02Icon: 'Delete02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
}));

jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text>,
  };
});

// ---------------- Responsive libs ----------------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// ---------------- CommonHeader mock (back press testable) ----------------
jest.mock(
  '../Allcomponents/Reuseble componenets/CommonHeader',
  () => {
    const React = require('react');
    const { View, Text, TouchableOpacity } = require('react-native');
    return function MockHeader(props) {
      return (
        <View>
          <Text>{props.title}</Text>
          <TouchableOpacity testID="header-back" onPress={props.onBackPress}>
            <Text>BACK</Text>
          </TouchableOpacity>
        </View>
      );
    };
  },
  { virtual: true }
);

// ---------------- axios mock ----------------
jest.mock('axios', () => ({
  post: jest.fn(),
}));

// ---------------- imports ----------------
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import ManageReminderScreen from '../Allcomponents/ManageReminderScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// ---------------- setup ----------------
beforeAll(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  Alert.alert.mockRestore();
  console.log.mockRestore();
  console.warn.mockRestore();
  console.error.mockRestore();
});

const renderScreen = (ctxOverride = {}) =>
  render(
    <AppContext.Provider
      value={{
        ChatReminder: false,
        setChatReminder: jest.fn(),
        BACKEND_URL: 'https://test-api.com',
        ...ctxOverride,
      }}
    >
      <ManageReminderScreen />
    </AppContext.Provider>
  );

describe('ManageReminderScreen (positive + negative)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();

    mockRouteParams = {
      contactNumber: '111',
      contactName: 'Ali Khan',
    };

    AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ uuid: 'uuid-1' }));
    AsyncStorage.setItem.mockResolvedValue(undefined);

    // default axios response
    axios.post.mockResolvedValue({
      data: { reminders: [] },
      status: 200,
    });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('loads reminders on focus after 1s delay (FETCH_REMINDERS) and renders only isAvailable=true', async () => {
    axios.post.mockResolvedValueOnce({
      status: 200,
      data: {
        reminders: [
          {
            reminderId: 'r1',
            isAvailable: true,
            startDate: '2025-12-31',
            duration: 'DAILY',
            amount: '10',
            remark: 'hello',
            contactName: 'Ali Khan',
            contactNumber: '111',
          },
          {
            reminderId: 'r2',
            isAvailable: false, // should be filtered out
            startDate: '2025-12-31',
            duration: 'DAILY',
            amount: '20',
            contactName: 'Ali Khan',
            contactNumber: '111',
          },
        ],
      },
    });

    const screen = renderScreen();

    // focus effect has setTimeout(1000) => advance timers
    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(1);
    });

    // payload check
    const [url, payload] = axios.post.mock.calls[0];
    expect(url).toBe('https://test-api.com/api/sunduk-service/wallet');
    expect(payload).toMatchObject({
      requestType: 'FETCH_REMINDERS',
      uuid: 'uuid-1',
      contactNumber: '111',
      page: '0',
      size: '10',
      sortBy: 'startDate',
      sortDirection: 'desc',
    });

    // UI should show only available reminder (r1)
    expect(screen.getByText('Manage Reminder')).toBeTruthy();
    expect(screen.getByText('Ali Khan')).toBeTruthy();
    expect(screen.getByText('111')).toBeTruthy();

    // formatted date check: 2025-12-31 -> "31 Dec 2025"
    expect(screen.getByText(/Start Date:/i)).toBeTruthy();
    expect(screen.getByText(/31 Dec 2025/i)).toBeTruthy();

    // Remark shows
    expect(screen.getByText('Remark')).toBeTruthy();
    expect(screen.getByText('hello')).toBeTruthy();

    // filtered out reminder should not show amount 20 in card
    expect(screen.queryByText('20')).toBeNull();
  });

  test('route.params.refresh=true triggers immediate loadReminders and setParams({refresh:false})', async () => {
    mockRouteParams = {
      contactNumber: '111',
      contactName: 'Ali Khan',
      refresh: true,
    };

    axios.post.mockResolvedValueOnce({
      status: 200,
      data: { reminders: [] },
    });

    renderScreen();

    // useEffect refresh runs without 1s timer
    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
    });

    expect(mockSetParams).toHaveBeenCalledWith({ refresh: false });
  });

  test('back press -> setChatReminder(true) and navigation.goBack()', async () => {
    const setChatReminder = jest.fn();
    const screen = renderScreen({ setChatReminder });

    fireEvent.press(screen.getByTestId('header-back'));

    expect(setChatReminder).toHaveBeenCalledWith(true);
    expect(mockGoBack).toHaveBeenCalled();
  });

  test('Add Reminder button navigates to Reminderpage with params', async () => {
    const screen = renderScreen();

    // no reminders -> shows "No reminders yet..." and button exists
    const btn = screen.getByText('Add Reminder');
    fireEvent.press(btn.parent); // press wrapper

    expect(mockNavigate).toHaveBeenCalledWith('Reminderpage', {
      contactName: 'Ali Khan',
      contactNumber: '111',
    });
  });

  test('delete reminder success: confirms, calls DELETE_REMINDER, updates list, saves to AsyncStorage, shows Success alert', async () => {
    // first load reminders (available true)
    axios.post
      .mockResolvedValueOnce({
        status: 200,
        data: {
          reminders: [
            {
              reminderId: 'r1',
              isAvailable: true,
              startDate: '2025-12-31',
              duration: 'DAILY',
              amount: '10',
              remark: 'hello',
              contactName: 'Ali Khan',
              contactNumber: '111',
            },
          ],
        },
      })
      // delete request
      .mockResolvedValueOnce({ status: 200, data: {} });

    // capture confirm alert buttons
    Alert.alert.mockImplementationOnce((title, msg, buttons) => {
      // run "Delete" action
      const deleteBtn = buttons.find((b) => b.text === 'Delete');
      deleteBtn.onPress();
    });

    const screen = renderScreen();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    await waitFor(() => {
      expect(screen.getByText('hello')).toBeTruthy();
    });

    // press delete icon (we mocked icon as text 'Delete02Icon')
    fireEvent.press(screen.getByText('Delete02Icon').parent);

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledTimes(2);
    });

    const deleteCall = axios.post.mock.calls[1];
    expect(deleteCall[1]).toMatchObject({
      requestType: 'DELETE_REMINDER',
      reminderId: 'r1',
      uuid: 'uuid-1',
    });

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('reminders', JSON.stringify([]));
    });

    // success alert
    expect(Alert.alert).toHaveBeenCalledWith('Success', 'Reminder deleted successfully.');
  });

  test('delete reminder failure: shows Offline alert and deletes locally', async () => {
    axios.post
      .mockResolvedValueOnce({
        status: 200,
        data: {
          reminders: [
            {
              reminderId: 'r1',
              isAvailable: true,
              startDate: '2025-12-31',
              duration: 'DAILY',
              amount: '10',
              remark: 'hello',
              contactName: 'Ali Khan',
              contactNumber: '111',
            },
          ],
        },
      })
      // delete throws
      .mockRejectedValueOnce(new Error('Network error'));

    Alert.alert.mockImplementationOnce((title, msg, buttons) => {
      const deleteBtn = buttons.find((b) => b.text === 'Delete');
      deleteBtn.onPress();
    });

    const screen = renderScreen();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    await waitFor(() => {
      expect(screen.getByText('hello')).toBeTruthy();
    });

    fireEvent.press(screen.getByText('Delete02Icon').parent);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Offline', 'Could not connect. Deleting locally.');
    });

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('reminders', JSON.stringify([]));
    });
  });

  test('if loading=true shows loader state (Loading Reminders...)', async () => {
    // make axios never resolve to keep loading
    axios.post.mockImplementationOnce(() => new Promise(() => {}));

    const screen = renderScreen();

    await act(async () => {
      jest.advanceTimersByTime(1000);
    });

    // loading UI
    expect(screen.getByText('Loading Reminders...')).toBeTruthy();
  });
});