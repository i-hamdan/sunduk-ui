import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  ScrollView,
  StatusBar
} from "react-native";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect } from "@react-navigation/native";

const Externalwallet = ({ visible, onClose, pot }) => {
  
  const { showSuccess,showFailed, } = useContext(AppContext);  
  const [externalAccount, setExternalAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");

  // Clear amount & remark whenever modal opens
  useEffect(() => {
    if (visible) {
      resetModal();
    }
  }, [visible]);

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

const handleTransfer = () => {
  // your API / transfer logic here
};

  const resetModal = () => {
    setAmount("");
    setRemark("");
  };

  
  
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

          {/* From Section */}
          <View style={styles.fromToBox}>
            <Text style={styles.smallLabel}>From</Text>
            <View style={styles.walletBox}>
              <Image source={pot.img} style={styles.walletIcon} />
              <View>
                <Text style={styles.walletName}>{pot.name}</Text>
              <Text style={styles.walletBalance}>
  <Text style={styles.AEDstyle}>AED</Text>{" "}
  {pot?.saved ? Number(pot.saved).toLocaleString() : "0"}
</Text>

                <Text style={styles.walletBalance}>
                  <Text style={styles.AEDstyle}>{String(pot.saved).slice(0, 3)}</Text>{" "}
                  {String(pot.saved).slice(4)}
                </Text>
              </View>
            </View>
          </View>

          {/* To → External Wallet ID */}
          <View style={{ marginTop: 15 }}>
            <Text style={{ fontWeight: "500",color:"black" }}>To</Text>
            <TextInput
              placeholder="Enter external Wallet ID"
              style={styles.input}
              value={externalAccount}
              onChangeText={setExternalAccount}
              placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
            />
          </View>

          {/* Amount Input */}
          <Text style={{ fontWeight: "500",  color:"black" }}>
            Amount  
          </Text>
          <TextInput
            placeholder="Enter amount you want to transfer"
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            disableFullscreenUI={true}
            placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
          />

          {/* Remark Input */}
          <Text style={{ fontWeight: "500",  color:"black" }}>
            Remark
          </Text>
          <TextInput
            disableFullscreenUI={true}
            placeholder="Enter your remark"
            style={styles.input}
            value={remark}
            onChangeText={setRemark}
            placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
          />

          {/* Transfer Button */}
          <TouchableOpacity style={styles.transferBtn} onPress={handleTransfer}>
            <Text style={styles.transferBtnText}>Transfer</Text>
          </TouchableOpacity>

        </View>
      </View>
    </Modal>

    </SafeAreaView>
  );
};


export default Externalwallet;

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
    padding: 15,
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
    fontWeight: "600",
    color: "red",
  },
  fromToBox: {
    marginBottom: 10,
  },
  smallLabel: {
    fontWeight: "600",
    marginBottom: 6,
    fontSize: 13,
    color: 'black'
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    borderRadius: 10,
  },
  walletIcon: {
    width: 40,
    height: 40,
    marginRight: 10,
    resizeMode: "contain",
  },
  walletName: {
    fontWeight: "600",
    fontSize: 15,
    color: 'black'
  },
  walletBalance: {
    fontSize: 14,
    color: "#444",
  },
  AEDstyle: {
    fontWeight: "500",
    color: "#C19945",
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 15,
    backgroundColor:"white",
    color:"#C19945",
    fontFamily: 'Poppins-Regular',
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});