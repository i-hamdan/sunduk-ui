// LoginFlow.js (RN 0.80.2) - UPDATED with FullName from Cookies
//
// DEEP LINK RULES:
// 1) islamicbank://login-success → Check isMpinCreated → Home OR CreateMPINScreen
// 2) islamicbank://signup-profile → SignupProfile (form fill) → CreateMPINScreen

import React, { useContext, useMemo, useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  TextInput,
  Image,
  Platform,
  KeyboardAvoidingView,
  Alert,
  ActivityIndicator,
  Linking,
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  ViewIcon,
  ViewOffSlashIcon,
  CheckmarkCircle01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';

import CookieManager from '@react-native-cookies/cookies';
import AsyncStorage from '@react-native-async-storage/async-storage';
import InAppBrowser from 'react-native-inappbrowser-reborn';

import { IMAGES } from '../../src/utils/constants/images';
import { AppContext } from '../ContextApi';

const GOLD = '#C19945';
const BORDER = '#C199454D';
const COUNTRY_CODE = '+91';

const APP_SCHEME = 'islamicbank';
const DEFAULT_REDIRECT = `${APP_SCHEME}://login-success`;

// ✅ All allowed deep link hosts
const DEEPLINK_HOSTS = new Set([
  'oauth2redirect',
  'login-success',
  'signup-profile',
]);

// ---------- LOG HELPERS ----------
const now = () => new Date().toISOString().slice(11, 19);
const log = (...args) => console.log(`[${now()}]`, ...args);

const maskIdentifier = (v = '') => {
  const s = String(v);
  if (!s) return '';
  if (s.includes('@')) {
    const [u, d] = s.split('@');
    const uu =
      u.length <= 2 ? '*'.repeat(u.length) : `${u[0]}***${u[u.length - 1]}`;
    return `${uu}@${d}`;
  }
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return s;
  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
};

// ---------- HELPERS ----------
const ensureHttps = (hostOrUrl = '') => {
  let v = String(hostOrUrl).trim();
  if (!v) return '';
  v = v.replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  return v;
};

const safeParse = (text) => {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return { raw: text };
  }
};

const last10Digits = (text = '') => {
  let d = String(text).replace(/\D/g, '');
  if (d.length > 10) d = d.slice(-10);
  return d;
};

const isValidEmail = (v = '') =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

const toBool = (v) =>
  v === true || v === 1 || String(v).toLowerCase() === 'true';

// ================= SCREEN =================
export default function LoginFlow() {
  const navigation = useNavigation();
  const { BACKEND_URL, setUserData, Domain_URL } = useContext(AppContext);

  const [mode, setMode] = useState('mobile');
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  const [stepPassword, setStepPassword] = useState(false);
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);


  const [identifier, setIdentifier] = useState('');

  const isMobile = mode === 'mobile';
  const identifierValue = isMobile ? mobile : email;

  const BASE_URL = useMemo(() => ensureHttps(BACKEND_URL), [BACKEND_URL]);
  const API_ROOT = useMemo(
    () => (BASE_URL ? `${BASE_URL}/api/sunduk-service` : ''),
    [BASE_URL],
  );

  const handledDeepLinksRef = useRef(new Set());

  const commonInputProps = useMemo(
    () => ({
      underlineColorAndroid: 'transparent',
      selectionColor: GOLD,
      cursorColor: GOLD,
      autoCorrect: false,
      autoCapitalize: 'none',
      importantForAutofill: 'no',
      autoComplete: 'off',
      textContentType: 'none',
    }),
    [],
  );

  const postJson = async (endpoint, body) => {
    if (!API_ROOT) throw new Error('BACKEND_URL missing');
    const url = `${API_ROOT}/${endpoint}`;

    const bodyForLog = { ...body };
    if (bodyForLog.password) {
      bodyForLog.password = `*** (len=${String(bodyForLog.password).length})`;
    }
    if (bodyForLog.phoneNumber)
      bodyForLog.phoneNumber = maskIdentifier(bodyForLog.phoneNumber);
    if (bodyForLog.email) bodyForLog.email = maskIdentifier(bodyForLog.email);

    log('API POST =>', url);
    log('BODY =>', bodyForLog);

    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'ngrok-skip-browser-warning': 'true',
      },
      body: JSON.stringify(body),
      credentials: 'include',
    });

    const text = await res.text();
    const data = safeParse(text);

    log('API RES <=', url, 'STATUS:', res.status);
    log('DATA <=', data);

    if (!res.ok) {
      const msg = data?.message || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  };

  const identifierValid = useMemo(() => {
    if (isMobile) return last10Digits(mobile).length === 10;
    return isValidEmail(email);
  }, [isMobile, mobile, email]);

  const resetPasswordStep = () => {
    setStepPassword(false);
    setPassword('');
    setShowPass(false);
    setRememberMe(false);
  };

  const onChangeIdentifier = (text) => {
    if (stepPassword) resetPasswordStep();
    setIdentifier('');

    if (isMobile) setMobile(last10Digits(text));
    else setEmail(text);
  };

  const buildUserCheckBody = (requestType = 'CHECK_IF_EXISTS') => {
    if (isMobile) {
      const digits = last10Digits(mobile);
      return {
        phoneNumber: `${COUNTRY_CODE}${digits}`,
        userRequestType: requestType,
      };
    }
    return {
      email: String(email).trim().toLowerCase(),
      userRequestType: requestType,
    };
  };

  const getFormattedIdentifier = () => {
    if (isMobile) return `${COUNTRY_CODE}${last10Digits(mobile)}`;
    return String(email).trim().toLowerCase();
  };

  const persistRememberMe = async () => {
    if (rememberMe && identifier) {
      await AsyncStorage.setItem('rememberMe', 'true');
      await AsyncStorage.setItem('savedIdentifier', identifier);
      await AsyncStorage.setItem('savedMode', mode);
      log('RememberMe saved =>', {
        mode,
        identifier: maskIdentifier(identifier),
      });
    } else {
      await AsyncStorage.removeItem('rememberMe');
      await AsyncStorage.removeItem('savedIdentifier');
      await AsyncStorage.removeItem('savedMode');
      log('RememberMe cleared');
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const remembered = await AsyncStorage.getItem('rememberMe');
        if (remembered === 'true') {
          const savedId = await AsyncStorage.getItem('savedIdentifier');
          const savedMode = await AsyncStorage.getItem('savedMode');
          if (savedId && savedMode) {
            setMode(savedMode);
            if (savedMode === 'mobile') setMobile(last10Digits(savedId));
            else setEmail(savedId);
            setRememberMe(true);

            log('RememberMe loaded =>', {
              savedMode,
              savedIdentifier: maskIdentifier(savedId),
            });
          }
        }
      } catch (e) {
        log('RememberMe load error =>', e?.message);
      }
    })();
  }, []);

  
  const navigateHome = async () => {
  log('NAV => Check Redirect');

  try {
    const redirectData = await AsyncStorage.getItem('postLoginRedirect');

    if (redirectData) {
      await AsyncStorage.removeItem('postLoginRedirect');

      const { screen, params } = JSON.parse(redirectData);

      log('Redirecting after login =>', screen);

      navigation.reset({
        index: 0,
        routes: [{ name: screen, params }],
      });

      return;
    }

  } catch (e) {
    log('Redirect read error =>', e?.message);
  }

  // Default home
  navigation.reset({
    index: 0,
    routes: [
      {
        name: 'MainTabs',
        params: { screen: 'Home', params: { screen: 'HomeScreen' } },
      },
    ],
  });
};

  // ✅ UPDATED FUNCTION - Now extracts fullName from cookies
  const buildUserFromCookies = async () => {
    const cookies = await CookieManager.get(BASE_URL);
    log('Cookies after login =>', cookies);

    // Extract values
    const uuid = cookies?.user_uuid?.value || '';

    // ✅ Decode username cookie (abdullah+khan → abdullah khan)
    const rawUsername = cookies?.username?.value || '';
    const fullName = rawUsername
      ? decodeURIComponent(rawUsername.replace(/\+/g, ' '))
      : '';

    // ✅ Check MPIN status from cookie (string to boolean)
    const mpinCookie = cookies?.is_mpin_created?.value || 'false';
    const isMpinCreated = mpinCookie.toLowerCase() === 'true';

    // Phone if available in cookies
    const phoneFromCookie =
      cookies?.phone_number?.value ||
      cookies?.phoneNumber?.value ||
      '';

    const user = {
      uuid,
      phoneNumber: phoneFromCookie || (isMobile ? identifier : ''),
      email: !isMobile ? identifier : '',
      fullName: fullName,  // ✅ NOW HAS VALUE!
      isMpinCreated: isMpinCreated,
    };

    log('✅ User data from cookies:', {
      uuid: user.uuid,
      fullName: user.fullName || 'EMPTY',
      isMpinCreated: user.isMpinCreated,
      phoneNumber: maskIdentifier(user.phoneNumber),
      email: maskIdentifier(user.email),
    });

    return user;
  };

  // ================= DEEP LINK HELPERS =================
  const parseDeepLink = (url) => {
    const [base, queryString = ''] = String(url).split('?');
    const host = base.replace(`${APP_SCHEME}://`, '').split('/')[0] || '';
    const params = new URLSearchParams(queryString);
    return { host, params };
  };

  // ✅ Save user data and set cookie
  const saveUserAndCookie = async (user, jsessionid) => {
    setUserData?.(user);
    await AsyncStorage.setItem('userData', JSON.stringify(user));

    await CookieManager.set(BASE_URL, {
      name: 'JSESSIONID',
      value: jsessionid,
      domain: Domain_URL,
      path: '/',
      version: '1',
      secure: true,
      httpOnly: true,
      expires: '2025-12-31T23:59:59.00Z',
    });

    log('✅ User data & cookie saved');
  };

  // ✅ LOGIN Deep Link Handler (login-success)
  const handleLoginDeepLink = async (params) => {
    log('📱 Handling LOGIN deep link (login-success)');

    const jsessionid = params.get('sessionId') || params.get('JSESSIONID');
    const userEmail = decodeURIComponent(params.get('email') || '');
    const fullName = decodeURIComponent(params.get('fullName') || '');
    const uuid = params.get('uuid') || '';
    const isMpinCreated = params.get('isMpinCreated') === 'true';
    const phoneNumber = params.get('phoneNumber') || '';
    const role = params.get('userRole') || '';

    console.log("Role:",role)

    if (!jsessionid) throw new Error('No session ID received');

    const user = {
      email: userEmail,
      fullName,
      uuid,
      isMpinCreated,
      phoneNumber,
      role,
    };

    log('👤 Login User details:', {
      ...user,
      email: maskIdentifier(user.email),
      phoneNumber: maskIdentifier(user.phoneNumber),
    });
    log('🔑 Session ID:', jsessionid);

    await saveUserAndCookie(user, jsessionid);

    if (isMpinCreated) {
      log('✅ MPIN exists - Going to Home');
      navigateHome();
    } else {
      log('⚠️ MPIN not created - Going to CreateMPINScreen');
      navigation.navigate('CreateMPINScreen', { fromLogin: true });
    }
  };

  // ✅ SIGNUP Deep Link Handler (signup-profile)
  const handleSignupDeepLink = async (params) => {
    log('📱 Handling SIGNUP deep link (signup-profile)');

    const jsessionid = params.get('sessionId') || params.get('JSESSIONID');
    const userEmail = decodeURIComponent(params.get('email') || '');
    const fullName = decodeURIComponent(params.get('fullName') || '');
    const uuid = params.get('uuid') || '';
    const phoneNumber = params.get('phoneNumber') || '';

    if (!jsessionid) throw new Error('No session ID received');

    const user = {
      email: userEmail,
      fullName,
      uuid,
      isMpinCreated: false,
      phoneNumber,
    };

    log('👤 Signup User details:', {
      ...user,
      email: maskIdentifier(user.email),
      phoneNumber: maskIdentifier(user.phoneNumber),
    });
    log('🔑 Session ID:', jsessionid);

    await saveUserAndCookie(user, jsessionid);

    log('🆕 New Signup - Going to SignupProfile form');
    navigation.navigate('SignupProfile', {
      fromGoogleLogin: true,
      googleUser: true,
      signupMode: 'email',
      email: userEmail,
      fullName,
      phoneNumber,
      uuid,
    });
  };

  // ✅ Main Deep Link Handler
  const handleDeepLink = async ({ url }) => {
    if (!url) return;

    if (handledDeepLinksRef.current.has(url)) {
      log('Deep link ignored (already handled)');
      log('🔗 URL:', url);
      return;
    }
    handledDeepLinksRef.current.add(url);

    log('🔗 Deep Link URL:', url);

    try {
      setGoogleLoading(true);

      const { host, params } = parseDeepLink(url);

      if (host && !DEEPLINK_HOSTS.has(host)) {
        log('Deep link host ignored =>', host);
        return;
      }

      const next = params.get('next') || params.get('landing') || '';

      log('📍 Deep link details:', { host, next });

      if (host === 'signup-profile' || next.toLowerCase() === 'signup-profile') {
        await handleSignupDeepLink(params);
      } else if (host === 'login-success' || host === 'oauth2redirect') {
        await handleLoginDeepLink(params);
      } else {
        log('⚠️ Unknown host, treating as login');
        await handleLoginDeepLink(params);
      }
    } catch (e) {
      log('❌ Deep Link Error =>', e?.message);
      Alert.alert('Error', e?.message || 'Failed to complete login');
    } finally {
      setGoogleLoading(false);
    }
  };

  // ================= GOOGLE LOGIN =================
  const googleLogin = async () => {
    if (googleLoading) return;

    const loginUrl = `${API_ROOT}/oauth2/authorization/google`;
    const redirectUrl = DEFAULT_REDIRECT;

    log('🔵 Google Login Start =>', { loginUrl, redirectUrl });

    try {
      setGoogleLoading(true);

      if (await InAppBrowser.isAvailable()) {
        const result = await InAppBrowser.openAuth(loginUrl, redirectUrl, {
          dismissButtonStyle: 'cancel',
          preferredBarTintColor: '#453AA4',
          preferredControlTintColor: 'white',
          showTitle: true,
          enableUrlBarHiding: true,
          enableDefaultShare: false,
        });

        log('InAppBrowser result =>', result.type);

        if (result.type === 'success' && result.url) {
          InAppBrowser.close();
          await handleDeepLink({ url: result.url });
        } else {
          setGoogleLoading(false);
        }
      } else {
        Linking.openURL(loginUrl);
        setGoogleLoading(false);
      }
    } catch (error) {
      log('❌ Google Login Error =>', error?.message);
      Alert.alert('Login Failed', 'Something went wrong during Google login.');
      setGoogleLoading(false);
    }
  };

  // ✅ Listen for deep links
  useEffect(() => {
    const sub = Linking.addEventListener('url', (event) => {
      const u = event?.url || '';
      if (!u.startsWith(`${APP_SCHEME}://`)) return;

      const host =
        u
          .replace(`${APP_SCHEME}://`, '')
          .split('?')[0]
          .split('/')[0] || '';

      log('📲 URL Event received:', u, 'Host:', host);

      if (DEEPLINK_HOSTS.has(host)) {
        handleDeepLink({ url: u });
      }
    });

    Linking.getInitialURL().then((u) => {
      if (u && u.startsWith(`${APP_SCHEME}://`)) {
        const host =
          u
            .replace(`${APP_SCHEME}://`, '')
            .split('?')[0]
            .split('/')[0] || '';

        log('📲 Initial URL:', u, 'Host:', host);

        if (DEEPLINK_HOSTS.has(host)) {
          handleDeepLink({ url: u });
        }
      }
    });

    return () => sub.remove();
  }, [BASE_URL, Domain_URL]);

  // ================= MANUAL LOGIN FLOW =================
  const onContinue = async () => {
    if (loading || googleLoading) return;

    if (!stepPassword) {
      if (!identifierValid) return;


      const formattedId = getFormattedIdentifier();

      // ✅ STEP 1: Check if user exists with 'CHECK_IF_EXISTS'
      const checkBody = buildUserCheckBody('CHECK_IF_EXISTS');

      log('STEP1 user-check start =>', {
        mode,
        identifier: maskIdentifier(formattedId),
        userRequestType: checkBody.userRequestType,  // ✅ Log it
      });

      try {
        setLoading(true);

        const check = await postJson('user', checkBody);

        setIdentifier(formattedId);


        const userExists = toBool(check?.userExists);
        const googleUser = toBool(check?.googleUser);
        const verified = toBool(check?.verified ?? check?.isVerified);

        log('STEP1 user-check result =>', { userExists, googleUser, verified });

        if (userExists && googleUser && !verified) {
          log('Google user verified=false => Redirect to Set Password screen');

          navigation.navigate('Signuppassword', {
            mode,
            signupMode: mode,
            phoneNumber: mode === 'mobile' ? formattedId : '',
            email: mode === 'email' ? formattedId : '',
            skipProfile: true,
            googleUserSetPassword: true,
          });
          return;
        }

        if (userExists && !googleUser && verified) {
          log('Manual user verified=true => Show password step');
          setStepPassword(true);
          return;
        }

        if (userExists && googleUser && verified) {
          log('Google user verified=true => Show password step');
          setStepPassword(true);
          return;
        }

        // ✅ STEP 2: Initiate Signup with 'SIGNUP_INITIATE'
        log('OTP signup flow - Initiating signup');
        const signupBody = {
          ...buildUserCheckBody('SIGNUP_INITIATE'),
          channel: mode === 'mobile' ? 'SMS' : 'EMAIL',
          identifier: formattedId,
          
        };

        log('Signup initiate =>', {
          userRequestType: signupBody.userRequestType,
        });

        await postJson('user', signupBody);

        navigation.navigate('Loginverifyotp', {
          flow: 'signup',
          mode,
          identifier: formattedId,
          initialSeconds: 56,
          nextProfileScreen: 'SignupProfile',
        });
      } catch (e) {
        log('STEP1 ERROR =>', e?.message);
        Alert.alert('Error', e?.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
      return;
    }

    if (!password) return;
    if (password.length < 4) {
      Alert.alert('Invalid', 'Password must be at least 4 characters');
      return;
    }

    log('STEP2 login start =>', {
      mode,
      identifier: maskIdentifier(identifier),
      passwordLen: password.length,
      userRequestType: 'LOGIN',  // ✅ Log it
    });

    try {
      setLoading(true);


      // ✅ STEP 3: Login with 'LOGIN'
      const loginBody = isMobile
        ? { phoneNumber: identifier, password, userRequestType: 'LOGIN' }
        : { email: identifier, password, userRequestType: 'LOGIN' };

      await postJson('login', loginBody);

      // ✅ Build user from cookies (NOW INCLUDES FULLNAME!)
      const user = await buildUserFromCookies();
      
      // ✅ Save to Context & AsyncStorage
      setUserData?.(user);
      await AsyncStorage.setItem('userData', JSON.stringify(user));
      await persistRememberMe();

      navigateHome();
    } catch (e) {
      log('STEP2 ERROR =>', e?.message);
      Alert.alert('Login Failed', e?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  const logoSource = { uri: IMAGES.sunduqlogo };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Image source={logoSource} style={styles.logo} />
          </View>

          <Text style={styles.title}>Let's get started</Text>
          <Text style={styles.subtitle}>
            Enter your details to access your account
          </Text>

          <View style={styles.segmentWrap}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setMode('mobile');
                setStepPassword(false);
                setPassword('');
                setIdentifier('');
              }}
              style={[styles.segmentBtn, isMobile && styles.segmentBtnActive]}>
              <Text
                style={[
                  styles.segmentText,
                  isMobile && styles.segmentTextActive,
                ]}>
                Mobile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setMode('email');
                setStepPassword(false);
                setPassword('');
                setIdentifier('');
              }}
              style={[styles.segmentBtn, !isMobile && styles.segmentBtnActive]}>
              <Text
                style={[
                  styles.segmentText,
                  !isMobile && styles.segmentTextActive,
                ]}>
                Email
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{ width: '100%' }}>
            <Text style={styles.label}>{isMobile ? 'Mobile' : 'Email'}</Text>

            <View style={styles.inputWrap}>
              <TextInput
                {...commonInputProps}
                style={[
                  styles.inputField,
                  { paddingRight: stepPassword ? scale(40) : 0 },
                ]}
                placeholder={
                  isMobile ? 'Enter your mobile number' : 'Enter your email'
                }
                placeholderTextColor="#C1994566"
                value={identifierValue}
                onChangeText={onChangeIdentifier}
                keyboardType={isMobile ? 'phone-pad' : 'email-address'}
              />

              {stepPassword && (
                <View style={styles.rightIcon}>
                  <HugeiconsIcon
                    icon={CheckmarkCircle01Icon}
                    size={moderateScale(18)}
                    color="rgba(10, 128, 14, 0.76)"
                    strokeWidth={3}
                  />
                </View>
              )}
            </View>

            {stepPassword && (
              <>
                <Text style={[styles.label, { marginTop: verticalScale(10) }]}>
                  Password
                </Text>

                <View style={styles.inputWrap}>
                  <TextInput
                    {...commonInputProps}
                    style={[styles.inputField, { paddingRight: scale(44) }]}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                    placeholder="Enter your Password"
                    placeholderTextColor="#C1994566"
                  />

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowPass((s) => !s)}
                    style={styles.rightIconBtn}>
                    <HugeiconsIcon
                      icon={showPass ? ViewIcon : ViewOffSlashIcon}
                      size={moderateScale(20)}
                      color={GOLD}
                    />
                  </TouchableOpacity>
                </View>

                <View style={styles.rememberForgotRow}>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => setRememberMe((v) => !v)}
                    style={styles.rememberRow}>
                    <View
                      style={[
                        styles.checkbox,
                        rememberMe && styles.checkboxChecked,
                      ]}>
                      {rememberMe && (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={moderateScale(12)}
                          color="#fff"
                        />
                      )}
                    </View>
                    <Text style={styles.rememberText}>Remember me</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => navigation.navigate('ForgotPassword')}>
                    <Text style={styles.forgotText}>Forgot Password ?</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={onContinue}
              disabled={loading || googleLoading}
              style={[
                styles.continueBtn,
                !identifierValid && !stepPassword && { opacity: 0.6 },
                stepPassword && !password && { opacity: 0.75 },
                (loading || googleLoading) && { opacity: 0.8 },
              ]}>
              {loading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ActivityIndicator size="small" color="#fff" />
                  <Text style={[styles.continueText, { marginLeft: scale(8) }]}>
                    Please wait...
                  </Text>
                </View>
              ) : (
                <Text style={styles.continueText}>Continue</Text>
              )}
            </TouchableOpacity>

            <View style={styles.orContainer}>
              <View style={styles.line} />
              <Text style={styles.orText}>Or</Text>
              <View style={styles.line} />
            </View>

            <TouchableOpacity
              style={[
                styles.googleButton,
                (loading || googleLoading) && { opacity: 0.7 },
              ]}
              onPress={googleLogin}
              disabled={loading || googleLoading}
              activeOpacity={0.9}>
              {googleLoading ? (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <ActivityIndicator size="small" color={GOLD} />
                  <Text style={[styles.googleButtonText, { marginLeft: scale(8) }]}>
                    Signing in...
                  </Text>
                </View>
              ) : (
                <>
                  <Image
                    source={{ uri: 'https://www.google.com/favicon.ico' }}
                    style={styles.googleIcon}
                  />
                  <Text style={styles.googleButtonText}>
                    Continue with Google
                  </Text>
                </>
              )}
            </TouchableOpacity>

            <Text style={styles.terms}>
              By signing up, you agree to our{' '}
              <Text style={styles.termsLink}>Terms</Text> &{' '}
              <Text style={styles.termsLink}>Privacy</Text>
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// ---------- STYLES ----------
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(24),
    alignItems: 'center',
  },
  header: {
    alignItems: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(18),
  },
  logo: { width: scale(92), height: scale(92), resizeMode: 'contain' },

  title: {
    fontSize: RFValue(22),
    fontWeight: '800',
    color: '#222',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: verticalScale(6),
    fontSize: RFValue(11),
    color: 'rgba(108,114,120,1)',
    fontWeight: '500',
    textAlign: 'center',
    marginBottom: verticalScale(18),
  },

  segmentWrap: {
    width: '100%',
    backgroundColor: GOLD,
    borderRadius: moderateScale(28),
    padding: moderateScale(4),
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: verticalScale(16),
  },
  segmentBtn: {
    flex: 1,
    height: verticalScale(34),
    borderRadius: moderateScale(26),
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentBtnActive: { backgroundColor: '#fff', borderWidth: 1, borderColor: GOLD },
  segmentText: { fontSize: RFValue(11), fontWeight: '600', color: '#fff' },
  segmentTextActive: { color: GOLD },

  label: {
    fontSize: RFValue(12),
    color: '#000',
    fontWeight: '500',
    marginBottom: verticalScale(6),
  },

  inputWrap: {
    width: '100%',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: moderateScale(12),
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: verticalScale(14),
  },

  inputField: {
    flex: 1,
    paddingVertical: moderateScale(11),
    fontSize: RFValue(14),
    color: GOLD,
    backgroundColor: 'transparent',
  },

  rightIcon: { width: scale(34), alignItems: 'center', justifyContent: 'center' },
  rightIconBtn: {
    width: scale(40),
    height: verticalScale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },

  rememberForgotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
  },
  rememberRow: { flexDirection: 'row', alignItems: 'center' },
  checkbox: {
    width: scale(14),
    height: scale(14),
    borderWidth: 1.6,
    borderColor: '#999',
    borderRadius: moderateScale(3),
    marginRight: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  checkboxChecked: { backgroundColor: GOLD, borderColor: GOLD },
  rememberText: { fontSize: RFValue(11.5), color: '#666', fontWeight: '500' },
  forgotText: { fontSize: RFValue(11.5), color: GOLD, fontWeight: '600' },

  continueBtn: {
    marginTop: verticalScale(14),
    width: '100%',
    backgroundColor: GOLD,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  continueText: { color: '#fff', fontSize: RFValue(14), fontWeight: '700' },

  orContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: verticalScale(16),
  },
  line: { flex: 1, height: 1, backgroundColor: '#ccc' },
  orText: {
    marginHorizontal: scale(10),
    fontSize: RFValue(12),
    fontWeight: '500',
    color: '#6C7278',
  },

  googleButton: {
    flexDirection: 'row',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: BORDER,
    paddingVertical: moderateScale(12),
    paddingHorizontal: moderateScale(16),
    alignItems: 'center',
    justifyContent: 'center',
    width: '100%',
    backgroundColor: '#fff',
  },
  googleIcon: { width: scale(24), height: scale(24), marginRight: scale(10) },
  googleButtonText: { fontSize: RFValue(14), color: '#333', fontWeight: '500' },

  terms: {
    marginTop: verticalScale(14),
    fontSize: moderateScale(10),
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },
  termsLink: { color: GOLD, fontWeight: '600' },
});
