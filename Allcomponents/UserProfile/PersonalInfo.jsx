import React, {useState, useEffect, useContext} from 'react';
import {AppContext} from '../ContextApi';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Platform,
  ActivityIndicator,
  StatusBar,
  Alert,
  PermissionsAndroid,
  ToastAndroid,
  Image,
} from 'react-native';
import {moderateScale, scale, verticalScale} from 'react-native-size-matters';
import {RFValue} from 'react-native-responsive-fontsize';
import {HugeiconsIcon} from '@hugeicons/react-native';
import {
  EditUser02Icon,
  CheckmarkCircle01Icon,
  Calendar03Icon,
  ViewIcon,
  ViewOffSlashIcon,
} from '@hugeicons/core-free-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import {SafeAreaView} from 'react-native-safe-area-context';
import axios from 'axios';
import {launchImageLibrary} from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';

import CommonHeader from '../../Allcomponents/Reuseble componenets/CommonHeader';

const GOLD = '#C19945';

const PersonalInfoScreen = ({navigation, route}) => {
  const {userData, setUserData, BACKEND_URL} = useContext(AppContext);

  const [isEditingPersonal, setIsEditingPersonal] = useState(false);
  const [isEditingAddress, setIsEditingAddress] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const [revealedFields, setRevealedFields] = useState({
    dob: false,
    email: false,
    mobile: false,
    presentAddress: false,
    permanentAddress: false,
  });

  const toggleRevealField = (fieldName) => {
    setRevealedFields((prev) => ({
      ...prev,
      [fieldName]: !prev[fieldName],
    }));
  };

  const [userInfo, setUserInfo] = useState({
    fullName: '',
    dob: 'N/A',
    email: '',
    mobile: '',
    presentAddress: '',
    permanentAddress: '',
    profilePhoto: '',
  });

  // -------- helpers --------
  function formatPhoneNumber(number) {
    if (!number) return '';
    let cleaned = String(number)
      .replace(/\s+/g, '')
      .replace(/[^0-9+]/g, '');

    if (!cleaned.startsWith('+')) cleaned = '+91' + cleaned;
    cleaned = cleaned.replace(/^(\+91)0+/, '$1');
    return cleaned;
  }

  const getInitials = (name) => {
    const raw = String(name || '').trim();
    if (!raw) return '';
    const parts = raw.split(' ').filter(Boolean);
    const first = parts[0]?.[0]?.toUpperCase() || '';
    const last =
      parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : '';
    return first + last;
  };

  const formatDate = (date) => {
    if (!date) return '';
    if (typeof date === 'string') return date;
    if (date instanceof Date && !isNaN(date.getTime())) {
      const months = [
        'January',
        'February',
        'March',
        'April',
        'May',
        'June',
        'July',
        'August',
        'September',
        'October',
        'November',
        'December',
      ];
      return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
    }
    return '';
  };

  const maskInfo = {
    dob: (dob) => {
      if (!dob) return '';
      if (typeof dob === 'string') {
        const year = dob.match(/\d{4}/)?.[0];
        return year ? `** *** ${year}` : dob;
      }
      if (dob instanceof Date) {
        return `** *** ${dob.getFullYear()}`;
      }
      return '';
    },
    email: (email) => {
      if (!email) return '';
      const [username, domain] = String(email).split('@');
      if (!domain) return email;
      const maskedUsername =
        username.length > 2
          ? username[0] +
            '*'.repeat(username.length - 2) +
            username[username.length - 1]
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
      if (fieldName === 'presentAddress')
        return 'Please tell us your present address';
      if (fieldName === 'permanentAddress')
        return 'Please tell us your permanent address';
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

  // ✅ MPIN gate
  useEffect(() => {
    if (!route?.params?.mpinVerified) {
      navigation.replace('AuthMPIN', {
        requestType: 'USER_DETAILS',
        onSuccess: () =>
          navigation.replace('PersonalInfo', {mpinVerified: true}),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ✅ Load data from route -> AsyncStorage -> Context
  const loadProfile = async () => {
    const routeUser = route?.params?.userData;

    if (routeUser) {
      setUserInfo({
        fullName: routeUser.fullName || '',
        dob: routeUser.dob || 'N/A',
        email: routeUser.email || '',
        mobile: routeUser.phoneNumber || '',
        presentAddress: routeUser.address || routeUser.presentAddress || '',
        permanentAddress: routeUser.permanentAddress || '',
        profilePhoto: routeUser.profilePhoto || '',
      });
      return;
    }

    const stored = await AsyncStorage.getItem('userData');
    if (stored) {
      const parsed = JSON.parse(stored);
      setUserInfo({
        fullName: parsed.fullName || '',
        dob: parsed.dob || 'N/A',
        email: parsed.email || '',
        mobile: parsed.phoneNumber || '',
        presentAddress: parsed.address || parsed.presentAddress || '',
        permanentAddress: parsed.permanentAddress || '',
        profilePhoto: parsed.profilePhoto || '',
      });
      return;
    }

    setUserInfo({
      fullName: userData?.fullName || '',
      dob: userData?.dob || 'N/A',
      email: userData?.email || '',
      mobile: userData?.phoneNumber || '',
      presentAddress: userData?.address || userData?.presentAddress || '',
      permanentAddress: userData?.permanentAddress || '',
      profilePhoto: userData?.profilePhoto || '',
    });
  };

  useEffect(() => {
    if (route?.params?.mpinVerified) loadProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route?.params?.mpinVerified, route?.params?.userData]);

  // ✅ FIX: Update API + ALSO update Context & AsyncStorage
  const handleUpdate = async () => {
    const payload = {
      uuid: userData?.uuid,
      fullName: userInfo.fullName,
      dateOfBirth:
        userInfo.dob instanceof Date
          ? userInfo.dob.toISOString().split('T')[0]
          : null,
      email: userInfo.email,
      phoneNumber: userInfo.mobile
        ? userInfo.mobile.startsWith('+91')
          ? userInfo.mobile
          : `+91${userInfo.mobile}`
        : '',
      presentAddress: userInfo.presentAddress,
      permanentAddress: userInfo.permanentAddress,
      userRequestType: 'UPDATE',
    };

    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/user`,
        payload,
        {
          headers: {'Content-Type': 'application/json'},
          withCredentials: true,
        },
      );

      // ✅ IMPORTANT: Save updated data locally so UserProfile updates without re-login
      const merged = {
        ...(userData || {}),
        fullName: userInfo.fullName || '',
        email: userInfo.email || '',
        phoneNumber: payload.phoneNumber || '',
        address: userInfo.presentAddress || '', // keep both keys safe
        presentAddress: userInfo.presentAddress || '',
        permanentAddress: userInfo.permanentAddress || '',
        dob:
          userInfo.dob instanceof Date
            ? userInfo.dob.toISOString().split('T')[0]
            : userInfo.dob || 'N/A',
        profilePhoto: userInfo.profilePhoto || '',
      };

      setUserData?.(merged);
      await AsyncStorage.setItem('userData', JSON.stringify(merged));

      Alert.alert('Success', response?.data?.message || 'Profile updated');
    } catch (error) {
      Alert.alert(
        'Update failed',
        error?.response?.data?.message || 'Something went wrong',
      );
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

      if (result.didCancel) return;

      const asset = result?.assets?.[0];
      if (!asset?.uri) {
        Alert.alert('Error', 'No image selected');
        return;
      }

      setUploadingImage(true);

      const formData = new FormData();
      formData.append('uuid', userData?.uuid);
      formData.append('photoRequestType', 'PROFILE_PHOTO');
      formData.append('multipartFile', {
        uri: asset.uri,
        type: asset.type || 'image/jpeg',
        name: asset.fileName || `profile_${Date.now()}.jpg`,
      });

      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/upload-photo`,
        formData,
        {
          headers: {'Content-Type': 'multipart/form-data'},
          withCredentials: true,
        },
      );

      if (response?.data?.message) {
        // UI update
        setUserInfo((prev) => ({...prev, profilePhoto: asset.uri}));

        // Context + storage update (so UserProfile updates too)
        const stored = await AsyncStorage.getItem('userData');
        const parsed = stored ? JSON.parse(stored) : {};

        const merged = {
          ...parsed,
          ...(userData || {}),
          profilePhoto: asset.uri,
        };

        setUserData?.(merged);
        await AsyncStorage.setItem('userData', JSON.stringify(merged));

        ToastAndroid.show(
          'Profile photo updated successfully!',
          ToastAndroid.SHORT,
        );
      }
    } catch (error) {
      Alert.alert(
        'Upload failed',
        error?.response?.data?.message || 'Something went wrong',
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const onDateChange = (event, date) => {
    if (Platform.OS === 'android') setShowDatePicker(false);
    if (date) {
      setSelectedDate(date);
      setUserInfo((prev) => ({...prev, dob: date}));
    }
  };

  const showDatepicker = () => setShowDatePicker(true);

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

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="white" />

      <CommonHeader title="Personal info" navigation={navigation} />

      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}>
        {/* Profile Circle */}
        <View style={styles.profileCircleContainer}>
          <View style={styles.profileCircle}>
            {uploadingImage ? (
              <ActivityIndicator size="large" color="#fff" />
            ) : userInfo.profilePhoto ? (
              <Image source={{uri: userInfo.profilePhoto}} style={styles.profileImage} />
            ) : (
              <Text style={styles.profileInitials}>
                {getInitials(userInfo.fullName || userData?.fullName)}
              </Text>
            )}
          </View>

          <TouchableOpacity
            style={styles.editIconContainer}
            onPress={handleProfileImageUpload}>
            <HugeiconsIcon
              icon={EditUser02Icon}
              size={moderateScale(20)}
              color="#00000075"
            />
          </TouchableOpacity>
        </View>

        {/* Personal Details Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal Details</Text>

            <TouchableOpacity
              onPress={async () => {
                if (isEditingPersonal) {
                  await handleUpdate(); // ✅ await
                  setIsEditingPersonal(false);
                } else {
                  handlePersonalUpdate();
                }
              }}>
              <Text
                style={[
                  styles.editText,
                  isEditingPersonal ? styles.updateText : styles.editTextActive,
                ]}>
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
                onChangeText={(text) =>
                  setUserInfo((prev) => ({...prev, fullName: text}))
                }
              />
            ) : (
              <Text style={styles.input}>
                {getDisplayValue('fullName', userInfo.fullName)}
              </Text>
            )}

            <Text style={styles.label}>DOB</Text>
            {isEditingPersonal ? (
              <TouchableOpacity
                style={styles.dateInputContainer}
                onPress={showDatepicker}
                activeOpacity={1}>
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
                  <HugeiconsIcon
                    icon={Calendar03Icon}
                    color="#C19945"
                    size={RFValue(22)}
                  />
                </View>

                {showDatePicker && (
                  <DateTimePicker
                    value={
                      userInfo.dob instanceof Date ? userInfo.dob : selectedDate
                    }
                    mode="date"
                    display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                    onChange={onDateChange}
                    maximumDate={new Date()}
                  />
                )}
              </TouchableOpacity>
            ) : (
              <View style={styles.fieldWithIcon}>
                <Text style={styles.input}>
                  {getDisplayValue('dob', userInfo.dob)}
                </Text>
                {userInfo.dob ? (
                  <TouchableOpacity
                    onPress={() => toggleRevealField('dob')}
                    style={styles.eyeIcon}>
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
            <View style={styles.fieldWithIcon}>
              <HugeiconsIcon
                icon={CheckmarkCircle01Icon}
                size={moderateScale(16)}
                color="#0A800EC2"
              />
              <Text style={[styles.input, {marginLeft: scale(10)}]}>
                {getDisplayValue('email', userInfo.email)}
              </Text>
              {userInfo.email ? (
                <TouchableOpacity
                  onPress={() => toggleRevealField('email')}
                  style={styles.eyeIcon}>
                  <HugeiconsIcon
                    icon={revealedFields.email ? ViewOffSlashIcon : ViewIcon}
                    size={20}
                    color="#C19945"
                  />
                </TouchableOpacity>
              ) : null}
            </View>

            <Text style={styles.label}>Mobile Number</Text>
            {isEditingPersonal ? (
              <TextInput
                style={styles.inputEdit}
                value={userInfo.mobile}
                onChangeText={(text) =>
                  setUserInfo((prev) => ({...prev, mobile: text}))
                }
                keyboardType="phone-pad"
                placeholder="Please tell us your number"
                placeholderTextColor="#C19945"
              />
            ) : (
              <View style={styles.fieldWithIcon}>
                <Text style={styles.input}>
                  {getDisplayValue('mobile', formatPhoneNumber(userInfo.mobile))}
                </Text>
                {userInfo.mobile ? (
                  <TouchableOpacity
                    onPress={() => toggleRevealField('mobile')}
                    style={styles.eyeIcon}>
                    <HugeiconsIcon
                      icon={
                        revealedFields.mobile ? ViewOffSlashIcon : ViewIcon
                      }
                      size={20}
                      color="#C19945"
                    />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
          </View>
        </View>

        {/* Address Details Card */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Addresses</Text>

            <TouchableOpacity
              onPress={async () => {
                if (isEditingAddress) {
                  await handleUpdate(); // ✅ await
                  setIsEditingAddress(false);
                } else {
                  handleAddressUpdate();
                }
              }}>
              <Text
                style={[
                  styles.editText,
                  isEditingAddress ? styles.updateText : styles.editTextActive,
                ]}>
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
                onChangeText={(text) =>
                  setUserInfo((prev) => ({...prev, presentAddress: text}))
                }
                multiline
              />
            ) : (
              <View style={styles.fieldWithIcon}>
                <Text style={styles.input}>
                  {revealedFields.presentAddress
                    ? userInfo.presentAddress
                    : userInfo.presentAddress
                      ? maskInfo.address(userInfo.presentAddress)
                      : 'Please tell us your present address'}
                </Text>
                {userInfo.presentAddress ? (
                  <TouchableOpacity
                    onPress={() => toggleRevealField('presentAddress')}
                    style={styles.eyeIcon}>
                    <HugeiconsIcon
                      icon={
                        revealedFields.presentAddress
                          ? ViewOffSlashIcon
                          : ViewIcon
                      }
                      size={20}
                      color="#C19945"
                    />
                  </TouchableOpacity>
                ) : null}
              </View>
            )}

            <Text style={styles.label}>Permanent Address</Text>
            {isEditingAddress ? (
              <TextInput
                style={[
                  styles.inputEdit,
                  {minHeight: 60, textAlignVertical: 'top'},
                ]}
                value={userInfo.permanentAddress}
                placeholder="Please tell us your permanent address"
                placeholderTextColor="#C19945"
                onChangeText={(text) =>
                  setUserInfo((prev) => ({...prev, permanentAddress: text}))
                }
                multiline
              />
            ) : (
              <View style={[styles.fieldWithIcon, {marginBottom: 16}]}>
                <Text style={styles.input}>
                  {revealedFields.permanentAddress
                    ? userInfo.permanentAddress
                    : userInfo.permanentAddress
                      ? maskInfo.address(userInfo.permanentAddress)
                      : 'Please tell us your permanent address'}
                </Text>
                {userInfo.permanentAddress ? (
                  <TouchableOpacity
                    onPress={() => toggleRevealField('permanentAddress')}
                    style={styles.eyeIcon}>
                    <HugeiconsIcon
                      icon={
                        revealedFields.permanentAddress
                          ? ViewOffSlashIcon
                          : ViewIcon
                      }
                      size={20}
                      color="#C19945"
                    />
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