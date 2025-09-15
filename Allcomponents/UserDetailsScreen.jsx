import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  FlatList,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  ArrowUp02Icon,
  ArrowDown02Icon,
} from "@hugeicons/core-free-icons";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

// Wallet image
import WalletImg from "../assets/addpotimages/Wallet.png";

const UserDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userData, transactions = [] } = route.params || {};

  // Get initials for avatar
  const getInitials = (name) => {
    if (!name) return "";
    const words = name.trim().split(" ");
    const first = words[0]?.charAt(0).toUpperCase() || "";
    const last =
      words.length > 1 ? words[words.length - 1]?.charAt(0).toUpperCase() : "";
    return first + last;
  };

  // Render transaction card
  const renderTransactionItem = ({ item }) => {
    const isPaid = item.transactionType === "DEBIT";
    const amountColor = isPaid ? "#D32F2F" : "#388E3C"; // red/green
    const arrowIcon = isPaid ? ArrowUp02Icon : ArrowDown02Icon;

    return (
      <View style={styles.transactionCard}>
        {/* Left Icon */}
        <Image source={WalletImg} style={styles.transactionIcon} />

        {/* Middle Info */}
        <View style={{ flex: 1, marginLeft: scale(10) }}>
          <Text style={styles.transactionTitle}>
            {isPaid ? "Paid To" : "Received From"}
          </Text>
          <Text style={styles.transactionSubtitle}>
            {item.toWallet || item.fromWallet || "Wallet"}
          </Text>
          <Text style={styles.transactionDate}>
            {item.date || "22 July 2025"}
          </Text>
        </View>

        {/* Right Info */}
        <View style={{ alignItems: "flex-end", justifyContent: "space-between" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[styles.transactionAmount, { color: amountColor }]}>
              AED {item.amount || "280"}
            </Text>
            <HugeiconsIcon
              icon={arrowIcon}
              size={scale(16)}
              color={amountColor}
              style={{ marginLeft: 4 }}
            />
          </View>
          <View style={styles.avatarSmall}>
            <Text style={styles.avatarSmallText}>
              {getInitials(userData?.name)}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} />
        </TouchableOpacity>
        <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="#C19945" />
      </View>

      {/* User Card */}
      <View style={styles.userCard}>
        {/* Avatar + Name/Phone in row */}
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(userData?.name)}</Text>
          </View>
          <View>
            <Text style={styles.name}>{userData?.name}</Text>
            <Text style={styles.phone}>{userData?.phone}</Text>
          </View>
        </View>

        {/* Send Money Button */}
        <TouchableOpacity style={styles.sendMoneyButton}>
          <Text style={styles.sendMoneyText}>Send Money</Text>
        </TouchableOpacity>
      </View>

      {/* Recent Transactions */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Transaction</Text>
        <TouchableOpacity>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={transactions.slice(0, 3)} // Show only 3 recent
        keyExtractor={(item, index) => String(index)}
        renderItem={renderTransactionItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No recent transactions</Text>
        }
        contentContainerStyle={{ paddingBottom: verticalScale(20) }}
      />
    </SafeAreaView>
  );
};

export default UserDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingHorizontal: scale(15),


  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: verticalScale(15),
  },
  userCard: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(15),
    marginVertical: verticalScale(10),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.15)", // soft gold border
  },
  avatar: {
    width: scale(55),
    height: scale(55),
    borderRadius: scale(55),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(16),
  },
  name: {
    fontSize: RFValue(16),
    fontWeight: "600",
    color: "#000",
  },
  phone: {
    fontSize: RFValue(12),
    color: "#444",
  },
  sendMoneyButton: {
    marginTop: verticalScale(12),
    backgroundColor: "#2E7D32",
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    alignSelf: "flex-start",
  },
  sendMoneyText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(13),
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: verticalScale(12),
  },
  sectionTitle: {
    fontSize: RFValue(15),
    fontWeight: "600",
    color: "#000",
  },
  viewAll: {
    fontSize: RFValue(13),
    color: "#000",
  },
  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(10),
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.15)",
  },
  transactionIcon: {
    width: scale(40),
    height: scale(40),
    resizeMode: "contain",
  },
  transactionTitle: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "#000",
  },
  transactionSubtitle: {
    fontSize: RFValue(12),
    color: "gray",
  },
  transactionDate: {
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: RFValue(14),
    fontWeight: "600",
  },
  avatarSmall: {
    width: scale(26),
    height: scale(26),
    borderRadius: scale(26),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  avatarSmallText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(11),
  },
  emptyText: {
    textAlign: "center",
    color: "gray",
    marginTop: verticalScale(10),
  },
});
