import React, { useCallback, useContext, useState } from "react";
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
  StatusBar
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import potimg from "../../assets/addpotimages/potimg.png";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { verticalScale, scale, moderateScale } from "react-native-size-matters";
import { useFocusEffect, useNavigation } from "@react-navigation/native"; // ✅ ADDED useNavigation

const Internalpot = ({ visible, onClose, pot, potsList }) => {
  const { showSuccess, showFailed, BACKEND_URL } = useContext(AppContext);
  const [selectedToPot, setSelectedToPot] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);

  const navigation = useNavigation(); // ✅ INITIALIZED useNavigation

  // for status bar
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('light-content', true);
        StatusBar.setBackgroundColor('#000000', true);
      }, 50);

      return () => clearTimeout(timeout);
    }, [])
  );
  // Filter out the current pot from the list so user can't transfer to itself
  const availablePots = potsList.filter(p => p.id !== pot.id);
  const hasInternalPots = availablePots.length > 0;

  const handleTransfer = async () => {
    // Validation
    if (!selectedToPot) {
      Alert.alert("Error", "Please select a pot to transfer to");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const transferAmount = parseFloat(amount);

    // Check if transfer exceeds the target pot's goal
    if (selectedToPot && selectedToPot.goal) {
      const targetSaved = parseFloat(selectedToPot.saved || selectedToPot.balance || 0);
      const targetRemainingAmount = Math.max(0, selectedToPot.goal - targetSaved);

      if (transferAmount > targetRemainingAmount) {
        return Alert.alert(
          "Goal limit exceeded",
          `You can only add up to AED ${targetRemainingAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })} to this pot.`
        );
      }
    }

    // Check if source pot has sufficient balance
    const availableBalance = parseFloat(pot.saved) || 0;

    if (transferAmount > availableBalance) {
      Alert.alert("Error", "Insufficient balance in the source pot.");
      return;
    }

    // ❌ Removed setIsTransferring(true) here, it will be handled on the AuthMPIN screen

    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        return;
      }

      const transferRemark = remark || `Transfer from ${pot.name} to ${selectedToPot.name}`;

      // ✅ Navigate to AuthMPIN screen for authorization
      onClose(); // Close the modal before navigating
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


      // ❌ REMOVED: The rest of the original API call and success/failure logic is removed
      // as it will be handled by AuthMPIN after MPIN validation.

    } catch (error) {
      console.error("Preparation error:", error);
      Alert.alert("Error", "An error occurred preparing the transfer.");
    }
  };

  // new formatDate helper (better)

  function padZero(n) {
    return n < 10 ? `0${n}` : `${n}`;
  }

  const formatDate = (dateInput) => {
    const d = typeof dateInput === "string" || typeof dateInput === "number"
      ? new Date(dateInput)
      : dateInput;

    if (!(d instanceof Date) || isNaN(d.getTime())) {
      return "";
    }

    const day = d.getDate();
    const monthIndex = d.getMonth(); // 0-11
    const year = d.getFullYear();

    const hour = d.getHours();
    const minute = d.getMinutes();

    // Month names array
    const monthNames = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    const monthName = monthNames[monthIndex];

    // Convert to 12‐hour with AM/PM
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const ampm = hour >= 12 ? "PM" : "AM";
    const minuteP = padZero(minute);

    return `${day} ${monthName} ${year} at ${hour12}:${minuteP} ${ampm}`;
  };



  const resetModal = () => {
    setAmount("");
    setRemark("");
    setSelectedToPot(null);
    setShowPotDropdown(false);
    setIsTransferring(false); // Reset transferring state
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <SafeAreaView>
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={handleClose}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowPotDropdown(false)}>
          <Pressable style={styles.modalContent} onPress={() => setShowPotDropdown(false)}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money</Text>
              <TouchableOpacity onPress={handleClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>

              <Pressable style={styles.fromToBox} onPress={() => setShowPotDropdown(false)}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={pot.img} style={styles.walletIcon} />
                  <View>
                    <Text style={styles.walletName} ellipsizeMode="tail">{pot.name}</Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED</Text> {pot?.saved ? Number(pot.saved).toLocaleString() : "0"}
                    </Text>
                  </View>
                </View>
              </Pressable>

              {/* 🔹 To Section with Dropdown */}
              <Pressable style={styles.fromToBox} onPress={() => setShowPotDropdown(!showPotDropdown)}>
                <Text style={styles.smallLabel}>To</Text>
                {/* Clickable Box */}
                <Pressable style={styles.walletBox} onPress={() => setShowPotDropdown(!showPotDropdown)}>

                  {selectedToPot ? (
                    <>
                      <Image source={selectedToPot.img} style={styles.walletIcon} />
                      <View>
                        <Text style={styles.walletName}>{selectedToPot.name}</Text>
                        <Text style={styles.walletBalance}>
                          <Text style={styles.AEDstyle}>AED</Text> {Number(selectedToPot.saved || selectedToPot.balance || 0).toLocaleString()}
                        </Text>
                      </View>
                    </>
                  ) : (
                    <View style={styles.selectBox}>
                      <Image source={potimg} style={{ width: 35, height: 35, resizeMode: "contain" }} />
                      <Text style={styles.selectText}>Select the pot</Text>
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        size={16}
                        color="black"
                      />
                    </View>
                  )}
                </Pressable>

                {/*  Inline Dropdown placed INSIDE To box */}
                {showPotDropdown && (
                  <View style={styles.dropdownList}>
                    {hasInternalPots ? (
                      <FlatList
                        data={availablePots}
                        keyExtractor={(item) => item.id.toString()}
                        nestedScrollEnabled={true}
                        showsVerticalScrollIndicator={false}
                        style={{ maxHeight: 380 }}
                        renderItem={({ item }) => (
                          <Pressable
                            style={styles.dropdownItem}
                            onPress={() => {
                              setSelectedToPot(item);
                              setShowPotDropdown(false);
                              Keyboard.dismiss();
                            }}
                          >
                            <Image source={item.img} style={styles.walletIcon} />
                            <View>
                              <Text style={styles.walletName} ellipsizeMode="tail">{item.name}</Text>
                              <Text style={styles.walletBalance} ellipsizeMode="tail">
                                <Text style={styles.AEDstyle}>AED</Text> {Number(item.saved || item.balance || 0).toLocaleString()}
                              </Text>
                            </View>
                          </Pressable>
                        )}
                      />
                    ) : (
                      <View style={{ padding: 20, alignItems: "center" }}>
                        <Text style={{ color: "#999", fontWeight: "500" }}>You don’t have other pots</Text>
                      </View>
                    )}
                  </View>
                )}

              </Pressable>
            </View>

            {/* Amount Input */}
            <Pressable style={{ zIndex: -999 }} onPress={Keyboard.dismiss}>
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

              {/* Transfer Button */}
              <TouchableOpacity
                style={[styles.transferBtn, { opacity: isTransferring ? 0.6 : 1 }]}
                onPress={handleTransfer}
                disabled={isTransferring || !selectedToPot || !amount || parseFloat(amount) <= 0}
              >
                <Text style={styles.transferText}>
                  {isTransferring ? "Processing..." : "Transfer"}
                </Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  )
}

export default Internalpot

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "95%",
    maxHeight: '90%',
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 10
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "black",
  },
  closeBtn: {
    fontSize: 24,
    fontWeight: "700",
    color: "red",
  },
  fromToBox: {
    flex: 1,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: 10,
    padding: 4,
    height: 80,
  },
  smallLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#444",
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletIcon: {
    width: 35,
    height: 35,
    resizeMode: "contain",
    marginRight: 8,
  },
  walletName: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  walletBalance: {
    fontSize: 12,
    color: "#C19945",
  },
  AEDstyle: {
    fontSize: 9,
    color: "#666",
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectText: {
    color: "black",
    fontWeight: "500",
  },
  dropdownList: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    maxHeight: 360,
    zIndex: 1000,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    borderRadius: 10,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 14,
    paddingHorizontal: 20,
    color: "#C19945",
    fontFamily: 'Poppins-Regular'
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  transferText: { fontWeight: "500", color: "#fff", fontSize: moderateScale(15), textAlign: "center" },
  label: {
    fontWeight: "500",
    color: "#000",
  },
});