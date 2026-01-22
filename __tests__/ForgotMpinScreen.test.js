import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';

jest.mock('autoprefixer', () => ({ data: {} }));

let mockNav;

// RootNavigation mock
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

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

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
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

jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return ({ title }) => (
    <View>
      <Text>{title}</Text>
    </View>
  );
});

// If you don’t have global asset mapper, keep this (path is from __tests__ to assets folder)
jest.mock('../assets/sunduqlogo.png', () => 'sunduqlogoimg');

// IMPORTS
import ForgotMpinScreen from '../Allcomponents/Mpinscreens/ForgotMpinScreen';
import { AppContext } from '../Allcomponents/ContextApi';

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
});

// helpers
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
    ...ctxOverrides,
  };

  return render(
    <AppContext.Provider value={ctx}>
      <ForgotMpinScreen />
    </AppContext.Provider>
  );
};

// press helper: press nearest ancestor with onPress
const getPressableAncestor = (node) => {
  let cur = node;
  while (cur && !(cur.props && typeof cur.props.onPress === 'function')) {
    cur = cur.parent;
  }
  return cur;
};

const pressByText = (screen, text) => {
  const node = screen.getByText(text);
  const pressable = getPressableAncestor(node);
  fireEvent.press(pressable || node);
};

describe('ForgotMpinScreen', () => {
  test('renders basic UI', () => {
    const screen = renderWithCtx();

    expect(screen.getByText('Forget MPIN')).toBeTruthy();
    expect(screen.getByText('Forgot a 4 digit MPIN')).toBeTruthy();
    expect(screen.getByText('Email')).toBeTruthy();
    expect(screen.getByPlaceholderText('Enter your email')).toBeTruthy();
    expect(screen.getByText('Send Verification Code')).toBeTruthy();
  });

  test('spaces-only email -> shows validation error (trim check)', async () => {
    const screen = renderWithCtx();

    fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), '   ');
    pressByText(screen, 'Send Verification Code');

    expect(await screen.findByText('Please enter your registered email')).toBeTruthy();
  });

  test('success: calls API + shows successText + navigates (setTimeout mocked immediate)', async () => {
    // make setTimeout immediate so no timer handle remains
    const timeoutSpy = jest.spyOn(global, 'setTimeout').mockImplementation((cb) => {
      cb();
      return 0;
    });

    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS', message: 'OTP sent' }));

    const screen = renderWithCtx();

    fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'test@example.com');

    await act(async () => {
      pressByText(screen, 'Send Verification Code');
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'https://test-api.com/api/sunduk-service/mpin',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: 'test@example.com', mpinRequestType: 'OTP' }),
        })
      );
    });

    expect(await screen.findByText('Verification code sent successfully!')).toBeTruthy();

    await waitFor(() => {
      expect(mockNav.navigate).toHaveBeenCalledWith('VerifyOtpScreen', { email: 'test@example.com' });
    });

    timeoutSpy.mockRestore();
  });

  test('fail: API returns status FAIL -> shows errorText', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'FAIL', message: 'Email not found' }));

    const screen = renderWithCtx();
    fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'nope@example.com');

    await act(async () => {
      pressByText(screen, 'Send Verification Code');
    });

    expect(await screen.findByText('Email not found')).toBeTruthy();
    expect(mockNav.navigate).not.toHaveBeenCalled();
  });

  test('fail: response not ok -> shows errorText', async () => {
    global.fetch.mockResolvedValueOnce(fetchFailJson({ message: 'Failed to send' }, 400));

    const screen = renderWithCtx();
    fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'x@example.com');

    await act(async () => {
      pressByText(screen, 'Send Verification Code');
    });

    expect(await screen.findByText('Failed to send')).toBeTruthy();
    expect(mockNav.navigate).not.toHaveBeenCalled();
  });

  test('network error -> shows generic error', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network down'));

    const screen = renderWithCtx();
    fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'test@example.com');

    await act(async () => {
      pressByText(screen, 'Send Verification Code');
    });

    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
  });

  test('shows loader while request pending (then resolves so Jest does not hang)', async () => {
    let resolveFetch;

    global.fetch.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    const screen = renderWithCtx();
    fireEvent.changeText(screen.getByPlaceholderText('Enter your email'), 'test@example.com');

    act(() => {
      pressByText(screen, 'Send Verification Code');
    });

    // While loading, button text should be replaced by ActivityIndicator => text missing
    expect(screen.queryByText('Send Verification Code')).toBeNull();

    // Resolve pending request (important)
    await act(async () => {
      resolveFetch(await fetchOkJson({ status: 'FAIL', message: 'stop pending' }));
    });

    expect(await screen.findByText('stop pending')).toBeTruthy();
  });
});