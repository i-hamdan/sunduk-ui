import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

import PotsDetails from '../Allcomponents/Potsection/PotsDetails';
import { AppContext } from '../Allcomponents/ContextApi';

// ==================== MOCKS ====================

jest.mock('axios');
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

// WebView & Cookies mock - ADD THIS
jest.mock('react-native-webview', () => ({
  WebView: 'WebView',
}));

jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn(),
  set: jest.fn(),
  clearAll: jest.fn(),
}));

jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn(),
  useNavigation: () => ({ navigate: jest.fn(), goBack: jest.fn() }),
}));

jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { navigate: jest.fn() },
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v, verticalScale: (v) => v, moderateScale: (v) => v,
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowUp02Icon: 'ArrowUp02Icon', ArrowDown02Icon: 'ArrowDown02Icon',
  DeleteThrowIcon: 'DeleteThrowIcon', Pen01Icon: 'Pen01Icon',
  ArrowLeft02Icon: 'ArrowLeft02Icon', MessageQuestionIcon: 'MessageQuestionIcon',
  CancelCircleIcon: 'CancelCircleIcon', InformationCircleIcon: 'InformationCircleIcon',
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
}));

jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return { HugeiconsIcon: ({ icon }) => <Text testID={`icon-${icon}`}>{icon}</Text> };
});

// Image mocks
jest.mock('../../assets/notyet.png', () => 'notyet');
jest.mock('../../assets/investimg.png', () => 'invest');
jest.mock('../../assets/addpotimages/potimg.png', () => 'potimg');
jest.mock('../../assets/addpotimages/carimg.png', () => 'carimg');
jest.mock('../../assets/addpotimages/Homeimg.png', () => 'Homeimg');
jest.mock('../../assets/addpotimages/aeroplaneimg.png', () => 'aeroplaneimg');
jest.mock('../../assets/addpotimages/emergencyimg.png', () => 'emergencyimg');
jest.mock('../../assets/addpotimages/hajjimg.png', () => 'hajjimg');
jest.mock('../../assets/addpotimages/eduactionimg.png', () => 'eduactionimg');
jest.mock('../../assets/addpotimages/Wallet.png', () => 'wallet');
jest.mock('../../assets/addpotimages/Bank.png', () => 'bank');
jest.mock('../../assets/addpotimages/QR.png', () => 'QR');
jest.mock('../../assets/addpotimages/Card.png', () => 'card');
jest.mock('../../assets/addpotimages/user.png', () => 'user');

// Modal mocks
jest.mock('../Allcomponents/WithdrawalModal/Internalwallet', () => 'Internalwallet');
jest.mock('../Allcomponents/WithdrawalModal/Internalpot', () => 'Internalpot');
jest.mock('../Allcomponents/WithdrawalModal/Externalwallet', () => 'Externalwallet');
jest.mock('../Allcomponents/WithdrawalModal/Extcardpaymoney', () => 'PayMoneyModal');
jest.mock('../Allcomponents/DepositModal/DepositInternalwallet', () => 'DepositInternalwallet');
jest.mock('../Allcomponents/DepositModal/DepositInternalpot', () => 'DepositInternalpot');
jest.mock('../Allcomponents/DepositModal/DepositExternalwallet', () => 'DepositExternalwallet');
jest.mock('../Allcomponents/DepositModal/Extcardaddmoney', () => 'AddMoneyModal');
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => 'CommonHeader');

beforeAll(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn();
});

const pressDeep = (node) => {
  if (!node) return;
  try { fireEvent.press(node); } catch {}
  try { fireEvent.press(node.parent); } catch {}
};

// ==================== TESTS ====================

describe('PotsDetails', () => {
  const mockPot = {
    id: 'pot-123', name: 'Car Savings', saved: 5000, goal: 20000,
    created: '01 Jan 2025', goalDate: '31 Dec 2025', progress: 0.25,
    img: 'carimg', mainWalletId: 'main-1', isInvested: false,
    isCancelInvestment: false, gainOrLossPercentage: 0,
  };

  const mockPots = [mockPot, { id: 'pot-456', name: 'Home', saved: 10000, goal: 50000 }];

  const ctx = {
    setWithdrawalDepositCheck: jest.fn(), showDelete: jest.fn(),
    showDeleteSuccess: jest.fn(), showDeleteFailed: jest.fn(),
    BACKEND_URL: 'https://api.test.com', cameFromHome: false,
    setCameFromHome: jest.fn(), potsDetailRefresh: false, setpotsDetailRefresh: jest.fn(),
  };

  const renderScreen = (potOverrides = {}, ctxOverrides = {}) =>
    render(
      <AppContext.Provider value={{ ...ctx, ...ctxOverrides }}>
        <PotsDetails route={{ params: { pot1: { ...mockPot, ...potOverrides }, pots: mockPots } }} />
      </AppContext.Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ uuid: 'user-1' }));
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ subWallets: [], transactionHistory: [] }),
    });
    axios.post.mockResolvedValue({ data: { message: 'Success' } });
  });

  // ========== POSITIVE ==========

 test('renders pot details correctly', async () => {
  const screen = renderScreen();
  await waitFor(() => {
    expect(screen.getByText('Car Savings')).toBeTruthy();
    expect(screen.getByText('5000')).toBeTruthy();
    expect(screen.getByText(/20,000/)).toBeTruthy();
  });
});

  test('renders insight cards and buttons', async () => {
    const screen = renderScreen();
    await waitFor(() => {
      expect(screen.getByText('Sharia Insights')).toBeTruthy();
      expect(screen.getByText('Risk Insights')).toBeTruthy();
      expect(screen.getByText('Send Money')).toBeTruthy();
      expect(screen.getByText('Add Money')).toBeTruthy();
    });
  });

  const mockPotWithInvestment = {
  ...mockPot,
  isInvested: false, 
};

test('shows investment states correctly', async () => {
  
  let screen = renderScreen();
  await waitFor(() => {
    expect(screen.getByText('Invest Amount')).toBeTruthy();
  });
  screen.unmount();
});

  test('opens modals on button press', async () => {
    const screen = renderScreen();
    
    // Send Money modal
    await waitFor(() => pressDeep(screen.getByText('Send Money')));
    await waitFor(() => expect(screen.getByText('Send Money To')).toBeTruthy());
    pressDeep(screen.getByText('✕'));
    
    // Add Money modal
    await waitFor(() => pressDeep(screen.getByText('Add Money')));
    await waitFor(() => expect(screen.getByText('Add Money From')).toBeTruthy());
  });

  test('delete button calls showDelete', async () => {
    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getByTestId('icon-DeleteThrowIcon')));
    expect(ctx.showDelete).toHaveBeenCalledWith(expect.objectContaining({ id: 'pot-123' }));
  });

  // ========== NEGATIVE ==========

  test('shows "No pot data found" when pot is null', async () => {
    const screen = render(
      <AppContext.Provider value={ctx}>
        <PotsDetails route={{ params: { pot1: null, pots: [] } }} />
      </AppContext.Provider>
    );
    await waitFor(() => expect(screen.getByText('No pot data found')).toBeTruthy());
  });

  test('handles edge cases for progress calculation', async () => {
    // Zero goal
    let screen = renderScreen({ goal: 0 });
    await waitFor(() => expect(screen.getByText('0.0%')).toBeTruthy());
    screen.unmount();

    // Over 100%
    screen = renderScreen({ saved: 25000, goal: 20000 });
    await waitFor(() => expect(screen.getByText('100.0%')).toBeTruthy());
  });

test('alerts for pot transfer restrictions', async () => {
  Alert.alert.mockClear();
  
  const screen = renderScreen();
  
  await waitFor(() => expect(screen.getByText('Send Money')).toBeTruthy());
  
  fireEvent.press(screen.getByText('Send Money'));
  
  await waitFor(() => expect(screen.getByText('Pots')).toBeTruthy());
  
  fireEvent.press(screen.getAllByText('Pots')[0]);
  
  await waitFor(() => {
    expect(Alert.alert).toHaveBeenCalledWith('Not Enough Pots', expect.any(String));
  });
});

  test('handles API errors gracefully', async () => {
    AsyncStorage.getItem.mockResolvedValue(null);
    global.fetch.mockRejectedValueOnce(new Error('Network'));
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('Car Savings')).toBeTruthy());
  });

  // ========== TRANSACTIONS ==========

  test('renders transactions and handles states', async () => {
    // Success transaction
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        transactionHistory: [{
          transactionId: 'tx-1', fromWalletId: 'pot-123', toWalletId: 'pot-456',
          fromWallet: 'Car', toWallet: 'Home', amount: 500,
          transactionType: 'DEBIT', status: 'SUCCESS', date: '15 Jan',
          transactionLevel: 'INTERNAL',
        }],
      }),
    });
    let screen = renderScreen();
    await waitFor(() => expect(screen.getByText('Paid To')).toBeTruthy());
    screen.unmount();

    // Failed transaction
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        transactionHistory: [{
          transactionId: 'tx-1', fromWalletId: 'pot-123',
          amount: 500, transactionType: 'DEBIT', status: 'FAILED', date: '15 Jan',
        }],
      }),
    });
    screen = renderScreen();
    await waitFor(() => expect(screen.getByText('Failed')).toBeTruthy());
  });

  test('filters INVESTED transactions', async () => {
    global.fetch.mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        transactionHistory: [
          { transactionId: 'tx-1', transactionLevel: 'INVESTED', amount: 1000 },
          { transactionId: 'tx-2', transactionLevel: 'INTERNAL', fromWallet: 'Test',
            amount: 500, transactionType: 'CREDIT', status: 'SUCCESS', date: '15 Jan' },
        ],
      }),
    });
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('Received From')).toBeTruthy());
  });

  test('refresh and delete flows', async () => {
    // Refresh
    renderScreen({}, { potsDetailRefresh: true });
    await waitFor(() => expect(ctx.setpotsDetailRefresh).toHaveBeenCalledWith(false));

    // Delete failure
    jest.clearAllMocks();
    global.fetch.mockResolvedValue({
      ok: false,
      json: () => Promise.resolve({ message: 'Delete failed' }),
    });
    ctx.showDelete.mockImplementation(({ onConfirm }) => onConfirm());
    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getByTestId('icon-DeleteThrowIcon')));
    await waitFor(() => expect(ctx.showDeleteFailed).toHaveBeenCalled());
  });
});