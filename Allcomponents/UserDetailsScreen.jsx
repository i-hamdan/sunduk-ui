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

// Wallet image - Make sure to have a local image named 'Wallet.png' in this path
import { IMAGES } from '../src/utils/constants/images';
const UserDetailsScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { userData, transactions = [] } = route.params || {};

  const getInitials = (name) => {
    if (!name) return "";
    const words = name.trim().split(" ");
    const first = words[0]?.charAt(0).toUpperCase() || "";
    const last =
      words.length > 1 ? words[words.length - 1]?.charAt(0).toUpperCase() : "";
    return first + last;
  };

  const renderTransactionItem = ({ item }) => {
    const isPaid = item.transactionType === "DEBIT";
    const amountColor = isPaid ? "#E53935" : "#2E7D32"; // Red for debit, Green for credit
    const arrowIcon = isPaid ? ArrowUp02Icon : ArrowDown02Icon;

    return (
      <View style={styles.transactionCard}>
        {/* Left Icon */}
        <View style={isPaid ? styles.transactionIconContainerPaid : styles.transactionIconContainerReceived}>
          <Image source={{uri:IMAGES.addpotimages.wallet}} style={styles.transactionIcon} />
        </View>

        {/* Middle Info */}
        <View style={{ flex: 1, marginLeft: scale(12) }}>
          <Text style={styles.transactionTitle}>
            {item.title || (isPaid ? "Paid To" : "Received From")}
          </Text>
          <Text style={styles.transactionSubtitle}>
            {item.to || item.from || "Wallet"}
          </Text>
          <Text style={styles.transactionDate}>
            {item.date || "22 July 2025"}
          </Text>
        </View>

        {/* Right Info */}
        <View style={{ alignItems: "flex-end" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[styles.amount]}>
                  <Text style={{ color: "black", fontSize: scale(9) }}>AED </Text>
                  {item.amount || "280"}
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
              {getInitials(item.name || "AH")}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  // Dummy data for preview, in a real app this would come from route.params
  const dummyUserData = {
    name: "Abdullah Ahmed",
    phone: "9893834317",
  };

  const dummyTransactions = [
    {
      title: "Paid to",
      to: "Wallet",
      date: "22 July 2025",
      amount: "280",
      transactionType: "DEBIT",
      name: "Abdullah Ahmed",
    },
    {
      title: "Received from",
      from: "Wallet",
      date: "22 July 2025",
      amount: "500",
      transactionType: "CREDIT",
      name: "Abdullah Ahmed",
    },
    {
      title: "Paid To",
      to: "Card",
      date: "18 July 2025",
      amount: "500",
      transactionType: "DEBIT",
      name: "Abdullah Ahmed",
    },
  ];

  const userToDisplay = userData || dummyUserData;
  const transactionsToDisplay = transactions.length > 0 ? transactions : dummyTransactions;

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
      <View style={styles.contentWrapper}>
        <View style={styles.userCard}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {getInitials(userToDisplay.name)}
              </Text>
            </View>
            <View>
              <Text style={styles.name}>{userToDisplay.name}</Text>
              <Text style={styles.phone}>{userToDisplay.phone}</Text>
            </View>
          </View>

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
          data={transactionsToDisplay.slice(0, 3)}
          keyExtractor={(item, index) => String(index)}
          renderItem={renderTransactionItem}
          ListEmptyComponent={
            <Text style={styles.emptyText}>No recent transactions</Text>
          }
          contentContainerStyle={{ paddingBottom: verticalScale(20) }}
        />
      </View>
    </SafeAreaView>
  );
};

export default UserDetailsScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "white", // Light background as seen in the screenshot
  },
  amount: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "black",
  },
header: {

width: "100%",
flexDirection: "row",
justifyContent: "space-between",
alignItems: "center",
marginBottom: verticalScale(3), // Adjusted for better spacing
marginTop: verticalScale(30), // Added top margin to align with the top of the screen
backgroundColor: "#fff",
paddingHorizontal: scale(10),
paddingVertical: verticalScale(13),
// Shadow properties for iOS
shadowColor: "gray",
shadowOffset: { width: 0, height: 2 },
shadowOpacity: 0.05,
shadowRadius: 3,
// Elevation for Android shadow
elevation: 8,

},
  contentWrapper: {
    paddingHorizontal: scale(15),
    flex: 1, // Ensures the content takes up the remaining space
  },
  userCard: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(15),
    marginBottom: verticalScale(20), // Increased gap
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.25)",
    marginTop: verticalScale(6), // Added margin to separate from header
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
    fontSize: RFValue(15),
    fontWeight: "600",
    color: "#000",
  },
  phone: {
    fontSize: RFValue(12),
    color: "#666",
    marginTop: 2,
  },
  sendMoneyButton: {
    marginTop: verticalScale(14),
    backgroundColor: "rgba(10, 128, 14, 0.76)",
    borderRadius: scale(6),
    paddingVertical: scale(8),
    paddingHorizontal: scale(18),
    alignSelf: "flex-start",
  },
  sendMoneyText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(10),
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginVertical: verticalScale(6), // Increased gap
  },
  sectionTitle: {
    fontSize: RFValue(14),
    fontWeight: "600",
    color: "#000",
  },
  viewAll: {
    fontSize: RFValue(12),
    color: "#444",
  },
  transactionCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(10),
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.2)",
    paddingHorizontal: scale(15),
  },
  transactionIconContainerPaid: { // Container for paid transactions
 width: scale(50),
    height: scale(50),
    borderRadius: scale(25),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  transactionIconContainerReceived: { // Container for received transactions
    width: scale(50),
    height: scale(50),
    borderRadius: scale(25), // Rounded corners
    backgroundColor: "white", // Light green background
    justifyContent: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    alignItems: "center",
    marginRight: scale(12),
  },
  transactionIcon: {
    width: scale(34), // Adjusted icon size to fit container
    height: scale(34),
    resizeMode: "contain",
  },
  transactionTitle: {
    fontSize: RFValue(12),
    // fontWeight: "400",
      color: "gray",

  },
  transactionSubtitle: {
    fontSize: RFValue(12),
    color: "black",
    fontWeight:"600"
  },
  transactionDate: {
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  transactionAmount: {
    fontSize: RFValue(14),
    fontWeight: "700",
  },
  avatarSmall: {
    width: scale(24),
    height: scale(24),
    borderRadius: scale(24),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 6,
  },
  avatarSmallText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(10),
  },
  emptyText: {
    textAlign: "center",
    color: "gray",
    marginTop: verticalScale(12),
  },
});
