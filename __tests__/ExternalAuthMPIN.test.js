import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import axios from 'axios';
import CookieManager from '@react-native-cookies/cookies';

// =====================
// shared navigation + route params
// =====================
let mockNav;
let mockRouteParams = {};

// =====================
// MOCKS (must be before component import)
// =====================

// RootNavigation mock (ContextApi sometimes imports it)
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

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

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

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

// WebView mock
jest.mock('react-native-webview', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    WebView: (props) => <View testID="webview" {...props} />,
  };
});

// axios mock
jest.mock('axios', () => ({ post: jest.fn() }));

// CookieManager mock
jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn(),
}));

// CommonHeader mock
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return ({ title }) => (
    <View>
      <Text>{title}</Text>
    </View>
  );
});

//   FIXED PATH (your file is: ./Allcomponents/WithdrawalModal/Extcardpaymoney.jsx)
jest.mock('../Allcomponents/WithdrawalModal/Extcardpaymoney', () => () => null);

// =====================
// IMPORT COMPONENT + CONTEXT
// =====================

// IMPORTANT: this path matches what you wrote
import ExternalAuthMPIN from '../Allcomponents/Mpinscreens/ExternalAuthScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// SETUP
// =====================
let urlListener; // capture Linking listener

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

beforeEach(() => {
  jest.clearAllMocks();

  mockNav = {
    navigate: jest.fn(),
    goBack: jest.fn(),
    replace: jest.fn(),
    setParams: jest.fn(),
  };

  mockRouteParams = {
    uuid: 'uuid-1',
    amount: '100',
    remark: 'Test',
    walletId: 'wallet-1',
    Name: 'Receiver',
    Img: null,
    date: '2026-01-01',
    moneytransfertype: 'Withdrawal',
    paymentMethod: 'CARD',
    leftsideLabel: 'External',
    leftsideImage: null,
    leftsideId: 'ext-1',
    rightsideLabel: 'Pot',
    rightsideImage: null,
    rightsideId: 'pot-1',
    cameFromHome: false,
    pot: { id: 'pot-1', name: 'Emergency' },
  };

  // Linking spies (important for deep-link useEffect)
  const RN = require('react-native');

  urlListener = null;
  jest.spyOn(RN.Linking, 'addEventListener').mockImplementation((eventName, cb) => {
    if (eventName === 'url') urlListener = cb;
    return { remove: jest.fn() };
  });
  jest.spyOn(RN.Linking, 'getInitialURL').mockResolvedValue(null);
  jest.spyOn(RN.Linking, 'openURL').mockResolvedValue(true);
});

// =====================
// HELPERS
// =====================
const renderWithCtx = (ctxOverrides = {}) => {
  const ctx = {
    BACKEND_URL: 'https://test-api.com',
    showSuccess: jest.fn(),
    showFailed: jest.fn(),
    WithdrawalDepositCheck: 'Withdraw',
    ...ctxOverrides,
  };

  const screen = render(
    <AppContext.Provider value={ctx}>
      <ExternalAuthMPIN />
    </AppContext.Provider>
  );

  return { screen, ctx };
};

// press keypad safely: 2-9 via letters, 1/0 via digit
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

const getPressableAncestor = (node) => {
  let cur = node;
  while (cur && !(cur.props && typeof cur.props.onPress === 'function')) {
    cur = cur.parent;
  }
  return cur;
};

const pressDigit = (screen, digit) => {
  const d = String(digit);

  // 2-9: unique letter Text
  if (keyLetters[d]) {
    const letterNode = screen.getByText(keyLetters[d]);
    const pressable = getPressableAncestor(letterNode);
    fireEvent.press(pressable);
    return;
  }

  // 1 and 0: pick a pressable digit node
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

const enterPin = (screen, pin = '1234') => {
  String(pin).split('').forEach((d) => pressDigit(screen, d));
};

// =====================
// TESTS
// =====================
describe('ExternalAuthMPIN', () => {
  test('renders basic UI', () => {
    const { screen } = renderWithCtx();
    expect(screen.getByText('Authorize MPIN')).toBeTruthy();
    expect(screen.getByText('Enter your MPIN')).toBeTruthy();
    expect(screen.getByText('Authorize & Continue')).toBeTruthy();
  });

  test('Authorize with <4 digits shows validation error', async () => {
    const { screen } = renderWithCtx();

    enterPin(screen, '12');
    fireEvent.press(screen.getByText('Authorize & Continue'));

    expect(screen.getByText('Please enter your 4-digit MPIN')).toBeTruthy();
  });

  test('missing payment details -> shows Alert', async () => {
    mockRouteParams = { ...mockRouteParams, uuid: null };

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');
    fireEvent.press(screen.getByText('Authorize & Continue'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Missing payment details.');
    });
  });

  test('success verify -> reads stripe cookie and opens WebView modal', async () => {
    axios.post.mockResolvedValueOnce({ data: { status: 'SUCCESS' } });

    CookieManager.get.mockResolvedValueOnce({
      stripe_checkout_url: { value: 'https://stripe.test/checkout' },
    });

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    expect(await screen.findByText('Payment')).toBeTruthy();
    expect(screen.getByTestId('webview')).toBeTruthy();
  });

  test('success verify but stripe cookie missing -> shows Alert', async () => {
    axios.post.mockResolvedValueOnce({ data: { status: 'SUCCESS' } });
    CookieManager.get.mockResolvedValueOnce({});

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Stripe URL not found.');
    });
  });

  test('incorrect/locked mpin from backend -> opens modal', async () => {
    axios.post.mockResolvedValueOnce({
      data: { status: 'FAILED', message: 'Incorrect MPIN entered' },
    });

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    expect(await screen.findByText('Incorrect MPIN')).toBeTruthy();
    expect(await screen.findByText('Close')).toBeTruthy();
  });

  test('backend error (axios throws) -> opens modal with message', async () => {
    axios.post.mockRejectedValueOnce({
      response: { data: { message: 'Server down' } },
    });

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    expect(await screen.findByText('Incorrect MPIN')).toBeTruthy();
    expect(await screen.findByText('Server down')).toBeTruthy();
  });

  test('WebView intercept: islamicbank:// url triggers Linking.openURL and returns false', async () => {
    const RN = require('react-native');

    axios.post.mockResolvedValueOnce({ data: { status: 'SUCCESS' } });
    CookieManager.get.mockResolvedValueOnce({
      stripe_checkout_url: { value: 'https://stripe.test/checkout' },
    });

    const { screen } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    const webview = screen.getByTestId('webview');
    const fn = webview.props.onShouldStartLoadWithRequest;

    const result = fn({ url: 'islamicbank://payment-success' });

    expect(RN.Linking.openURL).toHaveBeenCalledWith('islamicbank://payment-success');
    expect(result).toBe(false);
  });

  test('Deep link success -> fetch latest transaction -> showSuccess called + goBack', async () => {
    axios.post.mockResolvedValueOnce({ data: { status: 'SUCCESS' } });
    CookieManager.get.mockResolvedValueOnce({
      stripe_checkout_url: { value: 'https://stripe.test/checkout' },
    });

    axios.post.mockResolvedValueOnce({
      data: { transactionHistory: [{ transactionId: 'tx-999' }] },
    });

    const { screen, ctx } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    expect(typeof urlListener).toBe('function');

    await act(async () => {
      urlListener({ url: 'islamicbank://payment-success' });
    });

    await waitFor(() => {
      expect(ctx.showSuccess).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionGroupId: 'tx-999',
          amount: mockRouteParams.amount,
        }),
        mockRouteParams.pot
      );
      expect(mockNav.goBack).toHaveBeenCalled();
    });
  });

  test('Deep link failed -> showFailed called + goBack', async () => {
    axios.post.mockResolvedValueOnce({ data: { status: 'SUCCESS' } });
    CookieManager.get.mockResolvedValueOnce({
      stripe_checkout_url: { value: 'https://stripe.test/checkout' },
    });

    axios.post.mockResolvedValueOnce({
      data: { transactionHistory: [{ transactionId: 'tx-fail-1' }] },
    });

    const { screen, ctx } = renderWithCtx();

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize & Continue'));
    });

    await act(async () => {
      urlListener({ url: 'islamicbank://payment-failed' });
    });

    await waitFor(() => {
      expect(ctx.showFailed).toHaveBeenCalledWith(
        expect.objectContaining({
          transactionGroupId: 'tx-fail-1',
        }),
        mockRouteParams.pot
      );
      expect(mockNav.goBack).toHaveBeenCalled();
    });
  });
});