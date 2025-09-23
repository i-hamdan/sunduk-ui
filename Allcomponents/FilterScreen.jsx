import React, { useState, useContext } from "react";
import { View, Text, TouchableOpacity, StyleSheet } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { AppContext } from "./ContextApi";

const paymentMethods = ["PHONE_NUMBER", "UPI", "CARD", "QR"];
const transactionTypes = ["CREDIT", "DEBIT"];

const FilterScreen = () => {
  const navigation = useNavigation();
  const { filters, setFilters } = useContext(AppContext);

  const [selectedPayment, setSelectedPayment] = useState(filters.paymentMethod);
  const [selectedType, setSelectedType] = useState(filters.transactionType);

  const applyFilters = () => {
    setFilters({
      paymentMethod: selectedPayment,
      transactionType: selectedType,
    });
    navigation.goBack(); // go back to HistoryScreen
  };

  return (
    <View style={styles.container}>
      {/* Payment Method */}
      <Text style={styles.heading}>Payment Method</Text>
      <View style={styles.optionsWrapper}>
        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method}
            style={[
              styles.option,
              selectedPayment === method && styles.selected,
            ]}
            onPress={() => setSelectedPayment(selectedPayment === method ? null : method)}
          >
            <Text
              style={{
                color: selectedPayment === method ? "#fff" : "#000",
                fontWeight: "600",
              }}
            >
              {method}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Transaction Type */}
      <Text style={styles.heading}>Transaction Type</Text>
      <View style={styles.optionsWrapper}>
        {transactionTypes.map((type) => (
          <TouchableOpacity
            key={type}
            style={[styles.option, selectedType === type && styles.selected]}
            onPress={() => setSelectedType(selectedType === type ? null : type)}
          >
            <Text
              style={{
                color: selectedType === type ? "#fff" : "#000",
                fontWeight: "600",
              }}
            >
              {type}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Apply */}
      <TouchableOpacity style={styles.applyBtn} onPress={applyFilters}>
        <Text style={{ color: "#fff", fontWeight: "700" }}>Apply</Text>
      </TouchableOpacity>
    </View>
  );
};

export default FilterScreen;

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  heading: { fontWeight: "700", fontSize: 16, marginVertical: 10 },
  optionsWrapper: { flexDirection: "row", flexWrap: "wrap", marginBottom: 20 },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    marginRight: 10,
    marginBottom: 10,
  },
  selected: {
    backgroundColor: "#C19945",
    borderColor: "#C19945",
  },
  applyBtn: {
    backgroundColor: "#C19945",
    padding: 15,
    borderRadius: 8,
    alignItems: "center",
  },
});
