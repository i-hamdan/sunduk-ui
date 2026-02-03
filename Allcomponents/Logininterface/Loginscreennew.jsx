import React, {useMemo, useState} from 'react';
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
import {useNavigation} from '@react-navigation/native';

import {HugeiconsIcon} from '@hugeicons/react-native';
import {
  ViewIcon,
  ViewOffSlashIcon,
  CheckmarkCircle01Icon,
  Tick02Icon,
} from '@hugeicons/core-free-icons';

// ✅ Remote Images (Nginx / VPS)
// NOTE: agar import path mismatch ho to isko apne project structure ke mutabiq adjust kar lena
import { IMAGES } from '../../src/utils/constants/images';

const GOLD = '#C19945';
const BORDER = '#C199454D';

const isValidPhone = (v = '') => {
  const d = v.replace(/\D/g, '');
  return d.length >= 10; // aapke hisaab se exact 10 bhi kar sakte ho
};

const isValidEmail = (v = '') => {
  const email = v.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

export default function LoginFlow() {
  const navigation = useNavigation();

  const [mode, setMode] = useState('mobile'); // mobile | email
  const [mobile, setMobile] = useState('');
  const [email, setEmail] = useState('');

  const [stepPassword, setStepPassword] = useState(false); // password step show/hide
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  const [rememberMe, setRememberMe] = useState(false);

  const isMobile = mode === 'mobile';
  const identifierValue = isMobile ? mobile : email;

  const identifierValid = useMemo(() => {
    return isMobile ? isValidPhone(mobile) : isValidEmail(email);
  }, [isMobile, mobile, email]);

  const onChangeIdentifier = (text) => {
    // identifier change hoga to password step reset (UX same)
    if (stepPassword) {
      setStepPassword(false);
      setPassword('');
      setShowPass(false);
      setRememberMe(false);
    }
    isMobile ? setMobile(text) : setEmail(text);
  };

  const onContinue = async () => {
    if (!stepPassword) {
      // Step 1 -> Step 2
      if (!identifierValid) return;

      // yahan aap backend se "user exists?" check kar sakte ho
      // const exists = await checkUserExists(identifierValue)
      // if (!exists) navigation.navigate('Signup');
      setStepPassword(true);
      return;
    }

    // Step 2 -> Login submit
    if (!password) return;

    // TODO: API call here
    // await login({ mode, identifier: identifierValue, password, rememberMe })

    // Example navigation
    // navigation.navigate('MainTabs');
  };

  const onGooglePress = () => {
    // TODO: integrate googleLogin (aapke purane Login.js wali)
  };

  // ✅ Remote logo source
  const logoSource = {uri: IMAGES.sunduqlogo};

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled">

          {/* Logo */}
          <View style={styles.header}>
            <Image source={logoSource} style={styles.logo} />
          </View>

          {/* Title */}
          <Text style={styles.title}>Let’s get started</Text>
          <Text style={styles.subtitle}>
            Enter your details to access your account
          </Text>

          {/* Segmented Toggle */}
          <View style={styles.segmentWrap}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setMode('mobile');
                setStepPassword(false);
                setPassword('');
              }}
              style={[styles.segmentBtn, isMobile && styles.segmentBtnActive]}>
              <Text style={[styles.segmentText, isMobile && styles.segmentTextActive]}>
                Mobile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setMode('email');
                setStepPassword(false);
                setPassword('');
              }}
              style={[styles.segmentBtn, !isMobile && styles.segmentBtnActive]}>
              <Text style={[styles.segmentText, !isMobile && styles.segmentTextActive]}>
                Email
              </Text>
            </TouchableOpacity>
          </View>

          <View style={{width: '100%'}}>
            {/* Identifier label */}
            <Text style={styles.label}>{isMobile ? 'Mobile' : 'Email'}</Text>

            {/* Identifier input (+ green tick in step2 like image) */}
            <View style={styles.inputWrap}>
              <TextInput
                style={[styles.inputField, {paddingRight: stepPassword ? scale(40) : 0}]}
                placeholder={isMobile ? 'Enter your mobile number' : 'Enter your email'}
                placeholderTextColor="#C1994566"
                value={identifierValue}
                onChangeText={onChangeIdentifier}
                keyboardType={isMobile ? 'phone-pad' : 'email-address'}
                autoCapitalize="none"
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

            {/* Password section appears after Continue */}
            {stepPassword && (
              <>
                <Text style={[styles.label, {marginTop: verticalScale(10)}]}>
                  Password
                </Text>

                <View style={styles.inputWrap}>
                  <TextInput
                    style={[styles.inputField, {paddingRight: scale(44)}]}
                    value={password}
                    onChangeText={setPassword}
                    secureTextEntry={!showPass}
                    placeholder="Enter your Password"
                    placeholderTextColor="#C1994566"
                    autoCapitalize="none"
                  />

                  <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={() => setShowPass(s => !s)}
                    style={styles.rightIconBtn}>
                    <HugeiconsIcon
                      icon={showPass ? ViewIcon : ViewOffSlashIcon}
                      size={moderateScale(20)}
                      color={GOLD}
                    />
                  </TouchableOpacity>
                </View>

                {/* Remember + Forgot row */}
                <View style={styles.rememberForgotRow}>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => setRememberMe(v => !v)}
                    style={styles.rememberRow}>
                    <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                      {rememberMe && (
                        <HugeiconsIcon icon={Tick02Icon} size={moderateScale(12)} color="#fff" />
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

            {/* Continue */}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={onContinue}
              style={[
                styles.continueBtn,
                (!identifierValid && !stepPassword) && {opacity: 0.6},
                (stepPassword && !password) && {opacity: 0.75},
              ]}>
              <Text style={styles.continueText}>Continue</Text>
            </TouchableOpacity>

            {/* OR */}
            <View style={styles.orRow}>
              <View style={styles.line} />
              <Text style={styles.orText}>Or</Text>
              <View style={styles.line} />
            </View>

            {/* Google */}
            <TouchableOpacity activeOpacity={0.9} style={styles.googleBtn} onPress={onGooglePress}>
              <Image
                source={{uri: 'https://www.google.com/favicon.ico'}}
                style={styles.googleIcon}
              />
              <Text style={styles.googleText}>Continue with Google</Text>
            </TouchableOpacity>

            {/* Terms */}
            <Text style={styles.terms}>
              By signing up, you agree to our{' '}
              <Text style={styles.termsLink}>Terms of usage</Text> &{' '}
              <Text style={styles.termsLink}>Privacy policy</Text>
            </Text>
          </View>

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
    paddingTop: verticalScale(22),
    paddingBottom: verticalScale(24),
    alignItems: 'center',
  },

  header: {
    alignItems: 'center',
    marginTop: verticalScale(10),
    marginBottom: verticalScale(18),
  },
  logo: {
    width: scale(92),
    height: scale(92),
    resizeMode: 'contain',
  },

  title: {
    fontSize: RFValue(22),
    fontWeight: '800',
    color: '#222',
    textAlign: 'center',
  },
  subtitle: {
    marginTop: verticalScale(6),
    fontSize: RFValue(11),
    color: 'rgba(108, 114, 120, 1)',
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
  segmentBtnActive: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: GOLD,
  },
  segmentText: {
    fontSize: RFValue(11),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  segmentTextActive: {
    color: GOLD,
  },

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
    backgroundColor: '#fff',
  },
  rightIcon: {
    width: scale(34),
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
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
  checkboxChecked: {
    backgroundColor: GOLD,
    borderColor: GOLD,
  },
  rememberText: {
    fontSize: RFValue(11.5),
    color: '#666',
    fontWeight: '500',
  },
  forgotText: {
    fontSize: RFValue(11.5),
    color: GOLD,
    fontWeight: '600',
  },

  continueBtn: {
    marginTop: verticalScale(14),
    width: '100%',
    backgroundColor: GOLD,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  continueText: {
    color: '#fff',
    fontSize: RFValue(14),
    fontWeight: '700',
  },

  orRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: verticalScale(18),
  },
  line: {flex: 1, height: 1, backgroundColor: '#E5E5E5'},
  orText: {
    marginHorizontal: scale(10),
    fontSize: RFValue(12),
    fontWeight: '500',
    color: '#6C7278',
  },

  googleBtn: {
    width: '100%',
    flexDirection: 'row',
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: '#E5E5E5',
    paddingVertical: moderateScale(14),
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
  googleIcon: {
    width: scale(22),
    height: scale(22),
    marginRight: scale(10),
  },
  googleText: {
    fontSize: RFValue(13),
    color: '#222',
    fontWeight: '600',
  },

  terms: {
    marginTop: verticalScale(10),
    fontSize: moderateScale(10),
    color: '#666',
    fontWeight: '500',
    textAlign: 'center',
  },
  termsLink: {
    color: GOLD,
    fontWeight: '600',
  },
});