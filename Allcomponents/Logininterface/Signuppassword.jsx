import React, {useMemo, useRef, useState} from 'react';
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
} from 'react-native';
import {RFValue} from 'react-native-responsive-fontsize';
import {scale, verticalScale, moderateScale} from 'react-native-size-matters';
import {SafeAreaView} from 'react-native-safe-area-context';
import {useNavigation} from '@react-navigation/native';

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
import sunduklogo from '../../assets/sunduqlogo.png';

const GOLD = '#C19945';

const getRules = (pwd = '') => {
  const length8 = pwd.length >= 8;
  const hasUpper = /[A-Z]/.test(pwd);
  const hasLower = /[a-z]/.test(pwd);
  const hasNumber = /\d/.test(pwd);
  const hasSpecial = /[^A-Za-z0-9]/.test(pwd);

  return {length8, hasUpper, hasLower, hasNumber, hasSpecial};
};

const firstPasswordError = rules => {
  if (!rules.length8) return 'Minimum 8 character required';
  if (!rules.hasUpper) return 'Add at least one upper case letter is required';
  if (!rules.hasLower) return 'Add at least one lower case letter is required';
  if (!rules.hasNumber) return 'Add at least one numeric number is required';
  if (!rules.hasSpecial) return 'Add at least one special character is required';
  return '';
};

const strengthFromRules = rules => {
  const score =
    (rules.length8 ? 1 : 0) +
    (rules.hasUpper ? 1 : 0) +
    (rules.hasLower ? 1 : 0) +
    (rules.hasNumber ? 1 : 0) +
    (rules.hasSpecial ? 1 : 0);

  if (score <= 1) return {label: 'Very Weak', color: 'rgba(213, 18, 18, 1)', level: 1};
  if (score === 2) return {label: 'Weak', color: 'rgba(247, 99, 12, 0.9686)', level: 2};
  if (score === 3) return {label: 'Medium', color: 'rgba(244, 196, 48, 1)', level: 3};
  if (score === 4) return {label: 'Strong', color: 'rgba(10, 128, 14, 0.76)', level: 4};
  return {label: 'Very Strong', color: 'rgba(85, 59, 255, 1)', level: 5};
};

export default function SetNewPassword() {
  const navigation = useNavigation();
  const scrollRef = useRef(null);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [touchedPass, setTouchedPass] = useState(false);
  const [touchedConfirm, setTouchedConfirm] = useState(false);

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

  const onSave = () => {
    if (!allValid) return;
    // TODO: call set-password API
  };

  const scrollToConfirmArea = () => {
    // Confirm input focus hote hi thoda neeche scroll
    requestAnimationFrame(() => {
      scrollRef.current?.scrollToEnd?.({animated: true});
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        // header height approx offset, so inputs don't go under header on iOS
        keyboardVerticalOffset={Platform.OS === 'ios' ? verticalScale(70) : 0}>

        <CommonHeader
          navigation={navigation}
          title="Security"
          rightIcon={MessageQuestionIcon}
        />

        <KeyboardAwareScrollView
          ref={scrollRef}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          enableOnAndroid
          extraScrollHeight={verticalScale(110)}
          showsVerticalScrollIndicator={false}>

          {/* Logo */}
          <View style={styles.logoWrap}>
            <Image source={sunduklogo} style={styles.logo} />
          </View>

          {/* Title */}
          <Text style={styles.mainTitle}>Set New Password</Text>
          <Text style={styles.subText}>
            Set a strong password to keep your account safe .
          </Text>

          {/* Password */}
          <View style={{width: '100%', marginTop: verticalScale(10)}}>
            <Text style={styles.label}>Password</Text>

            <View style={[styles.inputWrap, passError ? styles.inputError : styles.inputNormal]}>
              <TextInput
                style={styles.inputField}
                value={password}
                onFocus={() => {
                  // slight scroll to keep input visible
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
              />

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowPass(s => !s)}
                style={styles.eyeBtn}>
                <HugeiconsIcon
                  icon={showPass ? ViewIcon : ViewOffSlashIcon}
                  size={moderateScale(22)}
                  color={GOLD}
                />
              </TouchableOpacity>
            </View>

            {!!passError && (
              <Text style={styles.errorText}>{passError}</Text>
            )}

            {/* Requirements Card */}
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

                  <Text
                    style={[
                      styles.rulesTitle,
                      rules.length8 && styles.cutText,
                    ]}>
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

              {/* strength bar */}
              <View style={styles.strengthBar}>
                {[1, 2, 3, 4, 5].map(i => (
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
                <RuleItem ok={rules.hasLower} text="lower case letter at least one" />
              </View>
            </View>
          </View>

          {/* Confirm Password */}
          <View style={{width: '100%', marginTop: verticalScale(14)}}>
            <Text style={styles.label}>Confirm Password</Text>

            <View style={[styles.inputWrap, confirmError ? styles.inputError : styles.inputNormal]}>
              <TextInput
                style={styles.inputField}
                value={confirm}
                onFocus={scrollToConfirmArea}   //  main fix
                onChangeText={(t) => {
                  if (!touchedConfirm) setTouchedConfirm(true);
                  setConfirm(t);
                }}
                secureTextEntry={!showConfirm}
                placeholder="Enter your Password"
                placeholderTextColor="#C1994566"
              />

              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setShowConfirm(s => !s)}
                style={styles.eyeBtn}>
                <HugeiconsIcon
                  icon={showConfirm ? ViewIcon : ViewOffSlashIcon}
                  size={moderateScale(22)}
                  color={GOLD}
                />
              </TouchableOpacity>
            </View>

            {!!confirmError && (
              <Text style={styles.errorText}>{confirmError}</Text>
            )}
          </View>

          {/* Save Button */}
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={onSave}
            disabled={!allValid}
            style={[
              styles.saveBtn,
              !allValid && styles.saveBtnDisabled,
            ]}>
            <Text style={[styles.saveText, !allValid && styles.saveTextDisabled]}>
              Save
            </Text>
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

      <Text style={[styles.ruleText, ok && styles.cutText]}>
        {text}
      </Text>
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

  logoWrap: {
    alignItems: 'center',
    marginTop: verticalScale(6),
    marginBottom: verticalScale(12),
  },
  logo: {width: scale(92), height: scale(92), resizeMode: 'contain'},

  mainTitle: {
    fontSize: RFValue(20),
    fontWeight: '800',
    color: '#222',
    textAlign: 'center',
  },
  subText: {
    marginTop: verticalScale(6),
    fontSize: RFValue(10.8),
    color: '#8E8E93',
    fontWeight: '500',
    textAlign: 'center',
  },

  label: {
    fontSize: RFValue(12),
    color: '#000',
    fontWeight: '500',
    // marginBottom: verticalScale(0),
  },

  inputWrap: {
    width: '100%',
    borderRadius: moderateScale(12),
    paddingHorizontal: verticalScale(12),
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  inputNormal: {
    borderWidth: 1,
    borderColor: '#C199454D',
  },
  inputError: {
    borderWidth: 1.2,
    borderColor: '#E53935',
  },
  inputField: {
    flex: 1,
    fontSize: RFValue(14),
    color: GOLD,
    fontFamily: 'Poppins-Regular',
    paddingVertical: moderateScale(11),
    paddingHorizontal: verticalScale(10),
  },
  eyeBtn: {
    width: scale(40),
    height: verticalScale(40),
    alignItems: 'center',
    justifyContent: 'center',
  },

  rulesCard: {
    marginTop: verticalScale(10),
    borderWidth: 1,
    borderColor: '#F1E3C7',
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
    backgroundColor: '#fff',
  },
  rulesTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rulesTopLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(6),
  },
  rulesTitle: {
    fontSize: RFValue(10.8),
    fontWeight: '700',
    color: '#222',
  },

  cutText: {
    textDecorationLine: 'line-through',
    textDecorationStyle: 'solid',
    textDecorationColor: '#BDBDBD',
    color: '#BDBDBD',
  },

  strengthText: {
    fontSize: RFValue(10.8),
    fontWeight: '700',
  },

  strengthBar: {
    flexDirection: 'row',
    gap: scale(8),
    marginTop: verticalScale(8),
    marginBottom: verticalScale(10),
  },
  strengthSeg: {
    flex: 1,
    height: verticalScale(3),
    borderRadius: 10,
  },

  rulesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: verticalScale(8),
  },

  ruleItem: {
    width: '48%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: scale(4),
  },

  bullet: {
    width: scale(16),
    height: scale(16),
    alignItems: 'center',
    justifyContent: 'center',
  },

  ruleText: {
    fontSize: RFValue(9.2),
    color: '#8E8E93',
    fontWeight: '500',
    flexShrink: 1,
  },

  errorText: {
    marginTop: verticalScale(2),
    fontSize: RFValue(11),
    fontWeight: '500',
    color: '#E53935',
    marginLeft: moderateScale(3),
  },

  saveBtn: {
    marginTop: verticalScale(18),
    width: '100%',
    backgroundColor: GOLD,
    borderRadius: moderateScale(12),
    paddingVertical: moderateScale(12),
    alignItems: 'center',
  },
  saveBtnDisabled: {
    backgroundColor: '#E8D7B0',
  },
  saveText: {
    color: '#fff',
    fontSize: RFValue(14),
    fontWeight: '800',
  },
  saveTextDisabled: {
    color: '#FFFFFF',
    opacity: 0.8,
  },
});