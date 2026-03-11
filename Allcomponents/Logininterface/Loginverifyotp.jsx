// Loginverifyotp.js - UPDATED WITH GOOGLE USER SET PASSWORD FLOW
// ✅ flow: 'signup' => OTP → Signuppassword → SignupProfile → MPIN → Home
// ✅ flow: 'googleUserSetPassword' => OTP → Signuppassword → Home (skip profile)
// ✅ flow: 'verifyEmail' / 'verifyPhone' => OTP → back to SignupProfile

import React, {useContext, useEffect, useMemo, useRef, useState} from 'react';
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
} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';
import {scale, verticalScale, moderateScale} from 'react-native-size-matters';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';

import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';
import {MessageQuestionIcon} from '@hugeicons/core-free-icons';
import {IMAGES} from '../../src/utils/constants/images';
import {AppContext} from '../ContextApi';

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

const safeOtpLog = (otp = '') => {
  const s = String(otp);
  const last2 = s.slice(-2);
  return `len=${s.length}, last2=${last2}`;
};

// ---------------- helpers ----------------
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

const pad2 = n => (n < 10 ? `0${n}` : `${n}`);
const formatMMSS = total => {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${pad2(m)}:${pad2(s)}`;
};

export default function Loginverifyotp() {
  const navigation = useNavigation();
  const route = useRoute();
  const {BACKEND_URL} = useContext(AppContext);

  // flow types:
  // 'signup' => OTP → Signuppassword → SignupProfile
  // 'googleUserSetPassword' => OTP → Signuppassword (skipProfile=true) → Home
  // 'verifyEmail' => OTP → back to SignupProfile (emailVerified true)
  // 'verifyPhone' => OTP → back to SignupProfile (phoneVerified true)
  const flow = route?.params?.flow ?? 'signup';

  const mode = route?.params?.mode ?? 'mobile';
  const identifier = route?.params?.identifier ?? '';
  const initialSeconds = route?.params?.initialSeconds ?? 56;

  const nextProfileScreen = route?.params?.nextProfileScreen ?? 'SignupProfile';
  const returnTo = route?.params?.returnTo ?? 'SignupProfile';
  
  // ✅ NEW: Skip profile for Google user flow
  const skipProfile = route?.params?.skipProfile ?? false;

  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(initialSeconds);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);
  const canResend = seconds === 0;

  const masked = useMemo(() => maskIdentifier(identifier), [identifier]);

  const BASE_URL = useMemo(() => ensureHttps(BACKEND_URL), [BACKEND_URL]);
  const API_ROOT = useMemo(
    () => (BASE_URL ? `${BASE_URL}/api/sunduk-service` : ''),
    [BASE_URL],
  );

  useEffect(() => {
    log('🟡 OTP Screen Opened');
    log('flow =>', flow);
    log('mode =>', mode);
    log('identifier(masked) =>', masked);
    log('initialSeconds =>', initialSeconds);
    log('nextProfileScreen =>', nextProfileScreen);
    log('returnTo =>', returnTo);
    log('skipProfile =>', skipProfile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (seconds <= 0) {
      log('⏱️ Timer finished, resend enabled');
      return;
    }
    const t = setInterval(() => setSeconds(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const postJson = async (endpoint, body) => {
    if (!API_ROOT) throw new Error('BACKEND_URL missing');

    const url = `${API_ROOT}/${endpoint}`;

    const bodyForLog = {...body};
    if (bodyForLog?.otp) bodyForLog.otp = `*** (${safeOtpLog(bodyForLog.otp)})`;
    if (bodyForLog?.identifier) bodyForLog.identifier = maskIdentifier(bodyForLog.identifier);
    if (bodyForLog?.phoneNumber) bodyForLog.phoneNumber = maskIdentifier(bodyForLog.phoneNumber);
    if (bodyForLog?.email) bodyForLog.email = maskIdentifier(bodyForLog.email);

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

  const onChangeOtp = txt => {
    const cleaned = txt.replace(/\D/g, '').slice(0, 6);
    setOtp(cleaned);
    log('✍️ OTP input =>', safeOtpLog(cleaned));
  };

  const onResend = async () => {
    if (!canResend || loading) return;

    
    try {
      setLoading(true);
      log('🔁 Resend pressed');

      const body =
        mode === 'mobile' ? {phoneNumber: identifier,channel: "SMS",} : {email: identifier,channel:"EMAIL",};

      await postJson('signup-initiate', body);

      setOtp('');
      setSeconds(initialSeconds);
      requestAnimationFrame(() => inputRef.current?.focus());

      log('✅ Resend success, timer reset to', initialSeconds);
    } catch (e) {
      log('❌ Resend failed =>', e?.message);
      Alert.alert('Error', e?.message || 'Failed to resend');
    } finally {
      setLoading(false);
    }
  };

  const onContinue = async () => {
    if (otp.length !== 6 || loading) return;

    try {
      setLoading(true);
      log('➡️ Continue pressed');
      log('OTP =>', safeOtpLog(otp));

      const channel = mode === 'email' ? 'EMAIL' : 'SMS';
      log('channel =>', channel);

      await postJson('user', {
        otp: String(otp),
        channel,
        identifier,
        isSignupFlow: 'signupFlag',
        userRequestType:"VERIFY_OTP"

      });

      log('✅ OTP verified');

      // ✅ FLOW: signup => Signuppassword → SignupProfile
      if (flow === 'signup') {
        log('➡️ NAV => Signuppassword (normal signup)');
        navigation.navigate('Signuppassword', {
          mode,
          signupMode: mode,
          phoneNumber: mode === 'mobile' ? identifier : '',
          email: mode === 'email' ? identifier : '',
          nextProfileScreen,
          skipProfile: false,
        });
        return;
      }

      // ✅ FLOW: googleUserSetPassword => Signuppassword → Home (skip profile)
      if (flow === 'googleUserSetPassword') {
        log('➡️ NAV => Signuppassword (Google user, skip profile)');
        navigation.navigate('Signuppassword', {
          mode,
          signupMode: mode,
          phoneNumber: mode === 'mobile' ? identifier : '',
          email: mode === 'email' ? identifier : '',
          nextProfileScreen: 'HomeScreen', // Not actually used
          skipProfile: true, // ✅ Will skip SignupProfile
          googleUserSetPassword: true, // ✅ Flag for password screen
        });
        return;
      }

      // ✅ FLOW: verifyEmail / verifyPhone => back to SignupProfile
      const verifiedTarget = flow === 'verifyEmail' ? 'email' : 'phone';
      log('➡️ Returning to profile =>', returnTo, 'verifiedTarget =>', verifiedTarget);

      navigation.navigate({
        name: returnTo,
        params: {verifiedTarget, verifiedValue: identifier},
        merge: true,
      });

      navigation.goBack();
    } catch (e) {
      log('❌ OTP verify failed =>', e?.message);
      Alert.alert('Invalid OTP', e?.message || 'Please try again');
    } finally {
      setLoading(false);
    }
  };

  const logoSource = {uri: IMAGES.sunduqlogo};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView style={{flex: 1}} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <CommonHeader navigation={navigation} title="Verify OTP" rightIcon={MessageQuestionIcon} />

        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.logoWrap}>
            <Image source={logoSource} style={styles.logo} />
          </View>

          <Text style={styles.mainTitle}>Verification</Text>
          <Text style={styles.subText}>
            Code sent to {masked}.{'\n'}This code will expire on
          </Text>

          <Text style={styles.timer}>{formatMMSS(seconds)}</Text>

          <View style={styles.codeRow}>
            <Text style={styles.codeLabel}>Code</Text>
            <TouchableOpacity onPress={onResend} activeOpacity={0.8} disabled={!canResend || loading}>
              <Text style={[styles.resend, (!canResend || loading) && styles.resendDisabled]}>
                Resend
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity activeOpacity={1} onPress={() => inputRef.current?.focus()} style={styles.otpRow}>
            {[0, 1, 2, 3, 4, 5].map(index => {
              const char = otp[index] ?? '';
              const filled = char !== '';
              return (
                <View key={index} style={[styles.otpCircle, filled ? styles.otpCircleFilled : styles.otpCircleEmpty]}>
                  <Text style={[styles.otpDigit, filled && styles.otpDigitFilled]}>{char}</Text>
                </View>
              );
            })}

            <TextInput
              ref={inputRef}
              value={otp}
              onChangeText={onChangeOtp}
              keyboardType={Platform.OS === 'ios' ? 'number-pad' : 'numeric'}
              maxLength={6}
              autoFocus
              textContentType="oneTimeCode"
              style={styles.hiddenInput}
            />
          </TouchableOpacity>

          <Text style={styles.hint}>Enter the 6 digit OTP we have sent</Text>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onContinue}
            style={[styles.continueBtn, (loading || otp.length !== 6) && {opacity: 0.7}]}>
            <Text style={styles.continueText}>{loading ? 'Please wait...' : 'Continue'}</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},
  content: {
    flexGrow: 1,
    paddingHorizontal: scale(20),
    paddingTop: verticalScale(6),
    paddingBottom: verticalScale(22),
    alignItems: 'center',
  },
  logoWrap: {marginTop: verticalScale(8), marginBottom: verticalScale(14), alignItems: 'center'},
  logo: {width: scale(92), height: scale(92), resizeMode: 'contain'},

  mainTitle: {fontSize: RFValue(20), fontWeight: '800', color: 'black', textAlign: 'center'},
  subText: {marginTop: verticalScale(8), fontSize: RFValue(11), color: 'rgba(108, 114, 120, 1)', fontWeight: '500', textAlign: 'center', lineHeight: RFValue(16)},
  timer: {marginTop: verticalScale(12), fontSize: RFValue(18), fontWeight: '600', color: GOLD},

  codeRow: {width: '100%', marginTop: verticalScale(18), flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between'},
  codeLabel: {fontSize: RFValue(12), fontWeight: '500', color: '#222'},
  resend: {fontSize: RFValue(11), fontWeight: '500', color: GOLD},
  resendDisabled: {opacity: 0.35},

  otpRow: {width: '100%', marginTop: verticalScale(1), flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', position: 'relative'},
  otpCircle: {width: scale(44), height: scale(44), borderRadius: scale(22), alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff'},
  otpCircleEmpty: {borderWidth: 1.5, borderColor: '#E6D7B8'},
  otpCircleFilled: {borderWidth: 2, borderColor: GOLD},
  otpDigit: {fontSize: RFValue(14), fontWeight: '800', color: '#B8B8B8'},
  otpDigitFilled: {color: GOLD},

  hiddenInput: {position: 'absolute', opacity: 0, width: '100%', height: scale(44)},

  hint: {marginTop: verticalScale(10), fontSize: RFValue(10), color: 'rgba(108, 114, 120, 1)', fontWeight: '500', textAlign: 'center'},

  continueBtn: {marginTop: verticalScale(16), width: '100%', backgroundColor: GOLD, borderRadius: moderateScale(12), paddingVertical: moderateScale(12), alignItems: 'center'},
  continueText: {color: '#fff', fontSize: RFValue(14), fontWeight: '800'},
});