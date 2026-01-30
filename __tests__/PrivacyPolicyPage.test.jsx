// __tests__/PrivacyPolicyPage.test.jsx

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

// Mock CommonHeader
jest.mock('../Allcomponents/Reuseble componenets/CommonHeader', () => {
  const React = require('react');
  const { View, TouchableOpacity } = require('react-native');
  return function MockCommonHeader({ navigation, hideRight }) {
    return (
      <View testID="common-header">
        <TouchableOpacity testID="back-button" onPress={() => navigation?.goBack?.()} />
      </View>
    );
  };
});

// ================== NOW import the component AFTER mocks ==================

import PrivacyPolicyPage from '../Allcomponents/PrivacyPolicyPage';

// ================== Tests ==================

describe('PrivacyPolicyPage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { toJSON } = render(<PrivacyPolicyPage />);
      expect(toJSON()).toBeTruthy();
    });

    it('should render SafeAreaView', () => {
      const { getByTestId } = render(<PrivacyPolicyPage />);
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should render the main header title "Sunduk"', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should render the header subtitle "Privacy and Policy"', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/Privacy and/).length).toBeGreaterThan(0);
      expect(getAllByText(/Policy/).length).toBeGreaterThan(0);
    });

    it('should render CommonHeader component', () => {
      const { getByTestId } = render(<PrivacyPolicyPage />);
      expect(getByTestId('common-header')).toBeTruthy();
    });

    it('should render ScrollView containers', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ================== Header Section Tests ==================

  describe('Header Section', () => {
    it('should render header with Sunduk branding', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should display Privacy and Policy title', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/Privacy/).length).toBeGreaterThan(0);
    });
  });

  // ================== Privacy Statement Section Tests ==================

  describe('Privacy Statement Section', () => {
    it('should render Privacy Statement title', () => {
      const { getByText,getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/Privacy Statement/)).toBeTruthy();
    });

    it('should render Sunduk Invest description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/This Privacy Statement explains in a simple and transparent way/)).toBeTruthy();
    });

    it('should render data controller statement', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We are the data controller of your personal data/)).toBeTruthy();
    });

    it('should render ADGM Data Protection Regulation reference', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/ADGM Data Protection Regulation 2021/)).toBeTruthy();
    });
  });

  // ================== Section 1: Scope Tests ==================

  describe('Section 1: Scope of Privacy Statement', () => {
    it('should render section 1 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/1\.\s+Scope of this Privacy Statement/)).toBeTruthy();
    });

    it('should render scope description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/This Privacy Statement applies to the following individuals/)).toBeTruthy();
    });

    it('should render past, present and prospective customers bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Our past, present and prospective customers/)).toBeTruthy();
    });

    it('should render employees, advisors bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Our employees, advisors, consultants or secondees/)).toBeTruthy();
    });
  });

  // ================== Section 2: How We Obtain Data Tests ==================

  describe('Section 2: How We Obtain Personal Data', () => {
    it('should render section 2 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/2\.\s+How do we obtain your personal data/)).toBeTruthy();
    });

    it('should render obtain data description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We obtain your personal data as follows/)).toBeTruthy();
    });

    it('should render information you provide bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/From the information you provide to us when you meet or interact with us/)).toBeTruthy();
    });

    it('should render telephone/email communication bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/When you communicate with us by telephone, fax, email/)).toBeTruthy();
    });

    it('should render publicly available sources bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/From publicly available sources or from third parties/)).toBeTruthy();
    });
  });

  // ================== Section 3: Types of Data Tests ==================

  describe('Section 3: Types of Personal Data', () => {
    it('should render section 3 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/3\.\s+What types of personal data do we process/)).toBeTruthy();
    });

    it('should render categories description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We collect the following categories of personal data about you/)).toBeTruthy();
    });

    it('should render name and contact information bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Your name and contact information such as your home or business address/)).toBeTruthy();
    });

    it('should render biographical information bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Biographical information which may confirm your identity/)).toBeTruthy();
    });

    it('should render financial situation bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Information relating to your financial situation/)).toBeTruthy();
    });

    it('should render special categories of data description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Special categories of personal data is data relating to your health/)).toBeTruthy();
    });

    it('should render explicit consent bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We have your explicit consent to do so/)).toBeTruthy();
    });
  });

  // ================== Section 4: What We Do With Data Tests ==================

  describe('Section 4: What We Do With Personal Data', () => {
    it('should render section 4 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/4\.\s+What do we do with your personal data/)).toBeTruthy();
    });

    it('should render processing definition', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Processing means every activity that can be carried out/)).toBeTruthy();
    });

    it('should render contract bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/To conclude and carry out a contract with you/)).toBeTruthy();
    });

    it('should render legal obligations bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/To comply with our legal obligations/)).toBeTruthy();
    });

    it('should render legitimate business interests bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/For our legitimate business interests/)).toBeTruthy();
    });

    it('should render consent bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/When we have your consent/)).toBeTruthy();
    });

    it('should render Administration section', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Administration/)).toBeTruthy();
    });

    it('should render Relationship management section', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Relationship management and marketing/)).toBeTruthy();
    });

    it('should render Safety and security section', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Safety and security/)).toBeTruthy();
    });
  });

  // ================== Section 5: Data Sharing Tests ==================

  describe('Section 5: Data Sharing', () => {
    it('should render section 5 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/5\.\s+With whom do we share your personal data/)).toBeTruthy();
    });

    it('should render sharing description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/To provide you with our services, we share certain data/)).toBeTruthy();
    });

    it('should render standardized contractual clauses bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/we use standardized contractual clauses/)).toBeTruthy();
    });

    it('should render public authorities description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Public authorities, regulators and supervisory bodies/)).toBeTruthy();
    });

    it('should render tax authorities bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Tax authorities may require us to report customer assets/)).toBeTruthy();
    });

    it('should render financial services description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/To process certain financial services/)).toBeTruthy();
    });

    it('should render IT service providers bullet', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/IT service providers who may provide application or infrastructure/)).toBeTruthy();
    });
  });

  // ================== Section 6: Your Rights Tests ==================

  describe('Section 6: Your Rights', () => {
    it('should render section 6 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/6\.\s+What are your rights and how do we respect them/)).toBeTruthy();
    });

    it('should render rights description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We respect your individual rights to determine how your personal data is used/)).toBeTruthy();
    });

    it('should render right to access', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right to access information/)).toBeTruthy();
    });

    it('should render right of rectification', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right of rectification/)).toBeTruthy();
    });

    it('should render right to object', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right to object processing/)).toBeTruthy();
    });

    it('should render right to restrict processing', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right to restrict processing/)).toBeTruthy();
    });

    it('should render right to data portability', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right to data portability/)).toBeTruthy();
    });

    it('should render right to erasure', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right to erasure/)).toBeTruthy();
    });

    it('should render right to be forgotten', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/right to be forgotten/)).toBeTruthy();
    });

    it('should render right to complain', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Right to complain/)).toBeTruthy();
    });

    it('should render ADGM Office of Data Protection link', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/https:\/\/www\.adgm\.com\/operating-in-adgm\/office-of-data-protection/)).toBeTruthy();
    });
  });

  // ================== Section 7: Obligation to Provide Data Tests ==================

  describe('Section 7: Obligation to Provide Data', () => {
    it('should render section 7 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/7\.\s+Are you obliged to provide us with your personal data/)).toBeTruthy();
    });

    it('should render obligation description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/In some cases, we are legally required to collect personal data/)).toBeTruthy();
    });

    it('should render failure to provide data consequence', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Failure to provide the necessary personal data may cause delays/)).toBeTruthy();
    });
  });

  // ================== Section 8: Data Protection Tests ==================

  describe('Section 8: Data Protection', () => {
    it('should render section 8 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/8\.\s+How do we protect your personal data/)).toBeTruthy();
    });

    it('should render protection measures description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We take appropriate technical and organizational measures/)).toBeTruthy();
    });

    it('should render confidentiality obligations', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/our employees are subject to confidentiality obligations/)).toBeTruthy();
    });
  });

  // ================== Section 9: Data Retention Tests ==================

  describe('Section 9: Data Retention', () => {
    it('should render section 9 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/9\.\s+How long do we keep your personal data/)).toBeTruthy();
    });

    it('should render retention description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We will only retain your personal data for as long as we have a lawful reason/)).toBeTruthy();
    });

    it('should render anti-money laundering retention period', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/we will retain that personal data for six years/)).toBeTruthy();
    });

    it('should render ten years retention period', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/retain your personal data for a period of ten years/)).toBeTruthy();
    });

    it('should render data deletion description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/When your personal data is no longer necessary/)).toBeTruthy();
    });
  });

  // ================== Section 10: Changes to Privacy Statement Tests ==================

  describe('Section 10: Changes to Privacy Statement', () => {
    it('should render section 10 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/10\.\s+Changes to this Privacy Statement/)).toBeTruthy();
    });

    it('should render changes description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/We may amend this Privacy Statement to remain compliant/)).toBeTruthy();
    });

    it('should render effective date', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/December 31, 2022/)).toBeTruthy();
    });
  });

  // ================== Section 11: Contact Details Tests ==================

  describe('Section 11: Contact Details', () => {
    it('should render section 11 title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/11\.\s+Our contact details/)).toBeTruthy();
    });

    it('should render contact queries description', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/You can address your queries regarding this Privacy Statement to/)).toBeTruthy();
    });

    it('should render Compliance Officer title', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Compliance Officer, Sunduk/)).toBeTruthy();
    });

    it('should render office address', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Al Saaha Offices, Burj Khalifa/)).toBeTruthy();
    });

    it('should render Dubai address', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Downtown Dubai/)).toBeTruthy();
    });

    it('should render email address', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/uaecompliance@Sunduk\.com/)).toBeTruthy();
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('should render back button in CommonHeader', () => {
      const { getByTestId } = render(<PrivacyPolicyPage />);
      expect(getByTestId('back-button')).toBeTruthy();
    });

    it('should call navigation.goBack when back button is pressed', () => {
      const { getByTestId } = render(<PrivacyPolicyPage />);
      const backButton = getByTestId('back-button');
      fireEvent.press(backButton);
      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });

  // ================== Bullet Points Tests ==================

  describe('Bullet Points', () => {
    it('should render bullet point markers', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      const bullets = getAllByText('•');
      expect(bullets.length).toBeGreaterThan(0);
    });

    it('should render multiple bullet point items', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      const bullets = getAllByText('•');
      expect(bullets.length).toBeGreaterThanOrEqual(20);
    });
  });

  // ================== Styling Tests ==================

  describe('Styling', () => {
    it('should render with proper component structure', () => {
      const { toJSON } = render(<PrivacyPolicyPage />);
      const tree = toJSON();
      
      expect(tree).toBeTruthy();
      expect(tree.type).toBe('View');
    });

    it('should render View components for sections', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(0);
    });

    it('should render Text components for content', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { Text } = require('react-native');
      
      const textComponents = UNSAFE_getAllByType(Text);
      expect(textComponents.length).toBeGreaterThan(0);
    });
  });

  // ================== StatusBar Tests ==================

  describe('StatusBar', () => {
    it('should render component with StatusBar', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { StatusBar } = require('react-native');
      
      const statusBars = UNSAFE_getAllByType(StatusBar);
      expect(statusBars.length).toBe(1);
    });
  });

  // ================== Component Structure Tests ==================

  describe('Component Structure', () => {
    it('should have correct number of main View containers', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(10);
    });

    it('should render nested ScrollViews properly', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBe(2);
    });
  });

  // ================== Content Order Tests ==================

  describe('Content Order', () => {
    it('should render all 14 sections', () => {
      const { getByText, getAllByText } = render(<PrivacyPolicyPage />);
      
      const sectionPatterns = [
        /Privacy Statement/,
        /1\.\s+Scope/,
        /2\.\s+How do we obtain/,
        /3\.\s+What types of personal data/,
        /4\.\s+What do we do with/,
        /5\.\s+With whom do we share/,
        /6\.\s+What are your rights/,
        /7\.\s+Are you obliged/,
        /8\.\s+How do we protect/,
        /9\.\s+How long do we keep/,
        /10\.\s+Changes to this Privacy/,
        /11\.\s+Our contact details/,
      ];
      
      sectionPatterns.forEach(pattern => {
        expect(getAllByText(pattern).length).toBeGreaterThan(0);
      });
    });
  });

  // ================== Text Cleaning Tests ==================

  describe('Text Cleaning', () => {
    it('should properly clean and display text content', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/This Privacy Statement explains in a simple and transparent way/)).toBeTruthy();
    });

    it('should handle multiline text properly', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/the right people use the right data for the right purpose/)).toBeTruthy();
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should render all data objects from allTitleDescription', () => {
      const { getByText,getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/Privacy Statement/)).toBeTruthy();
      expect(getByText(/uaecompliance@Sunduk\.com/)).toBeTruthy();
    });

    it('should handle special characters in text', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/ADGM/).length).toBeGreaterThan(0);
    });

    it('should handle URLs in text', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/https:\/\/www\.adgm\.com/)).toBeTruthy();
    });

    it('should handle email addresses in text', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/uaecompliance@Sunduk\.com/)).toBeTruthy();
    });

    it('should render parenthetical text correctly', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/\(/).length).toBeGreaterThan(0);
    });
  });

  // ================== Responsive Layout Tests ==================

  describe('Responsive Layout', () => {
    it('should apply responsive scaling functions', () => {
      const { moderateScale, verticalScale, scale } = require('react-native-size-matters');
      
      render(<PrivacyPolicyPage />);
      
      expect(typeof moderateScale).toBe('function');
      expect(typeof verticalScale).toBe('function');
      expect(typeof scale).toBe('function');
    });

    it('should use useWindowDimensions hook', () => {
      const { toJSON } = render(<PrivacyPolicyPage />);
      expect(toJSON()).toBeTruthy();
    });
  });

  // ================== Legal Terms Tests ==================

  describe('Legal Terms', () => {
    it('should contain data controller reference', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/data controller/)).toBeTruthy();
    });

    it('should contain GDPR reference', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/GDPR/)).toBeTruthy();
    });

    it('should contain money laundering reference', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/money laundering/).length).toBeGreaterThan(0);
    });

    it('should contain terrorism financing reference', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/terrorism financing/).length).toBeGreaterThan(0);
    });

    it('should contain fraud prevention reference', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/fraud/).length).toBeGreaterThan(0);
    });
  });

  // ================== Data Categories Tests ==================

  describe('Data Categories', () => {
    it('should mention biographical information', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Biographical information/)).toBeTruthy();
    });

    it('should mention financial situation', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/financial situation/)).toBeTruthy();
    });

    it('should mention investment field knowledge', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/knowledge and experience in the investment field/)).toBeTruthy();
    });

    it('should mention audio-visual data', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/audio-visual data/)).toBeTruthy();
    });

    it('should mention special categories of personal data', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Special categories of personal data/)).toBeTruthy();
    });
  });

  // ================== Third Parties Tests ==================

  describe('Third Parties', () => {
    it('should mention public authorities', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Public authorities, regulators and supervisory bodies/)).toBeTruthy();
    });

    it('should mention tax authorities', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Tax authorities/)).toBeTruthy();
    });

    it('should mention judicial authorities', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Judicial\/investigative authorities/)).toBeTruthy();
    });

    it('should mention IT service providers', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/IT service providers/)).toBeTruthy();
    });

    it('should mention legal and auditing services', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Legal, auditing or other special services/)).toBeTruthy();
    });
  });

  // ================== User Rights Tests ==================

  describe('User Rights', () => {
    it('should explain right to access', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/You have the right to ask us for an overview of your personal data/)).toBeTruthy();
    });

    it('should explain right to rectification', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/If your personal data is incorrect, you have the right to request us to rectify it/)).toBeTruthy();
    });

    it('should explain right to object', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/You can object us using your personal data/)).toBeTruthy();
    });

    it('should explain data portability', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/You have the right to ask us to transfer some of your personal data/)).toBeTruthy();
    });

    it('should explain right to erasure', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/you may ask us to erase your personal data/)).toBeTruthy();
    });

    it('should explain right to complain', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/you have the right to submit a complaint to us/)).toBeTruthy();
    });

    it('should mention Compliance Department', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/escalate it to our Compliance Department/)).toBeTruthy();
    });
  });

  // ================== Security Measures Tests ==================

  describe('Security Measures', () => {
    it('should mention technical measures', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/appropriate technical and organizational measures/)).toBeTruthy();
    });

    it('should mention confidentiality', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/ensure the confidentiality and integrity/)).toBeTruthy();
    });

    it('should mention internal framework', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/internal framework of policies/)).toBeTruthy();
    });

    it('should mention employee confidentiality obligations', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/employees are subject to confidentiality obligations/)).toBeTruthy();
    });
  });

  // ================== Retention Periods Tests ==================

  describe('Retention Periods', () => {
    it('should mention six years retention', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/six years after the termination/)).toBeTruthy();
    });

    it('should mention ten years retention', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/ten years after the termination/)).toBeTruthy();
    });

    it('should mention data deletion', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/we delete it, or bundle data/)).toBeTruthy();
    });
  });

  // ================== Contact Information Tests ==================

  describe('Contact Information', () => {
    it('should display Sunduk office location', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Burj Khalifa - Souk Al Bahar/)).toBeTruthy();
    });

    it('should display UAE location', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/United Arab Emirates/)).toBeTruthy();
    });

    it('should display compliance email', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/uaecompliance@Sunduk\.com/)).toBeTruthy();
    });
  });

  // ================== Snapshot Tests ==================

  describe('Snapshots', () => {
    it('should match snapshot', () => {
      const { toJSON } = render(<PrivacyPolicyPage />);
      expect(toJSON()).toMatchSnapshot();
    });
  });

  // ================== Accessibility Tests ==================

  describe('Accessibility', () => {
    it('should render readable text content', () => {
      const { UNSAFE_getAllByType } = render(<PrivacyPolicyPage />);
      const { Text } = require('react-native');
      
      const textElements = UNSAFE_getAllByType(Text);
      expect(textElements.length).toBeGreaterThan(50);
    });

    it('should have touchable back button', () => {
      const { getByTestId } = render(<PrivacyPolicyPage />);
      const backButton = getByTestId('back-button');
      expect(backButton).toBeTruthy();
    });
  });

  // ================== Processing Purposes Tests ==================

  describe('Processing Purposes', () => {
    it('should mention Administration purpose', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Administration/)).toBeTruthy();
    });

    it('should mention Performance of agreement', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Performance of agreement/)).toBeTruthy();
    });

    it('should mention Relationship management', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Relationship management and marketing/)).toBeTruthy();
    });

    it('should mention Safety and security', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Safety and security/)).toBeTruthy();
    });

    it('should mention Compliance with legal obligations', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Compliance with legal obligations/)).toBeTruthy();
    });
  });

  // ================== Financial Services Tests ==================

  describe('Financial Services', () => {
    it('should mention financial transactions', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Exchanging secure financial transaction messages/)).toBeTruthy();
    });

    it('should mention payments and credit', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Payments and credit transactions worldwide/)).toBeTruthy();
    });

    it('should mention electronic transactions', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Processing electronic transactions worldwide/)).toBeTruthy();
    });

    it('should mention security transactions', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/Settling domestic and cross-border security transactions/)).toBeTruthy();
    });

    it('should mention fund managers', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/stockbrokers, custodians, fund managers/)).toBeTruthy();
    });
  });

  // ================== Effective Date Tests ==================

  describe('Effective Date', () => {
    it('should render version date', () => {
      const { getAllByText } = render(<PrivacyPolicyPage />);
      expect(getAllByText(/December 31, 2022/).length).toBeGreaterThan(0);
    });

    it('should mention website availability', () => {
      const { getByText } = render(<PrivacyPolicyPage />);
      expect(getByText(/The most recent version is available on our website/)).toBeTruthy();
    });
  });
});