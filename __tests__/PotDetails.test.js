// __tests__/PotDetails.test.js
import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { Alert } from 'react-native';

// Mocks
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: () => null,
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowUp02Icon: 'ArrowUp02Icon',
  ArrowDown02Icon: 'ArrowDown02Icon',
  DeleteThrowIcon: 'DeleteThrowIcon',
  Pen01Icon: 'Pen01Icon',
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  CancelCircleIcon: 'CancelCircleIcon',
  InformationCircleIcon: 'InformationCircleIcon',
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
}));

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(() => Promise.resolve(JSON.stringify({ uuid: 'test-uuid' }))),
  setItem: jest.fn(),
}));

jest.mock('axios', () => ({
  post: jest.fn(() => Promise.resolve({ data: { success: true } })),
}));

jest.mock('@react-native-community/datetimepicker', () => 'DateTimePicker');

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
  }),
  useFocusEffect: jest.fn(),
}));

jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { navigate: jest.fn() },
}));

// Mock modals
jest.mock('../Allcomponents/WithdrawalModal/Internalwallet', () => 'Internalwallet');
jest.mock('../Allcomponents/WithdrawalModal/Internalpot', () => 'Internalpot');
jest.mock('../Allcomponents/WithdrawalModal/Externalwallet', () => 'Externalwallet');
jest.mock('../Allcomponents/DepositModal/DepositInternalwallet', () => 'DepositInternalwallet');
jest.mock('../Allcomponents/DepositModal/DepositInternalpot', () => 'DepositInternalpot');
jest.mock('../Allcomponents/DepositModal/DepositExternalwallet', () => 'DepositExternalwallet');
jest.mock('../Allcomponents/DepositModal/Extcardaddmoney', () => 'AddMoneyModal');
jest.mock('../Allcomponents/WithdrawalModal/Extcardpaymoney', () => 'PayMoneyModal');
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => 'CommonHeader');

// Mock images
jest.mock('../assets/notyet.png', () => 1);
jest.mock('../assets/addpotimages/potimg.png', () => 1);
jest.mock('../assets/addpotimages/carimg.png', () => 1);
jest.mock('../assets/addpotimages/Homeimg.png', () => 1);
jest.mock('../assets/addpotimages/aeroplaneimg.png', () => 1);
jest.mock('../assets/addpotimages/emergencyimg.png', () => 1);
jest.mock('../assets/addpotimages/hajjimg.png', () => 1);
jest.mock('../assets/addpotimages/eduactionimg.png', () => 1);
jest.mock('../assets/addpotimages/Wallet.png', () => 1);
jest.mock('../assets/addpotimages/Bank.png', () => 1);
jest.mock('../assets/addpotimages/QR.png', () => 1);
jest.mock('../assets/addpotimages/Card.png', () => 1);
jest.mock('../assets/addpotimages/user.png', () => 1);
jest.mock('../assets/investimg.png', () => 1);

// Imports
import PotsDetails from '../Allcomponents/Potsection/PotsDetails';
import { AppContext } from '../Allcomponents/ContextApi';
import { navigationRef } from '../Allcomponents/RootNavigation';

jest.spyOn(Alert, 'alert').mockImplementation(() => {});

// Helpers
const mockContext = {
  setWithdrawalDepositCheck: jest.fn(),
  showDelete: jest.fn(),
  showDeleteSuccess: jest.fn(),
  showDeleteFailed: jest.fn(),
  BACKEND_URL: 'https://test-api.com',
  cameFromHome: false,
  setCameFromHome: jest.fn(),
  potsDetailRefresh: false,
  setpotsDetailRefresh: jest.fn(),
};

const mockPot = {
  id: 'pot-123',
  name: 'Vacation',
  goal: 10000,
  created: '01 JAN 2025',
  goalDate: '31 DEC 2025',
  saved: 5000,
  img: 1,
  mainWalletId: 'wallet-123',
  isInvested: false,
  isCancelInvestment: false,
  gainOrLossPercentage: 0,
};

const mockRoute = {
  params: {
    pot1: mockPot,
    pots: [],
    potId: 'pot-123',
  },
};

const renderComponent = (route = mockRoute, contextOverrides = {}) => {
  return render(
    <AppContext.Provider value={{ ...mockContext, ...contextOverrides }}>
      <PotsDetails route={route} />
    </AppContext.Provider>
  );
};

beforeEach(() => {
  jest.clearAllMocks();
  global.fetch = jest.fn(() =>
    Promise.resolve({
      ok: true,
      json: () => Promise.resolve({
        subWallets: [],
        transactionHistory: [],
        mainWalletId: 'wallet-123',
      }),
    })
  );
});

describe('PotsDetails', () => {
  
  // 1. Basic Rendering
  it('renders pot name', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Vacation')).toBeTruthy();
    });
  });

  it('renders no pot data message when pot is null', () => {
    const route = { params: { pot1: null, pots: [], potId: null } };
    const { getByText } = renderComponent(route);
    expect(getByText('No pot data found')).toBeTruthy();
  });

  it('renders Send Money button', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Send Money')).toBeTruthy();
    });
  });

  it('renders Add Money button', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Add Money')).toBeTruthy();
    });
  });

  it('renders Goal label', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Goal')).toBeTruthy();
    });
  });

  it('renders Balance label', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Balance')).toBeTruthy();
    });
  });

  it('renders Sharia Insights card', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Sharia Insights')).toBeTruthy();
    });
  });

  it('renders Risk Insights card', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Risk Insights')).toBeTruthy();
    });
  });

  it('renders Grow The Halal Way text', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Grow The Halal Way')).toBeTruthy();
    });
  });

  it('renders Know. Invest. Grow. text', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Know. Invest. Grow.')).toBeTruthy();
    });
  });

  it('renders Recent Transactions section', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Recent Transactions')).toBeTruthy();
    });
  });

  it('shows empty transactions message', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      // Use regex to handle apostrophe variations
      expect(getByText(/You don.t have pot transaction yet/)).toBeTruthy();
    });
  });

  it('renders Goal Date label', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('Goal Date')).toBeTruthy();
    });
  });

  it('renders goal date value', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('31 DEC 2025')).toBeTruthy();
    });
  });

  it('renders created date', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText(/Created at:/)).toBeTruthy();
    });
  });

  it('renders View All buttons', async () => {
    const { getAllByText } = renderComponent();
    await waitFor(() => {
      expect(getAllByText('View All').length).toBeGreaterThanOrEqual(2);
    });
  });

  // 2. Progress Bar - use getAllByText since there are multiple matches
  it('shows progress percentage for 50%', async () => {
    const { getAllByText } = renderComponent();
    await waitFor(() => {
      const matches = getAllByText(/50\.0/);
      expect(matches.length).toBeGreaterThan(0);
    });
  });

  it('shows progress percentage for 0% when goal is 0', async () => {
    const zeroPot = { ...mockPot, goal: 0 };
    const route = { params: { pot1: zeroPot, pots: [], potId: 'pot-123' } };
    const { getAllByText } = renderComponent(route);
    await waitFor(() => {
      const matches = getAllByText(/0\.0/);
      expect(matches.length).toBeGreaterThan(0);
    });
  });

  it('caps progress at 100%', async () => {
    const overPot = { ...mockPot, saved: 15000, goal: 10000 };
    const route = { params: { pot1: overPot, pots: [], potId: 'pot-123' } };
    const { getAllByText } = renderComponent(route);
    await waitFor(() => {
      const matches = getAllByText(/100\.0/);
      expect(matches.length).toBeGreaterThan(0);
    });
  });

  // 3. Withdrawal Modal
  it('opens withdrawal modal on Send Money press', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getByText('Send Money To')).toBeTruthy();
  });

  it('closes withdrawal modal on X press', async () => {
    const { getByText, queryByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    fireEvent.press(getByText('✕'));
    await waitFor(() => {
      expect(queryByText('Send Money To')).toBeNull();
    });
  });

  it('shows Internal section in withdrawal modal', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getAllByText('Internal').length).toBeGreaterThan(0);
  });

  it('shows External section in withdrawal modal', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getAllByText('External').length).toBeGreaterThan(0);
  });

  it('shows Wallet option in modal', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getAllByText('Wallet').length).toBeGreaterThan(0);
  });

  it('shows Pots option in modal', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getAllByText('Pots').length).toBeGreaterThan(0);
  });

  it('shows QR option in modal', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getByText('QR')).toBeTruthy();
  });

  it('shows Bank option in modal', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getByText('Bank')).toBeTruthy();
  });

  it('shows Card option in modal', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getByText('Card')).toBeTruthy();
  });

  // 4. Deposit Modal
  it('opens deposit modal on Add Money press', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getByText('Add Money From')).toBeTruthy();
  });

  it('closes deposit modal on X press', async () => {
    const { getByText, queryByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    fireEvent.press(getByText('✕'));
    await waitFor(() => {
      expect(queryByText('Add Money From')).toBeNull();
    });
  });

  // 5. Navigation
  it('navigates to TechnologyPvt on first View All press', async () => {
    const { getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getAllByText('View All')[0]));
    expect(mockNavigate).toHaveBeenCalledWith('TechnologyPvt');
  });

  it('navigates to ShariaFunds on second View All press', async () => {
    const { getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getAllByText('View All')[1]));
    expect(mockNavigate).toHaveBeenCalledWith('ShariaFunds');
  });

  it('navigates to PotTransactionHistory on last View All press', async () => {
    const { getAllByText } = renderComponent();
    await waitFor(() => {
      const buttons = getAllByText('View All');
      fireEvent.press(buttons[buttons.length - 1]);
    });
    expect(mockNavigate).toHaveBeenCalledWith('PotTransactionHistory', expect.any(Object));
  });

  it('navigates to QR screen when QR selected in withdrawal', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    fireEvent.press(getByText('QR'));
    expect(navigationRef.navigate).toHaveBeenCalledWith('QRscreen');
  });

  it('navigates to QR screen when QR selected in deposit', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    fireEvent.press(getByText('QR'));
    expect(navigationRef.navigate).toHaveBeenCalledWith('QRscreen');
  });

  // 6. Context Functions
  it('calls setWithdrawalDepositCheck with Withdrawal on Send Money', async () => {
    const mockFn = jest.fn();
    const { getByText } = renderComponent(mockRoute, { setWithdrawalDepositCheck: mockFn });
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(mockFn).toHaveBeenCalledWith('Withdrawal');
  });

  it('calls setWithdrawalDepositCheck with Deposit on Add Money', async () => {
    const mockFn = jest.fn();
    const { getByText } = renderComponent(mockRoute, { setWithdrawalDepositCheck: mockFn });
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(mockFn).toHaveBeenCalledWith('Deposit');
  });

  // 7. Balance Display
  it('displays balance value', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('5000')).toBeTruthy();
    });
  });

  it('displays AED currency', async () => {
    const { getAllByText } = renderComponent();
    await waitFor(() => {
      expect(getAllByText('AED').length).toBeGreaterThan(0);
    });
  });

  // 8. Card option actions
  it('selects Card option in withdrawal modal', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    fireEvent.press(getByText('Card'));
    await waitFor(() => {
      expect(getByText('Send Money')).toBeTruthy();
    });
  });

  it('selects Card option in deposit modal', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    fireEvent.press(getByText('Card'));
    await waitFor(() => {
      expect(getByText('Add Money')).toBeTruthy();
    });
  });

  // 9. Wallet option actions
  it('selects Wallet option in withdrawal modal', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    fireEvent.press(getAllByText('Wallet')[0]);
  });

  it('selects Wallet option in deposit modal', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    fireEvent.press(getAllByText('Wallet')[0]);
  });

  // 10. Re-opening modals
  it('can reopen withdrawal modal after closing', async () => {
    const { getByText, queryByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Send Money')));
    expect(getByText('Send Money To')).toBeTruthy();
    fireEvent.press(getByText('✕'));
    await waitFor(() => expect(queryByText('Send Money To')).toBeNull());
    fireEvent.press(getByText('Send Money'));
    await waitFor(() => expect(getByText('Send Money To')).toBeTruthy());
  });

  it('can reopen deposit modal after closing', async () => {
    const { getByText, queryByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getByText('Add Money From')).toBeTruthy();
    fireEvent.press(getByText('✕'));
    await waitFor(() => expect(queryByText('Add Money From')).toBeNull());
    fireEvent.press(getByText('Add Money'));
    await waitFor(() => expect(getByText('Add Money From')).toBeTruthy());
  });

  // 11. Different pot names
  it('renders custom pot name', async () => {
    const customPot = { ...mockPot, name: 'My Car Savings' };
    const route = { params: { pot1: customPot, pots: [], potId: 'pot-123' } };
    const { getByText } = renderComponent(route);
    await waitFor(() => {
      expect(getByText('My Car Savings')).toBeTruthy();
    });
  });

  // 12. Different balances
  it('displays zero balance', async () => {
    const zeroPot = { ...mockPot, saved: 0 };
    const route = { params: { pot1: zeroPot, pots: [], potId: 'pot-123' } };
    const { getByText } = renderComponent(route);
    await waitFor(() => {
      expect(getByText('0')).toBeTruthy();
    });
  });

  it('displays large balance', async () => {
    const largePot = { ...mockPot, saved: 99999 };
    const route = { params: { pot1: largePot, pots: [], potId: 'pot-123' } };
    const { getByText } = renderComponent(route);
    await waitFor(() => {
      expect(getByText('99999')).toBeTruthy();
    });
  });

  // 13. Additional modal tests
  it('shows deposit modal Internal section', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getAllByText('Internal').length).toBeGreaterThan(0);
  });

  it('shows deposit modal External section', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getAllByText('External').length).toBeGreaterThan(0);
  });

  it('shows deposit modal Wallet option', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getAllByText('Wallet').length).toBeGreaterThan(0);
  });

  it('shows deposit modal Pots option', async () => {
    const { getByText, getAllByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getAllByText('Pots').length).toBeGreaterThan(0);
  });

  it('shows deposit modal QR option', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getByText('QR')).toBeTruthy();
  });

  it('shows deposit modal Bank option', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getByText('Bank')).toBeTruthy();
  });

  it('shows deposit modal Card option', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => fireEvent.press(getByText('Add Money')));
    expect(getByText('Card')).toBeTruthy();
  });

  // 14. Created date variations
  it('renders created date text 01 JAN 2025', async () => {
    const { getByText } = renderComponent();
    await waitFor(() => {
      expect(getByText('01 JAN 2025')).toBeTruthy();
    });
  });

});