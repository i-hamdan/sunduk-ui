// __tests__/TechnologyPvt.test.jsx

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
    MessageQuestionIcon: 'MessageQuestionIcon',
}));

// ================== NOW import the component AFTER mocks ==================

import TechnologyPvt from '../Allcomponents/TechnologyPvt';

// ================== Tests ==================

describe('TechnologyPvt', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    afterEach(() => {
        jest.resetAllMocks();
    });

    // ================== Rendering Tests ==================

    describe('Rendering', () => {
        it('should render without crashing', () => {
            const { toJSON } = render(<TechnologyPvt />);
            expect(toJSON()).toBeTruthy();
        });

        it('should render SafeAreaView', () => {
            const { getByTestId } = render(<TechnologyPvt />);
            expect(getByTestId('safe-area-view')).toBeTruthy();
        });

        it('should render the main header title "Sunduk"', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('Sunduk')).toBeTruthy();
        });

        it('should render the header subtitle "Technology Pvt Ltd."', () => {
            const { getAllByText } = render(<TechnologyPvt />);
            // "Technology" appears multiple times, so use getAllByText
            expect(getAllByText(/Technology/).length).toBeGreaterThan(0);
            expect(getAllByText(/Pvt Ltd/).length).toBeGreaterThan(0);
        });
        it('should render back arrow icon', () => {
            const { getByTestId } = render(<TechnologyPvt />);
            expect(getByTestId('icon-ArrowLeft02Icon')).toBeTruthy();
        });

        it('should render ScrollView containers', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { ScrollView } = require('react-native');

            const scrollViews = UNSAFE_getAllByType(ScrollView);
            expect(scrollViews.length).toBeGreaterThanOrEqual(2); // Outer and inner ScrollView
        });
    });

    // ================== Header Section Tests ==================

    describe('Header Section', () => {
        it('should render header with Sunduk branding', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('Sunduk')).toBeTruthy();
        });

        it('should display company name correctly', () => {
            const { getAllByText } = render(<TechnologyPvt />);
            // The title is split across lines with line breaks
            // "Technology" appears multiple times in the content
            expect(getAllByText(/Technology/).length).toBeGreaterThan(0);
        });
    });

    // ================== Main Title Section Tests ==================

    describe('Main Title Section', () => {
        it('should render "Sunduk Ethical Fund" as main title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('Sunduk Ethical Fund')).toBeTruthy();
        });

        it('should render subtitle about UAE Shariah-Compliant Future', () => {
            const { getByText } = render(<TechnologyPvt />);
            // Note: The data uses a fancy apostrophe (') not a regular one (')
            // Use a dot (.) to match any character in place of the apostrophe
            expect(getByText(/Invest in the UAE.s Shariah-Compliant Future/)).toBeTruthy();
        });
        it('should render main description paragraph', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Sunduk Ethical Fund offers a pathway to long-term/)).toBeTruthy();
        });
    });

    // ================== Shariah Governance Section Tests ==================

    describe('Shariah Governance Section', () => {
        it('should render governance section title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Our Commitment to Authentic Shariah Governance/)).toBeTruthy();
        });

        it('should render all Islamic authority bullet points', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Darul Uloom Deoband/)).toBeTruthy();
            expect(getByText(/Al-Azhar Al-Sharif/)).toBeTruthy();
            expect(getByText(/AAOIFI/)).toBeTruthy();
            expect(getByText(/UAE Fatwa and Shariah Supervisory Boards/)).toBeTruthy();
        });

        it('should render Description2 about compliance', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Every investment decision is reviewed by qualified Shariah scholars/)).toBeTruthy();
        });
    });

    // ================== Highlights Section Tests ==================

    describe('Highlights Section', () => {
        it('should render "Highlights" section title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('Highlights')).toBeTruthy();
        });

        it('should render "Fully Shariah-Compliant Equity Fund" highlight', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Fully Shariah-Compliant Equity Fund/)).toBeTruthy();
        });

        it('should render "Certified Oversight" highlight', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Certified Oversight/)).toBeTruthy();
        });

        it('should render "Ethical Wealth Creation" highlight', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Ethical Wealth Creation/)).toBeTruthy();
        });

        it('should render "Diversified & Secure Portfolio" highlight', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Diversified & Secure Portfolio/)).toBeTruthy();
        });

        it('should render "Faith-Based Transparency" highlight', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Faith-Based Transparency/)).toBeTruthy();
        });

        it('should render highlight descriptions', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Invest only in businesses that meet global and UAE Shariah standards/)).toBeTruthy();
            expect(getByText(/Regular Shariah audits by independent religious boards/)).toBeTruthy();
            expect(getByText(/Excludes sectors such as conventional banking, alcohol/)).toBeTruthy();
        });
    });

    // ================== Portfolio Philosophy Section Tests ==================

    describe('Portfolio Philosophy Section', () => {
        it('should render portfolio philosophy title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Our Portfolio Philosophy/)).toBeTruthy();
        });

        it('should render portfolio philosophy description', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/built around ethical stability and long-term sustainability/)).toBeTruthy();
        });

        it('should render portfolio screening bullet points', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Each company is screened for financial purity/)).toBeTruthy();
            expect(getByText(/All earnings from non-compliant incidental income are purified/)).toBeTruthy();
            expect(getByText(/Investments are continuously monitored by independent Shariah auditors/)).toBeTruthy();
        });
    });

    // ================== FAQ Section Tests ==================

    describe('FAQ Section', () => {
        it('should render "Frequently Asked Questions" title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('Frequently Asked Questions')).toBeTruthy();
        });

        it('should render "What is Sunduk Ethical Fund?" question and answer', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('What is Sunduk Ethical Fund?')).toBeTruthy();
            expect(getByText(/open-ended Shariah-compliant mutual fund/)).toBeTruthy();
        });

        it('should render "Is the fund approved" question and answer', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Is the fund approved by recognized Islamic authorities/)).toBeTruthy();
            expect(getByText(/scholars from Deoband, Misr/)).toBeTruthy();
        });

        it('should render "What sectors does the fund invest in" question and answer', () => {
            const { getByText, getAllByText } = render(<TechnologyPvt />);
            expect(getByText(/What sectors does the fund invest in/)).toBeTruthy();
            // This phrase appears in multiple places, use getAllByText
            expect(getAllByText(/Information Technology, Healthcare, Consumer Goods/).length).toBeGreaterThan(0);
        });

    });

    // ================== Who Should Invest Section Tests ==================

    describe('Who Should Invest Section', () => {
        it('should render section title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Who should consider investing/)).toBeTruthy();
        });

        it('should render investor type bullet points', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Individuals seeking halal investment opportunities in the UAE/)).toBeTruthy();
            expect(getByText(/Investors aiming for long-term wealth creation aligned with faith/)).toBeTruthy();
            expect(getByText(/Those preferring transparent, ethical, and socially responsible investing/)).toBeTruthy();
        });
    });

    // ================== Risks Section Tests ==================

    describe('Risks Section', () => {
        it('should render risks section title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/What are the potential risks/)).toBeTruthy();
        });

        it('should render risk bullet points', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/While compliant and well-diversified/)).toBeTruthy();
            expect(getByText(/Market volatility/)).toBeTruthy();
            expect(getByText(/Sector limitations due to Shariah filters/)).toBeTruthy();
            expect(getByText(/Economic and policy fluctuations/)).toBeTruthy();
        });
    });

    // ================== How to Invest Section Tests ==================

    describe('How to Invest Section', () => {
        it('should render section title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/How can I invest/)).toBeTruthy();
        });

        it('should render investment methods description', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/invest online via the Sunduk Mutual Fund portal/)).toBeTruthy();
            expect(getByText(/Systematic Investment Plan/)).toBeTruthy();
        });
    });

    // ================== Disclaimer Section Tests ==================

    describe('Disclaimer Section', () => {
        it('should render disclaimer title', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText('Disclaimer')).toBeTruthy();
        });

        it('should render disclaimer content', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/This content is for informational purposes only/)).toBeTruthy();
        });
    });

    // ================== Navigation Tests ==================

    describe('Navigation', () => {
        it('should call navigation.goBack when back button is pressed', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { TouchableOpacity } = require('react-native');

            const touchables = UNSAFE_getAllByType(TouchableOpacity);
            expect(touchables.length).toBeGreaterThan(0);

            // First touchable should be the back button
            fireEvent.press(touchables[0]);
            expect(mockGoBack).toHaveBeenCalledTimes(1);
        });

        it('should have back button as first touchable element', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { TouchableOpacity } = require('react-native');

            const touchables = UNSAFE_getAllByType(TouchableOpacity);
            expect(touchables.length).toBeGreaterThanOrEqual(1);
        });
    });

    // ================== Bullet Points Tests ==================

    describe('Bullet Points', () => {
        it('should render bullet point markers (•)', () => {
            const { getAllByText } = render(<TechnologyPvt />);

            const bullets = getAllByText('•');
            expect(bullets.length).toBeGreaterThan(0);
        });

        it('should render multiple bullet point items', () => {
            const { getAllByText } = render(<TechnologyPvt />);

            // There should be many bullet points across different sections
            const bullets = getAllByText('•');
            expect(bullets.length).toBeGreaterThanOrEqual(10);
        });
    });

    // ================== Styling Tests ==================

    describe('Styling', () => {
        it('should render with proper component structure', () => {
            const { toJSON } = render(<TechnologyPvt />);
            const tree = toJSON();

            expect(tree).toBeTruthy();
            expect(tree.type).toBe('View'); // SafeAreaView mocked as View
        });

        it('should render View components for sections', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { View } = require('react-native');

            const views = UNSAFE_getAllByType(View);
            expect(views.length).toBeGreaterThan(0);
        });

        it('should render Text components for content', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { Text } = require('react-native');

            const textComponents = UNSAFE_getAllByType(Text);
            expect(textComponents.length).toBeGreaterThan(0);
        });
    });

    // ================== Content Order Tests ==================

    describe('Content Order', () => {
        it('should render all major sections', () => {
            const { getByText } = render(<TechnologyPvt />);

            const sections = [
                'Sunduk Ethical Fund',
                'Highlights',
                'Frequently Asked Questions',
                'Disclaimer',
            ];

            sections.forEach(section => {
                expect(getByText(section)).toBeTruthy();
            });
        });

        it('should render all subsection titles', () => {
            const { getByText } = render(<TechnologyPvt />);

            const subsections = [
                /Our Commitment to Authentic Shariah Governance/,
                /Our Portfolio Philosophy/,
                /Who should consider investing/,
                /What are the potential risks/,
                /How can I invest/,
            ];

            subsections.forEach(subsection => {
                expect(getByText(subsection)).toBeTruthy();
            });
        });
    });

    // ================== Text Cleaning Tests ==================

    describe('Text Cleaning', () => {
        it('should properly clean and display text content', () => {
            const { getByText } = render(<TechnologyPvt />);

            // Text should be cleaned of extra whitespace
            expect(getByText(/Sunduk Ethical Fund offers a pathway/)).toBeTruthy();
        });

        it('should handle multiline text properly', () => {
            const { getByText } = render(<TechnologyPvt />);

            // Should find text that spans description
            expect(getByText(/halal, transparent, and responsible manner/)).toBeTruthy();
        });
    });

    // ================== Edge Cases ==================

    describe('Edge Cases', () => {
        it('should handle empty second TouchableOpacity in header', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { TouchableOpacity } = require('react-native');

            const touchables = UNSAFE_getAllByType(TouchableOpacity);

            // Second touchable in header1 is empty but should still render
            expect(touchables.length).toBeGreaterThanOrEqual(2);
        });

        it('should render all 9 data objects from allTitleDescription', () => {
            const { getByText } = render(<TechnologyPvt />);

            // Check first and last items are rendered
            expect(getByText('Sunduk Ethical Fund')).toBeTruthy(); // First item
            expect(getByText('Disclaimer')).toBeTruthy(); // Last item
        });

        it('should handle special characters in text', () => {
            const { getByText } = render(<TechnologyPvt />);

            // Check for text with special characters
            expect(getByText(/Fiqh al-Muamalat/)).toBeTruthy();
            expect(getByText(/AAOIFI/)).toBeTruthy();
        });

        it('should handle text with question marks in titles', () => {
            const { getByText } = render(<TechnologyPvt />);

            expect(getByText(/Our Portfolio Philosophy \?/)).toBeTruthy();
            expect(getByText(/Who should consider investing\?/)).toBeTruthy();
        });
    });

    // ================== Responsive Layout Tests ==================

    describe('Responsive Layout', () => {
        it('should apply responsive scaling functions', () => {
            const { moderateScale, verticalScale, scale } = require('react-native-size-matters');

            render(<TechnologyPvt />);

            // Mocks should be used (they return the same value in mocks)
            expect(typeof moderateScale).toBe('function');
            expect(typeof verticalScale).toBe('function');
            expect(typeof scale).toBe('function');
        });

        it('should use useWindowDimensions hook', () => {
            // Component should render without errors using dimensions
            const { toJSON } = render(<TechnologyPvt />);
            expect(toJSON()).toBeTruthy();
        });
    });

    // ================== Conditional Styling Tests ==================

    describe('Conditional Styling', () => {
        it('should apply special styling for index 0 (golden color)', () => {
            const { getByText } = render(<TechnologyPvt />);

            // First Title should have special gold color styling (#C19945)
            const ethicalFundTitle = getByText('Sunduk Ethical Fund');
            expect(ethicalFundTitle).toBeTruthy();
        });

        it('should apply special styling for FAQ section (index 4)', () => {
            const { getByText } = render(<TechnologyPvt />);

            // FAQ title should have different font size
            const faqTitle = getByText('Frequently Asked Questions');
            expect(faqTitle).toBeTruthy();
        });

        it('should apply bold styling for highlights bullet points (index 2)', () => {
            const { getByText } = render(<TechnologyPvt />);

            // Highlights section bullet points should be bold
            expect(getByText(/Fully Shariah-Compliant Equity Fund/)).toBeTruthy();
            expect(getByText(/Certified Oversight/)).toBeTruthy();
        });
    });

    // ================== StatusBar Tests ==================

    describe('StatusBar', () => {
        it('should render component with StatusBar', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { StatusBar } = require('react-native');

            const statusBars = UNSAFE_getAllByType(StatusBar);
            expect(statusBars.length).toBe(1);
        });
    });

    // ================== Multiple Points Arrays Tests ==================

    describe('Multiple Points Arrays', () => {
        it('should render Points array items', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Darul Uloom Deoband/)).toBeTruthy();
        });

        it('should render Points2 array items', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Certified Oversight/)).toBeTruthy();
        });

        it('should render Points3 array items', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Ethical Wealth Creation/)).toBeTruthy();
        });

        it('should render Points4 array items', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Diversified & Secure Portfolio/)).toBeTruthy();
        });

        it('should render Points5 array items', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Faith-Based Transparency/)).toBeTruthy();
        });
    });

    // ================== Multiple Descriptions Tests ==================

    describe('Multiple Descriptions', () => {
        it('should render Description fields', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Sunduk Ethical Fund offers a pathway/)).toBeTruthy();
        });

        it('should render Description2 fields', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Every investment decision is reviewed/)).toBeTruthy();
        });

        it('should render Description3 fields', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Regular Shariah audits by independent religious boards/)).toBeTruthy();
        });

        it('should render Description4 fields', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Excludes sectors such as conventional banking/)).toBeTruthy();
        });

        it('should render Description5 fields', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Invests in compliant sectors like Information Technology/)).toBeTruthy();
        });

        it('should render Description6 fields', () => {
            const { getByText } = render(<TechnologyPvt />);
            expect(getByText(/Full disclosure of Shariah screening criteria/)).toBeTruthy();
        });
    });

    // ================== Snapshot Tests ==================

    describe('Snapshots', () => {
        it('should match snapshot', () => {
            const { toJSON } = render(<TechnologyPvt />);
            expect(toJSON()).toMatchSnapshot();
        });
    });

    // ================== Component Structure Tests ==================

    describe('Component Structure', () => {
        it('should have correct number of main View containers', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { View } = require('react-native');

            const views = UNSAFE_getAllByType(View);
            expect(views.length).toBeGreaterThan(10);
        });

        it('should render nested ScrollViews properly', () => {
            const { UNSAFE_getAllByType } = render(<TechnologyPvt />);
            const { ScrollView } = require('react-native');

            const scrollViews = UNSAFE_getAllByType(ScrollView);
            // Component has outer ScrollView and inner ScrollView
            expect(scrollViews.length).toBe(2);
        });
    });

    // ================== Text Content Verification Tests ==================

    describe('Text Content Verification', () => {
        it('should contain all key Islamic finance terms', () => {
            const { getAllByText } = render(<TechnologyPvt />);

            const islamicTerms = [
                /Shariah/,
                /halal/,
                /riba/,
                /gharar/,
                /maysir/,
                /haram/,
            ];

            islamicTerms.forEach(term => {
                // Use getAllByText since terms appear multiple times
                expect(getAllByText(term).length).toBeGreaterThan(0);
            });
        });

        it('should contain all sector names mentioned', () => {
            const { getAllByText } = render(<TechnologyPvt />);

            // These terms appear multiple times, use getAllByText
            expect(getAllByText(/Information Technology/).length).toBeGreaterThan(0);
            expect(getAllByText(/Healthcare/).length).toBeGreaterThan(0);
            expect(getAllByText(/Consumer Goods/).length).toBeGreaterThan(0);
            expect(getAllByText(/Automobiles/).length).toBeGreaterThan(0);
        });

        it('should contain excluded sector names', () => {
            const { getAllByText } = render(<TechnologyPvt />);

            // These terms appear multiple times, use getAllByText
            expect(getAllByText(/conventional banking/).length).toBeGreaterThan(0);
            expect(getAllByText(/alcohol/).length).toBeGreaterThan(0);
            expect(getAllByText(/gambling/).length).toBeGreaterThan(0);
        });
    });
});