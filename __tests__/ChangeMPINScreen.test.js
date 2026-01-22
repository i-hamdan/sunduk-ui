import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

let mockNav;

// ---------------- RootNavigation (avoid createNavigationContainerRef crash) ----------------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// ---------------- navigation ----------------
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNav,
  useIsFocused: () => true,
  useFocusEffect: jest.fn(),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    dispatch: jest.fn(),
    getRootState: jest.fn(),
  })),
}));

// ---------------- SafeArea ----------------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// ---------------- Responsive libs ----------------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// ---------------- icons ----------------
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
}));

jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text>,
  };
});

// ---------------- CommonHeader ----------------
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');
  return ({ title, onBackPress }) => (
    <View>
      <Text>{title}</Text>
      <TouchableOpacity testID="header-back" onPress={onBackPress}>
        <Text>Back</Text>
      </TouchableOpacity>
    </View>
  );
});

// ---------------- component import (adjust if needed) ----------------
import ChangeMPINScreen from '../Allcomponents/Mpinscreens/ChangeMPINScreen';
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

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch.mockReset();

  mockNav = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    replace: jest.fn(),
    setParams: jest.fn(),
  };

  // AsyncStorage is already mocked in your jest.setup.js
  AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ uuid: 'uuid-1' }));
});

// ---------------- helpers ----------------
const fetchOkJson = (data) =>
  Promise.resolve({
    ok: true,
    json: async () => data,
  });

const fetchFailJson = (data, status = 400) =>
  Promise.resolve({
    ok: false,
    status,
    json: async () => data,
  });

const renderWithCtx = (ctxOverrides = {}) => {
  const ctx = {
    BACKEND_URL: 'https://test-api.com',
    ShowMPINSuccess: jest.fn(),
    ...ctxOverrides,
  };

  const screen = render(
    <AppContext.Provider value={ctx}>
      <ChangeMPINScreen />
    </AppContext.Provider>
  );

  return { screen, ctx };
};

// Find nearest parent that has onPress
const getPressableAncestor = (node) => {
  let cur = node;
  while (cur && !(cur.props && typeof cur.props.onPress === 'function')) {
    cur = cur.parent;
  }
  return cur;
};

const pressText = (screen, matcher) => {
  const node = screen.getByText(matcher);
  const pressable = getPressableAncestor(node);
  fireEvent.press(pressable || node);
};

// IMPORTANT: digits 2-9 use their unique letters (ABC/DEF/...) so we never hit caption "4 digit"
const keyLetters = {
  2: 'ABC',
  3: 'DEF',
  4: 'GHI',
  5: 'JKL',
  6: 'MNO',
  7: 'PQRS',
  8: 'TUV',
  9: 'WXYZ',
};

const pressDigit = (screen, digit) => {
  const d = String(digit);

  // For 2-9: press by letters (unique in keypad)
  if (keyLetters[d]) {
    const letterNode = screen.getByText(keyLetters[d]);
    const pressable = getPressableAncestor(letterNode);
    if (!pressable) throw new Error(`No pressable found for digit ${d} via ${keyLetters[d]}`);
    fireEvent.press(pressable);
    return;
  }

  // For 1 and 0: press by digit text, but ensure it’s a pressable key (not random text)
  const nodes = screen.getAllByText(d);
  for (let i = nodes.length - 1; i >= 0; i--) {
    const pressable = getPressableAncestor(nodes[i]);
    if (pressable) {
      fireEvent.press(pressable);
      return;
    }
  }
  throw new Error(`No pressable found for digit ${d}`);
};

const enterPin = (screen, pin) => {
  String(pin).split('').forEach((d) => pressDigit(screen, d));
};

// ---------------- tests ----------------
describe('ChangeMPINScreen', () => {
  test('renders initial UI + old phase caption', () => {
    const { screen } = renderWithCtx();
    expect(screen.getByText('Change MPIN')).toBeTruthy();
    expect(screen.getByText('Change a 4 digit MPIN')).toBeTruthy();
    expect(screen.getByText('Enter your old 4 digit MPIN')).toBeTruthy();
    expect(screen.getByText('Forgot MPIN ?')).toBeTruthy();
    expect(screen.getByText('Continue')).toBeTruthy();
  });

  test('old phase: Forgot MPIN navigates', () => {
    const { screen } = renderWithCtx();
    pressText(screen, /Forgot MPIN/i);
    expect(mockNav.navigate).toHaveBeenCalledWith('ForgotMpinScreen');
  });

  test('old phase: Continue with <4 digits does not call fetch', async () => {
    const { screen } = renderWithCtx();
    enterPin(screen, '12');
    pressText(screen, 'Continue');

    await waitFor(() => {
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  test('verifyOldMPIN success -> phase becomes NEW', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');
    pressText(screen, 'Continue');

    await waitFor(() => expect(global.fetch).toHaveBeenCalled());

    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({
      uuid: 'uuid-1',
      mpin: '1234',
      newMpin: '1234',
      mpinRequestType: 'RESET_MPIN',
    });

    expect(await screen.findByText('Enter your new 4 digit MPIN')).toBeTruthy();
  });

  test('verifyOldMPIN incorrect attempt -> modal shows Retry + Forgot', async () => {
    global.fetch.mockResolvedValueOnce(
      fetchFailJson({ status: 'FAIL', message: 'Incorrect MPIN. You have 2 attempt(s) left.' })
    );

    const { screen } = renderWithCtx();

    enterPin(screen, '1111');
    pressText(screen, 'Continue');

    expect(await screen.findByText('Incorrect MPIN')).toBeTruthy();
    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(screen.getAllByText(/Forgot MPIN/i).length).toBeGreaterThan(0);

    pressText(screen, 'Retry');
    await waitFor(() => {
      expect(screen.queryByText('Incorrect MPIN')).toBeNull();
    });
  });

  test('verifyOldMPIN locked -> modal shows Close', async () => {
    global.fetch.mockResolvedValueOnce(
      fetchFailJson({ status: 'FAIL', message: 'Your MPIN is locked temporarily.' })
    );

    const { screen } = renderWithCtx();

    enterPin(screen, '1111');
    pressText(screen, 'Continue');

    expect(await screen.findByText('Incorrect MPIN')).toBeTruthy();
    expect(await screen.findByText('Close')).toBeTruthy();

    pressText(screen, 'Close');
    await waitFor(() => {
      expect(screen.queryByText('Incorrect MPIN')).toBeNull();
    });
  });

  test('new -> confirm mismatch shows error', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

    const { screen } = renderWithCtx();

    // old -> new
    enterPin(screen, '1234');
    pressText(screen, 'Continue');
    await screen.findByText('Enter your new 4 digit MPIN');

    // new -> confirm
    enterPin(screen, '5555');
    pressText(screen, 'Continue');
    await screen.findByText('Enter one more time');

    // confirm mismatch
    enterPin(screen, '6666');
    pressText(screen, 'Continue');

    expect(await screen.findByText('New MPIN numbers do not match')).toBeTruthy();
  });

  test('full success flow -> ShowMPINSuccess + navigate MainTabs (setTimeout immediate)', async () => {
    const timeoutSpy = jest
      .spyOn(global, 'setTimeout')
      .mockImplementation((cb) => {
        cb(); // run immediately
        return 0;
      });

    global.fetch
      .mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' })) // verify old
      .mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS', message: 'MPIN changed', title: 'Success' })); // reset

    const { screen, ctx } = renderWithCtx();

    // old -> new
    enterPin(screen, '1234');
    pressText(screen, 'Continue');
    await screen.findByText('Enter your new 4 digit MPIN');

    // new -> confirm
    enterPin(screen, '5555');
    pressText(screen, 'Continue');
    await screen.findByText('Enter one more time');

    // confirm -> reset
    enterPin(screen, '5555');
    pressText(screen, 'Continue');

    await waitFor(() => {
      expect(ctx.ShowMPINSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'MPIN changed', title: 'Success' })
      );
      expect(mockNav.navigate).toHaveBeenCalledWith('MainTabs', {
        screen: 'Home',
        params: { screen: 'HomeScreen' },
      });
    });

    timeoutSpy.mockRestore();
  });

  test('reset FAIL -> shows error + returns to old phase (Forgot link visible again)', async () => {
    global.fetch
      .mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' })) // verify old
      .mockResolvedValueOnce(fetchFailJson({ status: 'FAIL', message: 'Invalid old MPIN' })); // reset fail

    const { screen } = renderWithCtx();

    // old -> new
    enterPin(screen, '1234');
    pressText(screen, 'Continue');
    await screen.findByText('Enter your new 4 digit MPIN');

    // new -> confirm
    enterPin(screen, '5555');
    pressText(screen, 'Continue');
    await screen.findByText('Enter one more time');

    // confirm -> reset fail
    enterPin(screen, '5555');
    pressText(screen, 'Continue');

    expect(await screen.findByText('Invalid old MPIN')).toBeTruthy();

    // old phase indicator
    expect(screen.getAllByText(/Forgot MPIN/i).length).toBeGreaterThan(0);
  });

  test('Header back in confirm phase -> returns to new phase', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

    const { screen } = renderWithCtx();

    // old -> new
    enterPin(screen, '1234');
    pressText(screen, 'Continue');
    await screen.findByText('Enter your new 4 digit MPIN');

    // new -> confirm
    enterPin(screen, '5555');
    pressText(screen, 'Continue');
    await screen.findByText('Enter one more time');

    // back
    fireEvent.press(screen.getByTestId('header-back'));
    expect(await screen.findByText('Enter your new 4 digit MPIN')).toBeTruthy();
  });
  test('verifyOldMPIN: missing uuid in AsyncStorage -> shows Alert and does not call fetch', async () => {
  AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify({}));

  const { screen } = renderWithCtx();

  enterPin(screen, '1234');
  pressText(screen, 'Continue');

  await waitFor(() => {
    expect(Alert.alert).toHaveBeenCalledWith('Error', 'User not found. Please log in again.');
    expect(global.fetch).not.toHaveBeenCalled();
  });
});

test('verifyOldMPIN: FAIL message not locked/blocked/incorrect -> shows inline errorText (no modal)', async () => {
  global.fetch.mockResolvedValueOnce(
    fetchFailJson({ status: 'FAIL', message: 'Some random server error' })
  );

  const { screen } = renderWithCtx();

  enterPin(screen, '1234');
  pressText(screen, 'Continue');

  expect(await screen.findByText('Some random server error')).toBeTruthy();
  expect(screen.queryByText('Incorrect MPIN')).toBeNull(); // modal title not present
});

test('verifyOldMPIN: fetch throws -> shows generic error', async () => {
  global.fetch.mockRejectedValueOnce(new Error('Network'));

  const { screen } = renderWithCtx();

  enterPin(screen, '1234');
  pressText(screen, 'Continue');

  expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
});

test('delete key removes last digit (basic)', async () => {
  // success so it can proceed after 4 digits
  global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

  const { screen } = renderWithCtx();

  enterPin(screen, '1234');
  // delete once -> should become 3 digits, Continue shouldn't call fetch
  pressText(screen, '⌫');
  pressText(screen, 'Continue');

  await waitFor(() => {
    expect(global.fetch).not.toHaveBeenCalled();
  });

  // add back 4th digit, now it should call fetch
  pressDigit(screen, 4);
  pressText(screen, 'Continue');

  await waitFor(() => expect(global.fetch).toHaveBeenCalled());
});

test('Back button in NEW phase returns to OLD phase', async () => {
  global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

  const { screen } = renderWithCtx();

  enterPin(screen, '1234');
  pressText(screen, 'Continue');

  await screen.findByText('Enter your new 4 digit MPIN');
  fireEvent.press(screen.getByTestId('header-back'));

  expect(await screen.findByText('Enter your old 4 digit MPIN')).toBeTruthy();
});

test('Back button in OLD phase calls navigation.goBack', () => {
  const { screen } = renderWithCtx();

  fireEvent.press(screen.getByTestId('header-back'));
  expect(mockNav.goBack).toHaveBeenCalled();
});
});