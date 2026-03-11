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
import { moderateScale, verticalScale, scale } from "react-native-size-matters";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  Add01Icon,
  Tick02Icon,
  Upload01Icon,
  Add02Icon,
} from "@hugeicons/core-free-icons";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { pick, types, isCancel } from "@react-native-documents/picker";
import { AppContext } from "../ContextApi";

const AdminUploadDocuments = ({value, onChange, backendAdmin=[]}) => {


   console.log('Backend Admin:',backendAdmin);

   // CHANGE 1: Use two separate refs for the two editors
    const descriptionRef = useRef(); 
    const adminNoteRef = useRef();
  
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
    
    const { userData } = useContext(AppContext);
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
      // Admin Note Editor
      const [adminNote, setAdminNote] = useState("");

  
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
  
  console.log("SupportingDocumentsSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSS:", supportingFields)
  
  
  
    useEffect(() => {
  onChange(prev => ({
    ...prev,
    supporting: supportingFields,
  }));
}, [supportingFields]);

  
    useEffect(() => {
  onChange(prev => ({
    ...prev,
    kyc: kycFields,
  }));
}, [kycFields]);

  
    useEffect(() => {
  onChange(prev => ({
    ...prev,
    hospital: hospitalFields,
  }));
}, [hospitalFields]);

  
    useEffect(() => {
  onChange(prev => ({
    ...prev,
    custom: customDocFields,
  }));
}, [customDocFields]);

  
    useEffect(() => {
  onChange(prev => ({
    ...prev,
    description,
  }));
}, [description]);

useEffect(() => {
  onChange(prev => ({
    ...prev,
    adminNote,
  }));
}, [adminNote]);
  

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
  
  
  
    const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB
  
    
  // useEffect(() => {
  //   if (!createdAsAdmin) return;
  
  //   const selfAdmin = {
  //     uuid: userData.uuid,
  //     fullName: userData.fullName,
  //   };
  
  //   setSelectedAdmins(prev =>
  //     prev.some(a => a.uuid === selfAdmin.uuid)
  //       ? prev
  //       : [...prev, selfAdmin]
  //   );
  // }, [createdAsAdmin]);
  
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
        isLocal: false, // backend user
      });
    } else {
      setSelectedcreatedBy(null);
    }
  }, [createdAsCreatedBy]);
  
  

  // ===== Testimonials =====
  const [showTestimonials, setShowTestimonials] = useState(false);
  const [testimonialFields, setTestimonialFields] = useState([
    {
      id: Date.now() + Math.random(),
      admin: "",
      beneficiaryName: "",
      beneficiaryRelation: "",
      createdBy: "",
      createdAsAdmin: false,
      createdForSelf: false,
    },
  ]);


  useEffect(() => {
  onChange(prev => ({
    ...prev,
    testimonials: testimonialFields,
  }));
}, [testimonialFields]);



const pickProfileImage = async (testimonialId) => {
  try {
    const res = await pick({
      allowMultiSelection: false,
      type: [types.images],
    });

    const file = res[0];

    setTestimonialFields(prev =>
      prev.map(item =>
        item.id === testimonialId
          ? {
              ...item,
              profileImage: {
                uri: file.uri,
                name: file.name,
                type: file.type,
              },
            }
          : item
      )
    );
  } catch (err) {
    if (isCancel(err)) return;
    console.log("Profile image error", err);
  }
};

 
  const pickDocument = async ({ onSuccess, onError }) => {
    try {
      const res = await pick({
        allowMultiSelection: false,
        type: [types.images, types.pdf, types.doc, types.docx],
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

  const removeField = (setFields, id) => {
    setFields((prev) => prev.filter((item) => item.id !== id));
  };

  const addSupportingField = (index) => {
    setSupportingFields((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        documentHeading: "Supporting Document",
        title: "",
        document: null,
        error: "",
      });
      return copy;
    });
  };

  const addHospitalField = (index) => {
    setHospitalFields((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        documentHeading: "Hospital/Institution",
        title: "",
        document: null,
        error: "",
      });
      return copy;
    });
  };

  const addKycField = (index) => {
    setKycFields((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        documentHeading: "KYC",
        title: "",
        document: null,
        error: "",
      });
      return copy;
    });
  };

  const handleRemoveCustomDoc = (id) => {
    setCustomDocFields((prev) => {
      if (prev.length === 1) {
        setShowCustomDocs(false);
        return [
          { id: Date.now() + Math.random(), documentHeading: "", title: "", document: null, error: "" },
        ];
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  // ===== NEW: Handle Remove Testimonial =====
  const handleRemoveTestimonial = (id) => {
    setTestimonialFields((prev) => {
      if (prev.length === 1) {
        setShowTestimonials(false);
        return [
          {
            id: Date.now() + Math.random(),
            admin: "",
            beneficiaryName: "",
            beneficiaryRelation: "",
            createdBy: "",
            createdAsAdmin: false,
            createdForSelf: false,
          },
        ];
      }
      return prev.filter((item) => item.id !== id);
    });
  };

  // ===== NEW: Add Testimonial Field at specific index =====
  const addTestimonialField = (index) => {
    setTestimonialFields((prev) => {
      const copy = [...prev];
      copy.splice(index + 1, 0, {
        id: Date.now() + Math.random(),
        admin: "",
        beneficiaryName: "",
        beneficiaryRelation: "",
        createdBy: "",
        createdAsAdmin: false,
        createdForSelf: false,
      });
      return copy;
    });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>Document</Text>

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
                  setSupportingFields((prev) =>
                    prev.map((f) => (f.id === item.id ? { ...f, title: text } : f))
                  )
                }
              />

              <Text style={styles.label}>Document</Text>
              <TouchableOpacity
                style={[styles.uploadBox, item.error && { borderColor: "red" }]}
                onPress={() =>
                  pickDocument({
                    onSuccess: (file) => {
                      setSupportingFields((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, document: file, error: "" } : f))
                      );
                    },
                    onError: (msg) => {
                      setSupportingFields((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, error: msg } : f))
                      );
                    },
                  })
                }
              >
                <Text style={[styles.uploadText, item.document && { color: "#000" }]} numberOfLines={1}>
                  {item.document ? item.document.name : "Click here to upload document"}
                </Text>
                <HugeiconsIcon icon={Upload01Icon} size={moderateScale(18)} color="#C19945" />
              </TouchableOpacity>

              <View style={{ flexDirection: "row", alignItems: "center", marginTop: moderateScale(8) }}>
                {index !== 0 && (
                  <TouchableOpacity
                    onPress={() => removeField(setSupportingFields, item.id)}
                    style={styles.removeBtn}
                  >
                    <Text style={{ fontSize: RFValue(10), fontWeight: "400", color: "#000" }}>
                      - Remove field
                    </Text>
                  </TouchableOpacity>
                )}

                <View style={{ flex: 1 }} />

                <TouchableOpacity onPress={() => addSupportingField(index)} style={styles.addFieldBtn}>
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
                  setHospitalFields((prev) =>
                    prev.map((f) => (f.id === item.id ? { ...f, title: text } : f))
                  )
                }
              />

              <Text style={styles.label}>Document</Text>
              <TouchableOpacity
                style={[styles.uploadBox, item.error && { borderColor: "red" }]}
                onPress={() =>
                  pickDocument({
                    onSuccess: (file) => {
                      setHospitalFields((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, document: file, error: "" } : f))
                      );
                    },
                    onError: (msg) => {
                      setHospitalFields((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, error: msg } : f))
                      );
                    },
                  })
                }
              >
                <Text style={[styles.uploadText, item.document && { color: "#000" }]} numberOfLines={1}>
                  {item.document ? item.document.name : "Click here to upload document"}
                </Text>
                <HugeiconsIcon icon={Upload01Icon} size={moderateScale(18)} color="#C19945" />
              </TouchableOpacity>

              <View style={{ flexDirection: "row", alignItems: "center", marginTop: moderateScale(8) }}>
                {index !== 0 && (
                  <TouchableOpacity
                    onPress={() => removeField(setHospitalFields, item.id)}
                    style={styles.removeBtn}
                  >
                    <Text style={{ fontSize: RFValue(10), fontWeight: "400", color: "#000" }}>
                      - Remove field
                    </Text>
                  </TouchableOpacity>
                )}

                <View style={{ flex: 1 }} />

                <TouchableOpacity onPress={() => addHospitalField(index)} style={styles.addFieldBtn}>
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
                style={styles.input}
                value={item.title}
                onChangeText={(text) =>
                  setKycFields((prev) => prev.map((f) => (f.id === item.id ? { ...f, title: text } : f)))
                }
              />

              <Text style={styles.label}>Document</Text>
              <TouchableOpacity
                style={[styles.uploadBox, item.error && { borderColor: "red" }]}
                onPress={() =>
                  pickDocument({
                    onSuccess: (file) => {
                      setKycFields((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, document: file, error: "" } : f))
                      );
                    },
                    onError: (msg) => {
                      setKycFields((prev) =>
                        prev.map((f) => (f.id === item.id ? { ...f, error: msg } : f))
                      );
                    },
                  })
                }
              >
                <Text style={[styles.uploadText, item.document && { color: "#000" }]} numberOfLines={1}>
                  {item.document ? item.document.name : "Click here to upload document"}
                </Text>
                <HugeiconsIcon icon={Upload01Icon} size={moderateScale(18)} color="#C19945" />
              </TouchableOpacity>

              <View style={{ flexDirection: "row", alignItems: "center", marginTop: moderateScale(8) }}>
                {index !== 0 && (
                  <TouchableOpacity onPress={() => removeField(setKycFields, item.id)} style={styles.removeBtn}>
                    <Text style={{ fontSize: RFValue(10), fontWeight: "400", color: "#000" }}>
                      - Remove field
                    </Text>
                  </TouchableOpacity>
                )}

                <View style={{ flex: 1 }} />

                <TouchableOpacity onPress={() => addKycField(index)} style={styles.addFieldBtn}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <HugeiconsIcon icon={Add01Icon} size={14} color="#C19945" />
                    <Text style={styles.addFieldText}>Add field</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
          ))}
        </View>

        {/* ===== Add Custom Documents CTA (hide after click) ===== */}
        {!showCustomDocs && (
          <View style={styles.customDocBtn}>
            <TouchableOpacity style={styles.buttonWrapper}>
              <View style={styles.buttonBase}>
                <TouchableOpacity
                  style={styles.button}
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
        )}

        {/* ===== Others (Custom Docs) ===== */}
        {showCustomDocs && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Others</Text>
              
              <TouchableOpacity style={styles.buttonWrapper}>
                <View style={styles.buttonBase}>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() =>
                      setCustomDocFields((prev) => [
                        ...prev,
                        { id: Date.now() + Math.random(), documentHeading: "", title: "", document: null, error: "" },
                      ])
                    }
                  >
                    <Text style={styles.buttonText}>Add Custom</Text>
                  </TouchableOpacity>
                </View>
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
                    setCustomDocFields((prev) =>
                      prev.map((f) => (f.id === item.id ? { ...f, documentHeading: text } : f))
                    )
                  }
                />

                <Text style={styles.label}>Title</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Please enter a title"
                  placeholderTextColor="#C7A34880"
                  value={item.title}
                  onChangeText={(text) =>
                    setCustomDocFields((prev) => prev.map((f) => (f.id === item.id ? { ...f, title: text } : f)))
                  }
                />

                <Text style={styles.label}>Document</Text>
                <TouchableOpacity
                  style={[styles.uploadBox, item.error && { borderColor: "red" }]}
                  onPress={() =>
                    pickDocument({
                      onSuccess: (file) => {
                        setCustomDocFields((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, document: file, error: "" } : f))
                        );
                      },
                      onError: (msg) => {
                        setCustomDocFields((prev) =>
                          prev.map((f) => (f.id === item.id ? { ...f, error: msg } : f))
                        );
                      },
                    })
                  }
                >
                  <Text style={[styles.uploadText, item.document && { color: "#000" }]} numberOfLines={1}>
                    {item.document ? item.document.name : "Click here to upload document"}
                  </Text>
                  <HugeiconsIcon icon={Upload01Icon} size={moderateScale(18)} color="#C19945" />
                </TouchableOpacity>

                <View style={{ flexDirection: "row", alignItems: "center", marginTop: moderateScale(8) }}>
                  <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemoveCustomDoc(item.id)}>
                    <Text style={{ fontSize: RFValue(10), color: "#000" }}>- Remove Field</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1 }} />

                  <TouchableOpacity
                    style={styles.addFieldBtn}
                    onPress={() =>
                      setCustomDocFields((prev) => {
                        const copy = [...prev];
                        copy.splice(index + 1, 0, {
                          id: Date.now() + Math.random(),
                          documentHeading: "",
                          title: "",
                          document: null,
                          error: "",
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

        {/* ===== Add Testimonials CTA (hide after click) ===== */}
        {!showTestimonials && (
          <View style={styles.customDocBtn}>
            <TouchableOpacity style={styles.buttonWrapper}>
              <View style={styles.buttonBase}>
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => setShowTestimonials(true)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.buttonText}>Add Testimonials</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>

            <Text style={styles.customDocDesc}>Add testimonials with admin and beneficiary details.</Text>
          </View>
        )}

        {/* ===== Testimonials Section (Updated with Remove/Add Field like Custom Docs) ===== */}
        {showTestimonials && (
          <View style={styles.card}>
            <View style={styles.rowBetween}>
              <Text style={styles.sectionTitle}>Testimonials</Text>
              <TouchableOpacity style={styles.buttonWrapper}>
                <View style={styles.buttonBase}>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={() =>
                      setTestimonialFields((prev) => [
                        ...prev,
                        {
                          id: Date.now() + Math.random(),
                          admin: "",
                          beneficiaryName: "",
                          beneficiaryRelation: "",
                          createdBy: "",
                          createdAsAdmin: false,
                          createdForSelf: false,
                        },
                      ])
                    }
                  >
                    <Text style={styles.buttonText}>Add Testimonial</Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            </View>

            {testimonialFields.map((item, index) => (
              <View key={item.id} style={{ marginBottom: moderateScale(8) }}>
                {/* Admin */}
                <View style={styles.rowBetween}>
                  <Text style={styles.label}>By</Text>
                  <TouchableOpacity
                    style={{ flexDirection: "row", alignItems: "center" }}
                    onPress={() =>
                      setTestimonialFields((prev) =>
                        prev.map((f) =>
                          f.id === item.id ? { ...f, createdAsAdmin: !f.createdAsAdmin } : f
                        )
                      )
                    }
                  >
                    <View style={[styles.checkbox, item.createdAsAdmin && styles.checkboxChecked]}>
                      {item.createdAsAdmin && (
                        <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />
                      )}
                    </View>
                    <Text style={styles.rememberText}>Self</Text>
                  </TouchableOpacity>
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Please enter your name"
                  placeholderTextColor="#C7A34880"
                  value={item.admin}
                  onChangeText={(text) =>
                    setTestimonialFields((prev) => prev.map((f) => (f.id === item.id ? { ...f, admin: text } : f)))
                  }
                />

                {/* Beneficiary Name */}
                {/* <View style={styles.rowBetween}>
                  <Text style={styles.label}>Profile</Text>
                  <TouchableOpacity
                    style={{ flexDirection: "row", alignItems: "center" }}
                    onPress={() =>
                      setTestimonialFields((prev) =>
                        prev.map((f) =>
                          f.id === item.id ? { ...f, createdForSelf: !f.createdForSelf } : f
                        )
                      )
                    }
                  >
                   
                  </TouchableOpacity>
                </View>

                <TouchableOpacity
                  style={styles.uploadBox}
                  onPress={() => pickProfileImage(item.id)}
                >
                  <Text style={styles.uploadText}>
                    {item.profileImage
                      ? item.profileImage.name
                      : "Click here to upload profile"}
                  </Text>
                  <HugeiconsIcon icon={Upload01Icon} size={18} color="#C19945" />
                </TouchableOpacity> */}

                {/* Beneficiary Relation */}
                <Text style={styles.label}>Profession</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Please enter a profession"
                  placeholderTextColor="#C7A34880"
                  value={item.beneficiaryRelation}
                  onChangeText={(text) =>
                    setTestimonialFields((prev) =>
                      prev.map((f) => (f.id === item.id ? { ...f, beneficiaryRelation: text } : f))
                    )
                  }
                />

                
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Please enter a Description"
                  placeholderTextColor="#C7A34880"
                  value={item.createdBy}
                  onChangeText={(text) =>
                    setTestimonialFields((prev) => prev.map((f) => (f.id === item.id ? { ...f, createdBy: text } : f)))
                  }
                />
 {/* <View style={[styles.checkbox, item.createdForSelf && styles.checkboxChecked]}>
                      {item.createdForSelf && (
                        <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />
                      )}
                    </View> */}
                    {/* <Text style={styles.rememberText}>Created for self</Text> */}
                {/* ===== NEW: Remove Field and Add Field buttons ===== */}
                <View style={{ flexDirection: "row", alignItems: "center", marginTop: moderateScale(8) }}>
                  <TouchableOpacity style={styles.removeBtn} onPress={() => handleRemoveTestimonial(item.id)}>
                    <Text style={{ fontSize: RFValue(10), color: "#000" }}>- Remove Field</Text>
                  </TouchableOpacity>

                  <View style={{ flex: 1 }} />

                  <TouchableOpacity
                    style={styles.addFieldBtn}
                    onPress={() => addTestimonialField(index)}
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
                      onPress={() => {
                        const selfAdmin = {
                          uuid: userData.uuid,
                          fullName: userData.fullName,
                        };
        
                        if (!createdAsAdmin) {
                          // ADD only if not already present
                          setSelectedAdmins(prev =>
                            prev.some(a => a.uuid === selfAdmin.uuid)
                              ? prev
                              : [...prev, selfAdmin]
                          );
                          setcheckCreatedAsAdmin(selfAdmin.uuid)
                        } else {
                          // REMOVE when unchecked
                          setSelectedAdmins(prev =>
                            prev.filter(a => a.uuid !== selfAdmin.uuid)
                          );
                          setcheckCreatedAsAdmin("")
                        }
                        setCreatedAsAdmin(!createdAsAdmin)
        
                      }
                      }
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
        
                  <View style={{ borderWidth: moderateScale(1), borderColor: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? "#C19945" : "transparent", borderRadius: scale(10), padding: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? scale(10) : scale(0), paddingVertical: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? verticalScale(20) : verticalScale(0), marginVertical: selectedAdmins.length > 0 || filteredAdmins.length > 0 ? verticalScale(10) : verticalScale(0) }}>
        
                    <TextInput
                      style={styles.input}
                      placeholder="Choose an Admin"
                      placeholderTextColor="#C1994566"
                      value={admin}
                      onChangeText={(text)=>{
                      setSearchQuery(text)
                        setAdmin(text)
                      }}
                    />
        
        
                    {filteredAdmins.map(item => (
                      <TouchableOpacity
                        key={item.uuid}
                        style={styles.suggestionBox}
                        onPress={() => {
                          // avoid duplicates
                          if (!selectedAdmins.some(a => a.uuid === item.uuid)) {
                            setSelectedAdmins([...selectedAdmins, item]);
                          }
                          setAdmin("");  // clear input but DO NOT disable it
        
                        }}
                      >
                        {/* <Image
                          source={
                            typeof item.icon === "string"
                              ? { uri: item.icon }
                              : item.icon
                          }
                          style={styles.avatar}
                        /> */}
        
                        {/* Avatar (initials) */}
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
                          {/* <Text style={styles.location}>{item.location}</Text> */}
                        </View>
                      </TouchableOpacity>
                    ))}
        
        
        
                    {selectedAdmins &&
                      selectedAdmins.map(adminItem => (
                        <View style={styles.selectedBox}>
                          {/* <Image
                            source={
                              typeof adminItem.icon === "string"
                                ? { uri: adminItem.icon }
                                : adminItem.icon
                            }
                            style={styles.avatar}
                          /> */}
        
                          {/* Avatar (initials) */}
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
                            {/* <Text style={styles.location}>{adminItem.location}</Text> */}
                          </View>
        
                          {/* Remove icon */}
                          <TouchableOpacity style={{
                            width: scale(15),
                            height: scale(15),
                            borderRadius: scale(10),
                            alignItems: "center",
                            justifyContent: "center",
                            backgroundColor: "red",
                            color: "white"
                          }} onPress={() => {
                            setSelectedAdmins(selectedAdmins.filter(a => a.uuid !== adminItem.uuid));
                            if (checkCreatedAsAdmin == adminItem.uuid) {
                              setCreatedAsAdmin(false)
                            }
        
                          }}>
                            <Text style={{ fontSize: moderateScale(22), color: "white", lineHeight: scale(10) }}>-</Text>
                          </TouchableOpacity>
                        </View>
                      ))}
        
        
        
                  </View>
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




        {/* ===== Created By ===== */}
        <View style={styles.card}>
          <View style={styles.rowBetween}>
            <Text style={styles.label}>Created By</Text>
            {/* created by checkbox */}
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
                  setSelectedcreatedBy(item); // store selection
                  setcreatedBy("");     // clear input
                  setcheckcreatedByForBorder(true)
                } else {
                  setSelectedcreatedBy(null)
                }
                setCreatedAsCreatedBy(!createdAsCreatedBy)
              }
              }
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
            <View style={{ borderWidth: moderateScale(1), borderColor: checkcreatedByForBorder ? "#C19945" : "transparent", borderRadius: scale(10), padding: checkcreatedByForBorder ? scale(10) : scale(0), paddingVertical: checkcreatedByForBorder ? verticalScale(20) : verticalScale(0), marginVertical: checkcreatedByForBorder ? verticalScale(10) : verticalScale(0) }}>
              <View style={{ padding: scale(10) }}>

                {/* Header Row */}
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

                {/* Name */}
                <Text style={styles.fieldLabel}>Name</Text>
                <TextInput
                  style={styles.boxInput}
                  placeholder="Please enter a Name"
                  value={newUserName}
                  onChangeText={setNewUserName}
                  placeholderTextColor="#C1994566"
                />

                {/* Designation */}
                <Text style={styles.fieldLabel}>Designation</Text>
                <TextInput
                  style={styles.boxInput}
                  placeholder="Please enter a designation"
                  value={newUserDesignation}
                  onChangeText={setNewUserDesignation}
                  placeholderTextColor="#C1994566"
                />

                {/* Add Button */}
                <View style={{ alignItems: "flex-end", marginTop: verticalScale(10) }}>
                  <TouchableOpacity
                    style={styles.addBtn}
                    onPress={() => {

                       if(newUserName == "" || newUserDesignation == ""){
                        Alert.alert("Please enter name and designation before Add");
                        return
                       }

                      const newUser = {
                        uuid: Date.now(),
                        fullName: newUserName,
                        location: newUserDesignation,
                        isLocal: true,
                      };

                      setSelectedcreatedBy(newUser);
                      // optional: add to list
                      // setCreatedByList(prev => [...prev, newUser]);

                      setIsAddingNewUser(false);
                      setcheckcreatedByForBorder(true);
                    }}
                  >
                    <HugeiconsIcon icon={Add02Icon} size={14} color="#fff" />
                    <Text style={styles.addText}>Add</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          ) : (

            <View style={{ borderWidth: moderateScale(1), borderColor: checkcreatedByForBorder ? "#C19945" : "transparent", borderRadius: scale(10), padding: checkcreatedByForBorder ? scale(10) : scale(0), paddingVertical: checkcreatedByForBorder ? verticalScale(20) : verticalScale(0), marginVertical: checkcreatedByForBorder ? verticalScale(10) : verticalScale(0) }}>

              {checkcreatedByForBorder && (
                <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                  <View></View>
                  <TouchableOpacity style={{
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
                  }}
                    onPress={() => {
                      setSelectedcreatedBy(null)
                      setCreatedAsCreatedBy(false)
                      setIsAddingNewUser(true)
                      setNewUserName("")
                      setNewUserDesignation("")
                    }}
                  >
                    <Text style={{color:'#C19945',fontSize:RFValue(10)}}><HugeiconsIcon icon={Add02Icon} size={moderateScale(14)} color="#C19945" /> Add New User</Text>
                  </TouchableOpacity>
                </View>
              )

              }
              <TextInput
                style={styles.input}
                placeholder="Choose an Creater"
                placeholderTextColor="#C1994566"
                value={createdBy}
                onChangeText={(text)=>{
                setSearchQuery(text)
                setcreatedBy(text)
                 }}                
                editable={!selectedcreatedBy}   // disable when admin selected
                onPress={() => {
                  setcheckcreatedByForBorder(true)
                }}
              />


              {!selectedcreatedBy && filteredcreatedBys.map(item => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.suggestionBox}
                  onPress={() => {
                    setSelectedcreatedBy(item);
                    setcreatedBy("");
                    setcheckcreatedByForBorder(true);
                  }}
                >
                  <Image
                    source={
                      typeof item.icon === "string"
                        ? { uri: item.icon }
                        : item.icon
                    }
                    style={styles.avatar}
                  />
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{highlightText(item.fullName, searchQuery)}</Text>
                    <Text style={styles.location}>{item.location}</Text>
                  </View>
                </TouchableOpacity>
              ))}


              {selectedcreatedBy && (
                <View style={styles.selectedBox}>
                  {/* { selectedcreatedBy.icon == null ? 
                  
             <View style={styles.avatar2}>
               <Text style={styles.avatar2Text}>
                 {selectedcreatedBy.name
         .split(" ")
         .map((n) => n[0])
         .join("")
         .slice(0, 2)
         .toUpperCase()
                   } 
               </Text>
             </View>               :
                  <Image
                    source={
                      typeof selectedcreatedBy.icon === "string"
                        ? { uri: selectedcreatedBy.icon }
                        : selectedcreatedBy.icon
                    }
                    style={styles.avatar}
                  />
                    } */}

                      {/* Avatar instead of image  */}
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

                  {/* Remove icon */}
                  <TouchableOpacity style={{
                    width: scale(15),
                    height: scale(15),
                    borderRadius: scale(10),
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "red",
                    color: "white"
                  }} onPress={() => {
                    setSelectedcreatedBy(null)
                    setCreatedAsCreatedBy(false)
                  }}>
                    <Text style={{ fontSize: moderateScale(22), color: "white", lineHeight: scale(10) }}>-</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>

          )}

        </View>

        {/* ===== Description ===== */}
        <Text style={styles.editorLabel}>Description</Text>
        
        {/* Container with Border */}
        <View style={styles.editorContainer}>
          
          {/* Toolbar aligned to the right */}
          <View style={styles.toolbarWrapper}>
            <RichToolbar
              editor={descriptionRef} // Use specific ref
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
              flatContainerStyle={styles.flatToolbar} // improved spacing
            />
          </View>

          <RichEditor
            ref={descriptionRef} // Use specific ref
            style={styles.editor}
            placeholder="Add a short and clear description (5–120 characters) that explains the purpose of your request, such as medical assistance or urgent support."
            placeholderTextColor="#B5B5B5"
            onChange={setDescription}
            initialHeight={100}
          />

          <Text style={styles.wordCountText}>
            {description.replace(/<[^>]+>/g, "").trim()
              ? description.replace(/<[^>]+>/g, "").trim().split(/\s+/).length
              : 0}{" "}
            words
          </Text>
        </View>

        {/* ===== Admin Note ===== */}
        <View style={{marginTop: verticalScale(16)}}>
            <Text style={styles.editorLabel}>
                Admin Note <Text style={styles.optionalText}>(Optional)</Text>
            </Text>
            
            <View style={styles.editorContainer}>
            <View style={styles.toolbarWrapper}>
                <RichToolbar
                editor={adminNoteRef} // Use specific ref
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
                ref={adminNoteRef} // Use specific ref
                style={styles.editor}
                placeholder="Add a short reminder note for internal tracking or pending actions related to this request."
                placeholderTextColor="#B5B5B5"
                onChange={setAdminNote}
                initialHeight={100}
            />

            <Text style={styles.wordCountText}>
                {adminNote.replace(/<[^>]+>/g, "").trim()
                ? adminNote.replace(/<[^>]+>/g, "").trim().split(/\s+/).length
                : 0}{" "}
                words
            </Text>
            </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminUploadDocuments;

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
  },

  uploadIcon: {
    fontSize: RFValue(14),
    color: "#C7A348",
  },

  addFieldBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: moderateScale(1),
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

  helperText: {
    fontSize: RFValue(9),
    color: "#C7A348",
    fontWeight: "500",
  },

  textArea: {
    height: moderateScale(90),
    borderWidth: moderateScale(1),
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
  /* ===== Description Styles ===== */

   editorContainer: {
    borderWidth: 1,
    borderColor: "#F1E6C8", // Light beige border
    borderRadius: 16,
    padding: 12,
    backgroundColor: "#FFFFFF",
    marginTop: 6,
    minHeight: 160, // Ensure visual height matches
  },

  toolbarWrapper: {
    alignItems: "flex-end", // Moves icons to the right
    marginBottom: 4,
    borderBottomWidth: 0,
  },

  toolbar: {
    backgroundColor: "transparent", // Remove grey background
    height: 30, // Compact height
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

  optionalText: {
    color: "#9A9A9A",
    fontWeight: "500",
    fontSize: RFValue(12),
  },
  
  // ... ensure label style exists
  editorLabel: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
    marginTop: 4,
  },

  descCard: {
    borderWidth: moderateScale(1),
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
    borderWidth: moderateScale(1),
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
  avatar: { width: scale(20), height: scale(20), borderRadius: scale(40), marginRight: scale(10) },
  name: { fontWeight: "600", color: "#000" },
  location: { fontSize: 12, color: "#777" },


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

  avatar2: {
    width: scale(45),
    height: scale(45),
    borderRadius: scale(45) / 2,
    backgroundColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(10),
  },
  avatar2Text: { color: "#fff", fontWeight: "700", fontSize: RFValue(14) },  
  goldenText: {
    color: '#C19945',
    fontWeight: '600',
  },


});
