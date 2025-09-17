import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
  TextInput,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  MessageQuestionIcon,
  Search01Icon,
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Contacts from "react-native-contacts";

// Wallet Image
import WalletImg from "../assets/addpotimages/Wallet.png";
import { AppContext } from "./ContextApi";

const HistoryScreen = () => {
  const navigation = useNavigation();
  const { BACKEND_URL } = useContext(AppContext);

  const [transactions, setTransactions] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [showAllTransactions, setShowAllTransactions] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  // Fetch Transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          uuid: uuid,
          paymentMethod: "PHONE_NUMBER",
          page: "0",
          size: "10",
          sortBy: "dateTime",
          sortDirection: "desc",
          requestType: "FETCH_TRANSACTIONS",
        }),
      });

      const data = await res.json();
      if (res.ok && data) {
        setTransactions(data.transactionHistory || []);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };

  // Load Contacts
  const loadContacts = () => {
    Contacts.getAll()
      .then((contactsList) => {
        setContacts(contactsList);
        setFilteredContacts(contactsList);
      })
      .catch((err) => console.warn("Error fetching contacts", err));
  };

  useEffect(() => {
    fetchTransactions();
    loadContacts();
  }, []);

  // Filter Contacts by Search
  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.trim() === "") {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter((contact) =>
        contact.displayName.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredContacts(filtered);
    }
  };

  // Avatar text
  const getInitials = (name) => {
    if (!name) return "";
    const words = name.trim().split(" ");
    const first = words[0]?.charAt(0).toUpperCase() || "";
    const last =
      words.length > 1 ? words[words.length - 1]?.charAt(0).toUpperCase() : "";
    return first + last;
  };

  // Transaction Card
  const renderTransactionItem = ({ item }) => {
    const isPaid = item.transactionType === "DEBIT";
    const amountColor = isPaid ? "red" : "green";

const downloadAndOpenReceipt = async () => {
  try {
    const fileName = `receipt_${data?.transactionGroupId || Date.now()}.html`;

    const dirs = RNBlobUtil.fs.dirs;
    const path =
      Platform.OS === "android"
        ? `${dirs.DownloadDir}/${fileName}`
        : `${dirs.DocumentDir}/${fileName}`;

    const receiptHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="UTF-8" />
        <title>Payment Receipt</title>
        <style>
          body { font-family: Arial, sans-serif; padding: 20px; color:#333; }
          .header { text-align:center; margin-bottom:20px; }
          .title { font-size:20px; font-weight:700; color:#007ACC; }
          .row { margin:8px 0; }
          .label { font-weight:600; }
          .footer { margin-top:20px; text-align:center; font-size:12px; color:#555; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="title">Payment Receipt</div>
        </div>

        <div class="row"><span class="label">Transaction ID:</span> ${data?.transactionGroupId}</div>
        <div class="row"><span class="label">Amount:</span> AED ${data?.amount}</div>
        <div class="row"><span class="label">Date:</span> ${data?.date}</div>
        <div class="row"><span class="label">Status:</span> ✅ SUCCESS</div>

        <div class="footer">Thank you for using Sunduk Pay!</div>
      </body>
      </html>
    `;

    await RNBlobUtil.fs.writeFile(path, receiptHtml, "utf8");

    if (Platform.OS === "android") {
      RNBlobUtil.android.actionViewIntent(path, "text/html");
    } else {
      await Linking.openURL(`file://${path}`);
    }
  } catch (err) {
    console.error("Open File Error:", err);
    Alert.alert("❌ Failed", "Could not save/open receipt.");
  }
}

    return (
      <TouchableOpacity
        style={styles.transactionCard}
        onPress={() =>
          navigation.navigate("UserDetails", {
            userData: {
              name: item.name || "Unknown",
              phone: item.phone || "0000000000",
              amount: item.amount || "0",
              date: item.date || "22 July 2025",
            },
          })
        }
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.name || "Dummy")}</Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text style={styles.transactionName}>{item.name || "Dummy"}</Text>
          <Text style={styles.transactionPhone}>{item.phone || "998888836"}</Text>
          <Text style={styles.transactionDate}>{item.date || "22 July 2025"}</Text>
        </View>

        <View style={{ alignItems: "flex-end" }}>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={[styles.amount]}>
              <Text style={{ color: "black", fontSize: scale(9) }}>AED </Text>
              {item.amount || "280"}
            </Text>
            <HugeiconsIcon
              icon={isPaid ? ArrowUp02Icon : ArrowDown02Icon}
              size={scale(16)}
              color={amountColor}
              style={{ marginLeft: 4 }}
            />
          </View>
          <Image source={WalletImg} style={styles.walletIcon} />
        </View>
      </TouchableOpacity>
    );
  };

  // Contact Card
  const renderContactItem = ({ item }) => {
    const phoneNumber = item.phoneNumbers?.[0]?.number || "N/A";

    return (
      <TouchableOpacity
        style={styles.contactCard}
        onPress={() =>
          navigation.navigate("UserDetails", {
            userData: {
              name: item.displayName,
              phone: phoneNumber,
            },
          })
        }
      >
        <View style={styles.avatarSmall}>
          <Text style={styles.avatarText}>{getInitials(item.displayName)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.contactName}>{item.displayName}</Text>
          <Text style={styles.contactPhone}>{phoneNumber}</Text>
        </View>
        <HugeiconsIcon
          icon={ArrowRight02Icon}
          size={24}
          color="#C7A348"
          strokeWidth={2}
        />
      </TouchableOpacity>
    );
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C19945" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { marginTop: verticalScale(20) }]}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} />
        </TouchableOpacity>
        <Text style={styles.title}>Pay to mobile</Text>
        <HugeiconsIcon
          icon={MessageQuestionIcon}
          size={22}
          color="rgba(193, 153, 69, 0.8)"
        />
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <HugeiconsIcon icon={Search01Icon} size={24} color="#C7A348" />
        <TextInput
          placeholder="Search Contact"
          placeholderTextColor="#C7A348"
          value={searchQuery}
          onChangeText={handleSearch}
          style={{ flex: 1, color: "#C7A348", marginLeft: 6 }}
        />
      </View>

      {/* Recent Transactions */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent</Text>
        <TouchableOpacity
          onPress={() => setShowAllTransactions(!showAllTransactions)}
        >
          <Text style={styles.viewAll}>
            {showAllTransactions ? "Show Less" : "View All"}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={showAllTransactions ? transactions : transactions.slice(0, 3)}
        keyExtractor={(item, index) => String(index)}
        renderItem={renderTransactionItem}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No transactions found</Text>
        }
        contentContainerStyle={{
          paddingHorizontal: scale(15),
          paddingBottom: verticalScale(30),
        }}
        ListFooterComponent={
          <>
            {/* Contacts Section */}
            <View style={[styles.sectionHeader, { marginTop: verticalScale(10) }]}>
              <Text style={styles.sectionTitle}>Your Contacts</Text>
            </View>

            <FlatList
              data={filteredContacts}
              keyExtractor={(item) => item.recordID}
              renderItem={renderContactItem}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No contacts found</Text>
              }
              contentContainerStyle={{
                paddingHorizontal: scale(15),
                paddingBottom: verticalScale(50),
              }}
            />
          </>
        }
      />
    </SafeAreaView>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    gap: scale(0),
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(3),
    marginTop: verticalScale(3),
    backgroundColor: "#fff",
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(13),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  title: {
    fontSize: RFValue(16),
    fontWeight: "700",
    color: "#C19945",
  },
  searchBar: {
    width: "90%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#C7A348",
    borderRadius: moderateScale(10),
    paddingVertical: moderateScale(3),
    paddingHorizontal: moderateScale(10),
    marginVertical: verticalScale(15),
    flexDirection: "row",
    alignItems: "center",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(10),
  },
  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#000",
  },
  viewAll: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "black",
  },
  transactionCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(10),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
  },
  avatar: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarSmall: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(40),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: RFValue(14),
  },
  transactionName: {
    fontSize: RFValue(14),
    fontWeight: "600",
    color: "#000",
  },
  transactionPhone: {
    fontSize: RFValue(12),
    color: "#555",
  },
  transactionDate: {
    fontSize: RFValue(10),
    color: "gray",
  },
  amount: {
    fontSize: RFValue(14),
    fontWeight: "500",
    color: "black",
  },
  walletIcon: {
    width: scale(20),
    height: scale(20),
    resizeMode: "contain",
    marginTop: 4,
  },
  emptyText: {
    textAlign: "center",
    color: "gray",
    marginTop: 20,
  },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    padding: scale(12),
    marginBottom: verticalScale(10),
  },
  contactName: {
    fontSize: RFValue(14),
    fontWeight: "600",
    color: "#000",
  },
  contactPhone: {
    fontSize: RFValue(12),
    color: "gray",
  },
});
