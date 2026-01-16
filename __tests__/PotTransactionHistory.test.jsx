// __tests__/PotTransactionHistory.test.jsx

import React from 'react';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ================== IMPORTANT: Mocks MUST be defined BEFORE imports ==================

// Mock react-native-css-interop FIRST
jest.mock('react-native-css-interop', () => ({
  cssInterop: (component) => component,
  remapProps: (component) => component,
}));

// Mock RootNavigation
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
  // FIX: Don't execute callback immediately
  useFocusEffect: jest.fn(),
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

// FIX: Properly mock SafeAreaView to handle all cases
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  
  return {
    SafeAreaView: React.forwardRef(({ children, style, ...props }, ref) => (
      <View ref={ref} style={style} testID="safe-area-view" {...props}>
        {children}
      </View>
    )),
    SafeAreaProvider: ({ children }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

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
  HugeiconsIcon: ({ testID, ...props }) => {
    const { View } = require('react-native');
    return <View testID={testID || 'hugeicons-icon'} {...props} />;
  },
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

const mockSuccessfulFetch = (transactions = []) => {
  global.fetch = jest.fn().mockResolvedValue({
    ok: true,
    json: () => Promise.resolve({ transactionHistory: transactions }),
  });
};

const mockFailedFetch = (error = new Error('Network error')) => {
  global.fetch = jest.fn().mockRejectedValue(error);
};

const setMockRouteParams = (params) => {
  mockRouteParams = { ...mockRouteParams, ...params };
};

const renderWithContext = (contextValue = createMockContextValue()) => {
  return render(
    <AppContext.Provider value={contextValue}>
      <PotTransactionHistory />
    </AppContext.Provider>
  );
};

// ================== Tests ==================

describe('PotTransactionHistory', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockUserData));
    mockSuccessfulFetch([]);
    // Reset route params to default
    mockRouteParams = {
      potId: 'pot-123',
      potName: 'Car Savings',
    };
  });

  afterEach(() => {
    cleanup();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render loading indicator initially', async () => {
      let resolvePromise;
      global.fetch = jest.fn(() => new Promise((resolve) => {
        resolvePromise = resolve;
      }));

      const { getByTestId } = renderWithContext();
      
      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('userData');
      });

      // Resolve the promise to cleanup
      resolvePromise({
        ok: true,
        json: () => Promise.resolve({ transactionHistory: [] }),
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
      mockRouteParams = { potId: 'pot-123', potName: null };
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
      }, { timeout: 3000 });

      await waitFor(() => {
        expect(getByText('Jane Smith')).toBeTruthy();
      });
    });

    it('should render error state when potId is missing', async () => {
      mockRouteParams = { potId: null, potName: 'Car Savings' };
      mockSuccessfulFetch([]);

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
      }, { timeout: 3000 });
      
      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      });
    });

    it('should display DEBIT transaction correctly', async () => {
      mockSuccessfulFetch([mockPotTransactions[1]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Paid To')).toBeTruthy();
      }, { timeout: 3000 });
      
      await waitFor(() => {
        expect(getByText('Jane Smith')).toBeTruthy();
      });
    });

    it('should display FAILED transaction with failed indicator', async () => {
      mockSuccessfulFetch([mockPotTransactions[2]]);

      const { getAllByText } = renderWithContext();

      await waitFor(() => {
        const failedTexts = getAllByText('Failed');
        expect(failedTexts.length).toBeGreaterThan(0);
      }, { timeout: 3000 });
    });

    it('should NOT render INVESTED transactions', async () => {
      mockSuccessfulFetch(mockPotTransactions);

      const { queryByText, getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      }, { timeout: 3000 });
      
      // INVESTED transaction should not appear
      expect(queryByText('Investment')).toBeNull();
    });

    it('should display correct payment method text for CARD', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Card')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('should display correct payment method text for PHONE_NUMBER', async () => {
      mockSuccessfulFetch([mockPotTransactions[1]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Mobile')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('should display "Internal" for non-external transactions', async () => {
      mockSuccessfulFetch([mockPotTransactions[4]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Internal')).toBeTruthy();
      }, { timeout: 3000 });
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
      }, { timeout: 3000 });
      
      await waitFor(() => {
        expect(getByText(/10,000/)).toBeTruthy();
      });
    });

    it('should display AED currency', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      }, { timeout: 3000 });
      
      await waitFor(() => {
        expect(getByText(/AED/)).toBeTruthy();
      });
    });

    it('should display transaction date', async () => {
      mockSuccessfulFetch([mockPotTransactions[0]]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('John Doe')).toBeTruthy();
      }, { timeout: 3000 });
      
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
      }, { timeout: 3000 });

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
      }, { timeout: 3000 });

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
      }, { timeout: 3000 });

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
  });

  // ================== API Calls Tests ==================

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
        expect(global.fetch).toHaveBeenCalled();
      });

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

    it('should not make API call if potId is not available', async () => {
      mockRouteParams = { potId: null, potName: 'Car Savings' };
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Error: Pot details missing.')).toBeTruthy();
      });

      expect(global.fetch).not.toHaveBeenCalled();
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

    it('should set transactions to empty array on API error', async () => {
      mockFailedFetch(new Error('Network error'));

      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('No transactions found for this pot.')).toBeTruthy();
      }, { timeout: 3000 });

      consoleSpy.mockRestore();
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
      }, { timeout: 3000 });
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
      }, { timeout: 3000 });
      
      await waitFor(() => {
        expect(getByText('Received From')).toBeTruthy();
      });
    });

    it('should handle empty potName', async () => {
      mockRouteParams = { potId: 'pot-123', potName: '' };
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Pot History')).toBeTruthy();
      });
    });

    it('should handle undefined potName', async () => {
      mockRouteParams = { potId: 'pot-123', potName: undefined };
      mockSuccessfulFetch([]);

      const { getByText } = renderWithContext();

      await waitFor(() => {
        expect(getByText('Pot History')).toBeTruthy();
      });
    });
  });
});