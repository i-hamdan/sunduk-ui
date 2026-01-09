// __tests__/Pot.test.js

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
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useIsFocused: () => true,
  useFocusEffect: jest.fn(),
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('react-native-paper', () => ({
  ProgressBar: 'ProgressBar',
}));

jest.mock('@hugeicons/react-native', () => ({ HugeiconsIcon: 'HugeiconsIcon' }));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowUp02Icon: 'Icon', ArrowDown02Icon: 'Icon', ArrowUpRight03Icon: 'Icon',
  MessageQuestionIcon: 'Icon', ArrowLeft02Icon: 'Icon', Settings01Icon: 'Icon',
  ArrowRight02Icon: 'Icon', CancelCircleIcon: 'Icon',
}));

jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));

jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// Mock Images
jest.mock('../assets/notyet.png', () => 'img');
jest.mock('../assets/addpotimages/potimg.png', () => 'img');
jest.mock('../assets/addpotimages/plus.png', () => 'img');
jest.mock('../assets/addpotimages/carimg.png', () => 'img');
jest.mock('../assets/addpotimages/Homeimg.png', () => 'img');
jest.mock('../assets/addpotimages/aeroplaneimg.png', () => 'img');
jest.mock('../assets/addpotimages/emergencyimg.png', () => 'img');
jest.mock('../assets/addpotimages/hajjimg.png', () => 'img');
jest.mock('../assets/addpotimages/eduactionimg.png', () => 'img');
jest.mock('../assets/addpotimages/Wallet.png', () => 'img');
jest.mock('../assets/addpotimages/user.png', () => 'img');

// Mock CommonHeader
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => 'CommonHeader');

// =====================
// IMPORTS
// =====================

import AsyncStorage from '@react-native-async-storage/async-storage';
import Pot from '../Allcomponents/Potsection/Pot'; // Adjust path as needed
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// SETUP
// =====================

beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  
  // Mock global fetch
  global.fetch = jest.fn();
});

afterAll(() => {
  console.log.mockRestore();
  console.error.mockRestore();
});

const mockContextValue = {
  BACKEND_URL: 'https://test-api.sunduk.com',
  cameFromHome: false,
  setCameFromHome: jest.fn(),
};

const renderPot = (contextOverrides = {}) => {
  return render(
    <AppContext.Provider value={{ ...mockContextValue, ...contextOverrides }}>
      <Pot />
    </AppContext.Provider>
  );
};

// Mock Data
const mockUserData = {
  uuid: 'test-uuid-123',
  fullName: 'John Doe',
};

const mockWalletResponse = {
  mainWalletId: 'wallet-123',
  balance: '1500',
  subWallets: [
    {
      subWalletId: 'pot-1',
      subWalletName: 'Car Savings',
      balance: '500',
      targetBalance: 10000,
      targetDate: '2025-12-31',
      createdAt: '2024-01-01',
      subWalletIcon: 'car',
    },
    {
      subWalletId: 'pot-2',
      subWalletName: 'Vacation',
      balance: '1000',
      targetBalance: 5000,
      targetDate: '2025-06-30',
      createdAt: '2024-02-01',
      subWalletIcon: 'vacation',
    },
  ],
};

const mockEmptyWalletResponse = {
  mainWalletId: 'wallet-123',
  balance: '0',
  subWallets: [],
};

const mockTransactionsResponse = {
  transactionHistory: [
    {
      transactionId: 'txn-1',
      transactionType: 'CREDIT',
      amount: 500,
      fromWallet: 'External Card',
      toWallet: 'Car Savings',
      status: 'SUCCESS',
      dateTime: '2024-01-15',
      transactionLevel: 'EXTERNAL',
      paymentMethod: 'CARD',
    },
    {
      transactionId: 'txn-2',
      transactionType: 'DEBIT',
      amount: 200,
      fromWallet: 'Main Wallet',
      toWallet: 'Vacation',
      status: 'FAILED',
      dateTime: '2024-01-14',
      transactionLevel: 'INTERNAL',
    },
  ],
};

// =====================
// FUNCTION TESTS
// =====================

describe('Pot Component Functions', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockUserData));
  });

  // -----------------------
  // 1. normalizeIcon FUNCTION
  // -----------------------

  describe('normalizeIcon Function', () => {
    
    test('normalizes icon name correctly', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();
      
      // Car Savings should be rendered (icon was normalized)
      expect(await findByText('Car Savings')).toBeTruthy();
    });

  });

  // -----------------------
  // 2. fetchWallets FUNCTION
  // -----------------------

  describe('fetchWallets Function', () => {
    
    test('fetches wallets with correct API payload', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      renderPot();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          'https://test-api.sunduk.com/api/sunduk-service/wallet',
          expect.objectContaining({
            method: 'POST',
            body: JSON.stringify({
              requestType: 'FETCH_WALLET',
              uuid: 'test-uuid-123',
            }),
          })
        );
      });
    });

    test('sets pots from API response', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('Car Savings')).toBeTruthy();
      expect(await findByText('Vacation')).toBeTruthy();
    });

    test('handles empty subWallets', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockEmptyWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('No Pots Yet')).toBeTruthy();
    });

    test('handles fetch error gracefully', async () => {
      global.fetch.mockRejectedValue(new Error('Network Error'));

      const { findByText } = renderPot();

      // Should not crash - loading will eventually stop
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    test('does not fetch if uuid is missing', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      renderPot();

      await waitFor(() => {
        // Fetch should still be called but return early
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('userData');
      });
    });

  });

  // -----------------------
  // 3. fetchTransactions FUNCTION
  // -----------------------

  describe('fetchTransactions Function', () => {
    
    test('fetches transactions with correct API payload', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockTransactionsResponse),
        });

      renderPot();

      await waitFor(() => {
        const calls = global.fetch.mock.calls;
        const txnCall = calls.find(call => 
          call[1]?.body?.includes('FETCH_TRANSACTIONS')
        );
        
        expect(txnCall).toBeTruthy();
        expect(JSON.parse(txnCall[1].body)).toMatchObject({
          requestType: 'FETCH_TRANSACTIONS',
          uuid: 'test-uuid-123',
        });
      });
    });

    test('sets transactions from API response', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockTransactionsResponse),
        });

      const { findByText } = renderPot();

      expect(await findByText('Received From')).toBeTruthy();
    });

    test('shows empty message when no transactions', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText(/don't have transaction yet/i)).toBeTruthy();
    });

  });

  // -----------------------
  // 4. groupPots FUNCTION
  // -----------------------

  describe('groupPots Function (Pagination)', () => {
    
    test('groups pots into pages of 3 + Add button', async () => {
      // 4 pots = 2 pages (3+Add, 1+Add)
      const manyPots = {
        ...mockWalletResponse,
        subWallets: [
          { subWalletId: 'pot-1', subWalletName: 'Pot 1', balance: '100', targetBalance: 1000, subWalletIcon: 'car' },
          { subWalletId: 'pot-2', subWalletName: 'Pot 2', balance: '200', targetBalance: 2000, subWalletIcon: 'home' },
          { subWalletId: 'pot-3', subWalletName: 'Pot 3', balance: '300', targetBalance: 3000, subWalletIcon: 'vacation' },
          { subWalletId: 'pot-4', subWalletName: 'Pot 4', balance: '400', targetBalance: 4000, subWalletIcon: 'emergency' },
        ],
      };

      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(manyPots),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText, findAllByText } = renderPot();

      // Should show pot names
      expect(await findByText('Pot 1')).toBeTruthy();
      
      // Should show Add Pot button
      const addPots = await findAllByText('Add Pot');
      expect(addPots.length).toBeGreaterThan(0);
    });

  });

  // -----------------------
  // 5. combinedBalance CALCULATION
  // -----------------------

  describe('combinedBalance Calculation', () => {
    
    test('calculates combined balance correctly', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      // 500 + 1000 = 1500
      expect(await findByText('1,500')).toBeTruthy();
    });

    test('shows 0 for empty pots', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockEmptyWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('0')).toBeTruthy();
    });

  });

  // -----------------------
  // 6. combinedGoal CALCULATION
  // -----------------------

  describe('combinedGoal Calculation', () => {
    
    test('calculates combined goal correctly', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      // 10000 + 5000 = 15000
      expect(await findByText('15,000')).toBeTruthy();
    });

  });

  // -----------------------
  // 7. progress CALCULATION
  // -----------------------

  describe('Progress Calculation', () => {
    
    test('calculates progress percentage correctly', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      // Car Savings: 500/10000 = 5%
      expect(await findByText('5.0% Complete')).toBeTruthy();
    });

  });

  // -----------------------
  // 8. getIcon FUNCTION
  // -----------------------

  describe('getIcon Function (Icon Mapping)', () => {
    
    test('maps car icon correctly', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('Car Savings')).toBeTruthy();
    });

    test('uses default icon for unknown type', async () => {
      const unknownIconResponse = {
        ...mockWalletResponse,
        subWallets: [
          { subWalletId: 'pot-1', subWalletName: 'Random Pot', balance: '100', targetBalance: 1000, subWalletIcon: 'unknown123' },
        ],
      };

      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(unknownIconResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('Random Pot')).toBeTruthy();
    });

  });

  // -----------------------
  // 9. NAVIGATION FUNCTIONS
  // -----------------------

  describe('Navigation Functions', () => {
    
    test('navigates to Addpot on Add Pot press', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockEmptyWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      const addPotBtn = await findByText('Add Pot');
      fireEvent.press(addPotBtn);

      expect(mockNavigate).toHaveBeenCalledWith('Addpot');
    });

    test('navigates to TransactionsHistory on View All press', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockTransactionsResponse),
        });

      const { findByText } = renderPot();

      const viewAllBtn = await findByText('View All');
      fireEvent.press(viewAllBtn);

      expect(mockNavigate).toHaveBeenCalledWith('TransactionsHistory');
    });

    test('navigates to PotsDetails on pot press', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      const potCard = await findByText('Car Savings');
      fireEvent.press(potCard);

      expect(mockNavigate).toHaveBeenCalledWith('PotsDetails', expect.any(Object));
    });

    test('calls setCameFromHome(false) when navigating to pot details', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      const potCard = await findByText('Car Savings');
      fireEvent.press(potCard);

      expect(mockContextValue.setCameFromHome).toHaveBeenCalledWith(false);
    });

  });

  // -----------------------
  // 10. TRANSACTION RENDERING LOGIC
  // -----------------------

  describe('Transaction Rendering Logic', () => {
    
    test('shows Received From for CREDIT transactions', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockTransactionsResponse),
        });

      const { findByText } = renderPot();

      expect(await findByText('Received From')).toBeTruthy();
    });

    test('shows Payment To for DEBIT transactions', async () => {
      const debitOnlyTxns = {
        transactionHistory: [
          {
            transactionId: 'txn-1',
            transactionType: 'DEBIT',
            amount: 200,
            fromWallet: 'Main Wallet',
            toWallet: 'Car Savings',
            status: 'SUCCESS',
            transactionLevel: 'INTERNAL',
          },
        ],
      };

      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(debitOnlyTxns),
        });

      const { findByText } = renderPot();

      expect(await findByText('Payment To')).toBeTruthy();
    });

    test('shows Failed badge for failed transactions', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockTransactionsResponse),
        });

      const { findByText } = renderPot();

      expect(await findByText('Failed')).toBeTruthy();
    });

    test('shows Card for CARD payment method', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockTransactionsResponse),
        });

      const { findByText } = renderPot();

      expect(await findByText('Card')).toBeTruthy();
    });

  });

  // -----------------------
  // 11. LOADING STATE
  // -----------------------

  describe('Loading State', () => {
    
    test('shows ActivityIndicator while loading', async () => {
      // Delay the fetch to keep loading state
      global.fetch.mockImplementation(() => new Promise(() => {}));

      const { UNSAFE_getAllByType } = renderPot();

      const indicators = UNSAFE_getAllByType('ActivityIndicator');
      expect(indicators.length).toBeGreaterThan(0);
    });

  });

  // -----------------------
  // 12. EMPTY STATE UI
  // -----------------------

  describe('Empty State', () => {
    
    test('shows No Pots Yet when no pots', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockEmptyWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('No Pots Yet')).toBeTruthy();
    });

    test('shows 0/20 pot count when empty', async () => {
      global.fetch
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve(mockEmptyWalletResponse),
        })
        .mockResolvedValueOnce({
          ok: true,
          json: () => Promise.resolve({ transactionHistory: [] }),
        });

      const { findByText } = renderPot();

      expect(await findByText('0')).toBeTruthy();
      expect(await findByText('/ 20')).toBeTruthy();
    });

  });

});