import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { Alert, Platform, PermissionsAndroid, ToastAndroid } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';

import PersonalInfoScreen from '../Allcomponents/UserProfile/PersonalInfo';
import { AppContext } from '../Allcomponents/ContextApi';

// ==================== MOCKS ====================

jest.mock('axios');
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
}));
jest.mock('react-native-image-picker', () => ({
  launchImageLibrary: jest.fn(),
}));
jest.mock('@react-native-community/datetimepicker', () => {
  const React = require('react');
  const { View } = require('react-native');
  return (props) => <View testID="date-picker" {...props} />;
});
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children }) => children,
}));
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => 'CommonHeader');
jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));
jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  EditUser02Icon: 'EditUser02Icon',
  ViewIcon: 'ViewIcon',
  ViewOffSlashIcon: 'ViewOffSlashIcon',
  Calendar03Icon: 'Calendar03Icon',
}));

jest.mock('@hugeicons/react-native', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return {
    HugeiconsIcon: ({ icon }) => <Text testID={`icon-${icon}`}>{icon}</Text>,
  };
});

class MockFormData {
  constructor() { this._parts = []; }
  append(key, value) { this._parts.push([key, value]); }
}
global.FormData = MockFormData;

beforeAll(() => {
  jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  jest.spyOn(ToastAndroid, 'show').mockImplementation(() => {});
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(console, 'error').mockImplementation(() => {});
  global.alert = jest.fn();
});

const pressDeep = (node) => {
  if (!node) return;
  try { fireEvent.press(node); } catch {}
  try { fireEvent.press(node.parent); } catch {}
  try { fireEvent.press(node.parent?.parent); } catch {}
};

// ==================== TESTS ====================

describe('PersonalInfoScreen Tests', () => {
  const nav = { navigate: jest.fn(), replace: jest.fn(), goBack: jest.fn() };
  const user = {
    uuid: 'uuid-1',
    fullName: 'John Doe',
    email: 'john.doe@example.com',
    phoneNumber: '9876543210',
    dob: '1990-05-15',
    presentAddress: '123 Main St',
    permanentAddress: '456 Park Ave',
    profilePhoto: '',
  };
  const ctx = {
    userData: user,
    setUserData: jest.fn(),
    BACKEND_URL: 'https://api.test.com',
  };
  const route = { params: { mpinVerified: true, userData: user } };

  const renderScreen = (routeOverrides = {}, ctxOverrides = {}) =>
    render(
      <AppContext.Provider value={{ ...ctx, ...ctxOverrides }}>
        <PersonalInfoScreen
          navigation={nav}
          route={{ params: { ...route.params, ...routeOverrides } }}
        />
      </AppContext.Provider>
    );

  beforeEach(() => {
    jest.clearAllMocks();
    Object.defineProperty(Platform, 'OS', { value: 'android', configurable: true });
    Object.defineProperty(Platform, 'Version', { value: 30, configurable: true });
    PermissionsAndroid.request = jest.fn(() => Promise.resolve('granted'));
    PermissionsAndroid.PERMISSIONS = {
      READ_EXTERNAL_STORAGE: 'READ_EXTERNAL_STORAGE',
      READ_MEDIA_IMAGES: 'READ_MEDIA_IMAGES',
    };
    axios.post.mockImplementation(() => Promise.resolve({ data: { message: 'Success' } }));
  });

  // ==================== POSITIVE TESTS ====================

  test('POSITIVE: renders all sections and masked data', async () => {
    const screen = renderScreen();
    await waitFor(() => {
      expect(screen.getByText('Personal Details')).toBeTruthy();
      expect(screen.getByText('Addresses')).toBeTruthy();
      expect(screen.getByText('John Doe')).toBeTruthy();
      expect(screen.getByText('** *** 1990')).toBeTruthy();
      expect(screen.getByText('j******e@example.com')).toBeTruthy();
      expect(screen.getByText('******3210')).toBeTruthy();
    });
  });

  test('POSITIVE: shows initials when no photo', async () => {
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('JD')).toBeTruthy());
  });

  test('POSITIVE: shows profile image when exists', async () => {
    const screen = renderScreen({ 
      userData: { ...user, profilePhoto: 'https://test.com/pic.jpg' } 
    });
    await waitFor(() => {
      const images = screen.UNSAFE_getAllByType('Image');
      expect(images.length).toBeGreaterThan(0);
    });
  });

  test('POSITIVE: redirects to MPIN if not verified', async () => {
    renderScreen({ mpinVerified: false });
    await waitFor(() => {
      expect(nav.replace).toHaveBeenCalledWith('AuthMPIN', expect.any(Object));
    });
  });

  test('POSITIVE: Edit -> MPIN -> Update -> success', async () => {
    axios.post.mockResolvedValueOnce({ data: { message: 'Updated!' } });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    expect(nav.navigate).toHaveBeenCalledWith('AuthMPIN', expect.any(Object));

    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => expect(screen.getByText('Update')).toBeTruthy());
    pressDeep(screen.getByText('Update'));

    await waitFor(() => {
      expect(axios.post).toHaveBeenCalled();
      expect(Alert.alert).toHaveBeenCalledWith('Success', 'Updated!');
    });
  });

  test('POSITIVE: Address Edit -> MPIN navigation', async () => {
    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getAllByText('Edit')[1]));
    
    expect(nav.navigate).toHaveBeenCalledWith('AuthMPIN', expect.any(Object));
  });

  test('POSITIVE: Address Update -> success', async () => {
    axios.post.mockResolvedValueOnce({ data: { message: 'Address updated!' } });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[1]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => pressDeep(screen.getAllByText('Update')[0]));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Success', 'Address updated!');
    });
  });

  test('POSITIVE: toggles DOB visibility', async () => {
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('** *** 1990')).toBeTruthy());

    const viewIcons = screen.getAllByTestId('icon-ViewIcon');
    pressDeep(viewIcons[0]);

    await waitFor(() => expect(screen.getByText('15 May 1990')).toBeTruthy());
  });

  test('POSITIVE: toggles email visibility', async () => {
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('j******e@example.com')).toBeTruthy());

    const viewIcons = screen.getAllByTestId('icon-ViewIcon');
    pressDeep(viewIcons[1]);

    await waitFor(() => expect(screen.getByText('john.doe@example.com')).toBeTruthy());
  });

  test('POSITIVE: toggles mobile visibility', async () => {
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('******3210')).toBeTruthy());

    const viewIcons = screen.getAllByTestId('icon-ViewIcon');
    pressDeep(viewIcons[2]);

    await waitFor(() => expect(screen.getByText('9876543210')).toBeTruthy());
  });

  test('POSITIVE: toggles address visibility', async () => {
    const screen = renderScreen();
    
    const viewIcons = screen.getAllByTestId('icon-ViewIcon');
    pressDeep(viewIcons[3]); // Present address

    await waitFor(() => expect(screen.getByText('123 Main St')).toBeTruthy());

    pressDeep(viewIcons[4]); // Permanent address
    await waitFor(() => expect(screen.getByText('456 Park Ave')).toBeTruthy());
  });

  test('POSITIVE: uploads image successfully', async () => {
    launchImageLibrary.mockResolvedValueOnce({
      assets: [{ uri: 'file://pic.jpg', type: 'image/jpeg', fileName: 'pic.jpg' }],
    });
    axios.post.mockResolvedValueOnce({ data: {} });

    const screen = renderScreen();
    
    await waitFor(() => {
      const editIcon = screen.getByTestId('icon-EditUser02Icon');
      pressDeep(editIcon);
    });

    await waitFor(() => {
      expect(PermissionsAndroid.request).toHaveBeenCalled();
      expect(launchImageLibrary).toHaveBeenCalled();
      expect(ctx.setUserData).toHaveBeenCalled();
      expect(AsyncStorage.setItem).toHaveBeenCalled();
      expect(ToastAndroid.show).toHaveBeenCalled();
    });
  });

  test('POSITIVE: Android 13+ permission', async () => {
    Object.defineProperty(Platform, 'Version', { value: 33, configurable: true });
    launchImageLibrary.mockResolvedValueOnce({ didCancel: true });

    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    expect(PermissionsAndroid.request).toHaveBeenCalledWith('READ_MEDIA_IMAGES');
  });

  test('POSITIVE: date picker opens in edit mode', async () => {
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => {
      const inputs = screen.UNSAFE_getAllByType('TextInput');
      const dobInput = inputs.find(input => 
        input.props.placeholder === 'Please tell us your date of birth'
      );
      expect(dobInput).toBeTruthy();
    });
  });

  test('POSITIVE: can edit full name in edit mode', async () => {
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => {
      const inputs = screen.UNSAFE_getAllByType('TextInput');
      const nameInput = inputs[0];
      fireEvent.changeText(nameInput, 'Jane Doe');
      expect(nameInput.props.value).toBe('Jane Doe');
    });
  });

  test('POSITIVE: can edit email in edit mode', async () => {
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => {
      const inputs = screen.UNSAFE_getAllByType('TextInput');
      const emailInput = inputs.find(input => input.props.value === 'john.doe@example.com');
      fireEvent.changeText(emailInput, 'new@test.com');
      expect(emailInput.props.value).toBe('new@test.com');
    });
  });

  test('POSITIVE: can edit addresses in edit mode', async () => {
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[1]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => {
      const inputs = screen.UNSAFE_getAllByType('TextInput');
      expect(inputs.length).toBeGreaterThan(0);
    });
  });

  // ==================== NEGATIVE TESTS ====================

  test('NEGATIVE: shows placeholders for empty fields', async () => {
    const screen = renderScreen({
      userData: { ...user, phoneNumber: '', presentAddress: '', permanentAddress: '', dob: '' },
    });

    await waitFor(() => {
      expect(screen.getByText('Please tell us your number')).toBeTruthy();
      expect(screen.getByText('Please tell us your present address')).toBeTruthy();
      expect(screen.getByText('Please tell us your permanent address')).toBeTruthy();
      expect(screen.getByText('** *** NaN')).toBeTruthy();
    });
  });

  test('NEGATIVE: update without message shows error', async () => {
    axios.post.mockResolvedValueOnce({ data: {} });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => pressDeep(screen.getByText('Update')));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'Failed to update user info');
    });
  });

  test('NEGATIVE: API error shows custom message', async () => {
    axios.post.mockResolvedValueOnce({ 
      data: { message: 'Custom error message' } 
    });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await waitFor(() => pressDeep(screen.getByText('Update')));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Success', 'Custom error message');
    });
  });

  test('NEGATIVE: network error during update', async () => {
    axios.post.mockRejectedValueOnce(new Error('Network error'));
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getAllByText('Edit')[0]));
    const { onSuccess } = nav.navigate.mock.calls[0][1];
    act(() => onSuccess());

    await act(async () => {
      pressDeep(screen.getByText('Update'));
    });

    // Should handle gracefully without crashing
    expect(screen.getByText('Personal Details')).toBeTruthy();
  });

  test('NEGATIVE: user cancels image picker', async () => {
    launchImageLibrary.mockResolvedValueOnce({ didCancel: true });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    await waitFor(() => {
      expect(launchImageLibrary).toHaveBeenCalled();
      expect(axios.post).not.toHaveBeenCalled();
    });
  });

  test('NEGATIVE: no image URI shows alert', async () => {
    launchImageLibrary.mockResolvedValueOnce({ assets: [{}] });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'No image selected');
    });
  });

  test('NEGATIVE: empty assets array', async () => {
    launchImageLibrary.mockResolvedValueOnce({ assets: [] });
    const screen = renderScreen();

    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    await waitFor(() => {
      expect(Alert.alert).toHaveBeenCalledWith('Error', 'No image selected');
    });
  });

  test('NEGATIVE: backend upload error', async () => {
    launchImageLibrary.mockResolvedValueOnce({
      assets: [{ uri: 'file://pic.jpg', type: 'image/jpeg', fileName: 'pic.jpg' }],
    });
    axios.post.mockRejectedValueOnce({
      response: { data: { message: 'File too large' } },
    });

    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    await waitFor(() => expect(global.alert).toHaveBeenCalledWith('File too large'));
  });

  test('NEGATIVE: network error during upload', async () => {
    launchImageLibrary.mockResolvedValueOnce({
      assets: [{ uri: 'file://pic.jpg', type: 'image/jpeg', fileName: 'pic.jpg' }],
    });
    axios.post.mockRejectedValueOnce(new Error('Network timeout'));

    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith('Network error or no response from server.');
    });
  });

  test('NEGATIVE: AsyncStorage error during upload', async () => {
    AsyncStorage.setItem.mockRejectedValueOnce(new Error('Storage full'));
    launchImageLibrary.mockResolvedValueOnce({
      assets: [{ uri: 'file://pic.jpg', type: 'image/jpeg', fileName: 'pic.jpg' }],
    });

    const screen = renderScreen();
    await waitFor(() => pressDeep(screen.getByTestId('icon-EditUser02Icon')));

    await waitFor(() => {
      expect(global.alert).toHaveBeenCalledWith('Network error or no response from server.');
    });
  });

  test('NEGATIVE: handles null userData', async () => {
    const screen = renderScreen({ userData: null });
    await waitFor(() => expect(screen.getByText('Personal Details')).toBeTruthy());
  });

  test('NEGATIVE: handles missing BACKEND_URL', async () => {
    const screen = renderScreen({}, { BACKEND_URL: undefined });
    await waitFor(() => expect(screen.getByText('Personal Details')).toBeTruthy());
  });

  test('NEGATIVE: handles undefined route params', async () => {
    const screen = render(
      <AppContext.Provider value={ctx}>
        <PersonalInfoScreen navigation={nav} route={{ params: {} }} />
      </AppContext.Provider>
    );
    await waitFor(() => expect(screen.getByText('Personal Details')).toBeTruthy());
  });

  test('NEGATIVE: iOS platform handling', async () => {
    Object.defineProperty(Platform, 'OS', { value: 'ios', configurable: true });
    const screen = renderScreen();
    await waitFor(() => expect(screen.getByText('Personal Details')).toBeTruthy());
  });
});