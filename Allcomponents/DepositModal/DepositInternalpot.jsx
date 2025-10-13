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
import potimg from "../../assets/addpotimages/potimg.png";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";

// ✅ Responsive scaling
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { useFocusEffect } from "@react-navigation/native";

const DepositInternalpot = ({ visible, onClose, pot, potsList }) => {
  const { showSuccess, showFailed, BACKEND_URL } = useContext(AppContext);
  const [selectedFromPot, setSelectedFromPot] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);


  // for status bar
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);

      return () => clearTimeout(timeout);
    }, [])
  );


  // ✅ Truncate function for limiting pot names to 9 words
  const truncateWords = (text, limit = 9) => {
    if (text == null) return "";
    const str = String(text).trim().replace(/\s+/g, " "); // Normalize spaces
    if (str.length === 0) return "";
    const words = str.split(" ");
    return words.length > limit ? `${words.slice(0, limit).join(" ")}...` : str;
  };

  // ✅ Truncate amount by character count
  const truncateAmount = (amount, limit = 9) => {
    if (amount == null) return "";
    const str = String(amount).trim();
    return str.length > limit ? `${str.slice(0, limit)}...` : str;
  };

  // Calculate remaining amount to goal
  const remainingAmount = pot.goal ? Math.max(0, pot.goal - (pot.saved || 0)) : null;

  const handleDeposit = async () => {
    if (!selectedFromPot) {
      Alert.alert("Error", "Please select a pot to deposit from");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    if (!amount) return Alert.alert("Error", "Enter amount");
    // if (!walletId) return Alert.alert("Error", "No target wallet");
    if (amount <= 0) return Alert.alert("Error", "Amount must be greater than 0");

    if (pot && amount > remainingAmount) {
      return Alert.alert(
        "Goal limit exceeded",
        `You can only add up to ${remainingAmount.toLocaleString()} to this pot.`
      );
    }
    {
      pot && (
        <Text style={{ fontSize: 12, color: 'gray', marginBottom: 5 }}>
          Remaining amount to goal: {remainingAmount.toLocaleString()}
        </Text>
      )
    }

    const depositAmount = parseFloat(amount);
    const availableBalance = parseFloat(selectedFromPot.saved) || 0;

    if (depositAmount > availableBalance) {
      showFailed({
        amount: depositAmount,
        walletId: pot.id,
        name: pot.name,
        img: pot.img,
        date: formatDate(new Date()),
        message: "Transfer failed",
        transactionGroupId: "",
        moneytransfertype: "Received From",
        paymentMethod: "Internal",
        leftsideLabel: selectedFromPot.name,
        leftsideImage: selectedFromPot.img,
        leftsideId: selectedFromPot.id,
        rightsideLabel: pot.name,
        rightsideImage: pot.img,
        rightsideId: pot.id,
      });
      resetModal();
      return;
    }

    setIsDepositing(true);

    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        setIsDepositing(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        credentials: "include",
        body: JSON.stringify({
          requestType: "TRANSFER_MONEY",
          uuid,
          sourceWalletId: selectedFromPot.id,
          targetWalletId: pot.id,
          amount: depositAmount,
          remark:
            remark || `Deposit from ${selectedFromPot.name} to ${pot.name}`,
        }),
      });

      const data = await response.json();
      console.log("Deposit response:", data);

      if (response.ok && (data.success || data.status === "SUCCESS")) {
        showSuccess({
          amount: depositAmount,
          walletId: pot.id,
          name: pot.name,
          img: pot.img,
          date: formatDate(new Date()),
          transactionGroupId: data.transactionGroupId,
          moneytransfertype: "Received From",
          paymentMethod: "Internal",
          leftsideLabel: selectedFromPot.name,
          leftsideImage: selectedFromPot.img,
          leftsideId: selectedFromPot.id,
          rightsideLabel: pot.name,
          rightsideImage: pot.img,
          rightsideId: pot.id,
        });
        handleClose();
      } else {
        showFailed({
          amount: depositAmount,
          walletId: pot.id,
          name: pot.name,
          img: pot.img,
          date: formatDate(new Date()),
          message: "Transfer failed",
          transactionGroupId: data.transactionGroupId,
          moneytransfertype: "Received From",
          paymentMethod: "Internal",
          leftsideLabel: selectedFromPot.name,
          leftsideImage: selectedFromPot.img,
          leftsideId: selectedFromPot.id,
          rightsideLabel: pot.name,
          rightsideImage: pot.img,
          rightsideId: pot.id,
        });
        resetModal();
      }
    } catch (error) {
      console.error("Deposit error:", error);
      Alert.alert(
        "Error",
        "Network error. Please check your connection and try again."
      );
    } finally {
      setIsDepositing(false);
    }
  };

  // ✅ Helper to format date
  const padZero = (n) => (n < 10 ? `0${n}` : `${n}`);
  const formatDate = (dateInput) => {
    const d =
      typeof dateInput === "string" || typeof dateInput === "number"
        ? new Date(dateInput)
        : dateInput;

    if (!(d instanceof Date) || isNaN(d.getTime())) return "";

    const day = d.getDate();
    const monthIndex = d.getMonth();
    const year = d.getFullYear();
    const hour = d.getHours();
    const minute = d.getMinutes();

    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ];

    const monthName = monthNames[monthIndex];
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const ampm = hour >= 12 ? "PM" : "AM";

    return `${day} ${monthName} ${year} at ${hour12}:${padZero(minute)} ${ampm}`;
  };

  const resetModal = () => {
    setAmount("");
    setRemark("");
    setSelectedFromPot(null);
    setShowPotDropdown(false);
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
        onRequestClose={() => onClose()}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowPotDropdown(false)}
          >
            <Pressable style={styles.modalContent} onPress={() => null}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Add Money</Text>
                  <TouchableOpacity onPress={onClose}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* From → To Section */}
                <View style={styles.fromToContainer}>

                  {/* From Pot (Dropdown) */}
                  <Pressable
                    style={styles.fromToBox}
                    onPress={() => setShowPotDropdown(!showPotDropdown)}
                  >
                    <Text style={styles.smallLabel}>From</Text>
                    <Pressable
                      style={styles.walletBox}
                      onPress={() => setShowPotDropdown(!showPotDropdown)}
                    >
                      {selectedFromPot ? (
                        <>
                          <Image
                            source={selectedFromPot.img}
                            style={styles.walletIcon}
                          />
                          <View style={{ flexShrink: 1 }}>
                            {/* Apply truncation here */}
                            <Text
                              style={styles.walletName}
                              numberOfLines={1}
                              ellipsizeMode="tail"
                            >
                              {truncateWords(selectedFromPot.name, 9)}
                            </Text>
                            <Text style={styles.walletBalance}>
                              <Text style={styles.AEDstyle}>AED</Text>{" "}
                              {truncateAmount(selectedFromPot.saved, 9)}
                            </Text>

                          </View>
                        </>
                      ) : (
                        <View style={{ flexDirection: "row", alignItems: "center", flexShrink: 1 }}>
                          <Image source={potimg} style={styles.defaultIcon} />
                          <Text
                            style={styles.defaultText}
                            numberOfLines={1}
                            ellipsizeMode="tail"
                          >
                            {truncateWords("Select the pot", 9)}
                          </Text>
                          <HugeiconsIcon
                            icon={ArrowDown01Icon}
                            size={moderateScale(18)}
                            color="black"
                            style={{ marginLeft: scale(4) }}
                          />
                        </View>
                      )}
                    </Pressable>

                    {/* Dropdown */}
                    {showPotDropdown && (
                      <View style={styles.dropdownList}>
                        <FlatList
                          data={potsList.filter((p) => p.id !== pot.id)}
                          keyExtractor={(item) => item.id.toString()}
                          nestedScrollEnabled
                          showsVerticalScrollIndicator={false}
                          style={{ maxHeight: verticalScale(250) }}
                          renderItem={({ item }) => (
                            <Pressable
                              style={styles.dropdownItem}
                              onPress={() => {
                                setSelectedFromPot(item);
                                setShowPotDropdown(false);
                                Keyboard.dismiss();
                              }}
                            >
                              <Image source={item.img} style={styles.walletIcon} />
                              <View style={{ flexShrink: 1 }}>
                                <Text
                                  style={styles.walletName}
                                  numberOfLines={1}
                                  ellipsizeMode="tail"
                                >
                                  {truncateWords(item.name, 9)}
                                </Text>
                                <Text style={styles.walletBalance}>
                                  <Text style={styles.AEDstyle}>AED</Text>{" "}
                                  {truncateAmount(item.saved, 9)}
                                </Text>

                              </View>
                            </Pressable>
                          )}
                        />
                      </View>
                    )}
                  </Pressable>

                  {/* To Pot */}
                  <Pressable style={styles.fromToBox}>
                    <Text style={styles.smallLabel}>To</Text>
                    <View style={styles.walletBox}>
                      <Image source={pot.img} style={styles.walletIcon} />
                      <View style={{ flexShrink: 1 }}>
                        {/*  Apply truncation to To pot name too */}
                        <Text
                          style={styles.walletName}
                          numberOfLines={1}
                          ellipsizeMode="tail"
                        >
                          {truncateWords(pot.name, 9)}
                        </Text>
                        <Text style={styles.walletBalance}>
                          <Text style={styles.AEDstyle}>AED</Text>{" "}
                          {truncateAmount(pot?.saved ? Number(pot.saved).toLocaleString() : "0", 9)}
                        </Text>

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

                {/* Transfer Button */}
                <TouchableOpacity
                  style={[styles.transferBtn, { opacity: isDepositing ? 0.6 : 1 }]}
                  onPress={handleDeposit}
                  disabled={isDepositing}
                >
                  <Text style={styles.transferBtnText}>
                    {isDepositing ? "Adding..." : "Add Money"}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default DepositInternalpot;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    // paddingHorizontal: scale(10),
  },
  modalContent: {
    width: "95%",
    maxHeight: "90%",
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
    // backgroundColor:"red"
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
    fontWeight: "700",
    fontSize: RFValue(12),
  },
  walletName: {
    fontSize: RFValue(14),
    fontWeight: "600",
    color: "#000",
    flexShrink: 1, // prevents overflow
  },
  walletBalance: {
    fontSize: RFValue(11),
    color: "#C19945",
    marginTop: verticalScale(2),
    flexShrink: 1, // ensures amount stays within container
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
});
