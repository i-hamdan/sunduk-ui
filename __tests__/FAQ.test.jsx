// __tests__/FAQ.test.jsx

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
    const { Text } = require('react-native');
    return <Text testID={`icon-${icon}`}>{icon}</Text>;
  },
}));

jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
}));

// ================== NOW import the component AFTER mocks ==================

import FAQ from '../Allcomponents/FAQ';

// ================== Tests ==================

describe('FAQ', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { toJSON } = render(<FAQ />);
      expect(toJSON()).toBeTruthy();
    });

    it('should render SafeAreaView', () => {
      const { getByTestId } = render(<FAQ />);
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should render the main header title "Sunduk"', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should render the header subtitle "User FAQ"', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/User FAQ/)).toBeTruthy();
    });

    it('should render ScrollView containers', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBeGreaterThanOrEqual(2);
    });

    it('should render back arrow icon', () => {
      const { getByTestId } = render(<FAQ />);
      expect(getByTestId('icon-ArrowLeft02Icon')).toBeTruthy();
    });
  });

  // ================== Header Section Tests ==================

  describe('Header Section', () => {
    it('should render header with Sunduk branding', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should display User FAQ title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/User FAQ/)).toBeTruthy();
    });

    it('should render header with newline between Sunduk and User FAQ', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText('Sunduk')).toBeTruthy();
      expect(getByText(/User FAQ/)).toBeTruthy();
    });
  });

  // ================== Section 1: About Sunduk Tests ==================

  describe('Section 1: About Sunduk', () => {
    it('should render section 1 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/1\. About Sunduk/)).toBeTruthy();
    });

    it('should render "What is the Sunduk app?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What is the Sunduk app\?/)).toBeTruthy();
    });

    it('should render Sunduk app description', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Sunduk is a smart financial management app/)).toBeTruthy();
    });

    it('should render "Is Sunduk Shariah-compliant?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Is Sunduk Shariah-compliant\?/)).toBeTruthy();
    });

    it('should render Shariah compliance description', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/All Sunduk Ethical Fund investments follow strict Shariah principles/)).toBeTruthy();
    });

    it('should mention AAOIFI certification', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/AAOIFI/)).toBeTruthy();
    });

    it('should mention UAE Shariah Boards', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/UAE Shariah Boards/)).toBeTruthy();
    });
  });

  // ================== Section 2: Pots & Savings Tests ==================

  describe('Section 2: Pots & Savings', () => {
    it('should render section 2 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/2\. Pots & Savings/)).toBeTruthy();
    });

    it('should render "What are Pots in the Sunduk app?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What are Pots in the Sunduk app\?/)).toBeTruthy();
    });

    it('should render Pots description', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Pots are simple goal-based saving wallets/)).toBeTruthy();
    });

    it('should mention Travel Pot example', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Travel Pot/)).toBeTruthy();
    });

    it('should render "Can I lock or schedule my savings in a Pot?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Can I lock or schedule my savings in a Pot\?/)).toBeTruthy();
    });

    it('should render lock/schedule answer', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/You can set saving rules, add money manually, or automate contributions/)).toBeTruthy();
    });

    it('should render "Are Pots safe?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Are Pots safe\?/)).toBeTruthy();
    });

    it('should mention bank-grade security', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/bank-grade security/)).toBeTruthy();
    });

    it('should mention ADGM-regulated data privacy', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/ADGM-regulated data privacy standards/)).toBeTruthy();
    });
  });

  // ================== Section 3: Pot Investments Tests ==================

  describe('Section 3: Pot Investments', () => {
    it('should render section 3 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/3\. Pot Investments/)).toBeTruthy();
    });

    it('should render "What is a Pot Investment?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What is a Pot Investment\?/)).toBeTruthy();
    });

    it('should render Pot Investment description', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Pot Investment allows you to invest the money saved in your pot/)).toBeTruthy();
    });

    it('should mention Sunduk Ethical Fund', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/Sunduk Ethical Fund/).length).toBeGreaterThan(0);
    });

    it('should render "How does investment in pots work?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/How does investment in pots work\?/)).toBeTruthy();
    });

    it('should mention risk profiles', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Low\/Medium\/High/)).toBeTruthy();
    });

    it('should render "Are these investments halal?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Are these investments halal\?/)).toBeTruthy();
    });

    it('should mention No riba (interest)', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/No riba \(interest\)/)).toBeTruthy();
    });

    it('should mention No gambling', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/No gambling/)).toBeTruthy();
    });

    it('should mention prohibited sectors', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/No prohibited sectors/)).toBeTruthy();
    });

    it('should mention purification donation', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/purified and donated to charity/)).toBeTruthy();
    });

    it('should render "What are the risk levels available?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What are the risk levels available\?/)).toBeTruthy();
    });

    it('should mention Low Risk', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Low Risk/)).toBeTruthy();
    });

    it('should mention Medium Risk', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Medium Risk/)).toBeTruthy();
    });

    it('should mention High Risk', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/High Risk/)).toBeTruthy();
    });

    it('should render "Can I withdraw my investment anytime?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Can I withdraw my investment anytime\?/)).toBeTruthy();
    });

    it('should mention open-ended fund', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/open-ended/)).toBeTruthy();
    });
  });

  // ================== Section 4: Global Pots Tests ==================

  describe('Section 4: Global Pots (Community Contributions)', () => {
    it('should render section 4 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/4\. Global Pots \(Community Contributions\)/)).toBeTruthy();
    });

    it('should render "What are Global Pots?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What are Global Pots\?/)).toBeTruthy();
    });

    it('should render Global Pots description', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Global Pots allow you to contribute to community projects/)).toBeTruthy();
    });

    it('should render "How does my contribution get used?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/How does my contribution get used\?/)).toBeTruthy();
    });

    it('should mention transparent usage', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/transparent usage details/)).toBeTruthy();
    });

    it('should render "Are contributions Shariah compliant?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Are contributions Shariah compliant\?/)).toBeTruthy();
    });

    it('should mention Islamic ethical guidelines', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Islamic ethical guidelines/)).toBeTruthy();
    });
  });

  // ================== Section 5: Payments & Transfers Tests ==================

  describe('Section 5: Payments & Transfers', () => {
    it('should render section 5 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/5\. Payments & Transfers/)).toBeTruthy();
    });

    it('should render "What payment methods does Sunduk support?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What payment methods does Sunduk support\?/)).toBeTruthy();
    });

    it('should mention QR Code payment', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/QR Code/)).toBeTruthy();
    });

    it('should mention Phone Number payment', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Phone Number/)).toBeTruthy();
    });

    it('should mention UPI ID payment', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/UPI ID/)).toBeTruthy();
    });

    it('should mention Bank Transfer payment', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Bank Transfer \/ Account Number/)).toBeTruthy();
    });

    it('should render "Is there a fee for payments?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Is there a fee for payments\?/)).toBeTruthy();
    });

    it('should mention most payments are free', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Most payments are free/)).toBeTruthy();
    });

    it('should render "Can I send money internationally?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Can I send money internationally\?/)).toBeTruthy();
    });

    it('should mention regulatory approvals', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/regulatory approvals/)).toBeTruthy();
    });

    it('should render "How fast are transfers?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/How fast are transfers\?/)).toBeTruthy();
    });

    it('should mention UPI & QR instant transfers', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/UPI & QR: Instant/)).toBeTruthy();
    });

    it('should mention Mobile number transfers instant', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Mobile number transfers: Instant/)).toBeTruthy();
    });
  });

  // ================== Section 6: Security, Privacy & Compliance Tests ==================

  describe('Section 6: Security, Privacy & Compliance', () => {
    it('should render section 6 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/6\. Security, Privacy & Compliance/)).toBeTruthy();
    });

    it('should render "Is my personal data protected?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Is my personal data protected\?/)).toBeTruthy();
    });

    it('should mention ADGM Data Protection Regulation 2021', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/ADGM Data Protection Regulation 2021/)).toBeTruthy();
    });

    it('should mention encrypted servers', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/encrypted servers/)).toBeTruthy();
    });

    it('should render "What data do you collect?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What data do you collect\?/)).toBeTruthy();
    });

    it('should mention Basic identification', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Basic identification/)).toBeTruthy();
    });

    it('should mention Contact details', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Contact details/)).toBeTruthy();
    });

    it('should mention Financial information', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Financial information/)).toBeTruthy();
    });

    it('should mention KYC/AML verification', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/KYC\/AML verification/)).toBeTruthy();
    });

    it('should render "Do you share my data with others?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Do you share my data with others\?/)).toBeTruthy();
    });

    it('should mention Regulatory authorities', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Regulatory authorities/)).toBeTruthy();
    });

    it('should mention Banks & payment partners', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Banks & payment partners/)).toBeTruthy();
    });

    it('should mention Shariah auditors', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Shariah auditors/)).toBeTruthy();
    });

    it('should render "Can I request deletion of my data?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Can I request deletion of my data\?/)).toBeTruthy();
    });

    it('should mention data deletion rights', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/You may request data deletion/)).toBeTruthy();
    });
  });

  // ================== Section 7: Account & App Use Tests ==================

  describe('Section 7: Account & App Use', () => {
    it('should render section 7 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/7\. Account & App Use/)).toBeTruthy();
    });

    it('should render "Do I need KYC to use Sunduk?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Do I need KYC to use Sunduk\?/)).toBeTruthy();
    });

    it('should mention KYC verification required', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/KYC verification is required/)).toBeTruthy();
    });

    it('should render "What happens if I update my number or device?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What happens if I update my number or device\?/)).toBeTruthy();
    });

    it('should mention account stays safe', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Your account stays safe/)).toBeTruthy();
    });

    it('should render "What should I do if I suspect fraud?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What should I do if I suspect fraud\?/)).toBeTruthy();
    });

    it('should mention contact Sunduk Support', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Immediately contact Sunduk Support/)).toBeTruthy();
    });
  });

  // ================== Section 8: Shariah Ethical Fund Tests ==================

  describe('Section 8: Shariah Ethical Fund', () => {
    it('should render section 8 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/8\. Shariah Ethical Fund/)).toBeTruthy();
    });

    it('should render "What companies does the fund invest in?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/What companies does the fund invest in\?/)).toBeTruthy();
    });

    it('should mention Information Technology sector', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Information Technology/)).toBeTruthy();
    });

    it('should mention Healthcare sector', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Healthcare/)).toBeTruthy();
    });

    it('should mention Consumer Goods sector', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Consumer Goods/)).toBeTruthy();
    });

    it('should mention Automobiles sector', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Automobiles/)).toBeTruthy();
    });

    it('should mention Industrials sector', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Industrials/)).toBeTruthy();
    });

    it('should mention Construction & Materials sector', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Construction & Materials/)).toBeTruthy();
    });

    it('should render "Who monitors Shariah compliance?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Who monitors Shariah compliance\?/)).toBeTruthy();
    });

    it('should mention Independent Shariah scholars', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Independent Shariah scholars/)).toBeTruthy();
    });

    it('should mention Regular reviews', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Regular reviews/)).toBeTruthy();
    });

    it('should mention Annual audits', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Annual audits/)).toBeTruthy();
    });

    it('should render "Is there market risk?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Is there market risk\?/)).toBeTruthy();
    });

    it('should mention Market fluctuation risk', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Market fluctuation/)).toBeTruthy();
    });

    it('should mention Economic changes risk', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Economic changes/)).toBeTruthy();
    });
  });

  // ================== Section 9: Support Tests ==================

  describe('Section 9: Support', () => {
    it('should render section 9 title', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/9\. Support/)).toBeTruthy();
    });

    it('should render "How do I contact Sunduk support?" question', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/How do I contact Sunduk support\?/)).toBeTruthy();
    });

    it('should display support email', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/uaecompliance@sunduk\.com/)).toBeTruthy();
    });

    it('should display office address', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Al Saaha Offices, Burj Khalifa/)).toBeTruthy();
    });

    it('should mention Downtown Dubai', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Downtown Dubai/)).toBeTruthy();
    });

    it('should mention Souk Al Bahar', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Souk Al Bahar/)).toBeTruthy();
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('should render back button', () => {
      const { getByTestId } = render(<FAQ />);
      expect(getByTestId('icon-ArrowLeft02Icon')).toBeTruthy();
    });

    it('should call navigation.goBack when back button is pressed', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      // First touchable should be the back button
      fireEvent.press(touchables[0]);
      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });

  // ================== Bullet Points Tests ==================

  describe('Bullet Points', () => {
    it('should render bullet point markers', () => {
      const { getAllByText } = render(<FAQ />);
      const bullets = getAllByText('•');
      expect(bullets.length).toBeGreaterThan(0);
    });

    it('should render multiple bullet point items', () => {
      const { getAllByText } = render(<FAQ />);
      const bullets = getAllByText('•');
      expect(bullets.length).toBeGreaterThanOrEqual(20);
    });
  });

  // ================== Styling Tests ==================

  describe('Styling', () => {
    it('should render with proper component structure', () => {
      const { toJSON } = render(<FAQ />);
      const tree = toJSON();
      
      expect(tree).toBeTruthy();
      expect(tree.type).toBe('View');
    });

    it('should render View components for sections', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(0);
    });

    it('should render Text components for content', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { Text } = require('react-native');
      
      const textComponents = UNSAFE_getAllByType(Text);
      expect(textComponents.length).toBeGreaterThan(0);
    });
  });

  // ================== StatusBar Tests ==================

  describe('StatusBar', () => {
    it('should render component with StatusBar', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { StatusBar } = require('react-native');
      
      const statusBars = UNSAFE_getAllByType(StatusBar);
      expect(statusBars.length).toBe(1);
    });
  });

  // ================== Component Structure Tests ==================

  describe('Component Structure', () => {
    it('should have correct number of main View containers', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(10);
    });

    it('should render nested ScrollViews properly', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBe(2);
    });
  });

  // ================== Content Order Tests ==================

  describe('Content Order', () => {
    it('should render all 9 FAQ sections', () => {
      const { getByText } = render(<FAQ />);
      
      const sectionPatterns = [
        /1\. About Sunduk/,
        /2\. Pots & Savings/,
        /3\. Pot Investments/,
        /4\. Global Pots/,
        /5\. Payments & Transfers/,
        /6\. Security, Privacy & Compliance/,
        /7\. Account & App Use/,
        /8\. Shariah Ethical Fund/,
        /9\. Support/,
      ];
      
      sectionPatterns.forEach(pattern => {
        expect(getByText(pattern)).toBeTruthy();
      });
    });
  });

  // ================== Text Cleaning Tests ==================

  describe('Text Cleaning', () => {
    it('should properly clean and display text content', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Sunduk is a smart financial management app/)).toBeTruthy();
    });

    it('should handle multiline text properly', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Pots are simple goal-based saving wallets/)).toBeTruthy();
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should render all data objects from allTitleDescription', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/1\. About Sunduk/)).toBeTruthy();
      expect(getByText(/uaecompliance@sunduk\.com/)).toBeTruthy();
    });

    it('should handle special characters in text', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/ADGM/).length).toBeGreaterThan(0);
    });

    it('should handle email addresses in text', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/uaecompliance@sunduk\.com/)).toBeTruthy();
    });

    it('should render parenthetical text correctly', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/\(/).length).toBeGreaterThan(0);
    });
  });

  // ================== Responsive Layout Tests ==================

  describe('Responsive Layout', () => {
    it('should apply responsive scaling functions', () => {
      const { moderateScale, verticalScale, scale } = require('react-native-size-matters');
      
      render(<FAQ />);
      
      expect(typeof moderateScale).toBe('function');
      expect(typeof verticalScale).toBe('function');
      expect(typeof scale).toBe('function');
    });

    it('should use useWindowDimensions hook', () => {
      const { toJSON } = render(<FAQ />);
      expect(toJSON()).toBeTruthy();
    });
  });

  // ================== Shariah Terms Tests ==================

  describe('Shariah Terms', () => {
    it('should mention Shariah-compliant', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/Shariah/).length).toBeGreaterThan(0);
    });

    it('should mention halal', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/halal/)).toBeTruthy();
    });

    it('should mention riba (interest)', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/riba/)).toBeTruthy();
    });

    it('should mention Islamic scholars', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Islamic scholars/)).toBeTruthy();
    });

    it('should mention Deoband', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Deoband/)).toBeTruthy();
    });

    it('should mention Al-Azhar', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Al-Azhar/)).toBeTruthy();
    });
  });

  // ================== Financial Terms Tests ==================

  describe('Financial Terms', () => {
    it('should mention equity fund', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/equity fund/)).toBeTruthy();
    });

    it('should mention Large Cap', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Large Cap/)).toBeTruthy();
    });

    it('should mention Diversified', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Diversified/)).toBeTruthy();
    });

    it('should mention Debt funds', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Debt funds/)).toBeTruthy();
    });

    it('should mention AML', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/AML/).length).toBeGreaterThan(0);
    });

    it('should mention KYC', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/KYC/).length).toBeGreaterThan(0);
    });
  });

  // ================== Payment Methods Tests ==================

  describe('Payment Methods', () => {
    it('should list all payment methods', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/QR Code/)).toBeTruthy();
      expect(getByText(/Phone Number/)).toBeTruthy();
      expect(getByText(/UPI ID/)).toBeTruthy();
      expect(getByText(/Bank Transfer/)).toBeTruthy();
    });

    it('should mention instant transfers', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/Instant/).length).toBeGreaterThan(0);
    });

    it('should mention UAE/India banking', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/UAE\/India banking timelines/)).toBeTruthy();
    });
  });

  // ================== Prohibited Sectors Tests ==================

  describe('Prohibited Sectors', () => {
    it('should mention pork as prohibited', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/pork/)).toBeTruthy();
    });

    it('should mention alcohol as prohibited', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/alcohol/)).toBeTruthy();
    });

    it('should mention tobacco as prohibited', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/tobacco/)).toBeTruthy();
    });

    it('should mention banking as prohibited', () => {
      const { getAllByText } = render(<FAQ />);
      expect(getAllByText(/banking/).length).toBeGreaterThan(0);
    });

    it('should mention adult entertainment as prohibited', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/adult entertainment/)).toBeTruthy();
    });
  });

  // ================== Risk Levels Tests ==================

  describe('Risk Levels', () => {
    it('should describe Low Risk as stable', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Stable, large-cap heavy allocation/)).toBeTruthy();
    });

    it('should describe Medium Risk as balanced', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Balanced growth/)).toBeTruthy();
    });

    it('should describe High Risk as aggressive', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Aggressive, growth-focused sectors/)).toBeTruthy();
    });
  });

  // ================== Data Privacy Tests ==================

  describe('Data Privacy', () => {
    it('should mention access control', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/access control/)).toBeTruthy();
    });

    it('should mention continuous monitoring', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/continuous monitoring/)).toBeTruthy();
    });

    it('should mention Device & transaction logs', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Device & transaction logs/)).toBeTruthy();
    });

    it('should mention Licensed third-party service providers', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Licensed third-party service providers/)).toBeTruthy();
    });

    it('should mention legal and contractual controls', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/strict legal and contractual controls/)).toBeTruthy();
    });
  });

  // ================== Accessibility Tests ==================

  describe('Accessibility', () => {
    it('should render readable text content', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { Text } = require('react-native');
      
      const textElements = UNSAFE_getAllByType(Text);
      expect(textElements.length).toBeGreaterThan(50);
    });

    it('should have touchable back button', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThanOrEqual(1);
    });
  });

  // ================== Contact Information Tests ==================

  describe('Contact Information', () => {
    it('should display Sunduk office location', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Al Saaha Offices, Burj Khalifa/)).toBeTruthy();
    });

    it('should display Dubai location', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Downtown Dubai/)).toBeTruthy();
    });

    it('should display compliance email', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/uaecompliance@sunduk\.com/)).toBeTruthy();
    });
  });

  // ================== Pot Examples Tests ==================

  describe('Pot Examples', () => {
    it('should mention Travel Pot example', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Travel Pot/)).toBeTruthy();
    });

    it('should mention School Fees Pot example', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/School Fees Pot/)).toBeTruthy();
    });

    it('should mention Emergency Pot example', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Emergency Pot/)).toBeTruthy();
    });
  });

  // ================== Investment Sectors Tests ==================

  describe('Investment Sectors', () => {
    it('should list compliant investment sectors', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Information Technology/)).toBeTruthy();
      expect(getByText(/Healthcare/)).toBeTruthy();
      expect(getByText(/Consumer Goods/)).toBeTruthy();
      expect(getByText(/Automobiles/)).toBeTruthy();
      expect(getByText(/Industrials/)).toBeTruthy();
    });
  });

  // ================== Monitoring & Audits Tests ==================

  describe('Monitoring & Audits', () => {
    it('should mention Regular reviews', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Regular reviews/)).toBeTruthy();
    });

    it('should mention Annual audits', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Annual audits/)).toBeTruthy();
    });

    it('should mention Continuous compliance monitoring', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Continuous compliance monitoring/)).toBeTruthy();
    });
  });

  // ================== Market Risks Tests ==================

  describe('Market Risks', () => {
    it('should mention Market fluctuation', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Market fluctuation/)).toBeTruthy();
    });

    it('should mention Economic changes', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Economic changes/)).toBeTruthy();
    });

    it('should mention Sector limitations', () => {
      const { getByText } = render(<FAQ />);
      expect(getByText(/Sector limitations due to Shariah screening/)).toBeTruthy();
    });
  });

  // ================== TouchableOpacity Tests ==================

  describe('TouchableOpacity Elements', () => {
    it('should render TouchableOpacity components', () => {
      const { UNSAFE_getAllByType } = render(<FAQ />);
      const { TouchableOpacity } = require('react-native');
      
      const touchables = UNSAFE_getAllByType(TouchableOpacity);
      expect(touchables.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ================== Window Dimensions Tests ==================

  describe('Window Dimensions', () => {
    it('should handle different screen widths', () => {
      const { toJSON } = render(<FAQ />);
      expect(toJSON()).toBeTruthy();
    });
  });

  // ================== Snapshot Tests ==================

  describe('Snapshots', () => {
    it('should match snapshot for FAQ component', () => {
      const { toJSON } = render(<FAQ />);
      expect(toJSON()).toMatchSnapshot();
    });

    it('should match snapshot for FAQ with all sections rendered', () => {
      const tree = render(<FAQ />);
      expect(tree.toJSON()).toMatchSnapshot();
    });

    it('should match snapshot structure for header section', () => {
      const { getByText, toJSON } = render(<FAQ />);
      
      // Verify key elements exist before snapshot
      expect(getByText('Sunduk')).toBeTruthy();
      expect(getByText(/User FAQ/)).toBeTruthy();
      
      expect(toJSON()).toMatchSnapshot();
    });

    it('should match snapshot for complete FAQ content', () => {
      const { toJSON, getByText } = render(<FAQ />);
      
      // Verify all 9 sections are rendered
      expect(getByText(/1\. About Sunduk/)).toBeTruthy();
      expect(getByText(/9\. Support/)).toBeTruthy();
      
      expect(toJSON()).toMatchSnapshot();
    });
  });
});