import React, { useEffect, useState } from 'react';
import { View, Text, Keyboard,StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import Home from './Allcomponents/Home';
import { HugeiconsIcon } from '@hugeicons/react-native';
import Addpot from './Allcomponents/Addpot';
import PotsDetails from './Allcomponents/PotsDetails';
import Pot from './Allcomponents/Pot';
import InternalWallet from './Allcomponents/InternalWallet';

// Import free icons
import {
  HomeIcon,
  Analytics01Icon,
  ArrowReloadHorizontalIcon,
  MoreHorizontalIcon,
  MoneyBag01Icon
} from '@hugeicons/core-free-icons';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();
const PotsStackNav = createNativeStackNavigator();

function App() {

const keyboardVisibleRef = React.useRef(false);

useEffect(() => {
  const showSub = Keyboard.addListener('keyboardDidShow', () => {
    keyboardVisibleRef.current = true;
  });
  const hideSub = Keyboard.addListener('keyboardDidHide', () => {
    keyboardVisibleRef.current = false;
  });

  return () => {
    showSub.remove();
    hideSub.remove();
  };
}, []);
  

function PotsStack() {
  return (
    <>
       <StatusBar
        barStyle="dark-content"   // options: "light-content", "dark-content"
        backgroundColor="#fff" // background color of status bar (Android only)
      />
    <PotsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <PotsStackNav.Screen name="PotsMain" component={Pot} />
      <PotsStackNav.Screen name="PotsDetails" component={PotsDetails} />
      <PotsStackNav.Screen name="Addpot" component={Addpot} />
      <PotsStackNav.Screen name="InternalWallet" component={InternalWallet} />
    </PotsStackNav.Navigator>
    </>
  );
}


  return (

    
    <SafeAreaProvider>
      <NavigationContainer>
        <Tab.Navigator
  initialRouteName="Pots"
  screenOptions={({ route }) => ({
    headerShown: false,
    tabBarStyle: {
      backgroundColor: '#fff',
      borderTopWidth: 0,
      elevation: 5,
      height: 60,
      // borderTopWidth: 3,       
      // borderTopColor: '#C7A348', // golden color
    },
    tabBarIcon: ({ focused }) => {

      let IconComponent;

      if (route.name === 'Home') {
        IconComponent = HomeIcon;
      } else if (route.name === 'Pots') {
        IconComponent = MoneyBag01Icon;
      } else if (route.name === 'Analytics') {
        IconComponent = Analytics01Icon;
      } else if (route.name === 'Payment') {
        IconComponent = ArrowReloadHorizontalIcon;
      } else if (route.name === 'More') {
        IconComponent = MoreHorizontalIcon;
      }

      if (!IconComponent) return null;

      return (
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center',height:60 }}>
          {/* Golden line exactly at the very top of the tabBar item */}
          {focused && !keyboardVisibleRef.current && (
            <View
              style={{
                // position: 'absolute',
                top: 0,          // stick to very top of tab bar
                width: 40,       // indicator width (adjust as needed)
                height: 3,       // thickness
                backgroundColor: '#C7A348',
                borderRadius: 2,
              }}
            />
          )}

          {/* Icon */}
          <HugeiconsIcon
            icon={IconComponent}
            size={24}
            color={focused ? '#C7A348' : 'gray'}
            strokeWidth={1.5}
          />

          {/* Label */}
          <Text
            style={{
              fontSize: 12,
              fontWeight: '600',
              color: focused ? '#C7A348' : 'gray',
              marginTop: 3,
              textAlign: 'center',
              includeFontPadding: false,
              width: '100%',
            }}
            numberOfLines={1} // prevents breaking
            ellipsizeMode="clip" // ensures full word shows, no "..."
          >
            {route.name}
          </Text>
        </View>
      );
    },
     tabBarLabel: () => null,          // disable default label (use custom one above)
    tabBarHideOnKeyboard: true,
  })}
>
  <Tab.Screen name="Home" component={Home} />
  <Tab.Screen name="Analytics" component={Home} />
  <Tab.Screen name="Pots" component={PotsStack} />
  <Tab.Screen name="Payment" component={Home} />
  <Tab.Screen name="More" component={Home} />
</Tab.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}

export default App;
