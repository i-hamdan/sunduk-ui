import React, {useState} from 'react';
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

import sunduklogo from '../../assets/sunduqlogo.png';

const GOLD = '#C19945';
const BORDER = '#C199454D';

const Signup = () => {
  const [mode, setMode] = useState('mobile'); // mobile | email
  const [mobile, setMobile] = useState('8770992654');
  const [email, setEmail] = useState('');

  const isMobile = mode === 'mobile';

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
            <Image
              source={sunduklogo}
              style={styles.logo}
            />
          </View>

          {/* Title */}
          <Text style={styles.title}>Let’s get started</Text>
          <Text style={styles.subtitle}>
            Enter your details to access your account
          </Text>

          {/* Segmented Toggle (GOLD bg + white selected pill) */}
          <View style={styles.segmentWrap}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setMode('mobile')}
              style={[styles.segmentBtn, isMobile && styles.segmentBtnActive]}>
              <Text
                style={[styles.segmentText, isMobile && styles.segmentTextActive]}>
                Mobile
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => setMode('email')}
              style={[styles.segmentBtn, !isMobile && styles.segmentBtnActive]}>
              <Text
                style={[styles.segmentText, !isMobile && styles.segmentTextActive]}>
                Email
              </Text>
            </TouchableOpacity>
          </View>

          {/* Label */}
          <View style={{width: '100%'}}>
            <Text style={styles.label}>{isMobile ? 'Mobile' : 'Email'}</Text>

            {/* Input */}
            <TextInput
              style={styles.input}
              placeholder={isMobile ? 'Enter mobile number' : 'Enter email'}
              placeholderTextColor="#C1994566"
              value={isMobile ? mobile : email}
              onChangeText={isMobile ? setMobile : setEmail}
              keyboardType={isMobile ? 'phone-pad' : 'email-address'}
              autoCapitalize="none"
            />

            {/* Continue */}
            <TouchableOpacity activeOpacity={0.9} style={styles.continueBtn}>
              <Text style={styles.continueText}>Continue</Text>
            </TouchableOpacity>

            {/* OR */}
            <View style={styles.orRow}>
              <View style={styles.line} />
              <Text style={styles.orText}>Or</Text>
              <View style={styles.line} />
            </View>

            {/* Google */}
            <TouchableOpacity activeOpacity={0.9} style={styles.googleBtn}>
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
};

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

  // segmented (screenshot style)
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
    color: '#FFFFFF', // unselected on gold
  },
  segmentTextActive: {
    color: GOLD, // selected on white
  },

  label: {
    fontSize: RFValue(12),
    color: '#000',
    fontWeight: '500',
    marginBottom: verticalScale(1),
  },

  input: {
    width: '100%',
    borderWidth: 1,
    borderColor: BORDER,
    borderRadius: moderateScale(12),
    paddingHorizontal: verticalScale(24),
    paddingVertical: moderateScale(11),
    fontSize: RFValue(14),
    color: GOLD,
    // fontFamily: 'Poppins-Regular',
    backgroundColor: '#fff',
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
    // alignItems: 'center',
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

export default Signup;