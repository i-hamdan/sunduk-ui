import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert, Pressable, Platform } from 'react-native';

// ---------- RootNavigation mock (ContextApi imports it) ----------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  },
  navigate: jest.fn(),
}));

// ---------- Navigation mocks ----------
const mockGoBack = jest.fn();
const mockNavigate = jest.fn();
const mockDispatch = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    goBack: mockGoBack,
    navigate: mockNavigate,
    dispatch: mockDispatch,
  }),
  CommonActions: {
    reset: jest.fn(),
  },
  useFocusEffect: jest.fn(), // don’t run StatusBar timeout effect in tests
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));

// ---------- AsyncStorage ----------
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// ---------- SafeArea ----------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// ---------- responsive libs ----------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// ---------- Icons ----------
jest.mock('@hugeicons/react-native', () => ({ HugeiconsIcon: 'HugeiconsIcon' }));
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowRight02Icon: 'Icon',
  ArrowLeft02Icon: 'Icon',
  Calendar03Icon: 'Icon',
  MessageQuestionIcon: 'Icon',
}));

// ---------- DateTimePicker mock (important) ----------
jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return function MockDateTimePicker(props) {
    return <View testID="date-time-picker" {...props} />;
  };
});

// ---------- CommonHeader mock (path exactly like component import) ----------
jest.mock(
  '../../Allcomponents/Reuseble componenets/CommonHeader',
  () => 'CommonHeader',
  { virtual: true }
);

// ---------- imports ----------
import AsyncStorage from '@react-native-async-storage/async-storage';
import AddPot from '../Allcomponents/Potsection/Addpot';
import { AppContext } from '../Allcomponents/ContextApi';

// ---------- global setup ----------
beforeAll(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn();
});

afterAll(() => {
  Alert.alert.mockRestore();
  console.log.mockRestore();
  console.error.mockRestore();
});

// ---------- helpers ----------
const ctx = {
  BACKEND_URL: 'https://test-api.sunduk.com',
};

const route = { params: {} };

const renderAddPot = () =>
  render(
    <AppContext.Provider value={ctx}>
      <AddPot route={route} />
    </AppContext.Provider>
  );

const setValidDate = async (screen, dateObj) => {
  // Press the ONLY Pressable (date picker area) in this screen
  const pressables = screen.UNSAFE_getAllByType(Pressable);
  fireEvent.press(pressables[0]); // opens picker (showPicker true)

  const picker = screen.getByTestId('date-time-picker');
  // call onChange like native picker
  fireEvent(picker, 'onChange', {}, dateObj);
};

describe('AddPot logic tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGoBack.mockClear();
    mockNavigate.mockClear();
    mockDispatch.mockClear();

    AsyncStorage.getItem.mockResolvedValue(
      JSON.stringify({ uuid: 'test-uuid-123' })
    );

    global.fetch.mockReset();
  });

  test('shows "Missing Fields" alert if form invalid and Create pressed', async () => {
    const screen = renderAddPot();

    fireEvent.press(screen.getByText('Create a Pot'));

    expect(Alert.alert).toHaveBeenCalledWith(
      'Missing Fields',
      'Please fix errors and fill all fields before creating a pot.'
    );
  });

  test('pot name validation: >12 chars sets error', async () => {
    const screen = renderAddPot();

    const input = screen.getByPlaceholderText('Enter your pot name');
    fireEvent.changeText(input, 'ABCDEFGHIJKLM'); // 13 chars

    expect(
      screen.getByText('The maximum limit for this pot name is 12')
    ).toBeTruthy();
  });

  test('amount validation: "01" shows error "Amount should not start with 0"', async () => {
    const screen = renderAddPot();

    const input = screen.getByPlaceholderText('Enter your target amount');
    fireEvent.changeText(input, '01');

    expect(screen.getByText('Amount should not start with 0')).toBeTruthy();
  });

  test('date validation: selecting past date shows "Invalid Date" alert', async () => {
    const screen = renderAddPot();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    await setValidDate(screen, yesterday);

    expect(Alert.alert).toHaveBeenCalledWith(
      'Invalid Date',
      'Please select today or a future date.'
    );
  });

  test('create pot success when mainWalletId comes in CREATE response (no fallback fetch)', async () => {
    const screen = renderAddPot();

    // Fill valid form
    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your pot name'),
      'MyPot'
    );
    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your target amount'),
      '1000'
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await setValidDate(screen, tomorrow);

    // Mock CREATE response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        message: 'Created',
        mainWalletId: 'mw-1',
        createdSubWalletId: 'sw-1',
      }),
    });

    fireEvent.press(screen.getByText('Create a Pot'));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    // Verify CREATE payload
    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('https://test-api.sunduk.com/api/sunduk-service/wallet');

    const body = JSON.parse(opts.body);
    expect(body).toMatchObject({
      requestType: 'CREATE',
      subWalletName: 'MyPot',
      targetBalance: '1000',
      uuid: 'test-uuid-123',
      icon: 'pot', // default selectedIcon=0
    });

    // Pot created alert
    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalled();
    });

    const lastCall = Alert.alert.mock.calls[Alert.alert.mock.calls.length - 1];
    expect(lastCall[0]).toBe('Pot Created');
    expect(lastCall[1]).toBe('Created');

    // Simulate pressing OK in alert
    const buttons = lastCall[2];
    buttons[0].onPress();

    expect(mockGoBack).toHaveBeenCalled();
  });

  test('create pot success when mainWalletId missing -> does fallback FETCH_WALLET call', async () => {
    const screen = renderAddPot();

    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your pot name'),
      'MyPot'
    );
    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your target amount'),
      '1000'
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await setValidDate(screen, tomorrow);

    // 1) CREATE ok but no mainWalletId
    global.fetch
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          message: 'Created',
          createdSubWalletId: 'sw-1',
        }),
      })
      // 2) FETCH_WALLET returns mainWalletId
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          mainWalletId: 'mw-2',
        }),
      });

    fireEvent.press(screen.getByText('Create a Pot'));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });

    // Second call should be FETCH_WALLET
    const [, opts2] = global.fetch.mock.calls[1];
    const body2 = JSON.parse(opts2.body);
    expect(body2).toMatchObject({
      requestType: 'FETCH_WALLET',
      uuid: 'test-uuid-123',
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalled();
    });

    const lastCall = Alert.alert.mock.calls[Alert.alert.mock.calls.length - 1];
    const buttons = lastCall[2];
    buttons[0].onPress();

    expect(mockGoBack).toHaveBeenCalled();
  });

  test('uuid missing -> shows "User UUID not found" alert and does not call fetch', async () => {
    const screen = renderAddPot();
    AsyncStorage.getItem.mockResolvedValueOnce(null);

    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your pot name'),
      'MyPot'
    );
    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your target amount'),
      '1000'
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await setValidDate(screen, tomorrow);

    fireEvent.press(screen.getByText('Create a Pot'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'User UUID not found. Please login again.'
      );
    });

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('CREATE returns not ok -> shows error message from API', async () => {
    const screen = renderAddPot();

    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your pot name'),
      'MyPot'
    );
    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your target amount'),
      '1000'
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await setValidDate(screen, tomorrow);

    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ message: 'Failed to create' }),
    });

    fireEvent.press(screen.getByText('Create a Pot'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to create');
    });
  });

  test('network error -> shows generic error alert', async () => {
    const screen = renderAddPot();

    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your pot name'),
      'MyPot'
    );
    fireEvent.changeText(
      screen.getByPlaceholderText('Enter your target amount'),
      '1000'
    );

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    await setValidDate(screen, tomorrow);

    global.fetch.mockRejectedValueOnce(new Error('Network Error'));

    fireEvent.press(screen.getByText('Create a Pot'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Error',
        'Something went wrong. Please try again.'
      );
    });
  });
});