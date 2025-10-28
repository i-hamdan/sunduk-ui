import React, { useState, useRef, useContext, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  Modal,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  PermissionsAndroid,
  Alert,
  Share,
  Linking,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Image01Icon,
  PlusSignCircleIcon,
  MoreVerticalIcon,
  ArrowUpRight01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  CheckmarkCircle01Icon,
} from "@hugeicons/core-free-icons";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import { AppContext } from "./ContextApi";
import axios from "axios";
import Contacts from "react-native-contacts";
import Mute from "./Mute";

// Images
import sundukLogo from '../assets/sunduqlogo.png'
import fuel from "../assets/chatImages/fuel.png";
import groceries from "../assets/chatImages/grocery.png";
import scholarship from "../assets/chatImages/scholarship.png";
import reminderimg from "../assets/reminderimg.png";
import muteimg from "../assets/muteimg.png";
import hestoryimg from "../assets/notyet.png";
import blockimg from "../assets/blockimg.png";
import carimg from "../assets/addpotimages/carimg.png";
import Homeimg from "../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../assets/addpotimages/emergencyimg.png";
import hajjimg from "../assets/addpotimages/hajjimg.png";
import eduactionimg from "../assets/addpotimages/eduactionimg.png";
import Walletimg from "../assets/addpotimages/Wallet.png";
import userimg from "../assets/addpotimages/user.png";
import potimg from "../assets/addpotimages/potimg.png";



const ChatTransactionScreen = ({ navigation, route }) => {
  // Contact information from navigation params with fallback
  const { contact, isNewContact: isNewContactParam } = route.params;

  console.log("Contact boolean:", isNewContactParam)
  console.log("Contact:", contact);

  // Context data
  const { userData, BACKEND_URL } = useContext(AppContext);

  // Local state for pots data
  const [pots, setPots] = useState([]);
  const [potsLoading, setPotsLoading] = useState(false);
  const [walletData, setWalletData] = useState(null);

  // State management for UI interactions
  const [menuVisible, setMenuVisible] = useState(false);
  const flatListRef = useRef(null); // Reference for auto-scrolling chat
  const [inputText, setInputText] = useState(""); // Current input text
  const [isNewContact, setIsNewContact] = useState(isNewContactParam ?? true); // Track if contact is new or saved
  const [isNumericInput, setIsNumericInput] = useState(false); // Detects if input is numeric
  const [errorMessage, setErrorMessage] = useState(""); // Error messages for validation
  const [showDropdown, setShowDropdown] = useState(false); // General dropdown state
  const [selectedItem, setSelectedItem] = useState(null); // Selected dropdown item
  const [showPotDropdown, setShowPotDropdown] = useState(false); // Pot selection dropdown
  const [selectedPot, setSelectedPot] = useState(null); // Currently selected pot for payment
  const [selectedTag, setSelectedTag] = useState(null);
  const [tagText, setTagText] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false); // Track input focus state
  const [isInputActive, setIsInputActive] = useState(!isNewContactParam); // Input field active for saved contacts
  const [isContactSaved, setIsContactSaved] = useState(false);
  const [muteModalVisible, setMuteModalVisible] = useState(false); // Mute modal visibility
  const [isMuted, setIsMuted] = useState(false); // Chat muted state

  const uuid = userData?.uuid;

  const iconMap = {
    car: carimg,
    home: Homeimg,
    aeroplane: aeroplaneimg,
    emergency: emergencyimg,
    hajj: hajjimg,
    house: Homeimg,
    education: eduactionimg,
    vacation: aeroplaneimg,
    mainwallet: Walletimg,
    external: userimg,
    pot: potimg,
    // Default fallback
    default: potimg,
  };

  const Tags = [
    { id: '1', label: '#Fuel', img: fuel },
    { id: '2', label: '#Scholarship', img: scholarship },
    { id: '3', label: '#Groceries', img: groceries },
    { id: '4', label: '#Rent', img: Homeimg },
    { id: '5', label: '#Travel', img: aeroplaneimg },
    { id: '6', label: '#Car', img: carimg },
    { id: '7', label: '#Emergency', img: emergencyimg },
  ]

  // Fetch wallet and pots data
  const fetchWallet = async () => {
    try {
      setPotsLoading(true);
      const payload = { uuid, requestType: "FETCH_WALLET" };
      const res = await axios.post(`${BACKEND_URL}/api/sunduk-service/wallet`, payload, { withCredentials: true });
      console.log("Wallet fetch response:", res.data);

      setWalletData(res.data);
      setPots(res.data.subWallets);
    } catch (error) {
      console.error("Error fetching wallet:", error);
    } finally {
      setPotsLoading(false);
    }
  };

  useEffect(() => {
    if (uuid) {
      fetchWallet();
    }
  }, [uuid]);


  // Sample chat data with different message/transaction types
  const [chatData, setChatData] = useState([
    // { type: "date", id: "d1", text: "2 Sep 2025" },
    // { type: "receiverAmount", id: "ra1", amount: "500", time: "1:02 pm", status: "Received" },
    // { type: "receiverMessage", id: "r1", text: "Yes, I received it. Thanks!", time: "1:08 pm" },
    // { type: "date", id: "d2", text: "Today" },
    // { type: "senderMessage", id: "s1", text: "Hey, did you get the money?", time: "1:07 pm" },
    // {
    //   type: "senderAmount",
    //   id: "sa1",
    //   amount: "100",
    //   desc: "Electricity bill payment Sept",
    //   time: "1:07 pm",
    //   status: "Paid",
    //   success: true,
    // },
  ]);

  // Make sure walletData and pots are already fetched
  const formattedPots = useMemo(() => {
    if (!walletData) return [];

    return [
      {
        id: walletData.mainWalletId,
        img: iconMap.mainwallet,
        name: "Wallet",
        balance: `${Number(walletData.balance || 0).toLocaleString("en-US")}`,
      },
      ...(
        pots?.map(pot => ({
          id: pot.subWalletId,
          img: iconMap[pot.icon] || iconMap.default,
          name: pot.subWalletName?.trim(),
          balance: `${Number(pot.balance || 0).toLocaleString("en-US")}`,
        })) || []
      ),
    ];
  }, [walletData, pots]);


  useEffect(() => {
    if (formattedPots.length > 0 && !selectedPot) {
      setSelectedPot(formattedPots[0]); // default = Wallet with amount
    }
  }, [formattedPots, selectedPot]);




  // Get current time in hh:mm am/pm format
  const getCurrentTime = () => {
    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    const formattedHours = hours % 12 || 12;
    const formattedMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${formattedHours}:${formattedMinutes} ${ampm}`;
  };


  // Mask phone number (XXXXXX4972)
  const maskPhoneNumber = (number) => {
    if (!number) return "Unknown Number";
    const digits = number.replace(/\D/g, ""); // Remove non-digit chars
    const lastFour = digits.slice(-4);
    const masked = "X".repeat(digits.length - 4) + lastFour;
    return masked;
  };


  const handleInputChange = (text) => {
    // Early return if text hasn't changed
    if (text === inputText) return;

    setInputText(text);

    // Check if input is numeric (including decimal numbers)
    const numericRegex = /^\d*\.?\d*$/;
    const newIsNumericInput = numericRegex.test(text.trim()) && text.trim() !== "";

    // Only update state if isNumericInput actually changed to prevent unnecessary re-renders
    if (newIsNumericInput !== isNumericInput) {
      setIsNumericInput(newIsNumericInput);
    }

    // Clear error message first
    setErrorMessage("");

    // Check if character limit reached
    if (text.length >= 230) {
      setErrorMessage("Character limit reached (230 characters maximum)");
    }

    // Validate amount limits using the NEW calculated value
    if (newIsNumericInput) {
      const value = parseFloat(text);
      if (value > 200000) {
        setErrorMessage(" Amount cannot exceed AED 2,00,000");
      }
    }
  };


  const handleSend = () => {
    const trimmed = inputText.trim();
    if (!trimmed) return;
    const time = getCurrentTime();

    if (!isNaN(trimmed)) {
      // Numeric input → Create transaction
      const isPaid = Math.random() > 0.5; // Simulate payment success/failure
      const newTx = {
        id: Date.now().toString(),
        type: "senderAmount",
        amount: trimmed,
        desc: selectedPot ? `${selectedPot.name} payment` : selectedItem?.label || "",
        time,
        status: isPaid ? "Paid" : "Failed",
        success: isPaid,
      };
      setChatData((prev) => [...prev, newTx]);
    } else {
      // Text input → Create message
      const newMsg = {
        id: Date.now().toString(),
        type: "senderMessage",
        text: trimmed,
        time,
      };
      setChatData((prev) => [...prev, newMsg]);
    }

    setInputText("");

    // Auto-scroll to bottom after sending
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };


  const renderItem = ({ item }) => {
    switch (item.type) {
      case "date":
        return <Text style={styles.dateDivider}>{item.text}</Text>;

      case "senderMessage":
        return (
          <View style={styles.messageBubbleRight}>
            <Text style={styles.messageTextRight}>{item.text}</Text>
            <Text style={styles.timeText}>{item.time}</Text>
          </View>
        );

      case "receiverMessage":
        return (
          <View style={styles.messageBubbleLeft}>
            <Text style={styles.messageTextLeft}>{item.text}</Text>
            <Text style={styles.timeTextLight}>{item.time}</Text>
          </View>
        );

      case "senderAmount":
        return (
          <View
            style={[
              styles.transactionCard,
              item.success ? styles.paidCard : styles.failedCard,
              styles.rightAlign,
            ]}
          >
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: scale(1),
                }}
              >
                <Text style={styles.AED}>AED</Text>
                <Text style={[styles.amountText, { color: "#C7A348" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(16)} color="#C7A348" />
            </View>

            {item.desc ? (
              <Text style={{ color: "gray", fontSize: RFValue(10), marginTop: 4 }}>
                {item.desc}
              </Text>
            ) : null}

            <View style={styles.separatorLight} />
            <View style={styles.row}>
              <HugeiconsIcon
                icon={item.success ? CheckmarkCircle02Icon : CancelCircleIcon}
                size={scale(15)}
                color={item.success ? "#4BB543" : "#D9534F"}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: item.success ? "#4BB543" : "#D9534F" },
                ]}
              >
                {item.status} at {item.time}
              </Text>
            </View>
          </View>
        );

      case "receiverAmount":
        return (
          <View
            style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}
          >
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "baseline",
                  gap: scale(1),
                }}
              >
                <Text style={[styles.AED, { color: "#FFFFFFA6" }]}>AED</Text>
                <Text style={[styles.amountText, { color: "#fff" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(15)} color="#fff" />
            </View>
            <View style={styles.separator} />
            <View style={styles.row}>
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(15)} color="#fff" />
              <Text style={[styles.statusText, { color: "#FFFFFFA6" }]}>
                {item.status} at {item.time}
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };


  const handleSaveContact = async (contact) => {
    console.log("Save Contact:", contact)

    try {
      console.log("Save Contact:", contact);
      // Ask for permission on Android
      if (Platform.OS === "android") {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_CONTACTS,
          {
            title: "Contacts Permission",
            message: "This app needs access to your contacts to save this number.",
            buttonPositive: "OK",
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert("Permission Denied", "Cannot save contact without permission.");
          return;
        }
      }

      const phoneNumber = contact?.phoneNumbers?.[0]?.number || contact?.phone || "";
      console.log(phoneNumber);


      // Create contact object
      const newContact = {
        displayName: contact.displayName || "Unknown",
        phoneNumbers: [{ label: "phone", number: phoneNumber }],
        rawContactType: "local",
      };

      console.log(newContact, 'new contact')

      // Open native contact form
      Contacts.openContactForm(newContact)
        .then((savedContact) => {
          // This returns `undefined` if user cancels form.
          if (savedContact) {
            console.log("Success", "Contact saved successfully!");
          } else {
            console.log("Cancelled", "Contact was not saved.");
          }
        })
        .catch((err) => {
          console.error("Error opening contact form:", err);
          Alert.alert("Error", "Failed to open contact form.");
        });
    } catch (error) {
      console.error("Unexpected error:", error);
      Alert.alert("Error", "Something went wrong.");
    }
  };

  const handleSendInvite = async () => {
    try {
      const phoneNumber = contact?.phoneNumbers?.[0]?.number || contact?.phone || '';
      const message = `Hey! I'm using SundukPay to send and receive money instantly. Join me! Download the app now: https://sundukpay.app`;

      if (Platform.OS === 'android') {
        await Share.share({
          message: message,
          title: 'Invite to SundukPay',
          url: 'https://sundukpay.app',
        });
      } else {
        // For iOS, we can use the SMS URL scheme
        const url = `sms:${phoneNumber}&body=${encodeURIComponent(message)}`;
        await Linking.openURL(url);
      }
    } catch (error) {
      console.error('Error sharing:', error);
      Alert.alert('Error', 'Failed to open sharing options. Please try again.');
    }
  }

  // Handle mute success callback
  const handleMuteSuccess = (action) => {
    if (action === 'muted') {
      setIsMuted(true);
      console.log('User muted successfully');
    } else if (action === 'unmuted') {
      setIsMuted(false);
      console.log('User unmuted successfully');
    }
  }

return (
  <SafeAreaView style={styles.container}>
    {/* Header Section - Contact info and menu - Fixed outside KeyboardAvoidingView */}
    <View style={[styles.header, { marginTop: verticalScale(10) }]}>
      <TouchableOpacity
        style={{ marginLeft: scale(4) }}
        onPress={() => navigation.goBack()}
      >
        <HugeiconsIcon icon={ArrowLeft02Icon} size={28} color="black" strokeWidth={2} />
      </TouchableOpacity>

      <View style={styles.headerInfo}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {contact.displayName
              ? contact.displayName
                .split(" ")
                .map((n) => n[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()
              : "AA"}
          </Text>
        </View>
        <View>
          <Text style={styles.contactName}>{contact.displayName || contact.name}</Text>
          <Text style={styles.contactNumber}>
            {contact.phoneNumbers ? contact.phoneNumbers[0].number : contact.phone}
          </Text>
        </View>
      </View>

      <View style={{ flexDirection: "row", gap: scale(12) }}>
        <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />
        <TouchableOpacity onPress={() => setMenuVisible(true)}>
          <HugeiconsIcon icon={MoreVerticalIcon} size={24} color="black" />
        </TouchableOpacity>
      </View>
    </View>

    {/* Popup Menu - Chat management options */}
    <Modal transparent animationType="fade" visible={menuVisible}>
      <TouchableWithoutFeedback onPress={() => setMenuVisible(false)}>
        <View style={styles.overlay}>
          <TouchableWithoutFeedback>
            <View style={styles.menuContainer}>
              <TouchableOpacity
                style={styles.menuItem}
                onPress={() => {
                  setMenuVisible(false);
                  navigation.navigate("Reminderpage");
                }}
              >
                <Image source={reminderimg} style={styles.menuIcon} />
                <Text style={styles.menuText}>Manage Reminder</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem}
                onPress={() => {
                  setMenuVisible(false);
                  setMuteModalVisible(true);
                }}
              >
                <Image source={muteimg} style={styles.menuIcon} />
                <Text style={styles.menuText}>{isMuted ? 'Unmute' : 'Mute'}</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem}>
                <Image source={hestoryimg} style={styles.menuIcon} />
                <Text style={styles.menuText}>History</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.menuItem}>
                <Image source={blockimg} style={styles.menuIcon} />
                <Text style={styles.menuText}>Block</Text>
              </TouchableOpacity>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>

    {/* KeyboardAvoidingView wraps only the scrollable content and input */}
    <KeyboardAvoidingView
      behavior="padding"
      style={{ flex: 1 }}
      keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
    >
      {isNewContact && (
        <>
        {!isContactSaved && (
          <View style={styles.saveContact}>
            <Text style={styles.saveContactText}>
              {maskPhoneNumber(contact.phoneNumbers ? contact.phoneNumbers[0].number : contact.phone)} is not in your contact
            </Text>
            <TouchableOpacity style={styles.saveButton}>
              <Text style={styles.saveButtonText}
                onPress={() => {
                  handleSaveContact(contact)
                  setIsContactSaved(true)
                }}
              >Save</Text>
            </TouchableOpacity>
          </View>
        )}
          {/* NON-UPI user screen */}
          {!contact?.recipientUpiId && contact.recipientUpiId.trim() === '' ? (
            <View style={styles.centerContent}>
              <Image source={sundukLogo} style={styles.logoContainer} />
              <Text style={styles.messageHeading}>No UPI ID linked with this number</Text>
              <Text style={styles.messageSubHeading}>
                This mobile number is not linked any UPI payment app .Please try making this payment after the user register with Sunduk Pay or any Other UPI app
              </Text>
              <TouchableOpacity
                style={styles.continueButton}
                onPress={handleSendInvite}>
                <Text style={styles.continueButtonText}>Invite</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View style={styles.centerContent}>
              <Image source={sundukLogo} style={styles.logoContainer} />
              <Text style={styles.messageHeading}>Number not in your contact</Text>
              <Text style={styles.messageSubHeading}>Review details before transaction</Text>
              <TouchableOpacity style={styles.continueButton}
                onPress={() => {
                  setIsInputActive(true)
                  setIsNewContact(false)
                }}
              >
                <Text style={styles.continueButtonText}>Continue to pay & chat</Text>
              </TouchableOpacity>
            </View>
          )}
        </>
      )}
      {/* Chat Messages List - Main chat content area */}
      <FlatList
        ref={flatListRef}
        data={chatData}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={{ padding: scale(16), paddingBottom: scale(20), }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        ListEmptyComponent={
          !isNewContact &&
          <View style={styles.emptyChatContainer}>
            <Text style={styles.emptyChatText}>
              The easiest way to interact is to start a chat or send a payment.
            </Text>
          </View>
        }
      />

      {/* Input Section - Smart input that adapts to content type */}
      {!isNewContact && isInputActive && (
        <View style={styles.bottomInputWrapper}>
          {/* Show "Send money to" box only when numeric input */}
          {isNumericInput && (
            <View style={styles.sendMoneyBox}>
              <Text style={styles.sendMoneyTitle}>Send money to</Text>
              <Text style={styles.sendMoneyBank}>
                Banking name:{" "}
                <Text style={styles.sendMoneyBankName}> {(contact.displayName || contact.name)?.toUpperCase()}</Text>
                <HugeiconsIcon icon={CheckmarkCircle01Icon} size={12} color='#417505' />
              </Text>
              <View style={styles.tagYourPaymentSection}>
                <Text style={styles.tagYourPayment}>Tag Your Payment</Text>
                <FlatList
                  data={Tags}
                  keyExtractor={(item) => item.id}
                  showsHorizontalScrollIndicator={false}
                  horizontal
                  keyboardShouldPersistTaps="always"
                  contentContainerStyle={{ gap: scale(10), marginTop: scale(8), paddingLeft: scale(2) }}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      activeOpacity={0.7}
                      style={[
                        styles.tagItem,
                        selectedTag?.id === item.id && styles.tagItemSelected
                      ]}
                      onPress={() => {
                        setSelectedTag(item);
                        setTagText(item.label);
                      }}
                    >
                      <Image source={item.img} style={styles.tagImage} />
                    </TouchableOpacity>
                  )}
                />
              </View>
              {selectedTag && (
                <View style={styles.selectedTagDisplay}>
                  <TextInput
                    value={tagText}
                    onChangeText={setTagText}
                    style={styles.selectedTagText}
                  />
                </View>
              )}
            </View>
          )}

          <View style={[
            styles.inputContainer,
            isInputFocused ? styles.inputContainerFocused : styles.inputContainerUnfocused,
            errorMessage ? styles.errorBorder : null
          ]}>
            <View style={{ flexDirection: "row", alignItems: "center", flex: 1 }}>
              {/* Conditionally show AED prefix only for numeric input */}
              {isNumericInput && <Text style={styles.currencyIndicator}>AED</Text>}
              <TextInput
                value={inputText}
                onChangeText={handleInputChange}
                placeholder="Enter amount or chat"
                placeholderTextColor="#C7A348"
                keyboardType="default"
                maxLength={230}
                onFocus={() => setIsInputFocused(true)}
                onBlur={() => setIsInputFocused(false)}
                style={[
                  styles.input,
                  isNumericInput && { paddingLeft: scale(6) }, // Adjust padding for AED prefix
                ]}
              />

              {/* Show pot selection for numeric input, media icons for text input */}
              {isNumericInput ? (
                <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                  <TouchableOpacity
                    style={styles.dropUpButton}
                    onPress={() => setShowPotDropdown(!showPotDropdown)}
                  >
                    {selectedPot ? (
                      <View style={styles.selectedPotContainer}>
                        <Image source={selectedPot.img} style={styles.selectedPotIcon} />
                        <View style={styles.selectedPotTextContainer}>
                          <Text style={styles.selectedPotName} numberOfLines={1} ellipsizeMode="tail">
                            {selectedPot.name}
                          </Text>
                          <Text style={styles.selectedPotAmount} numberOfLines={1} ellipsizeMode="tail">
                            <Text style={styles.selectedPotAED}>AED</Text> {selectedPot.balance}
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <Text style={styles.dropUpText}>Select</Text>
                    )}
                    <HugeiconsIcon icon={ArrowDown01Icon} size={16} color="#666" />
                  </TouchableOpacity>

                  {/* Pot Selection Dropdown */}
                  {showPotDropdown && (
                    <View style={styles.dropUpContainer}>
                      {formattedPots.length > 0 ? (
                        <FlatList
                          data={formattedPots}
                          keyExtractor={(item) => item.id}
                          renderItem={({ item }) => {
                            const isSelected = selectedPot?.id === item.id;
                            return (
                              <TouchableOpacity
                                style={[
                                  styles.dropdownItem,
                                  isSelected && styles.selectedDropdownItem
                                ]}
                                onPress={() => {
                                  setSelectedPot(item);
                                  setShowPotDropdown(false);
                                }}
                              >
                                <View style={styles.itemLeft}>
                                  <Image source={item.img} style={styles.dropdownIcon} />
                                  <View>
                                    <Text style={styles.dropdownLabel} ellipsizeMode="tail" numberOfLines={1}>{item.name}</Text>
                                    <Text style={styles.dropdownAmount} ellipsizeMode="tail" numberOfLines={1}>
                                      <Text style={styles.AEDstyle}>AED</Text> {item.balance}
                                    </Text>
                                  </View>
                                </View>
                              </TouchableOpacity>
                            );
                          }}
                          showsVerticalScrollIndicator={false}
                        />
                      ) : (
                        <View style={styles.emptyPotsContainer}>
                          <Text style={styles.emptyPotsText}>No pots available</Text>
                        </View>
                      )}
                    </View>
                  )}

                  <TouchableOpacity style={styles.greenSend} onPress={handleSend}>
                    <Text style={{ color: "white", fontWeight: "500" }}>Send</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                  <HugeiconsIcon icon={Image01Icon} size={25} color="#C7A348" />
                  <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
                  <TouchableOpacity style={styles.sendButton} onPress={handleSend}>
                    <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
          {/* Error message only */}
          {errorMessage ? (
            <Text style={styles.errorText}>{errorMessage}</Text>
          ) : null}
        </View>
      )}
    </KeyboardAvoidingView>

    {/* Mute Component */}
    <Mute
      visible={muteModalVisible}
      onClose={() => setMuteModalVisible(false)}
      contactName={contact.displayName || contact.name}
      onMuteSuccess={handleMuteSuccess}
      initialMuted={isMuted}
    />
  </SafeAreaView>
);
};

export default ChatTransactionScreen;

const shadowStyle = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 3,
  elevation: 4,
};

const styles = StyleSheet.create({
  // Main container - Full screen layout
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  // Header section styling
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: scale(10),
    paddingVertical: verticalScale(10),
    // Platform-specific elevation and shadows for visual separation
    ...Platform.select({
      ios: { zIndex: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 1 },
      android: { elevation: 3 },
    }),
  },
  headerInfo: { flexDirection: "row", alignItems: "center", flex: 1 },
  avatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: scale(10),
  },
  avatarText: { color: "#fff", fontWeight: "500", fontSize: RFValue(16) },
  contactName: { fontWeight: "500", color: "#000", fontSize: RFValue(16) },
  contactNumber: { fontSize: RFValue(11), color: "gray" },

  // New contact (user that is not saved in contact)
  saveContact: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: scale(4),
    paddingVertical: scale(12),
    marginTop: scale(10),
  },
  saveContactText: {
    color: '#000000',
    fontSize: RFValue(15),
    fontWeight: '500',
    flex: 1,
  },
  saveButton: {
    borderWidth: 1,
    borderColor: '#C199454D',
    height: scale(30),
    width: scale(50),
    borderRadius: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  saveButtonText: {
    fontWeight: '600',
    fontSize: RFValue(12),
    color: '#C19945',
    textAlign: 'center',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: scale(20),
    paddingVertical: scale(180),
  },
  logoContainer: {
    width: scale(80),
    height: scale(80),
    marginBottom: scale(10),
    resizeMode: 'contain',
  },
  messageHeading: {
    fontSize: RFValue(20),
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  messageSubHeading: {
    fontSize: RFValue(14),
    fontWeight: '400',
    color: '#666666',
    marginBottom: scale(10),
    textAlign: 'center',
  },
  continueButton: {
    backgroundColor: '#C7A348',
    paddingVertical: scale(12),
    paddingHorizontal: scale(24),
    borderRadius: scale(12),
    minWidth: scale(200),
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  continueButtonText: {
    color: '#FFFFFF',
    fontSize: RFValue(16),
    fontWeight: '600',
  },

  // Modal overlay styling for menu popup
  overlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.1)" },
  menuContainer: {
    position: "absolute",
    top: scale(29),
    right: scale(10),
    backgroundColor: "#fff",
    borderRadius: scale(10),
    paddingVertical: scale(8),
    width: scale(180),
    elevation: 6,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: scale(4),
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
  },
  menuIcon: {
    width: scale(28),
    height: scale(28),
    marginRight: scale(6),
    resizeMode: "contain",
  },
  menuText: { fontSize: RFValue(12), color: "#000" },

  // Date divider styling for chat timeline
  dateDivider: {
    alignSelf: "center",
    color: "gray",
    fontSize: RFValue(13),
    marginVertical: verticalScale(8),
    fontWeight: "600",
  },

  // Message bubble styling - Different for sender/receiver
  messageBubbleLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#C7A348", // Golden color for received messages
    borderRadius: scale(20),
    borderBottomLeftRadius: 0, // Distinctive shape for received messages
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6),
    ...shadowStyle,
  },
  messageBubbleRight: {
    alignSelf: "flex-end",
    backgroundColor: "#FFFFFF", // White for sent messages
    borderRadius: scale(20),
    borderBottomRightRadius: 0, // Distinctive shape for sent messages
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    borderWidth: 1,
    borderColor: "#F2E2E2",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6),
    ...shadowStyle,
  },
  messageTextLeft: { color: "#fff", fontSize: RFValue(13) },
  messageTextRight: { color: "#000", fontSize: RFValue(13), fontWeight: 700 },

  // Time text styling for messages
  timeText: {
    alignSelf: "flex-end",
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  timeTextLight: {
    alignSelf: "flex-start",
    fontSize: RFValue(10),
    color: "#fff",
    opacity: 0.8,
    marginTop: 2,
  },

  // Transaction card styling - Payment history cards
  transactionCard: {
    borderRadius: scale(20),
    padding: scale(14),
    marginVertical: 8,
    marginHorizontal: scale(6),
    maxWidth: "80%",
    paddingHorizontal: scale(16),
    ...shadowStyle,
  },
  failedCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F2E2E2",
  },
  receivedCard: {
    backgroundColor: "#C7A348", // Golden for received payments
  },
  paidCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBD79B", // Light golden border for successful payments
  },

  // Transaction card alignment styles
  leftAlign: {
    alignSelf: "flex-start",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: scale(20),
    overflow: "hidden",
    gap: scale(8),
  },
  rightAlign: {
    alignSelf: "flex-end",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: 0,
    overflow: "hidden",
    gap: scale(8),
  },

  // Common layout utilities
  row: { flexDirection: "row", alignItems: "center", gap: scale(4) },
  amountText: { fontWeight: "700", fontSize: RFValue(16), color: "#000" },
  AED: { fontWeight: "600", fontSize: RFValue(11), color: "#000", },
  failedText: { fontSize: RFValue(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: RFValue(11), marginLeft: 4 },
  separator: { height: 0.9, backgroundColor: "white", marginTop: 6 },
  separatorLight: { height: 0.9, backgroundColor: "#EBD79B", marginTop: 6 },

  // Input area styling - Fixed at bottom with proper spacing
  bottomInputWrapper: {
    paddingVertical: scale(14),
    paddingHorizontal: scale(6),
  },
  currencyIndicator: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: RFValue(10),
    marginTop: scale(5),
  },
  errorText: {
    color: "red",
    fontSize: RFValue(11),
    marginTop: scale(4),
    marginLeft: scale(12),
    fontFamily: 'Poppins-Regular',
  },
  errorBorder: {
    borderColor: "red",
    borderWidth: 1.5,
  },
  // Send money to box styling
  sendMoneyBox: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#EBD79B",
    borderRadius: scale(14),
    paddingHorizontal: scale(6),
    paddingVertical: scale(6),
    marginHorizontal: scale(6),
    marginBottom: scale(6),
  },
  sendMoneyTitle: {
    fontWeight: "500",
    fontSize: RFValue(14),
    color: "#000",
    marginBottom: scale(2),
  },
  sendMoneyBank: {
    fontSize: RFValue(12),
    color: "#555",
    fontWeight: "400",
  },
  sendMoneyBankName: {
    color: "#C19945",
    fontWeight: "500",
    fontSize: RFValue(12),
  },
  tagYourPayment: {
    marginTop: scale(6),
    fontSize: RFValue(14),
    color: "black",
    fontWeight: "500",
  },
  tagYourPaymentSection: {
    marginTop: scale(8),
  },
  tagItem: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: scale(12),
    paddingVertical: scale(8),
    alignItems: "center",
    justifyContent: "center",
    width: scale(54),
    height: scale(54),
    borderRadius: scale(34),
    // marginLeft: scale(10),
  },
  tagItemSelected: {
    backgroundColor: "#C1994533",
    borderColor: "#C199454D",
    borderWidth: 1,
  },
  tagImage: {
    width: scale(40),
    height: scale(40),
    resizeMode: "contain",
  },
  tagLabel: {
    fontSize: RFValue(11),
    fontWeight: "600",
    color: "#C7A348",
  },
  selectedTagDisplay: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C19945",
    borderRadius: scale(12),
    paddingHorizontal: scale(14),
    marginBottom: scale(8),
    marginTop: scale(10),
  },
  selectedTagText: {
    fontSize: RFValue(15),
    fontWeight: "400",
    color: "#C19945",
    fontFamily: 'Poppins-Regular',
    marginTop: scale(2)
  },

  // Main input container styling
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    marginHorizontal: scale(10),
    backgroundColor: "#fff",
    minHeight: scale(50),
    maxHeight: scale(50),
  },
  inputContainerUnfocused: {
    borderColor: "#C19945", // Light golden border when unfocused
    borderWidth: 0.75,
  },
  inputContainerFocused: {
    borderColor: "#C19945", // Dark golden border when focused
    borderWidth: 1,
  },
  input: {
    flex: 1,
    fontSize: RFValue(15),
    color: "#C19945",
    marginRight: scale(8),
    fontWeight: "400",
    paddingVertical: scale(4),
    fontFamily: 'Poppins-Regular',
    marginTop: scale(2),
  },
  sendButton: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(20),
    backgroundColor: "#FAF0E6",
    borderWidth: 2,
    borderColor: "#C19945",
    justifyContent: "center",
    alignItems: "center"
  },

  // Pot selection dropdown styling
  dropUpButton: {
    backgroundColor: "#fff",
    borderRadius: scale(12),
    borderWidth: 1,
    borderColor: "#C199454D",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(8),
    paddingVertical: scale(8),
    marginRight: scale(2),
    maxHeight: scale(35),
  },

  dropUpText: {
    color: "#C7A348",
    fontWeight: "600",
    fontSize: RFValue(11),
  },

  selectedPotContainer: {
    flexDirection: "row",
    alignItems: "center",
    maxWidth: scale(120),
    gap: scale(6),
    marginTop: scale(2),
  },

  selectedPotIcon: {
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },

  selectedPotTextContainer: {
    flexShrink: 1,
    justifyContent: "center",
    marginLeft: scale(2),
  },

  selectedPotName: {
    fontSize: RFValue(12),
    fontWeight: "500",
    color: "black",
  },

  selectedPotAmount: {
    fontSize: RFValue(10),
    color: "#C19945",
    fontWeight: "500",
  },

  selectedPotAED: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: RFValue(7),
  },

  greenSend: {
    backgroundColor: "#0A800EC2",
    paddingVertical: scale(6),
    paddingHorizontal: scale(10),
    borderRadius: moderateScale(8),
    minHeight: scale(32),
    justifyContent: "center",
    alignItems: "center",
  },
  dropUpContainer: {
    position: "absolute",
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#C199454D",
    borderTopLeftRadius: moderateScale(12),
    borderTopRightRadius: moderateScale(12),
    padding: scale(4),
    bottom: verticalScale(0),  // Position directly below the button
    right: scale(65),  // Better alignment with the Select Pot button
    width: scale(135),  // Wider to accommodate content
    maxHeight: 'auto', // Limit height
    zIndex: 9999,
    elevation: 12,
    shadowColor: "#C199454D",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(6),
    paddingHorizontal: scale(8),
    borderRadius: moderateScale(8),
    marginVertical: verticalScale(2),
    borderWidth: 2,
    borderColor: "transparent",
  },
  selectedDropdownItem: {
    borderColor: "#C19945",
  },
  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dropdownIcon: {
    width: scale(32),
    height: scale(32),
    marginRight: scale(8),
    resizeMode: "contain",
  },
  dropdownLabel: {
    fontSize: RFValue(14),
    color: "#000",
    fontWeight: "500",
  },
  dropdownAmount: {
    fontSize: RFValue(12),
    color: "#C19945",
  },
  AEDstyle: {
    fontSize: RFValue(9),
    color: "#666",
  },
  emptyPotsContainer: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  emptyPotsText: {
    fontSize: RFValue(12),
    color: "#999",
    textAlign: "center",
  },
  emptyChatContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: scale(200),
    paddingHorizontal: scale(8)
  },
  emptyChatText: {
    color: "#00000075",
    fontWeight: "400",
    fontSize: RFValue(22),
    textAlign: "center",
  },
});
