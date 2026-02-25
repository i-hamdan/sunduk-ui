import React, {useState, useEffect, useContext, useMemo} from 'react';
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
  PermissionsAndroid,
  ToastAndroid,
  Image,
  ActivityIndicator,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {RFValue} from 'react-native-responsive-fontsize';
import {HugeiconsIcon} from '@hugeicons/react-native';
import {
  EditUser02Icon,
  Calendar03Icon,
  ViewIcon,
  ViewOffSlashIcon,
  CheckmarkCircle01Icon,
} from '@hugeicons/core-free-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {launchImageLibrary} from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';
import {AppContext} from '../ContextApi';

const GOLD = '#C19945';

// ---------------- LOG HELPERS ----------------
const now = () => new Date().toISOString().slice(11, 19);
const log = (...args) => console.log(`[${now()}]`, ...args);

const ensureHttps = (hostOrUrl = '') => {
  let v = String(hostOrUrl).trim();
  if (!v) return '';
  v = v.replace(/\/+$/, '');
  if (!/^https?:\/\//i.test(v)) v = `https://${v}`;
  return v;
};

// ✅ Better initials with fallbacks (name/email/phone)
const getInitials = (nameOrId = '') => {
  const raw = String(nameOrId || '').trim();
  if (!raw) return 'U';

  // email
  if (raw.includes('@')) {
    const u = raw.split('@')[0] || '';
    const a = (u[0] || 'U').toUpperCase();
    const b = (u[1] || '').toUpperCase();
    return (a + b).trim() || 'U';
  }

  // phone
  const digits = raw.replace(/\D/g, '');
  if (digits.length >= 2) return `${digits[0]}${digits[1]}`;

  // name
  const parts = raw.split(' ').filter(Boolean);
  const first = parts[0]?.[0]?.toUpperCase() || '';
  const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : '';
  return (first + last) || 'U';
};

const PersonalInfoScreen = ({navigation, route}) => {
  const {userData, setUserData, BACKEND_URL} = useContext(AppContext);

  const BASE_URL = useMemo(() => ensureHttps(BACKEND_URL), [BACKEND_URL]);
  const API_ROOT = useMemo(() => (BASE_URL ? `${BASE_URL}/api/sunduk-service` : ''), [BASE_URL]);

  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(true);

  const [revealedFields, setRevealedFields] = useState({
    dob: false,
    email: false,
    mobile: false,
    presentAddress: false,
    permanentAddress: false,
  });

  const toggleRevealField = (fieldName) => {
    setRevealedFields(prev => ({...prev, [fieldName]: !prev[fieldName]}));
  };

  const [userInfo, setUserInfo] = useState({
    fullName: '',
    dob: '',
    email: '',
    mobile: '',
    presentAddress: '',
    permanentAddress: '',
    profilePhoto: '',
  });

  // ---------------- LOGS: mount ----------------
  useEffect(() => {
    log('🟡 PersonalInfo mounted');
    log('route.params =>', route?.params);
    log('context userData =>', userData);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ MPIN gate
  useEffect(() => {
    if (!route?.params?.mpinVerified) {
      log('🔒 MPIN not verified => redirecting to AuthMPIN');
      navigation.replace('AuthMPIN', {
        requestType: 'USER_DETAILS',
        onSuccess: () =>
          navigation.replace('PersonalInfo', {
            mpinVerified: true,
          }),
      });
    } else {
      log('✅ MPIN already verified');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Parse DOB from "11 Feb 2026" format
  const parseDobString = (dobString) => {
    if (!dobString || dobString === 'N/A') return '';
    
    const dobParts = dobString.split(' ');
    if (dobParts.length === 3) {
      const months = {
        Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
        Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
      };
      const day = parseInt(dobParts[0]);
      const month = months[dobParts[1]];
      const year = parseInt(dobParts[2]);
      if (!isNaN(day) && month !== undefined && !isNaN(year)) {
        return new Date(year, month, day);
      }
    }
    return '';
  };

  // ✅ Load and save user data from route.params.userData
  const loadUserData = async () => {
    try {
      setLoading(true);
      
      // Priority 1: route.params.userData (comes from AuthMPIN)
      const routeUserData = route?.params?.userData;
      
      if (routeUserData && routeUserData.fullName) {
        log('📌 Using route.params.userData');
        
        const parsedDob = parseDobString(routeUserData.dob);

        const newUserInfo = {
          fullName: routeUserData.fullName || '',
          dob: parsedDob || '',
          email: routeUserData.email || '',
          mobile: routeUserData.phoneNumber || '',
          presentAddress: routeUserData.address || '',
          permanentAddress: routeUserData.permanentAddress || '',
          profilePhoto: routeUserData.profilePhoto || '',
        };

        setUserInfo(newUserInfo);

        // ✅ IMPORTANT: Save to context & AsyncStorage for UserProfile to use
        const mergedData = {
          ...userData,
          fullName: routeUserData.fullName || '',
          email: routeUserData.email || '',
          phoneNumber: routeUserData.phoneNumber || '',
          address: routeUserData.address || '',
          profilePhoto: routeUserData.profilePhoto || '',
          dob: routeUserData.dob || '',
        };

        setUserData?.(mergedData);
        await AsyncStorage.setItem('userData', JSON.stringify(mergedData));
        log('✅ User data saved to context & AsyncStorage');
        
        return;
      }

      // Priority 2: AsyncStorage
      const storedData = await AsyncStorage.getItem('userData');
      if (storedData) {
        const parsed = JSON.parse(storedData);
        if (parsed.fullName) {
          log('📌 Using AsyncStorage data');
          
          const parsedDob = parseDobString(parsed.dob);

          setUserInfo({
            fullName: parsed.fullName || '',
            dob: parsedDob || '',
            email: parsed.email || '',
            mobile: parsed.phoneNumber || '',
            presentAddress: parsed.address || '',
            permanentAddress: parsed.permanentAddress || '',
            profilePhoto: parsed.profilePhoto || '',
          });
          return;
        }
      }

      // Priority 3: Context userData
      if (userData?.fullName) {
        log('📌 Using context userData');
        
        const parsedDob = parseDobString(userData.dob);

        setUserInfo({
          fullName: userData.fullName || '',
          dob: parsedDob || '',
          email: userData.email || '',
          mobile: userData.phoneNumber || '',
          presentAddress: userData.address || '',
          permanentAddress: userData.permanentAddress || '',
          profilePhoto: userData.profilePhoto || '',
        });
      }
      
    } catch (error) {
      log('❌ Load user data error =>', error?.message);
    } finally {
      setLoading(false);
    }
  };

  // Load on mount (after MPIN verification)
  useEffect(() => {
    if (route?.params?.mpinVerified) {
      loadUserData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route?.params?.mpinVerified, route?.params?.userData]);

  const handleUpdate = async () => {
    const payload = {
      uuid: userData?.uuid,
      fullName: userInfo.fullName,
      dateOfBirth: userInfo.dob ? formatDateForBackend(userInfo.dob) : '',
      email: userInfo.email,
      phoneNumber: userInfo.mobile,
      address: userInfo.presentAddress,
      permanentAddress: userInfo.permanentAddress,
      userRequestType: 'UPDATE',
    };

    try {
      log('📤 UPDATE user payload =>', payload);

      const response = await axios.post(`${API_ROOT}/user`, payload, {
        headers: {
          'Content-Type': 'application/json',
          'ngrok-skip-browser-warning': 'true',
        },
        withCredentials: true,
      });

      log('📥 UPDATE user response =>', response?.data);

      // ✅ Save updated data to AsyncStorage
      const mergedData = {
        ...userData,
        fullName: userInfo.fullName,
        email: userInfo.email,
        phoneNumber: userInfo.mobile,
        address: userInfo.presentAddress,
        dob: formatDateForBackend(userInfo.dob),
        profilePhoto: userInfo.profilePhoto,
      };

      setUserData?.(mergedData);
      await AsyncStorage.setItem('userData', JSON.stringify(mergedData));

      Alert.alert('Success', response?.data?.message || 'Profile updated successfully!');
      
    } catch (error) {
      log('❌ UPDATE user error =>', error?.response?.status, error?.response?.data, error?.message);
      Alert.alert('Error', error?.response?.data?.message || 'Failed to update user info');
    }
  };

  const handleProfileImageUpload = async () => {
    try {
      if (Platform.OS === 'android') {
        if (Platform.Version >= 33) {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
          );
        } else {
          await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
          );
        }
      }

      const result = await launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
        selectionLimit: 1,
      });

      if (result.didCancel) {
        log('Image picker cancelled');
        return;
      }

      const asset = result?.assets?.[0];
      if (!asset?.uri) {
        Alert.alert('Error', 'No image selected');
        return;
      }

      // UI update
      setUserInfo(prev => ({...prev, profilePhoto: asset.uri}));

      // Context + Storage update
      const merged = {...(userData || {}), profilePhoto: asset.uri};
      setUserData?.(merged);
      await AsyncStorage.setItem('userData', JSON.stringify(merged));

      const formData = new FormData();
      formData.append('uuid', userData?.uuid);
      formData.append('photoRequestType', 'PROFILE_PHOTO');
      formData.append('multipartFile', {
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || `profile_${Date.now()}.jpg`,
      });

      log('📤 Upload photo =>', `${API_ROOT}/upload-photo`);

      const response = await axios.post(`${API_ROOT}/upload-photo`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'ngrok-skip-browser-warning': 'true',
        },
        withCredentials: true,
      });

      log('📥 Upload response =>', response?.data);

      if (Platform.OS === 'android') {
        ToastAndroid.show('Profile photo updated successfully!', ToastAndroid.SHORT);
      } else {
        Alert.alert('Success', 'Profile photo updated successfully!');
      }
    } catch (error) {
      log('❌ Upload error =>', error?.response?.status, error?.response?.data, error?.message);
      Alert.alert('Error', error?.response?.data?.message || 'Upload failed');
    }
  };

  const formatDate = (date) => {
    if (!date || date === 'N/A') return '';
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return '';
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December',
    ];
    return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  };

  const formatDateForBackend = (date) => {
    if (!date) return '';
    const dateObj = date instanceof Date ? date : new Date(date);
    if (isNaN(dateObj.getTime())) return '';
    const day = dateObj.getDate();
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const month = months[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    return `${day} ${month} ${year}`;
  };

  const maskInfo = {
    dob: (dob) => {
      if (!dob || dob === 'N/A') return '';
      const date = dob instanceof Date ? dob : new Date(dob);
      if (isNaN(date.getTime())) return '';
      const year = date.getFullYear();
      return `** *** ${year}`;
    },
    email: (email) => {
      if (!email) return '';
      const [username, domain] = String(email).split('@');
      if (!domain) return email;
      const maskedUsername =
        username.length > 2
          ? username[0] + '*'.repeat(username.length - 2) + username[username.length - 1]
          : '*'.repeat(username.length);
      return `${maskedUsername}@${domain}`;
    },
    phone: (phone) => {
      if (!phone) return '';
      return String(phone).replace(/\d(?=\d{4})/g, '*');
    },
    address: (address) => {
      if (!address) return '';
      return String(address).replace(/[a-zA-Z0-9]/g, '*');
    },
  };

  const getDisplayValue = (fieldName, value) => {
    if (!value || value === 'N/A') {
      if (fieldName === 'dob') return 'Please tell us your date of birth';
      if (fieldName === 'mobile') return 'Please tell us your number';
      if (fieldName === 'presentAddress') return 'Please tell us your present address';
      if (fieldName === 'permanentAddress') return 'Please tell us your permanent address';
      if (fieldName === 'fullName') return 'Please tell us your name';
      return 'Not set';
    }

    if (revealedFields[fieldName]) {
      if (fieldName === 'dob') return formatDate(value);
      return value;
    }

    switch (fieldName) {
      case 'dob':
        return maskInfo.dob(value);
      case 'email':
        return maskInfo.email(value);
      case 'mobile':
        return maskInfo.phone(value);
      case 'presentAddress':
      case 'permanentAddress':
        return maskInfo.address(value);
      default:
        return value;
    }
  };

  const onDateChange = (event, date) => {
    setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      setUserInfo(prev => ({...prev, dob: date}));
    }
  };

  const handlePersonalUpdate = () => {
    if (!isEditingPersonal) {
      navigation.navigate('AuthMPIN', {
        requestType: 'VERIFY_MPIN',
        onSuccess: () => setIsEditingPersonal(true),
      });
    } else {
      setIsEditingPersonal(false);
    }
  };

  const handleAddressUpdate = () => {
    if (!isEditingAddress) {
      navigation.navigate('AuthMPIN', {
        requestType: 'VERIFY_MPIN',
        onSuccess: () => setIsEditingAddress(true),
      });
    } else {
      setIsEditingAddress(false);
    }
  };

  // ✅ Avatar initials source
  const initialsSource = userInfo.fullName || userInfo.email || userInfo.mobile || '';

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="white" />
        <CommonHeader title="Personal info" navigation={navigation} />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={GOLD} />
          <Text style={styles.loadingText}>Loading profile...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      <CommonHeader title="Personal info" navigation={navigation} />

      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        {/* Profile Circle */}
        <View style={styles.profileCircleContainer}>
          <View style={styles.profileCircle}>
            {userInfo.profilePhoto ? (
              <Image source={{uri: userInfo.profilePhoto}} style={styles.profileImage} />
            ) : (
              <Text style={styles.profileInitials}>
                {getInitials(initialsSource)}
              </Text>
            )}
          </View>

          <TouchableOpacity style={styles.editIconContainer} onPress={handleProfileImageUpload}>
            <HugeiconsIcon icon={EditUser02Icon} size={moderateScale(20)} color="#00000075" />
          </TouchableOpacity>
        </View>

        {/* Personal Details Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal Details</Text>

            <TouchableOpacity
              onPress={() => {
                if (isEditingPersonal) {
                  handleUpdate();
                  setIsEditingPersonal(false);
                } else {
                  handlePersonalUpdate();
                }
              }}>
              <Text style={[styles.editText, isEditingPersonal ? styles.updateText : styles.editTextActive]}>
                {isEditingPersonal ? 'Update' : 'Edit'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Full Name</Text>
            {isEditingPersonal ? (
              <TextInput
                style={styles.inputEdit}
                value={userInfo.fullName}
                onChangeText={(text) => setUserInfo({...userInfo, fullName: text})}
                placeholder="Enter your full name"
                placeholderTextColor="#C19945"
              />
            ) : (
              <Text style={styles.input}>{getDisplayValue('fullName', userInfo.fullName)}</Text>
            )}

            <Text style={styles.label}>DOB</Text>
            {isEditingPersonal ? (
              <TouchableOpacity style={styles.dateInputContainer} onPress={() => setShowDatePicker(true)} activeOpacity={1}>
                <View pointerEvents="none">
                  <TextInput
                    style={[styles.inputEdit, styles.dateInput]}
                    value={formatDate(userInfo.dob)}
                    placeholder="Please tell us your date of birth"
                    placeholderTextColor="#C19945"
                    editable={false}
                    pointerEvents="none"
                  />
                </View>

                <View style={styles.calendarIconContainer}>
                  <HugeiconsIcon icon={Calendar03Icon} color="#C19945" size={RFValue(22)} />
                </View>

                {showDatePicker && (
                  <DateTimePicker
                    value={userInfo.dob && userInfo.dob !== 'N/A' ? new Date(userInfo.dob) : selectedDate}
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                    maximumDate={new Date()}
                  />
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.fieldWithIcon}>
                <Text style={styles.input}>{getDisplayValue('dob', userInfo.dob)}</Text>
                {userInfo.dob && userInfo.dob !== 'N/A' ? (
                  <TouchableOpacity onPress={() => toggleRevealField('dob')} style={styles.eyeIcon}>
                    <HugeiconsIcon
                      icon={revealedFields.dob ? ViewOffSlashIcon : ViewIcon}
                      size={20}
                      color="#C19945"
                    />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}

            <Text style={styles.label}>Email Address</Text>
            {isEditingPersonal ? (
              <View style={styles.verifiedRowWrap}>
                <HugeiconsIcon icon={CheckmarkCircle01Icon} size={moderateScale(16)} color="#0A800EC2" />
                <TextInput
                  style={styles.verifiedRowInput}
                  value={userInfo.email}
                  onChangeText={(text) => setUserInfo({...userInfo, email: text})}
                  autoCapitalize="none"
                  keyboardType="email-address"
                />
              </View>
            ) : (
              <View style={styles.fieldWithIcon}>
                <HugeiconsIcon icon={CheckmarkCircle01Icon} size={moderateScale(16)} color="#0A800EC2" />
                <Text style={[styles.input, {marginLeft: scale(10)}]}>
                  {getDisplayValue('email', userInfo.email)}
                </Text>
                {userInfo.email ? (
                  <TouchableOpacity onPress={() => toggleRevealField('email')} style={styles.eyeIcon}>
                    <HugeiconsIcon icon={revealedFields.email ? ViewOffSlashIcon : ViewIcon} size={20} color="#C19945" />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}

            <Text style={styles.label}>Mobile Number</Text>
            {isEditingPersonal ? (
              <TextInput
                style={styles.inputEdit}
                value={userInfo.mobile}
                onChangeText={(text) => setUserInfo({...userInfo, mobile: text})}
                keyboardType="phone-pad"
                placeholder="Please tell us your number"
                placeholderTextColor="#C19945"
              />
            ) : (
              <View style={styles.fieldWithIcon}>
                <Text style={styles.input}>{getDisplayValue('mobile', userInfo.mobile)}</Text>
                {userInfo.mobile ? (
                  <TouchableOpacity onPress={() => toggleRevealField('mobile')} style={styles.eyeIcon}>
                    <HugeiconsIcon icon={revealedFields.mobile ? ViewOffSlashIcon : ViewIcon} size={20} color="#C19945" />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
          </View>
        </View>

        {/* Address Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Addresses</Text>

            <TouchableOpacity
              onPress={() => {
                if (isEditingAddress) {
                  handleUpdate();
                  setIsEditingAddress(false);
                } else {
                  handleAddressUpdate();
                }
              }}>
              <Text style={[styles.editText, isEditingAddress ? styles.updateText : styles.editTextActive]}>
                {isEditingAddress ? 'Update' : 'Edit'}
              </Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldContainer}>
            <Text style={styles.label}>Present Address</Text>
            {isEditingAddress ? (
              <TextInput
                style={[styles.inputEdit, {minHeight: 40}]}
                value={userInfo.presentAddress}
                placeholder="Please tell us your present address"
                placeholderTextColor="#C19945"
                onChangeText={(text) => setUserInfo({...userInfo, presentAddress: text})}
                multiline
              />
            ) : (
              <View style={styles.fieldWithIcon}>
                <Text style={styles.input}>
                  {revealedFields.presentAddress
                    ? userInfo.presentAddress
                    : (userInfo.presentAddress ? maskInfo.address(userInfo.presentAddress) : 'Please tell us your present address')}
                </Text>
                {userInfo.presentAddress ? (
                  <TouchableOpacity onPress={() => toggleRevealField('presentAddress')} style={styles.eyeIcon}>
                    <HugeiconsIcon icon={revealedFields.presentAddress ? ViewOffSlashIcon : ViewIcon} size={20} color="#C19945" />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}

            <Text style={styles.label}>Permanent Address</Text>
            {isEditingAddress ? (
              <TextInput
                style={[styles.inputEdit, {minHeight: 60, textAlignVertical: 'top'}]}
                value={userInfo.permanentAddress}
                placeholder="Please tell us your permanent address"
                placeholderTextColor="#C19945"
                onChangeText={(text) => setUserInfo({...userInfo, permanentAddress: text})}
                multiline
              />
            ) : (
              <View style={[styles.fieldWithIcon, {marginBottom: 16}]}>
                <Text style={styles.input}>
                  {revealedFields.permanentAddress
                    ? userInfo.permanentAddress
                    : (userInfo.permanentAddress ? maskInfo.address(userInfo.permanentAddress) : 'Please tell us your permanent address')}
                </Text>
                {userInfo.permanentAddress ? (
                  <TouchableOpacity onPress={() => toggleRevealField('permanentAddress')} style={styles.eyeIcon}>
                    <HugeiconsIcon icon={revealedFields.permanentAddress ? ViewOffSlashIcon : ViewIcon} size={20} color="#C19945" />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default PersonalInfoScreen;

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#fff'},

  scrollContainer: {
    paddingVertical: verticalScale(10),
    alignItems: 'center',
    paddingBottom: verticalScale(20),
  },

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: verticalScale(12),
    fontSize: RFValue(14),
    color: GOLD,
    fontWeight: '500',
  },

  profileCircleContainer: {
    alignItems: 'center',
    marginBottom: verticalScale(20),
    position: 'relative',
  },
  editIconContainer: {
    position: 'absolute',
    right: scale(0),
    bottom: 0,
    backgroundColor: 'white',
    borderRadius: 50,
    width: scale(30),
    height: scale(30),
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C199454D',
  },

  profileCircle: {
    width: scale(90),
    height: scale(90),
    borderRadius: scale(45),
    backgroundColor: GOLD,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 4,
  },
  profileInitials: {
    fontSize: RFValue(28),
    color: '#fff',
    fontWeight: '500',
    fontFamily: 'Poppins-Regular',
    marginTop: scale(4),
  },
  profileImage: {
    width: '100%',
    height: '100%',
    borderRadius: scale(45),
    resizeMode: 'cover',
  },

  card: {
    width: '96%',
    backgroundColor: '#fff',
    borderRadius: scale(12),
    padding: scale(14),
    marginBottom: verticalScale(15),
    borderColor: '#C199454D',
    borderWidth: 1,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: verticalScale(8),
    paddingBottom: verticalScale(8),
    borderBottomWidth: 1,
    borderBottomColor: GOLD + '4D',
  },
  cardTitle: {
    fontSize: RFValue(14),
    fontWeight: '500',
    color: '#00000075',
  },
  editText: {
    fontSize: RFValue(12),
    color: 'black',
    fontWeight: '300',
    paddingHorizontal: scale(20),
    paddingVertical: scale(4),
    borderRadius: 10,
    borderWidth: 1,
    borderColor: GOLD,
    textAlign: 'center',
  },
  editTextActive: {borderColor: '#C199454D'},
  updateText: {},

  fieldContainer: {
    marginTop: verticalScale(5),
    width: '100%',
    paddingHorizontal: scale(0),
  },
  label: {
    fontSize: RFValue(14),
    color: '#00000075',
    marginTop: scale(5),
    fontWeight: '500',
    width: '100%',
  },
  input: {
    fontSize: RFValue(14),
    color: '#000',
    backgroundColor: 'transparent',
    fontWeight: '400',
    flex: 1,
    paddingRight: scale(10),
  },
  fieldWithIcon: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(4),
  },
  eyeIcon: {padding: 5},

  inputEdit: {
    borderWidth: 1,
    borderColor: '#C199454D',
    borderRadius: scale(10),
    padding: verticalScale(6),
    fontSize: RFValue(14),
    color: GOLD,
    marginBottom: verticalScale(10),
    paddingHorizontal: scale(16),
    fontFamily: 'Poppins-Regular',
    fontWeight: '500',
    width: '100%',
  },

  verifiedRowWrap: {
    borderWidth: 1,
    borderColor: '#C199454D',
    borderRadius: scale(10),
    padding: verticalScale(6),
    paddingHorizontal: scale(16),
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: verticalScale(10),
  },
  verifiedRowInput: {
    flex: 1,
    marginLeft: scale(10),
    fontSize: RFValue(14),
    color: GOLD,
    fontFamily: 'Poppins-Regular',
    fontWeight: '500',
    paddingVertical: 0,
  },

  dateInputContainer: {
    position: 'relative',
    width: '100%',
    marginBottom: verticalScale(5),
  },
  dateInput: {paddingRight: scale(40)},
  calendarIconContainer: {
    position: 'absolute',
    right: scale(12),
    top: scale(16),
    transform: [{translateY: -10}],
    padding: scale(5),
  },
});