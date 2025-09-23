//WalletActionModal.jsx

import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  Image,
} from "react-native";

// Import images
import WalletImg from "../../assets/addpotimages/Wallet.png";

// Responsive dimensions
const { width, height } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export default function WalletActionModal({ visible, onClose, walletBalance, onAddMoney, onSendMoney }) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.modalHeader}>
            <TouchableOpacity onPress={onClose}>
              <Text style={styles.closeBtn}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.walletInfoBox}>
            <Image source={WalletImg} style={styles.walletInfoIcon} />
            <View>
              <Text style={styles.walletName}>My Wallet</Text>
              <Text style={styles.walletBalance}>AED {walletBalance}</Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.sendMoneyBtn]}
              onPress={onSendMoney}
            >
              <Text style={styles.sendMoneyText}>Send Money</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionBtn, styles.addMoneyBtn]}
              onPress={onAddMoney}
            >
              <Text style={styles.addMoneyText}>Add Money</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  modalContent: {
    backgroundColor: "#fff",
    width: '100%',
    maxWidth: scale(400),
    borderRadius: moderateScale(12),
    padding: scale(20),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    marginBottom: verticalScale(15),
  },
  closeBtn: { 
    fontSize: moderateScale(20), 
    fontWeight: "600", 
    color: "red" 
  },

  walletInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: moderateScale(10),
    padding: scale(15),
    marginBottom: verticalScale(25),
    backgroundColor: "#fff",
  },
  walletInfoIcon: {
    width: scale(50),
    height: scale(50),
    marginRight: scale(15),
    resizeMode: "contain",
  },
  walletName: { 
    fontSize: moderateScale(16), 
    fontWeight: "600", 
    color: "#000", 
    marginTop: verticalScale(2) 
  },
  walletBalance: { 
    fontSize: moderateScale(14), 
    color: "#C19945", 
    fontWeight: "500",
    marginTop: verticalScale(2) 
  },

  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: scale(15),
  },
  actionBtn: {
    flex: 1,
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
    justifyContent: "center",
    minHeight: verticalScale(45),
  },
  sendMoneyBtn: {
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: "#D51212CC",
  },
  addMoneyBtn: {
    backgroundColor: "#0A800EC2",
  },
  sendMoneyText: { 
    fontWeight: "600", 
    color: "#D51212", 
    fontSize: moderateScale(14) 
  },
  addMoneyText: { 
    fontWeight: "600", 
    color: "#fff", 
    fontSize: moderateScale(14) 
  },
});
