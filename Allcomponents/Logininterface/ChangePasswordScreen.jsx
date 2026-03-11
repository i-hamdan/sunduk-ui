import React, { useContext, useMemo, useRef, useState } from 'react';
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
} from 'react-native';
import { RFValue } from 'react-native-responsive-fontsize';
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';

import {
    ViewIcon,
    ViewOffSlashIcon,
    MessageQuestionIcon,
    CheckmarkCircle01Icon,
    InformationCircleIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react-native';

import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';

import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';
import { IMAGES } from '../../src/utils/constants/images';
import axios from 'axios';
import { AppContext } from '../ContextApi';
const GOLD = '#C19945';

// ============ PASSWORD VALIDATION RULES ============
const getRules = (pwd = '') => {
    const length8 = pwd.length >= 8;
    const hasUpper = /[A-Z]/.test(pwd);
    const hasLower = /[a-z]/.test(pwd);
    const hasNumber = /\d/.test(pwd);
    const hasSpecial = /[@#$%^&*!~`()_+=\-{}[\]|\\:;"'<>,.?/]/.test(pwd);
    const onlyLetters = /^[A-Za-z]*$/.test(pwd) && pwd.length > 0;

    return { length8, hasUpper, hasLower, hasNumber, hasSpecial, onlyLetters };
};


const strengthFromRules = (rules, password = '') => {
    if (password.length === 0) {
        return { label: '', color: '#E6E6E6', level: 0 };
    }

    // Strong: 8+ chars + uppercase + number + special character
    if (rules.length8 && rules.hasUpper && rules.hasNumber && rules.hasSpecial) {
        return { label: 'Strong', color: 'rgba(10, 128, 14, 0.76)', level: 3 };
    }

    // Medium: 8+ chars + (uppercase OR number)
    if (rules.length8 && (rules.hasUpper || rules.hasNumber)) {
        return { label: 'Medium', color: 'rgba(244, 196, 48, 1)', level: 2 };
    }

    // Weak: < 8 chars OR only letters
    return { label: 'Weak', color: 'rgba(213, 18, 18, 1)', level: 1 };
};

// ============ CHECK IF PASSWORD IS STRONG ============
const isPasswordStrong = (rules) => {
    return rules.length8 && rules.hasUpper && rules.hasNumber && rules.hasSpecial;
};

export default function ChangePasswordScreen() {
    const navigation = useNavigation();
    const scrollRef = useRef(null);
    // Context 
    const{userData, BACKEND_URL} = useContext(AppContext);

    const uuid = userData?.uuid || null;

    // Input States
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirm, setConfirm] = useState('');

    // Visibility States
    const [showOldPass, setShowOldPass] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    // Touched States (for showing errors only after interaction)
    const [touchedOldPass, setTouchedOldPass] = useState(false);
    const [touchedPass, setTouchedPass] = useState(false);
    const [touchedConfirm, setTouchedConfirm] = useState(false);

    // Modal & Loading States
    const [showSuccessModal, setShowSuccessModal] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // API Error States
    const [oldPasswordApiError, setOldPasswordApiError] = useState('');
    const [apiError, setApiError] = useState('');

    // Computed Rules & Strength
    const rules = useMemo(() => getRules(newPassword), [newPassword]);
    const strength = useMemo(() => strengthFromRules(rules, newPassword), [rules, newPassword]);

    // ============ ERROR MESSAGES (Exact Copy from User Story) ============

    // Old Password Error
    const oldPassError = useMemo(() => {
        // API error takes priority
        if (oldPasswordApiError) return oldPasswordApiError;
        if (!touchedOldPass) return '';
        if (!oldPassword) return 'Please enter your current password';
        return '';
    }, [touchedOldPass, oldPassword, oldPasswordApiError]);

    // New Password Error
    const passError = useMemo(() => {
        if (!touchedPass) return '';
        if (!newPassword) return 'Please enter a new password';
        // Show weak password error only if password is not Strong
        if (!isPasswordStrong(rules)) {
            return 'Password must be at least 8 characters and include uppercase, number, and special character';
        }
        return '';
    }, [touchedPass, newPassword, rules]);

    // Confirm Password Error
    const confirmError = useMemo(() => {
        if (!touchedConfirm) return '';
        if (!confirm) return 'Please confirm your new password';
        if (confirm !== newPassword) return 'Passwords do not match';
        return '';
    }, [touchedConfirm, confirm, newPassword]);

    // ============ BUTTON ENABLED ONLY WHEN PASSWORD IS STRONG ============
    const allValid = useMemo(() => {
        const oldPassFilled = oldPassword.length > 0;
        const passwordIsStrong = isPasswordStrong(rules);
        const passwordsMatch = newPassword.length > 0 && confirm.length > 0 && newPassword === confirm;
        return oldPassFilled && passwordIsStrong && passwordsMatch;
    }, [oldPassword, rules, newPassword, confirm]);

    // ============ SUBMIT HANDLER ============
    const onSave = async () => {
        setTouchedOldPass(true);
        setTouchedPass(true);
        setTouchedConfirm(true);

        if (!allValid) return;

        // Clear previous API errors
        setOldPasswordApiError('');
        setApiError('');
        setIsLoading(true);

        try {
            await new Promise(resolve => setTimeout(resolve, 1500));
            setShowSuccessModal(true);

        } catch (error) {
            if (error?.type === 'INCORRECT_OLD_PASSWORD' || 
                error?.response?.status === 401 ||
                error?.message?.includes('incorrect')) {
                setOldPasswordApiError('The current password you entered is incorrect');
            } else {
                setApiError('Something went wrong. Please try again');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // ============ SCROLL HANDLERS ============
    const scrollToConfirmArea = () => {
        requestAnimationFrame(() => {
            scrollRef.current?.scrollToEnd?.({ animated: true });
        });
    };

    // Clear API errors when user starts typing
    const handleOldPasswordChange = (text) => {
        if (!touchedOldPass) setTouchedOldPass(true);
        if (oldPasswordApiError) setOldPasswordApiError('');
        if (apiError) setApiError('');
        setOldPassword(text);
    };

    const handleNewPasswordChange = (text) => {
        if (!touchedPass) setTouchedPass(true);
        if (apiError) setApiError('');
        setNewPassword(text);
    };

    const handleConfirmPasswordChange = (text) => {
        if (!touchedConfirm) setTouchedConfirm(true);
        if (apiError) setApiError('');
        setConfirm(text);
    };

    const handleUpdatePassword = async () => {
  console.log("Update Password Pressed");

  setTouchedOldPass(true);
  setTouchedPass(true);
  setTouchedConfirm(true);

  if (!allValid) return;

  setIsLoading(true);
  setOldPasswordApiError('');
  setApiError('');

  try {
    const payload = {
      userRequestType: "CHANGE_PASSWORD",
      uuid: uuid,
      oldPassword: oldPassword,
      newPassword: newPassword,
    };

    const response = await axios.post(
      `${BACKEND_URL}/api/sunduk-service/user`,
      payload
    );

    console.log("Full API Response:", response.data);

    // 🔥 BEST PRACTICE SUCCESS CHECK
    if (
      response?.data?.success === true ||
      response?.data?.status === "SUCCESS" ||
      response?.data?.message?.toLowerCase().includes("success")
    ) {
      setShowSuccessModal(true);
    } 
    else {
      setApiError(
        response?.data?.message || "Something went wrong. Please try again"
      );
    }

  } catch (error) {
    console.log("API Error:", error?.response?.data || error.message);

    if (error?.response?.status === 401) {
      setOldPasswordApiError(
        "The current password you entered is incorrect"
      );
    } else {
      setApiError("Something went wrong. Please try again");
    }
  } finally {
    setIsLoading(false);
  }
};

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? verticalScale(70) : 0}>

                <CommonHeader
                    navigation={navigation}
                    title="Change Password"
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
                       <Image source={{uri:IMAGES.sunduqlogo}} style={styles.logo} />
                    </View>

                    {/* Title */}
                    <Text style={styles.mainTitle}>Update Password</Text>
                    <Text style={styles.subText}>
                        Set a strong password to keep your account safe.
                    </Text>

                    {/* Generic API Error (AC7) */}
                    {!!apiError && (
                        <View style={styles.apiErrorContainer}>
                            <Text style={styles.apiErrorText}>{apiError}</Text>
                        </View>
                    )}

                    {/* ================= OLD PASSWORD SECTION (AC2) ================= */}
                    <View style={{ width: '100%', marginTop: verticalScale(20) }}>
                        <Text style={styles.label}>Old Password</Text>
                        <View style={[
                            styles.inputWrap, 
                            oldPassError ? styles.inputError : styles.inputNormal
                        ]}>
                            <TextInput
                                style={styles.inputField}
                                value={oldPassword}
                                onChangeText={handleOldPasswordChange}
                                onBlur={() => setTouchedOldPass(true)}
                                secureTextEntry={!showOldPass}
                                placeholder="Enter old Password"
                                placeholderTextColor="#C1994566"
                                editable={!isLoading}
                            />
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setShowOldPass(s => !s)}
                                style={styles.eyeBtn}
                                disabled={isLoading}>
                                <HugeiconsIcon
                                    icon={showOldPass ? ViewIcon : ViewOffSlashIcon}
                                    size={moderateScale(22)}
                                    color={GOLD}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Old Password Error - Inline (AC2) */}
                        {!!oldPassError && (
                            <Text style={styles.errorText}>{oldPassError}</Text>
                        )}

                        {/* Forgot Password Link */}
                        <TouchableOpacity 
                            style={styles.forgotContainer}
                            disabled={isLoading}>
                            <Text style={styles.forgotText}>Forgot Password ?</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Divider */}
                    <View style={styles.dividerContainer}>
                        <View style={styles.dividerLine} />
                        <View style={styles.dividerLine} />
                    </View>

                    <Text style={styles.sectionTitle}>New Password</Text>

                    {/* ================= NEW PASSWORD SECTION (AC3, AC4) ================= */}
                    <View style={{ width: '100%', marginTop: verticalScale(10) }}>
                        <Text style={styles.label}>Password</Text>

                        <View style={[
                            styles.inputWrap, 
                            passError ? styles.inputError : styles.inputNormal
                        ]}>
                            <TextInput
                                style={styles.inputField}
                                value={newPassword}
                                onFocus={() => {
                                    requestAnimationFrame(() => {
                                        scrollRef.current?.scrollToPosition?.(0, 0, true);
                                    });
                                }}
                                onBlur={() => setTouchedPass(true)}
                                onChangeText={handleNewPasswordChange}
                                secureTextEntry={!showPass}
                                placeholder="Enter your Password"
                                placeholderTextColor="#C1994566"
                                editable={!isLoading}
                            />

                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setShowPass(s => !s)}
                                style={styles.eyeBtn}
                                disabled={isLoading}>
                                <HugeiconsIcon
                                    icon={showPass ? ViewIcon : ViewOffSlashIcon}
                                    size={moderateScale(22)}
                                    color={GOLD}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* New Password Error - Inline (AC7) */}
                        {!!passError && (
                            <Text style={styles.errorText}>{passError}</Text>
                        )}

                        {/* Requirements Card with Strength Meter (AC4) */}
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

                                    <Text style={[
                                        styles.rulesTitle,
                                        rules.length8 && styles.cutText,
                                    ]}>
                                        Must have at least 8 characters.
                                    </Text>
                                </View>

                                {/* Strength Label - Real-time update (AC4) */}
                                {touchedPass && newPassword.length > 0 ? (
                                    <Text style={[styles.strengthText, { color: strength.color }]}>
                                        {strength.label}
                                    </Text>
                                ) : (
                                    <View style={{ width: scale(70) }} />
                                )}
                            </View>

                            {/* Strength Bar - 3 segments: Weak, Medium, Strong (AC4) */}
                            <View style={styles.strengthBar}>
                                {[1, 2, 3].map(i => (
                                    <View
                                        key={i}
                                        style={[
                                            styles.strengthSeg,
                                            {
                                                backgroundColor:
                                                    touchedPass && newPassword.length > 0 && i <= strength.level
                                                        ? strength.color
                                                        : '#E6E6E6',
                                            },
                                        ]}
                                    />
                                ))}
                            </View>

                            {/* Password Rules Grid (AC3) */}
                            <View style={styles.rulesGrid}>
                                <RuleItem ok={rules.hasNumber} text="Minimum number: at least one" />
                                <RuleItem ok={rules.hasSpecial} text="A Special symbol at least one" />
                                <RuleItem ok={rules.hasUpper} text="Uppercase letter at least one" />
                                <RuleItem ok={rules.hasLower} text="lower case letter at least one" />
                            </View>
                        </View>
                    </View>

                    {/* ================= CONFIRM PASSWORD SECTION (AC5) ================= */}
                    <View style={{ width: '100%', marginTop: verticalScale(14) }}>
                        <Text style={styles.label}>Confirm Password</Text>

                        <View style={[
                            styles.inputWrap, 
                            confirmError ? styles.inputError : styles.inputNormal
                        ]}>
                            <TextInput
                                style={styles.inputField}
                                value={confirm}
                                onFocus={scrollToConfirmArea}
                                onBlur={() => setTouchedConfirm(true)}
                                onChangeText={handleConfirmPasswordChange}
                                secureTextEntry={!showConfirm}
                                placeholder="Enter your Password"
                                placeholderTextColor="#C1994566"
                                editable={!isLoading}
                            />

                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => setShowConfirm(s => !s)}
                                style={styles.eyeBtn}
                                disabled={isLoading}>
                                <HugeiconsIcon
                                    icon={showConfirm ? ViewIcon : ViewOffSlashIcon}
                                    size={moderateScale(22)}
                                    color={GOLD}
                                />
                            </TouchableOpacity>
                        </View>

                        {/* Confirm Password Error - Inline (AC5, AC7) */}
                        {!!confirmError && (
                            <Text style={styles.errorText}>{confirmError}</Text>
                        )}
                    </View>

                    {/* Update Button - Enabled only when Strong (AC4) */}
                    <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => handleUpdatePassword()}
                        disabled={!allValid || isLoading}
                        style={[
                            styles.saveBtn,
                            (!allValid || isLoading) && styles.saveBtnDisabled,
                        ]}>
                        {isLoading ? (
                            <ActivityIndicator color="#fff" size="small" />
                        ) : (
                            <Text style={[
                                styles.saveText, 
                                (!allValid || isLoading) && styles.saveTextDisabled
                            ]}>
                                Update
                            </Text>
                        )}
                    </TouchableOpacity>

                </KeyboardAwareScrollView>
            </KeyboardAvoidingView>

            {/* ================= SUCCESS MODAL (AC6) ================= */}
            {showSuccessModal && (
                <View style={styles.modalOverlay}>
                    <View style={styles.modalCard}>

                        {/* Success Image */}
                   <Image source={{uri:IMAGES.addpotimages.successfull}}
                            style={styles.successImage} 
                        />

                        {/* Title - Exact Copy (AC6) */}
                        <Text style={styles.modalTitle}>
                            Password Changed Successfully!
                        </Text>

                        {/* Subtitle - Exact Copy (AC6) */}
                        <Text style={styles.modalSubText}>
                            Your account security has been updated.
                        </Text>

                        {/* CTA Buttons (AC6) */}
                        <View style={styles.modalBtnRow}>
                            {/* Secondary CTA: Go to Home */}
                            <TouchableOpacity
                                style={styles.modalOutlineBtn}
                                onPress={() => {
                                    setShowSuccessModal(false);
                                    navigation.navigate('MainTabs', { screen: 'Home' });
                                }}>
                                <Text style={styles.modalOutlineText}>
                                    Go to Home
                                </Text>
                            </TouchableOpacity>

                            {/* Primary CTA: Back to Profile */}
                            <TouchableOpacity
                                style={styles.modalPrimaryBtn}
                                onPress={() => {
                                    setShowSuccessModal(false);
                                    navigation.goBack();
                                }}>
                                <Text style={styles.modalPrimaryText}>
                                    Back to Profile
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}

        </SafeAreaView>
    );
}

// ============ RULE ITEM COMPONENT ============
function RuleItem({ ok, text }) {
    return (
        <View style={styles.ruleItem}>
            <View style={styles.bullet}>
                {ok ? (
                    <HugeiconsIcon
                        icon={CheckmarkCircle01Icon}
                        size={15}
                        color="rgba(10, 128, 14, 0.76)"
                        strokeWidth={2}
                    />
                ) : (
                    <HugeiconsIcon
                        icon={InformationCircleIcon}
                        size={15}
                        color="rgba(0, 0, 0, 0.46)"
                        strokeWidth={2}
                    />
                )}
            </View>

            <Text style={[styles.ruleText, ok && styles.cutText]}>
                {text}
            </Text>
        </View>
    );
}

// ============ STYLES ============
const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },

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
    logo: { width: scale(92), height: scale(92), resizeMode: 'contain' },

    mainTitle: {
        fontSize: RFValue(20),
        fontWeight: '600',
        color: '#222',
        textAlign: 'center',
    },
    subText: {
        fontSize: RFValue(10.8),
        color: '#8E8E93',
        fontWeight: '500',
        textAlign: 'center',
    },

    sectionTitle: {
        color: '#C19945',
        fontSize: RFValue(16),
        fontWeight: '500',
    },

    label: {
        fontSize: RFValue(12),
        color: '#000',
        fontWeight: '500',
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

    forgotContainer: {
        alignSelf: 'flex-end',
        marginTop: verticalScale(6),
    },
    forgotText: {
        color: '#C19945',
        fontSize: RFValue(10),
        fontWeight: '500',
    },

    dividerContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        width: '100%',
        marginVertical: verticalScale(18),
    },
    dividerLine: {
        flex: 1,
        height: 1,
        backgroundColor: '#C199454D',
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
        fontSize: RFValue(9),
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

    apiErrorContainer: {
        width: '100%',
        marginTop: verticalScale(10),
        paddingVertical: verticalScale(8),
        paddingHorizontal: scale(12),
        backgroundColor: '#FFEBEE',
        borderRadius: moderateScale(8),
    },
    apiErrorText: {
        fontSize: RFValue(12),
        fontWeight: '500',
        color: '#E53935',
        textAlign: 'center',
    },

    saveBtn: {
        marginTop: verticalScale(18),
        width: '100%',
        backgroundColor: GOLD,
        borderRadius: moderateScale(12),
        paddingVertical: moderateScale(12),
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: verticalScale(48),
    },
    saveBtnDisabled: {
        backgroundColor: '#E8D7B0',
    },
    saveText: {
        color: '#fff',
        fontSize: RFValue(14),
        fontWeight: '500',
    },
    saveTextDisabled: {
        color: '#FFFFFF',
        opacity: 0.8,
    },

    // Modal styles
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: scale(12),
    },

    modalCard: {
        width: '100%',
        backgroundColor: '#fff',
        borderRadius: moderateScale(10),
        paddingVertical: verticalScale(22),
        paddingHorizontal: scale(10),
        alignItems: 'center',
    },

    successImage: {
        width: scale(80),
        height: scale(80),
        resizeMode: 'contain',
        marginBottom: verticalScale(12),
    },

    modalTitle: {
        fontSize: RFValue(16),
        fontWeight: '500',
        color: '#000',
        textAlign: 'center',
    },

    modalSubText: {
        fontSize: RFValue(11),
        color: '#131519',
        fontWeight: '400',
        textAlign: 'center',
        marginBottom: verticalScale(18),
    },

    modalBtnRow: {
        flexDirection: 'row',
        gap: scale(12),
    },

    modalOutlineBtn: {
        borderWidth: 1,
        borderColor: GOLD,
        borderRadius: moderateScale(10),
        paddingVertical: verticalScale(8),
        paddingHorizontal: scale(18),
    },

    modalOutlineText: {
        color: GOLD,
        fontSize: RFValue(12),
        fontWeight: '600',
    },

    modalPrimaryBtn: {
        backgroundColor: GOLD,
        borderRadius: moderateScale(10),
        paddingVertical: verticalScale(10),
        paddingHorizontal: scale(18),
    },

    modalPrimaryText: {
        color: '#fff',
        fontSize: RFValue(12),
        fontWeight: '600',
    },
});