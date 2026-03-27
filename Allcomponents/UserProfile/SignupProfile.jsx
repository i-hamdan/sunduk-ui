// SignupProfile.js - FINAL VERSION WITH OTP VERIFICATION ENABLED
// ✅ OTP Verification ACTIVE
// ✅ Auto-verified based on signup mode (email/phone)
// ✅ Gets UUID from route params (Google login) OR cookies (manual login)
// ✅ Uses /user for Google users

import React, {useContext, useEffect, useMemo, useRef, useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  StatusBar,
  Alert,
  Modal,
  FlatList,
  Pressable,
  Image,
  ActivityIndicator,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {RFValue} from 'react-native-responsive-fontsize';
import {SafeAreaView} from 'react-native-safe-area-context';
import DateTimePicker from '@react-native-community/datetimepicker';
import CookieManager from '@react-native-cookies/cookies';
import AsyncStorage from '@react-native-async-storage/async-storage';

import {HugeiconsIcon} from '@hugeicons/react-native';
import {
  EditUser02Icon,
  Calendar03Icon,
  CheckmarkCircle01Icon,
  MessageQuestionIcon,
} from '@hugeicons/core-free-icons';

import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';
import {AppContext} from '../ContextApi';

const GOLD = '#C19945';
const BORDER = '#E6D7B8';
const PLACEHOLDER = '#C19945A6';
const MUTED = '#00000075';
const SOFT_BTN = '#E8D7B0';

// ---------------- LOGS ----------------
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

const safeParse = (text) => {
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    return {raw: text};
  }
};

// ---------------- STATIC LIST ----------------
const COUNTRIES = [
  {code: 'IN', label: 'India'},
  {code: 'AE', label: 'United Arab Emirates'},
  {code: 'SA', label: 'Saudi Arabia'},
  {code: 'US', label: 'United States'},
];

const CITIES_BY_COUNTRY = {
  IN: ['Mumbai', 'Delhi', 'Bhopal', 'Indore', 'Pune'],
  AE: ['Dubai', 'Abu Dhabi', 'Sharjah'],
  SA: ['Riyadh', 'Jeddah', 'Dammam'],
  US: ['New York', 'Chicago', 'San Francisco'],
};

// ---------------- HELPERS ----------------
const ensureHttps = (hostOrUrl = '') => {
  let v = String(hostOrUrl).trim();
  if (!v) return '';
  v = v.replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  return v;
};

const last10Digits = (text = '') => {
  let d = String(text).replace(/\D/g, '');
  if (d.length > 10) d = d.slice(-10);
  return d;
};

const toE164IN = (phoneRaw = '') => {
  const d = last10Digits(phoneRaw);
  return d.length === 10 ? `+91${d}` : String(phoneRaw || '');
};

const isValidEmail = (v = '') =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v).trim());

const formatDDMMYYYY = (date) => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
};

const toYYYYMMDD = (date) => {
  if (!date) return '';
  const d = date instanceof Date ? date : new Date(date);
  if (isNaN(d.getTime())) return '';
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const getInitials = (name = '') => {
  const parts = String(name).trim().split(' ').filter(Boolean);
  const first = parts[0]?.[0]?.toUpperCase() || '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : '';
  return (first + last) || 'U';
};

const pad2 = (n) => (n < 10 ? `0${n}` : `${n}`);
const formatMMSS = (total) => {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${pad2(m)}:${pad2(s)}`;
};

// ---------------- UI ----------------
const Chip = ({text, variant = 'verified', onPress}) => {
  const action = variant === 'action';
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      disabled={!onPress}
      onPress={onPress}
      style={[styles.chip, action ? styles.chipAction : styles.chipVerified]}>
      <Text style={[styles.chipText, action ? styles.chipTextAction : styles.chipTextVerified]}>
        {text}
      </Text>
    </TouchableOpacity>
  );
};

const PickerModal = ({visible, title, items, onSelect, onClose}) => (
  <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
    <Pressable style={styles.modalBackdrop} onPress={onClose} />
    <View style={styles.modalSheet}>
      <Text style={styles.modalTitle}>{title}</Text>
      <FlatList
        data={items}
        keyExtractor={(it, idx) => (typeof it === 'string' ? `${it}_${idx}` : it.code)}
        renderItem={({item}) => {
          const label = typeof item === 'string' ? item : item.label;
          return (
            <TouchableOpacity onPress={() => onSelect(item)} style={styles.modalItem}>
              <Text style={styles.modalItemText}>{label}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  </Modal>
);

// ================= COMPONENT =================
export default function SignupProfile({navigation, route}) {
  const {setUserData, BACKEND_URL, userData} = useContext(AppContext);

  const BASE_URL = useMemo(() => ensureHttps(BACKEND_URL), [BACKEND_URL]);
  const API_ROOT = useMemo(
    () => (BASE_URL ? `${BASE_URL}/api/sunduk-service` : ''),
    [BASE_URL],
  );

  // Detect Google User
  const fromGoogleLogin = route?.params?.fromGoogleLogin ?? false;
  const googleUser = route?.params?.googleUser ?? false;
  const isMpinCreatedFromGoogle = route?.params?.isMpinCreated ?? false;
  
  // Get UUID from route params (for Google login)
  const uuidFromRoute = route?.params?.uuid ?? '';

  const signupModeParam = route?.params?.signupMode;
  const phoneNumberFromRoute = toE164IN(route?.params?.phoneNumber || '');
  const emailFromRoute = String(route?.params?.email || '').trim().toLowerCase();
  const signupPassword = route?.params?.password || '';
  const fullNameFromRoute = route?.params?.fullName || '';

  const inferredSignupMode =
    signupModeParam || (emailFromRoute && !phoneNumberFromRoute ? 'email' : 'mobile');

  const signupMode = inferredSignupMode;

  // ✅ AUTO-SET VERIFICATION BASED ON SIGNUP MODE
  // Email signup => email already verified
  // Phone signup => phone already verified
  // Google login => email already verified
  const [emailVerified, setEmailVerified] = useState(
    signupMode === 'email' || fromGoogleLogin
  );
  const [phoneVerified, setPhoneVerified] = useState(
    signupMode === 'mobile'
  );

  const [activeField, setActiveField] = useState(null);
  const inputRefs = useRef({});

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [countryModal, setCountryModal] = useState(false);
  const [cityModal, setCityModal] = useState(false);

  const [loading, setLoading] = useState(false);

  const [userInfo, setUserInfo] = useState({
    fullName: fullNameFromRoute,
    dob: '',
    email: emailFromRoute,
    mobile: phoneNumberFromRoute,
    address: '',
    country: '',
    countryCode: '',
    city: '',
    profilePhoto: '',
  });

  // ====== OTP Modal state ======
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpTarget, setOtpTarget] = useState(null);
  const [otpIdentifier, setOtpIdentifier] = useState('');
  const [otpValue, setOtpValue] = useState('');
  const [otpSeconds, setOtpSeconds] = useState(56);
  const [otpLoading, setOtpLoading] = useState(false);

  const otpCanResend = otpSeconds === 0;

  useEffect(() => {
    log('🟡 SignupProfile opened');
    log('fromGoogleLogin =>', fromGoogleLogin);
    log('googleUser =>', googleUser);
    log('isMpinCreatedFromGoogle =>', isMpinCreatedFromGoogle);
    log('uuidFromRoute =>', uuidFromRoute);
    log('signupMode =>', signupMode);
    log('route.email =>', maskIdentifier(emailFromRoute));
    log('route.phone =>', maskIdentifier(phoneNumberFromRoute));
    log('fullNameFromRoute =>', fullNameFromRoute);
    log('passwordLen =>', String(signupPassword || '').length);
    log('emailVerified init =>', signupMode === 'email' || fromGoogleLogin);
    log('phoneVerified init =>', signupMode === 'mobile');
    log('userData from context =>', userData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update fullName if it comes from route params
  useEffect(() => {
    if (fullNameFromRoute && !userInfo.fullName) {
      setUserInfo(prev => ({...prev, fullName: fullNameFromRoute}));
    }
  }, [fullNameFromRoute]);

  useEffect(() => {
    if (!activeField) return;
    const ref = inputRefs.current?.[activeField];
    if (ref?.focus) setTimeout(() => ref.focus(), 80);
  }, [activeField]);

  const cityList = useMemo(() => {
    if (!userInfo.countryCode) return [];
    return CITIES_BY_COUNTRY[userInfo.countryCode] || [];
  }, [userInfo.countryCode]);

  useEffect(() => {
    if (!otpModalVisible) return;
    if (otpSeconds <= 0) return;

    const t = setInterval(() => setOtpSeconds((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [otpModalVisible, otpSeconds]);

  const postJson = async (endpoint, body) => {
    if (!API_ROOT) throw new Error('BACKEND_URL missing');

    const ep = String(endpoint || '').replace(/^\/+/, '');
    const url = `${API_ROOT}/${ep}`;

    const bodyForLog = {...body};
    if (bodyForLog.password)
      bodyForLog.password = `*** (len=${String(bodyForLog.password).length})`;
    if (bodyForLog.phoneNumber) bodyForLog.phoneNumber = maskIdentifier(bodyForLog.phoneNumber);
    if (bodyForLog.email) bodyForLog.email = maskIdentifier(bodyForLog.email);
    if (bodyForLog.otp) bodyForLog.otp = `*** (len=${String(bodyForLog.otp).length})`;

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

  const startEditingField = (fieldKey) => {
    if (fieldKey === 'dob') {
      setShowDatePicker(true);
      return;
    }
    if (fieldKey === 'country') {
      setCountryModal(true);
      return;
    }
    if (fieldKey === 'city') {
      if (!userInfo.countryCode) {
        Alert.alert('Select Country', 'Please select country first');
        return;
      }
      setCityModal(true);
      return;
    }

    setActiveField(fieldKey);
  };

  const onSelectCountry = (c) => {
    setUserInfo((p) => ({...p, country: c.label, countryCode: c.code, city: ''}));
    setCountryModal(false);
  };

  const onSelectCity = (city) => {
    setUserInfo((p) => ({...p, city}));
    setCityModal(false);
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) setUserInfo((p) => ({...p, dob: date}));
  };

  const channelForTarget = (target) => (target === 'email' ? 'EMAIL' : 'SMS');

  const closeOtpModal = () => {
    setOtpModalVisible(false);
    setOtpTarget(null);
    setOtpIdentifier('');
    setOtpValue('');
    setOtpSeconds(56);
  };

  const openOtpModal = ({target, identifier}) => {
    setOtpTarget(target);
    setOtpIdentifier(identifier);
    setOtpValue('');
    setOtpSeconds(56);
    setOtpModalVisible(true);
  };

  const sendOtpNewEndpoint = async ({target, identifier}) => {
    const channel = channelForTarget(target);

    if (target === 'email') {
      await postJson('/user', {
        email: identifier,
        channel,
        identifier,
        userRequestType:"SEND_OTP"
      });
    } else {
      await postJson('/user', {
        phoneNumber: identifier,
        channel,
        identifier,
        userRequestType:"SEND_OTP"
      });
    }
  };

  const verifyOtpNewEndpoint = async ({target, identifier, otp}) => {
    const channel = channelForTarget(target);

    if (target === 'email') {
      await postJson('/user', {
        email: identifier,
        otp: String(otp),
        channel,
        identifier,
        isSignupFlow: 'otpFlag',
        userRequestType:"VERIFY_OTP"
      });
    } else {
      await postJson('/user', {
        phoneNumber: identifier,
        otp: String(otp),
        channel,
        identifier,
        isSignupFlow: 'otpFlag',
        userRequestType:"VERIFY_OTP"
      });
    }
  };

  const startEmailVerification = async () => {
    const em = String(userInfo.email || '').trim().toLowerCase();
    if (!isValidEmail(em)) {
      Alert.alert('Invalid', 'Enter valid email');
      return;
    }
    try {
      setOtpLoading(true);
      await sendOtpNewEndpoint({target: 'email', identifier: em});
      openOtpModal({target: 'email', identifier: em});
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to send email OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const startPhoneVerification = async () => {
    const ph = toE164IN(userInfo.mobile || '');
    if (!ph || last10Digits(ph).length !== 10) {
      Alert.alert('Invalid', 'Enter valid mobile number');
      return;
    }
    try {
      setOtpLoading(true);
      await sendOtpNewEndpoint({target: 'phone', identifier: ph});
      openOtpModal({target: 'phone', identifier: ph});
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to send phone OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const onOtpResend = async () => {
    if (!otpCanResend || otpLoading) return;
    if (!otpTarget || !otpIdentifier) return;

    try {
      setOtpLoading(true);
      await sendOtpNewEndpoint({target: otpTarget, identifier: otpIdentifier});
      setOtpValue('');
      setOtpSeconds(56);
    } catch (e) {
      Alert.alert('Error', e?.message || 'Failed to resend OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  const onOtpVerify = async () => {
    if (otpLoading) return;
    if (!otpTarget || !otpIdentifier) return;
    if (String(otpValue).length !== 6) {
      Alert.alert('Invalid', 'Enter 6 digit OTP');
      return;
    }

    try {
      setOtpLoading(true);

      await verifyOtpNewEndpoint({
        target: otpTarget,
        identifier: otpIdentifier,
        otp: otpValue,
      });

      if (otpTarget === 'email') {
        setEmailVerified(true);
        setUserInfo((p) => ({...p, email: String(otpIdentifier).trim().toLowerCase()}));
      } else {
        setPhoneVerified(true);
        setUserInfo((p) => ({...p, mobile: String(otpIdentifier)}));
      }

      closeOtpModal();
      Alert.alert(
        'Verified',
        `${otpTarget === 'email' ? 'Email' : 'Phone'} verified successfully`,
      );
    } catch (e) {
      Alert.alert('Invalid OTP', e?.message || 'Please try again');
    } finally {
      setOtpLoading(false);
    }
  };

  // Helper function to get UUID from multiple sources
  const getUUID = async () => {
    // Priority 1: From route params (Google login passes this)
    if (uuidFromRoute) {
      log('📌 UUID from route params =>', uuidFromRoute);
      return uuidFromRoute;
    }

    // Priority 2: From context (userData)
    if (userData?.uuid) {
      log('📌 UUID from context =>', userData.uuid);
      return userData.uuid;
    }

    // Priority 3: From AsyncStorage
    try {
      const storedUser = await AsyncStorage.getItem('userData');
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed?.uuid) {
          log('📌 UUID from AsyncStorage =>', parsed.uuid);
          return parsed.uuid;
        }
      }
    } catch (e) {
      log('⚠️ Error reading AsyncStorage =>', e?.message);
    }

    // Priority 4: From cookies (manual login)
    try {
      const cookies = await CookieManager.get(BASE_URL);
      if (cookies?.user_uuid?.value) {
        log('📌 UUID from cookies =>', cookies.user_uuid.value);
        return cookies.user_uuid.value;
      }
    } catch (e) {
      log('⚠️ Error reading cookies =>', e?.message);
    }

    return null;
  };

  const validateAll = () => {
    const fullName = String(userInfo.fullName || '').trim();
    const email = String(userInfo.email || '').trim().toLowerCase();
    const phone = toE164IN(userInfo.mobile || '');
    const address = String(userInfo.address || '').trim();

    if (!fullName) return 'Full Name is required';
    if (!userInfo.dob) return 'DOB is required';
    if (!email || !isValidEmail(email)) return 'Valid Email is required';
    if (!phone || last10Digits(phone).length !== 10) return 'Valid Mobile Number is required';
    if (!address) return 'Address is required';
    if (!userInfo.country) return 'Country is required';
    if (!userInfo.city) return 'City is required';

    // ✅ VERIFICATION CHECKS ENABLED
    if (!emailVerified) return 'Please verify your email';
    if (!phoneVerified) return 'Please verify your phone number';

    return '';
  };

  const onContinue = async () => {
    if (loading) return;

    const err = validateAll();
    if (err) {
      Alert.alert('Required', err);
      return;
    }

    const phoneNumber = toE164IN(userInfo.mobile || phoneNumberFromRoute);
    const emailValue = String(userInfo.email || emailFromRoute || '').trim().toLowerCase();
    const fullNameValue = String(userInfo.fullName || '').trim();

    const profilePayload = {
      fullName: fullNameValue,
      email: emailValue,
      phoneNumber,
      dateOfBirth: toYYYYMMDD(userInfo.dob),
      address: String(userInfo.address || '').trim(),
      city: userInfo.city,
      country: userInfo.country,
      userRequestType:"SIGNUP_COMPLETE"
    };
 log('🔍 DEBUG: userInfo state =>', {
    fullName: userInfo.fullName,
    mobile: userInfo.mobile,
    email: userInfo.email,
    address: userInfo.address,
    dob: userInfo.dob,
    country: userInfo.country,
    city: userInfo.city,
  });
    log('📋 Profile Payload =>', {
      ...profilePayload,
      email: maskIdentifier(profilePayload.email),
      phoneNumber: maskIdentifier(profilePayload.phoneNumber),
    });

    try {
      setLoading(true);

      // ✅ GOOGLE USER FLOW
      if (fromGoogleLogin || googleUser) {
        log('🔵 Google User => Update profile via /user API');

        const uuid = await getUUID();

        if (!uuid) {
          log('❌ UUID not found from any source');
          throw new Error('Session expired. Please login again.');
        }

        log('✅ UUID found =>', uuid);

        const updatePayload = {
          uuid,
          fullName: fullNameValue,
          email: emailValue,
          phoneNumber,
          dateOfBirth: toYYYYMMDD(userInfo.dob),
          address: String(userInfo.address || '').trim(),
          city: userInfo.city,
          country: userInfo.country,
          userRequestType: 'UPDATE',
        };

        log('📤 Sending /user =>', {
          ...updatePayload,
          email: maskIdentifier(updatePayload.email),
          phoneNumber: maskIdentifier(updatePayload.phoneNumber),
        });

        await postJson('user', updatePayload);
        log('✅ Profile updated via user');

        // Build complete user object with ALL data
        const userObj = {
          uuid,
          isMpinCreated: isMpinCreatedFromGoogle,
          phoneNumber: phoneNumber,
          email: emailValue,
          fullName: fullNameValue,
          address: String(userInfo.address || '').trim(),
          city: userInfo.city,
          country: userInfo.country,
          dateOfBirth: toYYYYMMDD(userInfo.dob),
        };

        log('💾 Saving userObj to context & AsyncStorage =>', {
          ...userObj,
          email: maskIdentifier(userObj.email),
          phoneNumber: maskIdentifier(userObj.phoneNumber),
        });

        setUserData?.(userObj);
        await AsyncStorage.setItem('userData', JSON.stringify(userObj));

        log('✅ Google profile updated & saved');

        // Navigate based on isMpinCreated
        if (isMpinCreatedFromGoogle) {
          log('➡️ NAV => Home (MPIN already exists)');
          navigation.reset({
            index: 0,
            routes: [
              {
                name: 'MainTabs',
                params: {screen: 'Home', params: {screen: 'HomeScreen'}},
              },
            ],
          });
        } else {
          log('➡️ NAV => CreateMPINScreen');
          navigation.reset({
            index: 0,
            routes: [{name: 'CreateMPINScreen', params: {fromLogin: true}}],
          });
        }

        return;
      }

      // ✅ MANUAL SIGNUP FLOW
      if (!signupPassword) {
        Alert.alert('Error', 'Password missing. Please go back and set password again.');
        return;
      }

      const signupCompletePayload = {
        ...profilePayload,
        password: signupPassword,
      };

      log('📝 Manual Signup => user');
      await postJson('user', signupCompletePayload);

      const loginBody =
        signupMode === 'email'
          ? {email: emailValue, password: signupPassword, userRequestType: 'LOGIN' }
          : {phoneNumber, password: signupPassword, userRequestType: 'LOGIN' };

      log('🔐 Auto-login after signup');
      await postJson('user', loginBody);

      const cookies = await CookieManager.get(BASE_URL);
      const uuid = cookies?.user_uuid?.value || '';

      if (!uuid) throw new Error('user_uuid cookie missing after login');

      // Try to update user profile
      const updatePayload = {
        uuid,
        fullName: fullNameValue,
        email: emailValue,
        phoneNumber,
        dateOfBirth: toYYYYMMDD(userInfo.dob),
        address: String(userInfo.address || '').trim(),
        city: userInfo.city,
        country: userInfo.country,
        userRequestType: 'UPDATE',
      };

      try {
        log('📝 user UPDATE');
        await postJson('user', updatePayload);
        log('✅ user UPDATE success');
      } catch (e) {
        log('⚠️ user update failed (not fatal) =>', e?.message);
      }

      // Build complete user object with ALL data
      const userObj = {
        uuid,
        isMpinCreated: false,
        phoneNumber: phoneNumber,
        email: emailValue,
        fullName: fullNameValue,
        address: String(userInfo.address || '').trim(),
        city: userInfo.city,
        country: userInfo.country,
        dateOfBirth: toYYYYMMDD(userInfo.dob),
      };

      log('💾 Saving userObj =>', {
        ...userObj,
        email: maskIdentifier(userObj.email),
        phoneNumber: maskIdentifier(userObj.phoneNumber),
      });

      setUserData?.(userObj);
      await AsyncStorage.setItem('userData', JSON.stringify(userObj));

      log('✅ Manual signup success => CreateMPIN');
      navigation.reset({
        index: 0,
        routes: [{name: 'CreateMPINScreen', params: {fromLogin: true}}],
      });

    } catch (e) {
      log('❌ SignupProfile error =>', e?.message);
      Alert.alert('Error', e?.message || 'Failed to complete signup');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Lock rules based on signup mode
  // Email signup => email field locked (already verified)
  // Phone signup => phone field locked (already verified)
  // Google login => email field locked (already verified)
  const lockEmail = (signupMode === 'email' || fromGoogleLogin) && emailVerified;
  const lockPhone = signupMode === 'mobile' && phoneVerified;

  const fields = [
    {
      key: 'fullName',
      label: 'Full Name',
      placeholder: 'Enter full name',
      value: userInfo.fullName,
      onPress: () => startEditingField('fullName'),
      onChangeText: (t) => setUserInfo((p) => ({...p, fullName: t})),
    },
    {
      key: 'dob',
      label: 'DOB',
      placeholder: '__/__/____',
      value: userInfo.dob ? formatDDMMYYYY(userInfo.dob) : '',
      onPress: () => startEditingField('dob'),
      onChangeText: null,
      rightNode: <HugeiconsIcon icon={Calendar03Icon} size={moderateScale(18)} color={GOLD} />,
      editableLock: true,
    },
    {
      key: 'email',
      label: 'Email Address',
      placeholder: 'Enter email',
      value: userInfo.email,
      onPress: () => startEditingField('email'),
      onChangeText: (t) => {
        const v = String(t).trim().toLowerCase();
        setUserInfo((p) => ({...p, email: v}));
      },
      leftNode: (
        <HugeiconsIcon
          icon={CheckmarkCircle01Icon}
          size={moderateScale(16)}
          color={emailVerified ? '#0A800EC2' : '#00000030'}
        />
      ),
      // ✅ Show Verified or Verify button based on verification status
      rightNode: emailVerified ? (
        <Chip text="Verified" />
      ) : (
        <Chip text="Verify" variant="action" onPress={startEmailVerification} />
      ),
      keyboardType: 'email-address',
      editableLock: lockEmail,
    },
    {
      key: 'mobile',
      label: 'Mobile Number',
      placeholder: 'Please tell us your number',
      value: userInfo.mobile,
      onPress: () => startEditingField('mobile'),
      onChangeText: (t) => {
        setUserInfo((p) => ({...p, mobile: t}));
      },
      // ✅ Show Verified or Verify button based on verification status
      rightNode: phoneVerified ? (
        <Chip text="Verified" />
      ) : (
        <Chip text="Verify" variant="action" onPress={startPhoneVerification} />
      ),
      keyboardType: 'phone-pad',
      editableLock: lockPhone,
    },
    {
      key: 'address',
      label: 'Address',
      placeholder: 'Enter your address',
      value: userInfo.address,
      onPress: () => startEditingField('address'),
      onChangeText: (t) => setUserInfo((p) => ({...p, address: t})),
    },
  ];

  const renderField = (f) => {
    const isDob = f.key === 'dob';
    const isLocked = !!f.editableLock;

    const pressDisabled = isLocked && !isDob;

    const editable = !isDob && !isLocked && activeField === f.key;

    return (
      <View key={f.key} style={{marginTop: verticalScale(10)}}>
        <Text style={styles.label}>{f.label}</Text>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={pressDisabled ? undefined : f.onPress}
          style={styles.inputBox}>
          {f.leftNode ? <View style={{marginRight: scale(8)}}>{f.leftNode}</View> : null}

          <TextInput
            ref={(r) => (inputRefs.current[f.key] = r)}
            value={String(f.value ?? '')}
            placeholder={f.placeholder}
            placeholderTextColor={PLACEHOLDER}
            editable={editable}
            onChangeText={f.onChangeText || undefined}
            style={styles.inputText}
            pointerEvents={editable ? 'auto' : 'none'}
            keyboardType={f.keyboardType}
          />

          {f.rightNode ? <View style={styles.rightWrap}>{f.rightNode}</View> : null}
        </TouchableOpacity>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <CommonHeader title="Personal info" navigation={navigation} rightIcon={MessageQuestionIcon} />

      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.profileWrap}>
          <View style={styles.avatar}>
            {userInfo.profilePhoto ? (
              <Image source={{uri: userInfo.profilePhoto}} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarText}>{getInitials(userInfo.fullName)}</Text>
            )}
          </View>

          <TouchableOpacity style={styles.avatarEdit} onPress={() => {}}>
            <HugeiconsIcon icon={EditUser02Icon} size={moderateScale(18)} color="#00000075" />
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <View style={styles.cardHeaderRow}>
            <Text style={styles.cardTitle}>Personal Details</Text>
          </View>

          {fields.map(renderField)}

          <View style={styles.row2}>
            <View style={{flex: 1}}>
              <View style={{marginTop: verticalScale(10)}}>
                <Text style={styles.label}>Country</Text>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => startEditingField('country')}
                  style={styles.inputBox}>
                  <TextInput
                    value={userInfo.country}
                    placeholder="Select Country"
                    placeholderTextColor={PLACEHOLDER}
                    editable={false}
                    pointerEvents="none"
                    style={styles.inputText}
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={{width: scale(12)}} />

            <View style={{flex: 1}}>
              <View style={{marginTop: verticalScale(10)}}>
                <Text style={styles.label}>City</Text>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => startEditingField('city')}
                  style={styles.inputBox}>
                  <TextInput
                    value={userInfo.city}
                    placeholder="Select City"
                    placeholderTextColor={PLACEHOLDER}
                    editable={false}
                    pointerEvents="none"
                    style={styles.inputText}
                  />
                </TouchableOpacity>
              </View>
            </View>
          </View>

          <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.continueBtn, loading && {opacity: 0.7}]}
            onPress={onContinue}>
            {loading ? (
              <View style={{flexDirection: 'row', alignItems: 'center'}}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={[styles.continueText, {marginLeft: scale(8)}]}>Please wait...</Text>
              </View>
            ) : (
              <Text style={styles.continueText}>Continue</Text>
            )}
          </TouchableOpacity>
        </View>

        {showDatePicker && (
          <DateTimePicker
            value={userInfo.dob ? new Date(userInfo.dob) : new Date()}
            mode="date"
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={onDateChange}
            maximumDate={new Date()}
          />
        )}

        <PickerModal
          visible={countryModal}
          title="Select Country"
          items={COUNTRIES}
          onSelect={onSelectCountry}
          onClose={() => setCountryModal(false)}
        />

        <PickerModal
          visible={cityModal}
          title="Select City"
          items={cityList}
          onSelect={(city) => onSelectCity(typeof city === 'string' ? city : city.label)}
          onClose={() => setCityModal(false)}
        />

        {/* ✅ OTP MODAL ACTIVE */}
        <Modal
          visible={otpModalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => {
            if (!otpLoading) closeOtpModal();
          }}>
          <Pressable
            style={styles.otpBackdrop}
            onPress={() => {
              if (!otpLoading) closeOtpModal();
            }}
          />

          <View style={styles.otpSheet}>
            <Text style={styles.otpTitle}>
              Verify {otpTarget === 'email' ? 'Email' : 'Phone'}
            </Text>

            <Text style={styles.otpSub}>Code sent to {maskIdentifier(otpIdentifier)}</Text>

            <Text style={styles.otpTimer}>{formatMMSS(otpSeconds)}</Text>

            <TextInput
              value={otpValue}
              onChangeText={(t) => setOtpValue(String(t).replace(/\D/g, '').slice(0, 6))}
              keyboardType={Platform.OS === 'ios' ? 'number-pad' : 'numeric'}
              placeholder="Enter 6 digit OTP"
              placeholderTextColor={PLACEHOLDER}
              maxLength={6}
              style={styles.otpInput}
            />

            <View style={styles.otpRowBtns}>
              <TouchableOpacity
                activeOpacity={0.9}
                disabled={!otpCanResend || otpLoading}
                onPress={onOtpResend}
                style={[styles.otpBtnOutline, (!otpCanResend || otpLoading) && {opacity: 0.5}]}>
                <Text style={styles.otpBtnOutlineText}>Resend</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                disabled={otpLoading || otpValue.length !== 6}
                onPress={onOtpVerify}
                style={[styles.otpBtnFill, (otpLoading || otpValue.length !== 6) && {opacity: 0.7}]}>
                {otpLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={styles.otpBtnFillText}>Verify</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </ScrollView>
    </SafeAreaView>
  );
}

// ---------------- STYLES ----------------
const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  scroll: {
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    paddingBottom: verticalScale(24),
  },

  profileWrap: {
    alignItems: 'center',
    marginTop: verticalScale(4),
    marginBottom: verticalScale(14),
  },
  avatar: {
    width: scale(72),
    height: scale(72),
    borderRadius: scale(36),
    backgroundColor: GOLD,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {color: '#fff', fontSize: RFValue(18), fontWeight: '700'},
  avatarImg: {
    width: '100%',
    height: '100%',
    borderRadius: scale(36),
    resizeMode: 'cover',
  },
  avatarEdit: {
    position: 'absolute',
    right: scale(122),
    bottom: verticalScale(-2),
    width: scale(26),
    height: scale(26),
    borderRadius: scale(13),
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: BORDER,
    alignItems: 'center',
    justifyContent: 'center',
  },

  card: {
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(14),
    borderWidth: 1,
    borderColor: '#F1E3C7',
    marginBottom: verticalScale(14),
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: '#F1E3C7',
  },
  cardTitle: {fontSize: RFValue(13), fontWeight: '700', color: '#111'},

  label: {
    fontSize: RFValue(11.5),
    color: MUTED,
    fontWeight: '600',
    marginBottom: verticalScale(6),
  },
  inputBox: {
    width: '100%',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: Platform.OS === 'ios' ? verticalScale(10) : verticalScale(0),
    minHeight: verticalScale(40),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  inputText: {
    flex: 1,
    fontSize: RFValue(12),
    color: GOLD,
    fontWeight: '600',
    paddingVertical: Platform.OS === 'ios' ? 0 : verticalScale(10),
  },
  rightWrap: {marginLeft: scale(8)},

  chip: {
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    borderRadius: scale(10),
    borderWidth: 1,
  },
  chipVerified: {borderColor: '#E6F4EA', backgroundColor: '#E6F4EA'},
  chipAction: {borderColor: '#EAD7A8', backgroundColor: '#EAD7A8'},
  chipText: {fontSize: RFValue(9.5), fontWeight: '700'},
  chipTextVerified: {color: '#1E7A3B'},
  chipTextAction: {color: '#6B4E00'},

  row2: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: verticalScale(4),
  },

  continueBtn: {
    marginTop: verticalScale(16),
    backgroundColor: SOFT_BTN,
    borderRadius: scale(10),
    paddingVertical: verticalScale(12),
    alignItems: 'center',
  },
  continueText: {color: '#fff', fontSize: RFValue(12.5), fontWeight: '800'},

  modalBackdrop: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.25)'},
  modalSheet: {
    position: 'absolute',
    left: scale(16),
    right: scale(16),
    top: verticalScale(140),
    backgroundColor: '#fff',
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#F1E3C7',
    padding: scale(12),
    maxHeight: verticalScale(320),
  },
  modalTitle: {
    fontSize: RFValue(12.5),
    fontWeight: '800',
    color: '#111',
    marginBottom: verticalScale(8),
  },
  modalItem: {
    paddingVertical: verticalScale(10),
    borderBottomWidth: 1,
    borderBottomColor: '#F1E3C7',
  },
  modalItemText: {fontSize: RFValue(12), color: GOLD, fontWeight: '700'},

  otpBackdrop: {...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(0,0,0,0.30)'},
  otpSheet: {
    position: 'absolute',
    left: scale(16),
    right: scale(16),
    top: verticalScale(180),
    backgroundColor: '#fff',
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: '#F1E3C7',
    padding: scale(14),
  },
  otpTitle: {fontSize: RFValue(13), fontWeight: '800', color: '#111'},
  otpSub: {marginTop: verticalScale(6), fontSize: RFValue(11), color: '#555', fontWeight: '600'},
  otpTimer: {marginTop: verticalScale(10), fontSize: RFValue(16), color: GOLD, fontWeight: '800'},
  otpInput: {
    marginTop: verticalScale(12),
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: scale(10),
    paddingHorizontal: scale(12),
    paddingVertical: Platform.OS === 'ios' ? verticalScale(10) : verticalScale(8),
    fontSize: RFValue(12.5),
    fontWeight: '700',
    color: GOLD,
  },
  otpRowBtns: {flexDirection: 'row', marginTop: verticalScale(12)},
  otpBtnOutline: {
    flex: 1,
    borderWidth: 1,
    borderColor: GOLD,
    borderRadius: scale(10),
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    marginRight: scale(10),
    backgroundColor: '#fff',
  },
  otpBtnOutlineText: {color: GOLD, fontWeight: '800', fontSize: RFValue(12)},
  otpBtnFill: {
    flex: 1,
    borderRadius: scale(10),
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    backgroundColor: GOLD,
  },
  otpBtnFillText: {color: '#fff', fontWeight: '800', fontSize: RFValue(12)},
});