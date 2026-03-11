import React from "react";
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from "react-native";

import {IMAGES} from '../../src/utils/constants/images';

import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";

import { RFValue } from "react-native-responsive-fontsize";

const CancelInvestmentModal = ({ 
  visible, 
  onClose, 
  onWithdraw, 
  loading = false,
  investmentData = null
}) => {

  // Helper function to format numbers
  const formatAmount = (amount) => {
    if (amount === null || amount === undefined) return "0";
    return Number(amount).toLocaleString();
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.overlay} />
      </TouchableWithoutFeedback>

      <View style={styles.centeredView}>
        <View style={styles.modalContainer}>
          {/* Image */}
          <Image source={{uri: IMAGES.investimg}} style={styles.emoji} />

          {/* Title */}
          <Text style={styles.title}>Cancel Investment ?</Text>

          {/* Description */}
          <Text style={styles.description}>
            Cancel invest from your investment is{"\n"}
            IRREVERSIBLE and may incur Penalties or{"\n"}
            loss of potential gains. Please review{"\n"}
            the details below before proceeding.
          </Text>

          {/* Summary */}
          <View style={styles.summaryBox}>
            <Text style={styles.summaryTitle}>Investment Summary</Text>

            <View style={styles.row}>
              <Text style={styles.leftLabel}>Investment Amount</Text>
              <Text style={styles.rightValue}>
                <Text style={styles.currencyText}>AED</Text>{" "}
                {formatAmount(investmentData?.investmentAmount)}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.leftLabel}>Current Value</Text>
              <Text style={styles.rightValue}>
                <Text style={styles.currencyText}>AED</Text>{" "}
                {formatAmount(investmentData?.currentValue)}
              </Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.leftLabel}>Withdrawal fee</Text>
              <Text style={styles.rightValue}>
                <Text style={styles.currencyText}>AED</Text>{" "}
                {formatAmount(investmentData?.withdrawalFee)}
              </Text>
            </View>

            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.penaltiestext}>Penalties</Text>
              <TouchableOpacity>
                <Text style={styles.linkText}>as per the T&C mention</Text>
              </TouchableOpacity>
            </View>

            {/* Buttons */}
            <View style={styles.buttonRow}>
              <TouchableOpacity 
                style={styles.cancelBtn} 
                onPress={onClose}
                disabled={loading}
              >
                <Text style={styles.cancelText}>Back</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.withdrawBtn, loading && styles.disabledBtn]} 
                onPress={onWithdraw}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="white" />
                ) : (
                  <Text style={styles.withdrawText}>Withdrawal</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default CancelInvestmentModal;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },

  centeredView: {
    position: "absolute",
    top: "55%",
    left: 0,
    right: 0,
    transform: [{ translateY: -verticalScale(260) }],
    alignItems: "center",
  },

  modalContainer: {
    width: "95%",
    backgroundColor: "white",
    borderRadius: moderateScale(20),
    paddingVertical: verticalScale(22),
    paddingHorizontal: scale(20),
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 3 },
  },

  emoji: {
    width: scale(55),
    height: scale(55),
    alignSelf: "center",
    marginBottom: verticalScale(5),
    resizeMode: "contain",
  },

  title: {
    fontSize: RFValue(18),
    fontWeight: "500",
    color: "#000",
    textAlign: "center",
    marginTop: verticalScale(0),
  },

  description: {
    fontSize: RFValue(12),
    color: "black",
    textAlign: "center",
    marginTop: verticalScale(2),
    lineHeight: RFValue(17),
  },

  summaryBox: {
    marginTop: verticalScale(16),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: moderateScale(12),
    padding: scale(12),
  },

  summaryTitle: {
    fontSize: RFValue(13),
    fontWeight: "500",
    color: "#000",
    marginBottom: verticalScale(4),
  },

  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: verticalScale(3),
  },

  leftLabel: {
    fontSize: RFValue(12),
    color: "#000",
  },

  penaltiestext: {
    fontSize: RFValue(12),
    color: "#000",
    fontWeight: "500"
  },

  rightValue: {
    fontSize: RFValue(12),
    color: "#000",
  },

  currencyText: {
    fontSize: RFValue(8), 
    color: "gray"
  },

  linkText: {
    fontSize: RFValue(12),
    color: "#C7A348",
    textDecorationLine: "underline",
  },

  buttonRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(8),
  },

  cancelBtn: {
    flex: 1,
    paddingVertical: verticalScale(10),
    borderWidth: 1,
    borderColor: "#C7A348",
    borderRadius: moderateScale(10),
    marginRight: scale(10),
    alignItems: "center",
  },

  cancelText: {
    fontSize: RFValue(13),
    color: "#C7A348",
    fontWeight: "600",
  },

  withdrawBtn: {
    flex: 1,
    paddingVertical: verticalScale(10),
    backgroundColor: "#C7A348",
    borderRadius: moderateScale(10),
    marginLeft: scale(10),
    alignItems: "center",
    justifyContent: "center",
  },

  disabledBtn: {
    opacity: 0.7,
  },

  withdrawText: {
    fontSize: RFValue(13),
    color: "white",
    fontWeight: "500",
  },

  divider: {
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    height: scale(1),
    marginVertical: verticalScale(10),
  },
});