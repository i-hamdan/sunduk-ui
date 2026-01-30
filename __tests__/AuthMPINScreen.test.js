import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';
import axios from 'axios';

// =====================
// shared state for hooks
// =====================
let mockNav;
let mockRouteParams = {};

// =====================
// MOCKS (MUST BE BEFORE IMPORTS)
// =====================

// ----- RootNavigation mock (prevents real RootNavigation.js executing) -----
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// ----- react-navigation hooks + createNavigationContainerRef (fix your error) -----
jest.mock('@react-navigation/native', () => {
  return {
    useNavigation: () => mockNav,
    useRoute: () => ({ params: mockRouteParams }),
    useIsFocused: () => true,
    useFocusEffect: jest.fn(),

    // IMPORTANT: RootNavigation.js uses this
    createNavigationContainerRef: jest.fn(() => ({
      isReady: jest.fn(() => true),
      navigate: jest.fn(),
      dispatch: jest.fn(),
      getRootState: jest.fn(),
    })),
  };
});

// ----- axios -----
jest.mock('axios', () => ({ post: jest.fn() }));

// ----- eventBus -----
jest.mock('../src/utils/eventBus', () => ({
  emit: jest.fn(),
  on: jest.fn(),
  removeListener: jest.fn(),
}));

// ----- SafeArea -----
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// ----- responsive libs -----
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// ----- CommonHeader -----
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  return ({ title }) => (
    <View>
      <Text>{title}</Text>
    </View>
  );
});

// ----- icons -----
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

// ----- images -----
jest.mock('../assets/MPINLOCKimg.png', () => 'MPINLOCKimg');
jest.mock('../assets/addpotimages/Failed-removebg-preview.png', () => 'faildimg');

// =====================
// IMPORTS (after mocks)
// =====================

// IMPORTANT: based on your stack trace it is here:
import AuthMPINScreen from '../Allcomponents/Mpinscreens/AuthMPIN';
import { AppContext } from '../Allcomponents/ContextApi';
import eventBus from '../src/utils/eventBus';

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

  mockRouteParams = {};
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
    showSuccess: jest.fn(),
    setcamefromchatscreen: jest.fn(),
    userData: { uuid: 'user-uuid-1' },
    setUserData: jest.fn(),
    WithdrawalDepositCheck: 'Withdraw',
    ...ctxOverrides,
  };

  const screen = render(
    <AppContext.Provider value={ctx}>
      <AuthMPINScreen />
    </AppContext.Provider>
  );

  return { screen, ctx };
};

const pressKey = (screen, k) => fireEvent.press(screen.getByText(String(k)));

const enterPin = (screen, pin = '1234') => {
  pin.split('').forEach((d) => pressKey(screen, d));
};

// =====================
// TESTS
// =====================
describe('AuthMPINScreen', () => {
  test('renders basic UI', () => {
    const { screen } = renderWithCtx();
    expect(screen.getByText('Authorize MPIN')).toBeTruthy();
    expect(screen.getByText('Enter your MPIN')).toBeTruthy();
    expect(screen.getByText('Authorize')).toBeTruthy();
  });

  test('Authorize with <4 digits shows validation error', () => {
    const { screen } = renderWithCtx();
    pressKey(screen, 1);
    pressKey(screen, 2);

    fireEvent.press(screen.getByText('Authorize'));
    expect(screen.getByText('Please enter your 4-digit MPIN')).toBeTruthy();
  });

  test('normal transfer success -> fetch TRANSFER_MONEY + showSuccess + goBack', async () => {
    mockRouteParams = {
      uuid: 'user-uuid-1',
      sourceWalletId: 'source-1',
      targetWalletId: 'target-1',
      amount: 500,
      potName: 'My Pot',
      targetWalletName: 'Main Wallet',

      // success details used for showSuccess object
      walletId: 'source-1',
      Name: 'Receiver',
      Img: null,
      date: '2026-01-01',
      moneytransfertype: 'Withdrawal',
      paymentMethod: 'Internal',
      leftsideLabel: 'Receiver',
      leftsideImage: null,
      leftsideId: 'target-1',
      rightsideLabel: 'My Pot',
      rightsideImage: null,
      rightsideId: 'source-1',
    };

    global.fetch.mockResolvedValueOnce(
      fetchOkJson({
        sourceTransactionId: 'tx-source-1',
        targetTransactionId: 'tx-target-1',
      })
    );

    const { screen, ctx } = renderWithCtx({ WithdrawalDepositCheck: 'Withdraw' });

    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });

    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({
      uuid: 'user-uuid-1',
      requestType: 'TRANSFER_MONEY',
      amount: '500',
      sourceWalletId: 'source-1',
      targetWalletId: 'target-1',
      mpin: '1234',
    });

    await waitFor(() => {
      expect(ctx.showSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Transfer Successful' })
      );
      expect(mockNav.goBack).toHaveBeenCalled();
    });
  });

  test('normal transfer incorrect/attempt message -> opens modal with Retry + Forgot MPIN', async () => {
    mockRouteParams = {
      uuid: 'user-uuid-1',
      sourceWalletId: 'source-1',
      targetWalletId: 'target-1',
      amount: 100,
    };

    global.fetch.mockResolvedValueOnce(
      fetchFailJson({ message: 'Incorrect MPIN. You have 2 attempt(s) left.' }, 400)
    );

    const { screen } = renderWithCtx();
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    expect(await screen.findByText('Incorrect MPIN')).toBeTruthy();
    expect(await screen.findByText('Retry')).toBeTruthy();
    expect(await screen.findByText('Forgot MPIN ?')).toBeTruthy();

    fireEvent.press(screen.getByText('Retry'));

    await waitFor(() => {
      expect(screen.queryByText('Incorrect MPIN')).toBeNull();
    });
  });

  test('normal transfer locked (no attempt word) -> modal has Forgot MPIN ? + Close', async () => {
    mockRouteParams = {
      uuid: 'user-uuid-1',
      sourceWalletId: 'source-1',
      targetWalletId: 'target-1',
      amount: 100,
    };

    global.fetch.mockResolvedValueOnce(
      fetchFailJson({ message: 'Your MPIN is locked temporarily.' }, 400)
    );

    const { screen } = renderWithCtx();
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    expect(await screen.findByText('Incorrect MPIN')).toBeTruthy();
    expect(await screen.findByText('Forgot MPIN ?')).toBeTruthy();
    expect(await screen.findByText('Close')).toBeTruthy();

    fireEvent.press(screen.getByText('Close'));
    await waitFor(() => {
      expect(screen.queryByText('Incorrect MPIN')).toBeNull();
    });
  });

  test('requestType=USER_DETAILS -> axios.post + navigation.replace(PersonalInfo)', async () => {
    mockRouteParams = { requestType: 'USER_DETAILS' };

    axios.post.mockResolvedValueOnce({
      data: { fullName: 'John', uuid: 'user-uuid-1' },
      status: 200,
    });

    const { screen } = renderWithCtx({ userData: { uuid: 'user-uuid-1' } });
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
      expect(mockNav.replace).toHaveBeenCalledWith(
        'PersonalInfo',
        expect.objectContaining({ mpinVerified: true })
      );
    });
  });

  test('requestType=VERIFY_MPIN -> calls onSuccess + goBack', async () => {
    const onSuccess = jest.fn();
    mockRouteParams = { requestType: 'VERIFY_MPIN', onSuccess };

    axios.post.mockResolvedValueOnce({ data: true, status: 200 });

    const { screen } = renderWithCtx({ userData: { uuid: 'user-uuid-1' } });
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    await waitFor(() => {
      expect(onSuccess).toHaveBeenCalled();
      expect(mockNav.goBack).toHaveBeenCalled();
    });
  });

  test('fromChat PHONE_NUMBER success -> eventBus.emit + showSuccess + goBack', async () => {
    const setSelectedReminderId = jest.fn();

    mockRouteParams = {
      fromChat: true,
      senderId: 'sender-1',
      receiverId: '+911234567890',
      tempId: 'temp-1',

      amount: '50',
      sourceWalletId: 'wallet-1',
      remark: 'Hello',
      paymentTag: 'tag-1',

      receiverName: 'Ali',
      receiverImg: null,
      sourcePotName: 'Main Wallet',
      sourcePotImg: null,

      selectedReminderId: null,
      setSelectedReminderId,
    };

    global.fetch.mockResolvedValueOnce(
      fetchOkJson({
        transactionGroupId: 'grp-1',
        transactionHistory: [
          {
            transactionId: 'tx-1',
            transactionType: 'DEBIT',
            amount: 50,
            fromWallet: 'Main Wallet',
            fromWalletId: 'wallet-1',
            toWallet: 'Ali',
            toWalletId: '+911234567890',
            transactionLevel: 'EXTERNAL',
            paymentMethod: 'PHONE_NUMBER',
            status: 'SUCCESS',
            dateTime: '2026-01-01T10:00:00',
            paymentTag: 'tag-1',
          },
        ],
      })
    );

    const { screen, ctx } = renderWithCtx();
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    await waitFor(() => {
      expect(eventBus.emit).toHaveBeenCalledWith(
        'CHAT_TX_UPDATE',
        expect.objectContaining({
          tempId: 'temp-1',
          success: true,
          enrichedData: expect.any(Object),
        })
      );

      expect(setSelectedReminderId).toHaveBeenCalledWith(null);
      expect(ctx.setcamefromchatscreen).toHaveBeenCalledWith(true);
      expect(ctx.showSuccess).toHaveBeenCalledWith(
        expect.objectContaining({ message: 'Transfer Successful' })
      );
      expect(mockNav.goBack).toHaveBeenCalled();
    });
  });

  test('fromChat failure -> shows Alert("Transfer Failed")', async () => {
    const setSelectedReminderId = jest.fn();

    mockRouteParams = {
      fromChat: true,
      senderId: 'sender-1',
      receiverId: 'receiver-1',
      tempId: 'temp-1',
      amount: '10',
      sourceWalletId: 'wallet-1',
      setSelectedReminderId,
    };

    global.fetch.mockResolvedValueOnce(fetchFailJson({ message: 'Transaction failed' }, 400));

    const { screen } = renderWithCtx();
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Transfer Failed',
        expect.any(String)
      );
    });
  });

  test('fromChat UPI flow -> sends UPI payload', async () => {
    const setSelectedReminderId = jest.fn();

    mockRouteParams = {
      fromChat: true,
      senderId: 'sender-1',
      receiverId: 'receiver-1',
      tempId: 'temp-1',
      amount: '99',
      recipientUpiId: 'ali@upi',
      paymentTag: 'tag-upi',
      setSelectedReminderId,
    };

    global.fetch.mockResolvedValueOnce(fetchOkJson({ transactionHistory: [{}] }));

    const { screen } = renderWithCtx();
    enterPin(screen, '1234');

    await act(async () => {
      fireEvent.press(screen.getByText('Authorize'));
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
    });

    const body = JSON.parse(global.fetch.mock.calls[0][1].body);
    expect(body).toMatchObject({
      uuid: 'sender-1',
      amount: '99',
      paymentMethod: 'UPI',
      requestType: 'TRANSFER_MONEY',
      mpin: '1234',
      recipientUpiId: 'ali@upi',
      paymentTag: 'tag-upi',
    });
  });
});