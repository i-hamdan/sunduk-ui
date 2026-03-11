import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HelloCard from '../Allcomponents/Demo/HelloCard';

describe('HelloCard', () => {
  test('renders default text', () => {
    const { getByTestId } = render(<HelloCard />);
    expect(getByTestId('title-text').props.children.join('')).toBe('Hello User');
  });

//   test('renders with given name', () => {
//     const { getByText } = render(<HelloCard name="Ali" />);
//     expect(getByText('Hello Ali')).toBeTruthy();
//   });

//   test('calls onPress when button pressed', () => {
//     const onPressMock = jest.fn();

//     const { getByTestId } = render(<HelloCard onPress={onPressMock} />);

//     fireEvent.press(getByTestId('press-btn'));

//     expect(onPressMock).toHaveBeenCalledTimes(1);
//   });
});