import React, { useEffect, useState } from 'react';
import { View, Text, Keyboard,StatusBar,Dimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Home from './Allcomponents/Home';
import { HugeiconsIcon } from '@hugeicons/react-native';
import Addpot from './Allcomponents/Addpot';
import PotsDetails from './Allcomponents/PotsDetails';
import Pot from './Allcomponents/Pot';
import HomeScreen from './Allcomponents/HomeScreen';
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Login from './Allcomponents/Login';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TransactionsHistory from './Allcomponents/TransactionsHistory';
import CurrencyConverter from './Allcomponents/CurrencyConvertor';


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

const { width } = Dimensions.get('window')  

function App() {

const linking = {
  prefixes: ['islamicbank://'],
  config: {
    screens: {
      Login: 'login-success',   // deep link pe login page open hoga
      MainTabs: {
        path: 'app',
        screens: {
          Home: 'home',
          Analytics: 'analytics',
          Pots: {
            path: 'pots',
            screens: {
              PotsMain: '',
              PotsDetails: 'details/:id',
              Addpot: 'add',
              InternalWallet: 'internal-wallet',
            },
          },
          Payment: 'payment',
          More: 'more',
        },
      },
      Pot: 'pot/:id',
      PaymentSuccess: 'payment-success',
      PaymentFailed: 'payment-failed'
    },
  },
};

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
    <PotsStackNav.Navigator screenOptions={{ headerShown: false }} >
      <PotsStackNav.Screen name="PotsMain" component={Pot} />
      <PotsStackNav.Screen name="PotsDetails" component={PotsDetails} />
      <PotsStackNav.Screen name="Addpot" component={Addpot} />
      <PotsStackNav.Screen name="TransactionsHistory" component={TransactionsHistory} />
    </PotsStackNav.Navigator>
    </>
  );
}




function MainTabs() {
  const insets = useSafeAreaInsets();  // Safe area padding (top/bottom/left/right)

  return (
    <Tab.Navigator
      initialRouteName="Pots"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          borderTopWidth: 0,
          elevation: 5,
          height: 60 + insets.bottom,  // ✅ dynamic height (safe area ke liye)
          paddingBottom: insets.bottom > 0 ? insets.bottom - 4 : 6, // ✅ avoid cut
          backgroundColor: '#fff', // (optional: white bg to match app)
        },
        tabBarIcon: ({ focused }) => {
          let IconComponent;
          if (route.name === 'Home') IconComponent = HomeIcon;
          else if (route.name === 'Pots') IconComponent = MoneyBag01Icon;
          else if (route.name === 'Analytics') IconComponent = Analytics01Icon;
          else if (route.name === 'Payment') IconComponent = ArrowReloadHorizontalIcon;
          else if (route.name === 'More') IconComponent = MoreHorizontalIcon;

          if (!IconComponent) return null;

          return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-start' }}>
              {/* Golden line indicator */}
              {focused && !keyboardVisibleRef.current && (
                <View
                  style={{
                    position: 'absolute',
                    top: -6,
                    width: 40,
                    height: 3,
                    backgroundColor: '#C7A348',
                    borderRadius: 2,
                  }}
                />
              )}

              <View style={{ justifyContent: 'center', marginTop: 16, alignItems: 'center' }}>
                <HugeiconsIcon
                  icon={IconComponent}
                  size={26}
                  color={focused ? '#C7A348' : 'gray'}
                  strokeWidth={focused ? 2.5 : 1.5}
                />
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: focused ? '900' : '600',
                    color: focused ? '#C7A348' : 'gray',
                    marginTop: 3,
                    textAlign: 'center',
                    includeFontPadding: false,
                    width:'100%'
                  }}
                  numberOfLines={1}
                  ellipsizeMode="clip"
                >
                  {route.name}
                </Text>
              </View>
            </View>
          );
        },
        tabBarLabel: () => null,
        tabBarHideOnKeyboard: true,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Analytics" component={Home} />
      <Tab.Screen name="Pots" component={PotsStack} />
      <Tab.Screen name="Payment" component={CurrencyConverter} />
      <Tab.Screen name="More" component={Home} />
    </Tab.Navigator>
  );
}





  return (

    <GestureHandlerRootView style={{ flex: 1 }}> 
    <SafeAreaProvider>
      <NavigationContainer linking={linking}>
          <Stack.Navigator screenOptions={{ headerShown: false }} >
            
            {/* Login screen sabse pehle show hogi */}
            <Stack.Screen name="Login" component={Login} />

            {/* Ye Tab.Navigator tumhara main app hoga */}
            <Stack.Screen name="MainTabs" component={MainTabs} />

          </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;
