import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import FAQs from '../Allcomponents/FAQs/FAQs';

// ═══════════════════════════════════════════════════════════════
// MOCKS
// ═══════════════════════════════════════════════════════════════

jest.mock('react-native-responsive-fontsize', () => ({
  RFValue: (size) => size,
}));

jest.mock('react-native-size-matters', () => ({
  scale: (size) => size,
  verticalScale: (size) => size,
  moderateScale: (size) => size,
}));

jest.mock('../../assets/quote.png', () => 'quote-image');

const mockNavigation = { navigate: jest.fn() };

// ═══════════════════════════════════════════════════════════════
// CORE LOGIC TESTS
// ═══════════════════════════════════════════════════════════════

describe('FAQs - Core Logic', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('should render component without crashing', () => {
    const { toJSON } = render(<FAQs navigation={mockNavigation} />);
    expect(toJSON()).not.toBeNull();
  });

  test('should render all 4 FAQ items', () => {
    const { getByText } = render(<FAQs navigation={mockNavigation} />);

    expect(getByText('Get the latest condition update ?')).toBeTruthy();
    expect(getByText('Support someone in need — or donate directly')).toBeTruthy();
    expect(getByText('Have a question or need assistance')).toBeTruthy();
  });

  test('should render all 4 action buttons', () => {
    const { getByText } = render(<FAQs navigation={mockNavigation} />);

    expect(getByText('Request for Case Update')).toBeTruthy();
    expect(getByText('Refer to us')).toBeTruthy();
    expect(getByText('Report this cause')).toBeTruthy();
    expect(getByText('Contact us')).toBeTruthy();
  });

  test('should have exactly 4 items in FlatList', () => {
    const { UNSAFE_getByType } = render(<FAQs navigation={mockNavigation} />);

    const flatList = UNSAFE_getByType(require('react-native').FlatList);
    expect(flatList.props.data).toHaveLength(4);
  });

  test('should have pressable buttons', () => {
    const { getByText } = render(<FAQs navigation={mockNavigation} />);

    // Should not throw error when pressed
    fireEvent.press(getByText('Request for Case Update'));
    fireEvent.press(getByText('Contact us'));
  });


  test('should not crash with undefined navigation', () => {
    const { toJSON } = render(<FAQs navigation={undefined} />);
    expect(toJSON()).not.toBeNull();
  });

  test('should not render non-existent content', () => {
    const { queryByText } = render(<FAQs navigation={mockNavigation} />);

    expect(queryByText('View All')).toBeNull();
    expect(queryByText('FAQ')).toBeNull();
    expect(queryByText('Submit')).toBeNull();
  });

  test('should have unique IDs for all items', () => {
    const { UNSAFE_getByType } = render(<FAQs navigation={mockNavigation} />);

    const flatList = UNSAFE_getByType(require('react-native').FlatList);
    const ids = flatList.props.data.map(item => item.id);
    const uniqueIds = [...new Set(ids)];

    expect(ids.length).toBe(uniqueIds.length);
  });

});