import React, { useEffect, useState, useRef, useContext, forwardRef, useImperativeHandle } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { AppContext } from "./ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import { moderateScale, verticalScale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Add01Icon, Tick02Icon, Upload01Icon, Add02Icon, ArrowLeftIcon } from "@hugeicons/core-free-icons";
import { scale } from "react-native-size-matters";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { pick, types, isCancel } from "@react-native-documents/picker";

const UploadDocuments = forwardRef(({ value, onChange, backendAdmin = [], onValidationError, scrollToSection }, ref) => {

  const { userData } = useContext(AppContext);

  // ✅ Error states
  const [errors, setErrors] = useState({});

  const [kycFields, setKycFields] = useState([
    {
      id: Date.now(),
      documentHeading: 'KYC',
      title: "",
      document: null,
    },
  ]);

  const [supportingFields, setSupportingFields] = useState([
    {
      id: Date.now() + 1,
      documentHeading: 'Supporting Document',
      title: "",
      document: null,
    },
  ]);

  const [hospitalFields, setHospitalFields] = useState([
    {
      id: Date.now() + 2,
      documentHeading: 'Hospital/Institution',
      title: "",
      document: null,
    },
  ]);

  const [showCustomDocs, setShowCustomDocs] = useState(false);

  const [customDocFields, setCustomDocFields] = useState([
    { id: Date.now() + 3, documentHeading: "", title: "", document: null }
  ]);

  // for search
  const [searchQuery, setSearchQuery] = useState("");

  // Highlight matching letters/numbers in golden color
  const highlightText = (text, searchTerm) => {
    if (!searchTerm.trim()) return text;

    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (part.toLowerCase() === searchTerm.toLowerCase()) {
        return (
          <Text key={index} style={styles.goldenText}>
            {part}
          </Text>
        );
      }
      return part;
    });
  };

  const [admin, setAdmin] = useState("");
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [beneficiaryRelation, setBeneficiaryRelation] = useState("");
  
  // Checkbox States
  const [createdAsAdmin, setCreatedAsAdmin] = useState(false);
  const [checkCreatedAsAdmin, setcheckCreatedAsAdmin] = useState("");
  const [createdForSelf, setCreatedForSelf] = useState(false);
  
  // Description Editor
  const richText = useRef();
  const [description, setDescription] = useState("");

  // Admin
  const [selectedAdmins, setSelectedAdmins] = useState([]);

  const filteredAdmins =
    admin.trim().length > 0
      ? backendAdmin.filter(item =>
        item.fullName
          ?.toLowerCase()
          .includes(admin.toLowerCase())
      )
      : [];

  // createdBy
  const [createdBy, setcreatedBy] = useState("");
  const [selectedcreatedBy, setSelectedcreatedBy] = useState(null);
  const [checkcreatedByForBorder, setcheckcreatedByForBorder] = useState(false);
  const [createdAsCreatedBy, setCreatedAsCreatedBy] = useState(false);

  const filteredcreatedBys =
    createdBy.trim().length > 0
      ? backendAdmin.filter(item =>
        item.fullName
          ?.toLowerCase()
          .includes(createdBy.toLowerCase())
      )
      : [];

  const [isAddingNewUser, setIsAddingNewUser] = useState(false);

  // fields for new user form
  const [newUserName, setNewUserName] = useState("");
  const [newUserDesignation, setNewUserDesignation] = useState("");

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  const SUPPORTED_FILE_TYPES = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/heic',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  // ✅ Validate All Fields - Exposed to parent via ref
  useImperativeHandle(ref, () => ({
    validateAllFields: () => {
      const newErrors = {};

      // 1. Description validation (Min 30 - Max 2000 chars)
      const plainDescription = description.replace(/<[^>]+>/g, "").trim();
      if (plainDescription.length < 30) {
        newErrors.description = "Description must be at least 30 characters.";
      } else if (plainDescription.length > 2000) {
        newErrors.description = "Description cannot exceed 2000 characters.";
      }

      // 2. Beneficiary Relation validation (Max 15 chars)
      if (beneficiaryRelation.trim().length > 15) {
        newErrors.beneficiaryRelation = "Relationship cannot exceed 15 characters.";
      }

      // 3. Created By validation - if adding new user, name is required
      if (isAddingNewUser && !newUserName.trim()) {
        newErrors.newUserName = "Name is required.";
      }

      // 4. Document validations - if document is uploaded, title is required
      const validateDocumentFields = (docs, categoryKey) => {
        docs.forEach((doc, index) => {
          if (doc.document && !doc.title?.trim()) {
            newErrors[`${categoryKey}_${index}_title`] = "Document title is required.";
          }
        });
      };

      validateDocumentFields(supportingFields, "supporting");
      validateDocumentFields(hospitalFields, "hospital");
      validateDocumentFields(kycFields, "kyc");
      validateDocumentFields(customDocFields, "custom");

      setErrors(newErrors);

      if (Object.keys(newErrors).length > 0) {
        // Notify parent about validation error
        if (onValidationError) {
          onValidationError("Please complete all required fields before submitting.");
        }

        // Scroll to first error section
        const firstErrorKey = Object.keys(newErrors)[0];
        if (scrollToSection) {
          if (firstErrorKey === "description") {
            scrollToSection("description");
          } else if (firstErrorKey === "beneficiaryRelation") {
            scrollToSection("beneficiaryRelation");
          } else if (firstErrorKey.includes("supporting") || firstErrorKey.includes("hospital") ||
            firstErrorKey.includes("kyc") || firstErrorKey.includes("custom")) {
            scrollToSection("documents");
          }
        }

        return false;
      }

      return true;
    },
  }));

  // ✅ Clear specific error when user types
  const clearError = (key) => {
    if (errors[key]) {
      setErrors((prev) => {
        const { [key]: _, ...rest } = prev;
        return rest;
      });
    }
  };

  // ✅ Clear document title error
  const clearDocTitleError = (categoryKey, index) => {
    const errorKey = `${categoryKey}_${index}_title`;
    if (errors[errorKey]) {
      setErrors((prev) => {
        const { [errorKey]: _, ...rest } = prev;
        return rest;
      });
    }
  };

  // Effects for syncing data to parent
  useEffect(() => {
    onChange({
      ...value,
      supporting: supportingFields,
    });
  }, [supportingFields]);

  useEffect(() => {
    onChange({ ...value, kyc: kycFields });
  }, [kycFields]);

  useEffect(() => {
    onChange({ ...value, hospital: hospitalFields });
  }, [hospitalFields]);

  useEffect(() => {
    onChange({ ...value, custom: customDocFields });
  }, [customDocFields]);

  useEffect(() => {
    onChange({ ...value, description });
    clearError("description");
  }, [description]);

  useEffect(() => {
    if (!createdAsAdmin) return;

    const selfAdmin = {
      uuid: userData.uuid,
      fullName: userData.fullName,
    };

    setSelectedAdmins(prev =>
      prev.some(a => a.uuid === selfAdmin.uuid)
        ? prev
        : [...prev, selfAdmin]
    );
  }, [createdAsAdmin]);

  useEffect(() => {
    const adminUuids = selectedAdmins.map(a => a.uuid);

    onChange(prev => ({
      ...prev,
      admins: adminUuids,
      createdAsAdmin,
      createdForSelf,
    }));
  }, [selectedAdmins, createdAsAdmin, createdForSelf]);

  useEffect(() => {
    if (!selectedcreatedBy) {
      onChange(prev => ({ ...prev, createdBy: null }));
      return;
    }

    // Backend user
    if (!selectedcreatedBy.isLocal) {
      onChange(prev => ({
        ...prev,
        createdBy: {
          type: "BACKEND_USER",
          uuid: selectedcreatedBy.uuid,
        },
      }));
      return;
    }

    // Manual user
    onChange(prev => ({
      ...prev,
      createdBy: {
        type: "MANUAL_USER",
        name: selectedcreatedBy.fullName,
        designation: selectedcreatedBy.location,
      },
    }));
  }, [selectedcreatedBy]);

  useEffect(() => {
    onChange(prev => ({
      ...prev,
      beneficiaryName,
      beneficiaryRelation,
      createdAsAdmin,
      createdForSelf,
    }));
  }, [beneficiaryName, beneficiaryRelation, createdAsAdmin, createdForSelf]);

  useEffect(() => {
    if (createdForSelf) {
      setBeneficiaryName(userData.fullName);
    } else {
      setBeneficiaryName("");
    }
  }, [createdForSelf]);

  useEffect(() => {
    if (createdAsCreatedBy) {
      setSelectedcreatedBy({
        uuid: userData.uuid,
        fullName: userData.fullName,
        isLocal: false,
      });
    } else {
      setSelectedcreatedBy(null);
    }
  }, [createdAsCreatedBy]);

  // ✅ Pick document with validation
  const pickDocument = async ({ onSuccess, onError }) => {
    try {
      const res = await pick({
        allowMultiSelection: false,
        type: [
          types.images,
          types.pdf,
          types.doc,
          types.docx,
        ],
      });

      const file = res[0];

      // ✅ Validate file size
      if (file.size && file.size > MAX_FILE_SIZE) {
        Alert.alert("Error", "File size must not exceed 10 MB.");
        onError("File size must not exceed 10 MB.");
        return;
      }

      // ✅ Validate file type
      const fileType = file.type?.toLowerCase();
      const isSupported = SUPPORTED_FILE_TYPES.some(type => 
        fileType?.includes(type.split('/')[1]) || fileType === type
      );
      
      if (!isSupported && fileType) {
        Alert.alert("Error", "Unsupported file format. Please use JPG, PNG, HEIC, PDF, or Word documents.");
        onError("Unsupported file format.");
        return;
      }

      onSuccess({
        uri: file.uri,
        name: file.name,
        type: file.type,
        size: file.size,
      });

    } catch (err) {
      if (isCancel(err)) return;
      console.log("Document Picker Error:", err);
      onError("Failed to pick document");
    }
  };

  // Field management functions
  const addSupportingField = (index) => {
    setSupportingFields(prev => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        documentHeading: "Supporting Document",
        title: "",
        document: null,
      });
      return copy;
    });
  };

  const addHospitalField = (index) => {
    setHospitalFields(prev => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        documentHeading: "Hospital/Institution",
        title: "",
        document: null,
      });
      return copy;
    });
  };

  const addKycField = (index) => {
    setKycFields(prev => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        documentHeading: "KYC",
        title: "",
        document: null,
      });
      return copy;
    });
  };

  const removeField = (setFields, id) => {
    setFields(prev => prev.filter(item => item.id !== id));
  };

  const handleRemoveCustomDoc = (id) => {
    setCustomDocFields(prev => {
      if (prev.length === 1) {
        setShowCustomDocs(false);
        return [
          { id: Date.now(), documentHeading: "", title: "", document: null }
        ];
      }
      return prev.filter(item => item.id !== id);
    });
  };

  // ✅ Get character count for description (plain text)
  const getDescriptionCharCount = () => {
    return description.replace(/<[^>]+>/g, "").trim().length;
  };

  return (
    <SafeAreaView style={styles.container}>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? verticalScale(70) : 0}
      >

        <ScrollView contentContainerStyle={styles.content}>

          {/* Header */}
          <Text style={styles.pageTitle}>Document</Text>

          {/* ===== Supporting Document ===== */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>
                Supporting Document
              </Text>
            </View>

            {supportingFields.map((item, index) => (
              <View key={item.id}>

                <Text style={styles.label}>Title</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors[`supporting_${index}_title`] && styles.errorBorder
                  ]}
                  placeholder="Please enter a title"
                  placeholderTextColor="#C7A34880"
                  value={item.title}
                  onChangeText={(text) => {
                    setSupportingFields(prev =>
                      prev.map(f =>
                        f.id === item.id ? { ...f, title: text } : f
                      )
                    );
                    clearDocTitleError("supporting", index);
                  }}
                />
                {errors[`supporting_${index}_title`] && (
                  <Text style={styles.errorText}>{errors[`supporting_${index}_title`]}</Text>
                )}

                <Text style={styles.label}>Document</Text>

                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={() =>
                    pickDocument({
                      onSuccess: (file) => {
                        setSupportingFields(prev =>
                          prev.map(f =>
                            f.id === item.id
                              ? { ...f, document: file }
                              : f
                          )
                        );
                      },
                      onError: (msg) => {
                        console.log(msg);
                      },
                    })
                  }
                >
                  <Text
                    style={[
                      styles.uploadText,
                      item.document && { color: "#000" },
                    ]}
                    numberOfLines={1}
                  >
                    {item.document
                      ? item.document.name
                      : "Click here to upload document"}
                  </Text>

                  <HugeiconsIcon
                    icon={Upload01Icon}
                    size={moderateScale(18)}
                    color="#C19945"
                  />
                </TouchableOpacity>

                <View style={styles.fieldActions}>
                  {index !== 0 && (
                    <TouchableOpacity
                      onPress={() => removeField(setSupportingFields, item.id)}
                      style={styles.removeBtn}
                    >
                      <Text style={styles.removeBtnText}>- Remove field</Text>
                    </TouchableOpacity>
                  )}

                  <View style={{ flex: 1 }} />

                  <TouchableOpacity
                    onPress={() => addSupportingField(index)}
                    style={styles.addFieldBtn}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <HugeiconsIcon icon={Add01Icon} size={14} color="#C19945" />
                      <Text style={styles.addFieldText}>Add field</Text>
                    </View>
                  </TouchableOpacity>
                </View>

              </View>
            ))}
          </View>

          {/* ===== Hospital / Institution ===== */}
          <View style={styles.card}>
            <Text style={styles.sectionTitle}>Hospital / Institution</Text>

            {hospitalFields.map((item, index) => (
              <View key={item.id}>

                <Text style={styles.label}>Title</Text>
                <TextInput
                  style={[
                    styles.input,
                    errors[`hospital_${index}_title`] && styles.errorBorder
                  ]}
                  placeholder="Please enter a title"
                  placeholderTextColor="#C7A34880"
                  value={item.title}
                  onChangeText={(text) => {
                    setHospitalFields(prev =>
                      prev.map(f =>
                        f.id === item.id ? { ...f, title: text } : f
                      )
                    );
                    clearDocTitleError("hospital", index);
                  }}
                />
                {errors[`hospital_${index}_title`] && (
                  <Text style={styles.errorText}>{errors[`hospital_${index}_title`]}</Text>
                )}

                <Text style={styles.label}>Document</Text>

                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={() =>
                    pickDocument({
                      onSuccess: (file) => {
                        setHospitalFields(prev =>
                          prev.map(f =>
                            f.id === item.id
                              ? { ...f, document: file }
                              : f
                          )
                        );
                      },
                      onError: (msg) => {
                        console.log(msg);
                      },
                    })
                  }
                >
                  <Text
                    style={[
                      styles.uploadText,
                      item.document && { color: "#000" },
                    ]}
                    numberOfLines={1}
                  >
                    {item.document
                      ? item.document.name
                      : "Click here to upload document"}
                  </Text>

                  <HugeiconsIcon
                    icon={Upload01Icon}
                    size={moderateScale(18)}
                    color="#C19945"
                  />
                </TouchableOpacity>

                <View style={styles.fieldActions}>
                  {index !== 0 && (
                    <TouchableOpacity
                      onPress={() => removeField(setHospitalFields, item.id)}
                      style={styles.removeBtn}
                    >
                      <Text style={styles.removeBtnText}>- Remove field</Text>
                    </TouchableOpacity>
                  )}

                  <View style={{ flex: 1 }} />

                  <TouchableOpacity
                    onPress={() => addHospitalField(index)}
                    style={styles.addFieldBtn}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <HugeiconsIcon icon={Add01Icon} size={14} color="#C19945" />
                      <Text style={styles.addFieldText}>Add field</Text>
                    </View>
                  </TouchableOpacity>
                </View>

              </View>
            ))}
          </View>

          {/* ===== KYC ===== */}
          <View style={styles.card}>

            <Text style={styles.sectionTitle}>KYC</Text>

            {kycFields.map((item, index) => (
              <View key={item.id}>

                <Text style={styles.label}>Title</Text>
                <TextInput
                  placeholder="Please enter a title"
                  placeholderTextColor="#C7A34880"
                  style={[
                    styles.input,
                    errors[`kyc_${index}_title`] && styles.errorBorder
                  ]}
                  value={item.title}
                  onChangeText={(text) => {
                    setKycFields(prev =>
                      prev.map(f =>
                        f.id === item.id ? { ...f, title: text } : f
                      )
                    );
                    clearDocTitleError("kyc", index);
                  }}
                />
                {errors[`kyc_${index}_title`] && (
                  <Text style={styles.errorText}>{errors[`kyc_${index}_title`]}</Text>
                )}

                <Text style={styles.label}>Document</Text>

                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={() =>
                    pickDocument({
                      onSuccess: (file) => {
                        setKycFields(prev =>
                          prev.map(f =>
                            f.id === item.id
                              ? { ...f, document: file }
                              : f
                          )
                        );
                      },
                      onError: (msg) => {
                        console.log(msg);
                      },
                    })
                  }
                >
                  <Text
                    style={[
                      styles.uploadText,
                      item.document && { color: "#000" },
                    ]}
                    numberOfLines={1}
                  >
                    {item.document
                      ? item.document.name
                      : "Click here to upload document"}
                  </Text>

                  <HugeiconsIcon
                    icon={Upload01Icon}
                    size={moderateScale(18)}
                    color="#C19945"
                  />
                </TouchableOpacity>

                <View style={styles.fieldActions}>
                  {index !== 0 && (
                    <TouchableOpacity
                      onPress={() => removeField(setKycFields, item.id)}
                      style={styles.removeBtn}
                    >
                      <Text style={styles.removeBtnText}>- Remove field</Text>
                    </TouchableOpacity>
                  )}

                  <View style={{ flex: 1 }} />

                  <TouchableOpacity
                    onPress={() => addKycField(index)}
                    style={styles.addFieldBtn}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center" }}>
                      <HugeiconsIcon icon={Add01Icon} size={14} color="#C19945" />
                      <Text style={styles.addFieldText}>Add field</Text>
                    </View>
                  </TouchableOpacity>
                </View>

              </View>
            ))}

          </View>

          {/* Add Custom Documents */}
          <View style={styles.customDocBtn}>

            <TouchableOpacity style={styles.buttonWrapper}>
              <View style={styles.buttonBase}>
                <TouchableOpacity style={styles.button}
                  onPress={() => setShowCustomDocs(true)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.buttonText}>Add Custom Documents List</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>

            <Text style={styles.customDocDesc}>
              Customize the list to add and manage additional documents.
            </Text>
          </View>

          {showCustomDocs && (
            <View style={styles.card}>

              <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>Others</Text>

                <TouchableOpacity
                  onPress={() =>
                    setCustomDocFields(prev => [
                      ...prev,
                      { id: Date.now() + Math.random(), documentHeading: "", title: "", document: null }
                    ])
                  }
                >
                  <Text style={{ color: "#C19945", fontSize: RFValue(10) }}>
                    Add Custom
                  </Text>
                </TouchableOpacity>
              </View>

              {customDocFields.map((item, index) => (
                <View key={item.id} style={{ marginBottom: moderateScale(8) }}>

                  <Text style={styles.label}>Main Heading</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Please enter a Heading"
                    placeholderTextColor="#C7A34880"
                    value={item.documentHeading}
                    onChangeText={(text) =>
                      setCustomDocFields(prev =>
                        prev.map(f =>
                          f.id === item.id ? { ...f, documentHeading: text } : f
                        )
                      )
                    }
                  />

                  <Text style={styles.label}>Title</Text>
                  <TextInput
                    style={[
                      styles.input,
                      errors[`custom_${index}_title`] && styles.errorBorder
                    ]}
                    placeholder="Please enter a title"
                    placeholderTextColor="#C7A34880"
                    value={item.title}
                    onChangeText={(text) => {
                      setCustomDocFields(prev =>
                        prev.map(f =>
                          f.id === item.id ? { ...f, title: text } : f
                        )
                      );
                      clearDocTitleError("custom", index);
                    }}
                  />
                  {errors[`custom_${index}_title`] && (
                    <Text style={styles.errorText}>{errors[`custom_${index}_title`]}</Text>
                  )}

                  <Text style={styles.label}>Document</Text>

                  <TouchableOpacity
                    style={styles.uploadBox}
                    onPress={() =>
                      pickDocument({
                        onSuccess: (file) => {
                          setCustomDocFields(prev =>
                            prev.map(f =>
                              f.id === item.id
                                ? { ...f, document: file }
                                : f
                            )
                          );
                        },
                        onError: (msg) => {
                          console.log(msg);
                        },
                      })
                    }
                  >
                    <Text
                      style={[
                        styles.uploadText,
                        item.document && { color: "#000" },
                      ]}
                      numberOfLines={1}
                    >
                      {item.document
                        ? item.document.name
                        : "Click here to upload document"}
                    </Text>

                    <HugeiconsIcon
                      icon={Upload01Icon}
                      size={moderateScale(18)}
                      color="#C19945"
                    />
                  </TouchableOpacity>

                  <View style={styles.fieldActions}>
                    <TouchableOpacity
                      style={styles.removeBtn}
                      onPress={() => handleRemoveCustomDoc(item.id)}
                    >
                      <Text style={styles.removeBtnText}>- Remove Field</Text>
                    </TouchableOpacity>

                    <View style={{ flex: 1 }} />

                    <TouchableOpacity
                      style={styles.addFieldBtn}
                      onPress={() =>
                        setCustomDocFields(prev => {
                          const copy = [...prev];
                          copy.splice(index + 1, 0, {
                            id: Date.now() + Math.random(),
                            documentHeading: "",
                            title: "",
                            document: null,
                          });
                          return copy;
                        })
                      }
                    >
                      <HugeiconsIcon icon={Add01Icon} size={14} color="#C19945" />
                      <Text style={styles.addFieldText}>Add Field</Text>
                    </TouchableOpacity>
                  </View>

                </View>
              ))}
            </View>
          )}

          {/* ===== Admin ===== */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Admin</Text>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center" }}
                onPress={() => {
                  const selfAdmin = {
                    uuid: userData.uuid,
                    fullName: userData.fullName,
                  };

                  if (!createdAsAdmin) {
                    setSelectedAdmins(prev =>
                      prev.some(a => a.uuid === selfAdmin.uuid)
                        ? prev
                        : [...prev, selfAdmin]
                    );
                    setcheckCreatedAsAdmin(selfAdmin.uuid)
                  } else {
                    setSelectedAdmins(prev =>
                      prev.filter(a => a.uuid !== selfAdmin.uuid)
                    );
                    setcheckCreatedAsAdmin("")
                  }
                  setCreatedAsAdmin(!createdAsAdmin)
                }}
              >
                <View
                  style={[
                    styles.checkbox,
                    createdAsAdmin && styles.checkboxChecked,
                  ]}
                >
                  {createdAsAdmin && (
                    <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />
                  )}
                </View>
                <Text style={styles.rememberText}>Created as admin</Text>
              </TouchableOpacity>
            </View>

            <View style={{
              borderWidth: moderateScale(1),
              borderColor: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? "#C19945" : "transparent",
              borderRadius: scale(10),
              padding: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? scale(10) : scale(0),
              paddingVertical: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? verticalScale(20) : verticalScale(0),
              marginVertical: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? verticalScale(10) : verticalScale(0)
            }}>

              <TextInput
                style={styles.input}
                placeholder="Choose an Admin"
                placeholderTextColor="#C1994566"
                value={admin}
                onChangeText={(text) => {
                  setSearchQuery(text)
                  setAdmin(text)
                }}
              />

              {filteredAdmins.map(item => (
                <TouchableOpacity
                  key={item.uuid}
                  style={styles.suggestionBox}
                  onPress={() => {
                    if (!selectedAdmins.some(a => a.uuid === item.uuid)) {
                      setSelectedAdmins([...selectedAdmins, item]);
                    }
                    setAdmin("");
                  }}
                >
                  <View style={styles.avatar2}>
                    <Text style={styles.avatar2Text}>
                      {item.fullName
                        .split(" ")
                        .map(n => n[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </Text>
                  </View>

                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{highlightText(item.fullName, searchQuery)}</Text>
                  </View>
                </TouchableOpacity>
              ))}

              {selectedAdmins &&
                selectedAdmins.map(adminItem => (
                  <View key={adminItem.uuid} style={styles.selectedBox}>
                    <View style={styles.avatar2}>
                      <Text style={styles.avatar2Text}>
                        {adminItem.fullName
                          .split(" ")
                          .map(n => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{adminItem.fullName}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.removeIcon}
                      onPress={() => {
                        setSelectedAdmins(selectedAdmins.filter(a => a.uuid !== adminItem.uuid));
                        if (checkCreatedAsAdmin == adminItem.uuid) {
                          setCreatedAsAdmin(false)
                        }
                      }}
                    >
                      <Text style={styles.removeIconText}>-</Text>
                    </TouchableOpacity>
                  </View>
                ))}

            </View>
          </View>

          {/* ===== Beneficiary Name ===== */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Beneficiary Name</Text>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center" }}
                onPress={() => setCreatedForSelf(!createdForSelf)}
              >
                <View
                  style={[
                    styles.checkbox,
                    createdForSelf && styles.checkboxChecked,
                  ]}
                >
                  {createdForSelf && (
                    <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />
                  )}
                </View>
                <Text style={styles.rememberText}>Created for self</Text>
              </TouchableOpacity>
            </View>

            <TextInput
              style={styles.input}
              placeholder="Please enter a title"
              placeholderTextColor="#C7A34880"
              value={beneficiaryName}
              onChangeText={setBeneficiaryName}
            />
          </View>

          {/* ===== Beneficiary Relation ===== */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Beneficiary Relation</Text>
              <Text style={styles.charCountLabel}>
                {beneficiaryRelation.length}/15
              </Text>
            </View>

            <TextInput
              style={[
                styles.input,
                errors.beneficiaryRelation && styles.errorBorder
              ]}
              placeholder="Please enter a relation"
              placeholderTextColor="#C7A34880"
              value={beneficiaryRelation}
              maxLength={15}
              onChangeText={(text) => {
                setBeneficiaryRelation(text);
                clearError("beneficiaryRelation");
              }}
            />
            {errors.beneficiaryRelation && (
              <Text style={styles.errorText}>{errors.beneficiaryRelation}</Text>
            )}
          </View>

          {/* ===== Created By ===== */}
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.label}>Created By</Text>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center" }}
                onPress={() => {
                  if (isAddingNewUser) return;

                  if (createdAsCreatedBy == false) {
                    let item = {
                      uuid: userData.uuid,
                      fullName: userData.fullName,
                      isLocal: false
                    }
                    setSelectedcreatedBy(item);
                    setcreatedBy("");
                    setcheckcreatedByForBorder(true)
                  } else {
                    setSelectedcreatedBy(null)
                  }
                  setCreatedAsCreatedBy(!createdAsCreatedBy)
                }}
              >
                <View
                  style={[
                    styles.checkbox,
                    createdAsCreatedBy && styles.checkboxChecked,
                  ]}
                >
                  {createdAsCreatedBy && (
                    <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />
                  )}
                </View>
                <Text style={styles.rememberText}>You</Text>
              </TouchableOpacity>
            </View>

            {isAddingNewUser ? (
              <View style={{
                borderWidth: moderateScale(1),
                borderColor: checkcreatedByForBorder ? "#C19945" : "transparent",
                borderRadius: scale(10),
                padding: checkcreatedByForBorder ? scale(10) : scale(0),
                paddingVertical: checkcreatedByForBorder ? verticalScale(20) : verticalScale(0),
                marginVertical: checkcreatedByForBorder ? verticalScale(10) : verticalScale(0)
              }}>
                <View style={{ padding: scale(10) }}>

                  <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center" }}>
                    <Text style={styles.label}></Text>

                    <TouchableOpacity
                      style={styles.backBtn}
                      onPress={() => setIsAddingNewUser(false)}
                    >
                      <HugeiconsIcon icon={ArrowLeftIcon} size={14} color="#C19945" />
                      <Text style={styles.backText}>Back</Text>
                    </TouchableOpacity>
                  </View>

                  {/* ✅ Name with validation */}
                  <Text style={styles.fieldLabel}>Name *</Text>
                  <TextInput
                    style={[
                      styles.boxInput,
                      errors.newUserName && styles.errorBorder
                    ]}
                    placeholder="Please enter a Name"
                    value={newUserName}
                    onChangeText={(text) => {
                      setNewUserName(text);
                      clearError("newUserName");
                    }}
                    placeholderTextColor="#C1994566"
                  />
                  {errors.newUserName && (
                    <Text style={styles.errorText}>{errors.newUserName}</Text>
                  )}

                  <Text style={styles.fieldLabel}>Designation (Optional)</Text>
                  <TextInput
                    style={styles.boxInput}
                    placeholder="Please enter a designation"
                    value={newUserDesignation}
                    onChangeText={setNewUserDesignation}
                    placeholderTextColor="#C1994566"
                  />

                  <View style={{ alignItems: "flex-end", marginTop: verticalScale(10) }}>
                    <TouchableOpacity
                      style={styles.addBtn}
                      onPress={() => {
                        if (!newUserName.trim()) {
                          setErrors(prev => ({ ...prev, newUserName: "Name is required." }));
                          return;
                        }

                        const newUser = {
                          uuid: Date.now(),
                          fullName: newUserName,
                          location: newUserDesignation,
                          isLocal: true,
                        };

                        setSelectedcreatedBy(newUser);
                        setIsAddingNewUser(false);
                        setcheckcreatedByForBorder(true);
                        setNewUserName("");
                        setNewUserDesignation("");
                      }}
                    >
                      <HugeiconsIcon icon={Add02Icon} size={14} color="#fff" />
                      <Text style={styles.addText}>Add</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ) : (
              <View style={{
                borderWidth: moderateScale(1),
                borderColor: checkcreatedByForBorder ? "#C19945" : "transparent",
                borderRadius: scale(10),
                padding: checkcreatedByForBorder ? scale(10) : scale(0),
                paddingVertical: checkcreatedByForBorder ? verticalScale(20) : verticalScale(0),
                marginVertical: checkcreatedByForBorder ? verticalScale(10) : verticalScale(0)
              }}>

                {checkcreatedByForBorder && (
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <View></View>
                    <TouchableOpacity
                      style={styles.addNewUserBtn}
                      onPress={() => {
                        setSelectedcreatedBy(null)
                        setCreatedAsCreatedBy(false)
                        setIsAddingNewUser(true)
                        setNewUserName("")
                        setNewUserDesignation("")
                      }}
                    >
                      <Text style={styles.addNewUserText}>
                        <HugeiconsIcon icon={Add02Icon} size={moderateScale(14)} color="#C19945" /> Add New User
                      </Text>
                    </TouchableOpacity>
                  </View>
                )}

                <TextInput
                  style={styles.input}
                  placeholder="Choose a Creator"
                  placeholderTextColor="#C1994566"
                  value={createdBy}
                  onChangeText={(text) => {
                    setSearchQuery(text)
                    setcreatedBy(text)
                  }}
                  editable={!selectedcreatedBy}
                  onPress={() => {
                    setcheckcreatedByForBorder(true)
                  }}
                />

                {!selectedcreatedBy && filteredcreatedBys.map(item => (
                  <TouchableOpacity
                    key={item.uuid}
                    style={styles.suggestionBox}
                    onPress={() => {
                      setSelectedcreatedBy(item);
                      setcreatedBy("");
                      setcheckcreatedByForBorder(true);
                    }}
                  >
                    <View style={styles.avatar2}>
                      <Text style={styles.avatar2Text}>
                        {item.fullName
                          .split(" ")
                          .map(n => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{highlightText(item.fullName, searchQuery)}</Text>
                      <Text style={styles.location}>{item.location}</Text>
                    </View>
                  </TouchableOpacity>
                ))}

                {selectedcreatedBy && (
                  <View style={styles.selectedBox}>
                    <View style={styles.avatar2}>
                      <Text style={styles.avatar2Text}>
                        {selectedcreatedBy.fullName
                          .split(" ")
                          .map(n => n[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </Text>
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.name}>{selectedcreatedBy.fullName}</Text>
                      <Text style={styles.location}>{selectedcreatedBy.location}</Text>
                    </View>

                    <TouchableOpacity
                      style={styles.removeIcon}
                      onPress={() => {
                        setSelectedcreatedBy(null)
                        setCreatedAsCreatedBy(false)
                      }}
                    >
                      <Text style={styles.removeIconText}>-</Text>
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            )}

          </View>

          {/* ===== Description ===== */}
          <View style={styles.descriptionSection}>
            <View style={styles.rowBetween}>
              <Text style={styles.editorLabel}>Description *</Text>
              <Text style={[
                styles.charCountLabel,
                getDescriptionCharCount() < 30 && errors.description && { color: 'red' }
              ]}>
                {getDescriptionCharCount()}/2000
              </Text>
            </View>

            <View style={[
              styles.editorContainer,
              errors.description && styles.errorBorder
            ]}>

              <View style={styles.toolbarWrapper}>
                <RichToolbar
                  editor={richText}
                  actions={[
                    actions.undo,
                    actions.redo,
                    actions.setBold,
                    actions.setItalic,
                    actions.setUnderline,
                    actions.insertOrderedList,
                    actions.insertBulletsList,
                    actions.alignLeft,
                    actions.alignCenter,
                    actions.alignRight,
                  ]}
                  iconTint="#000000"
                  selectedIconTint="#C19945"
                  style={styles.toolbar}
                  flatContainerStyle={styles.flatToolbar}
                />
              </View>

              <RichEditor
                ref={richText}
                style={styles.editor}
                placeholder="Add a short and clear description (minimum 30 characters) that explains the purpose of your request, such as medical assistance or urgent support."
                placeholderTextColor="#B5B5B5"
                onChange={(text) => {
                  setDescription(text);
                }}
                initialHeight={100}
              />

              <Text style={styles.wordCountText}>
                {description.replace(/<[^>]+>/g, "").trim()
                  ? description.replace(/<[^>]+>/g, "").trim().split(/\s+/).length
                  : 0}{" "}
                words
              </Text>
            </View>
          </View>
          {errors.description ? (
              <Text style={styles.errorText}>{errors.description}</Text>
            ) : (
              <Text style={styles.helperText}>
                Explain the situation clearly to help people understand and trust the case. (Min 30 characters)
              </Text>
            )}

        </ScrollView>

      </KeyboardAvoidingView>

    </SafeAreaView>
  );
});

export default UploadDocuments;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },

  pageTitle: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#000",
    marginBottom: moderateScale(10)
  },

  sectionTitle: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "#C19945",
    marginTop: moderateScale(10)
  },

  label: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
  },

  input: {
    height: 44,
    borderWidth: moderateScale(1),
    color: '#000',
    borderColor: "#F1E6C8",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: RFValue(12),
    marginBottom: 12,
    backgroundColor: "#FFF",
    fontFamily: 'Poppins-Regular'
  },

  // ✅ Error border style
  errorBorder: {
    borderColor: "red",
    borderWidth: 1,
  },

  // ✅ Error text style
  errorText: {
    color: "red",
    fontSize: RFValue(10),
    marginTop: -8,
    marginBottom: 8,
  },

  // ✅ Helper text style
  helperText: {
    fontSize: RFValue(9),
    color: "#6C7278",
    marginTop: verticalScale(4),
  },

  // ✅ Character count label
  charCountLabel: {
    fontSize: RFValue(10),
    color: "#9A9A9A",
  },

  uploadBox: {
    height: 44,
    borderWidth: moderateScale(1),
    borderColor: "#F1E6C8",
    borderRadius: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFF",
  },

  uploadText: {
    fontSize: RFValue(12),
    color: "#C7A34880",
    flex: 1,
  },

  fieldActions: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: moderateScale(8),
    marginBottom: moderateScale(12),
  },

  addFieldBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: moderateScale(1),
    borderColor: "#C199451A",
    borderRadius: 20,
    paddingHorizontal: moderateScale(6),
    backgroundColor: "#FFF",
    shadowColor: "#C19945",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 8,
  },

  removeBtn: {
    borderWidth: moderateScale(1),
    backgroundColor: "#FFF",
    borderColor: "#C199451A",
    paddingHorizontal: moderateScale(6),
    borderRadius: 20,
    shadowColor: "#C19945",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 8,
  },

  removeBtnText: {
    fontSize: RFValue(10),
    fontWeight: '400',
    color: '#000'
  },

  addFieldText: {
    fontSize: RFValue(10),
    color: "#000",
    fontWeight: "400",
    marginTop: moderateScale(2)
  },

  customDocBtn: {
    borderWidth: moderateScale(1),
    borderColor: "#F1E6C8",
    borderRadius: 14,
    padding: moderateScale(16),
    alignItems: "center",
    backgroundColor: "#FFF",
    marginTop: moderateScale(10),
    marginBottom: moderateScale(14)
  },

  customDocDesc: {
    fontSize: RFValue(9),
    color: "#777",
    fontWeight: '500',
    marginTop: 6,
    textAlign: "center",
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

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(6),
  },

  card: {
    marginBottom: moderateScale(10),
  },

  checkbox: {
    width: scale(12),
    height: scale(12),
    borderWidth: moderateScale(1.5),
    borderColor: '#C19945',
    borderRadius: moderateScale(3),
    marginRight: scale(4),
    justifyContent: 'center',
    alignItems: 'center',
  },

  checkboxChecked: {
    backgroundColor: '#C19945',
    borderColor: '#C19945',
  },

  rememberText: {
    fontSize: RFValue(10),
    color: '#6C7278',
    fontWeight: '500',
  },

  // Description Editor
  descriptionSection: {
    marginTop: moderateScale(10),
    marginBottom: moderateScale(20),
  },

  editorContainer: {
    borderWidth: 1,
    borderColor: "#F1E6C8",
    borderRadius: 16,
    padding: 12,
    backgroundColor: "#FFFFFF",
    marginTop: 6,
    minHeight: 160,
  },

  toolbarWrapper: {
    alignItems: "flex-end",
    marginBottom: 4,
    borderBottomWidth: 0,
  },

  toolbar: {
    backgroundColor: "transparent",
    height: 30,
    width: "auto",
  },

  flatToolbar: {
    paddingHorizontal: 0,
    marginHorizontal: 0,
  },

  editor: {
    flex: 1,
    backgroundColor: "transparent",
    fontFamily: 'Poppins-Regular',
    fontSize: RFValue(12),
    minHeight: 80,
  },

  wordCountText: {
    fontSize: RFValue(10),
    color: "#9A9A9A",
    marginTop: 8,
    fontFamily: 'Poppins-Regular',
  },

  editorLabel: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
    marginTop: 4,
  },

  suggestionBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(10),
    borderWidth: moderateScale(1),
    borderColor: "#E5D4A5",
    borderRadius: scale(12),
    marginTop: verticalScale(6)
  },

  selectedBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: scale(12),
    borderWidth: moderateScale(1),
    borderColor: "#C19945",
    borderRadius: scale(14),
    marginTop: verticalScale(8),
    backgroundColor: "#fff"
  },

  avatar: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(40),
    marginRight: scale(10)
  },

  name: {
    fontWeight: "600",
    color: "#000"
  },

  location: {
    fontSize: 12,
    color: "#777"
  },

  removeIcon: {
    width: scale(15),
    height: scale(15),
    borderRadius: scale(10),
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "red",
  },

  removeIconText: {
    fontSize: moderateScale(22),
    color: "white",
    lineHeight: scale(10)
  },

  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(12),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(4),
    elevation: 8,
  },

  backText: {
    color: "#C19945",
    marginLeft: scale(4),
    fontWeight: "500",
  },

  fieldLabel: {
    marginTop: verticalScale(10),
    marginBottom: verticalScale(4),
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#000",
  },

  boxInput: {
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: scale(10),
    padding: scale(10),
    color: '#000',
    marginBottom: verticalScale(8),
  },

  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#2E9E3C",
    borderRadius: scale(20),
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(6),
  },

  addText: {
    color: "#FFFFFF",
    marginLeft: scale(6),
    fontWeight: "600",
  },

  addNewUserBtn: {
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
    marginVertical: verticalScale(10)
  },

  addNewUserText: {
    color: '#C19945',
    fontSize: RFValue(10)
  },

  avatar2: {
    width: scale(45),
    height: scale(45),
    borderRadius: scale(45) / 2,
    backgroundColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },

  avatar2Text: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(14)
  },

  goldenText: {
    color: '#C19945',
    fontWeight: '600',
  },
});