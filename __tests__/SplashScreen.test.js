// __tests__/SplashScreen.test.js

import React from 'react';
import { render, waitFor, act } from '@testing-library/react-native';

// =====================
// MOCKS
// =====================

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

jest.mock('axios', () => ({
  post: jest.fn(),
}));

jest.mock('@react-native-cookies/cookies', () => ({
  get: jest.fn(),
  set: jest.fn(),
  clearAll: jest.fn(),
}));

jest.mock('../assets/sunduqlogo.png', () => 'mocked-image');

// =====================
// IMPORTS
// =====================

import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import SplashScreen from '../Allcomponents/Logininterface/SplashScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// =====================
// TEST SETUP
// =====================

const mockNavigation = {
  replace: jest.fn(),
  reset: jest.fn(),
};

const mockContextValue = {
  BACKEND_URL: 'https://test-api.sunduk.com',
};

const renderSplashScreen = () => {
  return render(
    <AppContext.Provider value={mockContextValue}>
      <SplashScreen navigation={mockNavigation} />
    </AppContext.Provider>
  );  
};

// =====================
// TEST CASES
// =====================

describe('SplashScreen Component', () => {
  
  beforeEach(() => {
    jest.clearAllMocks();
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // -----------------------
  // UI RENDERING TESTS
  // -----------------------
  
  describe('UI Rendering', () => {
    
    test('renders SUNDUK brand name', () => {
      const { getByText } = renderSplashScreen();
      expect(getByText('SUNDUK')).toBeTruthy();
    });

    test('renders tagline text', () => {
      const { getByText } = renderSplashScreen();
      expect(getByText(/Sunduk is a mobile application/i)).toBeTruthy();
    });

  });

  // -----------------------
  // NAVIGATION TESTS
  // -----------------------

  describe('Navigation Logic', () => {
    
    test('navigates to Login when no user data in AsyncStorage', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(
        () => {
          expect(mockNavigation.replace).toHaveBeenCalledWith('Login');
        },
        { timeout: 3000 }
      );
    }, 10000);

    test('navigates to Login when uuid is missing', async () => {
      AsyncStorage.getItem.mockResolvedValue(
        JSON.stringify({ name: 'Test User' })
      );

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalledWith('Login');
      });
    }, 10000);

    test('navigates to MainTabs when session is valid', async () => {
      AsyncStorage.getItem.mockResolvedValue(
        JSON.stringify({ uuid: 'test-uuid-123' })
      );
      axios.post.mockResolvedValue({ status: 200 });

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(mockNavigation.reset).toHaveBeenCalledWith({
          index: 0,
          routes: [{
            name: 'MainTabs',
            params: { screen: 'HomeScreen', refetch: true }
          }],
        });
      });
    }, 10000);

    test('navigates to Login on 401 unauthorized error', async () => {
      AsyncStorage.getItem.mockResolvedValue(
        JSON.stringify({ uuid: 'test-uuid-123' })
      );
      axios.post.mockRejectedValue({ 
        response: { status: 401 } 
      });

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalledWith('Login');
      });
    }, 10000);

    test('navigates to Login on 403 forbidden error', async () => {
      AsyncStorage.getItem.mockResolvedValue(
        JSON.stringify({ uuid: 'test-uuid-123' })
      );
      axios.post.mockRejectedValue({ 
        response: { status: 403 } 
      });

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalledWith('Login');
      });
    }, 10000);

    test('navigates to Login on network error', async () => {
      AsyncStorage.getItem.mockResolvedValue(
        JSON.stringify({ uuid: 'test-uuid-123' })
      );
      axios.post.mockRejectedValue(new Error('Network Error'));

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalledWith('Login');
      });
    }, 10000);

  });

  // -----------------------
  // API CALL TESTS
  // -----------------------

  describe('API Calls', () => {
    
    test('calls wallet API with correct payload', async () => {
      AsyncStorage.getItem.mockResolvedValue(
        JSON.stringify({ uuid: 'user-uuid-456' })
      );
      axios.post.mockResolvedValue({ status: 200 });

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(axios.post).toHaveBeenCalledWith(
          'https://test-api.sunduk.com/api/sunduk-service/wallet',
          {
            uuid: 'user-uuid-456',
            requestType: 'FETCH_WALLET',
          },
          { withCredentials: true, timeout: 6000 }
        );
      });
    }, 10000);

    test('does not call API when no user data', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(axios.post).not.toHaveBeenCalled();
      });
    }, 10000);

  });

  // -----------------------
  // TIMER TESTS
  // -----------------------

  describe('Timer Behavior', () => {
    
    test('waits 1500ms before checking session', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      renderSplashScreen();

      // 1000ms - navigation nahi honi chahiye
      await act(async () => {
        jest.advanceTimersByTime(1000);
      });
      expect(mockNavigation.replace).not.toHaveBeenCalled();

      // 500ms more - ab honi chahiye
      await act(async () => {
        jest.advanceTimersByTime(500);
      });

      await waitFor(() => {
        expect(mockNavigation.replace).toHaveBeenCalled();
      });
    }, 10000);

  });

  // -----------------------
  // ASYNC STORAGE TESTS
  // -----------------------

  describe('AsyncStorage', () => {
    
    test('reads userdata from AsyncStorage', async () => {
      AsyncStorage.getItem.mockResolvedValue(null);

      renderSplashScreen();

      await act(async () => {
        jest.advanceTimersByTime(1500);
      });

      await waitFor(() => {
        expect(AsyncStorage.getItem).toHaveBeenCalledWith('userdata');
      });
    }, 10000);

  });

});