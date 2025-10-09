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
  Platform,
  AppState,
  Linking,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  Search01Icon,
  ArrowRight02Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import Contacts from "react-native-contacts";
import {
  check,
  PERMISSIONS,
  RESULTS,
  openSettings,
} from "react-native-permissions";

import WalletImg from "../assets/addpotimages/Wallet.png";
import sunduklogo from "../assets/sunduqlogo.png";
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
  const [hasPermission, setHasPermission] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);

  // ✅ Fetch Transactions
  const fetchTransactions = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = parseJSON(storedUser);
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

  // ✅ Load Contacts
  const loadContacts = () => {
    Contacts.getAll()
      .then((contactsList) => {
        setContacts(contactsList);
        setFilteredContacts(contactsList);
      })
      .catch((err) => console.warn("Error fetching contacts", err));
  };

  // ✅ Check Permission
  const checkContactPermission = async () => {
    const permission =
      Platform.OS === "android"
        ? PERMISSIONS.ANDROID.READ_CONTACTS
        : PERMISSIONS.IOS.CONTACTS;

    const result = await check(permission);
    if (result === RESULTS.GRANTED) {
      setHasPermission(true);
      loadContacts();
    } else {
      setHasPermission(false);
    }
    setPermissionChecked(true);
  };

  // ✅ Open App Settings
  const openAppSettings = async () => {
    try {
      await openSettings(); // opens your app’s permission page directly
    } catch (error) {
      console.warn("Failed to open settings:", error);
    }
  };

  // ✅ Detect when app returns from background (after enabling permission)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextState) => {
      if (nextState === "active") {
        // App came back to foreground — recheck
        await checkContactPermission();
      }
    });
    return () => subscription.remove();
  }, []);

  // ✅ On mount
  useEffect(() => {
    checkContactPermission();
    fetchTransactions();
  }, []);

  // ✅ Search
  const handleSearch = (text) => {
    setSearchQuery(text);
    if (text.trim() === "") {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(
        (contact) =>
          contact.displayName &&
          contact.displayName.toLowerCase().includes(text.toLowerCase())
      );
      setFilteredContacts(filtered);
    }
  };

  // ✅ Avatar initials
  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(" ");
    const first = parts[0]?.[0]?.toUpperCase() || "";
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
    return first + last;
  };

  // ✅ Permission not checked yet
  if (!permissionChecked) {
    return (
      <SafeAreaView style={[styles.loadingContainer, { backgroundColor: "#fff" }]}>
        <ActivityIndicator size="large" color="#C7A348" />
      </SafeAreaView>
    );
  }

  // ✅ No permission UI
  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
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
        <View style={styles.permissionInner}>
          <Image source={sunduklogo} style={styles.permissionLogo} />
          <Text style={styles.permissionTitle}>Allow access to contacts</Text>
          <Text style={styles.permissionDesc}>
            To make payments to your contacts, please enable access in your device settings.
          </Text>
          <TouchableOpacity onPress={openAppSettings} style={styles.permissionButton}>
            <Text style={styles.permissionButtonText}>Allow to Access</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  // ✅ Main Screen
  return (
    <SafeAreaView style={styles.container}>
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

      {/* Search */}
      <View style={styles.searchBar}>
        <HugeiconsIcon icon={Search01Icon} size={24} color="#C7A348" />
        <TextInput
          placeholder="Search Contact"
          placeholderTextColor="#C7A348"
          value={searchQuery}
          onChangeText={handleSearch}
          style={{ flex: 1, color: "#C7A348", marginLeft: scale(6) }}
        />
      </View>

      {/* Transactions + Contacts */}
      <FlatList
        ListHeaderComponent={
          <>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Recent</Text>
            </View>
            {transactions.length === 0 ? (
              <Text style={styles.emptyText}>No transactions found</Text>
            ) : (
              transactions
                .slice(0, showAllTransactions ? transactions.length : 3)
                .map((item, index) => (
                  <View key={index} style={styles.transactionCard}>
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.transactionName}>{item.name}</Text>
                      <Text style={styles.transactionPhone}>{item.phone}</Text>
                    </View>
                    <Image source={WalletImg} style={styles.walletIcon} />
                  </View>
                ))
            )}
            <View style={[styles.sectionHeader, { marginTop: verticalScale(10) }]}>
              <Text style={styles.sectionTitle}>Your Contacts</Text>
            </View>
          </>
        }
        data={filteredContacts}
        keyExtractor={(item) => item.recordID}
        renderItem={({ item }) => {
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
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No contacts found</Text>}
        contentContainerStyle={{
          paddingHorizontal: scale(15),
          paddingBottom: verticalScale(50),
        }}
      />
    </SafeAreaView>
  );
};

export default HistoryScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  loadingContainer: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(13),
    elevation: 8,
  },
  title: { fontSize: RFValue(16), fontWeight: "700", color: "#C19945" },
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
  sectionTitle: { fontSize: moderateScale(18), fontWeight: "600", color: "#000" },
  viewAll: { fontSize: moderateScale(14), fontWeight: "500", color: "black" },
  transactionCard: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(10),
    alignItems: "center",
    borderColor: "rgba(193,153,69,0.3)",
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
  avatarText: { color: "#fff", fontWeight: "700", fontSize: RFValue(14) },
  transactionName: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  transactionPhone: { fontSize: RFValue(12), color: "#555" },
  transactionDate: { fontSize: RFValue(10), color: "gray" },
  amount: { fontSize: RFValue(14), fontWeight: "500", color: "black" },
  walletIcon: {
    width: scale(20),
    height: scale(20),
    resizeMode: "contain",
    marginTop: 4,
  },
  emptyText: { textAlign: "center", color: "gray", marginTop: 20 },
  contactCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.3)",
    padding: scale(12),
    marginBottom: verticalScale(10),
  },
  contactName: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  contactPhone: { fontSize: RFValue(12), color: "gray" },

  // Permission UI styles
  permissionContainer: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  permissionInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "90%",
  },
  permissionLogo: {
    width: scale(100),
    height: scale(100),
    resizeMode: "contain",
    // marginBottom: verticalScale(10),
  },
  permissionTitle: {
    fontSize: RFValue(18),
    fontWeight: "700",
    color: "#000",
    marginBottom: verticalScale(6),
  },
  permissionDesc: {
    fontSize: RFValue(13),
    color: "gray",
    textAlign: "center",
    marginHorizontal: scale(30),
    marginBottom: verticalScale(20),
  },
  permissionButton: {
    backgroundColor: "#C7A348",
    borderRadius: scale(10),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(25),
  },
  permissionButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(14),
  },
  noTransactionText: {
    marginTop: verticalScale(20),
    color: "gray",
    fontSize: RFValue(13),
  },
});
