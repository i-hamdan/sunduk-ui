import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  FlatList, // 💡 Primary list component
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  SafeAreaView,
  TextInput,
  Platform,
  AppState,
  RefreshControl,
  ScrollView,
} from "react-native";

import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  Search01Icon,
  Add01Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { RFValue } from "react-native-responsive-fontsize";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import Contacts from "react-native-contacts";
import {
  check,
  PERMISSIONS,
  RESULTS,
  openSettings,
} from "react-native-permissions";
import { debounce } from 'lodash'; 

import WalletImg from "../assets/addpotimages/Wallet.png";
import sunduklogo from "../assets/sunduqlogo.png";
import notyetimg from "../assets/notyet.png";
import { AppContext } from "./ContextApi";

const HistoryScreen = () => {
  const navigation = useNavigation();
  const { BACKEND_URL } = useContext(AppContext);

  const [transactions, setTransactions] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasPermission, setHasPermission] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  // --- Data & Hooks ---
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
          uuid,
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

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTransactions();
    if (hasPermission) {
      loadContacts();
    }
    setRefreshing(false);
  }, [hasPermission]);

  const loadContacts = () => {
    Contacts.getAll()
      .then((contactsList) => {
        const lightContacts = contactsList
          .filter(contact => contact.displayName && contact.phoneNumbers && contact.phoneNumbers.length > 0)
          .map(contact => ({
            recordID: contact.recordID,
            displayName: contact.displayName,
            phoneNumbers: contact.phoneNumbers,
          }));

        setContacts(lightContacts);
        if (searchQuery) {
            handleSearch(searchQuery, lightContacts);
        } else {
            setFilteredContacts(lightContacts);
        }
      })
      .catch((err) => console.warn("Error fetching contacts", err));
  };

  const checkContactPermission = async () => {
    const permission =
      Platform.OS === "android"
        ? PERMISSIONS.ANDROID.READ_CONTACTS
        : PERMISSIONS.IOS.CONTACTS;

    const result = await check(permission);
    if (result === RESULTS.GRANTED) {
      setHasPermission(true);
      setTimeout(() => loadContacts(), 100);
    } else {
      setHasPermission(false);
    }
    setPermissionChecked(true);
  };

  const openAppSettings = async () => {
    try {
      await openSettings();
    } catch (error) {
      console.warn("Failed to open settings:", error);
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextState) => {
      if (nextState === "active") {
        await checkContactPermission();
      }
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    (async () => {
      await fetchTransactions();
      await checkContactPermission();
    })();
  }, []);
  
  const debouncedFilter = useCallback(
    debounce((text, contactList) => {
      const listToFilter = contactList || contacts;
      if (text.trim() === "") {
        setFilteredContacts(listToFilter);
      } else {
        const lowerCaseText = text.toLowerCase();
        const filtered = listToFilter.filter((contact) =>
          contact.displayName.toLowerCase().includes(lowerCaseText)
        );
        setFilteredContacts(filtered);
      }
    }, 300), 
    [contacts]````````
  );

  const handleSearch = (text, contactList) => {
    setSearchQuery(text);
    debouncedFilter(text, contactList);
  };

  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(" ");
    const first = parts[0]?.[0]?.toUpperCase() || "";
    const last =
      parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
    return first + last;
  };
  
  // --- UI Component Blocks ---

  // Component for the fixed header
  const HeaderComponent = (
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
  );

  // Component for the fixed search bar
  const SearchComponent = (editable = true) => (
    <View style={styles.searchBar}>
      <HugeiconsIcon icon={Search01Icon} size={22} color="#C7A348" />
      <TextInput
        placeholder={editable ? "Search Contacts" : "Pay to Mobile"}
        placeholderTextColor="#C7A348"
        value={searchQuery}
        onChangeText={handleSearch}
        style={{ flex: 1, color: "#C7A348", marginLeft: 8 }}
        editable={editable}
      />
    </View>
  );

  // Component for transactions list (Now designed to be SCROLLABLE via FlatList Header)
  const TransactionsListComponent = (
  <View style={styles.recentContainer}>
    <View style={styles.recentHeader}>
      <Text style={styles.sectionTitle}>Recent</Text>
      {transactions.length > 0 && <Text style={styles.viewAll}>View All</Text>}
    </View>

    {transactions && transactions.length > 0 ? (
      transactions.slice(0, 2).map((item, index) => (
        <View key={index} style={styles.transactionCard}>
          {/* Left Avatar */}
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
          </View>

          {/* Middle Section */}
          <View style={styles.transactionInfo}>
            <Text style={styles.transactionName}>{item.name || "Unknown"}</Text>
            <Text style={styles.transactionPhone}>{item.phone || "N/A"}</Text>
            <Text style={styles.transactionDate}>
              Paid on {item.date || "20 July 2025"}
            </Text>
          </View>

          {/* Right Section */}
          <View style={styles.transactionRight}>
            <Text style={styles.amount}>AED {item.amount || "0.00"}</Text>
            <View style={styles.walletRow}>
              <Text style={styles.walletText}>My Wallet </Text>
              <Image source={WalletImg} style={styles.walletIcon} />
            </View>
          </View>
        </View>
      ))
    ) : (
      <View style={styles.noTransaction}>
        <Image source={notyetimg} style={styles.noTransImg} />
        <Text style={styles.noTransactionText}>
          You don’t have Recent transaction yet
        </Text>
      </View>
    )}
  </View>
);




  // Component to render individual contact row for FlatList
  const renderContactCard = ({ item }) => (
    <View key={item.recordID} style={styles.contactCard}>
      <View style={styles.avatarSmall}>
        <Text style={styles.avatarText}>{getInitials(item.displayName)}</Text>
      </View>
      <View>
        <Text style={styles.contactName}>{item.displayName}</Text>
        {item.phoneNumbers[0] && (
          <Text style={styles.contactPhone}>{item.phoneNumbers[0].number}</Text>
        )}
      </View>
    </View>
  );
  
  // Component to combine Recent Transactions and Contacts Header for the FlatList
  const ListHeader = (
    <>
      {/* 3. SCROLLABLE RECENT TRANSACTIONS (Now part of the FlatList Header) */}
      {TransactionsListComponent}

      {/* Contacts Header (Now part of the FlatList Header) */}
      <View style={{ paddingHorizontal: scale(1), marginTop: verticalScale(15) }}>
        <Text style={styles.sectionTitle}>Your Contacts</Text>
      </View>
    </>
  );


  // --- Main Render Logic ---

  if (!permissionChecked) {
    return (
      <SafeAreaView
        style={[styles.loadingContainer, { backgroundColor: "#fff" }]}
      >
        <ActivityIndicator size="large" color="#C7A348" />
      </SafeAreaView>
    );
  }

  // Permission Denied UI (ScrollView for full screen layout)
  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ flexGrow: 1, alignItems: "center", paddingBottom: verticalScale(100) }}> 
          {HeaderComponent}
          {SearchComponent(false)}

          <View style={styles.permissionInner}>
            <Image source={sunduklogo} style={styles.permissionLogo} />
            <Text style={styles.permissionDesc}>
              Add Your Contact to Sunduk before sending money from mobile
            </Text>
            <TouchableOpacity
              onPress={openAppSettings}
              style={styles.permissionButton}
            >
              <Text style={styles.permissionButtonText}>Allow to Access</Text>
            </TouchableOpacity>
          </View>

          {/* Transactions (Still visible in No Permission state, but scrollable with the content) */}
          <View style={styles.recentContainer}>
  <View style={styles.recentHeader}>
    <Text style={styles.sectionTitle}>Recent</Text>
    {transactions.length > 0 && <Text style={styles.viewAll}>View All</Text>}
  </View>

  {transactions && transactions.length > 0 ? (
    transactions.slice(0, 2).map((item, index) => (
      <View key={index} style={styles.transactionCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{getInitials(item.name)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.transactionDate}>
            Paid on {item.date || "20 July 2025"}
          </Text>
          <Text style={styles.transactionName}>{item.name}</Text>
          <Text style={styles.transactionPhone}>{item.phone}</Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={styles.amount}>AED {item.amount || "280"}</Text>
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <Text style={styles.walletText}>My Wallet </Text>
            <Image source={WalletImg} style={styles.walletIcon} />
          </View>
        </View>
      </View>
    ))
  ) : (
    <View style={styles.noTransaction}>
      <Image source={notyetimg} style={styles.noTransImg} />
      <Text style={styles.noTransactionText}>
        You don’t have Recent transaction yet
      </Text>
    </View>
  )}
</View>

        </ScrollView>

        <TouchableOpacity style={styles.stickyButton}
        onPress={() => navigation.navigate('NewPayment')}
        >
          <View style={{ flexDirection: "row", alignItems: "center" }}>
            <HugeiconsIcon
              icon={Add01Icon}
              size={30}
              color="#fff"
              strokeWidth={2.5}
            />
            <Text style={styles.newPaymentText}> New Payments</Text>
          </View>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  // ⭐ PERMISSION GRANTED LAYOUT (FIXED HEADER & SEARCH, SCROLLABLE REST)
  return (
    <SafeAreaView style={styles.container}>
      {/* 1. FIXED HEADER */}
      {HeaderComponent}
      {/* 2. FIXED SEARCH BAR */}
      {SearchComponent(true)}
      
      {/* 3. SCROLLABLE CONTENT (FlatList takes up remaining space) */}
      <View style={{ flex: 1, paddingHorizontal: scale(15) }}>
        {filteredContacts.length === 0 && contacts.length > 0 ? (
            // Display No Contacts Message, but still render the ListHeader to show Recent Transactions
            <ScrollView 
                contentContainerStyle={{ paddingBottom: verticalScale(100) }}
                refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
                {ListHeader} 
                <View style={styles.noTransaction}>
                    <Text style={styles.noTransactionText}>
                        {searchQuery.length > 0 
                            ? `No contacts found for "${searchQuery}"`
                            : "No contacts available"
                        }
                    </Text>
                </View>
            </ScrollView>
        ) : (
            <FlatList
                data={filteredContacts}
                keyExtractor={(item) => item.recordID}
                renderItem={renderContactCard}
                // THIS MAKES THE RECENT TRANSACTIONS SCROLL WITH THE CONTACTS
                ListHeaderComponent={ListHeader} 
                contentContainerStyle={{ paddingBottom: verticalScale(100) }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
                }
            />
        )}
      </View>


      {/* Sticky Button (Position Absolute) */}
      <TouchableOpacity style={styles.stickyButton}
      onPress={() => navigation.navigate('NewPayment')}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <HugeiconsIcon icon={Add01Icon} size={30} color="#fff" strokeWidth={2.5} />
          <Text style={styles.newPaymentText}> New Payments</Text>
        </View>
      </TouchableOpacity>
    </SafeAreaView>
  );
};

export default HistoryScreen;

// --- Styles (Unchanged) ---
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
    ...Platform.select({
      ios: {
        zIndex: 10,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 1,
      },
      android: { elevation: 3 },
    }),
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
    backgroundColor: "#fff",
    ...Platform.select({
      ios: {
        zIndex: 9,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 0.5,
      },
      android: { elevation: 2 },
    }),
  },

  sectionTitle: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "#000",
    marginBottom: scale(10),
  },

  viewAll: {
    fontSize: moderateScale(14),
    fontWeight: "400",
    color: "black",
  },

  // CLEAN & FULL-WIDTH TRANSACTION CARD
  transactionCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: scale(14),
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(15),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.25)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 1,
    // elevation: 1,
    width: "95%",
  },

  transactionInfo: {
    flex: 1,
    marginHorizontal: scale(10),
  },

  transactionRight: {
    alignItems: "flex-end",
    justifyContent: "center",
    minWidth: scale(80),
  },

  walletRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: verticalScale(3),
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

  transactionName: {
    fontSize: RFValue(14),
    fontWeight: "600",
    color: "#000",
  },

  transactionPhone: {
    fontSize: RFValue(12),
    color: "#666",
    marginTop: verticalScale(2),
  },

  transactionDate: {
    fontSize: RFValue(10),
    color: "#999",
    marginTop: verticalScale(2),
  },

  amount: {
    fontSize: RFValue(14),
    fontWeight: "600",
    color: "#000",
  },

  walletText: { fontSize: RFValue(10), color: "#777" },

  walletIcon: {
    width: scale(20),
    height: scale(20),
    resizeMode: "contain",
    marginLeft: 4,
  },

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

  permissionInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "90%",
    alignSelf: "center",
  },

  permissionLogo: {
    width: scale(84),
    height: scale(84),
    resizeMode: "contain",
    marginBottom: verticalScale(20),
  },

  permissionDesc: {
    fontSize: RFValue(17),
    color: "rgba(0, 0, 0, 0.46)",
    textAlign: "center",
    fontWeight: "400",
    marginHorizontal: scale(10),
    marginBottom: verticalScale(15),
  },

  permissionButton: {
    backgroundColor: "#C7A348",
    borderRadius: scale(4),
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(55),
  },

  permissionButtonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(15),
  },

  noTransactionText: {
    textAlign: "center",
    color: "rgba(0, 0, 0, 0.46)",
    fontSize: RFValue(14),
    lineHeight: verticalScale(18),
    marginTop: verticalScale(8),
    fontWeight: "500",
    alignSelf: "center",
    width: "90%",
  },

  recentContainer: { paddingHorizontal: scale(5) },
  recentHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
    marginTop: verticalScale(15),
  },

  noTransaction: {
    justifyContent: "center",
    alignItems: "center",
    marginTop: verticalScale(20),
  },

  noTransImg: {
    width: scale(50),
    height: scale(50),
    resizeMode: "contain",
    marginBottom: verticalScale(0),
  },

  stickyButton: {
    position: "absolute",
    bottom: verticalScale(40),
    right: scale(20),
    backgroundColor: "#C7A348",
    borderRadius: scale(8),
    paddingVertical: verticalScale(10),
    paddingHorizontal: scale(12),
    flexDirection: "row",
    alignItems: "center",
    zIndex: 1000,
  },

  newPaymentText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(12),
  },
});
