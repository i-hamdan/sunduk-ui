import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  StatusBar,
  Dimensions,
  BackHandler,
  Platform,
  Alert,
  Linking,
} from 'react-native';
import sunduklogo from "../../assets/sunduqlogo.png";
import { check, request, PERMISSIONS, RESULTS } from "react-native-permissions";

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      checkContactsPermission();
    }, 2000); 
    return () => clearTimeout(timer);
  }, []);

  // Step 1: Check contacts permission
  const checkContactsPermission = async () => {
    const result = await check(
      Platform.select({
        android: PERMISSIONS.ANDROID.READ_CONTACTS,
        ios: PERMISSIONS.IOS.CONTACTS,
      })
    );

    if (result === RESULTS.GRANTED) {
      navigation.replace("Login"); 
    } else {
      askContactsPermission(); 
    }
  };

  // Step 2: Request contacts permission
  const askContactsPermission = async () => {
    const result = await request(
      Platform.select({
        android: PERMISSIONS.ANDROID.READ_CONTACTS,
        ios: PERMISSIONS.IOS.CONTACTS,
      })
    );

    if (result === RESULTS.GRANTED) {
      navigation.replace("Login");
    } else if (result === RESULTS.BLOCKED) {
      Alert.alert(
        "Permission Required",
        "Please enable Contacts permission from settings to continue.",
        [
          { text: "Open Settings", onPress: () => Linking.openSettings() },
          { text: "Exit", onPress: () => BackHandler.exitApp() },
        ]
      );
    } else {
      BackHandler.exitApp();
    }
  };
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
  // Splash Screen Styles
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

export default SplashScreen;
