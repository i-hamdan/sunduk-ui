import React, { useState, useEffect, useContext } from "react";
import { AppContext } from "../ContextApi";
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
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon, EditUser02Icon,CheckmarkCircle01Icon, Calendar03Icon, ViewIcon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from "react-native-safe-area-context";
import axios from "axios";
import { launchImageLibrary } from "react-native-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";


import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

const GOLD = "#C19945";

const PersonalInfoScreen = ({ navigation, route }) => {
    const { userData, setUserData, BACKEND_URL } = useContext(AppContext);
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
        permanentAddress: false
    });

    const toggleRevealField = (fieldName) => {
        setRevealedFields(prev => ({
            ...prev,
            [fieldName]: !prev[fieldName],
        }));
    };

    console.log("Route params:", route.params);


    const [userInfo, setUserInfo] = useState({
        fullName: route.params?.userData?.fullName || "",
        dob: route.params?.userData?.dob || "N/A",
        email: route.params?.userData?.email || "",
        mobile: route.params?.userData?.phoneNumber || "",
        presentAddress: route.params?.userData?.presentAddress || "",
        permanentAddress: route.params?.userData?.permanentAddress || "",
        profilePhoto: route.params?.userData?.profilePhoto || "",
    });


  function formatPhoneNumber(number) {
    if (!number) return "";

    // 1️⃣ Remove all spaces and non-digit characters (except +)
    let cleaned = number.replace(/\s+/g, "").replace(/[^0-9+]/g, "");

    // 2️⃣ If number does not start with '+', add +91
    if (!cleaned.startsWith("+")) {
      cleaned = "+91" + cleaned;
    }

    // 3️⃣ Handle case where number accidentally has leading zeros
    cleaned = cleaned.replace(/^(\+91)0+/, "$1");

    return cleaned;
  }



    useEffect(() => {
        if (!route.params?.mpinVerified) {
            navigation.replace('AuthMPIN', {
                requestType: 'USER_DETAILS',
                onSuccess: () => navigation.replace('PersonalInfo', { mpinVerified: true }),
            });
        }
    }, []);


    const handleUpdate = async () => {
        console.log("Preparing to update user info with:", userInfo);
        const payload = {
            uuid: userData.uuid,
            fullName: userInfo.fullName,
            dateOfBirth:
                userInfo.dob instanceof Date
                    ? userInfo.dob.toISOString().split("T")[0]
                    : null,
            email: userInfo.email,
            phoneNumber: userInfo.mobile
                ? userInfo.mobile.startsWith("+91")
                    ? userInfo.mobile
                    : `+91${userInfo.mobile}`
                : "",
            presentAddress: userInfo.presentAddress,
            permanentAddress: userInfo.permanentAddress,
            userRequestType: "UPDATE",
        };

        console.log("Update payload:", payload);

        try {
            const response = await axios.post(
                `${BACKEND_URL}/api/sunduk-service/user`,
                payload,
                {
                    headers: { "Content-Type": "application/json" },
                }
            );

            Alert.alert("Success", response.data.message);
        } catch (error) {
            console.error(
                "Error updating user info:",
                error?.response?.data || error.message
            );

            Alert.alert(
                "Update failed",
                error?.response?.data?.message || "Something went wrong"
            );
        }
    };


    const handleProfileImageUpload = async () => {
        try {
            if (Platform.OS === 'android') {
                if (Platform.Version >= 33) {
                    await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES
                    );
                } else {
                    await PermissionsAndroid.request(
                        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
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

            setUploadingImage(true); // 🔄 start loader

            const formData = new FormData();
            formData.append('uuid', userData.uuid);
            formData.append('photoRequestType', 'PROFILE_PHOTO');
            formData.append('multipartFile', {
                uri: asset.uri,
                type: asset.type,
                name: asset.fileName,
            });

            const response = await axios.post(
                `${BACKEND_URL}/api/sunduk-service/upload-photo`,
                formData,
                {
                    headers: {
                        'Content-Type': 'multipart/form-data',
                    },
                }
            );

            // ONLY AFTER SUCCESS
            if (response?.data?.message) {
                setUserInfo(prev => ({
                    ...prev,
                    profilePhoto: asset.uri,
                }));

                setUserData(prev => ({
                    ...prev,
                    profilePhoto: asset.uri,
                }));

                await AsyncStorage.setItem(
                    "userData",
                    JSON.stringify({ ...userData, profilePhoto: asset.uri })
                );

                ToastAndroid.show(
                    'Profile photo updated successfully!',
                    ToastAndroid.SHORT
                );
            }

        } catch (error) {
            Alert.alert(
                "Upload failed",
                error?.response?.data?.message || "Something went wrong"
            );
        } finally {
            setUploadingImage(false); // 🔄 stop loader
        }
    };

    const getDisplayValue = (fieldName, value) => {
        if (!value) {
            if (fieldName === 'dob') return 'Please tell us your date of birth';
            if (fieldName === 'mobile') return 'Please tell us your number';
            if (fieldName === 'presentAddress') return 'Please tell us your present address';
            if (fieldName === 'permanentAddress') return 'Please tell us your permanent address';
            return 'Not set';
        }

        if (revealedFields[fieldName]) {
            // Show full value
            if (fieldName === 'dob') return formatDate(value);
            return value;
        } else {
            // Show masked value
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
        }
    };


    const maskInfo = {
        dob: (dob) => {
            if (!dob) return "";

            // agar string hai like "17 Aug 2006"
            if (typeof dob === "string") {
                const year = dob.match(/\d{4}/)?.[0];
                return year ? `** *** ${year}` : dob;
            }

            // agar Date object hai
            if (dob instanceof Date) {
                return `** *** ${dob.getFullYear()}`;
            }

            return "";
        },
        email: (email) => {
            if (!email) return "";
            const [username, domain] = email.split('@');
            const maskedUsername = username.length > 2
                ? username[0] + '*'.repeat(username.length - 2) + username[username.length - 1]
                : '*'.repeat(username.length);
            return `${maskedUsername}@${domain}`;
        },
        phone: (phone) => {
            if (!phone) return "";
            return phone.replace(/\d(?=\d{4})/g, "*");
        },
        address: (address) => {
            if (!address) return "";
            return address.replace(/[a-zA-Z0-9]/g, "*");
        }
    };

    const onDateChange = (event, selectedDate) => {
        const currentDate = selectedDate || selectedDate === undefined ? selectedDate : userInfo.dob;
        setShowDatePicker(Platform.OS === 'ios');

        if (selectedDate) {
            setSelectedDate(selectedDate);
            setUserInfo({ ...userInfo, dob: selectedDate });
        }
    };

    const showDatepicker = () => {
        setShowDatePicker(true);
    };

    const handlePersonalUpdate = () => {
        if (!isEditingPersonal) {
            // Navigate to MPIN verification before allowing edit
            navigation.navigate("AuthMPIN", {
                requestType: "VERIFY_MPIN",
                onSuccess: () => setIsEditingPersonal(true), // callback to enable editing after verification
            });
        } else {
            setIsEditingPersonal(false);
        }
    };

    const handleAddressUpdate = () => {
        if (!isEditingAddress) {
            navigation.navigate("AuthMPIN", {
                requestType: "VERIFY_MPIN",
                onSuccess: () => setIsEditingAddress(true),
            });
        } else {
            setIsEditingAddress(false);
        }
    };

    const getInitials = (name) => {
        if (!name) return "";
        const parts = name.trim().split(" ").filter(Boolean);
        const first = parts[0]?.[0]?.toUpperCase() || "";
        const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
        return first + last;
    };

    const formatDate = (date) => {
        if (!date) return "";

        // string DOB directly show karo
        if (typeof date === "string") {
            return date;
        }

        if (date instanceof Date && !isNaN(date.getTime())) {
            const months = [
                "January", "February", "March", "April", "May", "June",
                "July", "August", "September", "October", "November", "December",
            ];

            return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
        }

        return "";
    };


    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle='dark-content' backgroundColor='white' />
            {/* Header */}
           <CommonHeader
      title="Personal info"
      navigation={navigation}
    //   rightIconPress={() => navigation.navigate("Fil")}
    />

            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Circle */}
                <View style={styles.profileCircleContainer}>
                    <View style={styles.profileCircle}>
                        {uploadingImage ? (
                            <ActivityIndicator size="large" color="#fff" />
                        ) : userInfo.profilePhoto ? (
                            <Image
                                source={{ uri: userInfo.profilePhoto }}
                                style={styles.profileImage}
                            />
                        ) : (
                            <Text style={styles.profileInitials}>
                                {getInitials(userData.fullName)}
                            </Text>
                        )}
                    </View>

                    <TouchableOpacity style={styles.editIconContainer} onPress={handleProfileImageUpload}>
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
                        <TouchableOpacity onPress={() => {
                            if (isEditingPersonal) {
                                console.log("Updating personal info...");
                                handleUpdate();
                                setIsEditingPersonal(false);
                            } else {
                                handlePersonalUpdate(); // verify MPIN before enabling edit
                            }
                        }}>
                            <Text style={[
                                styles.editText,
                                isEditingPersonal ? styles.updateText : styles.editTextActive
                            ]}>
                                {isEditingPersonal ? "Update" : "Edit"}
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
                                    setUserInfo({ ...userInfo, fullName: text })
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
                                activeOpacity={1}
                            >
                                <View pointerEvents="none">
                                    <TextInput
                                        style={[styles.inputEdit, styles.dateInput]}
                                        value={formatDate(userInfo.dob)}
                                        placeholder="Please tell us your date of birth"
                                        placeholderTextColor='#C19945'
                                        editable={false}
                                        pointerEvents="none"
                                    />
                                </View>
                                <View style={styles.calendarIconContainer}>
                                    <HugeiconsIcon icon={Calendar03Icon} color="#C19945" size={RFValue(22)} />
                                </View>
                                {showDatePicker && (
                                    <DateTimePicker
                                        value={selectedDate}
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
                                    {/* {revealedFields.dob ? 
                                        getDisplayValue('dob', formatDate(userInfo.dob)) : 
                                        (userInfo.dob ? maskInfo.dob(userInfo.dob) : 'Please tell us your date of birth')
                                    } */}
                                    {getDisplayValue('dob', userInfo.dob)}
                                </Text>
                                {userInfo.dob ? (
                                    <TouchableOpacity
                                        onPress={() => toggleRevealField('dob')}
                                        style={styles.eyeIcon}
                                    >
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
                            <View style={{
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
                                flexDirection: "row"
                            }}>
                                <HugeiconsIcon
                                    icon={CheckmarkCircle01Icon}
                                    size={moderateScale(16)}
                                    color="#0A800EC2"
                                />
                                <TextInput
                                    style={{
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
                                    }}
                                    value={userInfo.email}
                                    onChangeText={(text) => setUserInfo({ ...userInfo, email: text })}
                                />
                            </View>
                        ) : (
                            <View style={styles.fieldWithIcon}>
                                <Text style={styles.input}>
                                    {/* {revealedFields.email ? 
                                        userInfo.email : 
                                        (userInfo.email ? maskInfo.email(userInfo.email) : 'Not set')
                                    } */}
                                    {getDisplayValue('email', userInfo.email)}
                                </Text>
                                {userInfo.email ? (
                                    <TouchableOpacity
                                        onPress={() => toggleRevealField('email')}
                                        style={styles.eyeIcon}
                                    >
                                        <HugeiconsIcon
                                            icon={revealedFields.email ? ViewOffSlashIcon : ViewIcon}
                                            size={20}
                                            color="#C19945"
                                        />
                                    </TouchableOpacity>
                                ) : null}
                            </View>
                        )}

                        <Text style={styles.label}>Mobile Number</Text>
                        {isEditingPersonal ? (
                            <TextInput
                                style={styles.inputEdit}
                                value={userInfo.mobile}
                                onChangeText={(text) => setUserInfo({ ...userInfo, mobile: text })}
                                keyboardType="phone-pad"
                                placeholder="Please tell us your number"
                                placeholderTextColor='#C19945'
                            />
                        ) : (
                            <View style={styles.fieldWithIcon}>
                                <Text style={styles.input}>
                                    {/* {revealedFields.mobile ? 
                                        userInfo.mobile : 
                                        (userInfo.mobile ? maskInfo.phone(userInfo.mobile) : 'Please tell us your number')
                                    } */}
                                    {getDisplayValue('mobile', formatPhoneNumber(userInfo.mobile))}
                                </Text>
                                {userInfo.mobile ? (
                                    <TouchableOpacity
                                        onPress={() => toggleRevealField('mobile')}
                                        style={styles.eyeIcon}
                                    >
                                        <HugeiconsIcon
                                            icon={revealedFields.mobile ? ViewOffSlashIcon : ViewIcon}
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
                        <TouchableOpacity onPress={() => {
                            if (isEditingAddress) {
                                console.log("Updating address info...");
                                handleUpdate();
                                setIsEditingAddress(false);
                            } else {
                                handleAddressUpdate(); // verify MPIN before enabling edit
                            }
                        }}>
                            <Text style={[
                                styles.editText,
                                isEditingAddress ? styles.updateText : styles.editTextActive
                            ]}>
                                {isEditingAddress ? "Update" : "Edit"}
                            </Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.fieldContainer}>
                        <Text style={styles.label}>Present Address</Text>
                        {isEditingAddress ? (
                            <TextInput
                                style={[styles.inputEdit, { minHeight: 40 }]}
                                value={userInfo.presentAddress}
                                placeholder="Please tell us your present address"
                                placeholderTextColor='#C19945'
                                onChangeText={(text) =>
                                    setUserInfo({ ...userInfo, presentAddress: text })
                                }
                                multiline
                            />
                        ) : (
                            <View style={[styles.fieldWithIcon]}>
                                <Text style={styles.input}>
                                    {revealedFields.presentAddress ?
                                        userInfo.presentAddress :
                                        (userInfo.presentAddress ? maskInfo.address(userInfo.presentAddress) : 'Please tell us your present address')
                                    }
                                </Text>
                                {userInfo.presentAddress ? (
                                    <TouchableOpacity
                                        onPress={() => toggleRevealField('presentAddress')}
                                        style={styles.eyeIcon}
                                    >
                                        <HugeiconsIcon
                                            icon={revealedFields.presentAddress ? ViewOffSlashIcon : ViewIcon}
                                            size={20}
                                            color="#C19945"
                                        />
                                    </TouchableOpacity>
                                ) : null}
                            </View>
                        )}

                        <Text style={[styles.label]}>
                            Permanent Address
                        </Text>
                        {isEditingAddress ? (
                            <TextInput
                                style={[styles.inputEdit, { minHeight: 60, textAlignVertical: 'top' }]}
                                value={userInfo.permanentAddress}
                                placeholder="Please tell us your permanent address"
                                placeholderTextColor='#C19945'
                                onChangeText={(text) =>
                                    setUserInfo({ ...userInfo, permanentAddress: text })
                                }
                                multiline
                            />
                        ) : (
                            <View style={[styles.fieldWithIcon, { marginBottom: 16 }]}>
                                <Text style={styles.input}>
                                    {revealedFields.permanentAddress ?
                                        userInfo.permanentAddress :
                                        (userInfo.permanentAddress ? maskInfo.address(userInfo.permanentAddress) : 'Please tell us your permanent address')
                                    }
                                </Text>
                                {userInfo.permanentAddress ? (
                                    <TouchableOpacity
                                        onPress={() => toggleRevealField('permanentAddress')}
                                        style={styles.eyeIcon}
                                    >
                                        <HugeiconsIcon
                                            icon={revealedFields.permanentAddress ? ViewOffSlashIcon : ViewIcon}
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
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    header: {
        width: "100%",
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        backgroundColor: "#fff",
        paddingHorizontal: scale(12),
        paddingVertical: verticalScale(8),
        ...Platform.select({
            ios: {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 1 },
                shadowOpacity: 0.1,
                shadowRadius: 1,
            },
            android: { elevation: 3 },
        }),
    },
    headerTitle: {
        fontSize: RFValue(24),
        fontWeight: "500",
        color: GOLD,
    },
    scrollContainer: {
        paddingVertical: verticalScale(10),
        alignItems: "center", // centers all cards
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
        justifyContent: "center",
        alignItems: "center",
        elevation: 4,
    },
    profileInitials: {
        fontSize: RFValue(28),
        color: "#fff",
        fontWeight: "500",
        fontFamily: 'Poppins-Regular',
        marginTop: scale(4)
    },
    card: {
        width: "96%",
        backgroundColor: "#fff",
        borderRadius: scale(12),
        padding: scale(14),
        marginBottom: verticalScale(15),
        borderColor: "#C199454D",
        borderWidth: 1,
    },
    cardHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: verticalScale(8),
        paddingBottom: verticalScale(8),
        borderBottomWidth: 1,
        borderBottomColor: GOLD + '4D', // 30% opacity
    },
    cardTitle: {
        fontSize: RFValue(14),
        fontWeight: "500",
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
    editTextActive: {
        borderColor: '#C199454D',
    },
    fieldContainer: {
        marginTop: verticalScale(5),
        width: '100%',
        paddingHorizontal: scale(0),
    },
    label: {
        fontSize: RFValue(14),
        color: "#00000075",
        marginTop: scale(5),
        fontWeight: '500',
        width: '100%',
    },
    input: {
        fontSize: RFValue(14),
        color: "#000",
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
    eyeIcon: {
        padding: 5,
    },
    // Input field in edit mode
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
    dateInput: {
        paddingRight: scale(40), // Make room for the icon
    },
    calendarIconContainer: {
        position: 'absolute',
        right: scale(12),
        top: scale(16),
        transform: [{ translateY: -10 }],
        padding: scale(5),
    },
    profileImage: {
        width: '100%',
        height: '100%',
        borderRadius: scale(45),
        resizeMode: 'cover',
    },

});
