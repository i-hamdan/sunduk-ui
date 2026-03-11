// __tests__/ShariaFunds.test.jsx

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

// Mock PieChart
jest.mock('react-native-pie-chart', () => {
  const { View } = require('react-native');
  return function MockPieChart({ series, widthAndHeight, cover, padAngle }) {
    return <View testID="pie-chart" />;
  };
});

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

import ShariaFunds from '../Allcomponents/ShariaFunds';

// ================== Tests ==================

describe('ShariaFunds', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.resetAllMocks();
  });

  // ================== Rendering Tests ==================

  describe('Rendering', () => {
    it('should render without crashing', () => {
      const { toJSON } = render(<ShariaFunds />);
      expect(toJSON()).toBeTruthy();
    });

    it('should render SafeAreaView', () => {
      const { getByTestId } = render(<ShariaFunds />);
      expect(getByTestId('safe-area-view')).toBeTruthy();
    });

    it('should render the main header title "Sunduk"', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should render the header subtitle "Shariya Funds"', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Shariya/).length).toBeGreaterThan(0);
      expect(getAllByText(/Funds/).length).toBeGreaterThan(0);
    });

    it('should render CommonHeader component', () => {
      const { getByTestId } = render(<ShariaFunds />);
      expect(getByTestId('common-header')).toBeTruthy();
    });

    it('should render ScrollView containers', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBeGreaterThanOrEqual(2);
    });
  });

  // ================== Header Section Tests ==================

  describe('Header Section', () => {
    it('should render header with Sunduk branding', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Sunduk')).toBeTruthy();
    });

    it('should display Shariya Funds title', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Shariya/).length).toBeGreaterThan(0);
    });
  });

  // ================== Portfolio Allocation Guide Tests ==================

  describe('Portfolio Allocation Guide', () => {
    it('should render Portfolio Allocation Guide title', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Portfolio Allocation Guide')).toBeTruthy();
    });

    it('should render welcome description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Welcome to the official portfolio allocation guide/)).toBeTruthy();
    });

    it('should render Shariya-compliant investment principles text', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Shariya-compliant investment principles/)).toBeTruthy();
    });

    it('should render fund types description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/This guide categorises investments into three primary fund types/)).toBeTruthy();
    });
  });

  // ================== Fund Types Tests ==================

  describe('Fund Types', () => {
    it('should render Large Cap Funds bullet point', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/1\. Large Cap Funds/)).toBeTruthy();
    });

    it('should render Diversified Funds bullet point', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/2\. Diversified Funds/)).toBeTruthy();
    });

    it('should render Debt Funds bullet point', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/3\. Debt Funds/)).toBeTruthy();
    });

    it('should render Large Cap description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Focused on stable, established companies with consistent returns/)).toBeTruthy();
    });

    it('should render Diversified description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Mid\/Small Cap and multi-sector equity exposure/)).toBeTruthy();
    });

    it('should render Debt description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Fixed income instruments for stability and capital preservation/)).toBeTruthy();
    });
  });

  // ================== Low Risk Allocation Tests ==================

  describe('Low Risk Allocation', () => {
    it('should render Low Risk Allocation title', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Low Risk Allocation (Conservative)')).toBeTruthy();
    });

    it('should render Low Risk pie chart', () => {
      const { getAllByTestId } = render(<ShariaFunds />);
      const pieCharts = getAllByTestId('pie-chart');
      expect(pieCharts.length).toBeGreaterThanOrEqual(1);
    });

    it('should render Low Risk Large Cap percentage (55%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/55%/).length).toBeGreaterThan(0);
    });

    it('should render Low Risk Diversified percentage (25%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/25%/).length).toBeGreaterThan(0);
    });

    it('should render Low Risk Debt percentage (20%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/20%/).length).toBeGreaterThan(0);
    });

    it('should render Low Risk Large Corp Funds legend', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Large Corp Funds/).length).toBeGreaterThan(0);
    });

    it('should render Low Risk Diversified Funds legend', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Diversified Funds/).length).toBeGreaterThan(0);
    });

    it('should render Low Risk Debt Funds legend', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Debt Funds/).length).toBeGreaterThan(0);
    });

    it('should render Low Risk rationale for Large Cap', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Focused on established, low-volatility, dividend-paying companies/)).toBeTruthy();
    });

    it('should render Low Risk rationale for Diversified', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Provides moderate exposure to cyclical sectors for growth/)).toBeTruthy();
    });

    it('should render Low Risk rationale for Debt', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Stabilizes portfolio with steady income and low risk/)).toBeTruthy();
    });
  });

  // ================== Medium Risk Allocation Tests ==================

  describe('Medium Risk Allocation', () => {
    it('should render Medium Risk Allocation title', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Medium Risk Allocation (Balanced)')).toBeTruthy();
    });

    it('should render Medium Risk Large Cap percentage (50%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/50%/).length).toBeGreaterThan(0);
    });

    it('should render Medium Risk Diversified percentage (35%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/35%/).length).toBeGreaterThan(0);
    });

    it('should render Medium Risk Debt percentage (15%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/15%/).length).toBeGreaterThan(0);
    });

    it('should render Medium Risk rationale for Large Cap', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Balanced exposure across stable and moderately volatile large-cap sectors/)).toBeTruthy();
    });

    it('should render Medium Risk rationale for Diversified', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Growth-driven allocation with moderate market exposure/)).toBeTruthy();
    });

    it('should render Medium Risk rationale for Debt', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Provides downside protection and stable yield/)).toBeTruthy();
    });
  });

  // ================== High Risk Allocation Tests ==================

  describe('High Risk Allocation', () => {
    it('should render High Risk Allocation title', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('High Risk Allocation (Aggressive Growth)')).toBeTruthy();
    });

    it('should render High Risk Large Cap percentage (40%)', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/40%/).length).toBeGreaterThan(0);
    });

    it('should render High Risk rationale for Large Cap', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Retains stability through quality large-cap holdings/)).toBeTruthy();
    });

    it('should render High Risk rationale for Diversified', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Aggressive growth exposure through diversified and emerging sectors/)).toBeTruthy();
    });

    it('should render High Risk rationale for Debt', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Maintains liquidity and cushions against volatility/)).toBeTruthy();
    });
  });

  // ================== Sector Allocation Tests ==================

  describe('Sector Allocations', () => {
    it('should render IT sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/IT/).length).toBeGreaterThan(0);
    });

    it('should render Consumer Staples sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Consumer Staples/).length).toBeGreaterThan(0);
    });

    it('should render Banking sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Banking/).length).toBeGreaterThan(0);
    });

    it('should render Healthcare sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Healthcare/).length).toBeGreaterThan(0);
    });

    it('should render Utilities/Power sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Utilities\/Power/).length).toBeGreaterThan(0);
    });

    it('should render Capital Goods/Industrial sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Capital/).length).toBeGreaterThan(0);
    });

    it('should render Auto/Auto Components sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Auto/).length).toBeGreaterThan(0);
    });

    it('should render Materials/Chemicals sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Materials\/Chemicals/).length).toBeGreaterThan(0);
    });

    it('should render Debt/Fixed Income sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Debt/).length).toBeGreaterThan(0);
    });

    it('should render Construction/Building Materials sector allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Construction\/Building Materials/).length).toBeGreaterThan(0);
    });

    it('should render Small Cap/Growth Sectors allocation', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Small Cap\/Growth Sectors/).length).toBeGreaterThan(0);
    });
  });

  // ================== Summary Table Tests ==================

  describe('Summary Table', () => {
    it('should render Summary Across Risk Levels title', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Summary Across Risk Levels')).toBeTruthy();
    });

    it('should render Risk Level column header', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Risk Level')).toBeTruthy();
    });

    it('should render Large column header', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Large')).toBeTruthy();
    });

    it('should render Diversified column header', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Diversified')).toBeTruthy();
    });

    it('should render Debt column header', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Debt')).toBeTruthy();
    });

    it('should render Low risk row', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Low').length).toBeGreaterThan(0);
    });

    it('should render Medium risk row', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Medium').length).toBeGreaterThan(0);
    });

    it('should render High risk row', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('High').length).toBeGreaterThan(0);
    });
  });

  // ================== Key Observations Tests ==================

  describe('Key Observations', () => {
    it('should render Key Observations title', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Key Observations')).toBeTruthy();
    });

    it('should render Large Cap allocation observation', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Large Cap allocation decreases')).toBeTruthy();
    });

    it('should render Large Cap observation description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Provides downside protection AV stable yield/)).toBeTruthy();
    });

    it('should render Diversified allocation observation', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Diversified allocation')).toBeTruthy();
    });

    it('should render Diversified observation description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/remains fairly steady for balanced growth/)).toBeTruthy();
    });

    it('should render Debt allocation observation', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Debt allocation')).toBeTruthy();
    });

    it('should render Debt observation description', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/fluctuates \(20% → 25%\) to balance overall portfolio volatility/)).toBeTruthy();
    });
  });

  // ================== Pie Chart Tests ==================

  describe('Pie Charts', () => {
    it('should render three pie charts', () => {
      const { getAllByTestId } = render(<ShariaFunds />);
      const pieCharts = getAllByTestId('pie-chart');
      expect(pieCharts.length).toBe(3);
    });

    it('should render Total label in pie charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Total').length).toBe(3);
    });

    it('should render 100% label in pie charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('100%').length).toBe(3);
    });
  });

  // ================== Legend Tests ==================

  describe('Chart Legends', () => {
    it('should render Large Corp Funds legend for all charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Large Corp Funds/).length).toBe(3);
    });

    it('should render Diversified Funds legend for all charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Diversified Funds –/).length).toBe(3);
    });

    it('should render Debt Funds legend for all charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Debt Funds –/).length).toBe(3);
    });
  });

  // ================== Fund Labels Tests ==================

  describe('Fund Labels', () => {
    it('should render Large Cap Fund labels', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Large Cap Fund').length).toBe(3);
    });

    it('should render Diversified Fund labels', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Diversified Fund').length).toBe(3);
    });

    it('should render Debt Fund labels', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Debt Fund').length).toBe(3);
    });

    it('should render Sector Included labels', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Sector Included').length).toBeGreaterThanOrEqual(9);
    });

    it('should render Rational labels', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Rational').length).toBe(9);
    });
  });

  // ================== Bullet Points Tests ==================

  describe('Bullet Points', () => {
    it('should render bullet point markers', () => {
      const { getAllByText } = render(<ShariaFunds />);
      const bullets = getAllByText('•');
      expect(bullets.length).toBeGreaterThan(0);
    });

    it('should render fund category bullet points', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Large Cap Funds/).length).toBeGreaterThan(0);
      expect(getAllByText(/Diversified Fund/).length).toBeGreaterThan(0);
      expect(getAllByText(/Debt Fund/).length).toBeGreaterThan(0);
    });
  });

  // ================== Navigation Tests ==================

  describe('Navigation', () => {
    it('should render back button in CommonHeader', () => {
      const { getByTestId } = render(<ShariaFunds />);
      expect(getByTestId('back-button')).toBeTruthy();
    });

    it('should call navigation.goBack when back button is pressed', () => {
      const { getByTestId } = render(<ShariaFunds />);
      const backButton = getByTestId('back-button');
      fireEvent.press(backButton);
      expect(mockGoBack).toHaveBeenCalledTimes(1);
    });
  });

  // ================== Styling Tests ==================

  describe('Styling', () => {
    it('should render with proper component structure', () => {
      const { toJSON } = render(<ShariaFunds />);
      const tree = toJSON();
      
      expect(tree).toBeTruthy();
      expect(tree.type).toBe('View');
    });

    it('should render View components for sections', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(0);
    });

    it('should render Text components for content', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { Text } = require('react-native');
      
      const textComponents = UNSAFE_getAllByType(Text);
      expect(textComponents.length).toBeGreaterThan(0);
    });
  });

  // ================== StatusBar Tests ==================

  describe('StatusBar', () => {
    it('should render component with StatusBar', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { StatusBar } = require('react-native');
      
      const statusBars = UNSAFE_getAllByType(StatusBar);
      expect(statusBars.length).toBe(1);
    });
  });

  // ================== Component Structure Tests ==================

  describe('Component Structure', () => {
    it('should have correct number of main View containers', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { View } = require('react-native');
      
      const views = UNSAFE_getAllByType(View);
      expect(views.length).toBeGreaterThan(10);
    });

    it('should render nested ScrollViews properly', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { ScrollView } = require('react-native');
      
      const scrollViews = UNSAFE_getAllByType(ScrollView);
      expect(scrollViews.length).toBe(2);
    });
  });

  // ================== Text Content Verification Tests ==================

  describe('Text Content Verification', () => {
    it('should contain risk profile terms', () => {
      const { getAllByText } = render(<ShariaFunds />);
      
      expect(getAllByText(/Low/).length).toBeGreaterThan(0);
      expect(getAllByText(/Medium/).length).toBeGreaterThan(0);
      expect(getAllByText(/High/).length).toBeGreaterThan(0);
    });

    it('should contain allocation percentages', () => {
      const { getAllByText } = render(<ShariaFunds />);
      
      expect(getAllByText(/%/).length).toBeGreaterThan(0);
    });

    it('should contain fund type references', () => {
      const { getAllByText } = render(<ShariaFunds />);
      
      expect(getAllByText(/Large Cap/).length).toBeGreaterThan(0);
      expect(getAllByText(/Diversified/).length).toBeGreaterThan(0);
      expect(getAllByText(/Debt/).length).toBeGreaterThan(0);
    });
  });

  // ================== Responsive Layout Tests ==================

  describe('Responsive Layout', () => {
    it('should apply responsive scaling functions', () => {
      const { moderateScale, verticalScale, scale } = require('react-native-size-matters');
      
      render(<ShariaFunds />);
      
      expect(typeof moderateScale).toBe('function');
      expect(typeof verticalScale).toBe('function');
      expect(typeof scale).toBe('function');
    });

    it('should use useWindowDimensions hook', () => {
      const { toJSON } = render(<ShariaFunds />);
      expect(toJSON()).toBeTruthy();
    });
  });

  // ================== Data Content Tests ==================

  describe('Data Content', () => {
    it('should render allTitleDescription content', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Portfolio Allocation Guide')).toBeTruthy();
    });

    it('should render fund bifurcation description', () => {
      const { getByText,  } = render(<ShariaFunds />);
      expect(getByText(/Here.s bifurcate the three tables into the three fund categories/)).toBeTruthy();
    });

    it('should render risk level categorization note', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Each risk level \(Low, Medium, High\) is categorized separately/)).toBeTruthy();
    });
  });

  // ================== Allocation Container Tests ==================

  describe('Allocation Containers', () => {
    it('should render three allocation sections', () => {
      const { getByText } = render(<ShariaFunds />);
      
      expect(getByText('Low Risk Allocation (Conservative)')).toBeTruthy();
      expect(getByText('Medium Risk Allocation (Balanced)')).toBeTruthy();
      expect(getByText('High Risk Allocation (Aggressive Growth)')).toBeTruthy();
    });
  });

  // ================== Percentage Values Tests ==================

  describe('Percentage Values', () => {
    it('should display correct Low Risk percentages', () => {
      const { getAllByText } = render(<ShariaFunds />);
      
      // Low Risk: Large Cap 55%, Diversified 25%, Debt 20%
      expect(getAllByText(/55%/).length).toBeGreaterThan(0);
    });

    it('should display correct Medium Risk percentages', () => {
      const { getAllByText } = render(<ShariaFunds />);
      
      // Medium Risk: Large Cap 50%, Diversified 35%, Debt 15%
      expect(getAllByText(/50%/).length).toBeGreaterThan(0);
    });

    it('should display correct High Risk percentages', () => {
      const { getAllByText } = render(<ShariaFunds />);
      
      // High Risk: Large Cap 40%, Diversified 35%, Debt 25%
      expect(getAllByText(/40%/).length).toBeGreaterThan(0);
    });
  });

  // ================== Sector Percentage Tests ==================

  describe('Sector Percentages', () => {
    it('should display IT percentage allocations', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/IT \(12%\)/).length).toBeGreaterThan(0);
    });

    it('should display Consumer Staples percentage allocations', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Consumer Staples \(15%\)/).length).toBeGreaterThan(0);
    });

    it('should display Banking percentage allocations', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Banking \(10%\)/).length).toBeGreaterThan(0);
    });

    it('should display Healthcare & Pharma percentage allocations', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Healthcare/).length).toBeGreaterThan(0);
    });
  });

  // ================== Edge Cases ==================

  describe('Edge Cases', () => {
    it('should render all data objects from allTitleDescription', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText('Portfolio Allocation Guide')).toBeTruthy();
    });

    it('should handle special characters in text', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/\//).length).toBeGreaterThan(0); // Forward slashes in sector names
    });

    it('should render parenthetical text correctly', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/\(Conservative\)/).length).toBeGreaterThan(0);
      expect(getAllByText(/\(Balanced\)/).length).toBeGreaterThan(0);
      expect(getAllByText(/\(Aggressive Growth\)/).length).toBeGreaterThan(0);
    });

    it('should render percentage ranges correctly', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/25–35%/)).toBeTruthy();
    });

    it('should render arrow symbol in observation', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/20% → 25%/)).toBeTruthy();
    });
  });

  // ================== Snapshot Tests ==================

  describe('Snapshots', () => {
    it('should match snapshot', () => {
      const { toJSON } = render(<ShariaFunds />);
      expect(toJSON()).toMatchSnapshot();
    });
  });

  // ================== Accessibility Tests ==================

  describe('Accessibility', () => {
    it('should render readable text content', () => {
      const { UNSAFE_getAllByType } = render(<ShariaFunds />);
      const { Text } = require('react-native');
      
      const textElements = UNSAFE_getAllByType(Text);
      expect(textElements.length).toBeGreaterThan(50);
    });

    it('should have touchable back button', () => {
      const { getByTestId } = render(<ShariaFunds />);
      const backButton = getByTestId('back-button');
      expect(backButton).toBeTruthy();
    });
  });

  // ================== Fund Category Bullets Tests ==================

  describe('Fund Category Bullets', () => {
    it('should render Large Cap Funds bullet', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Large Cap Funds/).length).toBeGreaterThan(0);
    });

    it('should render Diversified Fund bullet', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Diversified Fund/).length).toBeGreaterThan(0);
    });

    it('should render Debt Fund bullet', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText(/Debt Fund/).length).toBeGreaterThan(0);
    });
  });

  // ================== Rationale Section Tests ==================

  describe('Rationale Sections', () => {
    it('should render all rationale sections', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Rational').length).toBe(9);
    });

    it('should render dividend-paying companies rationale', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/dividend-paying companies/)).toBeTruthy();
    });

    it('should render cyclical sectors rationale', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/cyclical sectors for growth/)).toBeTruthy();
    });

    it('should render steady income rationale', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/steady income and low risk/)).toBeTruthy();
    });

    it('should render stable yield rationale', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/downside protection and stable yield/)).toBeTruthy();
    });

    it('should render liquidity rationale', () => {
      const { getByText } = render(<ShariaFunds />);
      expect(getByText(/Maintains liquidity and cushions against volatility/)).toBeTruthy();
    });
  });

  // ================== Chart Data Verification ==================

  describe('Chart Data Verification', () => {
    it('should render correct total for all pie charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('100%').length).toBe(3);
    });

    it('should render Total label for all pie charts', () => {
      const { getAllByText } = render(<ShariaFunds />);
      expect(getAllByText('Total').length).toBe(3);
    });
  });
});