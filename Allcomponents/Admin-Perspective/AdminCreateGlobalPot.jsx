import React, { useState, useContext, useEffect, useCallback } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    Switch,
    Alert,
} from "react-native";
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
    ArrowDown01Icon,
    Calendar03Icon,
    ImageUploadIcon,
    Location01Icon,
    LocationPinIcon,
    MessageQuestionIcon,
    MoreVerticalCircle01Icon,
    Tick02Icon,
    UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import CommonHeader from "../Reuseble componenets/CommonHeader";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import DateTimePicker from "@react-native-community/datetimepicker";
import { launchImageLibrary } from "react-native-image-picker";
import axios from "axios";
import { AppContext } from "../ContextApi";
import { useFocusEffect } from "@react-navigation/native";

import AdminUploadDocuments from "./AdminUploadDocument";
import { IMAGES } from '../../src/utils/constants/images';
const AdminCreateGlobalPotScreen = ({ route, navigation }) => {

    const [documentsData, setDocumentsData] = useState({
        kyc: [],
        hospital: [],
        supporting: [],
        custom: [],
        description: "",
        adminNote: "",
        beneficiaryName: "",
        beneficiaryRelation: "",
        createdAsAdmin: false,
        createdForSelf: false,
        admins: [],
        createdBy: null,
        testimonials: [],
    });


    // Upload Image States
    const [images, setImages] = useState([]);
    const [primaryIndex, setPrimaryIndex] = useState(null);
    const { BACKEND_URL, userData, } = useContext(AppContext);
    const [isPrivate, setIsPrivate] = useState(false);

    const [rememberMe, setRememberMe] = useState(false);
    const [goalAmount, setGoalAmount] = useState("");
    const [goalDate, setGoalDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [title, setTitle] = useState("");
    const [address, setAddress] = useState("");
    const [potId, setPotId] = useState(null);
    const [adminsFromBackend, setAdminsFromBackend] = useState([]);

    // Dropdown states
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showTypeDropdown, setShowTypeDropdown] = useState(false);
    const [showStatusDropdown, setShowStatusDropdown] = useState(false); // NEW
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedType, setSelectedType] = useState(null);
    const [selectedStatus, setSelectedStatus] = useState("Pending"); // NEW
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedCity, setSelectedCity] = useState(null);

    const [serverImages, setServerImages] = useState([]);

    console.log("Documents Info:", documentsData)
    console.log("uuid:", userData.uuid);

    // Dummy Data
    const CATEGORY_DATA = [
        "Medical",
        "Education",
        "Emergency",
        "Charity",
        "Personal",
    ];

    const TYPE_DATA = [
        "Normal",
        "Critical",
        "Urgent",
    ];

    // NEW: Status Data
    const STATUS_DATA = [
        // "Draft",
        "Pending Verification",
        "Verified",
        // "Approved",
        // "On Hold",
        // "Closed",
        // "Rejected",
    ];

    const COUNTRY_DATA = ["India", "UAE", "USA"];

    const CITY_DATA = {
        India: ["Delhi", "Mumbai", "Bangalore"],
        UAE: ["Dubai", "Abu Dhabi", "Sharjah"],
        USA: ["New York", "Los Angeles", "Chicago"],
    };

    useFocusEffect(
        useCallback(() => {
            fetchAdminFromBackend();
        }, [])
    );


    const fetchAdminFromBackend = async () => {
        try {
            console.log("FETCH ADMIN API HIT");
            console.log(BACKEND_URL)

            const formData = new FormData();
            formData.append("globalPotRequestType", "FETCH_ADMINS")

            const response = await axios.post(
                `${BACKEND_URL}/api/sunduk-service/global-pot`, formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data"
                    }
                });

            console.log("ADMIN RESPONSE DATA:", response.data.adminList);
            setAdminsFromBackend(response.data.adminList);

        } catch (error) {
            console.log("FETCH ADMIN ERROR:", {
                message: error.message,
                status: error.response?.status,
                data: error.response?.data,
            });
        }
    };


    // Close all dropdowns helper
    const closeAllDropdowns = () => {
        setShowCategoryDropdown(false);
        setShowTypeDropdown(false);
        setShowStatusDropdown(false);
        setShowCountryDropdown(false);
        setShowCityDropdown(false);
    };

    const pickImages = () => {
        launchImageLibrary(
            {
                mediaType: "photo",
                selectionLimit: 10,
                quality: 0.7,
            },
            (response) => {
                if (response.didCancel || response.errorCode) return;

                const selectedImages = response.assets.map((item) => ({
                    uri: item.uri,
                    name: item.fileName ?? `image_${Date.now()}.jpg`,
                    type: item.type ?? "image/jpeg",
                    rememberMe: false,
                }));

                setImages((prev) => {
                    const merged = [...prev, ...selectedImages].slice(0, 10);

                    if (!merged.some(img => img.rememberMe) && merged.length > 0) {
                        merged[0].rememberMe = true;
                    }

                    return merged;
                });
            }
        );
    };

    const formatDate = (date) => {
        if (!date) return "";

        const day = date.getDate();
        const monthNames = [
            "Jan", "Feb", "Mar", "Apr", "May", "Jun",
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        ];
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();

        return `${day} ${month} ${year}`;
    };

    const submitGlobalPot = async (requestType) => {
        try {
            const formData = new FormData();

            // ================= BASIC POT DATA =================
            formData.append("adminRequestType", requestType);
            // "CREATE_POT"  OR  "SAVE_DRAFT"
            formData.append("potScope", isPrivate ? "PRIVATE" : "PUBLIC");
            formData.append("caseTitle", title.trim());
            formData.append("caseCategory", selectedCategory?.toUpperCase());
            formData.append("potScope", "PUBLIC");
            formData.append("caseRequirementType", selectedType?.toUpperCase());

            // status different for draft
            formData.append(
                "potStatus",
                requestType === "DRAFT_POT"
                    ? "DRAFT"
                    : selectedStatus?.toUpperCase()
            );

            formData.append("address", address.trim());
            formData.append("city", selectedCity?.toUpperCase());
            formData.append("country", selectedCountry?.toUpperCase());

            formData.append("goalAmount", goalAmount ? String(goalAmount) : "0");
            formData.append(
                "goalDate",
                goalDate ? goalDate.toISOString().split("T")[0] : ""
            );

            // ================= ADMINS =================
            if (documentsData.admins?.length > 0) {
                documentsData.admins.forEach((uuid, index) => {
                    formData.append(`administrators[${index}].uuid`, uuid);
                });
            }

            // ================= CREATED BY =================
            if (documentsData.createdBy) {
                if (documentsData.createdBy.type === "BACKEND_USER") {
                    formData.append("creator.createdBy", documentsData.createdBy.uuid);
                }

                if (documentsData.createdBy.type === "MANUAL_USER") {
                    formData.append("creator.createdBy", documentsData.createdBy.name);
                    formData.append(
                        "creator.designation",
                        documentsData.createdBy.designation
                    );
                }
            }

            // ================= FLAGS =================
            formData.append("createdByAdmin", documentsData.createdAsAdmin);
            formData.append("createdForSelf", documentsData.createdForSelf);

            formData.append("description", documentsData.description || "");
            formData.append("beneficiaryName", documentsData.beneficiaryName || "");
            formData.append(
                "relationToBeneficiary",
                documentsData.beneficiaryRelation || ""
            );

            // ================= ADMIN NOTE =================
            formData.append(
                "adminNote",
                documentsData.adminNote || ""
            );


            // ================= TESTIMONIALS =================
            if (documentsData.testimonials?.length > 0) {
                documentsData.testimonials.forEach((item, index) => {
                    formData.append(`testimonials[${index}].authorName`, item.admin || "");
                    formData.append(
                        `testimonials[${index}].profession`,
                        item.beneficiaryRelation || ""
                    );
                    formData.append(
                        `testimonials[${index}].detail`,
                        item.createdBy || ""
                    );
                });
            }


            // ================= DOCUMENT FILES =================
            let docIndex = 0;

            const appendDocuments = (docs) => {
                docs.forEach((item) => {
                    if (
                        !item.document ||
                        !item.documentHeading?.trim() ||
                        !item.title?.trim()
                    ) {
                        return;
                    }

                    formData.append(
                        `documentFiles[${docIndex}].documentHeading`,
                        item.documentHeading
                    );

                    formData.append(
                        `documentFiles[${docIndex}].documentTitle`,
                        item.title
                    );

                    formData.append(
                        `documentFiles[${docIndex}].documentFile`,
                        {
                            uri: item.document.uri,
                            name: item.document.name || `doc_${docIndex}.jpg`,
                            type: item.document.type || "image/jpeg",
                        }
                    );

                    docIndex++;
                });
            };

            appendDocuments(documentsData.kyc);
            appendDocuments(documentsData.supporting);
            appendDocuments(documentsData.hospital);
            appendDocuments(documentsData.custom);

            console.log("Form Data Prepared:", formData);

            // ================= API CALL =================
            const response = await axios.post(
                `${BACKEND_URL}/api/sunduk-service/sunduk-admin`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                    timeout: 120000,
                }
            );

            console.log(`${requestType} SUCCESS:`, response.data);

            // Draft ke liye image upload nahi
            if (
                requestType === "CREATE_POT" &&
                images.length > 0 &&
                response.data?.globalPotId
            ) {
                await uploadImagesToServer(response.data.globalPotId);
            }

        } catch (error) {
            console.log(`${requestType} ERROR:`, {
                message: error.message,
                status: error.response?.status,
                data: error.response?.data,
            });
        }
    };

    const uploadImagesToServer = async (potId) => {
        try {
            const uploadedPaths = [];

            for (let i = 0; i < images.length; i++) {
                const img = images[i];
                const fileName = `${i + 1}.jpg`;

                const uploadUrl =
                    `https://wallet.sundukpay.com/upload/pots/${potId}/images/${fileName}`;

                console.log("UPLOADING TO:", uploadUrl);

                await fetch(uploadUrl, {
                    method: "PUT",
                    headers: {
                        "Content-Type": img.type || "image/jpeg",
                    },
                    body: await fetch(img.uri).then(res => res.blob()),
                });

                uploadedPaths.push(`pots/${potId}/images/${fileName}`);
            }

            const serverImageUrls = uploadedPaths.map((path) => ({
                uri: `https://wallet.sundukpay.com/media/${path}`,
            }));

            console.log("SERVER IMAGE URLS:", serverImageUrls);
            setServerImages(serverImageUrls);

        } catch (error) {
            console.error("Images Upload Error:", error);
        }
    };

    const markAsPrimary = (index) => {
        setImages(prev =>
            prev.map((img, i) => ({
                ...img,
                rememberMe: i === index,
            }))
        );
    };

    // Get status color based on selected status
    const getStatusColor = (status) => {
        switch (status) {
            // case "Draft":
            //     return "#6C7278";
            case "Pending Verification":
                return "#F5A623";
            case "Verified":
                return "#00A3EE";
            // case "Approved":
            //     return "#0A800E";
            // case "On Hold":
            //     return "#FF9500";
            // case "Closed":
            //     return "#8E8E93";
            // case "Rejected":
            //     return "#FF3B30";
            default:
                return "#000";
        }
    };

    return (
        <>
            <SafeAreaView style={styles.container}>
                <ScrollView>

                    {/* Header */}
                    <CommonHeader
                        navigation={navigation}
                        title="Create Global Pots"
                        rightComponent={
                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                                <TouchableOpacity>
                                    <HugeiconsIcon
                                        icon={MessageQuestionIcon}
                                        size={24}
                                        color='#C19945'
                                    />
                                </TouchableOpacity>
                                <TouchableOpacity style={{ marginLeft: scale(14) }}>
                                    <HugeiconsIcon
                                        icon={MoreVerticalCircle01Icon}
                                        size={24}
                                        color="#000"
                                    />
                                </TouchableOpacity>
                            </View>
                        }
                    />

                    <View style={{ paddingHorizontal: moderateScale(10), marginTop: moderateScale(20) }}>

                        {/* Public/Private switch */}
                        <View style={styles.privacyRow}>
                            <View style={{ flex: 1 }}>
                                <Text style={styles.privacyTitle}>
                                    {isPrivate ? "Private Pot" : "Public Pot"}
                                </Text>
                                <Text style={styles.privacySubtitle}>
                                    {isPrivate
                                        ? "Only invited people can view and contribute"
                                        : "Anyone can view and contribute to this pot"}
                                </Text>
                            </View>

                            <Switch
                                value={isPrivate}
                                onValueChange={setIsPrivate}
                                trackColor={{ false: "#E0E0E0", true: "#C19945" }}
                                thumbColor="#FFFFFF"
                            />
                        </View>

                        {/* Upload Image */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {/* Uploaded Images */}
                            {images.map((item, index) => (
                                <View key={index} style={styles.uploadBox}>
                                    <TouchableOpacity
                                        style={styles.checkboxWrapper}
                                        onPress={() => markAsPrimary(index)}
                                    >
                                        <View
                                            style={[
                                                styles.checkbox,
                                                item.rememberMe && styles.checkboxChecked,
                                            ]}
                                        >
                                            {item.rememberMe && (
                                                <HugeiconsIcon icon={Tick02Icon} size={12} color="#fff" />
                                            )}
                                        </View>
                                        <Text style={styles.rememberText}>Mark as Primary</Text>
                                    </TouchableOpacity>
                                    <Image source={{ uri: item.uri }} style={styles.uploadedImage} />
                                </View>
                            ))}

                            {images.length == 0 && (
                                <TouchableOpacity style={styles.uploadBox} onPress={pickImages}>
                                    <View style={styles.checkboxWrapper}>
                                        <TouchableOpacity
                                            style={styles.rememberContainer}
                                            onPress={() => setRememberMe(!rememberMe)}
                                        >
                                            <View style={[styles.checkbox, rememberMe && styles.checkboxChecked]}>
                                                {rememberMe && (
                                                    <HugeiconsIcon
                                                        icon={Tick02Icon}
                                                        size={moderateScale(14)}
                                                        color="#fff"
                                                    />
                                                )}
                                            </View>
                                            <Text style={styles.rememberText}>Mark as Primary</Text>
                                        </TouchableOpacity>
                                    </View>

                                    <View style={styles.uploadCenterContent}>
                                        <HugeiconsIcon
                                            icon={ImageUploadIcon}
                                            strokeWidth={1}
                                            color="#B9B9B9"
                                            size={60}
                                        />
                                        <Text style={styles.uploadText}>
                                            Upload an image ( JPG, PNG, HEIC max - 1MB )
                                        </Text>
                                    </View>
                                </TouchableOpacity>
                            )}

                            <TouchableOpacity style={styles.uploadBox} onPress={pickImages}>
                                <Text style={{ marginBottom: scale(10), color: '#00000075', fontWeight: '500' }}>
                                    Add more files to upload images
                                </Text>
                                <View style={styles.uploadImageContainer}>
                                    <Image source={{ uri: IMAGES.addpotimages.plus }} style={{ width: moderateScale(60), height: moderateScale(60) }} />
                                </View>
                                <Text style={{ marginTop: scale(10), fontSize: RFValue(12) }}>Add Files</Text>
                            </TouchableOpacity>
                        </ScrollView>

                        {/* ===== Category, Type, Status, Add User Row ===== */}
                        <View style={styles.filterRow}>

                            {/* Select Category */}
                            <View style={styles.filterWrapper}>
                                <TouchableOpacity
                                    style={styles.filterPill}
                                    onPress={() => {
                                        closeAllDropdowns();
                                        setShowCategoryDropdown(!showCategoryDropdown);
                                    }}
                                >
                                    <Text style={styles.filterText} numberOfLines={1}>
                                        {selectedCategory || "Select Category"}
                                    </Text>
                                    <HugeiconsIcon icon={ArrowDown01Icon} size={12} color="#000" />
                                </TouchableOpacity>

                                {showCategoryDropdown && (
                                    <View style={styles.dropdown}>
                                        {CATEGORY_DATA.map((item, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={styles.dropdownItem}
                                                onPress={() => {
                                                    setSelectedCategory(item);
                                                    setShowCategoryDropdown(false);
                                                }}
                                            >
                                                <Text style={styles.dropdownText}>{item}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>

                            {/* Select Type */}
                            <View style={styles.filterWrapper}>
                                <TouchableOpacity
                                    style={styles.filterPill}
                                    onPress={() => {
                                        closeAllDropdowns();
                                        setShowTypeDropdown(!showTypeDropdown);
                                    }}
                                >
                                    <Text style={styles.filterText} numberOfLines={1}>
                                        {selectedType || "Select Type"}
                                    </Text>
                                    <HugeiconsIcon icon={ArrowDown01Icon} size={12} color="#000" />
                                </TouchableOpacity>

                                {showTypeDropdown && (
                                    <View style={styles.dropdown}>
                                        {TYPE_DATA.map((item, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={styles.dropdownItem}
                                                onPress={() => {
                                                    setSelectedType(item);
                                                    setShowTypeDropdown(false);
                                                }}
                                            >
                                                <Text style={styles.dropdownText}>{item}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>

                            {/* ===== NEW: Status Dropdown ===== */}
                            <View style={styles.filterWrapper}>
                                <TouchableOpacity
                                    style={[
                                        styles.filterPill,
                                        styles.statusPillNew,
                                        // { borderColor: getStatusColor(selectedStatus) + "40" }
                                    ]}
                                    onPress={() => {
                                        closeAllDropdowns();
                                        setShowStatusDropdown(!showStatusDropdown);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.filterText,
                                            { color: getStatusColor(selectedStatus) }
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {selectedStatus || "Status"}
                                    </Text>
                                    <HugeiconsIcon
                                        icon={ArrowDown01Icon}
                                        size={12}
                                        color={getStatusColor(selectedStatus)}
                                    />
                                </TouchableOpacity>

                                {showStatusDropdown && (
                                    <View style={[styles.dropdown, styles.statusDropdown]}>
                                        {STATUS_DATA.map((item, index) => (
                                            <TouchableOpacity
                                                key={index}
                                                style={[
                                                    styles.dropdownItem,
                                                    selectedStatus === item && styles.dropdownItemSelected
                                                ]}
                                                onPress={() => {
                                                    setSelectedStatus(item);
                                                    setShowStatusDropdown(false);
                                                }}
                                            >
                                                <View style={[
                                                    styles.statusDot,
                                                    { backgroundColor: getStatusColor(item) }
                                                ]} />
                                                <Text style={[
                                                    styles.dropdownText,
                                                    { color: getStatusColor(item) }
                                                ]}>
                                                    {item}
                                                </Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>

                            {/* Add User */}
                            <TouchableOpacity style={styles.iconPill}>
                                <HugeiconsIcon icon={UserAdd01Icon} size={16} color="#0A800E" />
                            </TouchableOpacity>
                        </View>

                        {/* Title */}
                        <View style={styles.textArea}>
                            <Text style={styles.label}>Title</Text>
                            <TextInput
                                multiline
                                maxLength={120}
                                value={title}
                                onChangeText={setTitle}
                                placeholder="Title should be between 5 and 120 characters.
Keep it short and clear. For Example
Request for Medical Assistance"
                                placeholderTextColor="#9E9E9E"
                                style={styles.textAreaInput}
                            />
                        </View>

                        {/* Address */}
                        <View style={styles.textArea}>
                            <Text style={styles.label}>Address</Text>
                            <View style={styles.iconInput}>
                                <HugeiconsIcon
                                    icon={Location01Icon}
                                    strokeWidth={2}
                                    color="#9E9E9E"
                                    size={18}
                                />
                                <TextInput
                                    value={address}
                                    onChangeText={setAddress}
                                    placeholder="Flat 12B, ABC Apartments, MG Road"
                                    placeholderTextColor="#9E9E9E"
                                    style={styles.iconTextInput}
                                />
                            </View>

                            {/* Country & City */}
                            <View style={styles.row}>
                                <View style={styles.dropdownWrapper}>
                                    <Text style={styles.label}>Country</Text>
                                    <TouchableOpacity
                                        style={styles.selectBox}
                                        onPress={() => {
                                            setShowCountryDropdown(!showCountryDropdown);
                                            setShowCityDropdown(false);
                                        }}
                                    >
                                        <Text style={styles.selectText}>
                                            {selectedCountry || "Select Country"}
                                        </Text>
                                        <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
                                    </TouchableOpacity>

                                    {showCountryDropdown && (
                                        <View style={styles.dropdown}>
                                            {COUNTRY_DATA.map((country, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    style={styles.dropdownItem}
                                                    onPress={() => {
                                                        setSelectedCountry(country);
                                                        setSelectedCity(null);
                                                        setShowCountryDropdown(false);
                                                    }}
                                                >
                                                    <Text style={styles.dropdownText}>{country}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>

                                <View style={styles.dropdownWrapper}>
                                    <Text style={[styles.label, { marginLeft: moderateScale(100) }]}>City</Text>
                                    <TouchableOpacity
                                        style={[styles.selectBox, { marginLeft: moderateScale(20) }]}
                                        disabled={!selectedCountry}
                                        onPress={() => {
                                            if (!selectedCountry) return;
                                            setShowCityDropdown(!showCityDropdown);
                                            setShowCountryDropdown(false);
                                        }}
                                    >
                                        <Text style={styles.selectText}>
                                            {selectedCity || "Select City"}
                                        </Text>
                                        <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
                                    </TouchableOpacity>

                                    {showCityDropdown && selectedCountry && (
                                        <View style={styles.dropdown}>
                                            {CITY_DATA[selectedCountry].map((city, index) => (
                                                <TouchableOpacity
                                                    key={index}
                                                    style={styles.dropdownItem}
                                                    onPress={() => {
                                                        setSelectedCity(city);
                                                        setShowCityDropdown(false);
                                                    }}
                                                >
                                                    <Text style={styles.dropdownText}>{city}</Text>
                                                </TouchableOpacity>
                                            ))}
                                        </View>
                                    )}
                                </View>
                            </View>
                        </View>

                        {/* Goal Section */}
                        <View style={styles.goalRow}>
                            {/* Goal Amount */}
                            <View>
                                <Text style={styles.goalLabel}>Goal</Text>
                                <View style={styles.goalBox}>
                                    <Text style={styles.currency}>AED</Text>
                                    <TextInput
                                        placeholder="0.00"
                                        keyboardType="numeric"
                                        value={goalAmount}
                                        onChangeText={setGoalAmount}
                                        style={styles.goalInput}
                                        placeholderTextColor="#C19945"
                                    />
                                </View>
                            </View>

                            {/* Goal Date */}
                            <View>
                                <Text style={[styles.goalLabel, { marginLeft: moderateScale(40) }]}>Goal Date</Text>
                                <TouchableOpacity
                                    style={styles.goalBox}
                                    onPress={() => setShowDatePicker(true)}
                                >
                                    <Text style={styles.goalDateText}>
                                        {goalDate ? formatDate(goalDate) : "Select Date"}
                                    </Text>
                                    <HugeiconsIcon
                                        icon={Calendar03Icon}
                                        size={18}
                                        color="#C19945"
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        {/* Date Picker */}
                        {showDatePicker && (
                            <DateTimePicker
                                value={goalDate || new Date()}
                                mode="date"
                                display="default"
                                minimumDate={new Date()}
                                onChange={(event, selectedDate) => {
                                    setShowDatePicker(false);
                                    if (selectedDate) {
                                        setGoalDate(selectedDate);
                                    }
                                }}
                            />
                        )}

                        {/* Documents section */}
                        <View style={{ marginTop: moderateScale(20) }}>
                            <AdminUploadDocuments
                                value={documentsData}
                                onChange={setDocumentsData}
                                backendAdmin={adminsFromBackend}
                            />
                        </View>

                        {/* ===== Bottom Actions ===== */}
                        <View style={styles.bottomActions}>
                            <TouchableOpacity style={styles.buttonWrapper}>
                                <View style={styles.buttonBase}>
                                    <TouchableOpacity style={styles.button} activeOpacity={0.7}
                                        onPress={() => submitGlobalPot("DRAFT_POT")}
                                    >
                                        <Text style={styles.saveDraft}>Save Draft</Text>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>

                            <View style={{ flexDirection: "row", gap: moderateScale(8) }}>
                                <TouchableOpacity style={styles.previewBtn}>
                                    <Text style={styles.previewText}>Preview</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.publishBtn} onPress={() => submitGlobalPot("CREATE_POT")}>
                                    <Text style={styles.publishText}>Publish</Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>

                    {serverImages.map((img, index) => (
                        <View key={index} style={styles.uploadBox}>
                            <Image source={{ uri: img.uri }} style={styles.uploadedImage} />
                            {img.rememberMe && (
                                <Text style={{ color: "#C19945", marginTop: 6 }}>Primary Image</Text>
                            )}
                        </View>
                    ))}

                </ScrollView>
            </SafeAreaView>
        </>
    );
};

export default AdminCreateGlobalPotScreen;

const PRIMARY = "#C19945";
const BORDER = "#C199454D";
const PLACEHOLDER = "#9E9E9E";
const BG_LIGHT = "#FFF9F0";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },

    // Privacy Switch
    privacyRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        paddingHorizontal: moderateScale(14),
        paddingVertical: moderateScale(12),
        marginBottom: moderateScale(20),
        backgroundColor: "#FFF",
    },

    privacyTitle: {
        fontSize: RFValue(14),
        fontWeight: "500",
        color: "#000",
    },

    privacySubtitle: {
        fontSize: RFValue(10),
        color: "#6C7278",
        marginTop: moderateScale(4),
    },


    uploadBox: {
        height: moderateScale(160),
        width: moderateScale(300),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: 16,
        justifyContent: "center",
        alignItems: "center",
        marginBottom: 20,
        marginRight: scale(12),
        position: "relative",
        paddingHorizontal: moderateScale(18),
        backgroundColor: "#fff",
        shadowColor: "#C19945",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,
        elevation: 10,
    },

    // ===== UPDATED: Filter Row with proper spacing =====
    filterRow: {
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: moderateScale(20),
        gap: moderateScale(4), // Reduced gap
    },

    // ===== NEW: Filter Wrapper for dropdown positioning =====
    filterWrapper: {
        flex: 1,
        position: "relative",
        zIndex: 100,
    },

    // ===== UPDATED: Filter Pill with compact design =====
    filterPill: {
        height: verticalScale(36),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(10),
        paddingHorizontal: moderateScale(6),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff",
        gap: moderateScale(2),
    },

    filterText: {
        fontSize: RFValue(9),
        color: "#000",
        fontWeight: "400",
        flex: 1,
    },

    // ===== NEW: Status Pill specific styles =====
    statusPillNew: {
        backgroundColor: "#FAFAFA",
    },

    // ===== NEW: Status Dropdown specific styles =====
    statusDropdown: {
        width: moderateScale(140),
        right: 0,
        left: "auto",
    },

    // ===== NEW: Status dot indicator =====
    statusDot: {
        width: moderateScale(6),
        height: moderateScale(6),
        borderColor: BORDER,
        borderRadius: moderateScale(3),
        marginRight: moderateScale(6),
    },

    // ===== NEW: Selected dropdown item =====
    dropdownItemSelected: {
        backgroundColor: "#F5F5F5",
    },

    // ===== UPDATED: Icon Pill (Add User) =====
    iconPill: {
        width: verticalScale(36),
        height: verticalScale(36),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(10),
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },

    checkboxWrapper: {
        position: "absolute",
        top: moderateScale(10),
        left: moderateScale(10),
        flexDirection: "row",
        alignItems: "center",
        zIndex: 10,
        elevation: 10,
        backgroundColor: "#FFFFFFE6",
        paddingHorizontal: moderateScale(8),
        paddingVertical: moderateScale(4),
        borderRadius: moderateScale(12),
    },

    uploadCenterContent: {
        alignItems: "center",
        justifyContent: "center",
        marginTop: moderateScale(10)
    },

    uploadText: {
        marginTop: moderateScale(8),
        fontSize: RFValue(10),
        color: '#00000075',
        fontWeight: '500'
    },

    rememberContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },

    checkbox: {
        width: scale(12),
        height: scale(12),
        borderWidth: 1.5,
        borderColor: '#C19945',
        borderRadius: moderateScale(3),
        marginRight: scale(8),
        justifyContent: 'center',
        alignItems: 'center',
    },

    checkboxChecked: {
        backgroundColor: '#C19945',
        borderColor: '#C19945',
    },

    rememberText: {
        fontSize: RFValue(9),
        color: '#6C7278',
        fontWeight: '500',
    },

    uploadImageContainer: {
        borderWidth: 1,
        borderColor: '#C199454D',
        borderRadius: scale(32),
    },

    row: {
        flexDirection: "row",
        gap: moderateScale(14),
        justifyContent: 'space-between'
    },

    selectBox: {
        flex: 1,
        height: verticalScale(40),
        width: moderateScale(120),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        paddingHorizontal: moderateScale(14),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff",
    },

    selectText: {
        fontSize: moderateScale(10),
        color: "#000000",
    },

    label: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#000",
    },

    textArea: {
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        padding: moderateScale(10),
        marginBottom: verticalScale(20),
    },

    textAreaInput: {
        fontSize: moderateScale(12),
        minHeight: verticalScale(60),
        textAlignVertical: "top",
        color: "#2B2B2B",
        fontFamily: 'Poppins-Regular',
    },

    iconInput: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        paddingHorizontal: moderateScale(14),
        height: verticalScale(44),
        marginBottom: verticalScale(10),
        gap: moderateScale(8),
    },

    iconTextInput: {
        flex: 1,
        fontSize: moderateScale(12),
        color: "#2B2B2B",
        fontFamily: 'Poppins-Regular',
        marginTop: moderateScale(4),
    },

    goalRow: {
        flexDirection: "row",
        gap: moderateScale(12),
        justifyContent: 'space-between',
    },

    goalLabel: {
        fontSize: RFValue(14),
        fontWeight: "500",
        color: "#00000075",
    },

    goalBox: {
        height: verticalScale(40),
        width: moderateScale(120),
        borderWidth: 1,
        borderColor: '#C199454D',
        borderRadius: moderateScale(12),
        paddingHorizontal: moderateScale(10),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff",
    },

    currency: {
        fontSize: RFValue(10),
        fontWeight: "400",
        color: "#000",
        marginTop: moderateScale(4)
    },

    goalInput: {
        flex: 1,
        fontSize: RFValue(14),
        color: "#C19945",
    },

    goalDateText: {
        fontSize: moderateScale(12),
        color: "#000",
        fontWeight: '400',
        marginTop: moderateScale(4),
        marginRight: moderateScale(4),
    },

    uploadedImage: {
        width: "100%",
        height: "100%",
        borderRadius: 16,
        resizeMode: "contain",
        zIndex: 1,
    },

    dropdownWrapper: {
        position: "relative",
        flex: 1,
    },

    dropdown: {
        position: "absolute",
        top: verticalScale(38),
        width: "100%",
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(10),
        zIndex: 1000,
        elevation: 20,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.15,
        shadowRadius: 8,
    },

    dropdownItem: {
        paddingVertical: verticalScale(8),
        paddingHorizontal: moderateScale(10),
        borderBottomWidth: 0.5,
        borderBottomColor: "#EDEDED",
        flexDirection: "row",
        alignItems: "center",
    },

    dropdownText: {
        fontSize: RFValue(9),
        color: "#000",
        fontWeight: '400'
    },

    bottomActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: moderateScale(20),
        marginBottom: moderateScale(16)
    },

    saveDraft: {
        fontSize: RFValue(12),
        color: "#C19945",
        fontWeight: "500",
    },

    previewBtn: {
        borderWidth: 1,
        borderColor: "#C19945",
        borderRadius: 14,
        paddingHorizontal: moderateScale(10),
        paddingVertical: moderateScale(4),
        backgroundColor: "#FFF",
    },

    previewText: {
        fontSize: RFValue(12),
        color: "#C19945",
        fontWeight: "500",
    },

    publishBtn: {
        backgroundColor: "#C19945",
        borderRadius: 14,
        paddingHorizontal: moderateScale(12),
        paddingVertical: moderateScale(5),
    },

    publishText: {
        fontSize: RFValue(12),
        color: "#FFF",
        fontWeight: "500",
    },

    buttonWrapper: {
        alignItems: "center",
        marginBottom: moderateScale(2),
    },

    buttonBase: {
        backgroundColor: "#C19945",
        borderRadius: scale(20),
        paddingBottom: verticalScale(2),
    },

    button: {
        backgroundColor: "#FFFFFF",
        borderRadius: scale(12),
        paddingHorizontal: scale(8),
        paddingVertical: verticalScale(2),
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#C19945",
        shadowOpacity: 0.6,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 4 },
        elevation: 12,
    },

    buttonText: {
        color: "#C19945",
        fontSize: RFValue(10),
        fontWeight: "500",
    },
});