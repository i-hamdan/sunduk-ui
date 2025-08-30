import React, { useState } from "react";
import { 
  View, Text, Modal, TouchableOpacity, Image, 
  TextInput, StyleSheet, ScrollView, Alert 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import wallet from "../../assets/addpotimages/Wallet.png";
import DepositInternalWalletSuccess from "./DepositInternalWalletSuccess.jsx";
import DepositInternalWalletFailed from "./DepositInternalWalletFailed.jsx";

const DepositInternalwallet = ({ visible, onClose, pot, onSuccess, onReject }) => {
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFailed, setShowFailed] = useState(false);

  const handleDeposit = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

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

      const backendUrl =
        process.env.EXPO_PUBLIC_BACKEND_URL ||
        "https://c8dcf32a08d6.ngrok-free.app";

      // Deposit API call (Main Wallet → Pot)
      const response = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        credentials: "include",
        body: JSON.stringify({
          requestType: "TRANSFER_MONEY",
          uuid: uuid,
          sourceWalletId: pot.mainWalletId, // My Wallet
          targetWalletId: pot.id,           // Pot
          amount: depositAmount,
          remark: remark || `Deposit to ${pot.name} from Main Wallet`,
        }),
      });

      const data = await response.json();
      console.log("Deposit response:", data);

      if (response.ok && data.success) {
        setShowSuccess(true);
        setAmount("");
        setRemark("");
        onClose();
        if (onSuccess) onSuccess(data);
      } else {
        // setShowFailed(true);
        Alert.alert( data.message);
        // if (onReject) onReject(data);
      }
    } catch (error) {
      console.error("Deposit error:", error);
      // setShowFailed(true);
      // Alert.alert("Error", "Network error. Please check your connection and try again.");
      // if (onReject) onReject(error);
    } finally {
      setIsDepositing(false);
    }
  };

  return (
    <ScrollView>
      <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => onClose()}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Deposit</Text>
              <TouchableOpacity onPress={() => onClose()}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
              {/* From Wallet */}
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={wallet} style={styles.walletIcon} />
                  <View>
                    <Text style={styles.walletName}>My Wallet</Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED </Text> —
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
                    <Text style={styles.walletName}>{pot.name}</Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED </Text>
                      {Number(pot.saved || 0).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Amount Input */}
            <Text style={{ fontWeight: 800, marginBottom: 8 }}>Amount</Text>
            <TextInput
              disableFullscreenUI={true}
              placeholder="Enter your amount"
              style={styles.amountInput}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              editable={!isDepositing}
              placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
            />

            {/* Remark Input */}
            <Text style={{ fontWeight: 800, marginBottom: 8 }}>Remark</Text>
            <TextInput
              disableFullscreenUI={true}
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
                {isDepositing ? "Depositing..." : "Deposit"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <DepositInternalWalletSuccess
        visible={showSuccess}
        onClose={() => setShowSuccess(false)}
        data={{
          amount: amount,
          date: new Date().toLocaleString(),
          setAmount: setAmount,
          setRemark: setRemark,
        }}
        pot={pot}
      />

      {/* Failed Modal */}
      <DepositInternalWalletFailed
        visible={showFailed}
        onClose={() => setShowFailed(false)}
        data={{
          amount: amount,
          date: new Date().toLocaleString(),
          setAmount: setAmount,
          setRemark: setRemark,
        }}
        pot={pot}
      />
    </ScrollView>
  );
};

export default DepositInternalwallet;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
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
    padding: 10,
  },
  smallLabel: {
    fontSize: 13,
    fontWeight: "700",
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
    fontWeight: "700",
    color: "#000",
  },
  walletBalance: {
    fontSize: 12,
    color: "#C19945",
    marginTop: 2,
  },
  AEDstyle: {
    fontSize: 9,
    color: "#666",
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 14,
    paddingHorizontal: 20,
    color:"rgba(193, 153, 69, 0.5)",
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});
