import React, { useEffect, useState, useRef, useContext } from "react";
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    TextInput,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { RFValue } from "react-native-responsive-fontsize";
import { moderateScale, verticalScale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Add01Icon, Tick02Icon, Upload01Icon } from "@hugeicons/core-free-icons";
import { scale } from "react-native-size-matters";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { pick, types, isCancel } from "@react-native-documents/picker";


const UploadDocuments = ({value, onChange}) => {

    const [kycFields, setKycFields] = useState([
  {
    documentHeading:'KYC',
    title: "",
    document: null,
  },
]);

    const [supportingFields, setSupportingFields] = useState([
  {
    documentHeading:'Supporting Document',
    title: "",
    document: null,
  },
]);

    const [hospitalFields, setHospitalFields] = useState([
  {
    documentHeading:'Hospital/Institution',
    title: "",
    document: null,
  },
]);

    const [showCustomDocs, setShowCustomDocs] = useState(false);

    const [customDocFields, setCustomDocFields] = useState([
        { id: Date.now(), documentHeading: "", title: "", document: null, }
    ]);

    const [admin, setAdmin] = useState("");
    const [beneficiaryName, setBeneficiaryName] = useState("");
    const [beneficiaryRelation, setBeneficiaryRelation] = useState("");
    // Checkbox States
    const [createdAsAdmin, setCreatedAsAdmin] = useState(false);
    const [createdForSelf, setCreatedForSelf] = useState(false);
    // Description Editor
    const richText = useRef();
    const [description, setDescription] = useState("");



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
}, [description]);

useEffect(() => {
  onChange({
    ...value,
    beneficiaryName,
    beneficiaryRelation,
    createdAsAdmin,
    createdForSelf,
  });
}, [beneficiaryName, beneficiaryRelation, createdAsAdmin, createdForSelf]);

console.log("SupportingDocuments:", supportingFields)



const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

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

    if (file.size && file.size > MAX_FILE_SIZE) {
      onError("File size must be less than 10MB");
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


    // const addField = (setFields, index) => {
    //     setFields(prev => {
    //         const copy = [...prev];
    //         copy.splice(index + 1, 0, {
    //           id: Date.now() + Math.random(),
    //           documentHeading: "Supporting Document",
    //           title: "",
    //           document: null,
    //         });
    //         return copy;
    //     });
    // };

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
                    { id: Date.now(), documentHeading: "", title: "", document: null, error: "" }
                ];
            }
            return prev.filter(item => item.id !== id);
        });
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content}>

                {/* Header */}
                <Text style={styles.pageTitle}>Document</Text>
                {/* <Text style={styles.pageSubtitle}>Supporting Document</Text> */}

                {/* ===== Supporting Document ===== */}
                <View style={styles.card}>
                    <Text style={styles.sectionTitle}>Supporting Document</Text>

                    {supportingFields.map((item, index) => (
                        <View key={item.id}>

                            <Text style={styles.label}>Title</Text>
                            <TextInput
                                style={styles.input}
                                placeholder="Please enter a title"
                                placeholderTextColor="#C7A34880"
                                value={item.title}
                                onChangeText={(text) =>
                                    setSupportingFields(prev =>
                                        prev.map(f =>
                                            f.id === item.id ? { ...f, title: text } : f
                                        )
                                    )
                                }

                            />

<Text style={styles.label}>Document</Text>

<TouchableOpacity
  style={[
    styles.uploadBox,
    item.error && { borderColor: "red" },
  ]}
  onPress={() =>
    pickDocument({
      onSuccess: (file) => {
        setSupportingFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, document: file, error: "" }
              : f
          )
        );
      },
      onError: (msg) => {
        setSupportingFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, error: msg }
              : f
          )
        );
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


                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginTop: moderateScale(8),
                                }}
                            >
                                {/* Remove field – LEFT */}
                                {index !== 0 && (
                                    <TouchableOpacity
                                        onPress={() => removeField(setSupportingFields, item.id)}
                                        style={styles.removeBtn}
                                    >
                                        <Text style={{ fontSize: RFValue(10), fontWeight: '400', color:'#000' }}>- Remove field</Text>
                                    </TouchableOpacity>
                                )}

                                {/* Spacer pushes Add field to right */}
                                <View style={{ flex: 1 }} />

                                {/* Add field – RIGHT */}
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
                                style={styles.input}
                                placeholder="Please enter a title"
                                placeholderTextColor="#C7A34880"
                                value={item.title}
                                onChangeText={(text) =>
                                    setHospitalFields(prev =>
                                        prev.map(f =>
                                            f.id === item.id ? { ...f, title: text } : f
                                        )
                                    )
                                }

                            />

                            <Text style={styles.label}>Document</Text>

<TouchableOpacity
  style={[
    styles.uploadBox,
    item.error && { borderColor: "red" },
  ]}
  onPress={() =>
    pickDocument({
      onSuccess: (file) => {
        setHospitalFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, document: file, error: "" }
              : f
          )
        );
      },
      onError: (msg) => {
        setHospitalFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, error: msg }
              : f
          )
        );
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

                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginTop: moderateScale(8),
                                }}
                            >
                                {/* Remove field – LEFT */}
                                {index !== 0 && (
                                    <TouchableOpacity
                                        onPress={() => removeField(setHospitalFields, item.id)}
                                        style={styles.removeBtn}
                                    >
                                        <Text style={{ fontSize: RFValue(10), fontWeight: '400', color:'#000' }}>- Remove field</Text>
                                    </TouchableOpacity>
                                )}

                                {/* Spacer pushes Add field to right */}
                                <View style={{ flex: 1 }} />

                                {/* Add field – RIGHT */}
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

                            {/* Title */}
                            <Text style={styles.label}>Title</Text>
                            <TextInput
                                placeholder="Please enter a title"
                                placeholderTextColor="#C7A34880"
                                style={styles.input}
                                value={item.title}
                                onChangeText={(text) =>
                                    setKycFields(prev =>
                                        prev.map(f =>
                                            f.id === item.id ? { ...f, title: text } : f
                                        )
                                    )
                                }

                            />

                            {/* Document */}
                            <Text style={styles.label}>Document</Text>

<TouchableOpacity
  style={[
    styles.uploadBox,
    item.error && { borderColor: "red" },
  ]}
  onPress={() =>
    pickDocument({
      onSuccess: (file) => {
        setKycFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, document: file, error: "" }
              : f
          )
        );
      },
      onError: (msg) => {
        setKycFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, error: msg }
              : f
          )
        );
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

                            {/* Buttons */}
                            <View
                                style={{
                                    flexDirection: "row",
                                    alignItems: "center",
                                    marginTop: moderateScale(8),
                                }}
                            >
                                {/* Remove field – LEFT */}
                                {index !== 0 && (
                                    <TouchableOpacity
                                        onPress={() => removeField(setKycFields, item.id)}
                                        style={styles.removeBtn}
                                    >
                                        <Text style={{ fontSize: RFValue(10), fontWeight: '400', color:'#000' }}>- Remove field</Text>
                                    </TouchableOpacity>
                                )}

                                {/* Spacer pushes Add field to right */}
                                <View style={{ flex: 1 }} />

                                {/* Add field – RIGHT */}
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

                        {/* Header */}
                        <View style={styles.rowBetween}>
                            <Text style={styles.sectionTitle}>Others</Text>

                            <TouchableOpacity
                                onPress={() =>
                                    setCustomDocFields(prev => [
                                        ...prev,
                                        { id: Date.now() + Math.random(), documentHeading: "", title: "" }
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

                                {/* Main Heading */}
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

                                {/* Title */}
                                <Text style={styles.label}>Title</Text>
                                <TextInput
                                    style={styles.input}
                                    placeholder="Please enter a title"
                                    placeholderTextColor="#C7A34880"
                                    value={item.title}
                                    onChangeText={(text) =>
                                        setCustomDocFields(prev =>
                                            prev.map(f =>
                                                f.id === item.id ? { ...f, title: text } : f
                                            )
                                        )
                                    }
                                />

                                {/* Document */}
                                <Text style={styles.label}>Document</Text>

<TouchableOpacity
  style={[
    styles.uploadBox,
    item.error && { borderColor: "red" },
  ]}
  onPress={() =>
    pickDocument({
      onSuccess: (file) => {
        setCustomDocFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, document: file, error: "" }
              : f
          )
        );
      },
      onError: (msg) => {
        setCustomDocFields(prev =>
          prev.map(f =>
            f.id === item.id
              ? { ...f, error: msg }
              : f
          )
        );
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

                                {/* Buttons */}
                                <View
                                    style={{
                                        flexDirection: "row",
                                        alignItems: "center",
                                        marginTop: moderateScale(8),
                                    }}
                                >
                                    {/* {index !== 0 && ( */}
                                    <TouchableOpacity
                                        style={styles.removeBtn}
                                        onPress={() =>
                                            handleRemoveCustomDoc(item.id)
                                        }
                                    >
                                        <Text style={{ fontSize: RFValue(10), color:'#000' }}>- Remove Field</Text>
                                    </TouchableOpacity>
                                    {/* )} */}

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
                        {/* Created as admin checkbox */}
                        <TouchableOpacity
                            style={{ flexDirection: "row", alignItems: "center" }}
                            onPress={() => setCreatedAsAdmin(!createdAsAdmin)}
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

                    <TextInput
                        style={styles.input}
                        placeholder="Choose an admin"
                        placeholderTextColor="#C7A34880"
                        value={admin}
                        onChangeText={setAdmin}
                    />
                </View>

                {/* ===== Beneficiary Name ===== */}
                <View style={styles.card}>
                    <View style={styles.rowBetween}>
                        <Text style={styles.label}>Beneficiary Name</Text>
                        {/* Created for self checkbox */}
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
                    <Text style={styles.label}>Beneficiary Relation</Text>

                    <TextInput
                        style={styles.input}
                        placeholder="Please enter a relation"
                        placeholderTextColor="#C7A34880"
                        value={beneficiaryRelation}
                        onChangeText={setBeneficiaryRelation}
                    />
                </View>


{/* ===== Description ===== */}

<Text style={styles.label}>Description</Text>
<View style={styles.descCard}>
  {/* <View style={styles.editorWrapper}> */}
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
      style={styles.descToolbar}
      iconTint="#000"
      selectedIconTint="#C19945"
    />

    <RichEditor
      ref={richText}
      style={styles.descEditor}
      placeholder="Add a short and clear description (5–120 characters) that explains the purpose of your request, such as medical assistance or urgent support."
      placeholderTextColor="#B5B5B5"
      onChange={setDescription}
    />
  {/* </View> */}

  <Text style={styles.descWordCount}>
    {description.replace(/<[^>]+>/g, "").trim()
      ? description.replace(/<[^>]+>/g, "").trim().split(/\s+/).length
      : 0}{" "}
    words
  </Text>
</View>


            </ScrollView>
        </SafeAreaView>
    );
};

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

    pageSubtitle: {
        fontSize: RFValue(14),
        fontWeight: "500",
        color: "#C7A348",
        marginTop: 4,
        marginBottom: 16,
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
        borderWidth: 1,
        color:'#000',
        borderColor: "#F1E6C8",
        borderRadius: 12,
        paddingHorizontal: 14,
        fontSize: RFValue(12),
        marginBottom: 12,
        backgroundColor: "#FFF",
        fontFamily: 'Poppins-Regular'
    },

    uploadBox: {
        height: 44,
        borderWidth: 1,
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
    },

    uploadIcon: {
        fontSize: RFValue(14),
        color: "#C7A348",
    },

    addFieldBtn: {
        flexDirection: "row",
        alignItems: "center",
        borderWidth: 1,
        borderColor: "#C199451A",
        borderRadius: 20,
        paddingHorizontal: moderateScale(6),
        backgroundColor: "#FFF",

        // shadow
        shadowColor: "#C19945",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 4,
        elevation: 8,
    },

    removeBtn: {
        borderWidth: 1,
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

    addFieldText: {
        fontSize: RFValue(10),
        color: "#000",
        fontWeight: "400",
        marginTop: moderateScale(2)
    },

    customDocBtn: {
        borderWidth: 1,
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

    helperText: {
        fontSize: RFValue(9),
        color: "#C7A348",
        fontWeight: "500",
    },

    textArea: {
        height: moderateScale(90),
        borderWidth: 1,
        borderColor: "#F1E6C8",
        borderRadius: 12,
        padding: moderateScale(12),
        fontSize: RFValue(12),
        backgroundColor: "#FFF",
        textAlignVertical: "top",
    },

    wordCount: {
        fontSize: RFValue(8),
        color: "#999",
        marginTop: moderateScale(4),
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
    /* ===== Description Styles ===== */

descCard: {
  borderWidth: 1,
  borderColor: "#F1E6C8",
  borderRadius: 16,
  padding: 16,
  backgroundColor: "#FFF",
//   marginTop: moderateScale(12),
},

// descLabel: {
//   fontSize: RFValue(12),
//   fontWeight: "500",
//   color: "#000",
//   marginBottom: 8,
// },

editorWrapper: {
  borderWidth: 1,
  borderColor: "#F1E6C8",
  borderRadius: 12,
  overflow: "hidden",
},

descToolbar: {
  backgroundColor: "#FFF",
//   borderBottomWidth: 1,
//   borderColor: "#F1E6C8",
//   paddingHorizontal: 6,
},

descEditor: {
  minHeight: moderateScale(100),
  padding: moderateScale(8),
  backgroundColor: "#FFF",
},

descWordCount: {
  fontSize: RFValue(9),
  color: "#9A9A9A",
  marginTop: 8,
},


});
