// Signuppassword.js - UPDATED WITH GOOGLE USER SET PASSWORD FLOW (NO OTP)
// ✅ Normal signup => Password → SignupProfile → MPIN → Home
// ✅ Google user (skipProfile=true) => Password → set-password API → login → Home

import React, {useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  StatusBar,
  TextInput,
  Image,
  Platform,
  KeyboardAvoidingView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';
import {scale, verticalScale, moderateScale} from 'react-native-size-matters';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';

import {
  ViewIcon,
  ViewOffSlashIcon,
  MessageQuestionIcon,
  CheckmarkCircle01Icon,
  InformationCircleIcon,
} from '@hugeicons/core-free-icons';
import {HugeiconsIcon} from '@hugeicons/react-native';

import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';
import {IMAGES} from '../../src/utils/constants/images';
import {AppContext} from '../ContextApi';
import CookieManager from '@react-native-cookies/cookies';
import AsyncStorage from '@react-native-async-storage/async-storage';

const GOLD = '#C19945';

// ---------------- LOG HELPERS ----------------
const now = () => new Date().toISOString().slice(11, 19);
const log = (...args) => console.log(`[${now()}]`, ...args);

const maskIdentifier = (v = '') => {
  const s = String(v);
  if (!s) return '';
  if (s.includes('@')) {
    const [u, d] = s.split('@');
    const uu = u.length <= 2 ? '*'.repeat(u.length) : `${u[0]}***${u[u.length - 1]}`;
    return `${uu}@${d}`;
  }
  const digits = s.replace(/\D/g, '');
  if (digits.length < 4) return s;
  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
};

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
    return {raw: text};
  }
};

// ---------------- PASSWORD VALIDATION ----------------
const getRules = (pwd = '') => {
  const length8 = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /\d/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);
  return {length8, hasUpper, hasLower, hasNumber, hasSpecial};
};

const firstPasswordError = (rules) => {
  if (!rules.length8) return 'Minimum 8 characters required';
  if (!rules.hasUpper) return 'Add at least one uppercase letter';
  if (!rules.hasLower) return 'Add at least one lowercase letter';
  if (!rules.hasNumber) return 'Add at least one number';
  if (!rules.hasSpecial) return 'Add at least one special character';
  return '';
};

const strengthFromRules = (rules) => {
  const score =
    (rules.length8 ? 1 : 0) +
    (rules.hasUpper ? 1 : 0) +
    (rules.hasLower ? 1 : 0) +
    (rules.hasNumber ? 1 : 0) +
    (rules.hasSpecial ? 1 : 0);

  if (score <= 1) return {label: 'Very Weak', color: 'rgba(213, 18, 18, 1)', level: 1};
  if (score === 2) return {label: 'Weak', color: 'rgba(247, 99, 12, 0.97)', level: 2};
  if (score === 3) return {label: 'Medium', color: 'rgba(244, 196, 48, 1)', level: 3};
  if (score === 4) return {label: 'Strong', color: 'rgba(10, 128, 14, 0.76)', level: 4};
  return {label: 'Very Strong', color: 'rgba(85, 59, 255, 1)', level: 5};
};

// =================== SCREEN ===================
export default function Signuppassword() {
  const navigation = useNavigation();
  const route = useRoute();
  const scrollRef = useRef(null);
  const {BACKEND_URL, setUserData} = useContext(AppContext);

  const BASE_URL = useMemo(() => ensureHttps(BACKEND_URL), [BACKEND_URL]);
  const API_ROOT = useMemo(
    () => (BASE_URL ? `${BASE_URL}/api/sunduk-service` : ''),
    [BASE_URL],
  );

  // params from LoginFlow or Loginverifyotp
  const mode = route?.params?.mode ?? 'mobile';
  const signupMode = route?.params?.signupMode ?? mode;
  const phoneNumber = route?.params?.phoneNumber ?? '';
  const email = route?.params?.email ?? '';
  const nextProfileScreen = route?.params?.nextProfileScreen ?? 'SignupProfile';
  
  // ✅ Google user flow flags
  const skipProfile = route?.params?.skipProfile ?? false;
  const googleUserSetPassword = route?.params?.googleUserSetPassword ?? false;

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touchedPass, setTouchedPass] = useState(false);
  const [touchedConfirm, setTouchedConfirm] = useState(false);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    log('🟡 Signuppassword opened');
    log('route.params =>', {
      mode,
      signupMode,
      phoneNumber: maskIdentifier(phoneNumber),
      email: maskIdentifier(email),
      nextProfileScreen,
      skipProfile,
      googleUserSetPassword,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rules = useMemo(() => getRules(password), [password]);
  const strength = useMemo(() => strengthFromRules(rules), [rules]);

  const passError = useMemo(() => {
    if (!touchedPass) return '';
    return firstPasswordError(rules);
  }, [touchedPass, rules]);

  const confirmError = useMemo(() => {
    if (!touchedConfirm) return '';
    if (!confirm) return '';
    if (confirm !== password) return 'Password & Confirm password does not match';
    return '';
  }, [touchedConfirm, confirm, password]);

  const allValid = useMemo(() => {
    const ok = firstPasswordError(rules) === '';
    const match = password.length > 0 && confirm.length > 0 && password === confirm;
    return ok && match;
  }, [rules, password, confirm]);

  const scrollToConfirmArea = () => {
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd?.({animated: true});
    });
  };

  const postJson = async (endpoint, body) => {
    if (!API_ROOT) throw new Error('BACKEND_URL missing');


    const url = `${API_ROOT}/${endpoint}`;

    const bodyForLog = {...body};
    if (bodyForLog.password) {
      bodyForLog.password = `*** (len=${String(bodyForLog.password).length})`;
    }
    if (bodyForLog.phoneNumber) {
      bodyForLog.phoneNumber = maskIdentifier(bodyForLog.phoneNumber);
    }
    if (bodyForLog.email) {
      bodyForLog.email = maskIdentifier(bodyForLog.email);
    }

    log('📤 API POST =>', url);
    log('📦 BODY =>', bodyForLog);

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

    log('📥 API RES <=', url, 'STATUS:', res.status);
    log('📋 DATA <=', data);

    if (!res.ok) {
      const msg = data?.message || `Request failed (${res.status})`;
      throw new Error(msg);
    }
    return data;
  };

  const navigateHome = () => {
    log('➡️ NAV => Home');
    navigation.reset({
      index: 0,
      routes: [
        {
          name: 'MainTabs',
          params: {screen: 'Home', params: {screen: 'HomeScreen'}},
        },
      ],
    });
  };

const onSave = async () => {
  if (!allValid || loading) {
    log('❌ onSave blocked => allValid=false or loading');
    return;
  }

  // ✅ GOOGLE USER FLOW: Set password and go to Home (NO OTP, NO Profile)
  if (skipProfile || googleUserSetPassword) {
    log('🔵 Google User => Set password via signup-complete and go to Home');

    try {
      setLoading(true);

      const identifier = mode === 'email' ? email : phoneNumber;

      // ✅ Build signup-complete payload
      const signupCompleteBody = mode === 'email'
        ? {
            email,
            password,
            // Add other required fields if needed by backend
            fullName: '', // Can be empty for Google user
            phoneNumber: '', // Can be empty for email mode
            userRequestType:"SIGNUP_COMPLETE"
          }
        : {
            phoneNumber,
            password,
            // Add other required fields if needed by backend
            fullName: '', // Can be empty for Google user
            email: '', // Can be empty for mobile mode
            userRequestType:"SIGNUP_COMPLETE"
          };

      // ✅ Step 1: Call signup-complete to set password for Google user
      log('📝 Step 1: Calling signup-complete to set password');
      await postJson('user', signupCompleteBody);
      log('✅ Password set successfully via signup-complete');

      // ✅ Step 2: Login with the new password
      const loginBody = mode === 'email'
        ? {email, password,userRequestType:"LOGIN"}
        : {phoneNumber, password,userRequestType:"LOGIN"};

      log('🔐 Step 2: Auto-login with new password');
      await postJson('user', loginBody);

      // ✅ Step 3: Get user data from cookies
      const cookies = await CookieManager.get(BASE_URL);
      const uuid = cookies?.user_uuid?.value || '';

      log('🍪 Cookies =>', cookies);
      log('📌 UUID =>', uuid);

      if (!uuid) {
        throw new Error('user_uuid cookie missing after login');
      }

      const userObj = {
        uuid,
        isMpinCreated: true, // Google user already completed profile
        phoneNumber: phoneNumber || '',
        email: email || '',
        fullName: '',
      };

      setUserData?.(userObj);
      await AsyncStorage.setItem('userData', JSON.stringify(userObj));

      log('✅ Google user password set & logged in, navigating to Home');
      navigateHome();

    } catch (e) {
      log('❌ Google user set-password error =>', e?.message);
      Alert.alert('Error', e?.message || 'Failed to set password. Please try again.');
    } finally {
      setLoading(false);
    }
    return;
  }

  // ✅ NORMAL SIGNUP FLOW: Go to SignupProfile
  log('📝 Normal signup => Navigating to SignupProfile', {
    nextProfileScreen,
    signupMode,
    phoneNumber: maskIdentifier(phoneNumber),
    email: maskIdentifier(email),
    passwordLen: String(password).length,
  });

  navigation.replace(nextProfileScreen, {
    fromSignup: true,
    signupMode,
    phoneNumber,
    email,
    password,
  });
};
  const logoSource = {uri: IMAGES.sunduqlogo};

  // ✅ Dynamic button text and subtitle based on flow
  const buttonText = (skipProfile || googleUserSetPassword) 
    ? 'Set Password & Login' 
    : 'Create Account';
    
  const subtitleText = googleUserSetPassword 
    ? 'Set a password to login manually with your email/phone.'
    : 'Set a strong password to keep your account safe.';
    
  const identifierLabel = googleUserSetPassword 
    ? 'Setting password for:' 
    : 'Creating account for:';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? verticalScale(70) : 0}>
        <CommonHeader
          navigation={navigation}
          title={googleUserSetPassword ? 'Set Password' : 'Security'}
          rightIcon={MessageQuestionIcon}
        />

        <KeyboardAwareScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid
          extraScrollHeight={verticalScale(110)}
          showsVerticalScrollIndicator={false}>

          <View style={styles.logoWrap}>
            <Image source={logoSource} style={styles.logo} />
          </View>

          <Text style={styles.mainTitle}>
            {googleUserSetPassword ? 'Set Your Password' : 'Set New Password'}
          </Text>
          <Text style={styles.subText}>{subtitleText}</Text>

          <Text style={styles.identifierText}>
            {identifierLabel}{' '}
            <Text style={styles.identifierValue}>
              {mode === 'mobile' ? phoneNumber : email}
            </Text>
          </Text>

          {/* Password */}
          <View style={{width: '100%', marginTop: verticalScale(10)}}>
            <Text style={styles.label}>Password</Text>

            <View style={[styles.inputWrap, passError ? styles.inputError : styles.inputNormal]}>
              <TextInput
                style={styles.inputField}
                value={password}
                onFocus={() => {
                  requestAnimationFrame(() => {
                    scrollRef.current?.scrollToPosition?.(0, 0, true);
                  });
                }}
                onChangeText={(t) => {
                  if (!touchedPass) setTouchedPass(true);
                  setPassword(t);
                }}
                secureTextEntry={!showPass}
                placeholder="Enter your Password"
                placeholderTextColor="#C1994566"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowPass((s) => !s)}
                style={styles.eyeBtn}>
                <HugeiconsIcon
                  icon={showPass ? ViewIcon : ViewOffSlashIcon}
                  size={moderateScale(22)}
                  color={GOLD}
                />
              </TouchableOpacity>
            </View>

            {!!passError && <Text style={styles.errorText}>{passError}</Text>}

            {/* Requirements card */}
            <View style={styles.rulesCard}>
              <View style={styles.rulesTopRow}>
                <View style={styles.rulesTopLeft}>
                  <View style={styles.bullet}>
                    {rules.length8 ? (
                      <HugeiconsIcon
                        icon={CheckmarkCircle01Icon}
                        size={15}
                        color="rgba(10, 128, 14, 0.76)"
                        strokeWidth={3}
                      />
                    ) : (
                      <HugeiconsIcon
                        icon={InformationCircleIcon}
                        size={15}
                        color="rgba(0, 0, 0, 0.46)"
                        strokeWidth={3}
                      />
                    )}
                  </View>
                  <Text style={[styles.rulesTitle, rules.length8 && styles.cutText]}>
                    Must have at least 8 characters.
                  </Text>
                </View>

                {touchedPass && password.length > 0 ? (
                  <Text style={[styles.strengthText, {color: strength.color}]}>
                    {strength.label}
                  </Text>
                ) : (
                  <View style={{width: scale(70)}} />
                )}
              </View>

              <View style={styles.strengthBar}>
                {[1, 2, 3, 4, 5].map((i) => (
                  <View
                    key={i}
                    style={[
                      styles.strengthSeg,
                      {
                        backgroundColor:
                          touchedPass && password.length > 0 && i <= strength.level
                            ? strength.color
                            : '#E6E6E6',
                      },
                    ]}
                  />
                ))}
              </View>

              <View style={styles.rulesGrid}>
                <RuleItem ok={rules.hasNumber} text="Minimum number: at least one" />
                <RuleItem ok={rules.hasSpecial} text="A Special symbol at least one" />
                <RuleItem ok={rules.hasUpper} text="Uppercase letter at least one" />
                <RuleItem ok={rules.hasLower} text="Lowercase letter at least one" />
              </View>
            </View>
          </View>

          {/* Confirm */}
          <View style={{width: '100%', marginTop: verticalScale(14)}}>
            <Text style={styles.label}>Confirm Password</Text>

            <View style={[styles.inputWrap, confirmError ? styles.inputError : styles.inputNormal]}>
              <TextInput
                style={styles.inputField}
                value={confirm}
                onFocus={scrollToConfirmArea}
                onChangeText={(t) => {
                  if (!touchedConfirm) setTouchedConfirm(true);
                  setConfirm(t);
                }}
                secureTextEntry={!showConfirm}
                placeholder="Confirm your Password"
                placeholderTextColor="#C1994566"
                autoCapitalize="none"
                autoCorrect={false}
              />

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowConfirm((s) => !s)}
                style={styles.eyeBtn}>
                <HugeiconsIcon
                  icon={showConfirm ? ViewIcon : ViewOffSlashIcon}
                  size={moderateScale(22)}
                  color={GOLD}
                />
              </TouchableOpacity>
            </View>

            {!!confirmError && <Text style={styles.errorText}>{confirmError}</Text>}
          </View>

          {/* Save */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onSave}
            disabled={!allValid || loading}
            style={[styles.saveBtn, (!allValid || loading) && styles.saveBtnDisabled]}>
            {loading ? (
              <View style={styles.loadingRow}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={[styles.saveText, {marginLeft: scale(8)}]}>
                  Please wait...
                </Text>
              </View>
            ) : (
              <Text style={[styles.saveText, !allValid && styles.saveTextDisabled]}>
                {buttonText}
              </Text>
            )}
          </TouchableOpacity>
        </KeyboardAwareScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function RuleItem({ok, text}) {
  return (
    <View style={styles.ruleItem}>
      <View style={styles.bullet}>
        {ok ? (
          <HugeiconsIcon
            icon={CheckmarkCircle01Icon}
            size={15}
            color="rgba(10, 128, 14, 0.76)"
            strokeWidth={3}
          />
        ) : (
          <HugeiconsIcon
            icon={InformationCircleIcon}
            size={15}
            color="rgba(0, 0, 0, 0.46)"
            strokeWidth={3}
          />
        )}
      </View>
      <Text style={[styles.ruleText, ok && styles.cutText]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  content: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(26),
    alignItems: 'center',
  },

  logoWrap: {alignItems: 'center', marginTop: verticalScale(6), marginBottom: verticalScale(12)},
  logo: {width: scale(92), height: scale(92), resizeMode: 'contain'},

  mainTitle: {fontSize: RFValue(20), fontWeight: '800', color: '#222', textAlign: 'center'},
  subText: {marginTop: verticalScale(6), fontSize: RFValue(10.8), color: '#8E8E93', fontWeight: '500', textAlign: 'center'},

  identifierText: {marginTop: verticalScale(8), fontSize: RFValue(11), color: '#666', fontWeight: '500', textAlign: 'center'},
  identifierValue: {color: GOLD, fontWeight: '700'},

  label: {fontSize: RFValue(12), color: '#000', fontWeight: '500', marginBottom: verticalScale(6)},

  inputWrap: {
    width: '100%',
    borderRadius: moderateScale(12),
    paddingHorizontal: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  inputNormal: {borderWidth: 1, borderColor: '#C199454D'},
  inputError: {borderWidth: 1.2, borderColor: '#E53935'},

  inputField: {
    flex: 1,
    fontSize: RFValue(14),
    color: GOLD,
    fontFamily: 'Poppins-Regular',
    paddingVertical: moderateScale(11),
    paddingHorizontal: verticalScale(10),
  },

  eyeBtn: {width: scale(40), height: verticalScale(40), alignItems: 'center', justifyContent: 'center'},

  rulesCard: {
    marginTop: verticalScale(10),
    borderWidth: 1,
    borderColor: '#F1E3C7',
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
    backgroundColor: '#fff',
  },

  rulesTopRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  rulesTopLeft: {flexDirection: 'row', alignItems: 'center', gap: scale(6)},
  rulesTitle: {fontSize: RFValue(10.8), fontWeight: '700', color: '#222'},

  cutText: {textDecorationLine: 'line-through', textDecorationColor: '#BDBDBD', color: '#BDBDBD'},

  strengthText: {fontSize: RFValue(10.8), fontWeight: '700'},
  strengthBar: {flexDirection: 'row', gap: scale(8), marginTop: verticalScale(8), marginBottom: verticalScale(10)},
  strengthSeg: {flex: 1, height: verticalScale(3), borderRadius: 10},

  rulesGrid: {flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: verticalScale(8)},
  ruleItem: {width: '48%', flexDirection: 'row', alignItems: 'center', gap: scale(4)},
  bullet: {width: scale(16), height: scale(16), alignItems: 'center', justifyContent: 'center'},
  ruleText: {fontSize: RFValue(9.2), color: '#8E8E93', fontWeight: '500', flexShrink: 1},

  errorText: {marginTop: verticalScale(4), fontSize: RFValue(11), fontWeight: '500', color: '#E53935', marginLeft: moderateScale(3)},

  saveBtn: {marginTop: verticalScale(18), width: '100%', backgroundColor: GOLD, borderRadius: moderateScale(12), paddingVertical: moderateScale(14), alignItems: 'center'},
  saveBtnDisabled: {backgroundColor: '#E8D7B0'},
  saveText: {color: '#fff', fontSize: RFValue(14), fontWeight: '800'},
  saveTextDisabled: {color: '#FFFFFF', opacity: 0.8},

  loadingRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center'},
});