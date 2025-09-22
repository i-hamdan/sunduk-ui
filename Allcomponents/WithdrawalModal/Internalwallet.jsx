import React, { useContext, useState } from "react";
import { 
  View, Text, Modal, TouchableOpacity, Image, 
  TextInput, StyleSheet, ScrollView, Alert 
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import wallet from "../../assets/addpotimages/Wallet.png";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";

const Internalwallet = ({ visible, onClose, pot }) => {
   const {showSuccess,showFailed,BACKEND_URL} = useContext(AppContext); 
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);
  const [mainWalletBalance, setMainWalletBalance] = useState(0);


  const handleTransfer = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const transferAmount = parseFloat(amount);
    const availableBalance = parseFloat(pot.saved) || 0;

    if (transferAmount > availableBalance) {
  showFailed({
    amount: transferAmount,
    walletId: pot.id,
    name: pot.name,
    img: pot.img,
    date: new Date().toLocaleString(),
    message: "Insufficient balance in source pot",
    transactionGroupId: null,
    sourceTransactionId: null,
    targetTransactionId: null,
  });
  resetModal();
  return;
    }
    
    setIsTransferring(true);

    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        setIsTransferring(false);
        return;
      }

   
      // Main Wallet transfer API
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
          sourceWalletId: pot.id,      // pot se transfer hoga
          targetWalletId: pot.mainWalletId, // backend ye expect kar raha hai
          amount: transferAmount,
          remark: remark || `Withdrawal from ${pot.name} to Main Wallet`,
        }),
      });

      const data = await response.json();

    // Extract IDs from backend response
    const {
      transactionGroupId,
      sourceTransactionId,
      targetTransactionId,
    } = data;

console.log("Wallet transfer response:", data);
console.log("Response status:", response.status);
console.log("Response OK?:", response.ok);
console.log("API response data:", data);
      if (response.ok && (data.success || data.status === "SUCCESS")) {
               showSuccess({
                 amount: transferAmount,
                 walletId: pot.id,
                 name: pot.name,
                 img: pot.img,
                 date: formatDate(new Date()),   // 👈 use formatted date
                  transactionGroupId,
                  sourceTransactionId,
                  targetTransactionId,
               });
               handleClose();
      } else {
           showFailed({
             amount: transferAmount,
             walletId: pot.id,
             name: pot.name,
             img: pot.img,
             date: formatDate(new Date()), 
             message: data.message || "Transfer failed",
                               transactionGroupId,
                  sourceTransactionId,
                  targetTransactionId,
           });
           resetModal();
      }
    } catch (error) {
      console.error("Transfer error:", error);
      Alert.alert("Error", "Network error. Please check your connection and try again.");
      // if (onReject) onReject(error);
    } finally {
      setIsTransferring(false);
    } 
  };

const formatDate = (date) => {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  const formattedDate = date.toLocaleDateString('en-GB', options); 
  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${formattedDate} at ${formattedTime}`;
};

  const resetModal = () => {
    setAmount("");
    setRemark("");
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  React.useEffect(() => {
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

    if (visible) {
      fetchWalletBalance();
    }
  }, [visible, BACKEND_URL]);



  return (
    <SafeAreaView>
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={() => onClose()}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Send Money</Text>
              <TouchableOpacity onPress={() => onClose()}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
              {/* From Pot */}
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>From</Text>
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

              {/* To Wallet */}
              <View style={styles.fromToBox}>
                <Text style={styles.smallLabel}>To</Text>
                <View style={styles.walletBox}>
                  <Image source={wallet} style={styles.walletIcon} />
                  <View>
                    <Text style={styles.walletName}>My Wallet</Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED </Text>
                      {Number(mainWalletBalance || 0).toLocaleString()}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Amount Input */}
            <Text style={{ fontWeight: '500' , color: 'black' }}>Amount</Text>
            <TextInput
              disableFullscreenUI={true}
              placeholder="Enter your amount"
              style={styles.amountInput}
              keyboardType="numeric"
              value={amount}
              onChangeText={setAmount}
              editable={!isTransferring}
              placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
            />

            {/* Remark */}
            <Text style={{ fontWeight: '500' , color: 'black'}}>Remark</Text>
            <TextInput
              disableFullscreenUI={true}
              placeholder="Enter your remark"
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
              disabled={isTransferring}
            >
              <Text style={styles.transferBtnText}>
                {isTransferring ? "Transferring..." : "Transfer"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
      
    </SafeAreaView>
  );
};

export default Internalwallet;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "98%",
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
    padding: 10,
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
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 14,
    paddingHorizontal: 20,
    color:"#C19945"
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
