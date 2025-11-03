import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  Image,
  StatusBar,
  Dimensions,
} from 'react-native';
import sunduklogo from "../../assets/sunduqlogo.png";

const { width, height } = Dimensions.get('window');

const SplashScreen = ({ navigation }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      if (navigation && navigation.replace) {
        navigation.replace("Login");
      }
    }, 2500); // 2.5s splash delay

    return () => clearTimeout(timer);
  }, [navigation]);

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
