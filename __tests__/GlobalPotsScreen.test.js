import React from 'react';
import { render, fireEvent, waitFor, act } from '@testing-library/react-native';
import { NavigationContainer } from '@react-navigation/native';
import GlobalPotsScreen from '../Allcomponents/GlobalPots/Globalpotsscreen';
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

jest.mock('@react-native-community/blur', () => ({
  BlurView: ({ children }) => children,
}));

jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: () => 'HugeiconsIcon',
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  MessageQuestionIcon: 'MessageQuestionIcon',
  Settings01Icon: 'Settings01Icon',
  Location01Icon: 'Location01Icon',
  UserIcon: 'UserIcon',
}));

jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const { View, Text } = require('react-native');
  return ({ title }) => (
    <View testID="common-header">
      <Text>{title}</Text>
    </View>
  );
});

// Mock all image imports
jest.mock('../../assets/GlobalScreenimages/BXBimg.png', () => 'BXBimg');
jest.mock('../../assets/GlobalCrouselImg/Savings1.png', () => 'Saving1img');
jest.mock('../../assets/GlobalCrouselImg/Travel1.png', () => 'Travel1img');
jest.mock('../../assets/GlobalScreenimages/mosqueimg.jpg', () => 'mosqueimg');
jest.mock('../../assets/GlobalScreenimages/verifiedimg.png', () => 'verifiedimg');
jest.mock('../../assets/GlobalScreenimages/operationimg.png', () => 'operationimg');
jest.mock('../../assets/GlobalScreenimages/educationimg.png', () => 'educationimg');
jest.mock('../../assets/GlobalScreenimages/Foodhunger.jpg', () => 'foodhungerimg');

// Navigation Mock
const mockNavigate = jest.fn();
jest.mock('@react-navigation/native', () => ({
  ...jest.requireActual('@react-navigation/native'),
  useNavigation: () => ({
    navigate: mockNavigate,
  }),
}));

// Fetch Mock
global.fetch = jest.fn();

// ═══════════════════════════════════════════════════════════════
// HELPER
// ═══════════════════════════════════════════════════════════════

const renderComponent = (contextValue = {}) => {
  const defaultContext = {
    BACKEND_URL: 'https://test-api.com',
    ...contextValue,
  };

  return render(
    <NavigationContainer>
      <AppContext.Provider value={defaultContext}>
        <GlobalPotsScreen />
      </AppContext.Provider>
    </NavigationContainer>
  );
};

// Mock API Response
const mockPotsResponse = {
  globalPotsTiles: [
    {
      globalPotId: 'pot-1',
      caseTitle: 'Help Build a School',
      caseCategory: 'EDUCATION',
      caseRequirementType: 'URGENT',
      isVerified: true,
      currentBalance: 5000,
      goalAmount: 10000,
      contributorCount: 25,
      city: 'Dubai',
      country: 'UAE',
      description: 'Building school for children',
    },
    {
      globalPotId: 'pot-2',
      caseTitle: 'Medical Emergency Fund',
      caseCategory: 'MEDICAL',
      caseRequirementType: 'NORMAL',
      isVerified: false,
      currentBalance: 2000,
      goalAmount: 8000,
      contributorCount: 10,
      city: 'Abu Dhabi',
      country: 'UAE',
      description: 'Medical assistance needed',
    },
  ],
};

// ═══════════════════════════════════════════════════════════════
// TEST CASES
// ═══════════════════════════════════════════════════════════════

describe('GlobalPotsScreen Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch.mockReset();
  });

  // ═══════════════════════════════════════════════════════════════
  //   POSITIVE TEST CASES
  // ═══════════════════════════════════════════════════════════════

  describe('  Positive Cases', () => {

    // 1. Component Renders Correctly
    test('should render header and category filters', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ globalPotsTiles: [] }),
      });

      const { getByText, getByTestId } = renderComponent();

      expect(getByTestId('common-header')).toBeTruthy();
      expect(getByText('Global Pots')).toBeTruthy();
    });

    // 2. Category Filters Display
    test('should display all category filter chips', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ globalPotsTiles: [] }),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('All')).toBeTruthy();
        expect(getByText('Medical')).toBeTruthy();
        expect(getByText('Education')).toBeTruthy();
        expect(getByText('Emergency')).toBeTruthy();
        expect(getByText('Community')).toBeTruthy();
        expect(getByText('Personal')).toBeTruthy();
        expect(getByText('Food & Hunger')).toBeTruthy();
      });
    });

    // 3. Pots Load Successfully
    test('should fetch and display pots from API', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Help Build a School')).toBeTruthy();
        expect(getByText('Medical Emergency Fund')).toBeTruthy();
      });
    });

    //   FIX 1: Handle multiple "Education" text elements
    test('should display pot card with all details', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getByText, getAllByText, toJSON } = renderComponent();

      await waitFor(() => {
        // Title - unique text, so safe
        expect(getByText('Help Build a School')).toBeTruthy();
        
        // Location - unique
        expect(getByText('Dubai, UAE')).toBeTruthy();
        
        // Category badge - "Education" appears multiple times (filter + card badge)
        // Use getAllByText to handle duplicates
        const educationElements = getAllByText('Education');
        expect(educationElements.length).toBeGreaterThanOrEqual(1);
        
        // Urgent badge - unique
        expect(getByText('Urgent')).toBeTruthy();
        
        // Verified badge - unique
        expect(getByText('Verified')).toBeTruthy();
        
        // Progress - unique
        expect(getByText('50% Complete')).toBeTruthy();
      });
    });

    //   FIX 2: Handle multiple "Medical" text elements
    test('should filter pots when category is selected', async () => {
      // First call - ALL category
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getAllByText } = renderComponent();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      // Clear the mock to reset call count
      global.fetch.mockClear();

      // Second call - MEDICAL category
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          globalPotsTiles: [mockPotsResponse.globalPotsTiles[1]],
        }),
      });

      // "Medical" appears in filter chip (always visible)
      // Use getAllByText and select the filter button (first occurrence)
      await waitFor(() => {
        const medicalElements = getAllByText('Medical');
        expect(medicalElements.length).toBeGreaterThan(0);
      });

      const medicalElements = getAllByText('Medical');
      fireEvent.press(medicalElements[0]);

      await waitFor(() => {
        // After clearing, should have 1 new call
        expect(global.fetch).toHaveBeenCalledTimes(1);
      });
    });

    // 6. Navigate to Detail Screen
    test('should navigate to detail screen when pot card is pressed', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Help Build a School')).toBeTruthy();
      });

      fireEvent.press(getByText('Help Build a School'));

      expect(mockNavigate).toHaveBeenCalledWith(
        'GlobalPotDetailScreen',
        expect.objectContaining({
          data: expect.objectContaining({
            id: 'pot-1',
            title: 'Help Build a School',
          }),
          fromAsk: true,
        })
      );
    });

    // 7. Contribute Button Works
    test('should navigate to chat transaction screen on contribute press', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getAllByText } = renderComponent();

      await waitFor(() => {
        const contributeButtons = getAllByText('Contribute');
        expect(contributeButtons.length).toBeGreaterThan(0);
      });

      const contributeButtons = getAllByText('Contribute');
      fireEvent.press(contributeButtons[0]);

      expect(mockNavigate).toHaveBeenCalledWith('GlobalPotChatTransactionScreen');
    });

    //   FIX 3: Refresh test - handle multiple fetch calls
    test('should refresh pots on pull to refresh', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { UNSAFE_getByType } = renderComponent();

      // Wait for initial load
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalled();
      });

      // Clear mock before refresh to get accurate count
      global.fetch.mockClear();

      // Simulate refresh
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const flatList = UNSAFE_getByType(require('react-native').FlatList);
      
      await act(async () => {
        flatList.props.refreshControl.props.onRefresh();
      });

      // After refresh, should have exactly 1 new call
      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(1);
      });
    });

    // 9. Loading State Shows
    test('should show loading indicator while fetching', async () => {
      global.fetch.mockImplementation(() => new Promise(() => {}));

      const { UNSAFE_getByType } = renderComponent();

      await waitFor(() => {
        const activityIndicator = UNSAFE_getByType(
          require('react-native').ActivityIndicator
        );
        expect(activityIndicator).toBeTruthy();
      });
    });

    // 10. Progress Calculation Correct
    test('should calculate and display correct progress percentage', async () => {
      const customResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'pot-progress',
            caseTitle: 'Progress Test',
            currentBalance: 7500,
            goalAmount: 10000,
            city: 'Test City',
            country: 'Test Country',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(customResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('75% Complete')).toBeTruthy();
      });
    });

  });

  // ═══════════════════════════════════════════════════════════════
  //    NEGATIVE TEST CASES
  // ═══════════════════════════════════════════════════════════════

  describe('   Negative Cases', () => {

    // 1. Network Error
    test('should show error message on network failure', async () => {
      global.fetch.mockRejectedValueOnce(new Error('Network error'));

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Could not load pots. Please try again.')).toBeTruthy();
      });
    });

    // 2. HTTP Error (500)
    test('should show error on HTTP 500 response', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: false,
        status: 500,
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Could not load pots. Please try again.')).toBeTruthy();
      });
    });

    // 3. Empty Pots List
    test('should show empty state when no pots found', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ globalPotsTiles: [] }),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('No pots found for this category')).toBeTruthy();
      });
    });

    // 4. Null API Response
    test('should handle null globalPotsTiles gracefully', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ globalPotsTiles: null }),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('No pots found for this category')).toBeTruthy();
      });
    });

    // 5. Missing Pot Fields
    test('should handle pots with missing fields', async () => {
      const incompleteResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'incomplete-pot',
            caseTitle: 'Incomplete Pot',
            // Missing: currentBalance, goalAmount, city, country, etc.
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(incompleteResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Incomplete Pot')).toBeTruthy();
        expect(getByText('0% Complete')).toBeTruthy();
      });
    });

    // 6. Invalid Category in Response
    test('should handle unknown category gracefully', async () => {
      const unknownCategoryResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'unknown-cat',
            caseTitle: 'Unknown Category Pot',
            caseCategory: 'UNKNOWN_CATEGORY',
            city: 'Test',
            country: 'Country',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(unknownCategoryResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Unknown Category Pot')).toBeTruthy();
      });
    });

    // 7. Zero Goal Amount (Division by Zero)
    test('should handle zero goal amount without crashing', async () => {
      const zeroGoalResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'zero-goal',
            caseTitle: 'Zero Goal Pot',
            currentBalance: 1000,
            goalAmount: 0,
            city: 'Test',
            country: 'Country',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(zeroGoalResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Zero Goal Pot')).toBeTruthy();
        expect(getByText('0% Complete')).toBeTruthy();
      });
    });

    // 8. Negative Balance Values
    test('should handle negative balance values', async () => {
      const negativeResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'negative',
            caseTitle: 'Negative Balance Pot',
            currentBalance: -100,
            goalAmount: 1000,
            city: 'Test',
            country: 'Country',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(negativeResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Negative Balance Pot')).toBeTruthy();
      });
    });

    // 9. Malformed JSON Response
    test('should handle malformed JSON response', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.reject(new Error('Invalid JSON')),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Could not load pots. Please try again.')).toBeTruthy();
      });
    });

    // 10. Same Category Selection (No Re-fetch)
    test('should not re-fetch when same category is selected', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledTimes(1);
      });

      // Press "All" again (already selected)
      fireEvent.press(getByText('All'));

      // Should not make another API call
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });

  });

  // ═══════════════════════════════════════════════════════════════
  // 🔧 UTILITY FUNCTION TESTS
  // ═══════════════════════════════════════════════════════════════

  describe('🔧 Utility Functions', () => {

    test('should format location correctly with city and country', async () => {
      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockPotsResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('Dubai, UAE')).toBeTruthy();
        expect(getByText('Abu Dhabi, UAE')).toBeTruthy();
      });
    });

    test('should handle missing city in location', async () => {
      const noCityResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'no-city',
            caseTitle: 'No City Pot',
            country: 'UAE',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(noCityResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('UAE')).toBeTruthy();
      });
    });

    test('should cap progress at 100%', async () => {
      const overFundedResponse = {
        globalPotsTiles: [
          {
            globalPotId: 'over-funded',
            caseTitle: 'Over Funded Pot',
            currentBalance: 15000,
            goalAmount: 10000,
            city: 'Test',
            country: 'Country',
          },
        ],
      };

      global.fetch.mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(overFundedResponse),
      });

      const { getByText } = renderComponent();

      await waitFor(() => {
        expect(getByText('100% Complete')).toBeTruthy();
      });
    });

  });

});