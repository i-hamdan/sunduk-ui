import React, { useEffect, useState, useContext } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  Platform,
  ActivityIndicator,
} from "react-native";
import axios from "axios";

import { useNavigation } from "@react-navigation/native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  ArrowRight01Icon,
  ArrowRight02Icon,
  MessageQuestionIcon,
  Search01Icon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import Contacts from "react-native-contacts";
import { AppContext } from "./ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";
import { PERMISSIONS, RESULTS, check } from 'react-native-permissions';

const NewPayToMobile = () => {
  const navigation = useNavigation();
  const [contacts, setContacts] = useState([]);
  const [filteredContacts, setFilteredContacts] = useState([]);
  const [search, setSearch] = useState("");
  const [keyboardMode, setKeyboardMode] = useState("numeric");
  const [toggleText, setToggleText] = useState("ABC");
  const [backendUser, setBackendUser] = useState(null);
  const [isSearching, setIsSearching] = useState(false);
  const { BACKEND_URL } = useContext(AppContext);


  useEffect(() => {
    const loadContactsSafely = async () => {
      try {
        const permission =
          Platform.OS === "android"
            ? PERMISSIONS.ANDROID.READ_CONTACTS
            : PERMISSIONS.IOS.CONTACTS;

        const result = await check(permission);

        if (result === RESULTS.GRANTED) {
          const contactsList = await Contacts.getAll();
          const filteredContacts = contactsList
            .filter(
              (contact) =>
                contact.displayName?.trim() &&
                contact.phoneNumbers?.length > 0
            )
            .map((contact) => ({
              recordID: contact.recordID,
              displayName: contact.displayName,
              phoneNumbers: contact.phoneNumbers,
            }));
          setContacts(filteredContacts);
          setFilteredContacts([]);
        }
      } catch (error) {
        console.warn("Error loading contacts safely:", error);
        setContacts([]);
        setFilteredContacts([]);
      }
    };

    loadContactsSafely();
  }, []);
  
  const handleToggleKeyboard = () => {
    if (keyboardMode === "default") {
      setKeyboardMode("numeric");
      setToggleText("ABC");
    } else {
      setKeyboardMode("default");
      setToggleText("123");
    }
  };

  useEffect(() => {
    if (!search.trim()) {
      setFilteredContacts([]); // Blank screen when no search
      setBackendUser(null);
      setIsSearching(false);
      return;
    }

    const searchTerm = search.toLowerCase();
    const digitsOnly = search.replace(/\D/g, '');

    // Early return for very short searches to avoid unnecessary processing
    if (searchTerm.length < 1) {
      setFilteredContacts([]); // Still blank for empty searches
      setBackendUser(null);
      setIsSearching(false);
      return;
    }

    // Show loading state briefly while processing
    setIsSearching(true);

    // For single characters, be more restrictive to avoid too many results
    if (searchTerm.length === 1) {
      setTimeout(() => {
        const filtered = contacts.filter((contact) => {
          // Name search for single characters
          if (contact.displayName.toLowerCase().startsWith(searchTerm)) {
            return true;
          }

          // Phone search - check ALL phone numbers
          if (digitsOnly.length >= 1 && contact.phoneNumbers.length > 0) {
            const phoneMatches = contact.phoneNumbers.some((p) => {
              const phoneDigits = p.number.replace(/[^\d]/g, ''); // clean number
              return phoneDigits.includes(digitsOnly);
            });
            if (phoneMatches) return true;
          }


          return false;
        }); // Removed sort

        setFilteredContacts(filtered);
        setIsSearching(false);
      }, 100); // Small delay to show loader
      setBackendUser(null); // Don't call backend for single characters
      return;
    }

    // Process search results
    setTimeout(() => {
      const filtered = contacts.filter((contact) => {
        // Name search - case insensitive, more flexible
        if (contact.displayName.toLowerCase().includes(searchTerm)) {
          return true;
        }

        // Phone search - check ALL phone numbers
        if (digitsOnly.length >= 1 && contact.phoneNumbers.length > 0) {
          const phoneMatches = contact.phoneNumbers.some((p) => {
            const phoneDigits = p.number.replace(/[^\d]/g, ''); // clean number
            return phoneDigits.includes(digitsOnly);
          });
          if (phoneMatches) return true;
        }
        return false;
      })

      setFilteredContacts(filtered);
      setIsSearching(false);

      // Backend call logic - only for complete 10-digit numbers with no results
      if (digitsOnly.length === 10 && filtered.length === 0) {
        console.log("Fetching from backend for number:", digitsOnly);
        fetchUserFromBackend(digitsOnly);
      } else {
        setBackendUser(null);
      }
    }, 100); // Brief delay to show loader
  }, [search, contacts]);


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

  const getInitials = (name) => {
    if (!name) return "";
    const parts = name.trim().split(" ");
    const first = parts[0]?.[0]?.toUpperCase() || "";
    const last = parts.length > 1 ? parts[parts.length - 1]?.[0]?.toUpperCase() : "";
    return first + last;
  };


  const fetchUserFromBackend = async (phoneNumber) => {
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

      if (data) {
        setBackendUser({
          displayName: data.name,
          phoneNumbers: [{ number: phoneNumber }],
          recipientUpiId: data.recipientUpiId ?? '',
        });
        console.log("backendUser:", backendUser)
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

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(28)} />
        </TouchableOpacity>
        <Text style={styles.title}>Pay to mobile</Text>
        <View style={{ flexDirection: "row", alignItems: "center", gap: scale(15) }}>
          <TouchableOpacity>
            <HugeiconsIcon icon={Settings01Icon} size={moderateScale(20)} color="black" />
          </TouchableOpacity>
          <TouchableOpacity>
            <HugeiconsIcon
              icon={MessageQuestionIcon}
              size={moderateScale(20)}
              color="#C19945"
            />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchBar}>
        <HugeiconsIcon icon={Search01Icon} size={22} color="#C19945" />
        <TextInput
          placeholder="Search Contacts"
          placeholderTextColor="#C19945"
          style={{ flex: 1, color: "#C19945", marginLeft: 14, fontSize: RFValue(12), fontWeight: '500', fontFamily: 'Poppins-Regular', marginTop: moderateScale(4) }}
          editable={true}
          value={search}
          onChangeText={setSearch}
          keyboardType={keyboardMode}
          autoFocus={true}
        />
        <View style={styles.searchBarRight}>
          <Text style={styles.separator}>|</Text>
          <TouchableOpacity onPress={handleToggleKeyboard} style={styles.toggleButton}>
            <Text style={styles.toggleText}>{toggleText}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Contacts List */}
      <View style={{ flex: 1, paddingHorizontal: scale(15) }}>
        <View style={{ paddingHorizontal: scale(1), marginTop: verticalScale(12), marginBottom: verticalScale(8) }}>
          {search.trim() && (
            <Text style={{ color: 'black', fontSize: RFValue(18), fontWeight: '500' }}>
              {backendUser ? "Search results" : "Your contacts"}
            </Text>
          )}
        </View>

        {/* Show backend user if exists */}
        {backendUser && (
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
                  {highlightText(backendUser.displayName, search)}
                </Text>
                {backendUser.phoneNumbers[0] && (
                  <Text style={styles.contactPhone}>
                    {highlightText(backendUser.phoneNumbers[0].number, search)}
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
        )}

        {isSearching ? (
                  <View style={styles.loaderContainer}>
                    <ActivityIndicator size="large" color="#C19945" />
                    <Text style={styles.searchingText}>Searching...</Text>
                  </View>
                ) : ( (filteredContacts.length === 0 && contacts.length > 0) && (!backendUser) ? (
                  <View style={styles.noContactsContainer}>
                    {/* <Text style={styles.noContactsText}>
                      {search.length > 0
                        ? `No contacts found for "${search}"`
                        : ""
                      }
                    </Text> */}
                    {search.length > 0 ? (
                      <View  style={styles.contactCard}>
                  <View style={styles.avatarSmall}>
                    <Text style={styles.avatarText}>{getInitials(search)}</Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName}>
                      {search}
                    </Text>
                    {/* {item.phoneNumbers[0] && ( */}
                      <Text style={styles.contactPhone}>
                        {"try using different keywords"}
                      </Text>
                    {/* )} */}
                  </View>
                </View>
                    ): ("")}
                  </View>
                ) : (
                  <Text style={styles.noContactsText}>
                    {search.trim() ? "" : ""}
                  </Text>
                )
                )}

        {/* Show filtered contacts if no backend user or if search term exists */}
        {(!backendUser || search.trim()) && (
          <FlatList
            data={filteredContacts}
            keyExtractor={(item) => item.recordID}
            renderItem={({ item }) => (
              <TouchableOpacity key={item.recordID}
                onPress={() =>
                  navigation.navigate("ChatTransactionScreen", { contact: item, isNewContact: false })
                }
              >
                <View key={item.recordID} style={styles.contactCard}>
                  <View style={styles.avatarSmall}>
                    <Text style={styles.avatarText}>{getInitials(item.displayName)}</Text>
                  </View>
                  <View style={styles.contactInfo}>
                    <Text style={styles.contactName}>
                      {highlightText(item.displayName, search)}
                    </Text>
                    {item.phoneNumbers[0] && (
                      <Text style={styles.contactPhone}>
                        {highlightText(item.phoneNumbers[0].number, search)}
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
            )}
            contentContainerStyle={{ paddingBottom: verticalScale(100) }}
            // ListEmptyComponent={() => (
            //   <View style={styles.noContactsContainer}>
            //     {isSearching ? (
            //       <View style={styles.loaderContainer}>
            //         <ActivityIndicator size="large" color="#C19945" />
            //         <Text style={styles.searchingText}>Searching...</Text>
            //       </View>
            //     ) : ( (filteredContacts.length === 0 && contacts.length > 0) && (!backendUser) ? (
            //       <View style={styles.noContactsContainer}>
            //         {/* <Text style={styles.noContactsText}>
            //           {search.length > 0
            //             ? `No contacts found for "${search}"`
            //             : ""
            //           }
            //         </Text> */}
            //         {search.length > 0 ? (
            //           <View  style={styles.contactCard}>
            //       <View style={styles.avatarSmall}>
            //         <Text style={styles.avatarText}>{getInitials(search)}</Text>
            //       </View>
            //       <View style={styles.contactInfo}>
            //         <Text style={styles.contactName}>
            //           {search}
            //         </Text>
            //         {/* {item.phoneNumbers[0] && ( */}
            //           <Text style={styles.contactPhone}>
            //             {"try using different keywords"}
            //           </Text>
            //         {/* )} */}
            //       </View>
            //     </View>
            //         ): ("")}
            //       </View>
            //     ) : (
            //       <Text style={styles.noContactsText}>
            //         {search.trim() ? "" : ""}
            //       </Text>
            //     )
            //     )}
            //   </View>
            // )}
          />
        )}
      </View>
    </SafeAreaView>
  );
};

export default NewPayToMobile;

// --- Styles ---
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(15),
    marginTop: Platform.OS === "ios" ? verticalScale(10) : verticalScale(5),
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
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