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
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowLeft02Icon, MessageQuestionIcon, Edit01Icon, Edit02Icon, EditUser02Icon, Calendar03Icon, EyeSlashIcon, EyeIcon } from "@hugeicons/core-free-icons";
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from "react-native-safe-area-context";

const GOLD = "#C19945";

const PersonalInfoScreen = ({ navigation }) => {
    const { userData } = useContext(AppContext);
    const [isEditingPersonal, setIsEditingPersonal] = useState(false);
    const [isEditingAddress, setIsEditingAddress] = useState(false);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [selectedDate, setSelectedDate] = useState(new Date());
    const [revealedFields, setRevealedFields] = useState({
        fullName: false,
        dob: false,
        email: false,
        mobile: false,
        presentAddress: false,
        permanentAddress: false
    });

    const [userInfo, setUserInfo] = useState({
        fullName: userData?.fullName || "",
        dob: "",
        email: userData?.email || "",
        mobile: "",
        presentAddress: "",
        permanentAddress: "",
    });

    const handleRevealField = (fieldName) => {
        navigation.navigate("AuthMPIN", {
            requestType: `VIEW_${fieldName.toUpperCase()}`,
            onSuccess: () => {
                setRevealedFields(prev => ({
                    ...prev,
                    [fieldName]: !prev[fieldName]
                }));
            }
        });
    };

    const getDisplayValue = (fieldName, value, maskFn) => {
        if (revealedFields[fieldName]) {
            return value || 'Not set';
        }
        return maskFn(value) || (fieldName === 'dob' ? 'Please tell us your date of birth' : 
                               fieldName === 'mobile' ? 'Please tell us your number' : 'Not set');
    };

    const maskInfo = {
        name: (fullName) => {
            if (!fullName) return "";
            const parts = fullName.trim().split(" ");
            const maskedParts = parts.map((part) => {
                if (part.length <= 2) return part[0] + "*";
                const visible = part[0];
                const stars = "*".repeat(part.length - 1);
                return visible + stars;
            });
            return maskedParts.join(" ");
        },

        dob: (dob) => {
            if (!dob) return "";

            // Handle both JS Date objects and formatted strings
            let dateObj;
            if (dob instanceof Date) {
                dateObj = dob;
            } else {
                const parsed = new Date(dob);
                if (isNaN(parsed.getTime())) return "";
                dateObj = parsed;
            }

            const year = dateObj.getFullYear();
            return `**-**-${year}`; // Example: **-**-1998
        },

        email: (email) => {
            if (!email) return "";
            const [name, domain] = email.split("@");
            const visiblePart = name.slice(0, Math.min(2, name.length));
            const stars = "*".repeat(Math.max(0, name.length - 2));
            return `${visiblePart}${stars}@${domain}`;
        },

        phone: (phone) => {
            if (!phone) return "";
            const visible = phone.slice(-4);
            const stars = "*".repeat(phone.length - 4);
            return `${stars}${visible}`;
        },

        address: (address) => {
            if (!address) return "";

            // Split by comma and trim each part
            const parts = address.split(",").map(p => p.trim()).filter(Boolean);

            // If no address parts, return masked
            if (parts.length === 0) return "****";

            // For all addresses, only show the last part (usually city/state/country)
            const lastPart = parts[parts.length - 1] || "";

            // Count the number of characters to mask (everything except last part + 2 characters of last part)
            const maskedLength = address.length - Math.min(2, lastPart.length);
            const maskedText = "*".repeat(maskedLength);

            return maskedText + lastPart.slice(-2);
        }

    }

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
                requestType: "EDIT_PERSONAL",
                onSuccess: () => setIsEditingPersonal(true), // callback to enable editing after verification
            });
        } else {
            setIsEditingPersonal(false);
        }
    };

    const handleAddressUpdate = () => {
        if (!isEditingAddress) {
            navigation.navigate("AuthMPIN", {
                requestType: "EDIT_ADDRESS",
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
        if (!date) return '';

        const dateObj = date instanceof Date ? date : new Date(date);

        // Check if the date is valid
        if (isNaN(dateObj.getTime())) {
            return '';
        }

        const months = [
            "January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December",
        ];

        return `${dateObj.getDate()} ${months[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
    };

    return (
        <SafeAreaView style={styles.container}>
            <StatusBar barStyle='dark-content' backgroundColor='white' />
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <HugeiconsIcon
                        icon={ArrowLeft02Icon}
                        size={moderateScale(28)}
                        color="black"
                    />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Personal info</Text>
                <HugeiconsIcon
                    icon={MessageQuestionIcon}
                    size={moderateScale(20)}
                    color={GOLD}
                />
            </View>

            <ScrollView
                contentContainerStyle={styles.scrollContainer}
                showsVerticalScrollIndicator={false}
            >
                {/* Profile Circle */}
                <View style={styles.profileCircleContainer}>
                    <View style={styles.profileCircle}>
                        <Text style={styles.profileInitials}>
                            {getInitials(userData.fullName)}
                        </Text>
                    </View>
                    <TouchableOpacity style={styles.editIconContainer} onPress={() => console.log('Edit Profile Picture')}>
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
                        <TouchableOpacity onPress={handlePersonalUpdate}>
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
                            <View style={styles.fieldWithIcon}>
                                <Text style={styles.input}>
                                    {getDisplayValue('fullName', userInfo.fullName, maskInfo.name)}
                                </Text>
                                <TouchableOpacity 
                                    onPress={() => handleRevealField('fullName')}
                                    style={styles.eyeIcon}
                                >
                                    <HugeiconsIcon
                                        icon={revealedFields.fullName ? EyeSlashIcon : EyeIcon}
                                        size={moderateScale(20)}
                                        color="#C19945"
                                    />
                                </TouchableOpacity>
                            </View>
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
                                {getDisplayValue('dob', formatDate(userInfo.dob), (val) => maskInfo.dob(val))}
                            </Text>
                            <TouchableOpacity 
                                onPress={() => handleRevealField('dob')}
                                style={styles.eyeIcon}
                            >
                                <HugeiconsIcon
                                    icon={revealedFields.dob ? EyeSlashIcon : EyeIcon}
                                    size={moderateScale(20)}
                                    color="#C19945"
                                />
                            </TouchableOpacity>
                        </View>
                    )}

                    <Text style={styles.label}>Email Address</Text>
                    {isEditingPersonal ? (
                        <TextInput
                            style={styles.inputEdit}
                            value={userInfo.email}
                            onChangeText={(text) => setUserInfo({ ...userInfo, email: text })}
                        />
                    ) : (
                        <View style={styles.fieldWithIcon}>
                            <Text style={styles.input}>
                                {getDisplayValue('email', userInfo.email, maskInfo.email)}
                            </Text>
                            <TouchableOpacity 
                                onPress={() => handleRevealField('email')}
                                style={styles.eyeIcon}
                            >
                                <HugeiconsIcon
                                    icon={revealedFields.email ? EyeSlashIcon : EyeIcon}
                                    size={moderateScale(20)}
                                    color="#C19945"
                                />
                            </TouchableOpacity>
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
                                {getDisplayValue('mobile', userInfo.mobile, maskInfo.phone)}
                            </Text>
                            <TouchableOpacity 
                                onPress={() => handleRevealField('mobile')}
                                style={styles.eyeIcon}
                            >
                                <HugeiconsIcon
                                    icon={revealedFields.mobile ? EyeSlashIcon : EyeIcon}
                                    size={moderateScale(20)}
                                    color="#C19945"
                                />
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </View>

            {/* Address Details Card */}
            <View style={styles.card}>
                <View style={styles.cardHeader}>
                    <Text style={styles.cardTitle}>Addresses</Text>
                    <TouchableOpacity onPress={handleAddressUpdate}>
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
                        <View style={styles.fieldWithIcon}>
                            <Text style={[styles.input, { marginBottom: 16, flex: 1 }]}>
                                {revealedFields.presentAddress ? 
                                    (userInfo.presentAddress || 'Please tell us your present address') : 
                                    (maskInfo.address(userInfo.presentAddress) || 'Please tell us your present address')
                                }
                            </Text>
                            <TouchableOpacity 
                                onPress={() => handleRevealField('presentAddress')}
                                style={styles.eyeIcon}
                            >
                                <HugeiconsIcon
                                    icon={revealedFields.presentAddress ? EyeSlashIcon : EyeIcon}
                                    size={moderateScale(20)}
                                    color="#C19945"
                                />
                            </TouchableOpacity>
                        </View>
                    )}

                    <Text style={[styles.label, { marginTop: 8 }]}>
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
                        <View style={styles.fieldWithIcon}>
                            <Text style={[styles.input, { flex: 1 }]}>
                                {revealedFields.permanentAddress ? 
                                    (userInfo.permanentAddress || 'Please tell us your permanent address') : 
                                    (maskInfo.address(userInfo.permanentAddress) || 'Please tell us your permanent address')
                                }
                            </Text>
                            <TouchableOpacity 
                                onPress={() => handleRevealField('permanentAddress')}
                                style={styles.eyeIcon}
                            >
                                <HugeiconsIcon
                                    icon={revealedFields.permanentAddress ? EyeSlashIcon : EyeIcon}
                                    size={moderateScale(20)}
                                    color="#C19945"
                                />
                            </TouchableOpacity>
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
        width: scale(85),
        height: scale(85),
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
    fieldWithIcon:{
        flexDirection:'row',
        alignItems:'flex-start',
        justifyContent:'space-between',
        marginRight:scale(14)
    },
    label: {
        fontSize: RFValue(14),
        color: "#00000075",
        marginTop: scale(4),
        fontWeight: '500',
        width: '100%',
    },
    // Input field in view mode
    input: {
        borderWidth: 0,
        fontSize: RFValue(14),
        color: "#000",
        marginBottom: verticalScale(6),
        backgroundColor: 'transparent',
        fontWeight: '400',
        width: '100%',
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
});
