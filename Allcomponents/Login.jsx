// import React, { useEffect } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ScrollView,
//   Dimensions,
//   SafeAreaView,
//   StyleSheet,
//   Alert,
//   Linking,
// } from 'react-native';
// import { useNavigation } from '@react-navigation/native';
// import LinearGradient from 'react-native-linear-gradient';
// import InAppBrowser from 'react-native-inappbrowser-reborn';
// import CookieManager from '@react-native-cookies/cookies';
// import AsyncStorage from '@react-native-async-storage/async-storage';
// import axios from 'axios';
// import { useContext } from 'react';
// import {AppContext} from './ContextApi'

// const { width } = Dimensions.get('window');
// const BACKEND_URL = 'https://3e3caa0ca697.ngrok-free.app/api/sunduk-service';

// const Login = () => {
//   const { setUserData } = useContext(AppContext); 
//   const navigation = useNavigation();

//   // 🔹 Google Login Flow
//   const googleLogin = async () => {
//     const loginUrl =`${BACKEND_URL}/oauth2/authorization/google`;
//     const redirectUrl = 'islamicbank://login-success';

//     try {
//       if (await InAppBrowser.isAvailable()) {
//         const result = await InAppBrowser.openAuth(loginUrl, redirectUrl, {
//           dismissButtonStyle: 'cancel',
//           preferredBarTintColor: '#453AA4',
//           preferredControlTintColor: 'white',
//           showTitle: true,
//           enableUrlBarHiding: true,
//           enableDefaultShare: false,
//         });

//         console.log(' InAppBrowser result:', result);

//         if (result.type === 'success' && result.url) {
//           InAppBrowser.close(); // force close browser
//           handleDeepLink({ url: result.url });
//         }
//       } else {
//         Linking.openURL(loginUrl);
//       }
//     } catch (error) {
//       console.error(' Login error:', error);
//       Alert.alert('Login Failed', 'Something went wrong during Google login.');
//     }
//   };

//   // 🔹 Deep Link Handler
//   // 🔹 Deep Link Handler
// const handleDeepLink = async ({ url }) => {
//   try {
//     console.log(' Deep Link Received:', url);

//     const queryString = url.split('?')[1];
//     const params = new URLSearchParams(queryString);

//     const jsessionid = params.get('sessionId') || params.get('JSESSIONID');
//     const email = decodeURIComponent(params.get('email') || '');
//     const fullName = decodeURIComponent(params.get('fullName') || '');
//     const uuid = params.get('uuid') || '';   // new field

//     if (!jsessionid) {
//       throw new Error('No session ID received');
//     }

//     if (email && fullName && uuid) {
//       const user = { email, fullName, uuid };   // uuid add kar diya

//       // Save in Context
//       setUserData(user);

//       // Save in AsyncStorage
//       await AsyncStorage.setItem('userData', JSON.stringify(user));
//     }

//     //  Set Cookie Globally
//     await CookieManager.set('https://3e3caa0ca697.ngrok-free.app', {
//       name: 'JSESSIONID',
//       value: jsessionid,
//       domain: '3e3caa0ca697.ngrok-free.app',
//       path: '/',
//       version: '1',
//       secure: true,
//       httpOnly: true,
//       expires: '2025-12-31T23:59:59.00Z',
//     });

//     console.log(' Session cookie set successfully');
//     navigation.navigate('MainTabs');
//   } catch (error) {
//     console.error(' Error handling deep link:', error);
//     Alert.alert('Error', 'Failed to complete login process');
//   }
// };


//   // 🔹 Add Deep Link Listener
//   useEffect(() => {
//     const listener = Linking.addEventListener('url', handleDeepLink);

//     Linking.getInitialURL().then((url) => {
//       if (url) {
//         handleDeepLink({ url });
//       }
//     });

//     return () => {
//       listener.remove();
//     };
//   }, []);

//   return (
//     <SafeAreaView style={styles.container}>
//       <ScrollView
//         contentContainerStyle={styles.scrollContainer}
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={styles.textContainer}>
//           <Text style={styles.heading}>Your Digital Islamic Wallet</Text>
//           <Text style={styles.subHeading}>
//             Seamless, secure, and smart payments made easy
//           </Text>
//         </View>

//         <View style={styles.buttonContainer}>
//           <TouchableOpacity
//             activeOpacity={0.8}
//             onPress={googleLogin}
//             style={{ marginBottom: 15 }}
//           >
//             <LinearGradient
//               colors={['#D4A852', '#AD7C20']}
//               start={{ x: 0.2, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={styles.linearButton}
//             >
//               <Text style={styles.buttonText}>Login with Google</Text>
//             </LinearGradient>
//           </TouchableOpacity>

//           <TouchableOpacity
//             activeOpacity={0.8}
//             onPress={() => navigation.navigate('Loginscreen')}
//             style={{ marginBottom: 15 }}
//           >
//             <LinearGradient
//               colors={['#D4A852', '#AD7C20']}
//               start={{ x: 0.2, y: 0 }}
//               end={{ x: 1, y: 1 }}
//               style={styles.linearButton}
//             >
//               <Text style={styles.buttonText}>Log in</Text>
//             </LinearGradient>
//           </TouchableOpacity>

//           <TouchableOpacity
//             activeOpacity={0.8}
//             onPress={() => Alert.alert('Quick Login pressed')} // ✅ fixed crash
//             style={styles.quickLoginButton}
//           >
//             <Text style={styles.buttonText}>Quick Login</Text>
//             <Text style={{ color: '#fff', marginLeft: 8, fontSize: width * 0.05 }}>
//               {'→'}
//             </Text>
//           </TouchableOpacity>
//         </View>
//       </ScrollView>
//     </SafeAreaView>
//   );
// };

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: '#fff' },
//   scrollContainer: { paddingBottom: 50, alignItems: 'center' },
//   textContainer: { width: width * 0.9, marginTop: 50 },
//   heading: { fontSize: width * 0.09, fontWeight: '800', color: '#000' },
//   subHeading: { fontSize: width * 0.045, color: '#6B7280', marginTop: 8 },
//   buttonContainer: { width: width * 0.9, marginTop: 35 },
//   linearButton: {
//     height: width * 0.14,
//     borderRadius: 10,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   quickLoginButton: {
//     backgroundColor: 'black',
//     height: width * 0.14,
//     borderRadius: 10,
//     flexDirection: 'row',
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   buttonText: { color: '#fff', fontSize: width * 0.045, fontWeight: 'bold' },
// });

// export default Login;






import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  SafeAreaView,
  StyleSheet,
  Alert,
  Linking,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import InAppBrowser from 'react-native-inappbrowser-reborn';
import CookieManager from '@react-native-cookies/cookies';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useContext } from 'react';
import {AppContext} from './ContextApi'

const { width } = Dimensions.get('window');
const BACKEND_URL = 'https://3e3caa0ca697.ngrok-free.app/api/sunduk-service';

const Login = () => {
  const { setUserData } = useContext(AppContext);   //  safe context usage
  const navigation = useNavigation();

  // 🔹 Google Login Flow
  const googleLogin = async () => {
    const loginUrl =`${BACKEND_URL}/oauth2/authorization/google`;
    const redirectUrl = 'islamicbank://login-success';

    try {
      if (await InAppBrowser.isAvailable()) {
        const result = await InAppBrowser.openAuth(loginUrl, redirectUrl, {
          dismissButtonStyle: 'cancel',
          preferredBarTintColor: '#453AA4',
          preferredControlTintColor: 'white',
          showTitle: true,
          enableUrlBarHiding: true,
          enableDefaultShare: false,
        });

        console.log(' InAppBrowser result:', result);

        if (result.type === 'success' && result.url) {
          InAppBrowser.close(); // force close browser
          handleDeepLink({ url: result.url });
        }
      } else {
        Linking.openURL(loginUrl);
      }
    } catch (error) {
      console.error(' Login error:', error);
      Alert.alert('Login Failed', 'Something went wrong during Google login.');
    }
  };

  // 🔹 Deep Link Handler
  // 🔹 Deep Link Handler
const handleDeepLink = async ({ url }) => {
  try {
    console.log(' Deep Link Received:', url);

    const queryString = url.split('?')[1];
    const params = new URLSearchParams(queryString);

    const jsessionid = params.get('sessionId') || params.get('JSESSIONID');
    const email = decodeURIComponent(params.get('email') || '');
    const fullName = decodeURIComponent(params.get('fullName') || '');
    const uuid = params.get('uuid') || '';   // new field

    if (!jsessionid) {
      throw new Error('No session ID received');
    }

    if (email && fullName && uuid) {
      const user = { email, fullName, uuid };   // uuid add kar diya

      // Save in Context
      setUserData(user);

      // Save in AsyncStorage
      await AsyncStorage.setItem('userData', JSON.stringify(user));
    }

    //  Set Cookie Globally
    await CookieManager.set('https://3e3caa0ca697.ngrok-free.app', {
      name: 'JSESSIONID',
      value: jsessionid,
      domain: '3e3caa0ca697.ngrok-free.app',
      path: '/',
      version: '1',
      secure: true,
      httpOnly: true,
      expires: '2025-12-31T23:59:59.00Z',
    });

    console.log(' Session cookie set successfully');
    navigation.navigate('MainTabs',{screen:'HomeScreen'});  // Navigate to MainTabs after login
  } catch (error) {
    console.error(' Error handling deep link:', error);
    Alert.alert('Error', 'Failed to complete login process');
  }
};


  // 🔹 Add Deep Link Listener - Only for Login URLs
  useEffect(() => {
    const listener = Linking.addEventListener('url', (event) => {
      // Only handle login-related deep links
      if (event.url.includes('login-success') || event.url.includes('sessionId') || event.url.includes('JSESSIONID')) {
        handleDeepLink(event);
      }
    });

    Linking.getInitialURL().then((url) => {
      if (url && (url.includes('login-success') || url.includes('sessionId') || url.includes('JSESSIONID'))) {
        handleDeepLink({ url });
      }
    });

    return () => {
      listener.remove();
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.textContainer}>
          <Text style={styles.heading}>Your Digital Islamic Wallet</Text>
          <Text style={styles.subHeading}>
            Seamless, secure, and smart payments made easy
          </Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={googleLogin}
            style={{ marginBottom: 15 }}
          >
            <LinearGradient
              colors={['#D4A852', '#AD7C20']}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.linearButton}
            >
              <Text style={styles.buttonText}>Login with Google</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => navigation.navigate('Loginscreen')}
            style={{ marginBottom: 15 }}
          >
            <LinearGradient
              colors={['#D4A852', '#AD7C20']}
              start={{ x: 0.2, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.linearButton}
            >
              <Text style={styles.buttonText}>Log in</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => Alert.alert('Quick Login pressed')} // ✅ fixed crash
            style={styles.quickLoginButton}
          >
            <Text style={styles.buttonText}>Quick Login</Text>
            <Text style={{ color: '#fff', marginLeft: 8, fontSize: width * 0.05 }}>
              {'→'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContainer: { paddingBottom: 50, alignItems: 'center' },
  textContainer: { width: width * 0.9, marginTop: 50 },
  heading: { fontSize: width * 0.09, fontWeight: '800', color: '#000' },
  subHeading: { fontSize: width * 0.045, color: '#6B7280', marginTop: 8 },
  buttonContainer: { width: width * 0.9, marginTop: 35 },
  linearButton: {
    height: width * 0.14,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quickLoginButton: {
    backgroundColor: 'black',
    height: width * 0.14,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: { color: '#fff', fontSize: width * 0.045, fontWeight: 'bold' },
});

export default Login;














