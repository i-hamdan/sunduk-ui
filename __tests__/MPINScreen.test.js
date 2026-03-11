import React from 'react';
import { render, fireEvent, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

let mockNav;
let mockRouteParams = {};

// ---------------- RootNavigation mock ----------------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// ---------------- navigation + route ----------------
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => mockNav,
  useRoute: () => ({ params: mockRouteParams }),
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

// ---------------- CommonHeader mock with back button ----------------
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

// ---------------- image mock ----------------
jest.mock('../assets/MPINLOCKimg.png', () => 'MPINLOCKimg');

// =====================
// IMPORTS (after mocks)
// =====================
import MPINScreen from '../Allcomponents/Mpinscreens/MPINScreen';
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

  mockRouteParams = {}; // default

  AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ uuid: 'uuid-1' }));
});

// =====================
// HELPERS
// =====================
const fetchOk = (jsonData) =>
  Promise.resolve({
    ok: true,
    json: async () => jsonData,
  });

const fetchNotOk = () =>
  Promise.resolve({
    ok: false,
    json: async () => ({ message: 'fail' }),
  });

const renderWithCtx = (ctxOverrides = {}) => {
  const ctx = {
    BACKEND_URL: 'https://test-api.com',
    ShowMPINSuccess: jest.fn(),
    ...ctxOverrides,
  };

  const screen = render(
    <AppContext.Provider value={ctx}>
      <MPINScreen />
    </AppContext.Provider>
  );

  return { screen, ctx };
};

const getPressableAncestor = (node) => {
  let cur = node;
  while (cur && !(cur.props && typeof cur.props.onPress === 'function')) {
    cur = cur.parent;
  }
  return cur;
};

// keypad safe press: 2–9 via unique letters, 1/0 via digit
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

  // 2-9 via letters
  if (keyLetters[d]) {
    const letterNode = screen.getByText(keyLetters[d]);
    const pressable = getPressableAncestor(letterNode);
    fireEvent.press(pressable);
    return;
  }

  // 1 and 0 via digit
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

const pressDelete = (screen) => {
  const node = screen.getByText('⌫');
  const pressable = getPressableAncestor(node);
  fireEvent.press(pressable || node);
};

const enterPin = (screen, pin) => {
  String(pin).split('').forEach((d) => pressDigit(screen, d));
};

// Make all component setTimeout callbacks run immediately (prevents hangs)
const runTimeoutsImmediately = () => {
  return jest.spyOn(global, 'setTimeout').mockImplementation((cb) => {
    cb();
    return 0;
  });
};

// flush microtasks
const flushPromises = () => new Promise((resolve) => setImmediate(resolve));

// =====================
// TESTS
// =====================
describe('MPINScreen (Create MPIN)', () => {
  test('renders enter phase UI', () => {
    const { screen } = renderWithCtx();

    expect(screen.getByText('Create MPIN')).toBeTruthy();
    expect(screen.getByText('Create a 4 digit MPIN')).toBeTruthy();
    expect(screen.getByText('Enter your four digit MPIN')).toBeTruthy();
    expect(screen.getByText('Continue')).toBeTruthy();
  });

test('press Continue with <4 digits shows error (caption + error both present)', () => {
  const { screen } = renderWithCtx();

  enterPin(screen, '12');

  const continueNode = screen.getByText('Continue');
  fireEvent.press(getPressableAncestor(continueNode));

  const matches = screen.getAllByText('Enter your four digit MPIN');
  expect(matches.length).toBeGreaterThanOrEqual(2);
});

  test('entering 4 digits switches to confirm phase (setTimeout immediate)', async () => {
    const t = runTimeoutsImmediately();
    const { screen } = renderWithCtx();

    act(() => {
      enterPin(screen, '1234');
    });

    expect(screen.getByText('Enter one more time')).toBeTruthy();
    expect(screen.getByText('Confirm')).toBeTruthy();

    t.mockRestore();
  });

  test('Header back in confirm phase returns to enter phase', async () => {
    const t = runTimeoutsImmediately();
    const { screen } = renderWithCtx();

    act(() => {
      enterPin(screen, '1234'); // goes confirm
    });

    fireEvent.press(screen.getByTestId('header-back'));

    expect(screen.getByText('Enter your four digit MPIN')).toBeTruthy();
    expect(screen.getByText('Continue')).toBeTruthy();

    t.mockRestore();
  });

  test('confirm mismatch shows "MPIN numbers do not match"', async () => {
    const t = runTimeoutsImmediately();
    const { screen } = renderWithCtx();

    act(() => {
      enterPin(screen, '1234'); // to confirm
    });

    act(() => {
      enterPin(screen, '9999'); // mismatch
    });

    expect(screen.getByText('MPIN numbers do not match')).toBeTruthy();
    t.mockRestore();
  });

  test('success flow: match -> AsyncStorage + fetch + ShowMPINSuccess + navigate (setTimeout immediate)', async () => {
    const t = runTimeoutsImmediately();

    global.fetch.mockResolvedValueOnce(fetchOk({ message: 'MPIN set', title: 'Success' }));

    const { screen, ctx } = renderWithCtx();

    act(() => {
      enterPin(screen, '1234'); // to confirm
    });

    await act(async () => {
      enterPin(screen, '1234'); // triggers handleSuccess
      await flushPromises();
    });

    expect(AsyncStorage.getItem).toHaveBeenCalledWith('userData');
    expect(global.fetch).toHaveBeenCalledWith(
      'https://test-api.com/api/sunduk-service/mpin',
      expect.objectContaining({
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          uuid: 'uuid-1',
          mpin: '1234',
          mpinRequestType: 'SET_MPIN',
        }),
      })
    );

    expect(ctx.ShowMPINSuccess).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'MPIN set', title: 'Success' })
    );

    // because 2000ms timeout also immediate
    expect(mockNav.navigate).toHaveBeenCalledWith('MainTabs', {
      screen: 'Home',
      params: { screen: 'HomeScreen' },
    });

    t.mockRestore();
  });

  test('missing uuid in AsyncStorage -> Alert shown and fetch not called', async () => {
    const t = runTimeoutsImmediately();
    AsyncStorage.getItem.mockResolvedValueOnce(JSON.stringify({}));

    const { screen } = renderWithCtx();

    act(() => {
      enterPin(screen, '1234'); // to confirm
    });

    await act(async () => {
      enterPin(screen, '1234');
      await flushPromises();
    });

    expect(Alert.alert).toHaveBeenCalledWith('Error', 'User not found. Please log in again.');
    expect(global.fetch).not.toHaveBeenCalled();

    t.mockRestore();
  });

  test('backend res.ok false -> shows Alert unable to set MPIN', async () => {
    const t = runTimeoutsImmediately();
    global.fetch.mockResolvedValueOnce(fetchNotOk());

    const { screen } = renderWithCtx();

    act(() => {
      enterPin(screen, '1234');
    });

    await act(async () => {
      enterPin(screen, '1234');
      await flushPromises();
    });

    expect(Alert.alert).toHaveBeenCalledWith(
      'Error',
      'Unable to set MPIN. Please try again later.'
    );

    t.mockRestore();
  });

  test('delete key reduces pin length (still in enter phase)', () => {
    const { screen } = renderWithCtx();

    act(() => {
      enterPin(screen, '123');
    });
    act(() => {
      pressDelete(screen);
    });

    // still enter caption (not confirm)
    expect(screen.getByText('Enter your four digit MPIN')).toBeTruthy();
  });
});