import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert } from 'react-native';

// ---------------- FormData mock (IMPORTANT - must be before other mocks) ----------------
class MockFormData {
  constructor() {
    this._parts = [];
  }
  append(key, value) {
    this._parts.push([key, value]);
  }
  get(key) {
    const found = this._parts.find(([k]) => k === key);
    return found ? found[1] : null;
  }
  getAll(key) {
    return this._parts.filter(([k]) => k === key).map(([, v]) => v);
  }
  has(key) {
    return this._parts.some(([k]) => k === key);
  }
  delete(key) {
    this._parts = this._parts.filter(([k]) => k !== key);
  }
  forEach(callback) {
    this._parts.forEach(([key, value]) => callback(value, key, this));
  }
}
global.FormData = MockFormData;

// ---------------- RootNavigation mock ----------------
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: { isReady: jest.fn(() => true), navigate: jest.fn() },
  navigate: jest.fn(),
}));

// Store cleanup functions for useFocusEffect - MUST be prefixed with "mock"
let mockFocusEffectCleanups = [];

// ---------------- navigation (disable useFocusEffect with proper cleanup handling) ----------------
jest.mock('@react-navigation/native', () => ({
  useFocusEffect: jest.fn((callback) => {
    // Execute the callback and store cleanup
    const cleanup = callback();
    if (typeof cleanup === 'function') {
      mockFocusEffectCleanups.push(cleanup);
    }
  }),
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
  })),
}));

// ---------------- AsyncStorage ----------------
jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}));

// ---------------- axios ----------------
jest.mock('axios', () => ({ post: jest.fn() }));

// ---------------- SafeArea ----------------
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

// ---------------- Linear Gradient ----------------
jest.mock('react-native-linear-gradient', () => {
  const React = require('react');
  const { View } = require('react-native');
  return ({ children, ...props }) => <View {...props}>{children}</View>;
});

// ---------------- Group Socket ----------------
const mockConnectGroupWebSocket = jest.fn();
const mockSendGroupMessageWS = jest.fn();
const mockDisconnectGroupWebSocket = jest.fn();

jest.mock('../src/utils/groupSocket', () => ({
  connectGroupWebSocket: (...args) => mockConnectGroupWebSocket(...args),
  sendGroupMessageWS: (...args) => mockSendGroupMessageWS(...args),
  disconnectGroupWebSocket: (...args) => mockDisconnectGroupWebSocket(...args),
}));

// ---------------- Responsive libs ----------------
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

// ---------------- Icons: return exact icon names ----------------
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  ArrowUpRight01Icon: 'ArrowUpRight01Icon',
  ArrowUp01Icon: 'ArrowUp01Icon',
  ArrowDown01Icon: 'ArrowDown01Icon',
  ArrowRight01Icon: 'ArrowRight01Icon',
  Image01Icon: 'Image01Icon',
  PlusSignCircleIcon: 'PlusSignCircleIcon',
  MoreVerticalIcon: 'MoreVerticalIcon',
  CheckmarkCircle01Icon: 'CheckmarkCircle01Icon',
  CheckmarkCircle02Icon: 'CheckmarkCircle02Icon',
  HeartIcon: 'HeartIcon',
  CharityIcon: 'CharityIcon',
  CancelCircleIcon: 'CancelCircleIcon',
}));

// HugeiconsIcon render as Text(iconName)
jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text>{String(icon)}</Text>,
  };
});

// ---------------- Image mocks ----------------
jest.mock('../assets/GlobalScreenimages/healthimg.png', () => 'HealthCareImage');
jest.mock('../assets/chatImages/fuel.png', () => 'fuel');
jest.mock('../assets/chatImages/grocery.png', () => 'groceries');
jest.mock('../assets/chatImages/scholarship.png', () => 'scholarship');
jest.mock('../assets/addpotimages/carimg.png', () => 'carimg');
jest.mock('../assets/addpotimages/Homeimg.png', () => 'Homeimg');
jest.mock('../assets/addpotimages/aeroplaneimg.png', () => 'aeroplaneimg');
jest.mock('../assets/addpotimages/emergencyimg.png', () => 'emergencyimg');
jest.mock('../assets/addpotimages/hajjimg.png', () => 'hajjimg');
jest.mock('../assets/addpotimages/eduactionimg.png', () => 'eduactionimg');
jest.mock('../assets/addpotimages/Wallet.png', () => 'Walletimg');
jest.mock('../assets/addpotimages/user.png', () => 'userimg');
jest.mock('../assets/addpotimages/potimg.png', () => 'potimg');
jest.mock('../assets/globalchatscreen/Muneeb.jpg', () => 'Muneeb');
jest.mock('../assets/globalchatscreen/Abdullah.jpg', () => 'Abdullah');
jest.mock('../assets/globalchatscreen/IslamSir.jpg', () => 'IslamSir');
jest.mock('../assets/globalchatscreen/Bilal.jpg', () => 'Bilal');
jest.mock('../assets/globalchatscreen/Model1.jpg', () => 'Model');
jest.mock('../assets/globalchatscreen/Model2.jpg', () => 'Model2');

// ---------------- imports ----------------
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import GlobalPotChatTransactionScreen from '../Allcomponents/GlobalPotChatTransactionScreen';
import { AppContext } from '../Allcomponents/ContextApi';

// ---------------- setup ----------------
beforeAll(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'warn').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  Alert.alert.mockRestore();
  console.log.mockRestore();
  console.warn.mockRestore();
  console.error.mockRestore();
});

// Helper: press element more reliably
const pressDeep = (node) => {
  if (!node) return;
  try { fireEvent.press(node); } catch {}
  try { fireEvent.press(node.parent); } catch {}
  try { fireEvent.press(node.parent?.parent); } catch {}
  try { fireEvent.press(node.parent?.parent?.parent); } catch {}
};

describe('GlobalPotChatTransactionScreen - comprehensive tests', () => {
  const nav = { navigate: jest.fn(), goBack: jest.fn(), setParams: jest.fn() };

  const baseRoute = {
    params: {
      data: {
        id: 'global-pot-123',
        title: 'Medical Fund',
        images: ['test-image'],
        targetAmount: 100000,
        currentAmount: 45000,
      },
    },
  };

  const baseCtx = {
    userData: { uuid: 'uuid-1', phoneNumber: '9999999999' },
    BACKEND_URL: 'https://test-api.com',
    Domain_URL: 'example.com',
    ChatReminder: false,
    setChatReminder: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
    nav.navigate.mockClear();
    mockFocusEffectCleanups = []; // Reset cleanup functions
    
    // Reset socket mocks
    mockConnectGroupWebSocket.mockReset();
    mockSendGroupMessageWS.mockReset();
    mockDisconnectGroupWebSocket.mockReset();

    AsyncStorage.getItem.mockImplementation(async (key) => {
      if (key === 'userData') return JSON.stringify({ uuid: 'uuid-1', phoneNumber: '9999999999', fullName: 'Test User' });
      return null;
    });

    // Default axios mock for successful responses - use mockImplementation for all calls
    axios.post.mockImplementation(() => 
      Promise.resolve({
        data: { groupChatHistory: [] },
        status: 200,
      })
    );
  });

  afterEach(() => {
    // Execute cleanup functions to simulate unmount
    mockFocusEffectCleanups.forEach(cleanup => {
      if (typeof cleanup === 'function') {
        cleanup();
      }
    });
    mockFocusEffectCleanups = [];
  });

  // ==================== RENDER TESTS ====================

  test('POSITIVE: renders header with pot title correctly', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/My 4 years old is battling with/i)).toBeTruthy();
    });
  });

  test('POSITIVE: renders progress bar section', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/45,000 left/)).toBeTruthy();
    });
  });

  test('POSITIVE: renders input placeholder correctly', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });
  });

  test('POSITIVE: back button calls navigation.goBack', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('ArrowLeft02Icon')).toBeTruthy();
    });

    pressDeep(screen.getByText('ArrowLeft02Icon'));
    expect(nav.goBack).toHaveBeenCalled();
  });

  // ==================== INPUT BEHAVIOR TESTS ====================

  test('POSITIVE: numeric input shows AED prefix and Send money box', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText('Send money to')).toBeTruthy();
      expect(screen.getByText('Tag Your Payment')).toBeTruthy();
    });
  });

  test('POSITIVE: text input shows media icons (Image, Plus)', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, 'hello');

    await waitFor(() => {
      expect(screen.getByText('Image01Icon')).toBeTruthy();
      expect(screen.getByText('PlusSignCircleIcon')).toBeTruthy();
    });
  });

  test('POSITIVE: switching from numeric to text hides Send money box', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    
    // Enter numeric first
    fireEvent.changeText(input, '100');
    await waitFor(() => {
      expect(screen.getByText('Send money to')).toBeTruthy();
    });

    // Change to text
    fireEvent.changeText(input, 'hello');
    await waitFor(() => {
      expect(screen.queryByText('Send money to')).toBeNull();
    });
  });

  // ==================== VALIDATION TESTS ====================

  test('NEGATIVE: amount > 200000 shows validation error on subsequent input', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    
    // First enter amount exceeding limit
    fireEvent.changeText(input, '200001');
    
    // Wait for state to update, then trigger another change to check validation
    await waitFor(() => {
      expect(screen.getByText('Send money to')).toBeTruthy();
    });
    
    // Add another digit to trigger validation with previous originalAmount
    fireEvent.changeText(input, '2000012');

    await waitFor(() => {
      expect(screen.getByText(/cannot exceed AED 2,00,000/i)).toBeTruthy();
    });
  });

  test('NEGATIVE: 230 character limit shows error message', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    const longText = 'a'.repeat(230);
    fireEvent.changeText(input, longText);

    await waitFor(() => {
      expect(screen.getByText(/Character limit reached/i)).toBeTruthy();
    });
  });

  test('NEGATIVE: empty input does not trigger send', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('ArrowRight01Icon')).toBeTruthy();
    });

    pressDeep(screen.getByText('ArrowRight01Icon'));

    expect(mockSendGroupMessageWS).not.toHaveBeenCalled();
  });

  test('NEGATIVE: amount = 0 then Send -> shows Invalid Amount alert', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '0');

    await waitFor(() => {
      expect(screen.getByText('Send')).toBeTruthy();
    });

    pressDeep(screen.getByText('Send'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Invalid Amount',
        'Please enter a valid amount'
      );
    });
  });

  // ==================== TIP PERCENTAGE TESTS ====================

  test('POSITIVE: tip section shows for numeric input', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText('Support Sunduk With a Small Tip (%)')).toBeTruthy();
    });
  });

  test('POSITIVE: reset tip button is visible', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText('-')).toBeTruthy();
    });

    // Press the minus button to reset tip
    pressDeep(screen.getByText('-'));
  });

  // ==================== PAYMENT TAG TESTS ====================

  test('POSITIVE: Tag Your Payment section shows for numeric input', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText('Tag Your Payment')).toBeTruthy();
    });
  });

  // ==================== WEBSOCKET CONNECTION TESTS ====================

  test('POSITIVE: WebSocket connects on mount with correct params', async () => {
    render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(mockConnectGroupWebSocket).toHaveBeenCalledWith(
        expect.any(Function), // onMessage callback
        'uuid-1', // userId
        expect.stringContaining('wss://'), // WebSocket URL
        expect.any(Function), // onConnect
        expect.any(Function), // onDisconnect
        'global-pot-123' // globalPotId
      );
    });
  });

  test('POSITIVE: WebSocket disconnects via cleanup function', async () => {
    render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(mockConnectGroupWebSocket).toHaveBeenCalled();
    });

    // Manually trigger cleanup (simulating unmount)
    mockFocusEffectCleanups.forEach(cleanup => {
      if (typeof cleanup === 'function') {
        cleanup();
      }
    });

    expect(mockDisconnectGroupWebSocket).toHaveBeenCalled();
  });

  test('NEGATIVE: chat message when socket disconnected shows connection error', async () => {
    // Socket stays disconnected (no onConnect callback called)
    mockConnectGroupWebSocket.mockImplementation(() => {});

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, 'hello');

    pressDeep(screen.getByText('ArrowRight01Icon'));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith(
        'Connection error',
        'Chat is not connected'
      );
    });
  });

  // ==================== SEND MESSAGE TESTS ====================

  test('POSITIVE: send chat message calls sendGroupMessageWS with correct payload', async () => {
    // Mock WebSocket as connected
    mockConnectGroupWebSocket.mockImplementation((onMessage, userId, url, onConnect) => {
      onConnect && onConnect();
    });

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(mockConnectGroupWebSocket).toHaveBeenCalled();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, 'Hello everyone');

    pressDeep(screen.getByText('ArrowRight01Icon'));

    await waitFor(() => {
      expect(mockSendGroupMessageWS).toHaveBeenCalledWith({
        senderId: 'uuid-1',
        globalPotId: 'global-pot-123',
        content: 'Hello everyone',
        isAnonymous: false,
      });
    });
  });

  test('POSITIVE: send money calls addContributorToGlobalPot API', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '500');

    await waitFor(() => {
      expect(screen.getByText('Send')).toBeTruthy();
    });

    pressDeep(screen.getByText('Send'));

    await waitFor(() => {
      // Check that axios.post was called for the contribution
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/sunduk-service/global-pot'),
        expect.any(MockFormData),
        expect.objectContaining({
          headers: { 'Content-Type': 'multipart/form-data' },
        })
      );
    });
  });

  // ==================== CHAT HISTORY TESTS ====================

  test('POSITIVE: loads chat history on mount', async () => {
    render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalledWith(
        expect.stringContaining('/api/sunduk-service/global-pot'),
        expect.any(MockFormData),
        expect.anything()
      );
    });
  });

  test('POSITIVE: renders received chat message correctly', async () => {
    axios.post.mockImplementation(() => 
      Promise.resolve({
        data: {
          groupChatHistory: [
            {
              dataType: 'CHAT_MESSAGE',
              timestamp: '2025-01-15T10:00:00Z',
              data: {
                messageId: 'msg-1',
                content: 'Hello from Abdul',
                sender: { uuid: 'uuid-2', fullName: 'Abdul' },
                isAnonymous: false,
              },
            },
          ],
        },
        status: 200,
      })
    );

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Hello from Abdul')).toBeTruthy();
    });

    await waitFor(() => {
      expect(screen.getByText('Abdul')).toBeTruthy();
    });
  });

  test('POSITIVE: renders anonymous message with ~Anonymous label', async () => {
    axios.post.mockImplementation(() => 
      Promise.resolve({
        data: {
          groupChatHistory: [
            {
              dataType: 'CHAT_MESSAGE',
              timestamp: '2025-01-15T10:00:00Z',
              data: {
                messageId: 'msg-1',
                content: 'Anonymous message',
                sender: { uuid: 'uuid-2', fullName: 'Real Name' },
                isAnonymous: true,
                anonymousId: 'ANON123',
              },
            },
          ],
        },
        status: 200,
      })
    );

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Anonymous message')).toBeTruthy();
    });

    await waitFor(() => {
      expect(screen.getByText('~Anonymous')).toBeTruthy();
    });
  });

  // ==================== TRANSACTION CARD TESTS ====================

  test('POSITIVE: renders received transaction card correctly', async () => {
    axios.post.mockImplementation(() => 
      Promise.resolve({
        data: {
          groupChatHistory: [
            {
              dataType: 'TRANSACTION_MESSAGE',
              timestamp: '2025-01-15T10:00:00Z',
              data: {
                transactionId: 'txn-1',
                amount: 500,
                uuid: 'uuid-2',
                fullName: 'Bilal',
                isAnonymous: false,
                transactionType: 'CREDIT',
                status: 'SUCCESS',
                fromWallet: 'Bilal Wallet',
                fromWalletId: 'wallet-bilal',
              },
            },
          ],
        },
        status: 200,
      })
    );

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('500')).toBeTruthy();
    });

    await waitFor(() => {
      expect(screen.getByText('Bilal')).toBeTruthy();
    });
  });

  // ==================== POT SELECTION DROPDOWN TESTS ====================

  test('POSITIVE: shows selected pot name when numeric input', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText('Medical Fund')).toBeTruthy();
    });
  });

  // ==================== DATE DIVIDER TESTS ====================

  test('POSITIVE: renders Today date divider for current date messages', async () => {
    const today = new Date().toISOString();

    axios.post.mockImplementation(() => 
      Promise.resolve({
        data: {
          groupChatHistory: [
            {
              dataType: 'CHAT_MESSAGE',
              timestamp: today,
              data: {
                messageId: 'msg-1',
                content: 'Today message',
                sender: { uuid: 'uuid-2', fullName: 'User' },
                isAnonymous: false,
              },
            },
          ],
        },
        status: 200,
      })
    );

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('Today')).toBeTruthy();
    });
  });

  // ==================== HELP KEEP SUNDUK FEE-FREE SECTION ====================

  test('POSITIVE: shows Help Keep Sunduk Fee-Free section for numeric input', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText('Help Keep Sunduk Fee-Free')).toBeTruthy();
      expect(screen.getByText(/charges 0% platform fee/i)).toBeTruthy();
    });
  });

  // ==================== BANKING NAME VERIFICATION ====================

  test('POSITIVE: shows banking name with checkmark in Send money box', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '100');

    await waitFor(() => {
      expect(screen.getByText(/Banking name:/i)).toBeTruthy();
      expect(screen.getByText('MEDICAL')).toBeTruthy();
      expect(screen.getByText('CheckmarkCircle01Icon')).toBeTruthy();
    });
  });

  // ==================== EDGE CASES ====================

  test('POSITIVE: handles decimal amounts correctly', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    const input = screen.getByPlaceholderText('Enter amount or chat');
    fireEvent.changeText(input, '99.99');

    await waitFor(() => {
      expect(screen.getByText('Send money to')).toBeTruthy();
    });
  });

  test('NEGATIVE: no userId in AsyncStorage aborts WebSocket connection', async () => {
    AsyncStorage.getItem.mockImplementation(async () => null);

    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByPlaceholderText('Enter amount or chat')).toBeTruthy();
    });

    // WebSocket should not connect without userId
    expect(mockConnectGroupWebSocket).not.toHaveBeenCalled();
  });

  // ==================== PROGRESS BAR TESTS ====================

  test('POSITIVE: shows percentage complete in progress info', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText(/% Complete/)).toBeTruthy();
    });
  });

  // ==================== MORE OPTIONS MENU ====================

  test('POSITIVE: renders more options icon', async () => {
    const screen = render(
      <AppContext.Provider value={baseCtx}>
        <GlobalPotChatTransactionScreen navigation={nav} route={baseRoute} />
      </AppContext.Provider>
    );

    await waitFor(() => {
      expect(screen.getByText('MoreVerticalIcon')).toBeTruthy();
    });
  });
});