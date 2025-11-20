import React, { useContext, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  StatusBar,
  Dimensions,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import CookieManager from '@react-native-cookies/cookies';
import sunduklogo from "../../assets/sunduqlogo.png";
import { AppContext } from '../ContextApi';

const { width, height } = Dimensions.get('window');

// ❗ CHANGE THIS TO YOUR ENV URL

const SplashScreen = ({ navigation }) => {
  const { BACKEND_URL } = useContext(AppContext);

  useEffect(() => {
    const timer = setTimeout(() => {
      // checkSession();
      navigation.replace("Login");
    }, 1500); // 1.5s splash — you can keep 2500 if you want

    return () => clearTimeout(timer);
  }, []);

  // ---------------------------
  // MAIN SESSION CHECK FUNCTION
  // ---------------------------
  // const checkSession = async () => {
    // try {
    //   const userDataRaw = await AsyncStorage.getItem("userData");

    //   if (!userDataRaw) {
    //     // No stored session → go to Login
    //     navigation.replace("Login");
    //     return;
    //   }

    //   const userData = JSON.parse(userDataRaw);

    //   if (!userData?.uuid) {
    //     navigation.replace("Login");
    //     return;
    //   }

    //   // Validate session by calling backend with FETCH_WALLET
    //   const payload = {
    //     uuid: userData.uuid,
    //     requestType: "FETCH_WALLET",
    //   };

    //   const response = await axios.post(
    //     `${BACKEND_URL}/api/sunduk-service/wallet`,
    //     payload,
    //     { withCredentials: true, timeout: 6000 }
    //   );

      // if (response?.status === 200) {
      //   // Session is valid → Go to Home
      //   navigation.reset({
      //     index: 0,
      //     routes: [{
      //       name: "MainTabs",
      //       params: { screen: "HomeScreen" }
      //   }],
      //   });
      //   return;
      // }

      // If not 200, treat as invalid
      // navigation.replace("Login");

  //   } catch (error) {

  //     // If backend returns unauthorized
  //     if (error?.response?.status === 401 || error?.response?.status === 403) {
  //       navigation.replace("Login");
  //       return;
  //     }

  //     // If offline but userData exists → optional offline mode
  //     const userDataRaw = await AsyncStorage.getItem("userData");
  //     if (userDataRaw) {
  //       navigation.reset({
  //         index: 0,
  //         routes: [
  //           { name: "MainTabs", params: { screen: "Home", params: { offline: true } } }
  //         ],
  //       });
  //       return;
  //     }

  //     // Fallback
  //     navigation.replace("Login");
  //   }
  // };

  return (
    <SafeAreaView style={{ flex: 1 }}>
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" backgroundColor="#C19945" />
        <View style={styles.splashContent}>
          <View style={styles.logoContainer}>
            <Image source={sunduklogo} style={styles.logo} resizeMode="contain" />
          </View>

          <Text style={styles.brandName}>SUNDUK</Text>
          <Text style={styles.tagline}>
            Sunduk is a mobile application that your
            modern wallet & saving partner
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};


const styles = StyleSheet.create({
  splashContainer: {
    flex: 1,
    backgroundColor: '#C4943D',
    justifyContent: 'space-between',
    paddingBottom: height * 0.05,
  },
  splashContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: width * 0.08,
  },
  logoContainer: {
    marginBottom: height * 0.04,
  },
  logo: {
    height: height * 0.18,
    width: width * 0.38,
  },
  brandName: {
    fontSize: width * 0.12,
    fontWeight: '600',
    color: '#FFF',
    marginBottom: height * 0.02,
    letterSpacing: 2,
  },
  tagline: {
    fontSize: width * 0.04,
    fontWeight: '400',
    color: '#FFF',
    textAlign: 'center',
    lineHeight: width * 0.06,
  },
});

export default SplashScreen;
