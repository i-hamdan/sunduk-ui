import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
} from "react-native";


export default function HomeScreen() {
  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.welcome}>Welcome Syed</Text>
        <TouchableOpacity style={styles.addMoneyBtn}>
          <Text style={styles.addMoneyText}>Add Money</Text>
        </TouchableOpacity>
      </View>

      {/* Wallet & Pots Section */}
      <View style={styles.cardRow}>
        <View style={[styles.card, { backgroundColor: "#f9d67d" }]}>
          <Text style={styles.cardTitle}>Wallet</Text>
          <Text style={styles.cardTitle}>balance</Text>
          <Text style={styles.balance}>AED 500</Text>
          <TouchableOpacity>
            <Text style={styles.seeDetails}>See details</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Pots</Text>
          <Text style={styles.cardTitle}>Total savings</Text>
          <Text style={styles.balance}>AED 56,000</Text>
          <Text style={styles.subText}>8/20</Text>
        </View>
      </View>

      {/* Quick Actions */}
      <View style={styles.actionsRow}>
        <TouchableOpacity style={styles.action}>
          <Text>sddsd</Text>
          <Text>Add Pots</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.action}>
          <Text>sddsd</Text>
          <Text>Currency</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.action}>
          <Text>sddsd</Text>
          <Text>Scan QR</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.action}>
          <Text>sddsasasasd</Text>
          <Text>Bank</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Transactions */}
      <View style={styles.transactionHeader}>
        <Text style={styles.sectionTitle}>Recent Transaction</Text>
        <TouchableOpacity>
          <Text style={{ color: "#007AFF" }}>View All</Text>
        </TouchableOpacity>
      </View>

      <ScrollView>
        <View style={styles.transactionRow}>
          <Text>sddsd</Text>
          <View style={styles.transactionDetails}>
            <Text style={styles.transactionTitle}>Home</Text>
            <Text style={styles.transactionDate}>22 July 10:40pm</Text>
          </View>
          <Text style={styles.transactionAmount}>+ AED 250</Text>
        </View>

        <View style={styles.transactionRow}>
          <Text>sddsd</Text>
          <View style={styles.transactionDetails}>
            <Text style={styles.transactionTitle}>Car</Text>
            <Text style={styles.transactionDate}>22 July 10:40pm</Text>
          </View>
          <Text style={[styles.transactionAmount, { color: "red" }]}>
            - AED 200
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#fff",
    padding: 15 },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 40,
  },
  welcome: { 
    fontSize: 18,
    fontWeight: "bold" },
  addMoneyBtn: {
    backgroundColor: "#f9d67d",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
  },
  addMoneyText: { 
    fontWeight: "bold", 
    color: "#000" },

  cardRow: { 
    flexDirection: "row", 
    justifyContent: "space-between", 
    marginTop: 20 },
  card: {
    flex: 1,
    backgroundColor: "#f4f4f4",
    borderRadius: 15,
    padding: 15,
    marginHorizontal: 5,
  },
  cardTitle: { 
     fontSize: 16,
     fontWeight: "bold" 
    },
  balance: { fontSize: 18, 
    fontWeight: "bold", 
    marginTop: 10 },
  seeDetails: { 
    marginTop: 10, 
    color: "#007AFF" },
  subText: { 
    color: "#777", 
    marginTop: 5 },

  actionsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
  },
  action: { 
    alignItems: "center", 
    flex: 1 },

  transactionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 25,
    marginBottom: 10,
  },
  sectionTitle: {
    fontSize: 16,  
    fontWeight: "bold" 
},
  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 15,
  },
  transactionDetails: { 
    flex: 1, 
    marginLeft: 10 
  },
  transactionTitle: { 
    fontWeight: "bold" 
  },
  transactionDate: { 
    color: "#777", 
    fontSize: 12 
  },
  transactionAmount: { 
    fontWeight: "bold", 
    color: "green" 
  },
});