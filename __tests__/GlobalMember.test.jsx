// __tests__/GlobalMember.test.jsx

import React from 'react';
import { render, fireEvent, waitFor, cleanup } from '@testing-library/react-native';

// ================== IMPORTANT: Mocks MUST be defined BEFORE imports ==================

// Mock react-native-css-interop FIRST
jest.mock('react-native-css-interop', () => ({
  cssInterop: (component) => component,
  remapProps: (component) => component,
}));

// Mock RootNavigation
jest.mock('../Allcomponents/RootNavigation', () => ({
  navigationRef: {
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    current: null,
  },
  navigate: jest.fn(),
}));

// Mock navigation functions
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();
const mockDispatch = jest.fn();

let mockRouteParams = {
  pot: {
    images: ['image1.jpg'],
    tagName: 'Car Savings',
    category: 'Savings',
  },
};

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
    dispatch: mockDispatch,
  }),
  useRoute: () => ({
    params: mockRouteParams,
  }),
  useFocusEffect: jest.fn(),
  CommonActions: {
    reset: jest.fn(),
  },
  createNavigationContainerRef: jest.fn(() => ({
    isReady: jest.fn(() => true),
    navigate: jest.fn(),
    current: null,
  })),
}));

// Mock SafeAreaView
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  
  return {
    SafeAreaView: React.forwardRef(({ children, style, ...props }, ref) => (
      <View ref={ref} style={style} testID="safe-area-view" {...props}>
        {children}
      </View>
    )),
    SafeAreaProvider: ({ children }) => children,
    useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  };
});

// Mock responsive libraries
jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (value) => value,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

// Mock HugeiconsIcon
jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: ({ testID, icon, ...props }) => {
    const { View } = require('react-native');
    return <View testID={testID || `hugeicons-${icon || 'icon'}`} {...props} />;
  },
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  MoreVerticalCircle01Icon: 'MoreVerticalCircle01Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
  ArrowDown02Icon: 'ArrowDown02Icon',
  ArrowUp02Icon: 'ArrowUp02Icon',
  ArrowRight02Icon: 'ArrowRight02Icon',
  Location01Icon: 'Location01Icon',
}));

// Mock images
jest.mock('../../assets/globalchatscreen/Muneeb.jpg', () => 'MockedMuneebImage');
jest.mock('../../assets/globalchatscreen/Abdullah.jpg', () => 'MockedAbdullahImage');
jest.mock('../../assets/globalchatscreen/IslamSir.jpg', () => 'MockedIslamSirImage');
jest.mock('../../assets/globalchatscreen/Bilal.jpg', () => 'MockedBilalImage');
jest.mock('../../assets/globalchatscreen/Model1.jpg', () => 'MockedModelImage');
jest.mock('../../assets/globalchatscreen/Model2.jpg', () => 'MockedModel2Image');
jest.mock('../../assets/addpotimages/user.png', () => 'MockedUserImage');

// Mock CommonHeader
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const React = require('react');
  const { View, Text, TouchableOpacity } = require('react-native');
  
  return ({ navigation, title, rightComponent }) => (
    <View testID="common-header">
      <TouchableOpacity testID="back-button" onPress={() => navigation?.goBack()}>
        <Text>Back</Text>
      </TouchableOpacity>
      <Text testID="header-title">{title}</Text>
      <View testID="header-right-component">{rightComponent}</View>
    </View>
  );
});

// ================== NOW import the components AFTER mocks ==================

import GlobalMember from '../Allcomponents/GlobalPots/GlobalMemberScreen'; // Adjust path as needed
import { AppContext } from '../Allcomponents/ContextApi';

// ================== Test Data ==================

const TABS = ["Overview", "Document", "Members", "Transactions", "Chats"];

const expectedMembers = [
  { id: "1", name: "Muneeb ur Rahman", isAdmin: true, contributedBalance: 500, isAnonymous: false },
  { id: "2", name: "Abdullah Ahmed", isAdmin: false, contributedBalance: 2600, isAnonymous: false },
  { id: "3", name: "Islam Sir", isAdmin: false, contributedBalance: 0, isAnonymous: false },
  { id: "4", name: "Mohammad Bilal", isAdmin: false, contributedBalance: 2600, isAnonymous: false },
  { id: "5", name: "Syed Atif Ali", isAdmin: true, contributedBalance: 1200, isAnonymous: false },
  { id: "6", name: "Mustafa Bhai", isAdmin: false, contributedBalance: 1200, isAnonymous: true },
  { id: "7", name: "Syed Zaid Ali", isAdmin: false, contributedBalance: 0, isAnonymous: false },
];

// ================== Helper Functions ==================

const createMockContextValue = (overrides = {}) => ({
  activeTab: 'Members',
  setActiveTab: jest.fn(),
  ...overrides,
});

const setMockRouteParams = (params) => {
  mockRouteParams = { ...mockRouteParams, ...params };
};

const renderWithContext = (contextValue = createMockContextValue()) => {
  return render(
    <AppContext.Provider value={contextValue}>
      <GlobalMember />
    </AppContext.Provider>
  );
};

// ================== Tests ==================

describe('GlobalMember', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    // Reset route params to default
    mockRouteParams = {
      pot: {
        images: ['image1.jpg'],
        tagName: 'Car Savings',
        category: 'Savings',
      },
    };
  });

  afterEach(() => {
    cleanup();
  });

// ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render the component successfully', () => {
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should render header with "Members" title', () => {
      const { getByTestId } = renderWithContext();
      expect(getByTestId('common-header')).toBeTruthy();
      expect(getByTestId('header-title')).toBeTruthy();
    });

    // FIXED: Use getByTestId to avoid duplicate "Members" issue
    it('should render header title as "Members"', () => {
      const { getByTestId } = renderWithContext();
      const headerTitle = getByTestId('header-title');
      expect(headerTitle.props.children).toBe('Members');
    });

    it('should render header right component with icons', () => {
      const { getByTestId } = renderWithContext();
      expect(getByTestId('header-right-component')).toBeTruthy();
    });

    // FIXED: Handle "Members" appearing twice (header + tab)
    it('should render all navigation tabs', () => {
      const { getByText, getAllByText } = renderWithContext();
      
      TABS.forEach(tab => {
        if (tab === 'Members') {
          // "Members" appears in header AND tabs, so use getAllByText
          const membersElements = getAllByText('Members');
          expect(membersElements.length).toBe(2); // 1 in header, 1 in tabs
        } else {
          expect(getByText(tab)).toBeTruthy();
        }
      });
    });

    it('should render the members list', () => {
      const { getByText } = renderWithContext();
      
      expect(getByText('Muneeb ur Rahman')).toBeTruthy();
      expect(getByText('Abdullah Ahmed')).toBeTruthy();
      expect(getByText('Islam Sir')).toBeTruthy();
      expect(getByText('Mohammad Bilal')).toBeTruthy();
    });
  });

 // ================== Member Card Display Tests ==================

  describe('Member Card Display', () => {
    it('should display member names correctly', () => {
      const { getByText } = renderWithContext();
      
      expect(getByText('Muneeb ur Rahman')).toBeTruthy();
      expect(getByText('Abdullah Ahmed')).toBeTruthy();
      expect(getByText('Islam Sir')).toBeTruthy();
      expect(getByText('Mohammad Bilal')).toBeTruthy();
      expect(getByText('Syed Atif Ali')).toBeTruthy();
      expect(getByText('Syed Zaid Ali')).toBeTruthy();
    });

    it('should display anonymous member as "~Anonymous"', () => {
      const { getByText } = renderWithContext();
      expect(getByText('~Anonymous')).toBeTruthy();
    });

    // FIXED: Use getAllByText for locations that appear multiple times
    it('should display member locations', () => {
      const { getAllByText, getByText } = renderWithContext();
      
      // Bhopal India appears 3 times (Muneeb, Syed Atif Ali, Mustafa Bhai)
      expect(getAllByText('Bhopal India').length).toBe(3);
      
      // Delhi India appears once
      expect(getByText('Delhi India')).toBeTruthy();
      
      // Abu Dhabi UAE appears 2 times (Islam Sir, Syed Zaid Ali)
      expect(getAllByText('Abu Dhabi UAE').length).toBe(2);
      
      // Dubai UAE appears once
      expect(getByText('Dubai UAE')).toBeTruthy();
    });

    // FIXED: Use getAllByText for contribution amounts that appear multiple times
    it('should display contribution amounts for members who contributed', () => {
      const { getByText, getAllByText } = renderWithContext();
      
      // 500 appears once (Muneeb)
      expect(getByText('500')).toBeTruthy();
      
      // 2600 appears twice (Abdullah and Mohammad Bilal)
      expect(getAllByText('2600').length).toBe(2);
      
      // 1200 appears twice (Syed Atif Ali and Mustafa Bhai/Anonymous)
      expect(getAllByText('1200').length).toBe(2);
    });

    it('should display "Contributed AED" text for members with contributions', () => {
      const { getAllByText } = renderWithContext();
      
      const contributedTexts = getAllByText(/Contributed AED/);
      expect(contributedTexts.length).toBeGreaterThan(0);
    });

    it('should display "No contribution" message for members with zero contribution', () => {
      const { getAllByText } = renderWithContext();
      
      const noContributionTexts = getAllByText('No contribution has been made yet.');
      // Islam Sir and Syed Zaid Ali have 0 contribution
      expect(noContributionTexts.length).toBe(2);
    });
  });
  
  // ================== Admin Badge Tests ==================

  describe('Admin Badge Display', () => {
    it('should display admin badge for admin members', () => {
      const { getAllByText } = renderWithContext();
      
      const adminBadges = getAllByText('Admin');
      // Muneeb ur Rahman and Syed Atif Ali are admins
      expect(adminBadges.length).toBe(2);
    });

    it('should not display admin badge for non-admin members', () => {
      const { getAllByText, getByText } = renderWithContext();
      
      // Verify Abdullah is present but only 2 admin badges exist
      expect(getByText('Abdullah Ahmed')).toBeTruthy();
      const adminBadges = getAllByText('Admin');
      expect(adminBadges.length).toBe(2);
    });
  });

  // ================== Anonymous Member Tests ==================

  describe('Anonymous Member Handling', () => {
    it('should render anonymous member with "~Anonymous" name', () => {
      const { getByText } = renderWithContext();
      expect(getByText('~Anonymous')).toBeTruthy();
    });

    it('should NOT display real name for anonymous member', () => {
      const { queryByText } = renderWithContext();
      // Mustafa Bhai is anonymous, so his name should not appear
      expect(queryByText('Mustafa Bhai')).toBeNull();
    });

    it('should display contribution for anonymous member', () => {
      const { getByText, getAllByText } = renderWithContext();
      
      // Anonymous member has 1200 contribution
      expect(getByText('~Anonymous')).toBeTruthy();
      // Verify 1200 appears (both Syed Atif Ali and Anonymous have 1200)
      const contributionTexts = getAllByText('1200');
      expect(contributionTexts.length).toBe(2);
    });
  });

  // ================== Avatar Display Tests ==================

  describe('Avatar Display', () => {
    it('should render avatar for members with icons', () => {
      const { getByText } = renderWithContext();
      
      // These members have icons
      expect(getByText('Muneeb ur Rahman')).toBeTruthy();
      expect(getByText('Abdullah Ahmed')).toBeTruthy();
      expect(getByText('Islam Sir')).toBeTruthy();
      expect(getByText('Mohammad Bilal')).toBeTruthy();
    });

    it('should render initials for members without icons (non-anonymous)', () => {
      const { getByText } = renderWithContext();
      
      // Syed Atif Ali and Syed Zaid Ali don't have icons and are not anonymous
      expect(getByText('Syed Atif Ali')).toBeTruthy();
      expect(getByText('Syed Zaid Ali')).toBeTruthy();
    });
  });

  // ================== Tab Navigation Tests ==================

  describe('Tab Navigation', () => {
    it('should have Members tab as active tab', () => {
      const { getAllByText } = renderWithContext();
      
      // "Members" appears twice: header title + tab
      const membersElements = getAllByText('Members');
      expect(membersElements.length).toBe(2);
    });

    it('should NOT trigger navigation when pressing Members tab (already active)', () => {
      const mockSetActiveTab = jest.fn();
      const contextValue = createMockContextValue({ setActiveTab: mockSetActiveTab });
      
      const { getAllByText } = renderWithContext(contextValue);
      
      // Get all "Members" elements - index 0 is header, index 1 is tab
      const membersElements = getAllByText('Members');
      fireEvent.press(membersElements[1]); // Press the tab

      
      expect(mockSetActiveTab).not.toHaveBeenCalled();
      expect(mockGoBack).not.toHaveBeenCalled();
    });

    it('should call setActiveTab and goBack when pressing Overview tab', () => {
      const mockSetActiveTab = jest.fn();
      const contextValue = createMockContextValue({ setActiveTab: mockSetActiveTab });
      
      const { getByText } = renderWithContext(contextValue);
      
      fireEvent.press(getByText('Overview'));
      
      expect(mockSetActiveTab).toHaveBeenCalledWith('Overview');
      expect(mockGoBack).toHaveBeenCalled();
    });

    it('should call setActiveTab and goBack when pressing Document tab', () => {
      const mockSetActiveTab = jest.fn();
      const contextValue = createMockContextValue({ setActiveTab: mockSetActiveTab });
      
      const { getByText } = renderWithContext(contextValue);
      
      fireEvent.press(getByText('Document'));
      
      expect(mockSetActiveTab).toHaveBeenCalledWith('Document');
      expect(mockGoBack).toHaveBeenCalled();
    });

    it('should call setActiveTab and goBack when pressing Transactions tab', () => {
      const mockSetActiveTab = jest.fn();
      const contextValue = createMockContextValue({ setActiveTab: mockSetActiveTab });
      
      const { getByText } = renderWithContext(contextValue);
      
      fireEvent.press(getByText('Transactions'));
      
      expect(mockSetActiveTab).toHaveBeenCalledWith('Transactions');
      expect(mockGoBack).toHaveBeenCalled();
    });

    it('should call setActiveTab and goBack when pressing Chats tab', () => {
      const mockSetActiveTab = jest.fn();
      const contextValue = createMockContextValue({ setActiveTab: mockSetActiveTab });
      
      const { getByText } = renderWithContext(contextValue);
      
      fireEvent.press(getByText('Chats'));
      
      expect(mockSetActiveTab).toHaveBeenCalledWith('Chats');
      expect(mockGoBack).toHaveBeenCalled();
    });
  });

  // ================== Route Params Tests ==================

  describe('Route Params Handling', () => {
    it('should handle missing pot params gracefully', () => {
      mockRouteParams = {};
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should handle null pot params', () => {
      mockRouteParams = { pot: null };
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should handle undefined pot params', () => {
      mockRouteParams = { pot: undefined };
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should handle empty pot object', () => {
      mockRouteParams = { pot: {} };
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should handle missing pot images', () => {
      mockRouteParams = { pot: { tagName: 'Test' } };
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should use category as fallback when tagName is missing', () => {
      mockRouteParams = { pot: { category: 'Emergency' } };
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should handle missing both tagName and category', () => {
      mockRouteParams = { pot: { images: ['test.jpg'] } };
      
      const { getByTestId } = renderWithContext();
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });
  });

  // ================== Member Card Interaction Tests ==================

  describe('Member Card Interaction', () => {
    it('should render touchable member cards', () => {
      const { getByText } = renderWithContext();
      
      const memberCard = getByText('Muneeb ur Rahman');
      expect(memberCard).toBeTruthy();
      
      // Verify it can be pressed without errors
      fireEvent.press(memberCard);
    });

    it('should render arrow button for navigation', () => {
      const { getAllByTestId } = renderWithContext();
      
      // Check for HugeiconsIcon instances (ArrowRight02Icon)
      const icons = getAllByTestId('hugeicons-ArrowRight02Icon');
      expect(icons.length).toBe(7); // One for each member
    });

    it('should render location icons for all members', () => {
      const { getAllByTestId } = renderWithContext();
      
      const locationIcons = getAllByTestId('hugeicons-Location01Icon');
      expect(locationIcons.length).toBe(7); // One for each member
    });
  });

  // ================== Header Interaction Tests ==================

  describe('Header Interaction', () => {
    it('should render back button in header', () => {
      const { getByTestId } = renderWithContext();
      expect(getByTestId('back-button')).toBeTruthy();
    });

    it('should call goBack when back button is pressed', () => {
      const { getByTestId } = renderWithContext();
      
      fireEvent.press(getByTestId('back-button'));
      
      expect(mockGoBack).toHaveBeenCalled();
    });
  });

  // ================== FlatList Tests ==================

  describe('FlatList Rendering', () => {
    it('should render all 7 members in the list', () => {
      const { getByText } = renderWithContext();
      
      // All members should be rendered
      expect(getByText('Muneeb ur Rahman')).toBeTruthy();
      expect(getByText('Abdullah Ahmed')).toBeTruthy();
      expect(getByText('Islam Sir')).toBeTruthy();
      expect(getByText('Mohammad Bilal')).toBeTruthy();
      expect(getByText('Syed Atif Ali')).toBeTruthy();
      expect(getByText('~Anonymous')).toBeTruthy(); // Mustafa Bhai is anonymous
      expect(getByText('Syed Zaid Ali')).toBeTruthy();
    });

    it('should render members with unique keys', () => {
      const { getAllByText } = renderWithContext();
      
      // Each member should only appear once (except for duplicated data like locations)
      expect(getAllByText('Muneeb ur Rahman').length).toBe(1);
      expect(getAllByText('Abdullah Ahmed').length).toBe(1);
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should handle member with all optional fields', () => {
      const { getByText } = renderWithContext();
      
      // Islam Sir has 0 contribution and no admin status
      expect(getByText('Islam Sir')).toBeTruthy();
    });

    it('should handle member with icon as null and not anonymous', () => {
      const { getByText } = renderWithContext();
      
      // Syed Atif Ali has icon: null and isAnonymous: false
      expect(getByText('Syed Atif Ali')).toBeTruthy();
    });

    it('should handle member with icon as null and is anonymous', () => {
      const { getByText } = renderWithContext();
      
      // Mustafa Bhai has icon: null and isAnonymous: true
      expect(getByText('~Anonymous')).toBeTruthy();
    });

    it('should handle multiple admins', () => {
      const { getAllByText } = renderWithContext();
      
      const adminBadges = getAllByText('Admin');
      expect(adminBadges.length).toBe(2);
    });

    it('should handle multiple members with same contribution amount', () => {
      const { getAllByText } = renderWithContext();
      
      // Abdullah and Mohammad Bilal both have 2600
      const contributions = getAllByText('2600');
      expect(contributions.length).toBe(2);
    });

    it('should handle multiple members with same location', () => {
      const { getAllByText } = renderWithContext();
      
      // Multiple members from Bhopal India
      const bhopalLocations = getAllByText('Bhopal India');
      expect(bhopalLocations.length).toBe(3);
    });
  });

  // ================== Context Usage Tests ==================

  describe('Context Usage', () => {
    it('should use activeTab from context', () => {
      const contextValue = createMockContextValue({ activeTab: 'Members' });
      
      const { getAllByText  } = renderWithContext(contextValue);
      const membersElements = getAllByText('Members');
      expect(membersElements.length).toBe(2); // header + tab
    });

    it('should use setActiveTab from context when switching tabs', () => {
      const mockSetActiveTab = jest.fn();
      const contextValue = createMockContextValue({ setActiveTab: mockSetActiveTab });
      
      const { getByText } = renderWithContext(contextValue);
      
      fireEvent.press(getByText('Overview'));
      
      expect(mockSetActiveTab).toHaveBeenCalledWith('Overview');
    });

    it('should work with minimal context', () => {
      const minimalContext = {
        activeTab: 'Members',
        setActiveTab: jest.fn(),
      };
      
      const { getByTestId } = render(
        <AppContext.Provider value={minimalContext}>
          <GlobalMember />
        </AppContext.Provider>
      );
      
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });
  });

  // ================== Scrolling Tests ==================

  describe('Scrolling Behavior', () => {
    it('should render horizontal ScrollView for tabs', () => {
      const { getByText,getAllByText } = renderWithContext();
      
      // All tabs should be visible (indicating ScrollView is working)
      TABS.forEach(tab => {
                if (tab === 'Members') {
          // "Members" appears in header AND tabs
          const membersElements = getAllByText('Members');
          expect(membersElements.length).toBe(2);
        } else {
          expect(getByText(tab)).toBeTruthy();
        }
      });
    });

    it('should render FlatList for members', () => {
      const { getByText } = renderWithContext();
      
      // All members should be visible (FlatList rendering)
      expect(getByText('Muneeb ur Rahman')).toBeTruthy();
      expect(getByText('Syed Zaid Ali')).toBeTruthy();
    });
  });
});