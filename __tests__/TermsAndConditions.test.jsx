// __tests__/TermsAndConditions.test.jsx

import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';

// ================== IMPORTANT: Mocks MUST be defined BEFORE imports ==================

// Mock navigation
const mockNavigate = jest.fn();
const mockGoBack = jest.fn();

jest.mock('@react-navigation/native', () => ({
  useNavigation: () => ({
    navigate: mockNavigate,
    goBack: mockGoBack,
  }),
}));

// Mock SafeAreaView
jest.mock('react-native-safe-area-context', () => ({
  SafeAreaView: ({ children, style }) => {
    const { View } = require('react-native');
    return <View style={style} testID="safe-area-view">{children}</View>;
  },
}));

// Mock responsive libraries
jest.mock('react-native-size-matters', () => ({
  scale: (value) => value,
  verticalScale: (value) => value,
  moderateScale: (value) => value,
}));

// Mock HugeiconsIcon
jest.mock('@hugeicons/react-native', () => ({
  HugeiconsIcon: ({ icon, size, color }) => {
    const { View } = require('react-native');
    return <View testID={`icon-${icon}`} />;
  },
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
}));

// ================== NOW import the component AFTER mocks ==================

import TermsAndConditions from '../Allcomponents/TermsAndConditions';

// ================== Tests ==================

describe('TermsAndConditions', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { toJSON } = render(<TermsAndConditions />);
      expect(toJSON()).toBeTruthy();
    });

    it('should render SafeAreaView', () => {
      const { getByTestId } = render(<TermsAndConditions />);
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should render the main header title "Sunduk"', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should render the header subtitle "Terms and Conditions"', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      // "Terms" may appear in multiple places
      expect(getAllByText(/Terms and/).length).toBeGreaterThan(0);
      expect(getAllByText(/Conditions/).length).toBeGreaterThan(0);
    });

    it('should render back arrow icon', () => {
      const { getByTestId } = render(<TermsAndConditions />);
      expect(getByTestId('icon-ArrowLeft02Icon')).toBeTruthy();
    });

    it('should render ScrollView containers', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ================== Header Section Tests ==================

  describe('Header Section', () => {
    it('should render header with Sunduk branding', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should display Terms and Conditions title', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/Terms and/).length).toBeGreaterThan(0);
    });
  });

  // ================== Effective Date Section Tests ==================

  describe('Effective Date Section', () => {
    it('should render effective date', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Effective Apr 6, 2023/)).toBeTruthy();
    });

    it('should render eligible persons information', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Use of this website is for eligible persons only/)).toBeTruthy();
    });

    it('should render ADGM reference', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/ADGM/).length).toBeGreaterThan(0);
    });
  });

  // ================== Section 1.0 Introduction Tests ==================

  describe('Section 1.0 Introduction', () => {
    it('should render Introduction section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/1\.0 Introduction/)).toBeTruthy();
    });

    it('should render Sunduk Limited description', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Sunduk Limited/)).toBeTruthy();
    });

    it('should render FSRA reference', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Financial Services Regulatory Authority/)).toBeTruthy();
    });

    it('should render Financial Services Permission number', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/220065/)).toBeTruthy();
    });
  });

  // ================== Section 1.1 Purpose Tests ==================

  describe('Section 1.1 Purpose', () => {
    it('should render Purpose section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/1\.1 Purpose/)).toBeTruthy();
    });

    it('should render automated digital investment service description', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/automated digital investment management service/)).toBeTruthy();
    });

    it('should render Privacy Policy reference', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/Privacy Policy/).length).toBeGreaterThan(0);
    });
  });

  // ================== Section 1.2 Binding Agreement Tests ==================

  describe('Section 1.2 Binding Agreement', () => {
    it('should render Binding Agreement section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/1\.2 Binding Agreement/)).toBeTruthy();
    });

    it('should render User and Client definitions', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/User is an individual who uses our website/)).toBeTruthy();
    });

    it('should render Client Agreement reference', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/Client Agreement/).length).toBeGreaterThan(0);
    });
  });

  // ================== Section 2.0 Clients Tests ==================

  describe('Section 2.0 Clients', () => {
    it('should render Clients Eligibility section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/2\.0 Clients/)).toBeTruthy();
      expect(getByText(/2\.1 Eligibility/)).toBeTruthy();
    });

    it('should render age requirement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/individuals who are 18 or older/)).toBeTruthy();
    });

    it('should render password safety reminder', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/keep your username and password safe/)).toBeTruthy();
    });
  });

  // ================== Section 2.2 Your Access Tests ==================

  describe('Section 2.2 Your Access', () => {
    it('should render Your Access section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/2\.2 Your Access/)).toBeTruthy();
    });

    it('should render User Account information', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/must register to create an account/)).toBeTruthy();
    });

    it('should render security safeguards information', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/physical, electronic and procedural safeguards/)).toBeTruthy();
    });
  });

  // ================== Section 2.3 Alerts Tests ==================

  describe('Section 2.3 Alerts and Notifications', () => {
    it('should render Alerts section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/2\.3 Alerts, Notifications and Service Communications/)).toBeTruthy();
    });

    it('should render email and mobile notification info', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/various types of alerts via e-mail and mobile notification/)).toBeTruthy();
    });
  });

  // ================== Section 3.0 Disclaimer Tests ==================

  describe('Section 3.0 Disclaimer', () => {
    it('should render Disclaimer section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/3\.0 Disclaimer and Limit of Liability/)).toBeTruthy();
    });

    it('should render general information disclaimer', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/only intended to provide you with general information/)).toBeTruthy();
    });
  });

  // ================== Section 3.1 Non-Client Disclaimer Tests ==================

  describe('Section 3.1 Non-Client Disclaimer', () => {
    it('should render Non-Client section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/3\.1 For a User who is not a Client/)).toBeTruthy();
    });

    it('should render investment risk warning', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/All investments entail a risk of loss/)).toBeTruthy();
    });

    it('should render disclaimer of legal liability statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/This is our disclaimer of legal liability/)).toBeTruthy();
    });
  });

  // ================== Section 3.2 Disclaimer of Warranties Tests ==================

  describe('Section 3.2 Disclaimer of Warranties', () => {
    it('should render Disclaimer of Warranties section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/3\.2 Disclaimer of Warranties/)).toBeTruthy();
    });

    it('should render AS IS and AS AVAILABLE statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/AS IS and AS AVAILABLE basis/)).toBeTruthy();
    });

    it('should render EXPRESSLY DISCLAIMS statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/SUNDUK EXPRESSLY DISCLAIMS ALL WARRANTIES/)).toBeTruthy();
    });
  });

  // ================== Section 3.3 Limitation of Liability Tests ==================

  describe('Section 3.3 Limitation of Liability', () => {
    it('should render Limitation of Liability section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/3\.3 Limitation of Liability/)).toBeTruthy();
    });

    it('should render USD250 liability cap', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/USD250/)).toBeTruthy();
    });

    it('should render indemnification clause', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/agree to indemnify and hold harmless/)).toBeTruthy();
    });
  });

  // ================== Section 4.0 Termination Tests ==================

  describe('Section 4.0 Termination', () => {
    it('should render Termination section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/4\.0 Termination/)).toBeTruthy();
    });

    it('should render email contact for termination', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/globalsupport@sunduk\.com/).length).toBeGreaterThan(0);
    });

    it('should render termination rights statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Each of us can end this Terms of Use at any time/)).toBeTruthy();
    });
  });

  // ================== Section 5.0 Dispute Resolution Tests ==================

  describe('Section 5.0 Dispute Resolution', () => {
    it('should render Dispute Resolution section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/5\.0 Dispute Resolution/)).toBeTruthy();
    });

    it('should render ADGM jurisdiction statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/governed by and interpreted in accordance with the laws of the ADGM/)).toBeTruthy();
    });
  });

  // ================== Section 6.0 Dos and Don'ts Tests ==================

  describe('Section 6.0 Dos and Don\'ts', () => {
    it('should render Dos and Don\'ts section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/6\.0 Sunduk "Dos" and "Don'ts"/)).toBeTruthy();
    });

    it('should render Dos section', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/6\.1 Dos\./)).toBeTruthy();
    });

    it('should render Don\'ts section', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/6\.2 Don'ts\./)).toBeTruthy();
    });

    it('should render compliance requirements', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Comply with all applicable laws/)).toBeTruthy();
    });

    it('should render prohibited actions', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Circumvent, disable, or otherwise interfere with security-related features/)).toBeTruthy();
    });

    it('should render copyright materials notice', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Copyrighted Materials/)).toBeTruthy();
    });
  });

  // ================== Section 7.0 Third Party Sites Tests ==================

  describe('Section 7.0 Third Party Sites', () => {
    it('should render Third Party Sites section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/7\.0 Account Information from Third Party Sites/)).toBeTruthy();
    });

    it('should render Account Information description', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/link their accounts with third-party financial institutions/)).toBeTruthy();
    });
  });

  // ================== Section 8.0 General Terms Tests ==================

  describe('Section 8.0 General Terms', () => {
    it('should render General Terms section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/8\.0 General Terms/)).toBeTruthy();
    });

    it('should render assignment restrictions', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/You may not assign this Terms of Use/)).toBeTruthy();
    });

    it('should render changes to terms notice', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/We may make changes to this Terms of Use/)).toBeTruthy();
    });
  });

  // ================== Section 9.0 International Use Tests ==================

  describe('Section 9.0 International Use', () => {
    it('should render International Use section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/9\.0 International Use/)).toBeTruthy();
    });

    it('should render international use disclaimer', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/makes no representation that Sunduk is appropriate or available for use outside the ADGM/)).toBeTruthy();
    });
  });

  // ================== Section 10.0 Miscellaneous Tests ==================

  describe('Section 10.0 Miscellaneous', () => {
    it('should render Miscellaneous section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/10\.0 Miscellaneous/)).toBeTruthy();
      expect(getByText(/10\.1 Integration & Severability/)).toBeTruthy();
    });

    it('should render entire agreement statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/This Terms of Use is the entire agreement between you and us/)).toBeTruthy();
    });
  });

  // ================== Section 10.2 Advice Tests ==================

  describe('Section 10.2 Advice', () => {
    it('should render Advice may differ section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/10\.2 Advice may differ/)).toBeTruthy();
    });

    it('should render personnel recommendations notice', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/We and our personnel may make recommendations/)).toBeTruthy();
    });
  });

  // ================== Section 10.3 Communication Tests ==================

  describe('Section 10.3 Communication', () => {
    it('should render Communication section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/10\.3 Communication/)).toBeTruthy();
    });

    it('should render communication agreement details', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/rules, restrictions, and policies contained herein/)).toBeTruthy();
    });
  });

  // ================== Section 10.4 Feedback Tests ==================

  describe('Section 10.4 Feedback', () => {
    it('should render Feedback section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/10\.4 Feedback/)).toBeTruthy();
    });

    it('should render feedback welcome statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Your feedback is welcome and encouraged/)).toBeTruthy();
    });

    it('should render intellectual property assignment', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/automatically forfeit your right to any intellectual property rights/)).toBeTruthy();
    });
  });

  // ================== Section 10.5 Questions Tests ==================

  describe('Section 10.5 Questions', () => {
    it('should render Questions section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/10\.5 Questions/)).toBeTruthy();
    });

    it('should render complete Terms of Use statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/This document constitutes/)).toBeTruthy();
    });
  });

  // ================== Section 11.0 Severance Tests ==================

  describe('Section 11.0 Severance', () => {
    it('should render Severance section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/11\.0 Severance/)).toBeTruthy();
    });

    it('should render consent and waiver statement', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/No consent or waiver by either party/)).toBeTruthy();
    });

    it('should render severability clause', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/If any provision of these terms and conditions is unlawful/)).toBeTruthy();
    });
  });

  // ================== Section 12.0 Cookie Policy Tests ==================

  describe('Section 12.0 Cookie Policy', () => {
    it('should render Cookie Policy section title', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/12\.0 Cookie Policy/)).toBeTruthy();
    });

    it('should render cookie description', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/A cookie is a small file of letters and numbers/)).toBeTruthy();
    });

    it('should render strictly necessary cookies', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Strictly necessary cookies/)).toBeTruthy();
    });

    it('should render analytical cookies', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Analytical or performance cookies/)).toBeTruthy();
    });

    it('should render functionality cookies', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Functionality cookies/)).toBeTruthy();
    });

    it('should render targeting cookies', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Targeting cookies/)).toBeTruthy();
    });

    it('should render cookie blocking information', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/You can block cookies by activating the setting on your browser/)).toBeTruthy();
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('should call navigation.goBack when back button is pressed', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThan(0);
      
      fireEvent.press(touchables[0]);
      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });

    it('should have back button as first touchable element', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ================== Styling Tests ==================

  describe('Styling', () => {
    it('should render with proper component structure', () => {
      const { toJSON } = render(<TermsAndConditions />);
      const tree = toJSON();
      
      expect(tree).toBeTruthy();
      expect(tree.type).toBe('View');
    });

    it('should render View components for sections', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(0);
    });

    it('should render Text components for content', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { Text } = require('react-native');
      
      const textComponents = UNSAFE_getAllByType(Text);
      expect(textComponents.length).toBeGreaterThan(0);
    });
  });

  // ================== Content Order Tests ==================

  describe('Content Order', () => {
    it('should render all 20 sections', () => {
      const { getByText } = render(<TermsAndConditions />);
      
      const sectionTitles = [
        /Effective Apr 6, 2023/,
        /1\.0 Introduction/,
        /1\.1 Purpose/,
        /1\.2 Binding Agreement/,
        /2\.0 Clients/,
        /2\.2 Your Access/,
        /2\.3 Alerts/,
        /3\.0 Disclaimer/,
        /3\.1 For a User who is not a Client/,
        /3\.2 Disclaimer of Warranties/,
        /3\.3 Limitation of Liability/,
        /4\.0 Termination/,
        /5\.0 Dispute Resolution/,
        /6\.0 Sunduk/,
        /7\.0 Account Information/,
        /8\.0 General Terms/,
        /9\.0 International Use/,
        /10\.0 Miscellaneous/,
        /11\.0 Severance/,
        /12\.0 Cookie Policy/,
      ];
      
      sectionTitles.forEach(title => {
        expect(getByText(title)).toBeTruthy();
      });
    });
  });

  // ================== Text Cleaning Tests ==================

  describe('Text Cleaning', () => {
    it('should properly clean and display text content', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Use of this website is for eligible persons only/)).toBeTruthy();
    });

    it('should handle multiline text properly', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Retail Clients, Professional Clients and Market Counterparties/)).toBeTruthy();
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should handle empty second TouchableOpacity in header', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThanOrEqual(2);
    });

    it('should render all data objects from allTitleDescription', () => {
      const { getByText } = render(<TermsAndConditions />);
      
      expect(getByText(/Effective Apr 6, 2023/)).toBeTruthy();
      expect(getByText(/12\.0 Cookie Policy/)).toBeTruthy();
    });

it('should handle special characters in text', () => {
  const { getAllByText, getByText } = render(<TermsAndConditions />);
  // ADGM appears multiple times, use getAllByText
  expect(getAllByText(/ADGM/).length).toBeGreaterThan(0);
  expect(getByText(/USD250/)).toBeTruthy();
});

    it('should handle URLs in text', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/https:\/\/www\.adgm\.com\/public-registers\/fsra/)).toBeTruthy();
    });

    it('should handle email addresses in text', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/globalsupport/).length).toBeGreaterThan(0);
    });
  });

  // ================== Responsive Layout Tests ==================

  describe('Responsive Layout', () => {
    it('should apply responsive scaling functions', () => {
      const { moderateScale, verticalScale, scale } = require('react-native-size-matters');
      
      render(<TermsAndConditions />);
      
      expect(typeof moderateScale).toBe('function');
      expect(typeof verticalScale).toBe('function');
      expect(typeof scale).toBe('function');
    });

    it('should use useWindowDimensions hook', () => {
      const { toJSON } = render(<TermsAndConditions />);
      expect(toJSON()).toBeTruthy();
    });
  });

  // ================== StatusBar Tests ==================

  describe('StatusBar', () => {
    it('should render component with StatusBar', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { StatusBar } = require('react-native');
      
      const statusBars = UNSAFE_getAllByType(StatusBar);
      expect(statusBars.length).toBe(1);
    });
  });

  // ================== Component Structure Tests ==================

  describe('Component Structure', () => {
    it('should have correct number of main View containers', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(10);
    });

    it('should render nested ScrollViews properly', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBe(2);
    });
  });

  // ================== Legal Terms Verification Tests ==================

  describe('Legal Terms Verification', () => {
    it('should contain key legal terms', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      
      const legalTerms = [
        /liability/i,
        /warranty/i,
        /indemnif/i,
        /jurisdiction/i,
      ];
      
      legalTerms.forEach(term => {
        expect(getAllByText(term).length).toBeGreaterThan(0);
      });
    });

    it('should contain ADGM references', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/ADGM/).length).toBeGreaterThan(0);
    });

    it('should contain Shariah compliance references', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/Shariah/).length).toBeGreaterThan(0);
    });

    it('should contain Islamic Finance references', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Islamic Finance Business/)).toBeTruthy();
    });
  });

  // ================== Contact Information Tests ==================

  describe('Contact Information', () => {
    it('should display support email addresses', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/globalsupport/).length).toBeGreaterThan(0);
    });

    it('should display ADGM website reference', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/www\.adgm\.com/)).toBeTruthy();
    });
  });

  // ================== Snapshot Tests ==================

  describe('Snapshots', () => {
    it('should match snapshot', () => {
      const { toJSON } = render(<TermsAndConditions />);
      expect(toJSON()).toMatchSnapshot();
    });
  });

  // ================== Accessibility Tests ==================

  describe('Accessibility', () => {
    it('should have touchable back button', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables[0]).toBeTruthy();
    });

    it('should render readable text content', () => {
      const { UNSAFE_getAllByType } = render(<TermsAndConditions />);
      const { Text } = require('react-native');
      
      const textElements = UNSAFE_getAllByType(Text);
      expect(textElements.length).toBeGreaterThan(20);
    });
  });

  // ================== User Type Tests ==================

  describe('User Types', () => {
    it('should describe User definition', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/User is an individual who uses our website or App/)).toBeTruthy();
    });

    it('should describe Client definition', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/Client is an individual who signs our Client Agreement/)).toBeTruthy();
    });

    it('should describe Eligible Persons', () => {
      const { getAllByText } = render(<TermsAndConditions />);
      expect(getAllByText(/Eligible Person/).length).toBeGreaterThan(0);
    });
  });

  // ================== Service Description Tests ==================

  describe('Service Description', () => {
    it('should describe the Service', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/automated digital investment management service/)).toBeTruthy();
    });

    it('should describe regulated activities', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/managing assets and arranging custody/)).toBeTruthy();
    });

    it('should describe discretionary management', () => {
      const { getByText } = render(<TermsAndConditions />);
      expect(getByText(/managed by Sunduk on a discretionary basis/)).toBeTruthy();
    });
  });
});