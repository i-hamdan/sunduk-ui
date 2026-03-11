// __tests__/InvestmentScreen.test.jsx

import React from 'react';
import {
  render,
  fireEvent,
  waitFor,
  cleanup,
  act,
} from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ================== IMPORTANT: Mocks MUST be defined BEFORE imports ==================

jest.mock('react-native-css-interop', () => ({
  cssInterop: (component) => component,
  remapProps: (component) => component,
}));

jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    current: null,
  },
  navigate: jest.fn(),
}));

const mockNavigate = jest.fn();

// Fixed useFocusEffect mock - uses React.useEffect internally
jest.mock('@react-navigation/native', () => {
  const React = require('react');
  const actualReact = jest.requireActual('react');
  
  return {
    useNavigation: () => ({
      navigate: mockNavigate,
    }),
    // Make useFocusEffect behave like useEffect
    useFocusEffect: (callback) => {
      actualReact.useEffect(() => {
        return callback();
      }, [callback]);
    },
    useIsFocused: jest.fn(() => true),
    createNavigationContainerRef: jest.fn(() => ({
      isReady: jest.fn(() => true),
      navigate: jest.fn(),
      current: null,
    })),
  };
});

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock SafeAreaView
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: React.forwardRef((props, ref) => (
      <View ref={ref} {...props} testID="safe-area-view" />
    )),
    SafeAreaProvider: ({ children }) => children,
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Other mocks remain the same...
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: ({ icon, size, color, testID, ...props }) => {
    const { View, Text } = require('react-native');
    return (
      <View testID={testID || 'hugeicons-icon'} {...props}>
        <Text>{typeof icon === 'string' ? icon : 'Icon'}</Text>
      </View>
    );
  },
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  MessageQuestionIcon: 'MessageQuestionIcon',
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
  AutoConversationsIcon: 'AutoConversationsIcon',
  InformationCircleIcon: 'InformationCircleIcon',
}));

// Mock images
jest.mock('../assets/addpotimages/potimg.png', () => 'potimg');
jest.mock('../assets/addpotimages/plus.png', () => 'plus');
jest.mock('../assets/addpotimages/carimg.png', () => 'carimg');
jest.mock('../assets/addpotimages/Homeimg.png', () => 'Homeimg');
jest.mock('../assets/addpotimages/aeroplaneimg.png', () => 'aeroplaneimg');
jest.mock('../assets/addpotimages/emergencyimg.png', () => 'emergencyimg');
jest.mock('../assets/addpotimages/hajjimg.png', () => 'hajjimg');
jest.mock('../assets/addpotimages/eduactionimg.png', () => 'eduactionimg');
jest.mock('../assets/addpotimages/Wallet.png', () => 'Wallet');
jest.mock('../assets/addpotimages/user.png', () => 'userimg');
jest.mock('../assets/Graphinitialimg.png', () => 'graphimg');

jest.mock('react-native-chart-kit', () => ({
  LineChart: 'LineChart',
}));

jest.mock('../Allcomponents/Investmentsscreen/InvestmentLineChartGlobalScreen', () => {
  const { View, Text } = require('react-native');
  return function MockChart({ data }) {
    return (
      <View testID="investment-line-chart">
        <Text>{data ? 'Chart Rendered' : 'No Data'}</Text>
      </View>
    );
  };
});

jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const { View, Text } = require('react-native');
  return function MockCommonHeader({ title, rightComponent }) {
    return (
      <View testID="common-header">
        <Text>{title}</Text>
        {rightComponent}
      </View>
    );
  };
});

// ================== NOW import the component AFTER mocks ==================

import InvestmentScreen from '../Allcomponents/Investmentsscreen/InvestDashBoard';
import { AppContext } from '../Allcomponents/ContextApi';

// ================== Test Data ==================

const mockUserData = {
  uuid: 'user-uuid-123',
};

const mockPotsData = {
  subWallets: [
    {
      subWalletId: 'pot-1',
      subWalletName: 'Car',
      balance: '15000',
      targetBalance: 50000,
      targetDate: '2026-12-31',
      subWalletIcon: 'car',
      createdAt: '2024-01-01',
    },
    {
      subWalletId: 'pot-2',
      subWalletName: 'Vacation',
      balance: '8500',
      targetBalance: 20000,
      targetDate: '2025-08-01',
      subWalletIcon: 'aeroplane',
      createdAt: '2024-03-15',
      riskLevel: 'MEDIUM',
      gainOrLossPercentage: 7.85,
    },
  ],
  mainWalletId: 'main-123',
};

const mockInvestmentData = {
  totalInvestedAmount: '23,500',
  totalNetProfitLoss: '1,847.32',
  totalCurrentValue: '25,347.32',
  gain6MonthsPercent: 12.45,
  dailyInvestmentGraph: [
    { date: '2024-01', value: 20000 },
    { date: '2024-02', value: 22300 },
    { date: '2024-03', value: 25347 },
  ],
};

// ================== Helper Functions ==================

const createMockContext = (overrides = {}) => ({
  BACKEND_URL: 'https://test-api.com',
  ...overrides,
});

const mockFetchSuccess = () => {
  global.fetch = jest.fn((url) => {
    if (url.includes('/investments')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockInvestmentData),
      });
    }
    if (url.includes('/wallet')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockPotsData),
      });
    }
    return Promise.reject(new Error('Unknown URL'));
  });
};

//   FIXED: Don't wrap render in act - it's already handled internally
const renderInvestmentScreen = (contextValue = createMockContext()) => {
  return render(
    <AppContext.Provider value={contextValue}>
      <InvestmentScreen />
    </AppContext.Provider>
  );
};

//   FIXED: Simplified renderWithFocusEffect - just render and wait
const renderWithFocusEffect = async (contextValue = createMockContext()) => {
  const result = render(
    <AppContext.Provider value={contextValue}>
      <InvestmentScreen />
    </AppContext.Provider>
  );
  
  // Wait for initial effects to complete
  await waitFor(() => {
    // This ensures all async effects have run
  }, { timeout: 100 });
  
  return result;
};

// ================== Tests ==================

describe('InvestmentScreen', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
    AsyncStorage.getItem.mockResolvedValue(JSON.stringify(mockUserData));
    mockFetchSuccess();
    jest.spyOn(console, 'log').mockImplementation(() => {});
    jest.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    jest.restoreAllMocks();
    jest.useRealTimers();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('renders header with title "Investment"', async () => {
      const { getByText } = renderInvestmentScreen();
      
      await waitFor(() => {
        expect(getByText('Investment')).toBeTruthy();
      });
    });

    it('renders insight sections', async () => {
      const { getByText } = renderInvestmentScreen();
      
      await waitFor(() => {
        expect(getByText('Sharia')).toBeTruthy();
        expect(getByText('Risk')).toBeTruthy();
      });
    });

    it('renders balance and returns cards', async () => {
      const { getByText } = renderInvestmentScreen();
      
      await waitFor(() => {
        expect(getByText('Balance')).toBeTruthy();
        expect(getByText('Returns')).toBeTruthy();
      });
    });

    it('renders performance section', async () => {
      const { getByText } = renderInvestmentScreen();
      
      await waitFor(() => {
        expect(getByText('Performance')).toBeTruthy();
        expect(getByText('Portfolio value')).toBeTruthy();
      });
    });

    it('renders pot section header', async () => {
      const { getByText } = renderInvestmentScreen();
      
      await waitFor(() => {
        expect(getByText('Pot')).toBeTruthy();
      });
    });

    it('renders the investment line chart', async () => {
      const { getByTestId } = renderInvestmentScreen();
      
      await waitFor(() => {
        expect(getByTestId('investment-line-chart')).toBeTruthy();
      });
    });

    it('renders View All buttons', async () => {
      const { getAllByText } = renderInvestmentScreen();
      
      await waitFor(() => {
        const viewAllButtons = getAllByText('View All');
        expect(viewAllButtons.length).toBeGreaterThanOrEqual(2);
      });
    });
  });

  // ================== Data Fetching Tests ==================

  describe('Data Fetching', () => {
    it('fetches data on mount', async () => {
      renderInvestmentScreen();
      
      // Advance timers to allow effects to run
      await act(async () => {
        jest.advanceTimersByTime(100);
      });
      
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });
    });

    it('fetches investment data with correct parameters', async () => {
      renderInvestmentScreen();
      
      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/sunduk-service/investments'),
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          })
        );
      });
    });

    it('fetches wallet data with correct parameters', async () => {
      renderInvestmentScreen();
      
      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('/api/sunduk-service/wallet'),
          expect.objectContaining({
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
          })
        );
      });
    });

    it('reads userData from AsyncStorage', async () => {
      renderInvestmentScreen();
      
      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('userData');
      });
    });
  });

  // ================== Investment Data Display Tests ==================

  describe('Investment Data Display', () => {
  it('displays calculating text initially', async () => {
    const { getByText } = renderInvestmentScreen();

    expect(getByText('Calculating')).toBeTruthy();
  });

  it('displays total invested amount after fetch', async () => {
    const { getByText } = renderInvestmentScreen();

    await act(async () => {
      jest.advanceTimersByTime(100);
    });

    await waitFor(() => {
      // Use regex to handle nested Text components
      expect(getByText(/23,500/)).toBeTruthy();
    }, { timeout: 3000 });
  });

  it('displays just started text', async () => {
    const { getByText } = renderInvestmentScreen();

    await waitFor(() => {
      expect(getByText('Just started')).toBeTruthy();
    });
  });
});

  // ================== Pot Cards Tests ==================

  describe('Pot Cards', () => {
    it('renders pot cards after data is fetched', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Car')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('renders multiple pots', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Car')).toBeTruthy();
        expect(getByText('Vacation')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('displays pot with risk level correctly', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Vacation')).toBeTruthy();
        expect(getByText('Medium')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('shows "Invest Now" button for pots without risk level', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Invest Now')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('shows "Grow your fund faster" for non-invested pots', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Grow your fund faster')).toBeTruthy();
      }, { timeout: 3000 });
    });

    it('shows "Over All Profit and Loss" for invested pots', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Over All Profit and Loss')).toBeTruthy();
      }, { timeout: 3000 });
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('navigates to PotsDetails when pot card is pressed', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Car')).toBeTruthy();
      }, { timeout: 3000 });

      fireEvent.press(getByText('Car'));

      expect(mockNavigate).toHaveBeenCalledWith('PotsDetails', expect.any(Object));
    });

    it('passes pot data when navigating to PotsDetails', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Car')).toBeTruthy();
      }, { timeout: 3000 });

      fireEvent.press(getByText('Car'));

      expect(mockNavigate).toHaveBeenCalledWith('PotsDetails', expect.objectContaining({
        pot1: expect.objectContaining({
          name: 'Car',
        }),
      }));
    });

    it('navigates to RiskLevel when "Invest Now" is pressed', async () => {
      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Invest Now')).toBeTruthy();
      }, { timeout: 3000 });

      fireEvent.press(getByText('Invest Now'));

      expect(mockNavigate).toHaveBeenCalledWith('RiskLevel', expect.objectContaining({
        fromPotDetails: true,
      }));
    });

    it('navigates to TechnologyPvt from first View All button', async () => {
      const { getAllByText } = renderInvestmentScreen();

      await waitFor(() => {
        const viewAllButtons = getAllByText('View All');
        expect(viewAllButtons.length).toBeGreaterThanOrEqual(1);
      });

      const viewAllButtons = getAllByText('View All');
      fireEvent.press(viewAllButtons[0]);

      expect(mockNavigate).toHaveBeenCalledWith('TechnologyPvt');
    });

    it('navigates to ShariaFunds from second View All button', async () => {
      const { getAllByText } = renderInvestmentScreen();

      await waitFor(() => {
        const viewAllButtons = getAllByText('View All');
        expect(viewAllButtons.length).toBeGreaterThanOrEqual(2);
      });

      const viewAllButtons = getAllByText('View All');
      fireEvent.press(viewAllButtons[1]);

      expect(mockNavigate).toHaveBeenCalledWith('ShariaFunds');
    });
  });

  // ================== Error Handling Tests ==================

  describe('Error Handling', () => {
    it('handles fetch error gracefully', async () => {
      global.fetch = jest.fn().mockRejectedValue(new Error('Network failed'));

      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Pot')).toBeTruthy();
      });
    });

    it('handles malformed response gracefully', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: true,
        json: () => Promise.resolve(null),
      });

      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Investment')).toBeTruthy();
      });
    });

    it('handles non-ok response gracefully', async () => {
      global.fetch = jest.fn().mockResolvedValue({
        ok: false,
        json: () => Promise.resolve({ error: 'Server error' }),
      });

      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Investment')).toBeTruthy();
      });
    });

    it('handles missing uuid gracefully', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      const { getByText } = renderInvestmentScreen();

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(getByText('Investment')).toBeTruthy();
      });
    });
  });

// ================== Edge Cases ==================

describe('Edge Cases', () => {
  it('handles empty subWallets array', async () => {
    global.fetch = jest.fn((url) => {
      if (url.includes('/investments')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockInvestmentData),
        });
      }
      if (url.includes('/wallet')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({ subWallets: [], mainWalletId: 'main-123' }),
        });
      }
      return Promise.reject(new Error('Unknown URL'));
    });

    const { getByText, queryByText } = renderInvestmentScreen();

    await act(async () => {
      jest.advanceTimersByTime(100);
    });

    await waitFor(() => {
      expect(getByText('Pot')).toBeTruthy();
    });
    
    expect(queryByText('Car')).toBeNull();
  });

it('handles missing totalNetProfitLoss', async () => {
  global.fetch = jest.fn((url) => {
    if (url.includes('/investments')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve({
          ...mockInvestmentData,
          totalNetProfitLoss: undefined,
        }),
      });
    }
    if (url.includes('/wallet')) {
      return Promise.resolve({
        ok: true,
        json: () => Promise.resolve(mockPotsData),
      });
    }
    return Promise.reject(new Error('Unknown URL'));
  });

  const { getAllByText } = renderInvestmentScreen();

  await act(async () => {
    jest.advanceTimersByTime(100);
  });

  await waitFor(() => {
    //   Use getAllByText when multiple elements might match
    const elements = getAllByText(/0\.00/);
    expect(elements.length).toBeGreaterThan(0);
  }, { timeout: 3000 });
});

  it('handles balance with commas correctly', async () => {
    global.fetch = jest.fn((url) => {
      if (url.includes('/investments')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve(mockInvestmentData),
        });
      }
      if (url.includes('/wallet')) {
        return Promise.resolve({
          ok: true,
          json: () => Promise.resolve({
            ...mockPotsData,
            subWallets: [{
              ...mockPotsData.subWallets[0],
              balance: '1,500,000',
            }],
          }),
        });
      }
      return Promise.reject(new Error('Unknown URL'));
    });

    const { getByText } = renderInvestmentScreen();

    await act(async () => {
      jest.advanceTimersByTime(100);
    });

    await waitFor(() => {
      expect(getByText('Car')).toBeTruthy();
    }, { timeout: 3000 });
  });

  it('renders Last 6 month section', async () => {
    const { getByText } = renderInvestmentScreen();

    await waitFor(() => {
      expect(getByText('Last 6 month')).toBeTruthy();
    });
  });

  it('displays portfolio value', async () => {
    const { getByText } = renderInvestmentScreen();

    //   Add timer advancement - this was missing!
    await act(async () => {
      jest.advanceTimersByTime(100);
    });

    await waitFor(() => {
      //   Use regex to handle nested Text components
      expect(getByText(/11,712/)).toBeTruthy();
    });
  });
});

  // ================== Context Tests ==================

  describe('Context', () => {
    it('uses BACKEND_URL from context', async () => {
      const customContext = createMockContext({
        BACKEND_URL: 'https://custom-api.com',
      });

      renderInvestmentScreen(customContext);

      await act(async () => {
        jest.advanceTimersByTime(100);
      });

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          expect.stringContaining('https://custom-api.com'),
          expect.any(Object)
        );
      });
    });
  });
});