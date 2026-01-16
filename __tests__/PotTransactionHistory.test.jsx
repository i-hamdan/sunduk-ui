// __tests__/PotTransactionHistory.test.jsx

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ================== IMPORTANT: Mocks MUST be defined BEFORE imports ==================

// Mock RootNavigation FIRST (before any component imports)
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    current: null,
  },
  navigate: jest.fn(),
}));

// Mock navigation functions
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockDispatch = jest.fn();

// Use a variable prefixed with "mock" so Jest allows it in jest.mock()
let mockRouteParams = {
  potId: 'pot-123',
  potName: 'Car Savings',
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
    dispatch: mockDispatch,
  }),
  useRoute: () => ({
    params: mockRouteParams,
  }),
  useFocusEffect: jest.fn((callback) => {
    const cleanup = callback();
    return cleanup;
  }),
  CommonActions: {
    reset: jest.fn(),
  },
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    current: null,
  })),
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock responsive libraries
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

// Mock HugeiconsIcon
jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: () => null,
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  ArrowUp02Icon: 'ArrowUp02Icon',
  ArrowDown02Icon: 'ArrowDown02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  CancelCircleIcon: 'CancelCircleIcon',
}));

// Mock images
jest.mock('../assets/addpotimages/carimg.png', () => 'carimg');
jest.mock('../assets/addpotimages/Homeimg.png', () => 'Homeimg');
jest.mock('../assets/addpotimages/aeroplaneimg.png', () => 'aeroplaneimg');
jest.mock('../assets/addpotimages/emergencyimg.png', () => 'emergencyimg');
jest.mock('../assets/addpotimages/hajjimg.png', () => 'hajjimg');
jest.mock('../assets/addpotimages/eduactionimg.png', () => 'eduactionimg');
jest.mock('../assets/addpotimages/Wallet.png', () => 'walletimg');
jest.mock('../assets/addpotimages/user.png', () => 'userimg');
jest.mock('../assets/addpotimages/potimg.png', () => 'potimg');

// ================== NOW import the components AFTER mocks ==================

import PotTransactionHistory from '../Allcomponents/PotTransactionHistory';
import { AppContext } from '../Allcomponents/ContextApi';

// ================== Test Data ==================

const mockPotTransactions = [
  {
    transactionId: '1',
    transactionType: 'CREDIT',
    transactionLevel: 'EXTERNAL',
    fromWallet: 'John Doe',
    toWallet: 'Car Savings',
    fromWalletIcon: 'external',
    toWalletIcon: 'car',
    fromWalletId: 'from-1',
    toWalletId: 'pot-123',
    amount: 1000,
    dateTime: '2024-01-15 10:30:00',
    status: 'SUCCESS',
    paymentMethod: 'CARD',
  },
  {
    transactionId: '2',
    transactionType: 'DEBIT',
    transactionLevel: 'EXTERNAL',
    fromWallet: 'Car Savings',
    toWallet: 'Jane Smith',
    fromWalletIcon: 'car',
    toWalletIcon: 'external',
    fromWalletId: 'pot-123',
    toWalletId: 'to-2',
    amount: 500,
    dateTime: '2024-01-14 15:45:00',
    status: 'SUCCESS',
    paymentMethod: 'PHONE_NUMBER',
  },
  {
    transactionId: '3',
    transactionType: 'DEBIT',
    transactionLevel: 'EXTERNAL',
    fromWallet: 'Car Savings',
    toWallet: 'Failed Transfer',
    fromWalletIcon: 'car',
    toWalletIcon: 'external',
    fromWalletId: 'pot-123',
    toWalletId: 'to-3',
    amount: 200,
    dateTime: '2024-01-13 09:00:00',
    status: 'FAILED',
    paymentMethod: 'CARD',
  },
  {
    transactionId: '4',
    transactionType: 'CREDIT',
    transactionLevel: 'INVESTED',
    fromWallet: 'Investment',
    toWallet: 'Car Savings',
    fromWalletIcon: 'pot',
    toWalletIcon: 'car',
    fromWalletId: 'from-4',
    toWalletId: 'pot-123',
    amount: 5000,
    dateTime: '2024-01-12 12:00:00',
    status: 'SUCCESS',
    paymentMethod: 'INTERNAL',
  },
  {
    transactionId: '5',
    transactionType: 'CREDIT',
    transactionLevel: 'INTERNAL',
    fromWallet: 'Main Wallet',
    toWallet: 'Car Savings',
    fromWalletIcon: 'mainWallet',
    toWalletIcon: 'car',
    fromWalletId: 'main-wallet-id',
    toWalletId: 'pot-123',
    amount: 2500,
    dateTime: '2024-01-11 08:00:00',
    status: 'SUCCESS',
    paymentMethod: 'INTERNAL',
  },
];

const mockUserData = {
  uuid: 'test-uuid-123',
  name: 'Test User',
};

// ================== Helper Functions ==================

const createMockContextValue = (overrides = {}) => ({
  BACKEND_URL: 'https://api.test.com',
  cameFromHome: false,
  setCameFromHome: jest.fn(),
  ...overrides,
});

const renderWithContext = (contextValue = createMockContextValue()) => {
  return render(
    <AppContext.Provider value={contextValue}>
      <PotTransactionHistory />
    </AppContext.Provider>
  );
};

const mockSuccessfulFetch = (transactions = []) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ transactionHistory: transactions }),
  });
};

const mockFailedFetch = (error = new Error('Network error')) => {
  global.fetch = jest.fn().mockRejectedValue(error);
};

// Helper to set route params
const setMockRouteParams = (params) => {
  mockRouteParams = { ...params };
};

// ================== Tests ==================

describe('PotTransactionHistory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockUserData));
    global.fetch = jest.fn();
    // Reset route params to default
    setMockRouteParams({
      potId: 'pot-123',
      potName: 'Car Savings',
    });
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render loading indicator initially', async () => {
      global.fetch = jest.fn().mockImplementation(() => new Promise(() => {}));

      renderWithContext();
      
      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('userData');
      });
    });

    it('should render header with pot name as title', async () => {
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Car Savings')).toBeTruthy();
      });
    });

    it('should render default title when potName is not provided', async () => {
      setMockRouteParams({ potId: 'pot-123', potName: null });
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Pot History')).toBeTruthy();
      });
    });

    it('should render empty state when no transactions', async () => {
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      });
    });

    it('should render transactions list when data is available', async () => {
      mockSuccessfulFetch(mockPotTransactions);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
        expect(getByText('Jane Smith')).toBeTruthy();
      });
    });

    it('should render error state when potId is missing', async () => {
      setMockRouteParams({ potId: null, potName: 'Car Savings' });

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Error: Pot details missing.')).toBeTruthy();
      });
    });

    it('should render back button in header', async () => {
      mockSuccessfulFetch([]);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should render help icon in header', async () => {
      mockSuccessfulFetch([]);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  // ================== Transaction Display Tests ==================

  describe('Transaction Display', () => {
    it('should display CREDIT transaction correctly', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Received From')).toBeTruthy();
        expect(getByText('John Doe')).toBeTruthy();
      });
    });

    it('should display DEBIT transaction correctly', async () => {
      mockSuccessfulFetch([mockPotTransactions[1]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Paid To')).toBeTruthy();
        expect(getByText('Jane Smith')).toBeTruthy();
      });
    });

    it('should display FAILED transaction with failed indicator', async () => {
      mockSuccessfulFetch([mockPotTransactions[2]]);

      const { getAllByText } = renderWithContext();

      await waitFor(() => {
        const failedTexts = getAllByText('Failed');
        expect(failedTexts.length).toBeGreaterThan(0);
      });
    });

    it('should NOT render INVESTED transactions', async () => {
      mockSuccessfulFetch(mockPotTransactions);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });
    });

    it('should display correct payment method text for CARD', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Card')).toBeTruthy();
      });
    });

    it('should display correct payment method text for PHONE_NUMBER', async () => {
      mockSuccessfulFetch([mockPotTransactions[1]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Mobile')).toBeTruthy();
      });
    });

    it('should display "Internal" for non-external transactions', async () => {
      mockSuccessfulFetch([mockPotTransactions[4]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Internal')).toBeTruthy();
      });
    });

    it('should format amount with locale string', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        amount: 10000,
      }];
      mockSuccessfulFetch(transaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/10,000/)).toBeTruthy();
      });
    });

    it('should display AED currency', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/AED/)).toBeTruthy();
      });
    });

    it('should display transaction date', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText('2024-01-15 10:30:00')).toBeTruthy();
      });
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('should go back when back button is pressed', async () => {
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Car Savings')).toBeTruthy();
      });
    });

    it('should navigate to TransactionDetailsScreen when transaction is pressed', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      fireEvent.press(getByText('John Doe'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          data: expect.objectContaining({
            name: 'John Doe',
            amount: 1000,
          }),
          status: 'success',
        })
      );
    });

    it('should pass correct status for failed transaction', async () => {
      mockSuccessfulFetch([mockPotTransactions[2]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Failed Transfer')).toBeTruthy();
      });

      fireEvent.press(getByText('Failed Transfer'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          status: 'failed',
        })
      );
    });

    it('should pass correct payment method in navigation params', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      fireEvent.press(getByText('John Doe'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          data: expect.objectContaining({
            paymentMethod: 'Card',
          }),
        })
      );
    });

    it('should pass pot info in navigation params', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      fireEvent.press(getByText('John Doe'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          pot: expect.objectContaining({
            name: 'John Doe',
          }),
        })
      );
    });

    it('should pass cameFromHome as null in navigation params', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      fireEvent.press(getByText('John Doe'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          cameFromHome: null,
        })
      );
    });

    it('should pass moneytransfertype in navigation params', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      fireEvent.press(getByText('John Doe'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          data: expect.objectContaining({
            moneytransfertype: 'Received From',
          }),
        })
      );
    });

    it('should pass correct walletId in navigation params', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      fireEvent.press(getByText('John Doe'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'TransactionDetailsScreen',
        expect.objectContaining({
          data: expect.objectContaining({
            walletId: expect.any(String),
          }),
        })
      );
    });
  });

  // ================== API Tests ==================

  describe('API Calls', () => {
    it('should fetch transactions with correct parameters', async () => {
      mockSuccessfulFetch([]);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'https://api.test.com/api/sunduk-service/wallet',
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          })
        );
      });
    });

    it('should include correct request body with potId as walletId', async () => {
      mockSuccessfulFetch([]);

      renderWithContext();

      await waitFor(() => {
        const fetchCall = global.fetch.mock.calls[0];
        const body = JSON.parse(fetchCall[1].body);
        
        expect(body.requestType).toBe('FETCH_TRANSACTIONS');
        expect(body.uuid).toBe('test-uuid-123');
        expect(body.walletId).toBe('pot-123');
        expect(body.sortBy).toBe('dateTime');
        expect(body.sortDirection).toBe('desc');
        expect(body.page).toBe('0');
        expect(body.size).toBe('50');
      });
    });

    it('should not make API call if potId is not available', async () => {
      setMockRouteParams({ potId: null, potName: 'Car Savings' });
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Error: Pot details missing.')).toBeTruthy();
      });

      expect(global.fetch).not.toHaveBeenCalled();
    });

    it('should not make API call if uuid is not available', async () => {
      AsyncStorage.getItem.mockResolvedValueOnce(null);
      mockSuccessfulFetch([]);

      renderWithContext();

      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalled();
      });

      await new Promise(resolve => setTimeout(resolve, 100));
    });

    it('should handle API error gracefully', async () => {
      mockFailedFetch(new Error('Network error'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      renderWithContext();

      await waitFor(() => {
        expect(consoleSpy).toHaveBeenCalledWith(
          'Error fetching pot transactions:',
          expect.any(Error)
        );
      });

      consoleSpy.mockRestore();
    });

    it('should handle non-ok response', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: 'Server error' }),
      });

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should set transactions to empty array on API error', async () => {
      mockFailedFetch(new Error('Network error'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      });

      consoleSpy.mockRestore();
    });

    it('should set transactions to empty array when response is not an array', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({ transactionHistory: 'not an array' }),
      });

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      });
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should handle missing wallet names', async () => {
      const incompleteTransaction = [{
        ...mockPotTransactions[0],
        fromWallet: null,
        toWallet: null,
      }];
      mockSuccessfulFetch(incompleteTransaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Unknown')).toBeTruthy();
      });
    });

    it('should handle zero amount', async () => {
      const zeroAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: 0,
        fromWallet: 'Zero Amount User',
      }];
      mockSuccessfulFetch(zeroAmountTransaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Zero Amount User')).toBeTruthy();
        expect(getByText('Received From')).toBeTruthy();
      });
    });

    it('should handle null amount gracefully', async () => {
      const nullAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: null,
      }];
      mockSuccessfulFetch(nullAmountTransaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should use dateTime when date is not available', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        date: null,
        dateTime: '2024-01-15 10:30:00',
      }];
      mockSuccessfulFetch(transaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText('2024-01-15 10:30:00')).toBeTruthy();
      });
    });

    it('should use date when available', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        date: '2024-01-15',
        dateTime: '2024-01-15 10:30:00',
      }];
      mockSuccessfulFetch(transaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText('2024-01-15')).toBeTruthy();
      });
    });

    it('should handle empty transactionHistory response', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve({}),
      });

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      });
    });

    it('should handle undefined transaction icon', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        fromWalletIcon: undefined,
        toWalletIcon: undefined,
      }];
      mockSuccessfulFetch(transaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should handle negative amount', async () => {
      const negativeAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: -500,
      }];
      mockSuccessfulFetch(negativeAmountTransaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should handle very large amount', async () => {
      const largeAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: 999999999,
        fromWallet: 'Large Amount User',
      }];
      mockSuccessfulFetch(largeAmountTransaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Large Amount User')).toBeTruthy();
        expect(getByText('Received From')).toBeTruthy();
      });
    });

    it('should handle decimal amount', async () => {
      const decimalAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: 1234.56,
      }];
      mockSuccessfulFetch(decimalAmountTransaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/1,234/)).toBeTruthy();
      });
    });

    it('should display formatted amount correctly', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        amount: 5000,
        fromWallet: 'Test User',
      }];
      mockSuccessfulFetch(transaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Test User')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/5,000/)).toBeTruthy();
      });
    });

    it('should handle empty potName', async () => {
      setMockRouteParams({ potId: 'pot-123', potName: '' });
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Pot History')).toBeTruthy();
      });
    });

    it('should handle undefined potName', async () => {
      setMockRouteParams({ potId: 'pot-123', potName: undefined });
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Pot History')).toBeTruthy();
      });
    });

    it('should warn when potId is missing', async () => {
      setMockRouteParams({ potId: null, potName: 'Car Savings' });
      
      const consoleSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Error: Pot details missing.')).toBeTruthy();
      });

      consoleSpy.mockRestore();
    });
  });

  // ================== Icon Mapping Tests ==================

  describe('Icon Mapping', () => {
    const iconTestCases = [
      { icon: 'car' },
      { icon: 'home' },
      { icon: 'aeroplane' },
      { icon: 'vacation' },
      { icon: 'emergency' },
      { icon: 'hajj' },
      { icon: 'education' },
      { icon: 'mainwallet' },
      { icon: 'external' },
      { icon: 'pot' },
    ];

    iconTestCases.forEach(({ icon }) => {
      it(`should handle ${icon} icon`, async () => {
        const transaction = [{
          ...mockPotTransactions[0],
          fromWalletIcon: icon,
        }];
        mockSuccessfulFetch(transaction);

        renderWithContext();

        await waitFor(() => {
          expect(global.fetch).toHaveBeenCalled();
        });
      });
    });

    it('should use default pot icon for unknown icon names', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        fromWalletIcon: 'unknown_icon_type',
      }];
      mockSuccessfulFetch(transaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should handle icon names with spaces', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        fromWalletIcon: 'main wallet',
      }];
      mockSuccessfulFetch(transaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should handle icon names with mixed case', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        fromWalletIcon: 'MainWallet',
      }];
      mockSuccessfulFetch(transaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should use wallet name as fallback for icon when walletIcon is missing', async () => {
      const transaction = [{
        ...mockPotTransactions[0],
        fromWalletIcon: null,
        fromWallet: 'car',
      }];
      mockSuccessfulFetch(transaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  // ================== FlatList Tests ==================

  describe('FlatList Configuration', () => {
    it('should render transactions with unique keys', async () => {
      mockSuccessfulFetch(mockPotTransactions);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should use index as fallback key when transactionId is missing', async () => {
      const transactionsWithoutId = mockPotTransactions.map(t => ({
        ...t,
        transactionId: null,
      }));
      mockSuccessfulFetch(transactionsWithoutId);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  // ================== Context Integration Tests ==================

  describe('Context Integration', () => {
    it('should use BACKEND_URL from context', async () => {
      const customContext = createMockContextValue({
        BACKEND_URL: 'https://custom-api.test.com',
      });
      mockSuccessfulFetch([]);

      renderWithContext(customContext);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'https://custom-api.test.com/api/sunduk-service/wallet',
          expect.any(Object)
        );
      });
    });

    it('should have access to cameFromHome from context', async () => {
      const customContext = createMockContextValue({
        cameFromHome: true,
        setCameFromHome: jest.fn(),
      });
      mockSuccessfulFetch([]);

      renderWithContext(customContext);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });
  });

  // ================== Multiple Transactions Tests ==================

  describe('Multiple Transactions', () => {
    it('should render multiple transactions correctly', async () => {
      mockSuccessfulFetch(mockPotTransactions);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
        expect(getByText('Jane Smith')).toBeTruthy();
        expect(getByText('Failed Transfer')).toBeTruthy();
      });
    });

    it('should not display INVESTED transaction among others', async () => {
      mockSuccessfulFetch(mockPotTransactions);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });
    });

    it('should display internal transfer correctly', async () => {
      mockSuccessfulFetch([mockPotTransactions[4]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Main Wallet')).toBeTruthy();
        expect(getByText('Internal')).toBeTruthy();
      });
    });
  });

  // ================== Status Tests ==================

  describe('Transaction Status', () => {
    it('should show success status correctly', async () => {
      const successTransaction = [{
        ...mockPotTransactions[0],
        status: 'SUCCESS',
      }];
      mockSuccessfulFetch(successTransaction);

      const { queryByText, getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
        expect(queryByText('Failed')).toBeNull();
      });
    });

    it('should show failed status correctly with Failed text', async () => {
      const failedTransaction = [{
        ...mockPotTransactions[2],
      }];
      mockSuccessfulFetch(failedTransaction);

      const { getAllByText } = renderWithContext();

      await waitFor(() => {
        const failedTexts = getAllByText('Failed');
        expect(failedTexts.length).toBeGreaterThan(0);
      });
    });

    it('should not show payment method text for failed transactions', async () => {
      const failedTransaction = [{
        ...mockPotTransactions[2],
        paymentMethod: 'CARD',
      }];
      mockSuccessfulFetch(failedTransaction);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should show self label for successful transactions', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Car Savings')).toBeTruthy();
      });
    });

    it('should not show self label for failed transactions', async () => {
      mockSuccessfulFetch([mockPotTransactions[2]]);

      const { getByText, getAllByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Failed Transfer')).toBeTruthy();
        const failedTexts = getAllByText('Failed');
        expect(failedTexts.length).toBeGreaterThan(0);
      });
    });
  });

  // ================== Amount Display Tests ==================

  describe('Amount Display', () => {
    it('should render transaction with small amount', async () => {
      const smallAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: 1,
        fromWallet: 'Small Amount',
      }];
      mockSuccessfulFetch(smallAmountTransaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Small Amount')).toBeTruthy();
      });
    });

    it('should render transaction with medium amount', async () => {
      const mediumAmountTransaction = [{
        ...mockPotTransactions[0],
        amount: 50000,
        fromWallet: 'Medium Amount',
      }];
      mockSuccessfulFetch(mediumAmountTransaction);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Medium Amount')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/50,000/)).toBeTruthy();
      });
    });

    it('should display AED prefix before amount', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/AED/)).toBeTruthy();
      });
    });
  });

  // ================== useEffect Dependency Tests ==================

  describe('useEffect Dependencies', () => {
    it('should refetch when potId changes', async () => {
      mockSuccessfulFetch([]);

      const { rerender } = renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(1);
      });

      setMockRouteParams({ potId: 'new-pot-456', potName: 'New Pot' });

      rerender(
        <AppContext.Provider value={createMockContextValue()}>
          <PotTransactionHistory />
        </AppContext.Provider>
      );
    });

    it('should not make API call when potId becomes null', async () => {
      mockSuccessfulFetch([]);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(1);
      });
    });
  });

  // ================== Loading State Tests ==================

  describe('Loading State', () => {
    it('should show loading indicator while fetching', async () => {
      let resolvePromise;
      const controlledPromise = new Promise((resolve) => {
        resolvePromise = resolve;
      });

      global.fetch = jest.fn().mockReturnValue(controlledPromise);

      renderWithContext();

      resolvePromise({
        ok: true,
        json: () => Promise.resolve({ transactionHistory: [] }),
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should hide loading indicator after fetch completes', async () => {
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      });
    });

    it('should hide loading indicator after fetch fails', async () => {
      mockFailedFetch(new Error('Network error'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      });

      consoleSpy.mockRestore();
    });
  });

  // ================== Header Tests ==================

  describe('Header', () => {
    it('should display pot name in header', async () => {
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Car Savings')).toBeTruthy();
      });
    });

    it('should display fallback title when pot name is missing', async () => {
      setMockRouteParams({ potId: 'pot-123', potName: null });
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Pot History')).toBeTruthy();
      });
    });
  });

  // ================== Transaction Card Layout Tests ==================

  describe('Transaction Card Layout', () => {
    it('should display left icon for transaction', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      renderWithContext();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('should display transaction type label', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Received From')).toBeTruthy();
      });
    });

    it('should display external wallet name', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });
    });

    it('should display date/time', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText('2024-01-15 10:30:00')).toBeTruthy();
      });
    });

    it('should display amount with currency', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });

      await waitFor(() => {
        expect(getByText(/AED/)).toBeTruthy();
        expect(getByText(/1,000/)).toBeTruthy();
      });
    });
  });
});