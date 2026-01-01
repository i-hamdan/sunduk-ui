import React, { useState, useContext } from "react";
import {
    View,
    Text,
    StyleSheet,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Image,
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
import CommonHeader from "./Reuseble componenets/CommonHeader";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import DateTimePicker from "@react-native-community/datetimepicker";
import { launchImageLibrary } from "react-native-image-picker";
import axios from "axios";
import { AppContext } from "./ContextApi";


import Plusimg from '../assets/addpotimages/plus.png'
import UploadDocuments from "./UploadDocument";

const CreateGlobalPotScreen = ({ route, navigation }) => {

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
    });


    // Upload Image States
    const [images, setImages] = useState([]);
    const [primaryIndex, setPrimaryIndex] = useState(null);
    const { BACKEND_URL, userData, } = useContext(AppContext);

    const [rememberMe, setRememberMe] = useState(false);
    const [goalAmount, setGoalAmount] = useState("");
    const [goalDate, setGoalDate] = useState(null);
    const [showDatePicker, setShowDatePicker] = useState(false);
    const [title, setTitle] = useState("");
    const [address, setAddress] = useState("");
    const [ potId, setPotId ] = useState(null);
    // Dropdown states
    const [showCategoryDropdown, setShowCategoryDropdown] = useState(false);
    const [showTypeDropdown, setShowTypeDropdown] = useState(false);
    const [showCountryDropdown, setShowCountryDropdown] = useState(false);
    const [showCityDropdown, setShowCityDropdown] = useState(false);

    const [selectedCategory, setSelectedCategory] = useState(null);
    const [selectedType, setSelectedType] = useState(null);
    const [selectedCountry, setSelectedCountry] = useState(null);
    const [selectedCity, setSelectedCity] = useState(null);

    console.log("Documents Info:", documentsData)
    console.log("uuid:", userData.uuid);

    // Dummy Data
    const CATEGORY_DATA = [
        "Medical",
        "Education",
        "Emergency",
        "Charity",
        "Personal Help",
    ];

    const TYPE_DATA = [
        "Normal",
        "Critical",
        "Urgent",
    ];

    const COUNTRY_DATA = ["India", "UAE", "USA"];

    const CITY_DATA = {
        India: ["Delhi", "Mumbai", "Bangalore"],
        UAE: ["Dubai", "Abu Dhabi", "Sharjah"],
        USA: ["New York", "Los Angeles", "Chicago"],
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
                }));

                setImages((prev) => {
                    const merged = [...prev, ...selectedImages].slice(0, 10);

                    if (primaryIndex === null && merged.length > 0) {
                        setPrimaryIndex(0);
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

const createGlobalPot = async () => {
  try {
    const formData = new FormData();

    formData.append("globalPotRequestType", "CREATE_POT");
    formData.append("admin", userData.uuid);
    formData.append("caseTitle", title.trim());
    formData.append("caseCategory", selectedCategory?.toUpperCase() || "");
    formData.append("potScope", "PUBLIC");
    formData.append("caseRequirementType", selectedType?.toUpperCase() || "");
    formData.append("potStatus", "PENDING_VERIFICATION");

    formData.append("address", address.trim());
    formData.append("city", selectedCity?.toUpperCase() || "");
    formData.append("country", selectedCountry?.toUpperCase() || "");

    formData.append("goalAmount", Number(goalAmount));
    formData.append(
      "goalDate",
      goalDate ? goalDate.toISOString().split("T")[0] : ""
    );

    formData.append("description", documentsData.description || "");
    formData.append("beneficiaryName", documentsData.beneficiaryName || "");
    formData.append(
      "relationToBeneficiary",
      documentsData.beneficiaryRelation || ""
    );

      documentsData.kyc.forEach((item, index) => {
          formData.append("kycDocumentTitle", item.title);

          if (item.document) {
              formData.append("kycDocument", {
                  uri: item.document.uri,
                  name: item.document.name || `kyc_${index}.jpg`,
                  type: item.document.type || "image/jpeg",
              });
          }
      });


      documentsData.hospital.forEach((item, index) => {
          formData.append("institutionDocumentTitle", item.title);

          if (item.document) {
              formData.append("institutionDocument", {
                  uri: item.document.uri,
                  name: item.document.name || `hospital_${index}.jpg`,
                  type: item.document.type || "image/jpeg",
              });
          }
      });


      documentsData.supporting.forEach((item, index) => {
          formData.append("supportingDocumentTitle", item.title);

          if (item.document) {
              formData.append("supportingDocument", {
                  uri: item.document.uri,
                  name: item.document.name || `support_${index}.jpg`,
                  type: item.document.type || "image/jpeg",
              });
          }
      });


      documentsData.custom.forEach((item, index) => {
          formData.append("customDocumentTitle", item.title);

          if (item.document) {
              formData.append("customDocument", {
                  uri: item.document.uri,
                  name: item.document.name || `custom_${index}.jpg`,
                  type: item.document.type || "image/jpeg",
              });
          }
      });

    const response = await axios.post(
      `${BACKEND_URL}/api/sunduk-service/global-pot`,
      formData,
      {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 30000,
      }
    );

    console.log("Pot Created Successfully:", response.data);
    setPotId(response.data?.globalPotId);
    console.log(response.data?.globalPotId)

    if (images.length > 0) {
      await uploadPotImages();
    }


  } catch (error) {
    console.log("Create Pot Error:", error.response?.data || error.message);
    throw error;
  }
};


const uploadPotImages = async () => {
  if (!potId) {
    console.log("❌ Pot ID not available");
    return;
  }

  if (!images.length) {
    console.log("❌ No images selected");
    return;
  }

  try {
    const formData = new FormData();

    images.forEach((img, index) => {
      formData.append("images", {
        uri: img.uri,
        name: img.name || `pot_image_${index}.jpg`,
        type: img.type || "image/jpeg",
      });
    });

    // optional: primary image index
    if (primaryIndex !== null) {
      formData.append("primaryIndex", String(primaryIndex));
    }

    const uploadUrl = `https://wallet.sundukpay.com/upload/pots/${potId}/images/uploadByUser`;

    const response = await axios.put(uploadUrl, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
      timeout: 30000,
    });

    console.log("Images uploaded successfully:", response.data);
    return response.data;

  } catch (error) {
    console.log(
      "Image upload failed:",
      error.response?.data || error.message
    );
    throw error;
  }
};



    return (
        <>
            <SafeAreaView style={styles.container}>
                <ScrollView >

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

                        {/* Upload Image */}
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>

                            {/* Uploaded Images */}
                            {images.map((item, index) => (
                                <View key={index} style={styles.uploadBox}>
                                    {/* Mark as Primary */}
                                    <TouchableOpacity
                                        style={styles.checkboxWrapper}
                                        onPress={() => setPrimaryIndex(index)}
                                    >
                                        <View
                                            style={[
                                                styles.checkbox,
                                                primaryIndex === index && styles.checkboxChecked,
                                            ]}
                                        >
                                            {primaryIndex === index && (
                                                <HugeiconsIcon icon={Tick02Icon} size={12} color="#fff" />
                                            )}
                                        </View>
                                        <Text style={styles.rememberText}>Mark as Primary</Text>
                                    </TouchableOpacity>

                                    {/* Image Preview */}
                                    <Image source={{ uri: item.uri }} style={styles.uploadedImage} />
                                </View>
                            ))}

                            {images.length == 0 && (
                                <TouchableOpacity style={styles.uploadBox}
                                    onPress={pickImages}
                                >
                                    {/* Checkbox - top left */}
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

                                    {/* Center content */}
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

                            <TouchableOpacity style={styles.uploadBox}
                                onPress={pickImages}
                            >
                                <Text style={{ marginBottom: scale(10), color: '#00000075', fontWeight: '500' }}>Add more files to upload images</Text>
                                <View style={styles.uploadImageContainer}>
                                    <Image source={Plusimg} style={{ width: moderateScale(60), height: moderateScale(60) }} />
                                </View>
                                <Text style={{ marginTop: scale(10), fontSize: RFValue(12) }}>Add Files</Text>
                            </TouchableOpacity>

                        </ScrollView>


                        {/* Category & Type */}
                        {/* Category / Type / Status / Add User */}
                        <View style={styles.filterRow}>
                            {/* Select Category */}
                            <View style={{ flex: 1 }}>
                                <TouchableOpacity
                                    style={styles.filterPill}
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
                            <View style={{ flex: 1 }}>
                                <TouchableOpacity
                                    style={styles.filterPill}
                                    onPress={() => {
                                        setShowTypeDropdown(!showTypeDropdown);
                                        setShowCategoryDropdown(false);
                                    }}
                                >
                                    <Text style={styles.filterText}>
                                        {selectedType || "Select Type"}
                                    </Text>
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
                                                    setShowTypeDropdown(false);
                                                }}
                                            >
                                                <Text style={styles.dropdownText}>{item}</Text>
                                            </TouchableOpacity>
                                        ))}
                                    </View>
                                )}
                            </View>


                            {/* Pending */}
                            <View style={styles.statusPill}>
                                <Text style={styles.statusText}>Pending</Text>
                            </View>

                            {/* Add User */}
                            <TouchableOpacity style={styles.iconPill}>
                                <HugeiconsIcon icon={UserAdd01Icon} size={18} color="#0A800E" />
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
                                                        setSelectedCity(null); // reset city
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
                                        {goalDate
                                            ? formatDate(goalDate)
                                            : "Select Date"}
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
                            <UploadDocuments
                                value={documentsData}
                                onChange={setDocumentsData}
                            />
                        </View>

                        {/* ===== Bottom Actions ===== */}
                        <View style={styles.bottomActions}>
                            <TouchableOpacity style={styles.buttonWrapper}>
                                <View style={styles.buttonBase}>
                                    <TouchableOpacity style={styles.button}
                                        activeOpacity={0.7}
                                    >
                                        <Text style={styles.saveDraft}>Save Draft</Text>
                                    </TouchableOpacity>
                                </View>
                            </TouchableOpacity>

                            <View style={{ flexDirection: "row", gap: moderateScale(8) }}>
                                <TouchableOpacity style={styles.previewBtn}>
                                    <Text style={styles.previewText}>Preview</Text>
                                </TouchableOpacity>

                                <TouchableOpacity style={styles.publishBtn}
                                    onPress={createGlobalPot}
                                >
                                    <Text style={styles.publishText}>Publish</Text>
                                </TouchableOpacity>
                            </View>
                        </View>


                    </View>
                </ScrollView>
            </SafeAreaView>

        </>
    );
};

export default CreateGlobalPotScreen;


const PRIMARY = "#C19945";
const BORDER = "#EADDC7";
const PLACEHOLDER = "#9E9E9E";
const BG_LIGHT = "#FFF9F0";

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: "#fff",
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

        // iOS Shadow
        shadowColor: "#C19945",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 8,

        // Android Shadow
        elevation: 10,
    },

    filterRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: moderateScale(6),
        marginBottom: moderateScale(20),
    },

    /* Category & Type */
    filterPill: {
        // flex: 1,
        height: verticalScale(40),
        // width: moderateScale(45),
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

    /* Pending */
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

    /* Add user icon */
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

        // layering fix
        zIndex: 10,        // iOS
        elevation: 10,     // Android

        // optional visual polish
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
    arrow: {
        fontSize: moderateScale(16),
        color: PLACEHOLDER,
    },

    label: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#000",
    },

    cardShadowWrapper: {
        marginBottom: verticalScale(20),

        // iOS shadow (bottom focused)
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 10,

        // Android
        elevation: 8,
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
        // marginRight: moderateScale(6),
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

    // Upload Images 
    uploadedImage: {
        width: "100%",
        height: "100%",
        borderRadius: 16,
        resizeMode: "contain",
        zIndex: 1,
    },

    // Dropdowns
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
        fontWeight: '400'
    },

    // Bottom action buttons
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

    // Shadowed button with golden background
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
