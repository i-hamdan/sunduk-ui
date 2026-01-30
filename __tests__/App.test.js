import React from 'react';
import { render, waitFor } from '@testing-library/react-native';

// ---------- mock react-native bits that run in App ----------
jest.mock('react-native', () => {
  const RN = jest.requireActual('react-native');
  RN.Keyboard.addListener = jest.fn(() => ({ remove: jest.fn() }));
  RN.StatusBar.setBarStyle = jest.fn();
  RN.StatusBar.setBackgroundColor = jest.fn();
  return RN;
});

// ---------- RootNavigation (createNavigationContainerRef error se bachne ke liye) ----------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { current: null },
}));

// ---------- react-navigation (NavigationContainer + navigators) ----------
jest.mock('@react-navigation/native', () => ({
  NavigationContainer: ({ children }) => children,
}));

jest.mock('@react-navigation/native-stack', () => ({
  createNativeStackNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: () => null,
  }),
}));

jest.mock('@react-navigation/bottom-tabs', () => ({
  createBottomTabNavigator: () => ({
    Navigator: ({ children }) => children,
    Screen: () => null,
  }),
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaProvider: ({ children }) => children,
  useSafeAreaInsets: () => ({ bottom: 0 }),
}));

jest.mock('react-native-gesture-handler', () => ({
  GestureHandlerRootView: ({ children }) => children,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  moderateScale: (v) => v,
  verticalScale: (v) => v,
}));

// ---------- AsyncStorage ----------
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// ---------- text-encoding (safe) ----------
jest.mock(
  'text-encoding',
  () => ({
    TextEncoder: global.TextEncoder || require('util').TextEncoder,
    TextDecoder: global.TextDecoder || require('util').TextDecoder,
  }),
  { virtual: true }
);

// ---------- screens: mock all heavy screens imported in App.js ----------
const MockScreen = () => null;

// App.js ke imports ko match karte hue (test file se relative path)
jest.mock('../Allcomponents/More', () => MockScreen);
jest.mock('../Allcomponents/Potsection/Addpot', () => MockScreen);
jest.mock('../Allcomponents/Potsection/PotsDetails', () => MockScreen);
jest.mock('../Allcomponents/Potsection/Pot', () => MockScreen);
jest.mock('../Allcomponents/Dashboardmodal/HomeScreen', () => MockScreen);
jest.mock('../Allcomponents/Logininterface/Login', () => MockScreen);
jest.mock('../Allcomponents/TransactionsHistory', () => MockScreen);
jest.mock('../Allcomponents/CurrencyConvertor', () => MockScreen);
jest.mock('../Allcomponents/Paytomobile', () => MockScreen);
jest.mock('../Allcomponents/ContactList', () => MockScreen);
jest.mock('../Allcomponents/QRscanner', () => MockScreen);
jest.mock('../Allcomponents/UserDetailsScreen', () => MockScreen);
jest.mock('../Allcomponents/PhoneTransactioHistory', () => MockScreen);
jest.mock('../Allcomponents/ChatTransactionScreen', () => MockScreen);
jest.mock('../Allcomponents/UserProfile/userProfile', () => MockScreen);
jest.mock('../Allcomponents/UserProfile/PersonalInfo', () => MockScreen);
jest.mock('../Allcomponents/TransactionDetail/TransactionDetailsScreenUser', () => MockScreen);
jest.mock('../Allcomponents/RiskLevel', () => MockScreen);
jest.mock('../Allcomponents/TransactionDetail/InvestmentTransactionDetails', () => MockScreen);
jest.mock('../Allcomponents/Logininterface/SplashScreen', () => MockScreen);
jest.mock('../Allcomponents/PotTransactionHistory', () => MockScreen);
jest.mock('../Allcomponents/TransactionDetail/TransactionDetailsScreen', () => MockScreen);
jest.mock('../Allcomponents/FilterScreen', () => MockScreen);
jest.mock('../Allcomponents/ChatTransactionHistory', () => MockScreen);
jest.mock('../Allcomponents/Reminderpage', () => MockScreen);
jest.mock('../Allcomponents/ManageReminderScreen', () => MockScreen);
jest.mock('../Allcomponents/NewPayToMobile', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/MPINScreen', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/AuthMPIN', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/ExternalAuthScreen', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/ForgotMpinScreen', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/VerifyOtpScreen', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/ChangeMPINScreen', () => MockScreen);
jest.mock('../Allcomponents/Mpinscreens/ResetMpinScreen', () => MockScreen);
jest.mock('../Allcomponents/Investmentsscreen/PotInvestScreen', () => MockScreen);
jest.mock('../Allcomponents/Testimonials/Testimonial', () => MockScreen);
jest.mock('../Allcomponents/Testimonials/AllTestimonials', () => MockScreen);
jest.mock('../Allcomponents/FAQs/FAQs', () => MockScreen);
jest.mock('../Allcomponents/GlobalPots/Documents', () => MockScreen);
jest.mock('../Allcomponents/PrivacyPolicyPage', () => MockScreen);
jest.mock('../Allcomponents/TermsAndConditions', () => MockScreen);
jest.mock('../Allcomponents/FAQ', () => MockScreen);
jest.mock('../Allcomponents/Investmentsscreen/InvestDashBoard', () => MockScreen);
jest.mock('../Allcomponents/Investmentsscreen/Firsttimeinvtscreen', () => MockScreen);
jest.mock('../Allcomponents/TechnologyPvt', () => MockScreen);
jest.mock('../Allcomponents/ShariaFunds', () => MockScreen);
jest.mock('../Allcomponents/Investmentsscreen/PotInvestmentTransactionHistory', () => MockScreen);
jest.mock('../Allcomponents/GlobalPotChatTransactionScreen', () => MockScreen);
jest.mock('../Allcomponents/GlobalPots/Globalpotsscreen', () => MockScreen);
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => MockScreen, { virtual: true });
jest.mock('../Allcomponents/GlobalPots/GlobalPotDetailScreen', () => MockScreen);
jest.mock('../Allcomponents/TransactionDetail/GlobalTransactionDetailsScreen', () => MockScreen);
jest.mock('../Allcomponents/GlobalPots/GlobalTransaction', () => MockScreen);
jest.mock('../Allcomponents/GlobalPots/GlobalMemberScreen', () => MockScreen);
jest.mock('../Allcomponents/CreateGlobalPot', () => MockScreen);
jest.mock('../Allcomponents/Demo/HelloCard', () => MockScreen);

// ---------- Firebase messaging mock ----------
let mockRequestPermission;
let mockGetToken;
let mockOnMessage;
let mockOnNotificationOpenedApp;
let mockGetInitialNotification;

const onMessageUnsub = jest.fn();
const onOpenUnsub = jest.fn();

jest.mock('@react-native-firebase/messaging', () => {
  const fn = () => ({
    requestPermission: (...args) => mockRequestPermission(...args),
    getToken: (...args) => mockGetToken(...args),
    onMessage: (...args) => mockOnMessage(...args),
    onNotificationOpenedApp: (...args) => mockOnNotificationOpenedApp(...args),
    getInitialNotification: (...args) => mockGetInitialNotification(...args),
  });
  fn.AuthorizationStatus = { AUTHORIZED: 1, PROVISIONAL: 2 };
  return fn;
});

// ---------- imports (after mocks) ----------
import AsyncStorage from '@react-native-async-storage/async-storage';
import App from '../App';

// ---------- global setup ----------
beforeAll(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.fetch = jest.fn();
});

afterAll(() => {
  console.log.mockRestore();
  console.warn.mockRestore();
  console.error.mockRestore();
});

describe('App FCM setup', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    mockRequestPermission = jest.fn();
    mockGetToken = jest.fn();
    mockOnMessage = jest.fn(() => onMessageUnsub);
    mockOnNotificationOpenedApp = jest.fn(() => onOpenUnsub);
    mockGetInitialNotification = jest.fn().mockResolvedValue(null);

    // AsyncStorage behavior
    AsyncStorage.setItem.mockResolvedValue(undefined);
    AsyncStorage.getItem.mockImplementation(async (key) => {
      if (key === 'userData') return JSON.stringify({ uuid: 'uuid-1' });
      return null;
    });

    global.fetch.mockResolvedValue({
      status: 200,
      text: async () => 'ok',
    });
  });

  test('permission granted -> saves token + sends token to backend', async () => {
    // authorized
    mockRequestPermission.mockResolvedValue(1);
    mockGetToken.mockResolvedValue('token-abc');

    render(<App />);

    await waitFor(() => {
      expect(mockRequestPermission).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(mockGetToken).toHaveBeenCalled();
    });

    await waitFor(() => {
      expect(AsyncStorage.setItem).toHaveBeenCalledWith('fcmToken', 'token-abc');
    });

    await waitFor(() => {
      // backend hit
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/sunduk-service/wallet'),
        expect.objectContaining({
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        })
      );
    });

    // listeners register
    expect(mockOnMessage).toHaveBeenCalled();
    expect(mockOnNotificationOpenedApp).toHaveBeenCalled();
    expect(mockGetInitialNotification).toHaveBeenCalled();
  });

  test('permission denied -> does NOT call getToken', async () => {
    mockRequestPermission.mockResolvedValue(0); // not authorized/provisional

    render(<App />);

    await waitFor(() => {
      expect(mockRequestPermission).toHaveBeenCalled();
    });

    expect(mockGetToken).not.toHaveBeenCalled();
    expect(AsyncStorage.setItem).not.toHaveBeenCalledWith('fcmToken', expect.any(String));
  });

  test('unmount -> unsubscribes listeners if registered', async () => {
    mockRequestPermission.mockResolvedValue(1);
    mockGetToken.mockResolvedValue('token-abc');

    const { unmount } = render(<App />);

    await waitFor(() => {
      expect(mockOnMessage).toHaveBeenCalled();
    });

    unmount();

    expect(onMessageUnsub).toHaveBeenCalled();
    expect(onOpenUnsub).toHaveBeenCalled();
  });
});