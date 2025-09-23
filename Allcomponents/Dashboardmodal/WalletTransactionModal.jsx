import React, { useState } from "react";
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
import PotImg from "../../assets/addpotimages/potimg.png";
import BankImg from "../../assets/addpotimages/Bank.png";
import CardImg from "../../assets/addpotimages/Card.png";
import WalletImg from "../../assets/addpotimages/Wallet.png";
import UsersImg from "../../assets/addpotimages/Wallet.png"; // Using wallet image for users, you can replace with actual users icon

// Responsive dimensions
const { width, height } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

export default function WalletTransactionModal({ visible, onClose, onPotSelect, onBankSelect, onCardSelect, onUsersSelect, walletBalance, mode }) {
  const [selectedOption, setSelectedOption] = useState(null);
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
            <Text style={styles.walletToText}>{mode === 'send' ? 'From' : 'To'}</Text>
            <Image source={WalletImg} style={styles.walletInfoIcon} />
            <View>
              <Text style={styles.walletName}>My Wallet</Text>
              <Text style={styles.walletBalance}>AED {walletBalance}</Text>
            </View>
          </View>

          <Text style={styles.transactionTitle}>{mode === 'send' ? 'Send Money To' : 'Add Money From'}</Text>

          <View style={styles.optionsContainer}>
            <TouchableOpacity
              style={[
                styles.optionCard,
                selectedOption === 'pot' && styles.selectedCard
              ]}
              onPress={() => {
                setSelectedOption('pot');
                onPotSelect();
              }}
            >
              <Image source={PotImg} style={styles.optionIcon} />
              <Text style={styles.optionText}>Pot</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.optionCard,
                selectedOption === 'bank' && styles.selectedCard
              ]}
              onPress={() => {
                setSelectedOption('bank');
                onBankSelect();
              }}
            >
              <Image source={BankImg} style={styles.optionIcon} />
              <Text style={styles.optionText}>Bank</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.optionCard,
                selectedOption === 'cards' && styles.selectedCard
              ]}
              onPress={() => {
                setSelectedOption('cards');
                onCardSelect();
              }}
            >
              <Image source={CardImg} style={styles.optionIcon} />
              <Text style={styles.optionText}>Cards</Text>
            </TouchableOpacity>

            {/* Users option - only show in Send Money mode */}
            {mode === 'send' && (
              <TouchableOpacity
                style={[
                  styles.optionCard,
                  selectedOption === 'users' && styles.selectedCard
                ]}
                onPress={() => {
                  setSelectedOption('users');
                  onUsersSelect && onUsersSelect();
                }}
              >
                <Image source={UsersImg} style={styles.optionIcon} />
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
    marginBottom: verticalScale(20),
    backgroundColor: "#fff",
  },
  walletInfoIcon: {
    width: scale(50),
    height: scale(50),
    marginRight: scale(15),
    resizeMode: "contain",
  },
  walletToText: { 
    position: 'absolute',
    top: -10,
    left: 10,
    backgroundColor: '#fff',
    paddingHorizontal: 5,
    fontSize: moderateScale(14), 
    color: "#000", 
    fontWeight:'500' 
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

  transactionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#00000075",
    marginBottom: verticalScale(15),
  },

  optionsContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(10),
    gap: scale(10),
  },
  optionCard: {
  flex: 1, // har card equal width le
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
    width: scale(35),
    height: scale(35),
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
