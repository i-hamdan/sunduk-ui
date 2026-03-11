import React, { useCallback, useContext, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  TextInput,
  Image,
  Keyboard,
  StyleSheet,
  Alert,
  StatusBar,
  ScrollView
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { verticalScale, scale, moderateScale } from "react-native-size-matters";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { RFValue } from "react-native-responsive-fontsize";


import { IMAGES } from "../../src/utils/constants/images";

const potimg = { uri: IMAGES.addpotimages.potimg }

const Internalpot = ({ visible, onClose, pot, potsList }) => {
  const { BACKEND_URL,setcheckgoalamountexceed } = useContext(AppContext);
  const [selectedToPot, setSelectedToPot] = useState(null);

  // separate dropdown modal state
  const [showPotDropdown, setShowPotDropdown] = useState(false);

  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);

  const navigation = useNavigation();

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('light-content', true);
        StatusBar.setBackgroundColor('#000000', true);
      }, 50);

      return () => clearTimeout(timeout);
    }, [])
  );

  const availablePots = (potsList || []).filter(p => p.id !== pot?.id);
  const hasInternalPots = availablePots.length > 0;

  const handleTransfer = async () => {
    if (!selectedToPot) {
      Alert.alert("Error", "Please select a pot to transfer to");
      return;
    }
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }
    const transferAmount = parseFloat(amount);

    if (selectedToPot && selectedToPot.goal) {
      const targetSaved = selectedToPot.saved || selectedToPot.balance || 0;
      const targetRemainingAmount = Math.max(0, selectedToPot.goal - targetSaved);
      if (transferAmount > targetRemainingAmount) {
const exceedingAmount=(transferAmount + selectedToPot.saved) - selectedToPot.goal
setcheckgoalamountexceed({
  Title1:"You’ve reached your pot target!",
 Title2:"Goal amount is exceeded its limit."})
      }
    }
    
function padZero(n) {
    return n < 10 ?` 0${n}` : `${n}`;
  }

  const formatDate = (dateInput) => {
    const d = new Date(dateInput);
    if (!(d instanceof Date) || isNaN(d.getTime())) return "";
    const day = d.getDate();
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthName = monthNames[d.getMonth()];
    const year = d.getFullYear();
    const hour = d.getHours();
    const minute = d.getMinutes();
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const ampm = hour >= 12 ? "PM" : "AM";
    return `${day} ${monthName} ${year} at ${hour12}:${padZero(minute)} ${ampm}`;
  };
    const availableBalance = (pot?.saved) || 0;
    if (transferAmount > availableBalance) {
      Alert.alert("Error", "Insufficient balance in the source pot.");
      return;
    }

    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      const transferRemark = remark || `Transfer from ${pot.name} to ${selectedToPot.name}`;

      // Close modal then navigate to AuthMPIN
      onClose();
      navigation.navigate("AuthMPIN", {

        sourceWalletId: pot.id, // Source Pot ID
        targetWalletId: selectedToPot.id, // Target Pot ID
        uuid: uuid,
        remark: transferRemark,
        amount: transferAmount,
        walletId: pot.id,
        Name: pot.name,
        Img: pot.img,
        date: formatDate(new Date()),
        moneytransfertype: "Payment To",
        paymentMethod: "Internal",
        // target
        leftsideLabel: selectedToPot.name,
        leftsideImage: selectedToPot.img,
        leftsideId: selectedToPot.id,
        // source
        rightsideLabel: pot.name,
        rightsideImage: pot.img,
        rightsideId: pot.id,

      });
    } catch (error) {
      console.error("Preparation error:", error);
      Alert.alert("Error", "An error occurred preparing the transfer.");
    }
  };

  const resetModal = () => {
    setAmount("");
    setRemark("");
    setSelectedToPot(null);
    setShowPotDropdown(false);
    setIsTransferring(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <SafeAreaView>
      {/* Main Modal */}
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={handleClose}
      >
        {/* Overlay — clicking closes whole modal */}
        <Pressable style={styles.modalOverlay} onPress={handleClose}>
          {/* IMPORTANT: don't use Pressable here to wrap content that needs touches.
              Use a View so touches inside (buttons/inputs) are not swallowed by overlay */}
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money</Text>
              <TouchableOpacity onPress={handleClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={pot?.img || potimg} style={styles.walletIcon} />
                  <View>
                    <Text style={styles.walletName} numberOfLines={1}>{pot.name}</Text>
                    <Text style={styles.fromwalletBalance}>
                      <Text style={styles.fromAEDstyle}>AED</Text> {pot?.saved ? pot.saved.toLocaleString() : "0"}
                    </Text>
                  </View>
                </View>
              </View>

              {/* To — open separate dropdown modal */}
              <TouchableOpacity
                style={styles.fromToBox}
                activeOpacity={0.8}
                onPress={() => setShowPotDropdown(true)}
              >
                <Text style={styles.smallLabel}>To</Text>

                <View style={styles.walletBox}>
                  {selectedToPot ? (
                    <>
                      <Image source={selectedToPot.img || potimg} style={styles.walletIcon} />
                      <View>
                        <Text style={styles.walletName} numberOfLines={1}>{selectedToPot.name}</Text>
                        <Text style={styles.AEDstyle}>
                          <Text style={styles.ToAEDstyle}>AED</Text> {Number(selectedToPot.saved || selectedToPot.balance || 0).toLocaleString()}
                        </Text>
                      </View>
                    </>
                  ) : (
                    <View style={styles.selectBox}>
                      <Image source={potimg} style={{ width: scale(25), height: scale(35), resizeMode: "contain", marginRight: 8 }} />
                      <Text style={styles.selectText}>Select the pot</Text>
                      <HugeiconsIcon icon={ArrowDown01Icon} size={16} color="black" />
                    </View>
                  )}
                </View>
              </TouchableOpacity>
            </View>

            {/* Amount + Remark */}
            <View onStartShouldSetResponder={() => false}>
              <Text style={styles.label}>Amount</Text>
              <TextInput
                disableFullscreenUI={true}
                placeholder="Enter amount to transfer"
                style={styles.amountInput}
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
                editable={!isTransferring}
                placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
              />

              <Text style={styles.label}>Remark</Text>
              <TextInput
                disableFullscreenUI={true}
                placeholder="Enter transfer remark"
                style={styles.amountInput}
                value={remark}
                onChangeText={setRemark}
                editable={!isTransferring}
                placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
              />

              <TouchableOpacity
                style={[styles.transferBtn, { opacity: isTransferring ? 0.6 : 1 }]}
                onPress={handleTransfer}
                disabled={isTransferring || !selectedToPot || !amount || parseFloat(amount) <= 0}
              >
                <Text style={styles.transferText}>
                  {isTransferring ? "Processing..." : "Transfer"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Pressable>

        {/* SEPARATE DROPDOWN MODAL — fixes scrolling */}
        <Modal
          transparent
          visible={showPotDropdown}
          animationType="fade"
          onRequestClose={() => setShowPotDropdown(false)}
        >
          <Pressable style={styles.dropdownOverlay} onPress={() => setShowPotDropdown(false)}>
            <View style={styles.dropdownContainer}>
              {/* <Text style={styles.dropdownTitle}>Select Pot</Text> */}

              {hasInternalPots ? (
                <ScrollView
                  style={{ maxHeight: 400 }}
                   keyboardShouldPersistTaps="handled"
                  nestedScrollEnabled={true}
                  contentContainerStyle={{ paddingBottom: scale(8) }}
                  showsVerticalScrollIndicator={true}
                >
                  {availablePots.map((item, idx) => (
                    <TouchableOpacity
                      key={item.id?.toString() ?? idx.toString()}
                      style={styles.dropdownItem}
                      activeOpacity={0.8}
                      onPress={() => {
                        setSelectedToPot(item);
                        setShowPotDropdown(false);
                        Keyboard.dismiss();
                      }}
                    >
                      <Image
                        source={typeof item.img === "string" ? { uri: item.img } : (item.img || potimg)}
                        style={styles.walletIcon}
                        resizeMode="contain"
                      />
                      <View>
                        <Text style={styles.walletName} numberOfLines={1}>{item.name}</Text>
                        <Text style={styles.walletBalance}>
                          AED <Text style={styles.AEDstyle}>{Number(item.saved || item.balance || 0).toLocaleString()}</Text>
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              ) : (
                <View style={{ padding: 20, alignItems: "center" }}>
                  <Text style={{ color: "#999", fontWeight: "500" }}>You don’t have other pots</Text>
                </View>
              )}
            </View>
          </Pressable>
        </Modal>
      </Modal>
    </SafeAreaView>
  );
};

export default Internalpot;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContent: {
    width: "95%",
    maxHeight: verticalScale(600),
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(12),
  },

  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(12),
  },

  modalTitle: {
    fontSize: RFValue(16),
    fontWeight: "600",
    color: "black",
  },

  closeBtn: {
    fontSize: RFValue(22),
    fontWeight: "700",
    color: "red",
  },

  fromToBox: {
    flex: 1,
    marginHorizontal: moderateScale(5),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.3)",
    borderRadius: moderateScale(10),
    padding: moderateScale(5),
    height: verticalScale(60),
    justifyContent: "center",
    paddingVertical:moderateScale(20)
  },

  smallLabel: {
    fontSize: RFValue(12),
    fontWeight: "600",
    color: "#444",
    marginBottom: verticalScale(4),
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

  walletName: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
    width: scale(90),
  },

  walletBalance: {
    fontSize: RFValue(11),
    color: "rgba(0,0,0,0.46)",
  },
fromwalletBalance: {
    fontSize: RFValue(11),
    color: "#C19945",
  },
  AEDstyle: {
    fontSize: RFValue(12),
    color: "#C19945",
  },
  fromAEDstyle: {
    fontSize: RFValue(11),
    color:"rgba(0,0,0,0.46)",
  },
 ToAEDstyle: {
    fontSize: RFValue(11),
    color:"rgba(0,0,0,0.46)",
  },

  selectBox: {
    flexDirection: "row",
    alignItems: "center",
  },

  selectText: {
    color: "black",
    fontWeight: "500",
    fontSize: RFValue(12),
  },

  /* Dropdown Modal */
  dropdownOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  dropdownContainer: {
    width: scale(145),
    maxHeight: verticalScale(350),
    backgroundColor: "#fff",
    padding: moderateScale(10),
    borderRadius: moderateScale(10),

    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.4)",

    position: "absolute",
    left: scale(180),
    top: verticalScale(260),
  },

  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(8),
    borderBottomWidth: 1,
    borderColor: "#eee",
  },

  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    borderRadius: moderateScale(10),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(14),
    marginBottom: verticalScale(16),
    fontSize: RFValue(12),
    color: "#C19945",
  },

  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },

  transferText: {
    fontWeight: "500",
    color: "#fff",
    fontSize: RFValue(13),
    textAlign: "center",
  },

  label: {
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(6),
    fontSize: RFValue(12),
  },
});

