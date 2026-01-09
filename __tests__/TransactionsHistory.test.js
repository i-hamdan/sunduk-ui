import React from 'react';
import { render, waitFor, act } from '@testing-library/react-native';
import { FlatList } from 'react-native';

// -------- RootNavigation mock (ContextApi se related errors avoid) ----------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  },
  navigate: jest.fn(),
}));

// -------- Navigation mocks ----------
const mockNavigate = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({ navigate: mockNavigate }),
  useRoute: () => ({ params: {} }),
  useFocusEffect: jest.fn(), // StatusBar timer effect run na ho
  CommonActions: { reset: jest.fn() },
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));

// -------- AsyncStorage ----------
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// -------- SafeArea ----------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// -------- Icons ----------
jest.mock('@hugeicons/react-native', () => ({ HugeiconsIcon: 'HugeiconsIcon' }));
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'Icon',
  ArrowUp02Icon: 'Icon',
  ArrowDown02Icon: 'Icon',
  MessageQuestionIcon: 'Icon',
  CancelCircleIcon: 'Icon',
}));

// -------- Responsive libs ----------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// -------- CommonHeader mock (stable press) ----------
jest.mock(
  '../Allcomponents/Reuseble componenets/CommonHeader',
  () => {
    const React = require('react');
    const { View, Text, TouchableOpacity } = require('react-native');
    return function MockHeader(props) {
      return (
        <View>
          <Text>{props.title}</Text>
          <TouchableOpacity testID="header-right" onPress={props.rightIconPress}>
            <Text>RIGHT</Text>
          </TouchableOpacity>
        </View>
      );
    };
  },
  { virtual: true }
);

// -------- imports ----------
import AsyncStorage from '@react-native-async-storage/async-storage';
import HistoryScreen from '../Allcomponents/TransactionsHistory';
import { AppContext } from '../Allcomponents/ContextApi';

// -------- setup ----------
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn();
});

afterAll(() => {
  console.log.mockRestore();
  console.error.mockRestore();
});

const makeFetchOk = (jsonData) =>
  Promise.resolve({
    ok: true,
    json: async () => jsonData,
  });

const makeFetchFail = (jsonData) =>
  Promise.resolve({
    ok: false,
    json: async () => jsonData,
  });

const baseCtx = {
  BACKEND_URL: 'https://test-api.sunduk.com',
  filters: { transactionType: null, paymentMethod: null },
  setFilters: jest.fn(),
  cameFromHome: false,
  setCameFromHome: jest.fn(),
};

const renderHistory = (ctxOverride = {}) =>
  render(
    <AppContext.Provider value={{ ...baseCtx, ...ctxOverride }}>
      <HistoryScreen />
    </AppContext.Provider>
  );

describe('HistoryScreen logic tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockNavigate.mockClear();

    AsyncStorage.getItem.mockResolvedValue(JSON.stringify({ uuid: 'uuid-1' }));
    global.fetch.mockReset();
  });

  test('fetchTransactions calls API with uuid + null filters by default', async () => {
    global.fetch.mockImplementationOnce(() =>
      makeFetchOk({ transactionHistory: [] })
    );

    renderHistory();

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    const [url, opts] = global.fetch.mock.calls[0];
    expect(url).toBe('https://test-api.sunduk.com/api/sunduk-service/wallet');

    const body = JSON.parse(opts.body);
    expect(body).toMatchObject({
      requestType: 'FETCH_TRANSACTIONS',
      uuid: 'uuid-1',
      transactionType: null,
      paymentMethod: null,
      page: '0',
      size: '200',
      sortBy: 'dateTime',
      sortDirection: 'desc',
    });
  });

  test('fetchTransactions uses filters when provided', async () => {
    global.fetch.mockImplementationOnce(() =>
      makeFetchOk({ transactionHistory: [] })
    );

    renderHistory({
      filters: { transactionType: 'CREDIT', paymentMethod: 'CARD' },
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    const [, opts] = global.fetch.mock.calls[0];
    const body = JSON.parse(opts.body);

    expect(body.transactionType).toBe('CREDIT');
    expect(body.paymentMethod).toBe('CARD');
  });

  test('handleRefresh resets filters and re-fetches', async () => {
    // initial fetch
    global.fetch.mockImplementationOnce(() =>
      makeFetchOk({ transactionHistory: [] })
    );
    // refresh fetch
    global.fetch.mockImplementationOnce(() =>
      makeFetchOk({ transactionHistory: [] })
    );

    const setFilters = jest.fn();
    const screen = renderHistory({ setFilters });

    // wait initial fetch
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    // Trigger FlatList onRefresh (this calls handleRefresh)
    const list = screen.UNSAFE_getByType(FlatList);

    await act(async () => {
      // onRefresh can be async
      await list.props.onRefresh();
    });

    expect(setFilters).toHaveBeenCalledWith({
      transactionType: null,
      paymentMethod: null,
    });

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });

  test('renderItem logic: Received From / Paid To, Card / Internal, Failed, and INVESTED skipped', async () => {
    const data = {
      transactionHistory: [
        {
          transactionId: 't1',
          transactionType: 'CREDIT',
          transactionLevel: 'EXTERNAL',
          paymentMethod: 'CARD',
          status: 'SUCCESS',
          fromWallet: 'External Card',
          toWallet: 'My Wallet',
          amount: 500,
          dateTime: '2024-01-01',
        },
        {
          transactionId: 't2',
          transactionType: 'DEBIT',
          transactionLevel: 'INTERNAL',
          paymentMethod: 'INTERNAL',
          status: 'SUCCESS',
          fromWallet: 'My Wallet',
          toWallet: 'Some Pot',
          amount: 200,
          dateTime: '2024-01-02',
        },
        {
          transactionId: 't3',
          transactionType: 'CREDIT',
          transactionLevel: 'EXTERNAL',
          paymentMethod: 'PHONE_NUMBER',
          status: 'FAILED',
          fromWallet: 'Someone',
          toWallet: 'My Wallet',
          amount: 100,
          dateTime: '2024-01-03',
        },
        {
          transactionId: 't4',
          transactionType: 'CREDIT',
          transactionLevel: 'INVESTED',
          paymentMethod: 'CARD',
          status: 'SUCCESS',
          fromWallet: 'Invest',
          toWallet: 'My Wallet',
          amount: 999,
          dateTime: '2024-01-04',
        },
      ],
    };

    global.fetch.mockImplementationOnce(() => makeFetchOk(data));

    const screen = renderHistory();

    // Wait until loading finishes and list content appears
    await waitFor(() => {
      expect(screen.getByText('History')).toBeTruthy();
    });

    // CREDIT => "Received From"
    expect(screen.getByText('Received From')).toBeTruthy();
    // DEBIT => "Paid To"
    expect(screen.getByText('Paid To')).toBeTruthy();

    // EXTERNAL CARD success => "Card"
    expect(screen.getByText('Card')).toBeTruthy();

    // INTERNAL success => "Internal"
    expect(screen.getByText('Internal')).toBeTruthy();

    // FAILED => shows "Failed"
    expect(screen.getByText('Failed')).toBeTruthy();

    // INVESTED item skipped => label should not appear
    expect(screen.queryByText('Invest')).toBeNull();
  });

  test('header right icon press navigates to FilterScreen', async () => {
    global.fetch.mockImplementationOnce(() =>
      makeFetchOk({ transactionHistory: [] })
    );

    const screen = renderHistory();

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

    // press header right mock button
    const btn = screen.getByTestId('header-right');
    act(() => {
      btn.props.onPress();
    });

    expect(mockNavigate).toHaveBeenCalledWith('FilterScreen');
  });

  test('if uuid missing, fetch should not run', async () => {
    AsyncStorage.getItem.mockResolvedValueOnce(null);

    renderHistory();

    await waitFor(() => {
      expect(AsyncStorage.getItem).toHaveBeenCalledWith('userData');
    });

    expect(global.fetch).not.toHaveBeenCalled();
  });
});