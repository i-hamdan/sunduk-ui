import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import { Text } from 'react-native';
import CommonHeader from '../Allcomponents/Reuseble componenets/CommonHeader';

jest.mock('@hugeicons/react-native', () => ({ HugeiconsIcon: 'HugeiconsIcon' }));
jest.mock('@hugeicons/core-free-icons', () => ({
  ArrowLeft02Icon: 'ArrowLeft02Icon',
  MessageQuestionIcon: 'MessageQuestionIcon',
}));

jest.mock('react-native-size-matters', () => ({
  scale: (v) => v,
  verticalScale: (v) => v,
  moderateScale: (v) => v,
}));

jest.mock('react-native-responsive-fontsize', () => ({ RFValue: (v) => v }));

describe('CommonHeader', () => {
  test('renders title', () => {
    const { getByTestId } = render(<CommonHeader title="My Title" hideBack />);
    expect(getByTestId('common-header-title').props.children).toBe('My Title');
  });

  test('truncates title by words when titleMaxWords is provided', () => {
    const { getByTestId } = render(
      <CommonHeader title="This is a very long title" titleMaxWords={3} hideBack />
    );
    expect(getByTestId('common-header-title').props.children).toBe('This is a...');
  });

  test('renders subtitle when provided', () => {
    const { getByTestId } = render(
      <CommonHeader title="Title" subtitle="Sub" hideBack />
    );
    expect(getByTestId('common-header-subtitle').props.children).toBe('Sub');
  });

  test('shows back button and calls navigation.goBack on press', () => {
    const goBack = jest.fn();
    const { getByTestId } = render(
      <CommonHeader title="Title" navigation={{ goBack }} />
    );

    fireEvent.press(getByTestId('common-header-back'));
    expect(goBack).toHaveBeenCalledTimes(1);
  });

  test('calls onBackPress when provided instead of navigation.goBack', () => {
    const goBack = jest.fn();
    const onBackPress = jest.fn();

    const { getByTestId } = render(
      <CommonHeader title="Title" navigation={{ goBack }} onBackPress={onBackPress} />
    );

    fireEvent.press(getByTestId('common-header-back'));
    expect(onBackPress).toHaveBeenCalledTimes(1);
    expect(goBack).not.toHaveBeenCalled();
  });

  test('hideBack=true hides back button', () => {
    const { queryByTestId } = render(<CommonHeader title="Title" hideBack />);
    expect(queryByTestId('common-header-back')).toBeNull();
  });

  test('right icon press calls rightIconPress when no rightComponent and hideRight=false', () => {
    const rightIconPress = jest.fn();
    const { getByTestId } = render(
      <CommonHeader title="Title" hideBack rightIconPress={rightIconPress} />
    );

    fireEvent.press(getByTestId('common-header-right'));
    expect(rightIconPress).toHaveBeenCalledTimes(1);
  });

  test('hideRight=true hides right icon button', () => {
    const rightIconPress = jest.fn();
    const { queryByTestId } = render(
      <CommonHeader title="Title" hideBack hideRight rightIconPress={rightIconPress} />
    );

    expect(queryByTestId('common-header-right')).toBeNull();
    expect(rightIconPress).not.toHaveBeenCalled();
  });

  test('renders rightComponent instead of default right icon', () => {
    const rightIconPress = jest.fn();
    const { getByText, queryByTestId, getByTestId } = render(
      <CommonHeader
        title="Title"
        hideBack
        rightIconPress={rightIconPress}
        rightComponent={<Text>CUSTOM_RIGHT</Text>}
      />
    );

    expect(getByText('CUSTOM_RIGHT')).toBeTruthy();
    expect(getByTestId('common-header-right-component')).toBeTruthy();
    expect(queryByTestId('common-header-right')).toBeNull();
    expect(rightIconPress).not.toHaveBeenCalled();
  });
});