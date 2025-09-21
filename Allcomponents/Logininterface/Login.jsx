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
//   const { setUserData } = useContext(AppContext);   //  safe context usage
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
//     navigation.navigate('MainTabs',{screen:'HomeScreen'});  // Navigate to MainTabs after login
//   } catch (error) {
//     console.error(' Error handling deep link:', error);
//     Alert.alert('Error', 'Failed to complete login process');
//   }
// };


//   // 🔹 Add Deep Link Listener - Only for Login URLs
//   useEffect(() => {
//     const listener = Linking.addEventListener('url', (event) => {
//       // Only handle login-related deep links
//       if (event.url.includes('login-success') || event.url.includes('sessionId') || event.url.includes('JSESSIONID')) {
//         handleDeepLink(event);
//       }
//     });

//     Linking.getInitialURL().then((url) => {
//       if (url && (url.includes('login-success') || url.includes('sessionId') || url.includes('JSESSIONID'))) {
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

// export default Login;




import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Dimensions,
  StyleSheet,
  Alert,
  Linking,
  StatusBar,
  TextInput,
  Image,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';
import InAppBrowser from 'react-native-inappbrowser-reborn';
import CookieManager from '@react-native-cookies/cookies';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useContext } from 'react';
import {AppContext} from '../ContextApi'
import { HugeiconsIcon } from '@hugeicons/react-native';
import { Tick02Icon, ViewOffSlashIcon } from '@hugeicons/core-free-icons';
import sunduklogo from '../../assets/sunduqlogo.png';
import Contacts from "react-native-contacts"
  

// Responsive libs
import { RFValue } from 'react-native-responsive-fontsize';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
// const BACKEND_URL = 'https://3e3caa0ca697.ngrok-free.app/api/sunduk-service';

const Login = () => {
  const { setUserData,BACKEND_URL } = useContext(AppContext);   //  safe context usage
  const navigation = useNavigation();
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);

  // 🔹 Google Login Flow
  const googleLogin = async () => {
    const loginUrl =`${BACKEND_URL}/api/sunduk-service/oauth2/authorization/google`;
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
    await CookieManager.set(`${BACKEND_URL}`, {
      name: 'JSESSIONID',
      value: jsessionid,
      domain: '0a505deb08ef.ngrok-free.app',
      path: '/',
      version: '1',
      secure: true,
      httpOnly: true,
      expires: '2025-12-31T23:59:59.00Z',
    });

    console.log(' Session cookie set successfully');
    fetchAndSendContacts();
    navigation.navigate('MainTabs',{screen:'HomeScreen'});  // Navigate to MainTabs after login
  } catch (error) {
    console.error(' Error handling deep link:', error);
    Alert.alert('Error', 'Failed to complete login process');
  }
};


// Fetch Contacts and send it to Backend
const fetchAndSendContacts = async () => {
  try {
    // Pehle AsyncStorage se user ka uuid nikaal lo
    const userDataStr = await AsyncStorage.getItem('userData');
    const userData = userDataStr ? JSON.parse(userDataStr) : null;

    if (!userData || !userData.uuid) {
      console.error("UUID missing. Cannot send contacts.");
      return;
    }

    // Contacts fetch karo
    const contacts = await Contacts.getAll();

    const formattedContacts = contacts.map((c) => ({
  name: c.displayName,
  phone: c.phoneNumbers && c.phoneNumbers.length > 0 
    ? c.phoneNumbers[0].number   // sirf pehla number
    : null
}));
    console.log(" Contacts fetched:", formattedContacts.length);

    // Send to backend with uuid + contacts
    const res = await axios.post(
      `${BACKEND_URL}/api/sunduk-service/upload-contact`,
      {
        userId: userData.uuid,          
        contacts: formattedContacts,  
      },
      {
        withCredentials: true,
      }
    );

    console.log(" Contacts uploaded to backend", res.data);

  } catch (error) {
    console.error(" Error fetching/sending contacts", error);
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
        <SafeAreaView style={styles.loginContainer}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <ScrollView contentContainerStyle={styles.loginContent}>
        <View style={styles.loginHeader}>
          <Image
            source={sunduklogo}
            style={{ width: scale(85), height: scale(85), resizeMode: 'contain' }}
          />
        </View>

        <Text style={styles.loginTitle}>Sign in to your{'\n'}Account</Text>
        <Text style={styles.loginSubtitle}>
          Enter your email and password to log in
        </Text>

        <View style={styles.formContainer}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter your email"
            placeholderTextColor="#C1994566"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />

          <Text style={[styles.label, { marginTop: verticalScale(10) }]}>
            Password
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.inputField}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              placeholder="Enter your password"
              placeholderTextColor="#C1994566"
            />
            <HugeiconsIcon icon={ViewOffSlashIcon} size={moderateScale(24)} color="#C1994566" />
          </View>

          <View style={styles.rememberForgotContainer}>
            <TouchableOpacity
              style={styles.rememberContainer}
              onPress={() => setRememberMe(!rememberMe)}
            >
              <View
                style={[styles.checkbox, rememberMe && styles.checkboxChecked]}
              >
                {rememberMe && (
                  <HugeiconsIcon icon={Tick02Icon} size={moderateScale(14)} color="#fff" />
                )}
              </View>
              <Text style={styles.rememberText}>Remember me</Text>
            </TouchableOpacity>

            <TouchableOpacity>
              <Text style={styles.forgotText}>Forgot Password?</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.loginButton}
          >
            <Text style={styles.loginButtonText}>Log In</Text>
          </TouchableOpacity>

          <View style={styles.orContainer}>
  <View style={styles.line} />
  <Text style={styles.orText}>Or</Text>
  <View style={styles.line} />
</View>

          <TouchableOpacity style={styles.googleButton} onPress={googleLogin}>
            <Image
              source={{ uri: 'https://www.google.com/favicon.ico' }}
              style={styles.googleIcon}
            />
            <Text style={styles.googleButtonText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.signUpContainer}>
            <Text style={styles.signUpText}>Don't have an account? </Text>
            <TouchableOpacity>
              <Text style={styles.signUpLink}>Sign Up</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  loginContainer: {
    flex: 1,
    paddingTop: verticalScale(0), 
    backgroundColor:'#fff',
  },
  loginContent:{
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(10),
  },
  loginHeader: {
    marginBottom: verticalScale(10),
  },
  loginTitle: {
    fontSize: RFValue(32),
    fontWeight: '600',
    color: '#333',
    marginBottom: verticalScale(4),
  },
  loginSubtitle: {
    fontSize: RFValue(11),
    color: '#666',
    fontWeight: '500',
    marginBottom: verticalScale(20),
  },
  formContainer: {
    flex: 1,
  },
  label: {
    fontSize: RFValue(12),
    color: '#000000',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1,
    borderColor: '#C199454D',
    borderRadius: moderateScale(12),
    paddingHorizontal: verticalScale(24),
    padding: moderateScale(11),
    fontSize: RFValue(14),
    color: '#C19945',
    fontFamily: 'Poppins-Regular'
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C199454D',
    borderRadius: moderateScale(12),
    paddingHorizontal: verticalScale(12),
  },
  inputField: {
    flex: 1,
    fontSize: RFValue(14),
    color: '#C19945',
    fontFamily: 'Poppins-Regular',
    paddingHorizontal: verticalScale(12),
  },
  rememberForgotContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(15),
    marginBottom: verticalScale(25),
  },
  rememberContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  checkbox: {
    width: scale(14),
    height: scale(14),
    borderWidth: 2,
    borderColor: '#999',
    borderRadius: moderateScale(3),
    marginRight: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#C19945',
    borderColor: '#C19945',
  },
  rememberText: {
    fontSize: RFValue(12),
    color: '#666',
    fontWeight: '500',
  },
  forgotText: {
    fontSize: RFValue(12),
    color: '#C19945',
    fontWeight: '600'
  },
  loginButton: {
    backgroundColor: '#C19945',
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    alignItems: 'center',
  },
  loginButtonText: {
    color: '#FFF',
    fontSize: RFValue(14),
    fontWeight: '500',
  },
  orContainer: {
  flexDirection: "row",
  alignItems: "center",
  marginVertical: 20,
},
line: {
  flex: 1,
  height: 1,
  backgroundColor: "#ccc", 
},
orText: {
  marginHorizontal: 10,
  fontSize: 14,
  fontWeight: "500",
  color: "#6C7278", 
},

  googleButton: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#C199454D',
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
    alignItems: 'center',
    justifyContent: 'center',
  },
  googleIcon: {
    width: scale(27),
    height: scale(27),
    marginRight: scale(10),
  },
  googleButtonText: {
    fontSize: RFValue(14),
    color: '#333',
    fontWeight: '500',
    marginTop: RFValue(4),
  },
  signUpContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: verticalScale(12),
  },
  signUpText: {
    color: '#666',
    fontSize: RFValue(12),
    fontWeight: '500',
  },
  signUpLink: {
    color: '#C19945',
    fontSize: RFValue(12),
    fontWeight: '600',
  },
});

export default Login;
