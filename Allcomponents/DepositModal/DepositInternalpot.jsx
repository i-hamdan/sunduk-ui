import React, { useCallback, useContext, useState, useEffect } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  FlatList,
  TextInput,
  Image,
  Keyboard,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { useFocusEffect, useNavigation } from "@react-navigation/native"; //   ADDED useNavigation

import { IMAGES } from "../../src/utils/constants/images";

const potimg = { uri: IMAGES.addpotimages.potimg }

const DepositInternalpot = ({ visible, onClose, pot, potsList }) => {
  const { BACKEND_URL,setcheckgoalamountexceed } = useContext(AppContext);
  const [selectedFromPot, setSelectedFromPot] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);

  const navigation = useNavigation(); // INITIALIZED useNavigation

  // Reset modal state every time it opens
  useEffect(() => {
    if (visible) {
      setSelectedFromPot(null);
      setAmount("");
      setRemark("");
      setShowPotDropdown(false);
    }
  }, [visible]);

  // Status bar fix
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);
      return () => clearTimeout(timeout);
    }, [])
  );

  const truncateWords = (text, limit = 9) => {
    if (!text) return "";
    const str = String(text).trim().replace(/\s+/g, " ");
    const words = str.split(" ");
    return words.length > limit ? `${words.slice(0, limit).join(" ")}...` : str;
  };

  // Truncate amount by character count
  const truncateAmount = (amount, limit = 9) => {
    if (amount == null) return "";
    const str = String(amount).trim();
    return str.length > limit ? `${str.slice(0, limit)}...` : str;
  };

  // Calculate remaining amount to goal
  const remainingAmount = pot.goal ? Math.max(0, pot.goal - (pot.saved || 0)) : null;

  const handleDeposit = async () => {
    // Validation
    if (!selectedFromPot) {
      Alert.alert("Error", "Please select a pot to deposit from");
      return;
    }

    const depositAmount = parseFloat(amount);
    if (!amount || depositAmount <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    // Check if deposit exceeds the target pot's goal
    if (pot.goal && depositAmount > remainingAmount) {
const exceedingAmount=(depositAmount + pot.saved) - pot.goal
setcheckgoalamountexceed({
  Title1:"You’ve reached your pot target!",
  Title2:"Goal amount is exceeded its limit."})
    }

    // Check if source pot has sufficient balance
    const availableBalance = parseFloat(selectedFromPot.saved) || 0;
    if (depositAmount > availableBalance) {
      Alert.alert("Error", "Insufficient balance in the source pot.");
      resetModal();
      return;
    }

    //  Removed setIsDepositing(true) here

    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      const depositRemark = remark || `Deposit from ${selectedFromPot.name} to ${pot.name}`;

      //   Navigate to AuthMPIN screen for authorization
      onClose(); // Close the modal before navigating
      navigation.navigate("AuthMPIN", {

        uuid: uuid,
        amount: depositAmount,
        sourceWalletId: selectedFromPot.id, // Source Pot ID
        targetWalletId: pot.id, // Target Pot ID
        remark: depositRemark,
        amount: depositAmount,
        walletId: pot.id,
        Name: pot.name,
        Img: pot.img,
        date: formatDate(new Date()),
        moneytransfertype: "Received From",
        paymentMethod: "Internal",
        leftsideLabel: selectedFromPot.name,
        leftsideImage: selectedFromPot.img,
        leftsideId: selectedFromPot.id,
        rightsideLabel: pot.name,
        rightsideImage: pot.img,
        rightsideId: pot.id,

      });

      //    REMOVED: The rest of the original API call and success/failure logic is removed
      // as it will be handled by AuthMPIN after MPIN validation.

    } catch (error) {
      console.error("Preparation error:", error);
      Alert.alert("Error", "An error occurred preparing the deposit.");
    }
  };

  const padZero = (n) => (n < 10 ? `0${n}` : `${n}`);
  const formatDate = (dateInput) => {
    const d = new Date(dateInput);
    const day = d.getDate();
    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthName = monthNames[d.getMonth()];
    const year = d.getFullYear();
    const hour = d.getHours();
    const minute = d.getMinutes();
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const ampm = hour >= 12 ? "PM" : "AM";
    return `${day} ${monthName} ${year} at ${hour12}:${padZero(minute)} ${ampm}`;
  };

  const resetModal = () => {
    setAmount("");
    setRemark("");
    setSelectedFromPot(null);
    setShowPotDropdown(false);
    setIsDepositing(false); // Reset depositing state
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  useEffect(() => {
    if (!visible) {
      resetModal();
    }
  }, [visible]);

  return (
    <SafeAreaView>
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={handleClose}
      >
        <View style={{ flex: 1 }}>
          {/* <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={{ flex: 1 }}> */}
          <Pressable style={styles.modalOverlay} onPress={() => setShowPotDropdown(false)}>
            <Pressable style={styles.modalContent} onPress={() => null}>
              {/* <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled"> */}
              <View>
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Add Money</Text>
                  <TouchableOpacity onPress={handleClose}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* From → To Section */}
                <View style={styles.fromToContainer}>
                  <Pressable style={styles.fromToBox} onPress={() => setShowPotDropdown(!showPotDropdown)}>
                    <Text style={styles.smallLabel}>From</Text>
                    <Pressable style={styles.walletBox} onPress={() => setShowPotDropdown(!showPotDropdown)}>
                      {selectedFromPot ? (
                        <>
                          <Image source={selectedFromPot.img} style={styles.walletIcon} />
                          <View style={{ flexShrink: 1 }}>
                            <Text style={styles.walletName} numberOfLines={1} ellipsizeMode="tail">
                              {truncateWords(selectedFromPot.name, 9)}
                            </Text>
                            <Text style={styles.walletBalance}>
                              <Text style={styles.AEDstyle}>AED</Text> {truncateAmount(selectedFromPot?.saved ? Number(selectedFromPot.saved).toLocaleString() : "0", 9)}
                            </Text>
                          </View>
                        </>
                      ) : (
                        <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 1 }}>
                          <Image source={potimg} style={styles.defaultIcon} />
                          <Text style={styles.defaultText} numberOfLines={1} ellipsizeMode="tail">Select the pot</Text>
                          <HugeiconsIcon icon={ArrowDown01Icon} size={moderateScale(18)} color="black" style={{ marginLeft: scale(4) }} />
                        </View>
                      )}
                    </Pressable>

                    {/* POT DROPDOWN MODAL (WITHDRAWAL STYLE) */}
                    <Modal
                      visible={showPotDropdown}
                      transparent
                      animationType="fade"
                      onRequestClose={() => setShowPotDropdown(false)}
                    >
                      <Pressable style={styles.dropdownOverlay} onPress={() => setShowPotDropdown(false)}>
                        <View style={styles.dropdownModalBox}>

                          <FlatList
                            data={potsList.filter((p) => p.id !== pot.id)}
                            keyExtractor={(item) => item.id.toString()}
                            showsVerticalScrollIndicator={false}
                            style={{ maxHeight: verticalScale(300) }}
                            renderItem={({ item }) => (
                              <Pressable
                                style={styles.dropdownModalItem}
                                onPress={() => {
                                  setSelectedFromPot(item);
                                  setShowPotDropdown(false);
                                }}
                              >
                                <Image source={item.img} style={styles.walletIcon} />
                                <View style={{ flexShrink: 1 }}>
                                  <Text style={styles.walletName} numberOfLines={1} ellipsizeMode="tail">
                                    {truncateWords(item.name, 9)}
                                  </Text>
                                  <Text style={styles.walletBalance}>
                                    <Text style={styles.AEDstyle}>AED</Text>{" "}
                                    {truncateAmount(
                                      item?.saved
                                        ? Number(item.saved).toLocaleString()
                                        : "0"
                                    )}
                                  </Text>
                                </View>
                              </Pressable>
                            )}
                          />
                        </View>
                      </Pressable>
                    </Modal>

                  </Pressable>

                  {/* To Pot */}
                  <Pressable style={styles.fromToBox}>
                    <Text style={styles.smallLabel}>To</Text>
                    <View style={styles.walletBox}>
                      <Image source={pot.img} style={styles.walletIcon} />
                      <View style={{ flexShrink: 1 }}>
                        <Text style={styles.walletName} numberOfLines={1} ellipsizeMode="tail">{truncateWords(pot.name, 9)}</Text>
                        <Text style={styles.walletBalance}><Text style={styles.AEDstyle}>AED</Text> {truncateAmount(pot?.saved ? Number(pot.saved).toLocaleString() : "0", 9)}</Text>
                      </View>
                    </View>
                  </Pressable>
                </View>

                {/* Amount + Remark */}
                <Text style={styles.label}>Amount</Text>
                <TextInput
                  placeholder="Enter your amount"
                  style={styles.amountInput}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  editable={!isDepositing}
                  placeholderTextColor="rgba(193, 153, 69, 0.3)"
                />

                <Text style={styles.label}>Remark</Text>
                <TextInput
                  placeholder="Enter your remark"
                  style={styles.amountInput}
                  value={remark}
                  onChangeText={setRemark}
                  editable={!isDepositing}
                  placeholderTextColor="rgba(193, 153, 69, 0.3)"
                />

                <TouchableOpacity
                  style={[styles.transferBtn, { opacity: isDepositing ? 0.6 : 1 }]}
                  onPress={handleDeposit}
                  disabled={isDepositing || !selectedFromPot || !amount || parseFloat(amount) <= 0}
                >
                  <Text style={styles.transferBtnText}>{isDepositing ? "Processing..." : "Add Money"}</Text>
                </TouchableOpacity>
              </View>
              {/* </ScrollView> */}
            </Pressable>
          </Pressable>
        </View>
        {/* </KeyboardAvoidingView> */}
      </Modal>
    </SafeAreaView>
  );
};

export default DepositInternalpot;

// Styles remain the same as your original code

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "95%",
    maxWidth: scale(400),
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(10),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(15),
  },
  modalTitle: {
    fontSize: RFValue(18),
    fontWeight: "600",
    color: "black",
  },
  closeBtn: {
    fontSize: RFValue(22),
    fontWeight: "700",
    color: "red",
  },
  fromToContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(20),
  },
  fromToBox: {
    flex: 1,
    marginHorizontal: scale(5),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: moderateScale(10),
    padding: moderateScale(4),
    height: scale(80),
    width: verticalScale(100),
    zIndex: 1000,
  },
  smallLabel: {
    fontSize: RFValue(12),
    fontWeight: "600",
    color: "#444",
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletIcon: {
    width: scale(35),
    height: scale(35),
    resizeMode: "contain",
    marginRight: scale(8),
  },
  defaultIcon: {
    width: scale(35),
    height: scale(35),
    resizeMode: "contain",
  },
  defaultText: {
    color: "black",
    fontWeight: "500",
    fontSize: RFValue(12),
  },
  walletName: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
    flexShrink: 1,
  },
  walletBalance: {
    fontSize: RFValue(11),
    color: "#C19945",
    marginTop: verticalScale(2),
    flexShrink: 1,
  },
  AEDstyle: {
    fontSize: RFValue(9),
    color: "#666",
  },
  dropdownList: {
    position: "absolute",
    top: verticalScale(60),
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderBottomLeftRadius: moderateScale(10),
    borderBottomRightRadius: moderateScale(10),
    maxHeight: verticalScale(250),
    zIndex: 1000,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: moderateScale(12),
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: moderateScale(10),
    padding: moderateScale(12),
    marginBottom: verticalScale(20),
    fontSize: RFValue(14),
    paddingHorizontal: scale(20),
    color: "#C19945",
    fontFamily: "Poppins-Regular",
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(10),
    alignItems: "center",
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "500",
    fontSize: RFValue(15),
  },
  label: {
    fontWeight: "500",
    color: "#000",
    fontSize: RFValue(13),
  },
  dropdownOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  dropdownModalBox: {
    width: scale(148),
    maxHeight: verticalScale(350),
    backgroundColor: "#fff",
    padding: moderateScale(10),
    borderRadius: moderateScale(10),

    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.4)",
    left: scale(22),
    position: "absolute",
    top: verticalScale(260),
  },

  dropdownTitle: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(10),
  },

  dropdownModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(10),
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

});