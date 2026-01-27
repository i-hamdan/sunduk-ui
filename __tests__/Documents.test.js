import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import Documents from '../Allcomponents/GlobalPots/Documents';
import { AppContext } from '../Allcomponents/ContextApi';

// Basic Mocks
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
  MessageQuestionIcon: 'MessageQuestionIcon',
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
}));

jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const { View, Text } = require('react-native');
  return ({ title }) => (
    <View testID="common-header">
      <Text>{title}</Text>
    </View>
  );
});

// Navigation Mock
const mockNavigation = { goBack: jest.fn() };
let mockRouteParams = {};

jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => mockNavigation,
  useRoute: () => ({ params: mockRouteParams }),
}));

global.fetch = jest.fn();

// Helper
const renderComponent = (contextValue = {}) => {
  return render(
    <NavigationContainer>
      <AppContext.Provider value={{ activeTab: 'Document', setActiveTab: jest.fn(), ...contextValue }}>
        <Documents />
      </AppContext.Provider>
    </NavigationContainer>
  );
};

describe('Documents Component - Main Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockRouteParams = {};
  });

  test('renders correctly with header and tabs', () => {
    mockRouteParams = { pot: {} };
    const { getByText, getByTestId } = renderComponent();

    expect(getByTestId('common-header')).toBeTruthy();
    expect(getByText('Overview')).toBeTruthy();
    expect(getByText('Document')).toBeTruthy();
    expect(getByText('Members')).toBeTruthy();
  });

  test('shows empty state when no documents', () => {
    mockRouteParams = { pot: { globalPotDocumentResponses: [] } };
    const { getByText } = renderComponent();

    expect(getByText('No documents available')).toBeTruthy();
  });

  test('displays documents from route params', () => {
    mockRouteParams = {
      pot: {
        globalPotId: 'test-123',
        globalPotDocumentResponses: [
          { documentTitle: 'My Document', document: '/9j/base64data' },
          { documentTitle: 'Second Doc', document: '/9j/base64data2' },
        ],
      },
    };
    const { getByText } = renderComponent();

    expect(getByText('My Document')).toBeTruthy();
    expect(getByText('Second Doc')).toBeTruthy();
  });

  test('navigates back when other tab pressed', () => {
    mockRouteParams = { pot: {} };
    const setActiveTab = jest.fn();
    const { getByText } = renderComponent({ setActiveTab });

    fireEvent.press(getByText('Overview'));

    expect(setActiveTab).toHaveBeenCalledWith('Overview');
    expect(mockNavigation.goBack).toHaveBeenCalled();
  });

  test('does not navigate when Document tab pressed', () => {
    mockRouteParams = { pot: {} };
    const setActiveTab = jest.fn();
    const { getByText } = renderComponent({ setActiveTab });

    fireEvent.press(getByText('Document'));

    expect(setActiveTab).not.toHaveBeenCalled();
    expect(mockNavigation.goBack).not.toHaveBeenCalled();
  });

  test('fetches documents when empty and potId exists', async () => {
    mockRouteParams = {
      pot: { globalPotId: 'test-123', globalPotDocumentResponses: [] },
    };

    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        globalPotDocumentResponses: [{ documentTitle: 'Fetched Doc', document: '/9j/data' }],
      }),
    });

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalled();
      expect(getByText('Fetched Doc')).toBeTruthy();
    });
  });

  test('shows error message on fetch failure', async () => {
    mockRouteParams = {
      pot: { globalPotId: 'test-123', globalPotDocumentResponses: [] },
    };

    global.fetch.mockRejectedValueOnce(new Error('Network error'));

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Could not load documents. Pull to refresh on details and try again.')).toBeTruthy();
    });
  });

  test('shows loading state while fetching', async () => {
    mockRouteParams = {
      pot: { globalPotId: 'test-123', globalPotDocumentResponses: [] },
    };

    global.fetch.mockImplementation(() => new Promise(() => {})); // Never resolves

    const { getByText } = renderComponent();

    await waitFor(() => {
      expect(getByText('Loading documents…')).toBeTruthy();
    });
  });

  test('does not fetch when documents already exist', () => {
    mockRouteParams = {
      pot: {
        globalPotId: 'test-123',
        globalPotDocumentResponses: [{ documentTitle: 'Existing', document: '/9j/data' }],
      },
    };

    renderComponent();

    expect(global.fetch).not.toHaveBeenCalled();
  });

  test('shows preview not available for empty base64', () => {
    mockRouteParams = {
      pot: {
        globalPotId: 'test-123',
        globalPotDocumentResponses: [{ documentTitle: 'Empty Doc', document: '' }],
      },
    };

    const { getByText } = renderComponent();

    expect(getByText('Empty Doc')).toBeTruthy();
    expect(getByText('Preview not available')).toBeTruthy();
  });
});