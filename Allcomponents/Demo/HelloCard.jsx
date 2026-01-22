import React from 'react';
import { View, Text, TouchableOpacity,StyleSheet} from 'react-native';

export default function HelloCard({ name = 'User', onPress }) {
  return (
    <View>
      <Text style={{backgroundColor:"red"}} testID="title-text">Hello {name}</Text>

      <TouchableOpacity testID="press-btn" onPress={onPress}>
        <Text>Press Me</Text>
      </TouchableOpacity>
    </View>
  );
}