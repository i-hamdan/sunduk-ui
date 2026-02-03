import React, {useEffect, useMemo, useRef, useState} from 'react';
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
} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';
import {scale, verticalScale, moderateScale} from 'react-native-size-matters';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation, useRoute} from '@react-navigation/native';

import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';
import {MessageQuestionIcon} from '@hugeicons/core-free-icons';

//   Remote Images (Nginx / VPS)
// NOTE: agar import path mismatch ho to isko apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';

const GOLD = '#C19945';

const pad2 = n => (n < 10 ? `0${n}` : `${n}`);
const formatMMSS = total => {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${pad2(m)}:${pad2(s)}`;
};

const maskPhone = (phone = '') => {
  if (!phone) return '87******54';
  const digits = String(phone).replace(/\D/g, '');
  if (digits.length < 4) return digits;
  return `${digits.slice(0, 2)}******${digits.slice(-2)}`;
};

export default function VerifyOtp() {
  const navigation = useNavigation();
  const route = useRoute();

  // route params optional:
  // phoneNumber, initialSeconds
  const phoneNumber = route?.params?.phoneNumber ?? '8770992654';
  const initialSeconds = route?.params?.initialSeconds ?? 56;

  const [otp, setOtp] = useState('');
  const [seconds, setSeconds] = useState(initialSeconds);

  const inputRef = useRef(null);

  const masked = useMemo(() => maskPhone(phoneNumber), [phoneNumber]);
  const canResend = seconds === 0;

  useEffect(() => {
    if (seconds <= 0) return;
    const t = setInterval(() => setSeconds(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [seconds]);

  const onChangeOtp = txt => {
    const cleaned = txt.replace(/\D/g, '').slice(0, 6);
    setOtp(cleaned);
  };

  const onResend = () => {
    if (!canResend) return;
    // TODO: call resend API here
    setOtp('');
    setSeconds(initialSeconds);
    requestAnimationFrame(() => inputRef.current?.focus());
  };

  const onContinue = () => {
    if (otp.length !== 6) return;
    // TODO: verify API here
    // navigation.navigate('NextScreen');
  };

  const renderCircle = index => {
    const char = otp[index] ?? '';
    const filled = char !== '';
    return (
      <View
        key={index}
        style={[
          styles.otpCircle,
          filled ? styles.otpCircleFilled : styles.otpCircleEmpty,
        ]}>
        <Text style={[styles.otpDigit, filled && styles.otpDigitFilled]}>
          {char}
        </Text>
      </View>
    );
  };

  //   Remote logo
  const logoSource = {uri: IMAGES.sunduqlogo};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <CommonHeader
          navigation={navigation}
          title="Verify OTP"
          rightIcon={MessageQuestionIcon}
        />

        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={styles.logoWrap}>
            <Image source={logoSource} style={styles.logo} />
          </View>

          {/* Text */}
          <Text style={styles.mainTitle}>Phone Verification</Text>
          <Text style={styles.subText}>
            Code sent to {masked}.{'\n'}This code will expire on
          </Text>

          <Text style={styles.timer}>{formatMMSS(seconds)}</Text>

          {/* Code row + Resend */}
          <View style={styles.codeRow}>
            <Text style={styles.codeLabel}>Code</Text>
            <TouchableOpacity onPress={onResend} activeOpacity={0.8}>
              <Text style={[styles.resend, !canResend && styles.resendDisabled]}>
                Resend
              </Text>
            </TouchableOpacity>
          </View>

          {/* OTP Circles */}
          <TouchableOpacity
            activeOpacity={1}
            onPress={() => inputRef.current?.focus()}
            style={styles.otpRow}>
            {[0, 1, 2, 3, 4, 5].map(renderCircle)}

            {/* Hidden input */}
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

          <Text style={styles.hint}>
            Enter the 6 digit OTP we have sent to above number
          </Text>

          {/* Continue */}
          <TouchableOpacity activeOpacity={0.9} onPress={onContinue} style={styles.continueBtn}>
            <Text style={styles.continueText}>Continue</Text>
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

  logoWrap: {
    marginTop: verticalScale(8),
    marginBottom: verticalScale(14),
    alignItems: 'center',
  },
  logo: {
    width: scale(92),
    height: scale(92),
    resizeMode: 'contain',
  },

  mainTitle: {
    fontSize: RFValue(20),
    fontWeight: '800',
    color: 'black',
    textAlign: 'center',
  },
  subText: {
    marginTop: verticalScale(8),
    fontSize: RFValue(11),
    color: 'rgba(108, 114, 120, 1)',
    fontWeight: '500',
    textAlign: 'center',
    lineHeight: RFValue(16),
  },

  timer: {
    marginTop: verticalScale(12),
    fontSize: RFValue(18),
    fontWeight: '600',
    color: GOLD,
  },

  codeRow: {
    width: '100%',
    marginTop: verticalScale(18),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  codeLabel: {
    fontSize: RFValue(12),
    fontWeight: '500',
    color: '#222',
  },
  resend: {
    fontSize: RFValue(11),
    fontWeight: '500',
    color: GOLD,
  },
  resendDisabled: {
    opacity: 0.35,
  },

  otpRow: {
    width: '100%',
    marginTop: verticalScale(1),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'relative',
  },
  otpCircle: {
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  otpCircleEmpty: {
    borderWidth: 1.5,
    borderColor: '#E6D7B8',
  },
  otpCircleFilled: {
    borderWidth: 2,
    borderColor: GOLD,
  },
  otpDigit: {
    fontSize: RFValue(14),
    fontWeight: '800',
    color: '#B8B8B8',
  },
  otpDigitFilled: {
    color: GOLD,
  },

  hiddenInput: {
    position: 'absolute',
    opacity: 0,
    width: '100%',
    height: scale(44),
  },

  hint: {
    marginTop: verticalScale(10),
    fontSize: RFValue(10),
    color: 'rgba(108, 114, 120, 1)',
    fontWeight: '500',
    textAlign: 'center',
  },

  continueBtn: {
    marginTop: verticalScale(16),
    width: '100%',
    backgroundColor: GOLD,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  continueText: {
    color: '#fff',
    fontSize: RFValue(14),
    fontWeight: '800',
  },
});