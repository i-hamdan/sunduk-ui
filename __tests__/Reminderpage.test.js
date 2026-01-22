import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

// -------- RootNavigation mock (ContextApi related errors avoid) ----------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// -------- Navigation mocks ----------
const mockGoBack = jest.fn();
const mockNavigate = jest.fn();

let mockRouteParams = {};
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ goBack: mockGoBack, navigate: mockNavigate }),
  useRoute: () => ({ params: mockRouteParams }),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));

// -------- AsyncStorage ----------
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// -------- SafeArea ----------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// -------- KeyboardAwareScrollView ----------
jest.mock('react-native-keyboard-aware-scroll-view', () => ({
  KeyboardAwareScrollView: ({ children }) => children,
}));

// -------- CommonHeader mock (simple) ----------
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => 'CommonHeader', {
  virtual: true,
});

// -------- DateTimePicker mock ----------
jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props) => <View testID="dt-picker" {...props} />;
});

// -------- Icons ----------
jest.mock('@hugeicons/react-native', () => ({ HugeiconsIcon: 'HugeiconsIcon' }));
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'Icon',
  Calendar03Icon: 'Icon',
  MessageQuestionIcon: 'Icon',
}));

// -------- Responsive libs ----------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// -------- imports ----------
import AsyncStorage from '@react-native-async-storage/async-storage';
import Reminderpage from '../Allcomponents/Reminderpage';
import { AppContext } from '../Allcomponents/ContextApi';

// -------- setup ----------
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

const renderReminder = (ctxOverride = {}) =>
  render(
    <AppContext.Provider value={{ BACKEND_URL: 'https://test-api.com', ...ctxOverride }}>
      <Reminderpage />
    </AppContext.Provider>
  );

// Helpers: press without testIDs
const pressSave = (screen) => {
  // Save button text exists; parent is pressable wrapper in test-render output
  fireEvent.press(screen.getByText('Save').parent);
};

const openDatePicker = (screen) => {
  // Date wrapper contains TextInput placeholder "Select your Date"
  fireEvent.press(screen.getByPlaceholderText('Select your Date').parent);
};

const pickDate = (screen, dateObj) => {
  fireEvent(screen.getByTestId('dt-picker'), 'onChange', {}, dateObj);
};

const pickDuration = (screen, label) => {
  fireEvent.press(screen.getByText(label).parent);
};

describe('Reminderpage (positive + negative tests)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGoBack.mockClear();
    mockNavigate.mockClear();
    mockRouteParams = {};

    // Default storage behavior
    AsyncStorage.getItem.mockImplementation(async (key) => {
      if (key === 'userData') return JSON.stringify({ uuid: 'uuid-1' });
      if (key === 'selectedContact')
        return JSON.stringify({ contactName: 'Ali Khan', contactNumber: '999' });
      return null;
    });

    AsyncStorage.setItem.mockResolvedValue(undefined);

    // Default fetch success
    global.fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ success: true }),
    });
  });

  // --------------------
  // CONTACT LOAD / SAVE
  // --------------------

  test('loads contact from AsyncStorage when route params missing', async () => {
    const screen = renderReminder();

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('selectedContact');
    });

    // Verify loaded contact appears
    expect(screen.getByText('Ali Khan')).toBeTruthy();
    expect(screen.getByText('999')).toBeTruthy();
  });

  test('does NOT load selectedContact if route params passed (uses passed contact)', async () => {
    mockRouteParams = { contactName: 'From Chat', contactNumber: '111' };
    const screen = renderReminder();

    // Should show params immediately
    expect(screen.getByText('From Chat')).toBeTruthy();
    expect(screen.getByText('111')).toBeTruthy();

    // selectedContact should not be read
    expect(AsyncStorage.getItem).not.toHaveBeenCalledWith('selectedContact');

    // It WILL persist (setItem) because contactName/contactNumber exist
    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith(
        'selectedContact',
        JSON.stringify({ contactName: 'From Chat', contactNumber: '111' })
      );
    });
  });

  // --------------------
  // NEGATIVE TESTS
  // --------------------

  test('Save without date/duration shows Missing Fields alert', () => {
    const screen = renderReminder();
    pressSave(screen);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Missing Fields',
      'Please select date and duration!'
    );
  });

  test('selecting past date shows Invalid Date alert', async () => {
    const screen = renderReminder();

    openDatePicker(screen);

    const past = new Date();
    past.setDate(past.getDate() - 1);

    pickDate(screen, past);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Invalid Date',
      'Please select today or a future date'
    );
  });

  test('uuid missing -> Authentication Error and no fetch call', async () => {
    AsyncStorage.getItem.mockImplementation(async (key) => {
      if (key === 'userData') return null; // uuid missing
      if (key === 'selectedContact')
        return JSON.stringify({ contactName: 'Ali Khan', contactNumber: '999' });
      return null;
    });

    const screen = renderReminder();

    // choose future date
    openDatePicker(screen);
    pickDate(screen, new Date(Date.now() + 86400000));

    // choose duration
    pickDuration(screen, 'Daily');

    pressSave(screen);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Authentication Error',
        'User data not found. Please log in.'
      );
    });

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('backend returns not ok -> shows Error alert with message', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Failed to save reminder.' }),
    });

    const screen = renderReminder();

    openDatePicker(screen);
    pickDate(screen, new Date(Date.now() + 86400000));
    pickDuration(screen, 'Daily');

    pressSave(screen);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to save reminder.');
    });
  });

  test('network error -> shows Network Error alert', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network fail'));

    const screen = renderReminder();

    openDatePicker(screen);
    pickDate(screen, new Date(Date.now() + 86400000));
    pickDuration(screen, 'Daily');

    pressSave(screen);

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Network Error',
        'Could not connect to the server.'
      );
    });
  });

  // --------------------
  // POSITIVE TEST
  // --------------------

  test('success response -> calls fetch with correct payload and goBack()', async () => {
    mockRouteParams = { contactName: 'From Chat', contactNumber: '111' };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true }),
    });

    const screen = renderReminder();

    // set future date + duration
    openDatePicker(screen);
    pickDate(screen, new Date(Date.now() + 86400000));
    pickDuration(screen, 'Daily');

    pressSave(screen);

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('https://test-api.com/api/sunduk-service/wallet');

    const body = JSON.parse(opts.body);

    expect(body).toMatchObject({
      requestType: 'ADD_REMINDER',
      uuid: 'uuid-1',
      amount: '0',
      duration: 'DAILY',
      contactNumber: '111',
      contactName: 'From Chat',
    });

    expect(mockGoBack).toHaveBeenCalled();
  });
});