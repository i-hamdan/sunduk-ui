// __tests__/VerifyOtpScreen.test.js

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { TextInput, InteractionManager, Keyboard, Pressable } from 'react-native';

// =====================
// shared navigation + route params
// =====================
let mockNav;
let mockRouteParams = {};

// =====================
// MOCKS (before component import)
// =====================

// RootNavigation mock
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// navigation + route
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

// SafeArea
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// responsive libs
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
}));

// icons
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  Cancel01Icon: 'Cancel01Icon',
}));

jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text>,
  };
});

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

// Images
jest.mock('../assets/sunduqlogo.png', () => 'sunduqlogoimg');
jest.mock('../assets/addpotimages/successfull.png', () => 'successImg');

// =====================
// IMPORTS (after mocks)
// =====================
import VerifyOtpScreen from '../Allcomponents/Mpinscreens/VerifyOtpScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// SETUP
// =====================
let timeoutSpy;

beforeAll(() => {
  global.fetch = jest.fn();
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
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

  mockRouteParams = { email: 'test@example.com' };

  // Prevent focusInputSafely from creating pending timers/handles
  jest.spyOn(InteractionManager, 'runAfterInteractions').mockImplementation((cb) => {
    cb();
    return { cancel: jest.fn() };
  });

  jest.spyOn(Keyboard, 'dismiss').mockImplementation(() => {});

  // Make setTimeout immediate (handles modal-focus timers safely)
  timeoutSpy = jest.spyOn(global, 'setTimeout').mockImplementation((cb) => {
    cb();
    return 0;
  });
});

afterEach(() => {
  timeoutSpy?.mockRestore?.();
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
    ...ctxOverrides,
  };

  return render(
    <AppContext.Provider value={ctx}>
      <VerifyOtpScreen />
    </AppContext.Provider>
  );
};

const getOtpInput = (screen) => screen.UNSAFE_getAllByType(TextInput)[0];

const closeModalByCancelIcon = async (screen) => {
  await screen.findByText('Verification Code Sent');
  fireEvent.press(screen.getByText('Cancel01Icon'));
  await waitFor(() => {
    expect(screen.queryByText('Verification Code Sent')).toBeNull();
  });
};

// =====================
// TESTS
// =====================
describe('VerifyOtpScreen', () => {
  test('renders UI and shows modal on mount', async () => {
    const screen = renderWithCtx();

    // title appears in header + body => multiple
    const titles = screen.getAllByText('Verify OTP');
    expect(titles.length).toBeGreaterThanOrEqual(2);

    expect(screen.getByText('We sent a code to')).toBeTruthy();
    expect(screen.getByText('test@example.com')).toBeTruthy();

    expect(await screen.findByText('Verification Code Sent')).toBeTruthy();
  });

  test('press cancel icon closes modal', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);
  });

  test('pressing overlay closes modal (covers closeModalAndFocusInput)', async () => {
    const screen = renderWithCtx();

    expect(await screen.findByText('Verification Code Sent')).toBeTruthy();

    // Two Pressables inside modal: overlay + close button. Overlay is usually first.
    const pressables = screen.UNSAFE_getAllByType(Pressable);
    fireEvent.press(pressables[0]);

    await waitFor(() => {
      expect(screen.queryByText('Verification Code Sent')).toBeNull();
    });
  });

  test('placeholder shows when otp empty and disappears after typing', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    // placeholder text is rendered as a Text overlay when otp is empty
    expect(screen.getByText('Enter your 4 digit number')).toBeTruthy();

    fireEvent.changeText(getOtpInput(screen), '1');

    expect(screen.queryByText('Enter your 4 digit number')).toBeNull();
  });

  test('focusing input while modal visible closes modal (covers onFocus branch)', async () => {
    const screen = renderWithCtx();

    expect(await screen.findByText('Verification Code Sent')).toBeTruthy();

    fireEvent(getOtpInput(screen), 'focus');

    await waitFor(() => {
      expect(screen.queryByText('Verification Code Sent')).toBeNull();
    });
  });

  test('verify with <4 digits shows validation error', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    fireEvent.changeText(getOtpInput(screen), '12');
    fireEvent.press(screen.getByText('Verify'));

    expect(await screen.findByText('Please enter the 4 digit code')).toBeTruthy();
  });

  test('verify success -> navigates to ResetMpinScreen', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    fireEvent.changeText(getOtpInput(screen), '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Verify'));
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        'https://test-api.com/api/sunduk-service/mpin',
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'test@example.com',
            otp: '1234',
            mpinRequestType: 'VALIDATE_OTP',
          }),
        })
      );
      expect(mockNav.navigate).toHaveBeenCalledWith('ResetMpinScreen', { email: 'test@example.com' });
    });
  });

  test('verify FAIL -> shows invalid code error', async () => {
    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'FAIL' }));

    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    fireEvent.changeText(getOtpInput(screen), '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Verify'));
    });

    expect(
      await screen.findByText('Invalid code. Please check your email and re-enter')
    ).toBeTruthy();
  });

  test('verify response not ok -> shows invalid code error', async () => {
    global.fetch.mockResolvedValueOnce(fetchFailJson({ message: 'bad request' }, 400));

    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    fireEvent.changeText(getOtpInput(screen), '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Verify'));
    });

    expect(
      await screen.findByText('Invalid code. Please check your email and re-enter')
    ).toBeTruthy();
  });

  test('verify network error -> shows generic error', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network'));

    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    fireEvent.changeText(getOtpInput(screen), '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Verify'));
    });

    expect(await screen.findByText('Something went wrong. Try again.')).toBeTruthy();
  });

  test('resend success -> opens modal again', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'SUCCESS' }));

    await act(async () => {
      fireEvent.press(screen.getByText('Resend Code'));
    });

    expect(await screen.findByText('Verification Code Sent')).toBeTruthy();
  });

  test('resend FAIL -> shows "Failed to resend code"', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    global.fetch.mockResolvedValueOnce(fetchOkJson({ status: 'FAIL' }));

    await act(async () => {
      fireEvent.press(screen.getByText('Resend Code'));
    });

    expect(await screen.findByText('Failed to resend code')).toBeTruthy();
  });

  test('resend network error -> shows "Unable to resend code..."', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    global.fetch.mockRejectedValueOnce(new Error('net'));

    await act(async () => {
      fireEvent.press(screen.getByText('Resend Code'));
    });

    expect(await screen.findByText('Unable to resend code. Try again.')).toBeTruthy();
  });

  test('shows loader while verify request pending (then resolves)', async () => {
    const screen = renderWithCtx();
    await closeModalByCancelIcon(screen);

    fireEvent.changeText(getOtpInput(screen), '1234');

    let resolveFetch;
    global.fetch.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          resolveFetch = resolve;
        })
    );

    act(() => {
      fireEvent.press(screen.getByText('Verify'));
    });

    // While loading, "Verify" text disappears because ActivityIndicator replaces it
    expect(screen.queryByText('Verify')).toBeNull();

    // resolve request so test doesn't hang
    await act(async () => {
      resolveFetch(
        await Promise.resolve({
          ok: true,
          json: async () => ({ status: 'SUCCESS' }),
        })
      );
    });

    await waitFor(() => {
      expect(mockNav.navigate).toHaveBeenCalledWith('ResetMpinScreen', { email: 'test@example.com' });
    });
  });
});