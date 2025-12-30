import React, { useEffect, useState, useContext, useCallback } from "react";
import {
  View,
  Text,
  FlatList, // 💡 Primary list component
  StyleSheet,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  TextInput,
  Platform,
  AppState,
  RefreshControl,
  ScrollView,
  StatusBar
} from "react-native";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  Search01Icon,
  Add01Icon,
  ArrowRight02Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  MoreVerticalIcon,
  Settings01Icon,
  VolumeOffIcon,
  CancelCircleIcon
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
import axios from "axios";

import WalletImg from "../assets/addpotimages/Wallet.png";
import sunduklogo from "../assets/sunduqlogo.png";
import notyetimg from "../assets/notyet.png";

// ================== Pot Images ==================
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";
import potimg from "../assets/addpotimages/potimg.png";
import { AppContext } from "./ContextApi";  
import CommonHeader from "../Allcomponents/Reuseble componenets/CommonHeader";
import { SafeAreaView } from "react-native-safe-area-context";

// ================== Pot Mapping ==================
const potIcons = {
  car: carimg,
  home: Homeimg,
  aeroplane: aeroplaneimg,
  vacation: aeroplaneimg, // alias
  emergency: emergencyimg,
  hajj: hajjimg,
  education: eduactionimg,
  mainWallet: walletimg,
  external: userimg,
  pot: potimg
};



const HistoryScreen = () => {
  const navigation = useNavigation();
  const { BACKEND_URL } = useContext(AppContext);

  const [transactions, setTransactions] = useState([]);
  const [allTransactions, setAllTransactions] = useState([]);
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [hasPermission, setHasPermission] = useState(false);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [keyboardMode, setKeyboardMode] = useState("default");
  const [toggleText, setToggleText] = useState("123");
  const [backendUser, setBackendUser] = useState(null);
  const [mutedUser, setMutedUser] = useState(false)

  const [lastPaidMap, setLastPaidMap] = useState({}); // { "+911234567890": { amount, dateTime, ... } | null }
  const [sortedContacts, setSortedContacts] = useState([]);

  // console.log('Filtered Contacts:',filteredContacts);
  // console.log('Search Query', searchQuery);

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);

      fetchTransactions();
      if (hasPermission) loadContacts();

      return () => clearTimeout(timeout);
    }, [hasPermission])
  );



  // ================== Helper: Get icon ==================
  const getIcon = (iconName) => {
    if (!iconName) return walletimg;
    const key = iconName.toLowerCase().trim();
    return potIcons[key] || walletimg;
  };

  const fetchUserFromBackend = async (phoneNumber) => {
    console.log("Fetching user from backend for phone number:", phoneNumber);
    try {
      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/wallet`,
        // payload
        {
          phone: phoneNumber,
          requestType: 'SEARCH_CONTACTS',
        },

        {
          headers: {
            "Content-Type": "application/json",
            withCredentials: true,
          },
        }
      );

      console.log("Backend status:", response.status);
      console.log("Backend user data:", response.data);

      const data = response.data;

      console.log("Data received from backend:", data);

      if (data) {
        console.log({
          displayName: data.name,
          phoneNumbers: [{ number: phoneNumber }],
          recipientUpiId: data.recipientUpiId ?? '',
        });

        const backendContact = {
          displayName: data.name,
          phoneNumbers: [{ number: phoneNumber }],
          recipientUpiId: data.recipientUpiId ?? "",
        };

        setBackendUser(backendContact);
        setFilteredContacts([backendContact]);

        console.log('backendUser set to:', backendUser);
        console.log("backendUser:", backendUser)
        console.log("backendUser SET TO:", backendContact);
      } else {
        setBackendUser(null);
      }
    } catch (error) {
      if (error.response) {
        console.warn("Backend error:", error.response.status, error.response.data);
      } else {
        console.warn("Network or unexpected error:", error.message);
      }
      setBackendUser(null);
    }
  };



  // --- Data & Hooks ---
  const fetchAllTransactions = async () => {
    try {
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
          size: "100",
          sortBy: "dateTime",
          sortDirection: "desc",
          requestType: "FETCH_TRANSACTIONS",
        }),
      });

      const data = await res.json();
      if (res.ok && data) {
        const allTrans = data.transactionHistory || [];
        setAllTransactions(allTrans);
      }
    } catch (err) {
      console.error("Error fetching all transactions:", err);
    }
  };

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
          size: "2",
          sortBy: "dateTime",
          sortDirection: "desc",
          requestType: "FETCH_TRANSACTIONS",
        }),
      });

      const data = await res.json();
      if (res.ok && data) {
        const transactionHistory = data.transactionHistory || [];
        setTransactions(transactionHistory);
        setFilteredTransactions(transactionHistory);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      setLoading(false);
    }
  };



  function formatPhoneNumber(number) {
    if (!number) return "";
    let cleaned = number.replace(/\D+/g, ""); // remove all non-digits

    // Remove leading zeroes
    cleaned = cleaned.replace(/^0+/, "");

    // Require at least 10 digits
    if (cleaned.length < 10) return "";

    // apply +91
    return "+91" + cleaned.substring(cleaned.length - 10);
  }

function formatShortDate(dateString) {
  if (!dateString) return "—";

  const date = new Date(dateString);

  const day = date.getDate();
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  const month = monthNames[date.getMonth()];

  return `${day} ${month}`;
}


  


  // Replace your fetchLastPaid implementation with this
  const fetchLastPaid = async (receiverId) => {
    if (!receiverId) return null;

    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return null;
      console.log("this is inside of fetchLastpaiddddddddddd");

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          page: "0",
          size: "1",
          sortBy: "dateTime",
          transactionType: "DEBIT",
          sortDirection: "desc",
          paymentMethod: "PHONE_NUMBER",
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          receiverId,
        }),
      });

      const json = await res.json();
      console.log(json, 'this is jsonnnnnnnnnnnnnnnnnnnnnn');

      if (res.ok && json?.transactionHistory?.length > 0) {
        return json.transactionHistory[0];
      }
      return null;
    } catch (err) {
      console.error("Error fetching transactions for", receiverId, err);
      return null;
    }
  };


const fetchTopReceivers = async (uuid) => {
  try {
    const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uuid,
        page: "0",
        size: "50",
        sortBy: "dateTime",
        sortDirection: "desc",
        transactionType:"DEBIT",
        paymentMethod: "PHONE_NUMBER",
        requestType: "FETCH_TRANSACTIONS",
      }),
    });

    const json = await res.json();
    console.log("Top receivers response:", json);

    if (res.ok && json.transactionHistory?.length > 0) {
      return json.transactionHistory
        .map(t => formatPhoneNumber(t.toPhoneNumber))
        .filter(id => id);
    }

    return [];
  } catch (err) {
    console.error("Error fetching top receivers", err);
    return [];
  }
};

useEffect(() => {
  const run = async () => {
    setLoading(true);

    try {
      // get user uuid
      const storedUser = await AsyncStorage.getItem("userData");
      const uuid = JSON.parse(storedUser)?.uuid;
      if (!uuid) return;

      //      fetch recent receiverIds from backend (latest 10 or so)
      const ids = await fetchTopReceivers(uuid); // we'll write function below

      //      Fetch LastPaid for these ids ONLY FIRST
      const tasks = ids.map(id => fetchLastPaid(id));
      const results = await Promise.all(tasks);

      const map = {};
      results.forEach((r, i) => {
        map[ids[i]] = r;
      });
      setLastPaidMap(map);  // show immediately

    } catch (err) {
      console.log("prefetch error", err);
    } finally {
      setLoading(false);

      //      Now load contacts async
      if (hasPermission){ 
        loadContacts()
      }
    }
  };

  run();
}, [refreshing]);


// for sorting last paid to see laid paid at top
useEffect(() => {
  if (!contacts.length) return;

  const merged = contacts.map(contact => {
    const raw = contact.phoneNumbers?.[0]?.number || "";
    const receiverId = formatPhoneNumber(raw);
    const lastPaid = lastPaidMap[receiverId] || null;
    return { ...contact, lastPaid };
  });

  // 1️⃣ Contacts WITH lastPaid
  const withLastPaid = merged
    .filter(c => c.lastPaid && c.lastPaid.dateTime)
    .sort((a, b) => new Date(b.lastPaid.dateTime) - new Date(a.lastPaid.dateTime));

  // 2️⃣ Contacts WITHOUT lastPaid
  const withoutLastPaid = merged.filter(c => !c.lastPaid);

  // 3️⃣ Combine result
  setSortedContacts([...withLastPaid, ...withoutLastPaid]);
}, [contacts, lastPaidMap]);

  
  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchTransactions();
    if (hasPermission) {
      setLastPaidMap({}); // force re-fetch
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
    // (async () => {
      // await fetchTransactions();
      // await checkContactPermission();
    // })();
    fetchTransactions();
    checkContactPermission();
  }, []);

  const debouncedFilter = useCallback(
  debounce((text, contactList) => {
    const listToFilter = contactList || contacts;

    if (!text.trim()) {
      setFilteredContacts(listToFilter);
      return;
    }

    const lower = text.toLowerCase();
    const digitsOnly = text.replace(/\D/g, "");

    const filtered = listToFilter.filter(contact => {
      // Name search
      const nameMatch =
        contact.displayName?.toLowerCase().includes(lower);
      // Phone search - check ALL numbers
      const phoneMatch = contact.phoneNumbers?.some(p => {
        const phoneDigits = p.number.replace(/[^\d]/g, "");
        return phoneDigits.includes(digitsOnly);
      });
      return nameMatch || phoneMatch;
    });
    setFilteredContacts(filtered);
  }, 300),
  [contacts]
);


  const handleSearch = async (text) => {
  setSearchQuery(text);
  const normalizedText = text.toLowerCase().trim();

  if (!normalizedText) {
    setFilteredContacts(contacts);
    setFilteredTransactions(transactions);
    setBackendUser(null);
    return;
  }

  // Fetch all transactions for search if not already loaded
  if (allTransactions.length === 0) {
    await fetchAllTransactions();
  }

  // Filter contacts
  const filtered = contacts.filter((item) => {
    const name = item?.displayName?.toLowerCase() || "";
    const numbers = (item?.phoneNumbers || []).map((num) =>
      num.number.replace(/\s+/g, "")
    );

    return (
      name.includes(normalizedText) ||
      numbers.some((num) => num.includes(normalizedText))
    );
  });

  // Filter transactions based on name or phone number from ALL transactions
  const filteredTrans = allTransactions.filter((item) => {
    const isCredit = item.transactionType === "CREDIT";
    const externalLabel = isCredit ? item.fromWallet : item.toWallet;
    const phoneNumber = isCredit ? item.fromPhoneNumber : item.toPhoneNumber;
    
    const nameMatch = externalLabel?.toLowerCase().includes(normalizedText);
    const phoneMatch = phoneNumber?.toLowerCase().includes(normalizedText);
    
    return nameMatch || phoneMatch;
  });

  setFilteredContacts(filtered);
  setFilteredTransactions(filteredTrans);

  // Only backend if 10-digit exact number and no contacts found
  if (/^\d{10}$/.test(normalizedText) && filtered.length === 0) {
    fetchUserFromBackend(normalizedText);
  } else {
    setBackendUser(null);
  }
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
    <CommonHeader
  title="Pay to mobile"
  navigation={navigation}
  hideBack={false}     // back icon visible
  hideRight={true}     // default right icon hide

  rightComponent={
    <View style={{ flexDirection: "row", gap: scale(12) }}>
      <HugeiconsIcon icon={Settings01Icon} size={24} color="black" />

      <TouchableOpacity onPress={() => setMenuVisible(true)}>
        <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />
      </TouchableOpacity>
    </View>
  }
/>

  );

  const handleToggleKeyboard = () => {
    if (keyboardMode === "default") {
      setKeyboardMode("numeric");
      setToggleText("ABC");
    } else {
      setKeyboardMode("default");
      setToggleText("123");
    }
  };

  // Component for the fixed search bar
  const SearchComponent = (editable = true) => (
    <>
      {hasPermission ? (
        <View style={styles.searchBar}>
          <HugeiconsIcon icon={Search01Icon} size={22} color="#C19945" />
          <TextInput
            placeholder="Search Contacts"
            placeholderTextColor="#C19945"
            style={{ flex: 1, color: "#C19945", marginLeft: 14, fontSize: RFValue(12), fontWeight: '500', fontFamily: 'Poppins-Regular', marginTop: moderateScale(4) }}
            editable={true}
            value={searchQuery}
            onChangeText={handleSearch}
            keyboardType={keyboardMode}
          />
          <View style={styles.searchBarRight}>
            <Text style={styles.separator}>|</Text>
            <TouchableOpacity onPress={handleToggleKeyboard} style={styles.toggleButton}>
              <Text style={styles.toggleText}>{toggleText}</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <View style={styles.searchBar}>
          <HugeiconsIcon icon={Search01Icon} size={22} color="#C7A348" />
          <TextInput
            placeholder={editable ? "Search Contacts" : "Pay to Mobile"}
            placeholderTextColor="#C7A348"
            value={searchQuery}
            onChangeText={handleSearch}
            style={{ flex: 1, color: "#C7A348", marginLeft: 8 }}
            editable={true}
          />
        </View>
      )}
    </>);

  // Component for transactions list (Now designed to be SCROLLABLE via FlatList Header)
  const TransactionsListComponent = (
    <View style={styles.recentContainer2}>
      <View style={styles.recentHeader}>
        <Text style={styles.sectionTitle}>Recent</Text>
        <Text style={styles.viewAll} onPress={() => { navigation.navigate("PhoneTransactionHistory") }}>View All</Text>
      </View>
      {(searchQuery ? filteredTransactions : transactions).length === 0 ? (
        <View style={styles.noTransaction}>
          <Image source={notyetimg} style={styles.noTransImg} />
          <Text style={styles.noTransactionText}>
            {searchQuery ? `No transactions found for "${searchQuery}"` : "You don't have Recent transaction yet"}
          </Text>
        </View>
      ) : (
        (searchQuery ? filteredTransactions : transactions).map((item, index) => {

          const isCredit = item.transactionType === "CREDIT";
          const topLine = isCredit ? "Received From" : "Paid To";

          // Use backend icons directly
          const externalLabel = isCredit ? item.fromWallet : item.toWallet;
          const selfLabel = isCredit ? item.toWallet : item.fromWallet;
          const number = isCredit ? item.fromPhoneNumber : item.toPhoneNumber
          const externalIcon = getIcon(isCredit ? item.fromWalletIcon : item.toWalletIcon);
          const selfIcon = getIcon(isCredit ? item.toWalletIcon : item.fromWalletIcon);

          // Check status (assume backend sends item.status = "FAILED" or "SUCCESS")
          const isFailed = item.status === "FAILED";

          //   Decide payment method text
          let paymentText = null

          if (item.transactionLevel === "EXTERNAL") {
            if (item.paymentMethod == "PHONE_NUMBER") {
              paymentText = "Mobile"
            } else if (item.paymentMethod == "CARD") {
              paymentText = "Card"
            } else {
              paymentText = item.paymentMethod
            }
          } else {
            paymentText = "Internal"
          }

          const handlePress = () => {
            const walletId = item.toWalletId || item.fromWalletId;

            console.log("Navigating to details with Paytomobiletrancationhistory:", {
              status: item.status,
              walletId: walletId,
              sourceId: item.fromWalletId,
              targetId: item.toWalletId,
              transactionGroupId: item.transactionId,
            });

            navigation.navigate('TransactionDetailsScreenUser', {
              data: {
                name: externalLabel || "Unknown",
                walletId: item.toWalletId || item.fromWalletId,
                amount: item.amount,
                date: item.dateTime,
                transactionGroupId: item.transactionId,
                moneytransfertype: topLine,
                paymentMethod: paymentText,
                leftsideLabel: externalLabel,
                leftsideImage: externalIcon,
                leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
                rightsideLabel: selfLabel,
                rightsideImage: selfIcon,
                rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
              },
              pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
              status: item.status === "FAILED" ? "failed" : "success",
              cameFromHome: null,
            });

          };


          return (
            <TouchableOpacity key={index} style={styles.card} onPress={handlePress}>
              {/* Left Big Icon */}
              <View style={styles.avatarSmall}>
                <Text style={styles.avatarText}>{getInitials(externalLabel)}</Text>
              </View>

              {/* Middle Info */}
              <View style={{ flex: 1 }}>
                <Text style={styles.description}>{isCredit ? `Received on ${item.date.slice(0, 6)} 2025` : `Paid on ${item.date.slice(0, 6)} 2025 `}</Text>
                <Text
                  style={{
                    fontWeight: "500",
                    fontSize: RFValue(12),
                    color: "#333",
                  }}
                >
                  {externalLabel || "Unknown"}
                </Text>
                <Text>{number}</Text>
              </View>

              {/* Right Side */}
              <View style={{ alignItems: "flex-end" }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={styles.amount}>
                    <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
                    {Number(item.amount || 0).toLocaleString()}
                  </Text>
                  {isFailed ? "" :
                    <HugeiconsIcon
                      icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                      size={scale(20)}
                      color={isCredit ? "green" : "red"}
                    />
                  }
                </View>

                {/* Show self label */}
                {selfLabel ? (
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      // marginTop: verticalScale(4),
                    }}
                  >
                    <Text
                      style={{
                        fontSize: RFValue(10),
                        color: "rgba(0, 0, 0, 0.46)",
                        fontWeight: "400",
                        marginRight: scale(4),
                      }}
                    >
                      {selfLabel}
                    </Text>
                    <Image
                      source={selfIcon}
                      style={{ width: scale(24), height: scale(24) }}
                    />
                  </View>
                ) : null}

                {mutedUser && (
                <View style={{marginRight:scale(4)}}>
                  <HugeiconsIcon icon={VolumeOffIcon} color='#C19945' size={moderateScale(16)} strokeWidth={2} />
                  </View>
                )} 


                {/* Show Failed tag if transaction failed */}
                {isFailed && (
                  <View
                    style={{
                      color: "red",
                      fontSize: RFValue(10),
                      fontWeight: "700",
                      marginTop: 4,
                      flexDirection: "row",
                      gap: scale(4)
                    }}
                  >
                    <Text style={{
                      color: "red",
                      fontSize: RFValue(10),
                      fontWeight: "700",
                      marginTop: 4,
                      flexDirection: "row",
                      gap: scale(5)
                    }} >
                      Failed
                    </Text>
                    <View style={{
                      color: "red",
                      fontSize: RFValue(10),
                      fontWeight: "700",
                      marginTop: 4,
                      flexDirection: "row",
                      gap: scale(5)
                    }}>

                      <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
                    </View>
                  </View>

                )}
              </View>
            </TouchableOpacity>
          )
        })
      )}
    </View>
  );

  // Highlight matching letters/numbers in golden color
  const highlightText = (text, searchTerm) => {
    if (!searchTerm.trim()) return text;

    const regex = new RegExp(`(${searchTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, index) => {
      if (part.toLowerCase() === searchTerm.toLowerCase()) {
        return (
          <Text key={index} style={styles.goldenText}>
            {part}
          </Text>
        );
      }
      return part;
    });
  };

  // Component to render individual contact row for FlatList

  const renderContactCard = ({ item }) => {
    const rawPhone = item.phoneNumbers?.[0]?.number || "";
    const receiverId = formatPhoneNumber(rawPhone);
    const lastPaid = lastPaidMap[receiverId]; // lastPaidMap is a state object
    console.log(lastPaid, 'this is last paidddddddddd');
    console.log(lastPaidMap, 'this is last paid imageeeeeeeeee');

    return (
      <TouchableOpacity key={item.recordID} style={styles.contactCard}
        onPress={() => {
          const phone = item.phoneNumbers?.[0]?.number || "";
          const normalizedPhone = phone.replace(/\s+/g, ""); // remove spaces
          const contactToSend = {
            ...item,
            recipientUpiId: item.recipientUpiId ?? "",
          };

          navigation.navigate("ChatTransactionScreen", { contact: contactToSend, isNewContact: false, setMutedUser });
        }}

      >
        <View style={styles.avatarSmall}>
          <Text style={styles.avatarText}>{getInitials(item.displayName)}</Text>
        </View>
        <View style={{ flex: 1 }}>
          {lastPaid && (<Text style={styles.contactPhone}>Last Paid <Text style={styles.lastPaidText}><Text style={styles.AED}>AED</Text>{lastPaid.amount ? lastPaid.amount : "—"}</Text> on {formatShortDate(lastPaid?.dateTime)}</Text>)}
          <Text style={styles.contactName}>{highlightText(item.displayName, searchQuery)}</Text>
          {item.phoneNumbers[0] && (
            <Text style={styles.contactPhone}>{highlightText(item.phoneNumbers[0].number, searchQuery)}</Text>
          )}
        </View>


        <TouchableOpacity style={styles.arrowButton}>
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            size={24}
            color="#C7A348"
          />
        </TouchableOpacity>
      </TouchableOpacity>
    )
  }

  // Component to combine Recent Transactions and Contacts Header for the FlatList
  const ListHeader = (
    <>
      {/* 3. SCROLLABLE RECENT TRANSACTIONS (Now part of the FlatList Header) */}
      {TransactionsListComponent}

      {/* Contacts Header (Now part of the FlatList Header) */}
      <View style={{ paddingHorizontal: scale(1), marginTop: verticalScale(15) }}>
        <Text style={styles.sectionTitle}>{backendUser ? "Search Result" : "Your Contacts"}</Text>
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

  {/* If permission denied and user search any contact  */ }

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
              <View style={{flexDirection:'row', alignItems:'center',justifyContent:'space-between',width:"100%"}}>
              <Text style={styles.sectionTitle}>{backendUser ? "Search results" : "Recent"}</Text>
              <Text style={styles.viewAll} onPress={() => { navigation.navigate("PhoneTransactionHistory") }}>View All</Text>
              </View>
            </View>

            {backendUser ? (
              <TouchableOpacity key="backend-user" style={{ marginBottom: verticalScale(10) }}
                onPress={() =>
                  navigation.navigate("ChatTransactionScreen", { contact: backendUser, isNewContact: true, setMutedUser })
                }
              >
                <View style={styles.contactCard}>
                  <View style={styles.avatarSmall}>
                    <Text style={styles.avatarText}>{getInitials(backendUser.displayName)}</Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <View style={styles.badgeContainer}>
                      <Text style={styles.badgeText}>{backendUser.recipientUpiId && backendUser.recipientUpiId.trim() !== ''
                        ? 'New Contact'
                        : 'No UPI'}
                      </Text>
                    </View>
                    <Text style={styles.contactName}>
                      {highlightText(backendUser.displayName, searchQuery)}
                    </Text>
                    {backendUser.phoneNumbers[0] && (
                      <Text style={styles.contactPhone}>
                        {highlightText(backendUser.phoneNumbers[0].number, searchQuery)}
                      </Text>
                    )}
                  </View>
                  <TouchableOpacity style={styles.arrowButton}>
                    <HugeiconsIcon
                      icon={ArrowRight02Icon}
                      size={24}
                      color="#C19945"
                    />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ) : (
              (searchQuery ? filteredTransactions : transactions).length === 0 ? (
                <View style={styles.noTransaction}>
                  <Image source={notyetimg} style={styles.noTransImg} />
                  <Text style={styles.noTransactionText}>
                    {searchQuery ? `No transactions found for "${searchQuery}"` : "You don't have Recent transaction yet"}
                  </Text>
                </View>
              ) : (
                (searchQuery ? filteredTransactions : transactions).map((item, index) => {

                  const isCredit = item.transactionType === "CREDIT";
                  const topLine = isCredit ? "Received From" : "Paid To";

                  // Use backend icons directly
                  const externalLabel = isCredit ? item.fromWallet : item.toWallet;
                  const selfLabel = isCredit ? item.toWallet : item.fromWallet;

                  const externalIcon = getIcon(isCredit ? item.fromWalletIcon : item.toWalletIcon);
                  const selfIcon = getIcon(isCredit ? item.toWalletIcon : item.fromWalletIcon);

                  // Check status (assume backend sends item.status = "FAILED" or "SUCCESS")
                  const isFailed = item.status === "FAILED";

                  //   Decide payment method text
                  let paymentText = null

                  if (item.transactionLevel === "EXTERNAL") {
                    if (item.paymentMethod == "PHONE_NUMBER") {
                      paymentText = "Mobile"
                    } else if (item.paymentMethod == "CARD") {
                      paymentText = "Card"
                    } else {
                      paymentText = item.paymentMethod
                    }
                  } else {
                    paymentText = "Internal"
                  }

                  const handlePress = () => {
                    const walletId = item.toWalletId || item.fromWalletId;

                    console.log("Navigating to details with Paytomobiletrancationhistory:", {
                      status: item.status,
                      walletId: walletId,
                      sourceId: item.fromWalletId,
                      targetId: item.toWalletId,
                      transactionGroupId: item.transactionId,
                    });

                    navigation.navigate('TransactionDetailsScreen', {
                      data: {
                        name: externalLabel || "Unknown",
                        walletId: item.toWalletId || item.fromWalletId,
                        amount: item.amount,
                        date: item.dateTime,
                        transactionGroupId: item.transactionId,
                        moneytransfertype: topLine,
                        paymentMethod: paymentText,
                        leftsideLabel: externalLabel,
                        leftsideImage: externalIcon,
                        leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
                        rightsideLabel: selfLabel,
                        rightsideImage: selfIcon,
                        rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
                      },
                      pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
                      status: item.status === "FAILED" ? "failed" : "success",
                      cameFromHome: null,
                    });

                  };


                  return (
                    <TouchableOpacity key={index} style={styles.card} onPress={handlePress}>
                      {/* Left Big Icon */}
                      <View style={styles.avatarSmall}>
                        <Text style={styles.avatarText}>{getInitials(externalLabel)}</Text>
                      </View>

                      {/* Middle Info */}
                      <View style={{ flex: 1 }}>
                        <Text style={styles.description}>{isCredit ? `Received on ${item.date.slice(0, 6)} 2025` : `Paid on ${item.date.slice(0, 6)} 2025 `}</Text>
                        <Text
                          style={{
                            fontWeight: "700",
                            fontSize: RFValue(12),
                            color: "#333",
                          }}
                        >
                          {externalLabel || "Unknown"}
                        </Text>
                        <Text>686886868</Text>
                      </View>

                      {/* Right Side */}
                      <View style={{ alignItems: "flex-end" }}>
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                          <Text style={styles.amount}>
                            <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
                            {Number(item.amount || 0).toLocaleString()}
                          </Text>
                          {isFailed ? "" :
                            <HugeiconsIcon
                              icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                              size={scale(20)}
                              color={isCredit ? "green" : "red"}
                            />
                          }
                        </View>

                        {/* Show self label */}
                        {selfLabel ? (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              marginTop: 4,
                            }}
                          >
                            <Text
                              style={{
                                fontSize: RFValue(10),
                                color: "rgba(0, 0, 0, 0.46)",
                                fontWeight: "400",
                                marginRight: 4,
                              }}
                            >
                              {selfLabel}
                            </Text>
                            <Image
                              source={selfIcon}
                              style={{ width: scale(24), height: scale(24) }}
                            />
                          </View>
                        ) : null}


                        {/* Show Failed tag if transaction failed */}
                        {isFailed && (
                          <View
                            style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginTop: 4,
                              flexDirection: "row",
                              gap: scale(4)
                            }}
                          >
                            <Text style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginTop: 4,
                              flexDirection: "row",
                              gap: scale(5)
                            }} >
                              Failed
                            </Text>
                            <View style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginTop: 4,
                              flexDirection: "row",
                              gap: scale(5)
                            }}>

                              <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
                            </View>
                          </View>

                        )}
                      </View>
                    </TouchableOpacity>
                  )
                })
              )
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

  //  this is for top last paid
const listData = searchQuery
  ? filteredContacts                
  : sortedContacts.length > 0
    ? sortedContacts                 
    : filteredContacts;     


  // ⭐ PERMISSION GRANTED LAYOUT (FIXED HEADER & SEARCH, SCROLLABLE REST)
  return (
    <SafeAreaView style={styles.container}>
      {/* 1. FIXED HEADER */}
      {HeaderComponent}
      {/* 2. FIXED SEARCH BAR */}
      {SearchComponent(true)}

      {/* 3. SCROLLABLE CONTENT (FlatList takes up remaining space) */}
      <View style={{ flex: 1, paddingHorizontal: scale(15) }}>
        {backendUser ? (
          <>
          {ListHeader}
          <TouchableOpacity key="backend-user" style={{ marginBottom: verticalScale(10) }}
            onPress={() =>
              navigation.navigate("ChatTransactionScreen", { contact: backendUser, isNewContact: true })
            }
          >
            <View style={styles.contactCard}>
              <View style={styles.avatarSmall}>
                <Text style={styles.avatarText}>{getInitials(backendUser.displayName)}</Text>
              </View>
              <View style={styles.contactInfo}>
                <View style={styles.badgeContainer}>
                  <Text style={styles.badgeText}>{backendUser.recipientUpiId && backendUser.recipientUpiId.trim() !== ''
                    ? 'New Contact'
                    : 'No UPI'}
                  </Text>
                </View>
                <Text style={styles.contactName}>
                  {highlightText(backendUser.displayName, searchQuery)}
                </Text>
                {backendUser.phoneNumbers[0] && (
                  <Text style={styles.contactPhone}>
                    {highlightText(backendUser.phoneNumbers[0].number, searchQuery)}
                  </Text>
                )}
              </View>
              <TouchableOpacity style={styles.arrowButton}>
                <HugeiconsIcon
                  icon={ArrowRight02Icon}
                  size={24}
                  color="#C19945"
                />
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
          </>
        ) : (
          filteredContacts.length === 0 && contacts.length > 0 ? (
            // Display No Contacts Message, but still render the ListHeader to show Recent Transactions
            <ScrollView
              contentContainerStyle={{ paddingBottom: verticalScale(100) }}
              refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
            >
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
              data={listData}
              keyExtractor={(item) => item.recordID}
              renderItem={renderContactCard}
              // THIS MAKES THE RECENT TRANSACTIONS SCROLL WITH THE CONTACTS
              ListHeaderComponent={ListHeader}
              contentContainerStyle={{ paddingBottom: verticalScale(100) }}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              showsVerticalScrollIndicator={false} //   hides scrollbar
            />
          )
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
    marginBottom: verticalScale(15),
    marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    paddingLeft: moderateScale(10),
    backgroundColor: "#fff",

    ...Platform.select({
      ios: {
        shadowColor: "gray",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "500",
    color: "#C19945",
  },
  searchBar: {
    width: "90%",
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: moderateScale(12),
    paddingHorizontal: moderateScale(12),
    marginVertical: verticalScale(6),
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    height: verticalScale(45),
  },
  searchBarRight: {
    flexDirection: 'row',
    alignItems: 'center',
    marginLeft: moderateScale(8),
  },
  separator: {
    fontWeight: '500',
    color: '#C19945',
    fontSize: RFValue(14),
    marginRight: moderateScale(8),
  },
  toggleButton: {
    paddingVertical: verticalScale(2),
    paddingHorizontal: moderateScale(4),
  },
  toggleText: {
    fontWeight: '600',
    color: '#C19945',
    fontSize: RFValue(14),
  },
  goldenText: {
    color: '#C19945',
    fontWeight: '600',
  },
  sectionTitle: { fontSize: moderateScale(20), fontWeight: "500", color: "#000", },
  viewAll: { fontSize: RFValue(12), fontWeight: "500", color: "black" },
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
    width: scale(50),
    height: scale(50),
    borderRadius: scale(40),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(14), marginTop: moderateScale(4) },
  transactionName: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  transactionPhone: { fontSize: RFValue(12), color: "#555" },
  transactionDate: { fontSize: RFValue(10), color: "#888", marginBottom: scale(2) },
  amount: {
    fontSize: RFValue(13),
    fontWeight: "600",
    color: "#000",
  },
  walletIcon: { width: scale(20), height: scale(20), resizeMode: "contain", marginTop: 4 },
  // contactCard: {
  //   flexDirection: "row",
  //   alignItems: "center",
  //   backgroundColor: "#fff",
  //   borderRadius: scale(12),
  //   borderWidth: 1,
  //   borderColor: "rgba(193,153,69,0.3)",
  //   padding: scale(12),
  //   marginBottom: verticalScale(10),
  // },
  // contactName: { fontSize: RFValue(14), fontWeight: "600", color: "#000" },
  // contactPhone: { fontSize: RFValue(12), color: "gray" },
  AED: { fontSize: RFValue(9), color: "gray" },
  permissionInner: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "90%",
    alignSelf: 'center',
  },
  permissionLogo: { width: scale(84), height: scale(84), resizeMode: "contain", marginBottom: verticalScale(20) },
  permissionDesc: { fontSize: RFValue(17), color: "rgba(0, 0, 0, 0.46)", textAlign: "center", fontWeight: "400", marginHorizontal: scale(10), marginBottom: verticalScale(15) },
  permissionButton: { backgroundColor: "#C7A348", borderRadius: scale(4), paddingVertical: verticalScale(6), paddingHorizontal: scale(55) },
  permissionButtonText: { color: "#fff", fontWeight: "600", fontSize: RFValue(15) },
  recentContainer: { paddingHorizontal: scale(5), width: "95%" }, // Reduced padding here, as it's now inside a View with paddingHorizontal: 15
  recentContainer2: { paddingHorizontal: scale(5) },
  recentHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: verticalScale(4), marginTop: verticalScale(10) },
  noTransactionText: { textAlign: "center", color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(14), lineHeight: verticalScale(18), marginTop: verticalScale(8), fontWeight: "500", alignSelf: "center", width: "90%" },
  noTransaction: { justifyContent: "center", alignItems: "center", marginTop: verticalScale(20), },
  noTransImg: { width: scale(50), height: scale(50), resizeMode: "contain", marginBottom: verticalScale(0) },
  stickyButton: { position: "absolute", bottom: verticalScale(40), right: scale(20), backgroundColor: "#C7A348", borderRadius: scale(8), paddingVertical: verticalScale(10), paddingHorizontal: scale(12), flexDirection: "row", alignItems: "center", zIndex: 1000 },
  newPaymentText: { color: "#fff", fontWeight: "600", fontSize: RFValue(12) },
  walletText: { fontSize: RFValue(10), color: "#777" },
  lastPaidText: {
    color: "#C7A348",
    fontSize: RFValue(15),
    marginTop: verticalScale(2),
    fontWeight: 700,
  },
  arrowButton: {
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(8),
  },

  card: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(4),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    shadowRadius: 4,
  },
  leftIconWrapper: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
  },
  icon: {
    width: scale(40),
    height: scale(40),
    resizeMode: "contain",
  },
  description: {
    fontSize: RFValue(10),
    color: "rgba(0, 0, 0, 0.46)",
  },

  // backend user card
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
  contactInfo: {
    flex: 1,
    marginLeft: scale(12),
  },
  arrowButton: {
    padding: scale(4),
    marginLeft: scale(8),
  },
  avatarSmall: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(40),
    backgroundColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(6),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(14), marginTop: moderateScale(4) },
  contactName: { fontSize: RFValue(14), fontWeight: "500", color: "#000" },
  contactPhone: { fontSize: RFValue(12), color: "gray" },
  noContactsContainer: { justifyContent: "center", alignItems: "center", marginTop: verticalScale(50) },
  noContactsText: { textAlign: "center", color: "rgba(0, 0, 0, 0.46)", fontSize: RFValue(14), fontWeight: "500" },
  loaderContainer: { justifyContent: "center", alignItems: "center", paddingVertical: verticalScale(20) },
  searchingText: { textAlign: "center", color: "#C19945", fontSize: RFValue(14), fontWeight: "500", marginTop: verticalScale(10) },
  badgeContainer: {
    borderWidth: 1,
    borderColor: "#C19945",
    borderTopLeftRadius: 11,
    borderBottomRightRadius: 12,
    borderTopRightRadius: 12,
    // paddingVertical: 2,
    paddingHorizontal: 4,
    alignSelf: "flex-start",
  },
  badgeText: {
    color: "#C9A550", // gold text
    fontWeight: "500",
    fontSize: RFValue(8),
  },
});