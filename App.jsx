import React, { useEffect, useState } from 'react';
import { View, Text, Keyboard,StatusBar,Dimensions,Image,StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import Home from './Allcomponents/More';
import { HugeiconsIcon } from '@hugeicons/react-native';
import Addpot from './Allcomponents/Potsection/Addpot';
import PotsDetails from './Allcomponents/Potsection/PotsDetails';
import Pot from './Allcomponents/Potsection/Pot';
import HomeScreen from './Allcomponents/Dashboardmodal/HomeScreen';
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Login from './Allcomponents/Logininterface/Login';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import TransactionsHistory from './Allcomponents/TransactionsHistory';
import CurrencyConverter from './Allcomponents/CurrencyConvertor';
import Paytomobile from "./Allcomponents/Paytomobile"
import ContactList from "./Allcomponents/ContactList"
import QRScannerScreen from './Allcomponents/QRscanner';
import UserDetailsScreen from "./Allcomponents/UserDetailsScreen";
import { navigationRef } from './Allcomponents/RootNavigation';   // for fetch data from contextapi file
import PhoneTransactionHistory from './Allcomponents/PhoneTransactioHistory';
import ChatTransactionScreen from './Allcomponents/ChatTransactionScreen';
import UserProfile from './Allcomponents/UserProfile/userProfile'
import PersonalInfo from './Allcomponents/UserProfile/PersonalInfo';
import TransactionDetailsScreenUser from './Allcomponents/TransactionDetail/TransactionDetailsScreenUser';


// import images
import currency from "./assets/NavigationBar/Currency.png";
import home from "./assets/NavigationBar/Home.png";
import more from "./assets/NavigationBar/More.png";
import payment from "./assets/NavigationBar/Payment.png";
import pots from "./assets/NavigationBar/Pots.png";
import SplashScreen from './Allcomponents/Logininterface/SplashScreen';
import PotTransactionHistory from './Allcomponents/PotTransactionHistory';
import TransactionDetailsScreen from './Allcomponents/TransactionDetail/TransactionDetailsScreen';
import FilterScreen from './Allcomponents/FilterScreen';
// import ReminderIconpage from './Allcomponents/Remindericonpage';
import Reminderpage from "./Allcomponents/Reminderpage";
import NewPayToMobile from './Allcomponents/NewPayToMobile'; 
// import CreateMPINScreen from './Allcomponents/MPINScreen';
import ManageReminderScreen from './Allcomponents/ManageReminderScreen';
import ChatTransactionHistory from './Allcomponents/ChatTransactionHistory';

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
          QRScannerScreen: 'QRscreen',
          TransactionHistory: 'TransactionHistory',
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
      <PotsStackNav.Screen name="TransactionDetailsScreen" component={TransactionDetailsScreen} />
      <PotsStackNav.Screen name="FilterScreen" component={FilterScreen} />
      <PotsStackNav.Screen name="PotTransactionHistory" component={PotTransactionHistory} />
    </PotsStackNav.Navigator>
    </>
  );
}

function HomescreenStack() {
  return (
    <>
       <StatusBar
        barStyle="dark-content"   // options: "light-content", "dark-content"
        backgroundColor="#fff" // background color of status bar (Android only)
      />
    <PotsStackNav.Navigator screenOptions={{ headerShown: false }} >
      <PotsStackNav.Screen name="Home" component={HomeScreen} />
      <PotsStackNav.Screen name="Addpot" component={Addpot} />
      <PotsStackNav.Screen name="TransactionsHistory" component={TransactionsHistory} />
      <PotsStackNav.Screen name="TransactionDetailsScreen" component={TransactionDetailsScreen} />
      <PotsStackNav.Screen name="FilterScreen" component={FilterScreen} />
      <PotsStackNav.Screen name="PotsDetails" component={PotsDetails} />
      <PotsStackNav.Screen name="PotTransactionHistory" component={PotTransactionHistory} />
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
          height: 70 + insets.bottom,  // ✅ dynamic height (safe area ke liye)
          paddingBottom: insets.bottom > 0 ? insets.bottom - 4 : 6, // ✅ avoid cut
          backgroundColor: '#fff', // (optional: white bg to match app)
        },
        tabBarIcon: ({ focused }) => {
          let Logo;
          if (route.name === 'Home') Logo = home;
          else if (route.name === 'Pots') Logo = pots;
          else if (route.name === 'Currency') Logo = currency;
          else if (route.name === 'Payment') Logo = payment;
          else if (route.name === 'More') Logo = more;

          if (!Logo) return null;

          return (
            <View style={{ flex: 1, alignItems: 'center', justifyContent: 'flex-start'}}>
              {/* Golden line indicator */}
              {focused && !keyboardVisibleRef.current && (
                <View
                  style={{
                    position: 'absolute',
                    top: -6,
                    width: 45,
                    height: 3,
                    backgroundColor: '#C7A348',
                    borderRadius: 2,
                  }}
                />
              )}

              <View style={{ justifyContent: 'center', marginTop: 20, alignItems: 'center' }}>
                {/* <HugeiconsIcon
                  icon={IconComponent}
                  size={26}
                  color={focused ? '#C7A348' : 'gray'}
                  strokeWidth={focused ? 2.5 : 1.5}
                /> */}
                  <View
                    style={[styles.option, { backgroundColor: focused ? 'rgba(193, 153, 69, 0.3)' : 'transparent',
                      borderWidth: focused ? 1 : 0,
                     }]}
                  >
                    <Image source={Logo} style={styles.Image} />
                  </View>

                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: focused ? '600' : '400',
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
      <Tab.Screen name="Home" component={HomescreenStack} />
      <Tab.Screen name="Currency" component={CurrencyConverter} />
      <Tab.Screen name="Pots" component={PotsStack} 
              listeners={({ navigation }) => ({
    tabPress: (e) => {
      // Prevent default behavior
      e.preventDefault();                  // stops the tab from restoring its last screen.

      // Reset the Pots stack to its initial route (PotsMain)
      navigation.reset({                   // clears the stack inside Pots and sets it back to the initial route (PotsMain).
        index: 0,
        routes: [{ name: 'PotsMain' }],
      });

      // Then navigate to Pots tab again
      navigation.navigate("Pots", {                         // Then we manually navigate back to Pots, so the tab is active with its initial screen.
        screen: "PotsMain",                                 // 👈 target the nested stack
      });         
    },
  })}/>
      <Tab.Screen name="Payment" component={Home} />
      <Tab.Screen name="More" component={Home} />
    </Tab.Navigator>
  );
}




  return (

    <GestureHandlerRootView style={{ flex: 1 }}> 
    <SafeAreaProvider>
      <NavigationContainer linking={linking} ref={navigationRef} >
          <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName='SplashScreen'>
                        
            <Stack.Screen name="SplashScreen" component={SplashScreen} />
            <Stack.Screen name='HomeScreen' component={HomeScreen}/>

            {/* <Stack.Screen name="TransactionsHistory" component={TransactionsHistory} /> */}

            <Stack.Screen 
             name="QRscreen" 
             component={QRScannerScreen} 
             options={{ 
               headerShown: false,
               presentation: 'fullScreenModal', // optional, cleaner feel
             }} 
           />

            {/* Login screen sabse pehle show hogi */}
            <Stack.Screen name="Login" component={Login} />
            
            {/* Ye Tab.Navigator tumhara main app hoga */}
            <Stack.Screen name="MainTabs" component={MainTabs} />
             <Stack.Screen name="UserDetails" component={UserDetailsScreen} />
<Stack.Screen 
  name="PotTransactionHistory" 
  component={PotTransactionHistory} 
/>
<Stack.Screen 
  name="Paytomobile" 
  component={Paytomobile} 
/>
<Stack.Screen 
  name="PhoneTransactionHistory" 
  component={PhoneTransactionHistory} 
/>
<Stack.Screen 
  name="TransactionDetailsScreen" 
  component={TransactionDetailsScreen} 
/>
<Stack.Screen 
  name="TransactionDetailsScreenUser" 
  component={TransactionDetailsScreenUser} 
/>

<Stack.Screen
  name="ChatTransactionScreen"
  component={ChatTransactionScreen}
  options={{ headerShown: false }}
/>

<Stack.Screen
  name="ChatTransactionHistory"
  component={ChatTransactionHistory}
/>

<Stack.Screen 
  name="ManageReminderScreen" 
  component={ManageReminderScreen} 
/>
<Stack.Screen 
  name="Reminderpage" 
  component={Reminderpage} 
 
/>
<Stack.Screen 
  name="NewPayment" 
  component={NewPayToMobile} 
/>
<Stack.Screen 
  name="UserProfile" 
  component={UserProfile} 
/>
<Stack.Screen 
  name="PersonalInfo" 
  component={PersonalInfo} 
/>
{/* <Stack.Screen 
  name="CreateMPINScreen" 
  component={CreateMPINScreen} 
/> */}

          </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

export default App;

const styles = StyleSheet.create({
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: moderateScale(10),
    borderColor: 'rgba(199, 163, 72, 0.5)',
    borderRadius: 50,
    maxWidth: scale(34),
    maxHeight: scale(34),
  },
  Image: { 
    width: scale(30),
    height: scale(30), 
    resizeMode: 'contain' 
  },
})
// app.jsx