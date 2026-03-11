import React, { useContext, useState, useCallback, useEffect, useRef } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  Alert,
  ActivityIndicator,
  Dimensions,
  StatusBar,
} from "react-native";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation, useFocusEffect } from "@react-navigation/native";


import { IMAGES } from "../../src/utils/constants/images";

const card = { uri: IMAGES.addpotimages.card }

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;


const PayMoneyModal = ({
  visible,
  onClose,
  pot,
  cameFromHome,
}) => {
  const { userData } = useContext(AppContext);
  const navigation = useNavigation();
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [loading, setLoading] = useState(false);

  const uuid = userData?.uuid;
  const amountRef = useRef("");
const paymentMethod="CARD"
  // Handle status bar color
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle("dark-content", true);
        StatusBar.setBackgroundColor("#ffffff", true);
      }, 50);
      return () => clearTimeout(timeout);
    }, [])
  );

  // ♻️ Reset modal when opened
  useEffect(() => {
    if (visible) {
      resetModal();
    }
  }, [visible]);

  const resetModal = () => {
    setAmount("");
    setRemark("");
  };

  //   Modified handleTransfer — now navigates to ExternalAuthMPIN
  const handleTransfer = async () => {
    if (!amount) {
      Alert.alert("Error", "Please enter an amount");
      return;
    }

    const transferAmount = Number(amount);
    if (transferAmount <= 0) {
      Alert.alert("Invalid Amount", "Please enter a valid amount greater than 0");
      return;
    }

    const potBalance = Number(pot.saved || 0);
    if (transferAmount > potBalance) {
      Alert.alert(
        "Insufficient Balance",
        `You don't have enough balance in ${pot.name} to transfer AED ${transferAmount.toLocaleString()}.`
      );
      return;
    }

    if (!uuid) {
      Alert.alert("Error", "User not found. Please login again.");
      return;
    }

    try {
      setLoading(true);
      onClose();

      //     Navigate to ExternalAuthMPIN screen
      navigation.navigate("ExternalAuthScreen", {     
      uuid,
      sourceWalletId: pot.id,            // pot wallet id (Source)
      amount,
      remark,                    // Include remark if needed in success context
      walletId: pot.id,
      Name: pot.name,
      Img: pot.img,
      date: formatDate(new Date()),   // 👈 use formatted date
      moneytransfertype: "Payment To",
      paymentMethod: "CARD",
      // target
      leftsideLabel: "Card",
      leftsideImage: card,
      leftsideId:"Card iD",
      // source
      rightsideLabel: pot.name,
      rightsideImage: pot.img,
      rightsideId: pot.id,
      cameFromHome,
      pot,

      });
    } catch (error) {
      console.error("Navigation error:", error);
      Alert.alert("Error", "Unable to proceed to MPIN screen.");
    } finally {
      setLoading(false);
    }
  };

    function padZero(n) {
    return n < 10 ? `0${n}` : `${n}`;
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
    return `${day} ${monthName} ${year} at ${hour12}:${padZero(minute)} ${ampm}`;
  };



  return (
    <SafeAreaView>
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={onClose}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* Wallet Info */}
            <View style={styles.walletInfoBox}>
              <Text style={styles.walletToText}>From</Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: scale(8),
                }}
              >
                <Image
                  source={pot ? pot.img : null}
                  style={styles.walletInfoIcon}
                />

                <View style={{ marginLeft: scale(10) }}>
                  <Text style={styles.walletName}>
                    {pot ? pot.name : "My Wallet"}
                  </Text>

                  <View
                    style={{ flexDirection: "row", alignItems: "center" }}
                  >
                    <Text
                      style={{
                        fontSize: moderateScale(10),
                        color: "gray",
                        fontWeight: "500",
                      }}
                    >
                      AED
                    </Text>
                    <Text style={styles.walletBalance}>
                      {" "}
                      {Number(pot.saved || 0).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Amount Input */}
            <View>
              <Text
                style={{
                  fontSize: moderateScale(14),
                  fontWeight: "500",
                  color: "black",
                }}
              >
                Amount
              </Text>
              <TextInput
                placeholder="Enter amount to transfer"
                placeholderTextColor="#C1994566"
                style={styles.input}
                keyboardType="numeric"
                value={amount}
                onChangeText={(text) => {
                  setAmount(text);
                  amountRef.current = text;
                }}
              />
            </View>

            {/* Remark Input */}
            <View>
              <Text
                style={{
                  fontSize: moderateScale(14),
                  fontWeight: "500",
                  color: "black",
                }}
              >
                Remark
              </Text>
              <TextInput
                placeholder="Enter remark"
                placeholderTextColor="#C1994566"
                style={styles.input}
                value={remark}
                onChangeText={setRemark}
              />
            </View>

            {/* Transfer Button */}
            <TouchableOpacity
              style={[styles.transferBtn, loading && { opacity: 0.6 }]}
              onPress={handleTransfer}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.transferText}>Transfer</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default PayMoneyModal;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    backgroundColor: "#fff",
    width: "95%",
    maxWidth: scale(400),
    borderRadius: moderateScale(12),
    padding: scale(18),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
  },
  modalTitle: { fontSize: moderateScale(18), fontWeight: "500", color: "#000" },
  closeBtn: { fontSize: moderateScale(20), fontWeight: "600", color: "red" },
  walletInfoBox: {
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(10),
    padding: scale(12),
    marginBottom: verticalScale(10),
    backgroundColor: "#fff",
  },
  walletToText: {
    fontSize: moderateScale(12),
    color: "#000",
    fontWeight: "600",
  },
  walletInfoIcon: {
    width: scale(42),
    height: scale(42),
    resizeMode: "contain",
  },
  walletName: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#000",
  },
  walletBalance: {
    fontSize: moderateScale(14),
    color: "#C19945",
    fontWeight: "500",
  },
  input: {
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: moderateScale(10),
    marginBottom: verticalScale(15),
    fontSize: moderateScale(12),
    color: "#C19945",
    minHeight: verticalScale(45),
    paddingHorizontal: verticalScale(24),
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  transferText: {
    fontWeight: "500",
    color: "#fff",
    fontSize: moderateScale(15),
    textAlign: "center",
  },
});
