import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import GlobalTransaction from '../Allcomponents/GlobalPots/GlobalTransaction';
import { AppContext } from '../Allcomponents/ContextApi';

// ═══════════════════════════════════════════════════════════════
// MOCKS
// ═══════════════════════════════════════════════════════════════

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (size) => size,
  verticalScale: (size) => size,
  moderateScale: (size) => size,
}));

jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (size) => size,
}));

jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: () => 'HugeiconsIcon',
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  ArrowDown02Icon: 'ArrowDown02Icon',
  ArrowUp02Icon: 'ArrowUp02Icon',
}));

jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const { View, Text } = require('react-native');
  return ({ title }) => <View testID="common-header"><Text>{title}</Text></View>;
});

const mockNavigation = { navigate: jest.fn(), goBack: jest.fn() };
let mockRouteParams = {};

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => mockNavigation,
  useRoute: () => ({ params: mockRouteParams }),
}));

global.fetch = jest.fn();

const renderComponent = (contextValue = {}) => {
  return render(
    <NavigationContainer>
      <AppContext.Provider value={{
        BACKEND_URL: 'https://test-api.com',
        activeTab: 'Transactions',
        setActiveTab: jest.fn(),
        ...contextValue,
      }}>
        <GlobalTransaction />
      </AppContext.Provider>
    </NavigationContainer>
  );
};

// Mock Data
const mockTransactions = {
  transactionResponses: [
    { transactionId: 'txn-1', transactionType: 'CREDIT', amount: 5000, description: 'Admin payment', createdAt: '2024-01-15T10:30:00Z' },
    { transactionId: 'txn-2', transactionType: 'DEBIT', amount: 2000, description: 'Vendor payment', createdAt: '2024-01-14T14:20:00Z' },
  ],
};

// ═══════════════════════════════════════════════════════════════
// CORE LOGIC TESTS
// ═══════════════════════════════════════════════════════════════

describe('GlobalTransaction - Core Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteParams = { pot: { id: 'pot-123', tagName: 'Medical' } };
  });

  //   POSITIVE CASES

  test('should fetch and display transactions successfully', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTransactions),
    });

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Admin')).toBeTruthy();
      expect(getByText('5,000')).toBeTruthy();
    });
  });

  test('should filter by Credit when Credit pill pressed', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTransactions),
    });

    const { getByText } = renderComponent();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ transactionResponses: [mockTransactions.transactionResponses[0]] }),
    });

    fireEvent.press(getByText('Credit'));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  });

  test('should filter by Debit when Debit pill pressed', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTransactions),
    });

    const { getByText } = renderComponent();

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(1));

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ transactionResponses: [mockTransactions.transactionResponses[1]] }),
    });

    fireEvent.press(getByText('Debit'));

    await waitFor(() => expect(global.fetch).toHaveBeenCalledTimes(2));
  });

  test('should navigate back when other tab pressed', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ transactionResponses: [] }),
    });

    const setActiveTab = jest.fn();
    const { getByText } = renderComponent({ setActiveTab });

    fireEvent.press(getByText('Overview'));

    expect(setActiveTab).toHaveBeenCalledWith('Overview');
    expect(mockNavigation.goBack).toHaveBeenCalled();
  });

  test('should show Credit transaction as "Received From"', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTransactions),
    });

    const { getAllByText } = renderComponent();

    await waitFor(() => {
      expect(getAllByText('Received From').length).toBeGreaterThan(0);
    });
  });

  test('should show Debit transaction as "Paid to"', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve(mockTransactions),
    });

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Paid to')).toBeTruthy();
    });
  });

  //    NEGATIVE CASES

  test('should show error on network failure', async () => {
    global.fetch.mockRejectedValueOnce(new Error('Network error'));

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Could not load transactions. Please try again.')).toBeTruthy();
    });
  });

  test('should show error when pot id missing', async () => {
    mockRouteParams = { pot: {} };

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Pot id missing.')).toBeTruthy();
    });
  });

  test('should show empty state when no transactions', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ transactionResponses: [] }),
    });

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('No transactions found')).toBeTruthy();
    });
  });

  test('should handle HTTP error gracefully', async () => {
    global.fetch.mockResolvedValueOnce({ ok: false, status: 500 });

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Could not load transactions. Please try again.')).toBeTruthy();
    });
  });

});