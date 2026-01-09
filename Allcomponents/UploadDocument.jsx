import React, { useEffect, useState, useRef } from "react";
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
} from "@hugeicons/core-free-icons";
import { RichEditor, RichToolbar, actions } from "react-native-pell-rich-editor";
import { pick, types, isCancel } from "@react-native-documents/picker";

const UploadDocuments = ({ value, onChange }) => {
  const [kycFields, setKycFields] = useState([
    { id: Date.now() + Math.random(), documentHeading: "KYC", title: "", document: null, error: "" },
  ]);

  const [supportingFields, setSupportingFields] = useState([
    { id: Date.now() + Math.random(), documentHeading: "Supporting Document", title: "", document: null, error: "" },
  ]);

  const [hospitalFields, setHospitalFields] = useState([
    { id: Date.now() + Math.random(), documentHeading: "Hospital/Institution", title: "", document: null, error: "" },
  ]);

  const [showCustomDocs, setShowCustomDocs] = useState(false);
  const [customDocFields, setCustomDocFields] = useState([
    { id: Date.now() + Math.random(), documentHeading: "", title: "", document: null, error: "" },
  ]);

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

  // Original bottom fields
  const [admin, setAdmin] = useState("");
  const [beneficiaryName, setBeneficiaryName] = useState("");
  const [beneficiaryRelation, setBeneficiaryRelation] = useState("");
  const [createdAsAdmin, setCreatedAsAdmin] = useState(false);
  const [createdForSelf, setCreatedForSelf] = useState(false);

  // Description Editor
  const richText = useRef();
  const [description, setDescription] = useState("");

  // ===== onChange sync =====
  useEffect(() => {
    onChange({ ...value, supporting: supportingFields });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supportingFields]);

  useEffect(() => {
    onChange({ ...value, kyc: kycFields });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kycFields]);

  useEffect(() => {
    onChange({ ...value, hospital: hospitalFields });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hospitalFields]);

  useEffect(() => {
    onChange({ ...value, custom: customDocFields });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [customDocFields]);

  useEffect(() => {
    onChange({ ...value, testimonials: testimonialFields });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testimonialFields]);

  useEffect(() => {
    onChange({ ...value, description });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [description]);

  useEffect(() => {
    onChange({
      ...value,
      beneficiaryName,
      beneficiaryRelation,
      createdAsAdmin,
      createdForSelf,
      admin,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [beneficiaryName, beneficiaryRelation, createdAsAdmin, createdForSelf, admin]);

  const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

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
                  <Text style={styles.label}>by</Text>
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
                  placeholder="Please enter a title"
                  placeholderTextColor="#C7A34880"
                  value={item.admin}
                  onChangeText={(text) =>
                    setTestimonialFields((prev) => prev.map((f) => (f.id === item.id ? { ...f, admin: text } : f)))
                  }
                />

                {/* Beneficiary Name */}
                <View style={styles.rowBetween}>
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

                <TextInput
                  style={styles.input}
                  placeholder="Click here to upload profile"
                  placeholderTextColor="#C7A34880"
                  value={item.beneficiaryName}
                  onChangeText={(text) =>
                    setTestimonialFields((prev) =>
                      prev.map((f) => (f.id === item.id ? { ...f, beneficiaryName: text } : f))
                    )
                  }
                />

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

                
                <Text style={styles.label}>Details</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Please enter a Heading"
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
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center" }}
              onPress={() => setCreatedAsAdmin(!createdAsAdmin)}
            >
              <View style={[styles.checkbox, createdAsAdmin && styles.checkboxChecked]}>
                {createdAsAdmin && <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />}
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
            <TouchableOpacity
              style={{ flexDirection: "row", alignItems: "center" }}
              onPress={() => setCreatedForSelf(!createdForSelf)}
            >
              <View style={[styles.checkbox, createdForSelf && styles.checkboxChecked]}>
                {createdForSelf && <HugeiconsIcon icon={Tick02Icon} size={10} color="#fff" />}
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
  container: { flex: 1, backgroundColor: "#FFFFFF" },

  content: { padding: moderateScale(16) },

  pageTitle: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#000",
    marginBottom: moderateScale(10),
  },

  card: {
    backgroundColor: "#FFF",
    marginBottom: moderateScale(14),
  },

  sectionTitle: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "#C19945",
    marginTop: moderateScale(10),
  },

  label: { fontSize: RFValue(12), fontWeight: "500", color: "#000" },

  input: {
    height: 44,
    borderWidth: 1,
    color: "#000",
    borderColor: "#F1E6C8",
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: RFValue(12),
    marginBottom: 12,
    backgroundColor: "#FFF",
    fontFamily: "Poppins-Regular",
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

  uploadText: { fontSize: RFValue(12), color: "#C7A34880" },

  addFieldBtn: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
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
    marginTop: moderateScale(2),
  },

  customDocBtn: {
    borderWidth: 1,
    borderColor: "#F1E6C8",
    borderRadius: 14,
    padding: moderateScale(16),
    alignItems: "center",
    backgroundColor: "#FFF",
    marginTop: moderateScale(10),
    marginBottom: moderateScale(14),
  },

  customDocDesc: {
    fontSize: RFValue(9),
    color: "#777",
    fontWeight: "500",
    marginTop: 6,
    textAlign: "center",
  },

  buttonWrapper: { alignItems: "center", marginBottom: moderateScale(2) },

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

  buttonText: { color: "#C19945", fontSize: RFValue(10), fontWeight: "500" },

  rowBetween: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: moderateScale(6),
  },

  checkbox: {
    width: scale(12),
    height: scale(12),
    borderWidth: 1.5,
    borderColor: "#C19945",
    borderRadius: moderateScale(3),
    marginRight: scale(4),
    justifyContent: "center",
    alignItems: "center",
  },

  checkboxChecked: { backgroundColor: "#C19945", borderColor: "#C19945" },

  rememberText: { fontSize: RFValue(10), color: "#6C7278", fontWeight: "500" },

  // ===== Description Styles =====
  descCard: {
    borderWidth: 1,
    borderColor: "#F1E6C8",
    borderRadius: 16,
    padding: 16,
    backgroundColor: "#FFF",
  },

  descToolbar: { backgroundColor: "#FFF" },

  descEditor: {
    minHeight: moderateScale(100),
    padding: moderateScale(8),
    backgroundColor: "#FFF",
  },

  descWordCount: { fontSize: RFValue(9), color: "#9A9A9A", marginTop: 8 },
});