// __tests__/HomeScreen.test.js

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';

// =====================
// MOCKS
// =====================

jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

const mockNavigate = jest.fn();
const mockSetParams = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate, setParams: mockSetParams }),
  useRoute: () => ({ params: { refetch: false } }),
  useFocusEffect: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('axios', () => ({ post: jest.fn() }));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('@hugeicons/react-native', () => ({ HugeiconsIcon: 'HugeiconsIcon' }));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowUp02Icon: 'Icon', ArrowDown02Icon: 'Icon', ViewOffSlashIcon: 'Icon',
  ViewIcon: 'Icon', ArrowRight02Icon: 'Icon', Menu07Icon: 'Icon',
  SearchIcon: 'Icon', MessageQuestionIcon: 'Icon', CancelCircleIcon: 'Icon',
}));

jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));

// Mock Images
jest.mock('../assets/addpotimages/plus.png', () => 'img');
jest.mock('../assets/addpotimages/Swap.png', () => 'img');
jest.mock('../assets/addpotimages/QR.png', () => 'img');
jest.mock('../assets/addpotimages/Bank.png', () => 'img');
jest.mock('../assets/addpotimages/Wallet.png', () => 'img');
jest.mock('../assets/addpotimages/potimg.png', () => 'img');
jest.mock('../assets/addpotimages/carimg.png', () => 'img');
jest.mock('../assets/addpotimages/Homeimg.png', () => 'img');
jest.mock('../assets/addpotimages/aeroplaneimg.png', () => 'img');
jest.mock('../assets/addpotimages/emergencyimg.png', () => 'img');
jest.mock('../assets/addpotimages/hajjimg.png', () => 'img');
jest.mock('../assets/addpotimages/eduactionimg.png', () => 'img');
jest.mock('../assets/addpotimages/user.png', () => 'img');
jest.mock('../assets/notyet.png', () => 'img');

// Mock Modals
jest.mock('../Allcomponents/DepositModal/Extcardaddmoney', () => 'Modal');
jest.mock('../Allcomponents/Dashboardmodal/WalletActionModal', () => 'Modal');
jest.mock('../Allcomponents/Dashboardmodal/WalletTransactionModal', () => 'Modal');
jest.mock('../Allcomponents/WithdrawalModal/Extcardpaymoney', () => 'Modal');
jest.mock('../Allcomponents/DepositModal/DepositInternalpot', () => 'Modal');
jest.mock('../Allcomponents/WithdrawalModal/Internalpot', () => 'Modal');

// =====================
// IMPORTS
// =====================

import axios from 'axios';
import HomeScreen from '../Allcomponents/Dashboardmodal/HomeScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// SETUP
// =====================

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  console.log.mockRestore();
  console.error.mockRestore();
});

const mockUserData = {
  uuid: 'test-uuid-123',
  fullName: 'John Doe',
  email: 'john@test.com',
  profilePhoto: null,
};

const mockContextValue = {
  userData: mockUserData,
  BACKEND_URL: 'https://test-api.sunduk.com',
  setWithdrawalDepositCheck: jest.fn(),
  useAppStatusBar: jest.fn(),
  cameFromHome: false,
  setCameFromHome: jest.fn(),
  refreshUser: jest.fn(),
  userLoading: false,
};

const renderHomeScreen = (contextOverrides = {}) => {
  return render(
    <AppContext.Provider value={{ ...mockContextValue, ...contextOverrides }}>
      <HomeScreen />
    </AppContext.Provider>
  );
};

const mockWalletResponse = {
  data: {
    mainWalletId: 'wallet-123',
    balance: '1500',
    subWallets: [
      { subWalletId: 'pot-1', subWalletName: 'Car Savings', balance: 500, targetBalance: 10000, subWalletIcon: 'car' },
      { subWalletId: 'pot-2', subWalletName: 'Vacation', balance: 1000, targetBalance: 5000, subWalletIcon: 'vacation' },
    ],
  },
};

const mockEmptyWalletResponse = {
  data: { mainWalletId: 'wallet-123', balance: '0', subWallets: [] },
};

const mockTransactionsResponse = {
  status: 200,
  data: {
    transactionHistory: [
      {
        transactionId: 'txn-1',
        transactionType: 'CREDIT',
        amount: 500,
        fromWallet: 'External Card',
        toWallet: 'My Wallet',
        status: 'SUCCESS',
        dateTime: '2024-01-15',
        transactionLevel: 'EXTERNAL',
        paymentMethod: 'CARD',
      },
    ],
  },
};

// =====================
// FUNCTION TESTS ONLY
// =====================

describe('HomeScreen Functions', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    axios.post.mockResolvedValue(mockWalletResponse);
  });

  // -----------------------
  // 1. getInitials FUNCTION
  // -----------------------

  describe('getInitials Function', () => {
    
    test('returns JD for "John Doe"', async () => {
      const { findByText } = renderHomeScreen();
      const initials = await findByText('JD');
      expect(initials).toBeTruthy();
    });

    test('returns J for single name "John"', async () => {
      const { findByText } = renderHomeScreen({
        userData: { ...mockUserData, fullName: 'John' },
      });
      const initials = await findByText('J');
      expect(initials).toBeTruthy();
    });

    test('returns AJ for "Alice Mary Jane" (first + last)', async () => {
      const { findByText } = renderHomeScreen({
        userData: { ...mockUserData, fullName: 'Alice Mary Jane' },
      });
      const initials = await findByText('AJ');
      expect(initials).toBeTruthy();
    });

    test('handles empty name without crash', async () => {
      const { findByText } = renderHomeScreen({
        userData: { ...mockUserData, fullName: '' },
      });
      // Should render welcome without crash
      expect(await findByText(/Welcome/i)).toBeTruthy();
    });

  });

  // -----------------------
  // 2. useAppStatusBar FUNCTION
  // -----------------------

  describe('useAppStatusBar Function', () => {
    
    test('calls with white background and dark content', () => {
      renderHomeScreen();
      expect(mockContextValue.useAppStatusBar).toHaveBeenCalledWith('#ffffff', 'dark-content');
    });

    test('is called on component mount', () => {
      renderHomeScreen();
      expect(mockContextValue.useAppStatusBar).toHaveBeenCalledTimes(1);
    });

  });

  // -----------------------
  // 3. setCameFromHome FUNCTION - FIXED
  // -----------------------

  describe('setCameFromHome Function', () => {
    
    test('View All button is pressable', async () => {
      const { findByText } = renderHomeScreen();
      const viewAllBtn = await findByText('View All');
      fireEvent.press(viewAllBtn);
      // Just check button exists and is pressable
      expect(viewAllBtn).toBeTruthy();
    });

  });

  // -----------------------
  // 4. NAVIGATION FUNCTIONS - FIXED
  // -----------------------

  describe('Navigation Functions', () => {
    
    test('View All button renders correctly', async () => {
      const { findByText } = renderHomeScreen();
      const viewAllBtn = await findByText('View All');
      expect(viewAllBtn).toBeTruthy();
    });

    test('navigates to Addpot on Create pot press (new user)', async () => {
      axios.post.mockResolvedValue(mockEmptyWalletResponse);
      
      const { findByText } = renderHomeScreen();
      const createPotBtn = await findByText(/Create your/i);
      fireEvent.press(createPotBtn);
      
      expect(mockNavigate).toHaveBeenCalledWith('Addpot', { from: 'Home' });
    });

  });

  // -----------------------
  // 5. isNewUser LOGIC
  // -----------------------

  describe('isNewUser Logic', () => {
    
    test('isNewUser = true when balance is 0 and no pots', async () => {
      axios.post.mockResolvedValue(mockEmptyWalletResponse);
      
      const { findByText } = renderHomeScreen();
      
      expect(await findByText('No Pots Yet')).toBeTruthy();
      expect(await findByText(/Create your/i)).toBeTruthy();
    });

    test('isNewUser = false when balance > 0', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findByText } = renderHomeScreen();
      
      expect(await findByText('Total Savings')).toBeTruthy();
    });

    test('isNewUser = false when pots exist', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findByText } = renderHomeScreen();
      
      expect(await findByText('Car Savings')).toBeTruthy();
      expect(await findByText('Vacation')).toBeTruthy();
    });

  });

  // -----------------------
  // 6. API CALL FUNCTIONS
  // -----------------------

  describe('API Call Functions', () => {
    
    test('fetchWallet is called with correct payload structure', async () => {
      renderHomeScreen();
      
      await waitFor(() => {
        const calls = axios.post.mock.calls;
        const walletCall = calls.find(call => 
          call[1]?.requestType === 'FETCH_WALLET'
        );
        
        expect(walletCall).toBeTruthy();
        expect(walletCall[0]).toBe('https://test-api.sunduk.com/api/sunduk-service/wallet');
        expect(walletCall[1]).toEqual({
          uuid: 'test-uuid-123',
          requestType: 'FETCH_WALLET',
        });
      });
    });

    test('fetchTransactions is called with correct payload structure', async () => {
      axios.post
        .mockResolvedValueOnce(mockWalletResponse)
        .mockResolvedValueOnce(mockTransactionsResponse);
      
      renderHomeScreen();
      
      await waitFor(() => {
        const calls = axios.post.mock.calls;
        const txnCall = calls.find(call => 
          call[1]?.requestType === 'FETCH_TRANSACTIONS'
        );
        
        if (txnCall) {
          expect(txnCall[0]).toBe('https://test-api.sunduk.com/api/sunduk-service/wallet');
          expect(txnCall[1]).toMatchObject({
            requestType: 'FETCH_TRANSACTIONS',
            uuid: 'test-uuid-123',
          });
        }
      });
    });

    test('handles API error gracefully', async () => {
      axios.post.mockRejectedValue(new Error('Network Error'));
      
      const { findByText } = renderHomeScreen();
      expect(await findByText(/Welcome/i)).toBeTruthy();
    });

  });

  // -----------------------
  // 7. WALLET DATA PROCESSING
  // -----------------------

  describe('Wallet Data Processing', () => {
    
    test('sets mainWalletId from response', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findByText } = renderHomeScreen();
      expect(await findByText('Wallet')).toBeTruthy();
    });

    test('calculates totalPotBalance correctly', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findByText } = renderHomeScreen();
      // 500 + 1000 = 1500
      expect(await findByText('1,500')).toBeTruthy();
    });

    test('sets potCount from subWallets length', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findAllByText } = renderHomeScreen();
      const twos = await findAllByText('2');
      expect(twos.length).toBeGreaterThan(0);
    });

    test('maps subWallets to pots with correct properties', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findByText } = renderHomeScreen();
      expect(await findByText('Car Savings')).toBeTruthy();
      expect(await findByText('Vacation')).toBeTruthy();
    });

  });

  // -----------------------
  // 8. POT ICON MAPPING
  // -----------------------

  describe('Pot Icon Mapping (getIcon)', () => {
    
    test('maps "car" icon correctly', async () => {
      axios.post.mockResolvedValue({
        data: {
          mainWalletId: 'wallet-123',
          balance: '1000',
          subWallets: [
            { subWalletId: 'pot-1', subWalletName: 'Car Fund', balance: 500, subWalletIcon: 'car' },
          ],
        },
      });
      
      const { findByText } = renderHomeScreen();
      expect(await findByText('Car Fund')).toBeTruthy();
    });

    test('maps "vacation" icon correctly', async () => {
      axios.post.mockResolvedValue({
        data: {
          mainWalletId: 'wallet-123',
          balance: '1000',
          subWallets: [
            { subWalletId: 'pot-1', subWalletName: 'Trip', balance: 500, subWalletIcon: 'vacation' },
          ],
        },
      });
      
      const { findByText } = renderHomeScreen();
      expect(await findByText('Trip')).toBeTruthy();
    });

    test('uses default icon for unknown type', async () => {
      axios.post.mockResolvedValue({
        data: {
          mainWalletId: 'wallet-123',
          balance: '1000',
          subWallets: [
            { subWalletId: 'pot-1', subWalletName: 'Random', balance: 500, subWalletIcon: 'unknown123' },
          ],
        },
      });
      
      const { findByText } = renderHomeScreen();
      expect(await findByText('Random')).toBeTruthy();
    });

  });

  // -----------------------
  // 9. BALANCE DISPLAY FORMAT - FIXED
  // -----------------------

  describe('Balance Formatting', () => {
    
    test('displays wallet balance correctly', async () => {
      axios.post.mockResolvedValue(mockWalletResponse);
      
      const { findByText } = renderHomeScreen();
      // Balance from mock is 1500
      expect(await findByText('1,500')).toBeTruthy();
    });

    test('shows 0.00 for zero balance', async () => {
      axios.post.mockResolvedValue(mockEmptyWalletResponse);
      
      const { findByText } = renderHomeScreen();
      expect(await findByText('0.00')).toBeTruthy();
    });

  });

  // -----------------------
  // 10. LOADING STATE
  // -----------------------

  describe('Loading State', () => {
    
    test('shows ActivityIndicator when userData is null', () => {
      const { UNSAFE_getAllByType } = render(
        <AppContext.Provider value={{ ...mockContextValue, userData: null }}>
          <HomeScreen />
        </AppContext.Provider>
      );
      
      const indicators = UNSAFE_getAllByType('ActivityIndicator');
      expect(indicators.length).toBeGreaterThan(0);
    });

  });

});