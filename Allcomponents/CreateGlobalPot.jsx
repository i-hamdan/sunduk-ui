import React, { useState, useContext, useEffect, useCallback, useRef } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
    Alert,
    Switch,
} from "react-native";
import { IMAGES } from '../src/utils/constants/images';
import { moderateScale, scale, verticalScale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
    ArrowDown01Icon,
    Calendar03Icon,
    ImageUploadIcon,
    Location01Icon,
    MessageQuestionIcon,
    MoreVerticalCircle01Icon,
    Tick02Icon,
    UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import CommonHeader from "./Reuseble componenets/CommonHeader";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import DateTimePicker from "@react-native-community/datetimepicker";
import { launchImageLibrary } from "react-native-image-picker";
import axios from "axios";
import { AppContext } from "./ContextApi";
import { useFocusEffect } from "@react-navigation/native";
import UploadDocuments from "./UploadDocument";

const CreateGlobalPotScreen = ({ route, navigation }) => {
    const uploadDocumentsRef = useRef(null);
    const scrollViewRef = useRef(null);
    const sectionPositionsRef = useRef({});

    const [documentsData, setDocumentsData] = useState({
        kyc: [],
        hospital: [],
        supporting: [],
        custom: [],
        description: "",
        beneficiaryName: "",
        beneficiaryRelation: "",
        createdAsAdmin: false,
        createdForSelf: false,
        admins: [],
        createdBy: null,
    });

    const [images, setImages] = useState([]);

    const {
        BACKEND_URL,
        userData,
        showNotificationForGoalExceed,
    } = useContext(AppContext);

    const [isPrivate, setIsPrivate] = useState(false);
    const [submittingType, setSubmittingType] = useState(null);
    const [goalAmount, setGoalAmount] = useState("");
    const [goalDate, setGoalDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [title, setTitle] = useState("");
    const [address, setAddress] = useState("");
    const [adminsFromBackend, setAdminsFromBackend] = useState([]);
    const [errors, setErrors] = useState({});

    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showTypeDropdown, setShowTypeDropdown] = useState(false);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedType, setSelectedType] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedCity, setSelectedCity] = useState(null);

    const CATEGORY_DATA = [
        "Medical",
        "Education",
        "Emergency",
        "Community",
        "Personal",
    ];

    const TYPE_DATA = ["Normal", "Critical", "Urgent"];
    const COUNTRY_DATA = ["India", "UAE", "USA"];

    const CITY_DATA = {
        India: ["Delhi", "Mumbai", "Bangalore"],
        UAE: ["Dubai", "Abu Dhabi", "Sharjah"],
        USA: ["New York", "Los Angeles", "Chicago"],
    };

    useEffect(() => {
        setSelectedType((prev) => prev ?? "Normal");
        setSelectedCountry((prev) => prev ?? "India");
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchAdminFromBackend();
        }, [])
    );

    const fetchAdminFromBackend = async () => {
        try {
            const formData = new FormData();
            formData.append("globalPotRequestType", "FETCH_ADMINS");

            const response = await axios.post(
                `${BACKEND_URL}/api/sunduk-service/global-pot`,
                formData,
                {
                    headers: {
                        "Content-Type": "multipart/form-data",
                    },
                }
            );

            setAdminsFromBackend(response.data.adminList);
        } catch (error) {
            console.log("FETCH ADMIN ERROR:", error.message);
        }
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
                    isPrimary: false,
                }));

                setImages((prev) => {
                    const merged = [...prev, ...selectedImages].slice(0, 10);
                    if (!merged.some((img) => img.isPrimary) && merged.length > 0) {
                        merged[0].isPrimary = true;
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
            "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
        ];
        const month = monthNames[date.getMonth()];
        const year = date.getFullYear();
        return `${day} ${month} ${year}`;
    };

    const validatePublish = () => {
        const nextErrors = {};

        const trimmedTitle = title.trim();
        if (trimmedTitle.length < 5 || trimmedTitle.length > 120) {
            nextErrors.title = "Case title must be between 5 and 120 characters.";
        }

        if (!selectedCategory) {
            nextErrors.selectedCategory = "Please select a category.";
        }

        if (!address.trim()) {
            nextErrors.address = "Address is required.";
        }

        if (!selectedCity) {
            nextErrors.selectedCity = "City is required.";
        }

        const parsedGoalAmount = Number(String(goalAmount).replace(/,/g, "").trim());
        if (!goalAmount || Number.isNaN(parsedGoalAmount) || parsedGoalAmount <= 1000) {
            nextErrors.goalAmount = "Goal amount must be greater than ₹1,000.";
        }

        if (!goalDate) {
            nextErrors.goalDate = "Please select a future date.";
        } else {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const selected = new Date(goalDate);
            selected.setHours(0, 0, 0, 0);
            if (selected <= today) {
                nextErrors.goalDate = "Please select a future date.";
            }
        }

        return nextErrors;
    };

    const scrollToFirstError = (nextErrors) => {
        const keyOrder = [
            "selectedCategory",
            "title",
            "address",
            "selectedCity",
            "goalAmount",
            "goalDate",
        ];

        const firstKey = keyOrder.find((k) => nextErrors[k]);
        if (!firstKey) return;

        const sectionKeyMap = {
            selectedCategory: "caseOverview",
            title: "caseOverview",
            address: "location",
            selectedCity: "location",
            goalAmount: "goal",
            goalDate: "goal",
        };

        const sectionKey = sectionKeyMap[firstKey];
        const y = sectionPositionsRef.current[sectionKey];
        if (typeof y === "number") {
            scrollViewRef.current?.scrollTo({ y: Math.max(0, y - 20), animated: true });
        }
    };

    const resetForm = () => {
        setTitle("");
        setAddress("");
        setGoalAmount("");
        setGoalDate(null);
        setSelectedCategory(null);
        setSelectedType("Normal");
        setSelectedCity(null);
        setSelectedCountry("India");
        setImages([]);
        setDocumentsData({
            kyc: [],
            hospital: [],
            supporting: [],
            custom: [],
            description: "",
            beneficiaryName: "",
            beneficiaryRelation: "",
            createdAsAdmin: false,
            createdForSelf: false,
            admins: [],
            createdBy: null,
        });
        setErrors({});
    };

    const submitGlobalPot = async (requestType) => {
        try {
            if (submittingType) return;
            setSubmittingType(requestType);

            if (requestType === "CREATE_POT") {
                const createPotErrors = validatePublish();
                setErrors(createPotErrors);
                const hasCreatePotErrors = Object.keys(createPotErrors).length > 0;

                let hasDocumentErrors = false;
                if (uploadDocumentsRef.current) {
                    const isDocumentsValid = uploadDocumentsRef.current.validateAllFields();
                    hasDocumentErrors = !isDocumentsValid;
                }

                if (hasCreatePotErrors || hasDocumentErrors) {
                    if (hasCreatePotErrors) {
                        scrollToFirstError(createPotErrors);
                    }
                    setSubmittingType(null);
                    return;
                }
            }

            const formData = new FormData();

            formData.append("globalPotRequestType", requestType);
            formData.append("potScope", isPrivate ? "PRIVATE" : "PUBLIC");
            formData.append("caseTitle", title.trim());
            formData.append("caseCategory", selectedCategory?.toUpperCase() || "");
            formData.append("potScope", "PUBLIC");
            formData.append("caseRequirementType", selectedType?.toUpperCase() || "NORMAL");
            formData.append(
                "potStatus",
                requestType === "DRAFT_POT" ? "DRAFT" : "PENDING_VERIFICATION"
            );
            formData.append("address", address.trim());
            formData.append("city", selectedCity?.toUpperCase() || "");
            formData.append("country", selectedCountry?.toUpperCase() || "INDIA");
            formData.append("goalAmount", goalAmount ? String(goalAmount) : "0");
            formData.append(
                "goalDate",
                goalDate ? goalDate.toISOString().split("T")[0] : ""
            );

            //Admins - check the format your backend expects
            if (documentsData.admins?.length > 0) {
                documentsData.admins.forEach((uuid, index) => {
                    formData.append(`administrators[${index}].uuid`, uuid);
                });
            }

            //Created By - check the format your backend expects
            if (documentsData.createdBy) {
                if (documentsData.createdBy.type === "BACKEND_USER") {
                    formData.append("creator.createdBy", documentsData.createdBy.uuid);
                }
                if (documentsData.createdBy.type === "MANUAL_USER") {
                    formData.append("creator.createdBy", documentsData.createdBy.name);
                    formData.append("creator.designation", documentsData.createdBy.designation || "");
                }
            }

            formData.append("createdByAdmin", String(documentsData.createdAsAdmin));
            formData.append("createdForSelf", String(documentsData.createdForSelf));
            formData.append("description", documentsData.description || "");
            formData.append("beneficiaryName", documentsData.beneficiaryName || "");
            formData.append("relationToBeneficiary", documentsData.beneficiaryRelation || "");

            //Document Files
            let docIndex = 0;
            const appendDocuments = (docs) => {
                docs.forEach((item) => {
                    if (!item.document || !item.documentHeading?.trim() || !item.title?.trim()) {
                        return;
                    }
                    formData.append(`documentFiles[${docIndex}].documentHeading`, item.documentHeading);
                    formData.append(`documentFiles[${docIndex}].documentTitle`, item.title);
                    formData.append(`documentFiles[${docIndex}].documentFile`, {
                        uri: item.document.uri,
                        name: item.document.name || `doc_${docIndex}.jpg`,
                        type: item.document.type || "image/jpeg",
                    });
                    docIndex++;
                });
            };

            appendDocuments(documentsData.kyc || []);
            appendDocuments(documentsData.supporting || []);
            appendDocuments(documentsData.hospital || []);
            appendDocuments(documentsData.custom || []);

            // Log the FormData for debugging
            console.log("Submitting Global Pot with data:", formData);

            // API Call with better error handling
            const response = await axios.post(
                `${BACKEND_URL}/api/sunduk-service/global-pot`,
                formData,
                {
                    headers: { "Content-Type": "multipart/form-data" },
                    timeout: 120000,
                }
            );

            console.log(`${requestType} SUCCESS:`, response.data);

            if (requestType === "CREATE_POT" && images.length > 0 && response.data?.globalPotId) {
                await uploadImagesToServer(response.data.globalPotId);
            }

            if (requestType === "CREATE_POT") {
                showNotificationForGoalExceed({
                    Title1: "Pot Published Successfully!",
                    Title2: "Your global pot has been created and is pending verification.",
                });
                // resetForm();
                // setTimeout(() => {
                //     navigation.navigate("MainTabs", {
                //         screen: "Community",
                //     });
                // }, 3000);
            } else if (requestType === "DRAFT_POT") {
                showNotificationForGoalExceed({
                    Title1: "Draft Saved Successfully!",
                    Title2: "Your draft has been saved. You can continue editing later.",
                });
                setTimeout(() => {
                    navigation.goBack();
                }, 3000);
            }

        } catch (error) {
            // BETTER ERROR LOGGING
            console.log(`${requestType} ERROR:`, {
                message: error.message,
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                headers: error.response?.headers,
            });

            // Show more detailed error to user
            const errorMessage = error.response?.data?.message
                || error.response?.data?.error
                || error.message
                || "Something went wrong";

            Alert.alert(
                "Error",
                `${requestType === "CREATE_POT" ? "Failed to publish pot" : "Failed to save draft"}: ${errorMessage}`
            );
        } finally {
            setSubmittingType(null);
        }
    };


    const uploadImagesToServer = async (potId) => {
        try {
            for (let i = 0; i < images.length; i++) {
                const img = images[i];
                const fileName = `${i + 1}.jpg`;
                const uploadUrl = `https://wallet.sundukpay.com/upload/pots/${potId}/images/${fileName}`;

                await fetch(uploadUrl, {
                    method: "PUT",
                    headers: {
                        "Content-Type": img.type || "image/jpeg",
                    },
                    body: await fetch(img.uri).then((res) => res.blob()),
                });
            }
        } catch (error) {
            console.error("Images Upload Error:", error);
        }
    };

    const markAsPrimary = (index) => {
        setImages((prev) =>
            prev.map((img, i) => ({
                ...img,
                isPrimary: i === index,
            }))
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView ref={scrollViewRef} keyboardShouldPersistTaps="handled">
                {/* Header */}
                <CommonHeader
                    navigation={navigation}
                    title="Create Global Pots"
                    rightComponent={
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <TouchableOpacity>
                                <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C19945" />
                            </TouchableOpacity>
                            <TouchableOpacity style={{ marginLeft: scale(14) }}>
                                <HugeiconsIcon icon={MoreVerticalCircle01Icon} size={24} color="#000" />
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
                        {images.map((item, index) => (
                            <View key={index} style={styles.uploadBox}>
                                <TouchableOpacity
                                    style={styles.checkboxWrapper}
                                    onPress={() => markAsPrimary(index)}
                                >
                                    <View style={[styles.checkbox, item.isPrimary && styles.checkboxChecked]}>
                                        {item.isPrimary && (
                                            <HugeiconsIcon icon={Tick02Icon} size={12} color="#fff" />
                                        )}
                                    </View>
                                    <Text style={styles.rememberText}>Mark as Primary</Text>
                                </TouchableOpacity>
                                <Image source={{ uri: item.uri }} style={styles.uploadedImage} />
                            </View>
                        ))}

                        {images.length === 0 && (
                            <TouchableOpacity style={styles.uploadBox} onPress={pickImages}>
                                <View style={styles.checkboxWrapper}>
                                    <View style={styles.checkbox} />
                                    <Text style={styles.rememberText}>Mark as Primary</Text>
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
                            <Text style={styles.addMoreText}>Add more files to upload images</Text>
                            <View style={styles.uploadImageContainer}>
                                <Image
                                    source={{ uri: IMAGES.addpotimages.plus }}
                                    style={{ width: moderateScale(60), height: moderateScale(60) }}
                                />
                            </View>
                            <Text style={styles.addFilesText}>Add Files</Text>
                        </TouchableOpacity>
                    </ScrollView>

                    {/* Filter Row */}
                    <View
                        style={styles.filterRow}
                        onLayout={(e) => {
                            sectionPositionsRef.current["caseOverview"] = e.nativeEvent.layout.y;
                        }}
                    >
                        {/* Select Category */}
                        <View style={{ flex: 1, }}>
                            <TouchableOpacity
                                style={[styles.filterPill, errors.selectedCategory && styles.errorBorder]}
                                onPress={() => {
                                    setShowCategoryDropdown(!showCategoryDropdown);
                                    setShowTypeDropdown(false);
                                }}
                            >
                                <Text style={styles.filterText}>
                                    {selectedCategory || "Select Category"}
                                </Text>
                                <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
                            </TouchableOpacity>

                            {showCategoryDropdown && (
                                <View style={styles.dropdown}>
                                    {CATEGORY_DATA.map((item, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.dropdownItem}
                                            onPress={() => {
                                                setSelectedCategory(item);
                                                setErrors((prev) => {
                                                    const { selectedCategory: _, ...rest } = prev;
                                                    return rest;
                                                });
                                                setShowCategoryDropdown(false);
                                            }}
                                        >
                                            <Text style={styles.dropdownText}>{item}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}

                            {!!errors.selectedCategory && (
                                <Text style={styles.errorText}>{errors.selectedCategory}</Text>
                            )}
                        </View>

                        {/* Select Type */}
                        <View style={{ flex: 1 }}>
                            <TouchableOpacity
                                style={styles.filterPill}
                                onPress={() => {
                                    setShowTypeDropdown(!showTypeDropdown);
                                    setShowCategoryDropdown(false);
                                }}
                            >
                                <Text style={styles.filterText}>{selectedType || "Select Type"}</Text>
                                <HugeiconsIcon icon={ArrowDown01Icon} size={14} />
                            </TouchableOpacity>

                            {showTypeDropdown && (
                                <View style={styles.dropdown}>
                                    {TYPE_DATA.map((item, index) => (
                                        <TouchableOpacity
                                            key={index}
                                            style={styles.dropdownItem}
                                            onPress={() => {
                                                setSelectedType(item);
                                                if (item === "Urgent" || item === "Critical") {
                                                    Alert.alert("", "Admin review required for urgent cases.");
                                                }
                                                setShowTypeDropdown(false);
                                            }}
                                        >
                                            <Text style={styles.dropdownText}>{item}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            )}
                        </View>

                        {/* Pending Status */}
                        <View style={styles.statusPill}>
                            <Text style={styles.statusText}>Pending</Text>
                        </View>

                        {/* Add User */}
                        <TouchableOpacity style={styles.iconPill}>
                            <HugeiconsIcon icon={UserAdd01Icon} size={18} color="#0A800E" />
                        </TouchableOpacity>
                    </View>

                    {/* Title */}
                    <View style={[styles.textArea, errors.title && styles.errorBorder]}>
                        <Text style={styles.label}>Title</Text>
                        <TextInput
                            multiline
                            maxLength={120}
                            value={title}
                            onChangeText={(v) => {
                                setTitle(v);
                                setErrors((prev) => {
                                    const { title: _, ...rest } = prev;
                                    return rest;
                                });
                            }}
                            placeholder="Title should be between 5 and 120 characters.
Keep it short and clear. For Example
Request for Medical Assistance"
                            placeholderTextColor="#9E9E9E"
                            style={styles.textAreaInput}
                        />
                        {!!errors.title && <Text style={styles.errorText}>{errors.title}</Text>}
                    </View>

                    {/* Address Section */}
                    <View
                        style={styles.textArea}
                        onLayout={(e) => {
                            sectionPositionsRef.current["location"] = e.nativeEvent.layout.y;
                        }}
                    >
                        <Text style={styles.label}>Address</Text>
                        <View style={[styles.iconInput, errors.address && styles.errorBorder]}>
                            <HugeiconsIcon icon={Location01Icon} strokeWidth={2} color="#9E9E9E" size={18} />
                            <TextInput
                                value={address}
                                onChangeText={(v) => {
                                    setAddress(v);
                                    setErrors((prev) => {
                                        const { address: _, ...rest } = prev;
                                        return rest;
                                    });
                                }}
                                placeholder="Flat 12B, ABC Apartments, MG Road"
                                placeholderTextColor="#9E9E9E"
                                style={styles.iconTextInput}
                            />
                        </View>
                        {!!errors.address && <Text style={styles.errorText}>{errors.address}</Text>}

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
                                    style={[
                                        styles.selectBox,
                                        { marginLeft: moderateScale(20) },
                                        errors.selectedCity && styles.errorBorder,
                                    ]}
                                    disabled={!selectedCountry}
                                    onPress={() => {
                                        if (!selectedCountry) return;
                                        setShowCityDropdown(!showCityDropdown);
                                        setShowCountryDropdown(false);
                                    }}
                                >
                                    <Text style={styles.selectText}>{selectedCity || "Select City"}</Text>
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
                                                    setErrors((prev) => {
                                                        const { selectedCity: _, ...rest } = prev;
                                                        return rest;
                                                    });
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

                        {!!errors.selectedCity && (
                            <Text style={styles.errorText}>{errors.selectedCity}</Text>
                        )}
                    </View>

                    {/* Goal Row */}
                    <View
                        style={styles.goalRow}
                        onLayout={(e) => {
                            sectionPositionsRef.current["goal"] = e.nativeEvent.layout.y;
                        }}
                    >
                        {/* Goal Amount */}
                        <View>
                            <Text style={styles.goalLabel}>Goal</Text>
                            <View style={[styles.goalBox, errors.goalAmount && styles.errorBorder]}>
                                <Text style={styles.currency}>AED</Text>
                                <TextInput
                                    placeholder="0.00"
                                    keyboardType="numeric"
                                    value={goalAmount}
                                    onChangeText={(v) => {
                                        setGoalAmount(v);
                                        setErrors((prev) => {
                                            const { goalAmount: _, ...rest } = prev;
                                            return rest;
                                        });
                                    }}
                                    style={styles.goalInput}
                                    placeholderTextColor="#C19945"
                                />
                            </View>
                            {!!errors.goalAmount && (
                                <Text style={styles.errorText}>{errors.goalAmount}</Text>
                            )}
                            <Text style={styles.helperText}>
                                This amount helps contributors understand the required support.
                            </Text>
                        </View>

                        {/* Goal Date */}
                        <View>
                            <Text style={[styles.goalLabel, { marginLeft: moderateScale(40) }]}>
                                Goal Date
                            </Text>
                            <TouchableOpacity
                                style={[styles.goalBox, errors.goalDate && styles.errorBorder]}
                                onPress={() => setShowDatePicker(true)}
                            >
                                <Text style={styles.goalDateText}>
                                    {goalDate ? formatDate(goalDate) : "Select Date"}
                                </Text>
                                <HugeiconsIcon icon={Calendar03Icon} size={18} color="#C19945" />
                            </TouchableOpacity>
                            {!!errors.goalDate && (
                                <Text style={[styles.errorText, { marginLeft: moderateScale(40) }]}>
                                    {errors.goalDate}
                                </Text>
                            )}
                        </View>
                    </View>

                    {/* Date Picker */}
                    {showDatePicker && (
                        <DateTimePicker
                            value={goalDate || new Date()}
                            mode="date"
                            display="default"
                            minimumDate={(() => {
                                const d = new Date();
                                d.setHours(0, 0, 0, 0);
                                d.setDate(d.getDate() + 1);
                                return d;
                            })()}
                            onChange={(event, selectedDate) => {
                                setShowDatePicker(false);
                                if (selectedDate) {
                                    setGoalDate(selectedDate);
                                    setErrors((prev) => {
                                        const { goalDate: _, ...rest } = prev;
                                        return rest;
                                    });
                                }
                            }}
                        />
                    )}

                    {/* Documents Section */}
                    <View
                        style={{ marginTop: moderateScale(20) }}
                        onLayout={(e) => {
                            sectionPositionsRef.current["documents"] = e.nativeEvent.layout.y;
                        }}
                    >
                        <UploadDocuments
                            ref={uploadDocumentsRef}
                            value={documentsData}
                            onChange={setDocumentsData}
                            backendAdmin={adminsFromBackend}
                            onValidationError={(msg) => {
                                console.log("Document validation error:", msg);
                            }}
                            scrollToSection={(section) => {
                                const y = sectionPositionsRef.current["documents"];
                                if (typeof y === "number") {
                                    scrollViewRef.current?.scrollTo({
                                        y: Math.max(0, y - 20),
                                        animated: true,
                                    });
                                }
                            }}
                        />
                    </View>

                    {/* Bottom Actions */}
                    <View style={styles.bottomActions}>
                        <TouchableOpacity
                            style={styles.buttonWrapper}
                            disabled={!!submittingType}
                        >
                            <View style={styles.buttonBase}>
                                <TouchableOpacity
                                    style={[styles.button, submittingType === "DRAFT_POT" && styles.buttonDisabled]}
                                    onPress={() => submitGlobalPot("DRAFT_POT")}
                                    activeOpacity={0.7}
                                    disabled={!!submittingType}
                                >
                                    <Text style={styles.saveDraft}>
                                        {submittingType === "DRAFT_POT" ? "Saving..." : "Save Draft"}
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </TouchableOpacity>

                        <View style={{ flexDirection: "row", gap: moderateScale(8) }}>
                            <TouchableOpacity style={styles.previewBtn}>
                                <Text style={styles.previewText}>Preview</Text>
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={[styles.publishBtn, submittingType === "CREATE_POT" && styles.buttonDisabled]}
                                onPress={() => submitGlobalPot("CREATE_POT")}
                                disabled={!!submittingType}
                            >
                                <Text style={styles.publishText}>
                                    {submittingType === "CREATE_POT" ? "Publishing..." : "Publish"}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default CreateGlobalPotScreen;

const BORDER = "#EADDC7";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
    },
    errorBorder: {
        borderColor: "red",
    },
    errorText: {
        color: "red",
        fontSize: moderateScale(11),
        marginTop: verticalScale(4),
    },
    helperText: {
        color: "#6C7278",
        fontSize: moderateScale(10),
        marginTop: verticalScale(6),
        maxWidth: moderateScale(180),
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

    uploadedImage: {
        width: "100%",
        height: "100%",
        borderRadius: 16,
        resizeMode: "cover",
        zIndex: 1,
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
    filterRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: moderateScale(6),
        marginBottom: moderateScale(20),
    },
    filterPill: {
        height: verticalScale(40),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        paddingHorizontal: moderateScale(8),
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: "#fff",
    },
    filterText: {
        fontSize: moderateScale(10),
        color: "#000",
        fontWeight: "400",
    },
    statusPill: {
        height: verticalScale(40),
        paddingHorizontal: moderateScale(4),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
    },
    statusText: {
        fontSize: moderateScale(10),
        color: "#000",
        fontWeight: "400",
    },
    iconPill: {
        width: verticalScale(40),
        height: verticalScale(40),
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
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
        marginTop: moderateScale(10),
    },
    uploadText: {
        marginTop: moderateScale(8),
        fontSize: RFValue(10),
        color: "#00000075",
        fontWeight: "500",
    },
    checkbox: {
        width: scale(12),
        height: scale(12),
        borderWidth: 1.5,
        borderColor: "#C19945",
        borderRadius: moderateScale(3),
        marginRight: scale(8),
        justifyContent: "center",
        alignItems: "center",
    },
    checkboxChecked: {
        backgroundColor: "#C19945",
        borderColor: "#C19945",
    },
    rememberText: {
        fontSize: RFValue(9),
        color: "#6C7278",
        fontWeight: "500",
    },
    uploadImageContainer: {
        borderWidth: 1,
        borderColor: "#C199454D",
        borderRadius: scale(32),
    },
    addMoreText: {
        marginBottom: scale(10),
        color: "#00000075",
        fontWeight: "500",
    },
    addFilesText: {
        marginTop: scale(10),
        fontSize: RFValue(12),
    },
    row: {
        flexDirection: "row",
        gap: moderateScale(14),
        justifyContent: "space-between",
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
        zIndex: -990
    },
    textAreaInput: {
        fontSize: moderateScale(12),
        minHeight: verticalScale(60),
        textAlignVertical: "top",
        color: "#2B2B2B",
        fontFamily: "Poppins-Regular",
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
        fontFamily: "Poppins-Regular",
        marginTop: moderateScale(4),
    },
    goalRow: {
        flexDirection: "row",
        gap: moderateScale(12),
        justifyContent: "space-between",
        zIndex: -999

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
        borderColor: "#C199454D",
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
        marginTop: moderateScale(4),
    },
    goalInput: {
        flex: 1,
        fontSize: RFValue(14),
        color: "#C19945",
    },
    goalDateText: {
        fontSize: moderateScale(12),
        color: "#000",
        fontWeight: "400",
        marginTop: moderateScale(4),
        marginRight: moderateScale(4),
    },
    dropdownWrapper: {
        position: "relative",
        flex: 1,
    },
    dropdown: {
        position: "absolute",
        top: verticalScale(44),
        width: "100%",
        backgroundColor: "#fff",
        borderWidth: 1,
        borderColor: BORDER,
        borderRadius: moderateScale(12),
        zIndex: 100,
        elevation: 12,
    },
    dropdownItem: {
        paddingVertical: verticalScale(10),
        paddingHorizontal: moderateScale(12),
        borderBottomWidth: 0.5,
        borderBottomColor: "#EDEDED",

    },
    dropdownText: {
        fontSize: moderateScale(10),
        color: "#000",
        fontWeight: "400",
    },
    bottomActions: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginTop: moderateScale(20),
        marginBottom: moderateScale(16),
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
    buttonDisabled: {
        opacity: 0.6,
    },
});