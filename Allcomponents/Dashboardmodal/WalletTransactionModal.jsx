import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Dimensions,
  Image,
  Alert,
} from "react-native";
import { IMAGES } from '../../src/utils/constants/images';

// Import images
import PotImg from "../../assets/addpotimages/potimg.png";
import BankImg from "../../assets/addpotimages/Bank.png";
import CardImg from "../../assets/addpotimages/Card.png";
import WalletImg from "../../assets/addpotimages/Wallet.png";
import UsersImg from "../../assets/addpotimages/Wallet.png"; // Using wallet image for users, replace if needed

// Responsive dimensions
const { width, height } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export default function WalletTransactionModal({
  visible,
  onClose,
  onPotSelect,
  onBankSelect,
  onCardSelect,
  onUsersSelect,
  walletBalance,
  mode,
  hasPot, // 👈 New prop added here
}) {
  const [selectedOption, setSelectedOption] = useState(null);

  useEffect(() => {
    if (visible) {
      setSelectedOption(null);
    }
  }, [visible]);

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

          {/* Wallet Info Section */}
          <View style={styles.walletInfoBox}>
            <Text style={styles.walletToText}>
              {mode === "send" ? "From" : "To"}
            </Text>
            <Image source={{uri: IMAGES.addpotimages.wallet}} style={styles.walletInfoIcon} />
            <View>
              <Text style={styles.walletName}>My Wallet</Text>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text
                  style={{
                    fontSize: moderateScale(10),
                    color: "gray",
                    fontWeight: "500",
                  }}
                >
                  AED
                </Text>
                <Text style={styles.walletBalance}>{walletBalance}</Text>
              </View>
            </View>
          </View>

          <Text style={styles.transactionTitle}>
            {mode === "send" ? "Send Money To" : "Add Money From"}
          </Text>

          <View style={styles.optionsContainer}>
            {/* 🪣 Pot Option */}
            <TouchableOpacity
              style={[
                styles.optionCard,
                selectedOption === "pot" && styles.selectedCard,
              ]}
              onPress={() => {
                if (!hasPot) {
                     Alert.alert('Note',"You don’t have any pots yet. Please create a pot.");
                  return;
                }
                setSelectedOption("pot");
                onPotSelect && onPotSelect();
              }}
            >
              <Image source={{uri: IMAGES.addpotimages.potimg}} style={styles.optionIcon} />
              <Text style={styles.optionText}>Pot</Text>
            </TouchableOpacity>

            {/* 🏦 Bank Option */}
            <TouchableOpacity
              style={[
                styles.optionCard,
                selectedOption === "bank" && styles.selectedCard,
              ]}
              onPress={() => {
                setSelectedOption("bank");
                onBankSelect && onBankSelect();
              }}
            >
              <Image source={{uri: IMAGES.addpotimages.bank}} style={styles.optionIcon} />
              <Text style={styles.optionText}>Bank</Text>
            </TouchableOpacity>

            {/* 💳 Card Option */}
            <TouchableOpacity
              style={[
                styles.optionCard,
                selectedOption === "cards" && styles.selectedCard,
              ]}
              onPress={() => {
                setSelectedOption("cards");
                onCardSelect && onCardSelect();
              }}
            >
              <Image source={{uri: IMAGES.addpotimages.card}} style={styles.optionIcon} />
              <Text style={styles.optionText}>Card</Text>
            </TouchableOpacity>

            {/* 👥 Users option (only for Send Money mode) */}
            {mode === "send" && (
              <TouchableOpacity
                style={[
                  styles.optionCard,
                  selectedOption === "users" && styles.selectedCard,
                ]}
                onPress={() => {
                  setSelectedOption("users");
                  onUsersSelect && onUsersSelect();
                }}
              >
                <Image source={{uri: IMAGES.addpotimages.user}} style={styles.optionIcon} />
                <Text style={styles.optionText}>Users</Text>
              </TouchableOpacity>
            )}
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
    width: "100%",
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
    color: "red",
  },
  walletInfoBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: moderateScale(10),
    padding: scale(15),
    marginBottom: verticalScale(10),
    backgroundColor: "#fff",
  },
  walletInfoIcon: {
    width: scale(64),
    height: scale(64),
    marginBottom: scale(7),
    resizeMode: "contain",
  },
  walletName: {
    fontSize: moderateScale(18),
    fontWeight: "500",
    color: "#000",
    marginTop: verticalScale(0),
    marginBottom: 0,
    lineHeight: moderateScale(22),
  },
  walletBalance: {
    fontSize: moderateScale(16),
    color: "#C19945",
    fontWeight: "500",
    alignItems: "center",
    marginLeft: moderateScale(2),
  },
  walletToText: {
    position: "absolute",
    top: -10,
    left: 20,
    backgroundColor: "#fff",
    paddingHorizontal: 5,
    fontSize: moderateScale(14),
    color: "#000",
    fontWeight: "500",
  },
  transactionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#00000075",
    marginBottom: verticalScale(12),
  },
  optionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(10),
    gap: scale(10),
  },
  optionCard: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: verticalScale(16),
    borderRadius: moderateScale(12),
    borderWidth: 1,
    borderColor: "#E5E5E5",
    backgroundColor: "#FAFAFA",
    minHeight: verticalScale(100),
  },
  selectedCard: {
    borderColor: "#C19945",
    borderWidth: 2,
    backgroundColor: "#FFF9E6",
  },
  optionIcon: {
    width: scale(42),
    height: scale(42),
    marginBottom: verticalScale(8),
    resizeMode: "contain",
  },
  optionText: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#333",
    textAlign: "center",
    lineHeight: moderateScale(16),
  },
});
