import React, { useEffect, useState } from 'react';
import { View, Text, Keyboard,StatusBar,Dimensions } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Home from './Allcomponents/Home';
import { HugeiconsIcon } from '@hugeicons/react-native';
import Addpot from './Allcomponents/Addpot';
import PotsDetails from './Allcomponents/PotsDetails';
import Pot from './Allcomponents/Pot';
import HomeScreen from './Allcomponents/HomeScreen';
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Login from './Allcomponents/Login';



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
    <PotsStackNav.Navigator screenOptions={{ headerShown: false }}>
      <PotsStackNav.Screen name="PotsMain" component={Pot} />
      <PotsStackNav.Screen name="PotsDetails" component={PotsDetails} />
      <PotsStackNav.Screen name="Addpot" component={Addpot} />
    </PotsStackNav.Navigator>
    </>
  );
}



function MainTabs() {
const insets = useSafeAreaInsets();              // On devices with gesture navigation, bottom padding may cut into your labels. Use:
 
  
  return (
        <Tab.Navigator
  initialRouteName="Pots"
  screenOptions={({ route }) => ({
    headerShown: false,
    tabBarStyle: {
      borderTopWidth: 0,
      elevation: 5,
      height: 70, // extra padding for devices with bottom notch/gesture bar
      paddingBottom: insets.bottom, // adjust if text touches bottom  
      // backgroundColor:'blue',  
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

          <View style={{alignItems: 'center', justifyContent: 'flex-start'}}>

                  {/* Golden line exactly at the very top of the tabBar item */}
          {focused && !keyboardVisibleRef.current && (
            <View
              style={{
                position: 'absolute', 
                // top: -6,          // stick to very top of tab bar
                width: 40,       // indicator width (adjust as needed)
                height: 3,       // thickness
                backgroundColor: '#C7A348',
                borderRadius: 2,
              }}
            />
          )}

        <View style={{
           justifyContent: 'center', alignItems: 'center',marginTop:16 }}>
          {/* Icon */}
          <HugeiconsIcon
            icon={IconComponent}
            size={26}
            color={focused ? '#C7A348' : 'gray'}
            strokeWidth={focused?2.5:1.5}
          />  

          {/* Label */}
          <Text
            style={{
              fontSize: 14,
              fontWeight: focused?'900':'600',
              color: focused ? '#C7A348' : 'gray',
              textAlign: 'center',
              includeFontPadding: false,
              width: '100%',
              zIndex:10
            }}
            numberOfLines={1} // prevents breaking
            ellipsizeMode="clip" // ensures full word shows, no "..."
            allowFontScaling={false}     // React Native allows ignoring system font scaling if it breaks layouts:stops auto-enlarging on some devices
            >
            {route.name}
           </Text>
          </View>
          
        </View> 
      );
    },
     tabBarLabel: () => null,          // disable default label (use custom one above)
    tabBarHideOnKeyboard: true,
  })}
>
  <Tab.Screen name="Home" component={HomeScreen} />
  <Tab.Screen name="Analytics" component={Home} />
  <Tab.Screen name="Pots" component={PotsStack} />
  <Tab.Screen name="Payment" component={Home} />
  <Tab.Screen name="More" component={Home} />
</Tab.Navigator>
  );
}




  return (

    <GestureHandlerRootView style={{ flex: 1 }}> 
    <SafeAreaProvider>
      <NavigationContainer linking={linking} >
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={"MainTabs"}>
            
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






// SafeAreaView → should be used inside your screens (e.g., HomeScreen, Pot, Addpot) as their top-level container.
// import { SafeAreaView } from "react-native-safe-area-context";
