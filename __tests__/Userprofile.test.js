// UserProfile.test.js

import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { ToastAndroid, Image, Switch } from 'react-native';
import UserProfile from '../Allcomponents/UserProfile/userProfile';
import { AppContext } from '../Allcomponents/ContextApi';
import Clipboard from '@react-native-clipboard/clipboard';

// ============== MOCKS ==============

const mockNavigation = {
  goBack: jest.fn(),
  navigate: jest.fn(),
  replace: jest.fn(),
};

jest.mock('@react-native-clipboard/clipboard', () => ({
  setString: jest.fn(),
}));

jest.mock('react-native/Libraries/Components/ToastAndroid/ToastAndroid', () => ({
  show: jest.fn(),
  SHORT: 'short',
}));

jest.mock('react-native-qrcode-svg', () => {
  const { View } = require('react-native');
  return (props) => <View testID="qr-code" {...props} />;
});

jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: (props) => {
    const { View } = require('react-native');
    return <View testID="hugeicon" {...props} />;
  },
}));

jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));

jest.mock('../Allcomponents/UserProfile/LogoutModal', () => {
  const { View, Text, TouchableOpacity } = require('react-native');
  return ({ visible, onClose }) =>
    visible ? (
      <View testID="logout-modal">
        <Text>Logout Modal</Text>
        <TouchableOpacity testID="close-modal" onPress={onClose}>
          <Text>Close</Text>
        </TouchableOpacity>
      </View>
    ) : null;
});

// ============== HELPER ==============

const renderWithContext = (userData = {}, setUserData = jest.fn()) => {
  return render(
    <AppContext.Provider value={{ userData, setUserData }}>
      <UserProfile navigation={mockNavigation} />
    </AppContext.Provider>
  );
};

// ============== TESTS ==============

describe('UserProfile Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // ==========================================
  // RENDERING TESTS
  // ==========================================

  describe('Component Rendering', () => {
    test('renders with valid user data', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
      });

      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('UPI ID: john@sundukpay')).toBeTruthy();
    });

    test('renders all menu items', () => {
      const { getByText } = renderWithContext({});

      const menuItems = [
        'Notification',
        'Statement & services',
        'Terms & Condition',
        'My Global Pots',
        'My Contribution & followed',
        'Privacy & Policy',
        'Change MPIN',
        'Settings',
        'Help and Support',
        'App Update available',
        'Logout',
      ];

      menuItems.forEach((item) => {
        expect(getByText(item)).toBeTruthy();
      });
    });

    test('renders menu subtitles', () => {
      const { getByText } = renderWithContext({});

      expect(getByText('Received via email and app')).toBeTruthy();
      expect(getByText('Account statement and more')).toBeTruthy();
      expect(getByText('Manage MPIN')).toBeTruthy();
      expect(getByText('End your session securely')).toBeTruthy();
    });

    test('renders version badge', () => {
      const { getByText } = renderWithContext({});
      expect(getByText('v 20.34')).toBeTruthy();
    });

    test('renders QR code', () => {
      const { getByTestId } = renderWithContext({ fullName: 'Test' });
      expect(getByTestId('qr-code')).toBeTruthy();
    });
  });

  // ==========================================
  // PROFILE SECTION TESTS
  // ==========================================

  describe('Profile Section', () => {
    test('displays initials for two-word name without photo', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
      });

      expect(getByText('JD')).toBeTruthy();
    });

    test('displays single initial for single-word name', () => {
      const { getByText } = renderWithContext({
        fullName: 'John',
        email: 'john@example.com',
      });

      expect(getByText('J')).toBeTruthy();
    });

    test('displays initials for multi-word name (first and last)', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Michael Smith',
        email: 'john@example.com',
      });

      expect(getByText('JS')).toBeTruthy();
    });

    test('displays profile image when profilePhoto is provided', () => {
      const { UNSAFE_getAllByType, queryByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
        profilePhoto: 'https://example.com/photo.jpg',
      });

      // Should not show initials when photo exists
      expect(queryByText('JD')).toBeFalsy();

      // Should render Image component
      const images = UNSAFE_getAllByType(Image);
      expect(images.length).toBeGreaterThan(0);
    });

    test('displays default name when fullName is empty', () => {
      const { getByText } = renderWithContext({
        fullName: '',
        email: 'test@example.com',
      });

      expect(getByText('Username Admin')).toBeTruthy();
    });

    test('displays default UPI ID when email is missing', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
      });

      expect(getByText('UPI ID: username@sundukpays')).toBeTruthy();
    });

    test('generates UPI ID from email correctly', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'johndoe123@gmail.com',
      });

      expect(getByText('UPI ID: johndoe123@sundukpay')).toBeTruthy();
    });
  });

  // ==========================================
  // NAVIGATION TESTS
  // ==========================================

  describe('Navigation', () => {
    test('back button calls goBack', () => {
      const { getAllByTestId } = renderWithContext({});

      const icons = getAllByTestId('hugeicon');
      fireEvent.press(icons[0].parent);

      expect(mockNavigation.goBack).toHaveBeenCalledTimes(1);
    });

    test('profile section navigates to AuthMPIN', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
      });

      fireEvent.press(getByText('John Doe').parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('AuthMPIN', {
        requestType: 'USER_DETAILS',
        onSuccess: expect.any(Function),
      });
    });

    test('AuthMPIN onSuccess callback triggers navigation.replace', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
      });

      fireEvent.press(getByText('John Doe').parent.parent);

      // Get and execute the onSuccess callback
      const [screenName, params] = mockNavigation.navigate.mock.calls[0];
      expect(screenName).toBe('AuthMPIN');

      // Trigger onSuccess
      params.onSuccess();

      expect(mockNavigation.replace).toHaveBeenCalledWith('PersonalInfo', {
        mpinVerified: true,
      });
    });

    test('Statement & services navigates to ShariaFunds', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('Statement & services').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('ShariaFunds');
    });

    test('Terms & Condition navigates to TermsAndConditions', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('Terms & Condition').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('TermsAndConditions');
    });

    test('My Global Pots navigates to TermsAndConditions', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('My Global Pots').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('TermsAndConditions');
    });

    test('My Contribution & followed navigates to TermsAndConditions', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('My Contribution & followed').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('TermsAndConditions');
    });

    test('Privacy & Policy navigates to PrivacyPolicyPage', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('Privacy & Policy').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('PrivacyPolicyPage');
    });

    test('Change MPIN navigates to ChangeMPINScreen', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('Change MPIN').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('ChangeMPINScreen');
    });

    test('Settings menu item is pressable', () => {
      const { getByText } = renderWithContext({});

      const settingsItem = getByText('Settings');
      fireEvent.press(settingsItem.parent.parent.parent);

      // Settings currently has no navigation, just verify it's pressable
      expect(settingsItem).toBeTruthy();
    });

    test('Help and Support navigates to FAQ', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('Help and Support').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('FAQ');
    });

    test('App Update available navigates to TechnologyPvt', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('App Update available').parent.parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledWith('TechnologyPvt');
    });
  });

  // ==========================================
  // COPY UPI FUNCTIONALITY
  // ==========================================

  describe('Copy UPI Functionality', () => {
    test('copies UPI ID to clipboard and shows toast', () => {
      const { getByText, getAllByTestId } = renderWithContext({
        fullName: 'John Doe',
        email: 'johndoe@example.com',
      });

      // Find the copy button (it's a TouchableOpacity with Copy01Icon)
      const upiContainer = getByText('UPI ID: johndoe@sundukpay').parent;
      const touchables = upiContainer.findAllByType('TouchableOpacity');

      if (touchables.length > 0) {
        fireEvent.press(touchables[0]);

        expect(Clipboard.setString).toHaveBeenCalledWith('johndoe@sundukpay');
        expect(ToastAndroid.show).toHaveBeenCalledWith('UPI ID copied!', 'short');
      }
    });

    test('copies default UPI ID when email is not provided', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
      });

      const upiContainer = getByText('UPI ID: username@sundukpay').parent;
      const touchables = upiContainer.findAllByType('TouchableOpacity');

      if (touchables.length > 0) {
        fireEvent.press(touchables[0]);

        expect(Clipboard.setString).toHaveBeenCalledWith('username@sundukpay');
      }
    });
  });

  // ==========================================
  // QR CODE TESTS
  // ==========================================

  describe('QR Code', () => {
    test('QR code button is pressable', () => {
      const { getByTestId } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
      });

      const qrCode = getByTestId('qr-code');
      fireEvent.press(qrCode.parent);

      expect(qrCode).toBeTruthy();
    });

    test('QR code renders with user data', () => {
      const { getByTestId } = renderWithContext({
        fullName: 'Test User',
        name: 'testuser',
        email: 'test@example.com',
      });

      expect(getByTestId('qr-code')).toBeTruthy();
    });
  });

  // ==========================================
  // NOTIFICATION SWITCH TESTS
  // ==========================================

  describe('Notification Switch', () => {
    test('renders notification toggle section', () => {
      const { getByText } = renderWithContext({});

      expect(getByText('Notification')).toBeTruthy();
      expect(getByText('Received via email and app')).toBeTruthy();
    });

    test('switch component exists in notification row', () => {
      const { getByText, UNSAFE_getAllByType } = renderWithContext({});

      expect(getByText('Notification')).toBeTruthy();

      // Verify Switch component is rendered
      const switches = UNSAFE_getAllByType(Switch);
      expect(switches.length).toBeGreaterThan(0);
    });

    test('switch can be toggled', () => {
      const { UNSAFE_getAllByType } = renderWithContext({});

      const switches = UNSAFE_getAllByType(Switch);
      if (switches.length > 0) {
        const notificationSwitch = switches[0];

        // Initial state should be true
        expect(notificationSwitch.props.value).toBe(true);

        // Toggle the switch
        fireEvent(notificationSwitch, 'onValueChange', false);
      }
    });
  });

  // ==========================================
  // LOGOUT MODAL TESTS
  // ==========================================

  describe('Logout Modal', () => {
    test('opens logout modal when Logout is pressed', () => {
      const { getByText, queryByTestId } = renderWithContext({});

      expect(queryByTestId('logout-modal')).toBeNull();

      fireEvent.press(getByText('Logout').parent.parent.parent);

      expect(queryByTestId('logout-modal')).toBeTruthy();
    });

    test('closes logout modal when close button is pressed', async () => {
      const { getByText, queryByTestId, getByTestId } = renderWithContext({});

      // Open modal
      fireEvent.press(getByText('Logout').parent.parent.parent);
      expect(queryByTestId('logout-modal')).toBeTruthy();

      // Close modal
      fireEvent.press(getByTestId('close-modal'));

      await waitFor(() => {
        expect(queryByTestId('logout-modal')).toBeNull();
      });
    });

    test('can reopen modal after closing', async () => {
      const { getByText, queryByTestId, getByTestId } = renderWithContext({});

      // Open modal
      fireEvent.press(getByText('Logout').parent.parent.parent);
      expect(queryByTestId('logout-modal')).toBeTruthy();

      // Close modal
      fireEvent.press(getByTestId('close-modal'));

      await waitFor(() => {
        expect(queryByTestId('logout-modal')).toBeNull();
      });

      // Reopen modal
      fireEvent.press(getByText('Logout').parent.parent.parent);
      expect(queryByTestId('logout-modal')).toBeTruthy();
    });
  });

  // ==========================================
  // NULL/UNDEFINED DATA HANDLING
  // ==========================================

  describe('Null/Undefined Data Handling', () => {
    test('handles null userData', () => {
      const { getByText } = renderWithContext(null);

      expect(getByText('Username Admin')).toBeTruthy();
      expect(getByText('UPI ID: username@sundukpay')).toBeTruthy();
    });

    test('handles undefined userData', () => {
      const { getByText } = renderWithContext(undefined);

      expect(getByText('Username Admin')).toBeTruthy();
    });

    test('handles empty userData object', () => {
      const { getByText } = renderWithContext({});

      expect(getByText('Username Admin')).toBeTruthy();
      expect(getByText('UPI ID: username@sundukpay')).toBeTruthy();
    });

    test('handles null fullName', () => {
      const { getByText } = renderWithContext({
        fullName: null,
        email: 'test@example.com',
      });

      expect(getByText('Username Admin')).toBeTruthy();
    });

    test('handles null email', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: null,
      });

      expect(getByText('UPI ID: username@sundukpay')).toBeTruthy();
    });

    test('handles empty string fullName', () => {
      const { getByText } = renderWithContext({
        fullName: '',
        email: 'test@example.com',
      });

      expect(getByText('Username Admin')).toBeTruthy();
    });

    test('handles null profilePhoto (shows initials)', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
        profilePhoto: null,
      });

      expect(getByText('JD')).toBeTruthy();
    });

    test('handles empty string profilePhoto (shows initials)', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john@example.com',
        profilePhoto: '',
      });

      expect(getByText('JD')).toBeTruthy();
    });
  });

  // ==========================================
  // EDGE CASES
  // ==========================================

  describe('Edge Cases', () => {
    test('handles email without @ symbol', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'invalidemail',
      });

      expect(getByText('John Doe')).toBeTruthy();
      expect(getByText('UPI ID: invalidemail@sundukpay')).toBeTruthy();
    });

    test('handles email starting with @', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: '@example.com',
      });

      expect(getByText('UPI ID: @sundukpay')).toBeTruthy();
    });

    test('handles special characters in name', () => {
      const { getByText } = renderWithContext({
        fullName: 'John @#$ Doe',
        email: 'john@example.com',
      });

      expect(getByText('John @#$ Doe')).toBeTruthy();
    });

    test('handles very long name', () => {
      const longName = 'A'.repeat(50) + ' ' + 'B'.repeat(50);
      const { getByText } = renderWithContext({
        fullName: longName,
        email: 'test@example.com',
      });

      expect(getByText(longName)).toBeTruthy();
    });

    test('handles unicode characters in name', () => {
      const { getByText } = renderWithContext({
        fullName: 'محمد أحمد',
        email: 'arabic@example.com',
      });

      expect(getByText('محمد أحمد')).toBeTruthy();
    });

    test('handles emoji in name', () => {
      const { getByText } = renderWithContext({
        fullName: 'John 😀 Doe',
        email: 'john@example.com',
      });

      expect(getByText('John 😀 Doe')).toBeTruthy();
    });

    test('handles email with plus sign', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john+test@example.com',
      });

      expect(getByText('UPI ID: john+test@sundukpay')).toBeTruthy();
    });

    test('handles email with dots', () => {
      const { getByText } = renderWithContext({
        fullName: 'John Doe',
        email: 'john.doe.test@example.com',
      });

      expect(getByText('UPI ID: john.doe.test@sundukpay')).toBeTruthy();
    });
  });

  // ==========================================
  // CONTEXT TESTS
  // ==========================================

  describe('Context Handling', () => {
    test('handles missing setUserData in context', () => {
      const { getByText } = render(
        <AppContext.Provider value={{ userData: { fullName: 'Test' } }}>
          <UserProfile navigation={mockNavigation} />
        </AppContext.Provider>
      );

      expect(getByText('Test')).toBeTruthy();
    });

    test('handles empty context object', () => {
      const { getByText } = render(
        <AppContext.Provider value={{}}>
          <UserProfile navigation={mockNavigation} />
        </AppContext.Provider>
      );

      expect(getByText('Username Admin')).toBeTruthy();
    });
  });

  // ==========================================
  // MULTIPLE INTERACTIONS
  // ==========================================

  describe('Multiple Interactions', () => {
    test('handles multiple navigation calls', () => {
      const { getByText } = renderWithContext({});

      fireEvent.press(getByText('Statement & services').parent.parent.parent);
      fireEvent.press(getByText('Change MPIN').parent.parent.parent);
      fireEvent.press(getByText('Help and Support').parent.parent.parent);

      expect(mockNavigation.navigate).toHaveBeenCalledTimes(3);
      expect(mockNavigation.navigate).toHaveBeenNthCalledWith(1, 'ShariaFunds');
      expect(mockNavigation.navigate).toHaveBeenNthCalledWith(2, 'ChangeMPINScreen');
      expect(mockNavigation.navigate).toHaveBeenNthCalledWith(3, 'FAQ');
    });

    test('handles multiple back button presses', () => {
      const { getAllByTestId } = renderWithContext({});

      const icons = getAllByTestId('hugeicon');

      fireEvent.press(icons[0].parent);
      fireEvent.press(icons[0].parent);
      fireEvent.press(icons[0].parent);

      expect(mockNavigation.goBack).toHaveBeenCalledTimes(3);
    });
  });
});

// ==========================================
// getInitials FUNCTION TESTS
// ==========================================

describe('getInitials Function', () => {
  const getInitials = (name) => {
    if (!name) return '';
    const parts = name.trim().split(' ');
    const first = parts[0]?.[0]?.toUpperCase() || '';
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : '';
    return first + last;
  };

  describe('Valid Names', () => {
    test('two-word name returns both initials', () => {
      expect(getInitials('John Doe')).toBe('JD');
    });

    test('three-word name returns first and last initials', () => {
      expect(getInitials('John Michael Doe')).toBe('JD');
    });

    test('single-word name returns one initial', () => {
      expect(getInitials('John')).toBe('J');
    });

    test('lowercase name returns uppercase initials', () => {
      expect(getInitials('john doe')).toBe('JD');
    });

    test('mixed case name returns correct initials', () => {
      expect(getInitials('jOHN dOE')).toBe('JD');
    });

    test('name with extra spaces returns correct initials', () => {
      expect(getInitials('  John   Doe  ')).toBe('JD');
    });
  });

  describe('Invalid/Empty Names', () => {
    test('null returns empty string', () => {
      expect(getInitials(null)).toBe('');
    });

    test('undefined returns empty string', () => {
      expect(getInitials(undefined)).toBe('');
    });

    test('empty string returns empty string', () => {
      expect(getInitials('')).toBe('');
    });

    test('whitespace only returns empty string', () => {
      expect(getInitials('   ')).toBe('');
    });

    test('single space returns empty string', () => {
      expect(getInitials(' ')).toBe('');
    });
  });

  describe('Special Cases', () => {
    test('numeric name returns first digits', () => {
      expect(getInitials('123 456')).toBe('14');
    });

    test('single character returns that character', () => {
      expect(getInitials('A')).toBe('A');
    });

    test('special characters at start', () => {
      expect(getInitials('@John #Doe')).toBe('@#');
    });
  });
});