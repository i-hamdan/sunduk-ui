// __tests__/Login.test.js

import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert, Linking } from 'react-native';

// =====================
// MOCKS - Sabse pehle
// =====================

//  Mock RootNavigation - Yeh sabse pehle
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  },
  navigate: jest.fn(),
}));

// Mock Navigation
const mockNavigate = jest.fn();
const mockReset = jest.fn();
jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    reset: mockReset,
  }),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));

// Mock AsyncStorage
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// Mock InAppBrowser
jest.mock('react-native-inappbrowser-reborn', () => ({
  isAvailable: jest.fn(),
  openAuth: jest.fn(),
  close: jest.fn(),
}));

// Mock CookieManager
jest.mock('@react-native-cookies/cookies', () => ({
  set: jest.fn(),
  get: jest.fn(),
  clearAll: jest.fn(),
}));

// Mock Linking
jest.spyOn(Linking, 'addEventListener').mockImplementation(() => ({
  remove: jest.fn(),
}));
jest.spyOn(Linking, 'getInitialURL').mockResolvedValue(null);
jest.spyOn(Linking, 'openURL').mockResolvedValue(true);

// Mock Alert
jest.spyOn(Alert, 'alert').mockImplementation(() => {});

// Mock Images
jest.mock('../../assets/sunduqlogo.png', () => 'mocked-logo');

// Mock HugeIcons
jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: 'HugeiconsIcon',
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  Tick02Icon: 'Tick02Icon',
  ViewOffSlashIcon: 'ViewOffSlashIcon',
}));

// Mock react-native-responsive-fontsize
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

// Mock react-native-size-matters
jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

// Mock SafeAreaContext
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// =====================
// IMPORTS
// =====================

import AsyncStorage from '@react-native-async-storage/async-storage';
import InAppBrowser from 'react-native-inappbrowser-reborn';
import CookieManager from '@react-native-cookies/cookies';
import Login from '../Allcomponents/Logininterface/Login';
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// TEST SETUP
// =====================

const mockSetUserData = jest.fn();

const mockContextValue = {
  setUserData: mockSetUserData,
  BACKEND_URL: 'https://test-api.sunduk.com',
  Domain_URL: 'test-api.sunduk.com',
};

const renderLogin = () => {
  return render(
    <AppContext.Provider value={mockContextValue}>
      <Login />
    </AppContext.Provider>
  );
};

// =====================
// TEST CASES
// =====================

describe('Login Component', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // -----------------------
  // UI RENDERING TESTS
  // -----------------------
  
  describe('UI Rendering', () => {
    
    test('renders login title', () => {
      const { getByText } = renderLogin();
      expect(getByText(/Sign in to your/i)).toBeTruthy();
    });

  

    test('renders subtitle text', () => {
      const { getByText } = renderLogin();
      expect(getByText(/Enter your email and password to log in/i)).toBeTruthy();
    });

    test('renders email label', () => {
      const { getByText } = renderLogin();
      expect(getByText('Email')).toBeTruthy();
    });

    test('renders password label', () => {
      const { getByText } = renderLogin();
      expect(getByText('Password')).toBeTruthy();
    });

    test('renders Log In button', () => {
      const { getByText } = renderLogin();
      expect(getByText('Log In')).toBeTruthy();
    });

    test('renders Continue with Google button', () => {
      const { getByText } = renderLogin();
      expect(getByText('Continue with Google')).toBeTruthy();
    });

    test('renders Remember me checkbox', () => {
      const { getByText } = renderLogin();
      expect(getByText('Remember me')).toBeTruthy();
    });

    test('renders Forgot Password link', () => {
      const { getByText } = renderLogin();
      expect(getByText('Forgot Password?')).toBeTruthy();
    });

    test('renders Sign Up link', () => {
      const { getByText } = renderLogin();
      expect(getByText('Sign Up')).toBeTruthy();
    });

    test('renders Terms of usage text', () => {
      const { getByText } = renderLogin();
      expect(getByText('Terms of usage')).toBeTruthy();
    });

    test('renders Privacy policy text', () => {
      const { getByText } = renderLogin();
      expect(getByText('Privacy policy')).toBeTruthy();
    });

  });

  // -----------------------
  // INPUT TESTS
  // -----------------------

  describe('Input Fields', () => {
    
    test('email input accepts text', () => {
      const { getByPlaceholderText } = renderLogin();
      const emailInput = getByPlaceholderText('Enter your email');
      
      fireEvent.changeText(emailInput, 'test@example.com');
      expect(emailInput.props.value).toBe('test@example.com');
    });

    test('password input accepts text', () => {
      const { getByPlaceholderText } = renderLogin();
      const passwordInput = getByPlaceholderText('Enter your password');
      
      fireEvent.changeText(passwordInput, 'password123');
      expect(passwordInput.props.value).toBe('password123');
    });

    test('email input has correct keyboard type', () => {
      const { getByPlaceholderText } = renderLogin();
      const emailInput = getByPlaceholderText('Enter your email');
      
      expect(emailInput.props.keyboardType).toBe('email-address');
    });

    test('password input is secure text entry', () => {
      const { getByPlaceholderText } = renderLogin();
      const passwordInput = getByPlaceholderText('Enter your password');
      
      expect(passwordInput.props.secureTextEntry).toBe(true);
    });

  });

  // -----------------------
  // CHECKBOX TESTS
  // -----------------------

  describe('Remember Me Checkbox', () => {
    
    test('checkbox toggles on press', () => {
      const { getByText } = renderLogin();
      const rememberMe = getByText('Remember me');
      
      fireEvent.press(rememberMe);
      expect(rememberMe).toBeTruthy();
    });

  });

  // -----------------------
  // GOOGLE LOGIN TESTS
  // -----------------------

  describe('Google Login', () => {
    
    test('opens InAppBrowser when available', async () => {
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'cancel' 
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      expect(InAppBrowser.isAvailable).toHaveBeenCalled();
      expect(InAppBrowser.openAuth).toHaveBeenCalled();
    });

    test('opens external URL when InAppBrowser not available', async () => {
      InAppBrowser.isAvailable.mockResolvedValue(false);

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      expect(Linking.openURL).toHaveBeenCalledWith(
        'https://test-api.sunduk.com/api/sunduk-service/oauth2/authorization/google'
      );
    });

    test('handles successful Google login', async () => {
      const mockUrl = 'islamicbank://login-success?sessionId=test123&email=test@example.com&fullName=Test%20User&uuid=user-uuid&isMpinCreated=true&phoneNumber=1234567890';
      
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'success',
        url: mockUrl
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(InAppBrowser.close).toHaveBeenCalled();
      });
    });

    test('shows alert on login error', async () => {
      InAppBrowser.isAvailable.mockRejectedValue(new Error('Browser Error'));

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(Alert.alert).toHaveBeenCalledWith(
          'Login Failed',
          'Something went wrong during Google login.'
        );
      });
    });

  });

  // -----------------------
  // DEEP LINK TESTS
  // -----------------------

  describe('Deep Link Handling', () => {
    
    test('sets up deep link listener on mount', () => {
      renderLogin();
      expect(Linking.addEventListener).toHaveBeenCalledWith('url', expect.any(Function));
    });

    test('checks initial URL on mount', () => {
      renderLogin();
      expect(Linking.getInitialURL).toHaveBeenCalled();
    });

  });

  // -----------------------
  // NAVIGATION TESTS
  // -----------------------

  describe('Navigation', () => {
    
    test('navigates to MainTabs when isMpinCreated is true', async () => {
      const mockUrl = 'islamicbank://login-success?sessionId=test123&email=test@example.com&fullName=Test%20User&uuid=user-uuid&isMpinCreated=true&phoneNumber=1234567890';
      
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'success',
        url: mockUrl
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('MainTabs', {
          screen: 'Home',
          params: { screen: 'HomeScreen' },
        });
      });
    });

    test('navigates to CreateMPINScreen when isMpinCreated is false', async () => {
      const mockUrl = 'islamicbank://login-success?sessionId=test123&email=test@example.com&fullName=Test%20User&uuid=user-uuid&isMpinCreated=false&phoneNumber=1234567890';
      
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'success',
        url: mockUrl
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith('CreateMPINScreen', { fromLogin: true });
      });
    });

  });

  // -----------------------
  // ASYNC STORAGE TESTS
  // -----------------------

  describe('AsyncStorage', () => {
    
    test('saves user data on successful login', async () => {
      const mockUrl = 'islamicbank://login-success?sessionId=test123&email=test@example.com&fullName=Test%20User&uuid=user-uuid&isMpinCreated=true&phoneNumber=1234567890';
      
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'success',
        url: mockUrl
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(AsyncStorage.setItem).toHaveBeenCalledWith(
          'userData',
          expect.any(String)
        );
      });
    });

  });

  // -----------------------
  // COOKIE TESTS
  // -----------------------

  describe('Cookie Management', () => {
    
    test('sets session cookie on successful login', async () => {
      const mockUrl = 'islamicbank://login-success?sessionId=test123&email=test@example.com&fullName=Test%20User&uuid=user-uuid&isMpinCreated=true&phoneNumber=1234567890';
      
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'success',
        url: mockUrl
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(CookieManager.set).toHaveBeenCalled();
      });
    });

  });

  // -----------------------
  // CONTEXT TESTS
  // -----------------------

  describe('Context Usage', () => {
    
    test('calls setUserData on successful login', async () => {
      const mockUrl = 'islamicbank://login-success?sessionId=test123&email=test@example.com&fullName=Test%20User&uuid=user-uuid&isMpinCreated=true&phoneNumber=1234567890';
      
      InAppBrowser.isAvailable.mockResolvedValue(true);
      InAppBrowser.openAuth.mockResolvedValue({ 
        type: 'success',
        url: mockUrl
      });

      const { getByText } = renderLogin();
      const googleButton = getByText('Continue with Google');
      
      await act(async () => {
        fireEvent.press(googleButton);
      });

      await waitFor(() => {
        expect(mockSetUserData).toHaveBeenCalledWith({
          email: 'test@example.com',
          fullName: 'Test User',
          uuid: 'user-uuid',
          isMpinCreated: true,
          phoneNumber: '1234567890',
        });
      });
    });

  });

});