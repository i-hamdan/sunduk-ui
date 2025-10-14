import React, { useContext, useState, useEffect, useCallback } from "react";
import { 
  View, Text, Modal, TouchableOpacity, Image, 
  TextInput, StyleSheet, Alert ,StatusBar
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import wallet from "../../assets/addpotimages/Wallet.png";
import { AppContext } from "../ContextApi.jsx";
import { SafeAreaView } from "react-native-safe-area-context";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { useFocusEffect } from "@react-navigation/native";

const DepositInternalwallet = ({ visible, onClose, pot }) => {
  const { showSuccess, showFailed, BACKEND_URL } = useContext(AppContext); 
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);
  const [mainWalletBalance, setMainWalletBalance] = useState(0);

  // for status bar
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);
  
      return () => clearTimeout(timeout);
    }, [])
  );

  const remainingAmount = pot ? Math.max(0, pot.goal - (pot.saved || 0)) : Infinity;

  const handleDeposit = async () => {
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
      {pot && (
      <Text style={{ fontSize: 12, color: 'gray', marginBottom: 5 }}>
        Remaining amount to goal: {remainingAmount.toLocaleString()}
      </Text>
    )}

    const depositAmount = parseFloat(amount);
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

      // Deposit API call
      const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        credentials: "include",
        body: JSON.stringify({
          requestType: "TRANSFER_MONEY",
          uuid: uuid,
          sourceWalletId: pot.mainWalletId,
          targetWalletId: pot.id,
          amount: depositAmount,
          remark: remark || `Deposit to ${pot.name} from Main Wallet`,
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
          leftsideLabel: "My Wallet", 
          leftsideImage: wallet,
          leftsideId: pot.mainWalletId,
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
          message: data.message || "Transfer failed",
          transactionGroupId: data.transactionGroupId,
          moneytransfertype: "Received From",
          paymentMethod: "Internal",
          leftsideLabel: "My Wallet", 
          leftsideImage: wallet,
          leftsideId: pot.mainWalletId,
          rightsideLabel: pot.name,  
          rightsideImage: pot.img,
          rightsideId: pot.id,
        });
        resetModal();
      }
    } catch (error) {
      console.error("Deposit error:", error);
    } finally {
      setIsDepositing(false);
    }
  };

  function padZero(n) {
    return n < 10 ? `0${n}` : `${n}`;
  }

  const formatDate = (dateInput) => {
    const d = typeof dateInput === "string" || typeof dateInput === "number"
      ? new Date(dateInput)
      : dateInput;

    if (!(d instanceof Date) || isNaN(d.getTime())) return "";

    const day = d.getDate();
    const monthIndex = d.getMonth();
    const year = d.getFullYear();
    const hour = d.getHours();
    const minute = d.getMinutes();

    const monthNames = [
      "January","February","March","April","May","June",
      "July","August","September","October","November","December"
    ];

    const hour12 = hour % 12 === 0 ? 12 : hour % 12;
    const ampm = hour >= 12 ? "PM" : "AM";

    return `${day} ${monthNames[monthIndex]} ${year} at ${hour12}:${padZero(minute)} ${ampm}`;
  };

  const resetModal = () => {
    setAmount("");
    setRemark("");
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  useEffect(() => {
    const fetchWalletBalance = async () => {
      try {
        const storedUser = await AsyncStorage.getItem("userData");
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const uuid = userData?.uuid;
        if (!uuid) return;

        const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
        });
        const data = await res.json();
        if (res.ok && data && data.balance) {
          setMainWalletBalance(data.balance);
        } else {
          setMainWalletBalance(0);
        }
      } catch (error) {
        console.error("Failed to fetch wallet balance", error);
        setMainWalletBalance(0);
      }
    };

    if (visible) fetchWalletBalance();
  }, [visible, BACKEND_URL]);

  useEffect(() => {
  if (!visible) {
    resetModal();
  }
}, [visible]);


  return (
    <SafeAreaView>
      <Modal transparent visible={visible} animationType="slide" onRequestClose={onClose}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Money</Text>
              <TouchableOpacity onPress={onClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={styles.fromToRow}>
              {/* From Wallet */}
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={wallet} style={styles.walletIcon} />
                  <View>
                    <Text 
                      style={styles.walletName} 
                      numberOfLines={1} 
                      ellipsizeMode="tail"
                    >
                      My Wallet
                    </Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED </Text>
                      {String(Number(mainWalletBalance || 0).toLocaleString()).slice(0,9)}
                      {String(Number(mainWalletBalance || 0).toLocaleString()).length > 9 ? "..." : ""}
                    </Text>
                  </View>
                </View>
              </View>

              {/* To Pot */}
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>To</Text>
                <View style={styles.walletBox}>
                  <Image source={pot.img} style={styles.walletIcon} />
                  <View>
                    <Text 
                      style={styles.walletName} 
                      numberOfLines={1} 
                      ellipsizeMode="tail"
                    >
                      {pot.name.length > 9 ? pot.name.slice(0,9) + "..." : pot.name}
                    </Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED </Text>
                      {String(Number(pot.saved || 0).toLocaleString()).slice(0,9)}
                      {String(Number(pot.saved || 0).toLocaleString()).length > 9 ? "..." : ""}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Amount Input */}
            <Text style={styles.label}>Amount</Text>
            <TextInput
              disableFullscreenUI
              placeholder="Enter your amount"
              style={styles.amountInput}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              editable={!isDepositing}
              placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
            />

            {/* Remark Input */}
            <Text style={styles.label}>Remark</Text>
            <TextInput
              disableFullscreenUI
              placeholder="Enter your remark"
              style={styles.amountInput}
              value={remark}
              onChangeText={setRemark}
              editable={!isDepositing}
              placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
            />

            {/* Deposit Button */}
            <TouchableOpacity
              style={[styles.transferBtn, { opacity: isDepositing ? 0.6 : 1 }]}
              onPress={handleDeposit}
              disabled={isDepositing}
            >
              <Text style={styles.transferBtnText}>
                {isDepositing ? "Adding..." : "Add Money"}
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default DepositInternalwallet;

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
    maxHeight: "100%",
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
    fontSize: scale(18),
    fontWeight: "600",
    color: "black",
  },
  closeBtn: {
    fontSize: scale(24),
    fontWeight: "700",
    color: "red",
  },
  fromToRow: {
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
    padding: moderateScale(10),
  },
  smallLabel: {
    fontSize: scale(13),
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
  walletName: {
    fontSize: scale(14),
    fontWeight: "600",
    color: "#000",
    maxWidth: scale(100),
  },
  walletBalance: {
    fontSize: scale(12),
    color: "#C19945",
    marginTop: verticalScale(2),
  },
  AEDstyle: {
    fontSize: scale(9),
    color: "#666",
  },
  label: {
    fontWeight: "500",
    color: "black",
    fontSize: scale(13),
    marginBottom: verticalScale(3),
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: moderateScale(10),
    padding: moderateScale(12),
    marginBottom: verticalScale(15),
    fontSize: scale(14),
    paddingHorizontal: moderateScale(20),
    color: "#C19945",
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
    fontSize: scale(16),
  },
});
