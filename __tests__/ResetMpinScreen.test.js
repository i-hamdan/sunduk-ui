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
}));

// ---------------- Icons ----------------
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
  const { View, Text } = require('react-native');
  return ({ title }) => (
    <View>
      <Text>{title}</Text>
    </View>
  );
});

// ---------------- Image ----------------
jest.mock('../assets/MPINLOCKimg.png', () => 'MPINLOCKimg');

// =====================
// IMPORTS (after mocks)
// =====================

// IMPORTANT: adjust path if needed
import ResetMpinScreen from '../Allcomponents/Mpinscreens/ResetMpinScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// SETUP
// =====================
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

  AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ uuid: 'uuid-1' }));
});

afterEach(() => {
  // safety for any pending timers
  try {
    jest.runOnlyPendingTimers();
  } catch {}
  jest.useRealTimers();
});

// =====================
// HELPERS
// =====================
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
      <ResetMpinScreen />
    </AppContext.Provider>
  );

  return { screen, ctx };
};

// Press nearest ancestor with onPress
const getPressableAncestor = (node) => {
  let cur = node;
  while (cur && !(cur.props && typeof cur.props.onPress === 'function')) {
    cur = cur.parent;
  }
  return cur;
};

// Safe keypad press: 2–9 via unique letters, 1/0 via digit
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

  if (keyLetters[d]) {
    const letterNode = screen.getByText(keyLetters[d]);
    const pressable = getPressableAncestor(letterNode);
    fireEvent.press(pressable);
    return;
  }

  const candidates = screen.getAllByText(d);
  for (let i = candidates.length - 1; i >= 0; i--) {
    const pressable = getPressableAncestor(candidates[i]);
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

const pressButton = (screen, text) => {
  const node = screen.getByText(text);
  const pressable = getPressableAncestor(node);
  fireEvent.press(pressable || node);
};

// =====================
// TESTS
// =====================
describe('ResetMpinScreen', () => {
  test('renders basic UI (new phase)', () => {
    const { screen } = renderWithCtx();

    expect(screen.getByText('Reset MPIN')).toBeTruthy();
    expect(screen.getByText('Reset a 4 digit MPIN')).toBeTruthy();
    expect(screen.getByText('For secure access to your wallet')).toBeTruthy();
    expect(screen.getByText('Enter new 4 digit MPIN')).toBeTruthy();
    expect(screen.getByText('Continue')).toBeTruthy();
  });

  test('new phase: pressing Continue with <4 digits shows error', async () => {
    const { screen } = renderWithCtx();

    enterPin(screen, '12');
    pressButton(screen, 'Continue');

    expect(await screen.findByText('Enter a 4 digit MPIN')).toBeTruthy();
  });

  test('new phase: after entering 4 digits -> moves to confirm phase', async () => {
    const { screen } = renderWithCtx();

    enterPin(screen, '1234');
    pressButton(screen, 'Continue');

    expect(await screen.findByText('Confirm new MPIN')).toBeTruthy();
    expect(screen.getByText('Confirm')).toBeTruthy();
  });

  test('confirm phase: <4 digits shows "Enter the MPIN again"', async () => {
    const { screen } = renderWithCtx();

    // go to confirm
    enterPin(screen, '1234');
    pressButton(screen, 'Continue');
    await screen.findByText('Confirm new MPIN');

    // only 2 digits
    enterPin(screen, '12');
    pressButton(screen, 'Confirm');

    expect(await screen.findByText('Enter the MPIN again')).toBeTruthy();
  });

  test('confirm phase: mismatch shows error', async () => {
    const { screen } = renderWithCtx();

    // go to confirm with 1234
    enterPin(screen, '1234');
    pressButton(screen, 'Continue');
    await screen.findByText('Confirm new MPIN');

    // enter 9999 mismatch
    enterPin(screen, '9999');
    pressButton(screen, 'Confirm');

    expect(await screen.findByText('MPIN numbers do not match')).toBeTruthy();
    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('confirm phase: missing user uuid -> Alert shown, no fetch', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify({}));

    const { screen } = renderWithCtx();

    // go to confirm
    enterPin(screen, '1234');
    pressButton(screen, 'Continue');
    await screen.findByText('Confirm new MPIN');

    // confirm same pin
    enterPin(screen, '1234');
    pressButton(screen, 'Confirm');

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'User not found. Please log in again.');
      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  test('confirm phase: API success -> ShowMPINSuccess + navigates MainTabs (setTimeout immediate)', async () => {
    const timeoutSpy = jest.spyOn(global, 'setTimeout').mockImplementation((cb) => {
      cb(); // immediate
      return 0;
    });

    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS', message: 'MPIN reset', title: 'Success' }));

    const { screen, ctx } = renderWithCtx();

    // new -> confirm
    enterPin(screen, '1234');
    pressButton(screen, 'Continue');
    await screen.findByText('Confirm new MPIN');

    // confirm same pin -> calls API
    enterPin(screen, '1234');
    pressButton(screen, 'Confirm');

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'https://test-api.com/api/sunduk-service/mpin',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            uuid: 'uuid-1',
            newMpin: '1234',
            mpinRequestType: 'FORGOT_MPIN_RESET',
          }),
        })
      );
    });

    expect(ctx.ShowMPINSuccess).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'MPIN reset', title: 'Success' })
    );

    await waitFor(() => {
      expect(mockNav.navigate).toHaveBeenCalledWith('MainTabs', { screen: 'Home' });
    });

    timeoutSpy.mockRestore();
  });

  test('confirm phase: API FAIL -> shows errorText', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'FAIL', message: 'Unable to reset MPIN' }));

    const { screen } = renderWithCtx();

    // new -> confirm
    enterPin(screen, '1234');
    pressButton(screen, 'Continue');
    await screen.findByText('Confirm new MPIN');

    // confirm -> calls API
    enterPin(screen, '1234');
    pressButton(screen, 'Confirm');

    expect(await screen.findByText('Unable to reset MPIN')).toBeTruthy();
  });

  test('confirm phase: network error -> shows generic error', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network down'));

    const { screen } = renderWithCtx();

    // new -> confirm
    enterPin(screen, '1234');
    pressButton(screen, 'Continue');
    await screen.findByText('Confirm new MPIN');

    // confirm -> throws
    enterPin(screen, '1234');
    pressButton(screen, 'Confirm');

    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
  });
});