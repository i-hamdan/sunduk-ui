import React, { useState, useRef, useContext, useCallback, useEffect, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
  Platform,
  PermissionsAndroid,
  Alert,
  Share,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  ActivityIndicator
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
import { AppContext } from "./ContextApi";
import axios from "axios";
import Contacts from "react-native-contacts";
import Mute from "./Mute";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useFocusEffect } from "@react-navigation/native";
import { connectWebSocket, sendMessageWS, disconnectWebSocket } from "../src/utils/socket"
import eventBus from "../src/utils/eventBus";
import { launchImageLibrary } from 'react-native-image-picker'
import ImageResizer from 'react-native-image-resizer';


// Import IMAGES from constants
import { IMAGES } from "../src/utils/constants/images";

// Root level images
const sundukLogo = { uri: IMAGES.sunduqlogo };
const BlockImg = { uri: IMAGES.addpotimages.block1 };
const UnblockImg = { uri: IMAGES.addpotimages.unblock1 };
const reminderimg = { uri: IMAGES.reminderimg };
const muteimg = { uri: IMAGES.muteimg };
const hestoryimg = { uri: IMAGES.notyet };
const blockimg = { uri: IMAGES.blockimg };

// Chat images
const fuel = { uri: IMAGES.chatImages.fuel };
const groceries = { uri: IMAGES.chatImages.grocery };
const scholarship = { uri: IMAGES.chatImages.scholarship };

// Addpot images
const carimg = { uri: IMAGES.addpotimages.carimg };
const Homeimg = { uri: IMAGES.addpotimages.homeimg };
const aeroplaneimg = { uri: IMAGES.addpotimages.aeroplaneimg };
const emergencyimg = { uri: IMAGES.addpotimages.emergencyimg };
const hajjimg = { uri: IMAGES.addpotimages.hajjimg };
const eduactionimg = { uri: IMAGES.addpotimages.eduactionimg };
const Walletimg = { uri: IMAGES.addpotimages.wallet };
const userimg = { uri: IMAGES.addpotimages.user };
const potimg = { uri: IMAGES.addpotimages.potimg };




const ChatTransactionScreen = ({ navigation, route }) => {
  // Contact information from navigation params with fallback
  const { isNewContact: isNewContactParam, } = route?.params || false;



  const { onMuteChange, setMutedUser, name = "", recipientUpiId, } = route.params || {};

  console.log("Name:", name,
    "UPI:", recipientUpiId
  )

  // console.log("contacts:", route.params.contact);

  // Context data
  const { userData, BACKEND_URL, Domain_URL, setWithdrawalDepositCheck, ChatReminder, setChatReminder } = useContext(AppContext);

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
  const [blockVisible, setBlockVisible] = useState(false);
  const [isBlocked, setIsBlocked] = useState(false);
  const [modalMode, setModalMode] = useState("block"); // can be "block" or "unblock"
  const [loading, setLoading] = useState(false);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [myUserId, setMyUserId] = useState(null);
  // --- reminders state + loader ---
  const [remindersList, setRemindersList] = useState([]);
  const [remindersLoading, setRemindersLoading] = useState(false);
  const [selectedReminderId, setSelectedReminderId] = useState(null); // tracks which reminder pay was pressed
  const [rawMessages, setRawMessages] = useState([]);

  //  Add State for Selected Image
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [isCompressing, setIsCompressing] = useState(false);

  const inputRef = useRef(null)

  const [contact, setContact] = useState(null); // Start with null, not empty object

  // Set contact from route params
  useEffect(() => {
    const paramContact = route.params?.contact;

    if (paramContact && paramContact.phoneNumbers?.length > 0) {
      console.log("✅ Setting contact from params:", paramContact.displayName);
      setContact(paramContact);
    } else {
      // Fallback for when navigating without full contact data
      const fallback = {
        displayName: name || "",
        phoneNumbers: [{ number: recipientUpiId || "" }],
        recipientUpiId: recipientUpiId || "",
      };
      console.log("⚠️ Using fallback contact:", fallback);
      setContact(fallback);
    }
  }, [route.params?.contact, name, recipientUpiId]);

  // Add a separate useEffect for logging (optional)
  useEffect(() => {
    if (contact) {
      console.log("📱 Contact State Updated:", contact.displayName);
      console.log("📱 Contact UPI:", contact.recipientUpiId);
    }
  }, [contact]);


  useEffect(() => {
    if (!ChatReminder) return;

    // Wait for contact to be set before loading reminders
    const contactNumber =
      route.params?.contact?.phoneNumbers?.[0]?.number ||
      recipientUpiId;

    if (!contactNumber) {
      console.log("⚠️ ChatReminder: No contact number yet, skipping...");
      setChatReminder(false);
      return;
    }

    console.log("🔔 ChatReminder triggered, loading reminders...");
    loadChatReminders().finally(() => {
      setChatReminder(false);
    });
  }, [ChatReminder]);


  // console.log("Contact boolean:", isNewContactParam)
  // console.log("Contactsssssssssssssssssssssssssssssssssss:", contact);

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
  }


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



  const [chatData, setChatData] = useState([]);
  //   [
  //     { type: "date", id: "d1", text: "2 Sep 2025" },
  //     {
  //       type: "receiverAmount",
  //       id: "ra1",
  //       amount: "500",
  //       time: "1:02 pm",
  //       status: "SUCCESS",
  //       success: true,
  //       transactionType: "CREDIT",
  //       fromWallet: "John Doe",
  //       fromWalletId: "WALLET123",
  //       fromWalletIcon: Walletimg,
  //       toWallet: "My Wallet",
  //       toWalletId: "WALLET456",
  //       toWalletIcon: userimg,
  //       paymentMethod: "UPI",
  //       transactionId: "TXN1001",
  //       dateTime: "2025-09-02T13:02:00Z",
  //     },
  //     { type: "receiverMessage", id: "r1", text: "Yes, I received it. Thanks!", time: "1:08 pm" },

  //     { type: "date", id: "d2", text: "3 Sep 2025" },

  //     { type: "senderMessage", id: "s1", text: "Hey, did you get the money?", time: "1:07 pm" },

  //     {
  //       type: "senderAmount",
  //       id: "sa1",
  //       amount: "100",
  //       desc: "Electricity bill payment Sept",
  //       time: "1:07 pm",
  //       status: "FAILED",
  //       success: false,
  //       transactionType: "DEBIT",
  //       fromWallet: "My Wallet",
  //       fromWalletId: "WALLET456",
  //       fromWalletIcon: Walletimg,
  //       toWallet: "Electricity Board",
  //       toWalletId: "WALLET789",
  //       toWalletIcon: userimg,
  //       paymentMethod: "Card",
  //       transactionId: "TXN1002",
  //       dateTime: "2025-09-03T13:07:00Z",
  //       paymentTag:"this is a payment #fuel"
  //     },
  //     {
  //       type: "senderAmount",
  //       id: "sa2",
  //       amount: "200",
  //       desc: "Electricity bill payment Sept",
  //       time: "1:08 pm",
  //       status: "Paid",
  //       success: true,
  //       transactionType: "DEBIT",
  //       fromWallet: "My Wallet",
  //       fromWalletId: "WALLET456",
  //       fromWalletIcon: Walletimg,
  //       toWallet: "Electricity Board",
  //       toWalletId: "WALLET789",
  //       toWalletIcon: userimg,
  //       paymentMethod: "Card",
  //       transactionId: "TXN1002",
  //       dateTime: "2025-09-03T13:07:00Z",
  //     },
  //   ]
  // );


  const disableInput = isNewContact && chatData.length === 0;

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

  // Format time like "3:51 pm"
  const formatChatTime = (dateInput) => {
    if (!dateInput) return getCurrentTime();
    const date = new Date(dateInput);
    const localTime = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    let hours = localTime.getHours();
    const minutes = localTime.getMinutes().toString().padStart(2, "0");
    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12 || 12;

    return `${hours}:${minutes} ${ampm}`;
  };


  const maskPhoneNumber = (phoneNumber) => {
    // Example: +91 93406 61836
    const digits = phoneNumber.replace(/\D/g, ""); // remove non-digits
    const last4 = digits.slice(-4); // last 4 digits
    const masked = "xxxxxx" + last4; // mask first 6 digits
    return masked;
  };

  function formatPhoneNumber(number) {
    if (!number) return "";

    // 1️⃣ Remove all spaces and non-digit characters (except +)
    let cleaned = number.replace(/\s+/g, "").replace(/[^0-9+]/g, "");

    // 2️⃣ If number does not start with '+', add +91
    if (!cleaned.startsWith("+")) {
      cleaned = "+91" + cleaned;
    }

    // 3️⃣ Handle case where number accidentally has leading zeros
    cleaned = cleaned.replace(/^(\+91)0+/, "$1");

    return cleaned;
  }

  // add image logic

  const MAX_IMAGE_SIZE_MB = 10; // Maximum allowed size in MB
  const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024; // 10 MB in bytes
  const TARGET_COMPRESSED_SIZE = 2 * 1024 * 1024; // Target 2 MB after compression


  // Get file size from URI

  const getFileSizeFromUri = async (uri) => {
    try {
      const response = await fetch(uri);
      const blob = await response.blob();
      return blob.size;
    } catch (error) {
      console.error('Error getting file size:', error);
      return 0;
    }
  };

  /**
   * Format bytes to human readable string
   */
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  /**
   * Compress image with progressive quality reduction
   */
  const compressImage = async (imageUri, targetSize = TARGET_COMPRESSED_SIZE) => {
    try {
      console.log('🗜️ Starting image compression...');

      let quality = 80;
      let maxWidth = 1920;
      let maxHeight = 1920;
      let compressedImage = null;
      let currentSize = Infinity;
      let attempts = 0;
      const maxAttempts = 5;

      while (currentSize > targetSize && attempts < maxAttempts && quality >= 20) {
        attempts++;
        console.log(`🔄 Compression attempt ${attempts}: quality=${quality}, dimensions=${maxWidth}x${maxHeight}`);

        try {
          compressedImage = await ImageResizer.createResizedImage(
            imageUri,
            maxWidth,
            maxHeight,
            'JPEG',
            quality,
            0, // rotation
            undefined, // outputPath (undefined = temp directory)
            false, // keepMeta
            { mode: 'contain', onlyScaleDown: true }
          );

          // Get compressed file size
          currentSize = await getFileSizeFromUri(compressedImage.uri);
          console.log(`📊 Compressed size: ${formatFileSize(currentSize)}`);

          if (currentSize <= targetSize) {
            console.log('✅ Target size achieved!');
            break;
          }

          // Reduce quality and dimensions for next attempt
          quality -= 15;
          maxWidth = Math.floor(maxWidth * 0.75);
          maxHeight = Math.floor(maxHeight * 0.75);

        } catch (resizeError) {
          console.error('Resize attempt failed:', resizeError);
          break;
        }
      }

      if (compressedImage) {
        return {
          uri: compressedImage.uri,
          width: compressedImage.width,
          height: compressedImage.height,
          fileSize: currentSize,
          fileName: compressedImage.name || `compressed_${Date.now()}.jpg`,
          type: 'image/jpeg',
        };
      }

      throw new Error('Compression failed after all attempts');

    } catch (error) {
      console.error('❌ compressImage error:', error);
      throw error;
    }
  };

  // Handle image selection from gallery with size validation and compression
  const handleImagePick = async () => {
    console.log('📸 handleImagePick called');
    console.log('📊 MAX_IMAGE_SIZE_BYTES:', formatFileSize(MAX_IMAGE_SIZE_BYTES));
    console.log('📊 TARGET_COMPRESSED_SIZE:', formatFileSize(TARGET_COMPRESSED_SIZE));

    const options = {
      mediaType: 'photo',
      quality: 1,
      maxWidth: 4096,
      maxHeight: 4096,
      selectionLimit: 1,
      includeBase64: false,
    };

    try {
      const result = await launchImageLibrary(options);

      if (result.didCancel) {
        console.log('User cancelled image picker');
        return;
      }

      if (result.errorCode) {
        console.log('ImagePicker Error: ', result.errorCode, result.errorMessage);
        Alert.alert('Error', result.errorMessage || 'Failed to pick image');
        return;
      }

      if (result.assets && result.assets.length > 0) {
        const originalImage = result.assets[0];

        // 🔧 FIX: Get actual file size if not provided by image picker
        let originalSize = originalImage.fileSize;

        if (!originalSize || originalSize === 0) {
          console.log('📊 fileSize not provided by picker, fetching from URI...');
          setIsCompressing(true); // Show loader while fetching size
          try {
            originalSize = await getFileSizeFromUri(originalImage.uri);
          } catch (e) {
            console.error('Failed to get file size:', e);
            originalSize = 0;
          }
          setIsCompressing(false);
        }

        console.log(`📷 Original image size: ${formatFileSize(originalSize)}`);
        console.log(`📷 Image details:`, {
          uri: originalImage.uri,
          fileName: originalImage.fileName,
          type: originalImage.type,
          width: originalImage.width,
          height: originalImage.height,
          fileSize: originalSize,
        });

        // 🛑 CASE 1: Image is too large (> 10 MB) - REJECT
        if (originalSize > MAX_IMAGE_SIZE_BYTES) {
          Alert.alert(
            'Image Too Large',
            `The selected image is ${formatFileSize(originalSize)}. Maximum allowed size is ${MAX_IMAGE_SIZE_MB} MB. Please select a smaller image.`,
            [{ text: 'OK' }]
          );
          return;
        }

        // 🗜️ CASE 2: Image needs compression (2 MB - 10 MB)
        if (originalSize > TARGET_COMPRESSED_SIZE) {
          console.log(`🗜️ Image size ${formatFileSize(originalSize)} exceeds ${formatFileSize(TARGET_COMPRESSED_SIZE)}. Compressing...`);

          setIsCompressing(true);
          try {
            const compressed = await compressImage(originalImage.uri);

            // Update the image object with compressed data
            const processedImage = {
              ...originalImage,
              uri: compressed.uri,
              fileSize: compressed.fileSize,
              width: compressed.width,
              height: compressed.height,
              fileName: compressed.fileName,
              type: compressed.type,
              originalSize: originalSize, // Keep track of original size
            };

            setSelectedImage(processedImage);
            console.log(`✅ Compression complete: ${formatFileSize(originalSize)} → ${formatFileSize(compressed.fileSize)}`);

          } catch (err) {
            console.error('❌ Compression error:', err);

            // Fallback: Use original image if compression fails but size is under max
            Alert.alert(
              'Compression Failed',
              'Could not compress the image. Using original image.',
              [{ text: 'OK' }]
            );
            setSelectedImage({
              ...originalImage,
              fileSize: originalSize,
            });
          } finally {
            setIsCompressing(false);
          }
        }
        // ✅ CASE 3: Image is small enough (< 2 MB) - Use as-is
        else {
          console.log(`✅ Image size ${formatFileSize(originalSize)} is acceptable. No compression needed.`);
          setSelectedImage({
            ...originalImage,
            fileSize: originalSize,
          });
        }

        setImagePreviewVisible(true);
      }
    } catch (error) {
      console.error('❌ Error picking image:', error);
      Alert.alert('Error', 'Failed to open gallery. Please try again.');
      setIsCompressing(false);
    }
  };

  // Clear selected image
  const handleClearImage = () => {
    setSelectedImage(null);
    setImagePreviewVisible(false);
  };

  // Send image (placeholder - will be updated with backend integration)
  //     Send image message
  const handleSendImage = async () => {
    if (!selectedImage) {
      Alert.alert('Error', 'No image selected');
      return;
    }

    if (!isSocketConnected) {
      Alert.alert("Connection Error", "Please wait, connecting to chat server...");
      return;
    }

    try {
      setImageUploading(true);
      console.log("    Sending image...");

      // Get user data
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const senderId = userData?.uuid;
      const receiverId = formatPhoneNumber(contact?.phoneNumbers?.[0]?.number) || recipientUpiId;

      if (!senderId || !receiverId) {
        Alert.alert("Error", "Missing sender or receiver ID.");
        setImageUploading(false);
        return;
      }

      // Step 1: Upload image to server
      const imageUrl = await uploadImageToServer(selectedImage);
      console.log("    Image URL:", imageUrl);

      // Step 2: Create message object with image
      const caption = inputText.trim(); // Optional caption
      const messageObj = {
        senderId: senderId,
        receiverId: receiverId,
        content: caption, // Caption text (optional)
        isMute: isMuted,
        isBlocked: isBlocked,
        isImage: true,
        imagePath: imageUrl,
      };

      console.log("    Sending image message via WebSocket:", messageObj);

      // Step 3: Send via WebSocket
      sendMessageWS(messageObj);

      // Step 4: Add to local chat immediately
      setChatData((prev) => {
        const newMsg = {
          id: Date.now().toString(),
          type: "senderImage",
          text: caption,
          time: getCurrentTime(),
          raw: messageObj,
          isImage: true,
          imagePath: imageUrl,
        };

        const dateLabel = getDateLabel();
        const hasDateHeader = prev.some((item) => item.type === "date" && item.text === dateLabel);

        let updated = [...prev];
        if (!hasDateHeader) {
          updated.push({ type: "date", id: `date_${dateLabel}`, text: dateLabel });
        }
        updated.push(newMsg);
        return updated;
      });

      // Step 5: Clear and close modal
      setInputText("");
      setSelectedImage(null);
      setImagePreviewVisible(false);

      console.log("  Image sent successfully!");

    } catch (error) {
      console.error("     Error sending image:", error);
      Alert.alert("Error", "Failed to send image. Please try again.");
    } finally {
      setImageUploading(false);
    }
  };



  //     Upload image to server - WITH DEBUGGING
  const uploadImageToServer = async (imageAsset) => {
    try {
      console.log("    ============ IMAGE UPLOAD DEBUG START ============");

      //      Log the complete imageAsset object
      console.log("    Full imageAsset object:", JSON.stringify(imageAsset, null, 2));

      //      Log individual properties
      console.log("    imageAsset.uri:", imageAsset?.uri);
      console.log("    imageAsset.fileName:", imageAsset?.fileName);
      console.log("    imageAsset.type:", imageAsset?.type);
      console.log("    imageAsset.fileSize:", imageAsset?.fileSize);
      console.log("    imageAsset.width:", imageAsset?.width);
      console.log("    imageAsset.height:", imageAsset?.height);

      //      Check if URI exists and is valid
      if (!imageAsset?.uri) {
        console.error("     ERROR: imageAsset.uri is undefined or null!");
        throw new Error("Image URI is missing");
      }

      //      Check URI format
      console.log("    URI starts with 'file://':", imageAsset.uri.startsWith('file://'));
      console.log("    URI starts with 'content://':", imageAsset.uri.startsWith('content://'));
      console.log("    URI starts with 'ph://':", imageAsset.uri.startsWith('ph://'));

      // Generate unique filename with timestamp
      const timestamp = Date.now();
      const originalFileName = imageAsset.fileName || `image_${timestamp}.jpg`;
      const uniqueFileName = `${timestamp}_${originalFileName}`;

      console.log("    Generated uniqueFileName:", uniqueFileName);

      // Final upload URL
      const uploadUrl = `https://wallet.sundukpay.com/chat_images/${uniqueFileName}`;
      console.log("    Upload URL:", uploadUrl);

      //      Try to fetch the local file and convert to blob
      console.log("    Attempting to fetch local file...");

      let fileBlob;
      try {
        const fetchResponse = await fetch(imageAsset.uri);
        console.log("    Fetch response status:", fetchResponse.status);
        console.log("    Fetch response ok:", fetchResponse.ok);
        console.log("    Fetch response type:", fetchResponse.type);

        if (!fetchResponse.ok) {
          throw new Error(`Failed to fetch local file: ${fetchResponse.status}`);
        }

        fileBlob = await fetchResponse.blob();
        console.log("     Blob created successfully!");
        console.log("     Blob size:", fileBlob.size);
        console.log("     Blob type:", fileBlob.type);

        //      Check if blob is empty
        if (fileBlob.size === 0) {
          console.error("     ERROR: Blob size is 0! File might not exist or is empty.");
          throw new Error("Blob size is 0");
        }

      } catch (blobError) {
        console.error("     Error creating blob:", blobError);
        console.error("     Blob error message:", blobError.message);
        throw blobError;
      }

      //      Log the headers being sent
      const headers = {
        "Content-Type": imageAsset.type || "image/jpeg",
      };
      console.log("    Request headers:", JSON.stringify(headers, null, 2));

      //      PUT binary (NO FORMDATA)
      console.log("    Sending PUT request...");

      const response = await fetch(uploadUrl, {
        method: "PUT",
        headers: headers,
        body: fileBlob,
      });

      console.log("     Upload Response Status:", response.status);
      console.log("     Upload Response OK:", response.ok);
      console.log("     Upload Response Headers:", JSON.stringify([...response.headers.entries()], null, 2));

      const responseText = await response.text();
      console.log("     Upload Response Body:", responseText);

      if (!response.ok) {
        console.error("     Upload Failed!");
        console.error("     Status:", response.status);
        console.error("     Response:", responseText);
        throw new Error(`Upload failed with status ${response.status}: ${responseText}`);
      }

      console.log("  Upload success:", uploadUrl);
      console.log("    ============ IMAGE UPLOAD DEBUG END ============");

      return uploadUrl;

    } catch (error) {
      console.error("     ============ IMAGE UPLOAD ERROR ============");
      console.error("     Error name:", error.name);
      console.error("     Error message:", error.message);
      console.error("     Error stack:", error.stack);
      console.error("     ============================================");
      throw error;
    }
  };


  // --- reminders logic  ----
  // get next due date based on startDate + duration

  const safeDate = (str) => {
    if (!str) return null;

    const cleaned = String(str).replace(/\.\d+$/, "");

    // Manual parse to avoid UTC auto-shift
    const [datePart, timePart] = cleaned.split("T");
    const [y, m, d] = datePart.split("-").map(Number);

    let hh = 0, mm = 0, ss = 0;
    if (timePart) {
      const [h, min, sec = "0"] = timePart.split(":");
      hh = Number(h);
      mm = Number(min);
      ss = Number(sec);
    }

    return new Date(y, m - 1, d, hh, mm, ss); // <-- LOCAL time
  };


  const computeLabelFromNextDue = (rem, showAt) => {
    const nd = typeof rem.nextDue === "number" ? rem.nextDue : parseInt(rem.nextDue, 10);
    const nextDue = Number.isFinite(nd) ? nd : null;


    // ----------------------------------------
    //      NEW RULE — nextDue === 1 → hours left
    // ----------------------------------------
    if (nextDue === 0) {
      let parsed = null;

      if (rem.dateTime) {
        parsed = safeDate(rem.dateTime);
        if (isNaN(parsed.getTime())) parsed = null;
      }

      if (parsed) {
        const now = new Date();

        //      take ONLY THE TIME (ignore date)
        const target = new Date(
          now.getFullYear(),
          now.getMonth(),
          now.getDate(),
          parsed.getHours(),
          parsed.getMinutes(),
          parsed.getSeconds(),
          parsed.getMilliseconds()
        );

        //      if time already passed today → move to tomorrow
        if (target <= now) {
          target.setDate(target.getDate() + 1);
        }

        const diffMs = target - now;
        const hoursLeft = Math.ceil(diffMs / (1000 * 60 * 60));

        return { label: `${hoursLeft} hrs left`, overdue: false };
      }

      // fallback
      return { label: "Due", overdue: false };
    }


    // ----------------------------------------
    // nextDue > 1 → N days due (future)
    // ----------------------------------------
    if (nextDue > 0) {
      return {
        label: `${nextDue} days due`,
        overdue: false,
      };
    }

    // ----------------------------------------
    // nextDue < 0 → overdue
    // ----------------------------------------
    if (nextDue < 0) {
      const daysOverdue = Math.abs(nextDue);
      if (daysOverdue === 1) return { label: "1 day overdue", overdue: true };
      return { label: `${daysOverdue} days overdue`, overdue: true };
    }

    return { label: "", overdue: false };
  };


  const getNextDueDate = (startDateStr, duration) => {
    if (!startDateStr) return null;

    const now = new Date();
    const start = new Date(startDateStr);
    start.setHours(0, 0, 0, 0);

    const durationKey = (duration || "").toUpperCase();
    const durDays = {
      DAILY: 1,
      WEEKLY: 7,
      MONTHLY: 30,
      YEARLY: 365,
    }[durationKey] || 0;

    let next = new Date(start);

    //      If today = start date → first cycle must be next one
    if (next.toDateString() === now.toDateString()) {
      if (durationKey === "MONTHLY") next.setMonth(next.getMonth() + 1);
      else if (durationKey === "YEARLY") next.setFullYear(next.getFullYear() + 1);
      else next.setDate(next.getDate() + durDays);

      return next;
    }

    //      Standard advancing logic
    let safety = 0;
    while (next < now && safety < 500) {
      if (durationKey === "MONTHLY") next.setMonth(next.getMonth() + 1);
      else if (durationKey === "YEARLY") next.setFullYear(next.getFullYear() + 1);
      else next.setDate(next.getDate() + durDays);
      safety++;
    }

    return next;
  };


  // fetch reminders for this contact
  const loadChatReminders = useCallback(async () => {
    try {
      // Get contact number from route params DIRECTLY (not from state)
      const contactFromParams = route.params?.contact;
      const contactNumber =
        contactFromParams?.phoneNumbers?.[0]?.number ||
        contactFromParams?.phone ||
        recipientUpiId ||
        "";

      // Guard: Don't fetch if no contact number
      if (!contactNumber || contactNumber.trim() === "") {
        console.warn("⚠️ loadChatReminders: No contact number, skipping...");
        setRemindersList([]);
        return [];
      }

      console.log("📞 loadChatReminders: Fetching for contact:", contactNumber);

      setRemindersLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      const payload = {
        requestType: "FETCH_REMINDERS",
        uuid,
        contactNumber: formatPhoneNumber(contactNumber), // Format the number
        page: "0",
        size: "50",
        sortBy: "startDate",
        sortDirection: "desc",
      };

      console.log("📤 loadChatReminders payload:", JSON.stringify(payload));

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const text = await res.text();
      console.log("📥 loadChatReminders response:", text);

      if (!res.ok) {
        console.error("Failed to load reminders:", res.status, text);
        setRemindersList([]);
        return [];
      }

      const data = JSON.parse(text);
      const list = data?.reminders || data || [];

      const normalized = list
        .map(r => {
          const id = r.id ?? r.reminderId;
          const showAt = r.dateTime ? safeDate(r.dateTime) : null;
          return { ...r, id, showAt };
        })
        .filter(r => r.showAt instanceof Date && r.isAvailable !== false);

      console.log("✅ loadChatReminders: Found", normalized.length, "reminders");
      setRemindersList(normalized);
      return normalized;
    } catch (err) {
      console.error("❌ loadChatReminders error:", err);
      setRemindersList([]);
      return [];
    } finally {
      setRemindersLoading(false);
    }
  }, [route.params?.contact, recipientUpiId, BACKEND_URL]);

  // load reminders when screen mounts or contact changes
  // useFocusEffect(
  //   useCallback(() => {
  //     // Use route.params directly, not contact state
  //     const contactNumber = 
  //       route.params?.contact?.phoneNumbers?.[0]?.number ||
  //       recipientUpiId;

  //     if (!contactNumber) {
  //       console.log("⏳ useFocusEffect: No contact number yet, skipping reminders...");
  //       return;
  //     }

  //     console.log("🔄 useFocusEffect: Loading reminders for:", contactNumber);
  //     loadChatReminders();
  //   }, [route.params?.contact, recipientUpiId, BACKEND_URL])
  // );

  console.log(remindersList, "ye he remindersListttttttttttttttttttttttttttttttttttt")
  console.log(selectedReminderId, "ye he selectedReminderId");




  const formatReminderAsChatItem = (rem) => {
    // prefer backend-provided showAt (parsed) if available
    const showAt = rem.showAt instanceof Date ? rem.showAt : (rem.dateTime ? safeDate(rem.dateTime) : null);
    // fallback to computed next due if needed (but we filtered out reminders without showAt)
    const usedDate = showAt || getNextDueDate(rem.startDate, rem.duration) || new Date();

    // compute time-left label from showAt
    const { label, overdue } = computeLabelFromNextDue(rem, showAt);

    // format date header like "7 Nov 2025" or "Today"
    const monthNamesShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const today = new Date();
    const todayFormatted = `${today.getDate()} ${monthNamesShort[today.getMonth()]} ${today.getFullYear()}`;

    const candidateLabel = `${usedDate.getDate()} ${monthNamesShort[usedDate.getMonth()]} ${usedDate.getFullYear()}`;
    const dateLabel = candidateLabel === todayFormatted ? "Today" : candidateLabel;

    // time ISO for ordering
    const timeIso = usedDate.toISOString();

    // UI-friendly displayed time (e.g., "4:42 am")
    const displayTime = (() => {
      const d = usedDate;
      let hours = d.getHours();
      const minutes = d.getMinutes().toString().padStart(2, "0");
      const ampm = hours >= 12 ? "pm" : "am";
      hours = hours % 12 || 12;
      return `${hours}:${minutes} ${ampm}`;
    })();

    return {
      id: rem.reminderId,
      type: "reminder",
      raw: rem,
      title: rem.remark || rem.title || "Reminder",
      amount: rem.amount ? String(rem.amount) : null,
      nextDue: usedDate,
      showAt: usedDate,
      timeLeft: label,
      overdue,
      dateLabel,
      time: timeIso,   // used for ordering
      displayTime,     // used for UI (shows time)
      displayDate: dateLabel, // for UI header or small text
    };
  };

  const mergeChatAndReminders = (messagesWithDateHeaders, reminderItems) => {
    // messagesWithDateHeaders: array already containing date headers and items in groups:
    //  [{ type: "date", text: "7 Nov 2025" }, {..message..}, ...]
    // We'll convert to buckets keyed by date label, merge, sort and rebuild.

    const monthNamesShort = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    // Build map from messagesWithDateHeaders
    const buckets = {}; // { "7 Nov 2025": [items...] }

    let currentDate = null;
    messagesWithDateHeaders.forEach((entry) => {
      if (entry.type === "date") {
        currentDate = entry.text;
        if (!buckets[currentDate]) buckets[currentDate] = [];
      } else {
        const label = entry.dateLabel || currentDate || "Unknown";
        if (!buckets[label]) buckets[label] = [];
        buckets[label].push(entry);
      }
    });

    // Insert reminders into buckets using reminder.dateLabel
    reminderItems.forEach(r => {
      const d = r.dateLabel || "Unknown";
      if (!buckets[d]) buckets[d] = [];
      buckets[d].push(r);
    });

    // Sort bucket keys (dates) chronologically
    const parseLabelToDate = (label) => {
      if (label === "Today") return new Date(); // treat Today as now
      const parts = label.split(" ");
      if (parts.length === 3) {
        const [d, m, y] = parts;
        const mIndex = monthNamesShort.indexOf(m);
        if (mIndex >= 0) return new Date(parseInt(y, 10), mIndex, parseInt(d, 10));
      }
      const parsed = new Date(label);
      return isNaN(parsed) ? new Date(0) : parsed;
    };

    const sortedLabels = Object.keys(buckets).sort((a, b) => parseLabelToDate(a) - parseLabelToDate(b));

    // For each bucket, sort items by time (oldest -> newest)
    sortedLabels.forEach(lbl => {
      buckets[lbl].sort((A, B) => {
        const ta = safeDate(A.time || A.dateTime || A.raw?.dateTime || 0)
        const tb = safeDate(B.time || B.dateTime || B.raw?.dateTime || 0)
        return ta - tb;
      });
    });

    // Build final array with date headers and items
    const out = [];
    sortedLabels.forEach(lbl => {
      out.push({ type: "date", id: `date_${lbl}`, text: lbl });
      buckets[lbl].forEach(item => out.push(item));
    });

    return out;
  };


  useEffect(() => {
    if (!rawMessages) return; // wait until messages loaded
    // format reminders (may be empty)
    const reminderItems = (remindersList || []).map(formatReminderAsChatItem);
    const finalList = mergeChatAndReminders(rawMessages, reminderItems);
    setChatData(finalList);
  }, [rawMessages, remindersList]);


  // Block Modal
  const BlockModal = () => {

    const isUnblockMode = modalMode === "unblock";

    return (
      <Modal transparent visible={blockVisible} animationType="slide">
        <Pressable style={Block.overlay} onPress={() => setBlockVisible(false)}>
          <Pressable style={Block.container}>
            {/* Success Icon */}
            <Image source={isUnblockMode ? UnblockImg : BlockImg} style={Block.Image} />

            {/* Title */}
            <Text style={Block.title}>Block this user</Text>
            <Text style={Block.subtitle1}>
              {isUnblockMode
                ? "If you unblock, this user will be able to transfer money and chat with you."
                : "Once blocked, this user won't be able to message you or see your profile."}
            </Text>

            {/* Action buttons */}
            <View style={Block.buttonsRow}>
              <TouchableOpacity
                style={[Block.doneBtnNO,]}
                onPress={() => setBlockVisible(false)}
              >
                <Text style={Block.doneBtnTextNO}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[Block.doneBtnYES,]}
                onPress={() => {
                  const newVal = !isBlocked;
                  setIsBlocked((prev) => !prev);
                  setBlockVisible(false);
                  handleSend("BLOCK_UPDATED", newVal);
                  Alert.alert(
                    isUnblockMode ? "Unblocked" : "Blocked",
                    `${contact?.displayName || "User"} has been ${isUnblockMode ? "unblocked" : "blocked"}.`
                  );
                }}
              >
                <Text style={Block.doneBtnTextYES}>{isUnblockMode ? "Unblock" : "Block"}</Text>
              </TouchableOpacity>
            </View>

          </Pressable>
        </Pressable>
      </Modal>
    );
  };




  // ---------------------- fetchChatHistory ----------------------
  const fetchChatHistory = async (receiverIdOverride = null) => {
    try {
      setLoading(true);
      console.log("     [fetchChatHistory] Starting.................");

      // Get logged-in user
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;

      const senderId = userData?.uuid;

      // Use override if provided, otherwise try contact state, then route params
      const receiverId = receiverIdOverride ||
        formatPhoneNumber(contact?.phoneNumbers?.[0]?.number) ||
        formatPhoneNumber(route.params?.contact?.phoneNumbers?.[0]?.number) ||
        recipientUpiId;

      console.log("👤 [fetchChatHistory] senderId:", senderId);
      console.log("👤 [fetchChatHistory] receiverId:", receiverId);

      if (!senderId || !receiverId) {
        console.warn("⚠️ Missing senderId or receiverId");
        setLoading(false);
        return;
      }

      // Check if UPI user - use route params as fallback
      const contactUpiId = contact?.recipientUpiId || route.params?.contact?.recipientUpiId;
      const isUpiUser = Boolean(recipientUpiId || contactUpiId);
      console.log("💳 [fetchChatHistory] isUpiUser:", isUpiUser);

      let rawItems = [];

      /* ======================================================
            CASE 1: UPI USER → ONLY WALLET TRANSACTIONS
      ====================================================== */
      if (isUpiUser) {
        const upi = recipientUpiId || contactUpiId;
        console.log("   [UPI FLOW] UPI ID:", upi);

        const walletPayload = {
          uuid: senderId,
          recipientUpiId: upi,
          requestType: "FETCH_TRANSACTIONS",
        };
        console.log("    [UPI FLOW] Payload:", JSON.stringify(walletPayload));

        const res = await fetch(
          `${BACKEND_URL}/api/sunduk-service/wallet`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(walletPayload),
          }
        );

        console.log("     [UPI FLOW] Response Status:", res.status);

        if (!res.ok) throw new Error(`Wallet API error ${res.status}`);

        const walletData = await res.json();
        console.log("     [UPI FLOW] Wallet Data:", JSON.stringify(walletData, null, 2));
        console.log("     [UPI FLOW] Transaction History:", walletData?.transactionHistory);

        rawItems = (walletData?.transactionHistory || []).map(tx => ({
          type: "TRANSACTION",
          data: tx,
        }));
        console.log("📋 [UPI FLOW] Mapped rawItems:", rawItems.length, "items");
      }

      /* ======================================================
              CASE 2: PHONE NUMBER USER → CHAT + TRANSACTIONS
      ====================================================== */
      else {
        const chatPayload = { senderId, receiverId };
        console.log("     [CHAT FLOW] Payload:", JSON.stringify(chatPayload));

        const res = await fetch(
          `${BACKEND_URL}/api/sunduk-service/chatHistory`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "include",
            body: JSON.stringify(chatPayload),
          }
        );

        console.log("     [CHAT FLOW] Response Status:", res.status);

        if (!res.ok) throw new Error(`Chat API error ${res.status}`);

        rawItems = await res.json();
        console.log("📋 [CHAT FLOW] Raw Response from Backend:", JSON.stringify(rawItems, null, 2));
        console.log("📋 [CHAT FLOW] Total Items:", rawItems?.length);

        if (rawItems?.length > 0) {
          console.log("📋 [CHAT FLOW] First Item:", JSON.stringify(rawItems[0], null, 2));
          console.log("📋 [CHAT FLOW] Item Types:", rawItems.map(i => i.type));
        }
      }

      if (!Array.isArray(rawItems)) {
        console.warn("⚠️ Invalid history format:", rawItems);
        setLoading(false);
        return;
      }

      console.log("📊 [fetchChatHistory] Total rawItems:", rawItems.length);

      /* ======================================================
         📅 DATE GROUPING & UI FORMATTING (COMMON)
      ====================================================== */

      const today = new Date();
      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const todayFormatted = `${today.getDate()} ${monthNames[today.getMonth()]} ${today.getFullYear()}`;

      const grouped = {};

      rawItems.forEach((item, index) => {
        const msgType = item.type;
        const msgData = item.data;

        console.log(`🔄 [Item ${index}] Type: ${msgType}`);

        if (!msgData) {
          console.log(`⚠️ [Item ${index}] No data, skipping`);
          return;
        }

        let dateLabel = msgData.date || "Unknown Date";

        try {
          const parsed = new Date(dateLabel);
          if (!isNaN(parsed)) {
            dateLabel = `${parsed.getDate()} ${monthNames[parsed.getMonth()]} ${parsed.getFullYear()}`;
          }
        } catch { }

        if (dateLabel === todayFormatted) dateLabel = "Today";

        let message = null;

        /* CHAT */
        if (msgType === "CHAT" || msgType === "CHAT_MESSAGE") {
          console.log(`     [Item ${index}] Processing as CHAT`);

          const isImageMessage = msgData.isImage === true;
          const imagePath = msgData.imagePath || "";

          message = {
            id: msgData.messageId || Math.random().toString(),
            type: msgData.senderId === senderId
              ? (isImageMessage ? "senderImage" : "senderMessage")
              : (isImageMessage ? "receiverImage" : "receiverMessage"),
            text: msgData.content || "",
            time: msgData.time || formatChatTime(msgData.chatDateTime || msgData.dateTime),
            raw: msgData,
            category: "CHAT",
            isImage: isImageMessage,
            imagePath: imagePath,
          };
        }

        /* 💸 TRANSACTION */
        else if (msgType === "TRANSACTION" || msgType === "TRANSACTION_MESSAGE") {
          console.log(`💸 [Item ${index}] Processing as TRANSACTION`);
          const isSender =
            msgData.transactionType === "DEBIT" ||
            msgData.fromPhoneNumber === userData?.phoneNumber;

          const status =
            msgData.status === "FAILED"
              ? "Failed"
              : msgData.status === "SUCCESS"
                ? isSender ? "Paid" : "Received"
                : "Pending";

          const safeDateObj = new Date(
            msgData.chatDateTime || msgData.dateTime
          );

          const time = safeDateObj
            ? `${safeDateObj.getHours() % 12 || 12}:${safeDateObj.getMinutes().toString().padStart(2, "0")} ${safeDateObj.getHours() >= 12 ? "pm" : "am"}`
            : "";

          message = {
            id: msgData.transactionId || `tx_${Math.random()}`,
            type: isSender ? "senderAmount" : "receiverAmount",
            status,
            success: status !== "FAILED",
            time,
            amount: msgData.amount?.toString() || "0",
            transactionId: msgData.transactionId,
            transactionType: msgData.transactionType,
            paymentMethod: msgData.paymentMethod,
            fromWallet: msgData.fromWallet,
            toWallet: msgData.toWallet,
            fromWalletIcon: msgData.fromWalletIcon || "mainWallet",
            toWalletIcon: msgData.toWalletIcon || "external",
            raw: msgData,
            category: "TRANSACTION",
            paymentTag: msgData.paymentTag,
          };
        } else {
          console.log(`❓ [Item ${index}] Unknown type: ${msgType}`);
        }

        if (!message) {
          console.log(`⚠️ [Item ${index}] No message created`);
          return;
        }

        if (!grouped[dateLabel]) grouped[dateLabel] = [];
        grouped[dateLabel].push(message);
      });

      /* ======================================================
         FINAL FLAT LIST DATA
      ====================================================== */

      const dateLabels = Object.keys(grouped);
      console.log("📅 [fetchChatHistory] Date Groups:", dateLabels);

      const mergedWithDates = [];

      dateLabels.forEach((label) => {
        mergedWithDates.push({
          type: "date",
          id: `date_${label}`,
          text: label,
        });
        grouped[label].forEach((m) => mergedWithDates.push(m));
      });

      console.log("  [fetchChatHistory] Final mergedWithDates:", mergedWithDates.length, "items");

      // Update state
      setRawMessages(mergedWithDates);
      setLoading(false);

      const lastChatMessage = rawItems
        .filter(item => item.type === "CHAT")
        .map(item => item.data)
        .pop();

      console.log("📨 [fetchChatHistory] Last Chat Message:", lastChatMessage);

      if (lastChatMessage) {
        if (lastChatMessage.isMute !== undefined) {
          console.log("🔇 Backend mute status from history:", lastChatMessage.isMute);
          setIsMuted(lastChatMessage.isMute);
        }
        if (lastChatMessage.isBlocked !== undefined) {
          console.log("🚫 Backend block status:", lastChatMessage.isBlocked);
          setIsBlocked(lastChatMessage.isBlocked);
        }
      }

      console.log("🎉 [fetchChatHistory] Completed!");

    } catch (error) {
      console.error("     [fetchChatHistory] Error:", error);
      console.error("     [fetchChatHistory] Error Message:", error.message);
      setLoading(false);
    }
  };


  // ---------------------- handleSend ----------------------
  const handleSend = async (overrideInput, value) => {
    try {
      const input = overrideInput ?? inputText.trim();
      if (!input) return;

      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;

      const senderId = userData?.uuid; //   use UUID from login response
      const senderPhone = userData?.uuid;
      const receiverId = formatPhoneNumber(contact?.phoneNumbers?.[0]?.number) || recipientUpiId;
      const sourceWalletId = selectedPot?.id; //   pot or wallet selected in your UI

      if (input === "MUTE_UPDATED") {

        const payload = {
          senderId: senderPhone,
          receiverId: receiverId,
          content: '',
          isMute: value,
        };

        console.log("Sending mute update:", payload);
        sendMessageWS(payload);
        setMutedUser(value);
        return;
      }

      if (input === "BLOCK_UPDATED") {

        const payload = {
          senderId: senderPhone,
          receiverId: receiverId,
          // content: '',
          isBlocked: value,
        };

        console.log("Sending mute update:", payload);
        sendMessageWS(payload);
        setIsBlocked(value);
        return;
      }

      if (!senderId || !receiverId) {
        Alert.alert("Error", "Missing sender or receiver ID.");
        return;
      }

      setInputText(""); // clear text input immediately

      //      Check if the input is a valid amount (only numbers allowed)
      const isAmount = /^[0-9]*\.?[0-9]+$/.test(input); // This ensures only valid amounts like "12", "12.34", etc.

      //      Normal text message
      if (!isAmount) {
        if (!isSocketConnected) {
          Alert.alert("Connection Error", "Please wait, connecting to chat server...");
          return;
        }

        if (input === "BLOCK_UPDATED" || input === "MUTE_UPDATED") {
          return; // just return safely
        }

        console.log("Mute when sending backend:", isMuted);

        const messageObj = {
          senderId: senderPhone,
          receiverId,
          content: input,
          isMute: isMuted,
          isBlocked: isBlocked,
          isImage: false,
          imagePath: ""
        };

        sendMessageWS(messageObj); // send over WebSocket

        console.log(messageObj);

        // locally add message bubble
        setChatData((prev) => {
          const newMsg = {
            id: Date.now().toString(),
            type: "senderMessage",
            text: input,
            time: getCurrentTime(),
            raw: messageObj,
          };

          const dateLabel = getDateLabel();
          const hasDateHeader = prev.some((item) => item.type === "date" && item.text === dateLabel);

          let updated = [...prev];
          if (!hasDateHeader) {
            updated.push({ type: "date", id: `date_${dateLabel}`, text: dateLabel });
          }
          updated.push(newMsg);
          return updated;
        });
        return;
      }
      else if (isAmount && parseFloat(input) <= 0) {
        Alert.alert("Invalid Amount", "Please enter an amount greater than zero.");
        return;
      }
      //      Amount message (Payment flow)
      else {
        const amount = parseFloat(input);
        const tempId = Date.now().toString();
        const paymentTag = tagText ? tagText : ""; //   new field
        // navigate to AuthMPIN to authorize the transfer
        if (contact.recipientUpiId || recipientUpiId) {

          navigation.navigate("AuthMPIN", {
            fromChat: true,
            recipientUpiId: contact.recipientUpiId || recipientUpiId,
            tempId,
            senderId,
            senderPhone,
            receiverId,
            receiverName: contact?.displayName || receiverId,
            receiverImg: contact?.photo || null,
            amount: amount.toString(),
            sourceWalletId,
            sourcePotImg: selectedPot?.img || null,
            sourcePotName: selectedPot?.name || "Pot",
            targetWalletId: receiverId, // or backend’s destination identifier
            targetWalletName: contact?.displayName || "unknown",
            remark: `Chat transfer of ${amount}`,
            paymentTag: paymentTag,
            selectedReminderId,
          });

        } else {
          navigation.navigate("AuthMPIN", {
            fromChat: true,
            tempId,
            senderId,
            senderPhone,
            receiverId,
            receiverName: contact?.displayName || receiverId,
            receiverImg: contact?.photo || null,
            amount: amount.toString(),
            sourceWalletId,
            sourcePotImg: selectedPot?.img || null,
            sourcePotName: selectedPot?.name || "Pot",
            targetWalletId: receiverId, // or backend’s destination identifier
            targetWalletName: contact?.displayName || "unknown",
            remark: `Chat transfer of ${amount}`,
            paymentTag: paymentTag,
            selectedReminderId,
            setSelectedReminderId
          });
        }
        return;
      }
    } catch (err) {
      console.error("   handleSend error:", err);
      Alert.alert("Error", err.message || "Something went wrong.");
    }
  };

  // 🕒 Helper: formatted date label (Today / 6 Nov 2025)
  const getDateLabel = () => {
    const now = new Date();
    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];
    const today = new Date();
    const isToday =
      now.getDate() === today.getDate() &&
      now.getMonth() === today.getMonth() &&
      now.getFullYear() === today.getFullYear();
    return isToday
      ? "Today"
      : `${now.getDate()} ${months[now.getMonth()]} ${now.getFullYear()}`;
  };




  // 🔽 Auto-scroll only when a new message is added (not every render)
  useEffect(() => {
    if (
      flatListRef.current &&
      !flatListRef.current.isUserScrolling && // only if user isn’t scrolling
      chatData.length > 0
    ) {
      flatListRef.current.scrollToOffset({ offset: 0, animated: true });
    }
  }, [chatData]);


  const BACKEND_SOCKET_URL = `wss://${Domain_URL}/api/sunduk-service/ws`;


  //   Fetch current user from AsyncStorage
  useEffect(() => {
    AsyncStorage.getItem("userData").then((data) => {
      const parsed = data ? JSON.parse(data) : null;
      setMyUserId(parsed?.phoneNumber || null);
    });
  }, []);

  //   Handle WebSocket connection on focus
  //   Unified useFocusEffect for chat history, transactions & WebSocket
  useFocusEffect(
    useCallback(() => {
      let active = true;

      const init = async () => {
        // Get contact from route params DIRECTLY (not from state which might be null)
        const contactFromParams = route.params?.contact;
        const phoneNumber = contactFromParams?.phoneNumbers?.[0]?.number;
        const receiverIdToUse = formatPhoneNumber(phoneNumber) || recipientUpiId;

        // Guard: Don't proceed if no receiver ID
        if (!receiverIdToUse) {
          console.log("⏳ [useFocusEffect] No receiver ID yet, waiting...");
          return;
        }

        console.log("✅ [useFocusEffect] Initializing with receiver:", receiverIdToUse);

        // Fetch chat history with the receiver ID
        await fetchChatHistory(receiverIdToUse);

        // Load reminders
        await loadChatReminders();

        // Connect WebSocket for live chat
        const storedUser = await AsyncStorage.getItem("userData");
        const userData = storedUser ? JSON.parse(storedUser) : null;
        const userIdToUse = userData?.uuid || "unknownUser";

        console.log("🔌 Connecting WebSocket for user:", userIdToUse);
        console.log("🔌 Connecting with receiver:", receiverIdToUse);

        if (active && receiverIdToUse) {
          connectWebSocket(
            onMessageReceived,
            userIdToUse,
            BACKEND_SOCKET_URL,
            () => {
              if (active) setIsSocketConnected(true);
            },
            () => {
              if (active) setIsSocketConnected(false);
            },
            receiverIdToUse
          );
        }
      };

      init();

      // Cleanup on screen unfocus
      return () => {
        active = false;
        disconnectWebSocket();
        setIsSocketConnected(false);
      };
    }, [route.params?.contact, recipientUpiId])
  );


  //   Handle message received from socket
  const onMessageReceived = (message) => {
    try {
      console.log("     Incoming WebSocket message:", message);

      const isImageMessage = message.isImage === true;

      setChatData((prev) => {
        const newMsg = {
          id: message.messageId || `${Date.now()}_${Math.random()}`,
          type: message.senderId === myUserId
            ? (isImageMessage ? "senderImage" : "senderMessage")
            : (isImageMessage ? "receiverImage" : "receiverMessage"),
          text: message.content || "",
          time: getCurrentTime(),
          raw: message,
          isImage: isImageMessage,
          imagePath: message.imagePath || "",
        };

        const msgDate = new Date(message.timestamp || Date.now());
        const localDate = new Date(msgDate.getTime() - msgDate.getTimezoneOffset() * 60000);

        const today = new Date();
        const isToday =
          localDate.getDate() === today.getDate() &&
          localDate.getMonth() === today.getMonth() &&
          localDate.getFullYear() === today.getFullYear();

        const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
        const dateLabel = isToday
          ? "Today"
          : `${localDate.getDate()} ${months[localDate.getMonth()]} ${localDate.getFullYear()}`;

        const hasDateHeader = prev.some((item) => item.type === "date" && item.text === dateLabel);

        let updated = [...prev];

        if (!hasDateHeader) {
          updated.push({
            type: "date",
            id: `date_${dateLabel}`,
            text: dateLabel,
          });
        }

        updated.push(newMsg);

        return updated;
      });
    } catch (err) {
      console.error("Error processing incoming message:", err);
    }
  };


  // 🧩 Listen for chat transfer status updates emitted from AuthMPIN
  useEffect(() => {
    const handleTxUpdate = ({ tempId, success, enrichedData }) => {
      console.log("     Received CHAT_TX_UPDATEEEEEEEEEEEEEEEEE:", enrichedData.paymentTag);

      setChatData((prev) => {
        const dateLabel = new Date().toLocaleDateString();
        const hasDateHeader = prev.some(
          (item) => item.type === "date" && item.text === dateLabel
        );

        const newMsg = {
          id: tempId,
          type: "senderAmount",
          amount: enrichedData?.amount || "0",
          status: success ? "Success" : "Failed",
          enrichedData,
          time: new Date(enrichedData?.dateTime || new Date()).toLocaleTimeString(),
        };

        let updated = [...prev];
        if (!hasDateHeader) {
          updated.push({ type: "date", id: `date_${dateLabel}`, text: dateLabel });
        }
        updated.push(newMsg);
        return updated;
      });
    };

    eventBus.on("CHAT_TX_UPDATE", handleTxUpdate);
    return () => eventBus.removeListener("CHAT_TX_UPDATE", handleTxUpdate);
  }, []);


  //      Render chat items
  const renderItem = ({ item }) => {

    switch (item.type) {
      case "date":
        return <Text style={styles.dateDivider}>{item.text}</Text>;

      case "senderMessage":
        if (!item.text || item.text.trim() === "") return null;
        return (
          <View style={styles.messageBubbleRight}>
            <Text style={styles.messageTextRight}>{item.text}</Text>
            <Text style={styles.timeText}>{item.time}</Text>
          </View>
        );

      case "receiverMessage":
        if (!item.text || item.text.trim() === "") return null;
        return (
          <View style={styles.messageBubbleLeft}>
            <Text style={styles.messageTextLeft}>{item.text}</Text>
            <Text style={styles.timeTextLight}>{item.time}</Text>
          </View>
        );

      //     NEW: Receiver Image Message
      case "receiverImage":
        return (
          <View style={styles.imageBubbleLeft}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                // Optional: Open full screen image viewer
                setSelectedImage({ uri: item.imagePath });
                setImagePreviewVisible(true);
              }}
            >
              <Image
                source={{ uri: item.imagePath }}
                style={styles.chatImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            {/* Show caption if exists */}
            {item.text && item.text.trim() !== "" && (
              <Text style={styles.imageCaptionLeft}>{item.text}</Text>
            )}
            <Text style={styles.imageTimeLeft}>{item.time}</Text>
          </View>
        );

      //     Sender Image Message
      case "senderImage":
        return (
          <View style={styles.imageBubbleRight}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setSelectedImage({ uri: item.imagePath });
                setImagePreviewVisible(true);
              }}
            >
              <Image
                source={{ uri: item.imagePath }}
                style={styles.chatImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
            {/* Show caption if exists */}
            {item.text && item.text.trim() !== "" && (
              <Text style={styles.imageCaptionRight}>{item.text}</Text>
            )}
            <Text style={styles.imageTimeRight}>{item.time}</Text>
          </View>
        );

      case "senderAmount": {
        const tx = item.raw || item;
        const isCredit = tx.transactionType === "CREDIT";
        const topLine = isCredit ? "Received From" : "Paid To";

        // Safe extractions and fallbacks
        const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
        const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
        const walletId = tx.toWalletId || tx.fromWalletId;
        const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
        const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;
        const paymentTag = tx.paymentTag ? tx.paymentTag : ""
        // Attempt to reuse any icons passed from backend, otherwise fallback to default
        const leftsideImage = userimg || null;
        const rightsideImage = Walletimg || null;
        const paymentMethod = tx.paymentMethod || tx.method || "UPI";

        return (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("TransactionDetailsScreenUser", {
                data: {
                  name: externalLabel || "Unknown",
                  walletId: walletId,
                  amount: tx.amount || item.amount,
                  date: tx.dateTime || new Date().toISOString(),
                  transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                  moneytransfertype: topLine,
                  paymentMethod: paymentMethod,
                  leftsideLabel: contact.displayName || "No name",
                  leftsideImage: leftsideImage,
                  leftsideId: contact.recipientUpiId || "no id",
                  rightsideLabel: selfLabel,
                  rightsideImage: rightsideImage,
                  rightsideId: rightsideId,
                  remark: paymentTag || null
                },
                pot: { id: walletId, name: externalLabel },
                status: tx.status === "FAILED" ? "failed" : "success",
              })
            }
            activeOpacity={0.8}
            style={[
              styles.transactionCard,
              paymentTag && { padding: scale(12) },
              item.pending
                ? { backgroundColor: "#FFF7E0" }
                : item.success
                  ? styles.paidCard
                  : styles.failedCard,
              styles.rightAlign,
            ]}
          >
            <View style=
              {[styles.row, { justifyContent: "space-between", }]}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                <Text style={styles.AED}>AED</Text>
                <Text style={[styles.amountText, { color: "#C7A348" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color="#C7A348" />
            </View>
            {paymentTag && (() => {
              const shortText =
                paymentTag.length > 25
                  ? paymentTag.substring(0, 25) + "..."
                  : paymentTag
              return (<Text
                numberOfLines={1} // ⛔ show single line only
                // ellipsizeMode="tail" // ➕ add "..." at the end
                style={{ flexWrap: "wrap", marginTop: scale(6) }}>
                {shortText.split(/(\#[A-Za-z0-9_]+)/g).map((part, index) => {
                  const isTag = part.startsWith("#");
                  return (
                    <Text
                      key={index}
                      style={{
                        color: isTag ? "#C7A348" : "#00000075", // 🟡 Yellow for tag, gray for normal text
                        fontWeight: isTag ? "600" : "400",
                        fontSize: scale(13),
                      }}
                    >
                      {part}
                    </Text>
                  );
                })}
              </Text>)
            })()}
            <View style={styles.separatorLight} />
            <View style={styles.row}>
              <HugeiconsIcon
                icon={
                  item.pending
                    ? MoreVerticalIcon
                    : item.success
                      ? CheckmarkCircle02Icon
                      : CancelCircleIcon
                }
                size={scale(18)}
                color={item.pending ? "gray" : item.success ? "#0A800EC2" : "#D9534F"}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: item.pending ? "gray" : item.success ? "#0A800E75" : "#D9534F" },
                ]}
              >
                {item.status} {item.pending ? "" : `at ${item.time}`}
              </Text>
            </View>
          </TouchableOpacity>
        );
      }
      case "receiverAmount": {

        const tx = item.raw || item;
        const isCredit = tx.transactionType === "CREDIT";
        const topLine = isCredit ? "Received From" : "Paid To";

        const externalLabel = isCredit ? tx.fromWallet || tx.fromWalletName : tx.toWallet || tx.toWalletName;
        const selfLabel = isCredit ? tx.toWallet || tx.toWalletName : tx.fromWallet || tx.fromWalletName;
        const walletId = tx.toWalletId || tx.fromWalletId;
        const leftsideId = isCredit ? tx.fromWalletId : tx.toWalletId;
        const rightsideId = isCredit ? tx.toWalletId : tx.fromWalletId;

        const leftsideImage = userimg || null;
        const rightsideImage = Walletimg || null;

        const paymentMethod = tx.paymentMethod || tx.method || "UPI";
        return (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("TransactionDetailsScreenUser", {
                data: {
                  name: externalLabel || "Unknown",
                  walletId: walletId,
                  amount: tx.amount || item.amount,
                  date: tx.dateTime || new Date().toISOString(),
                  transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                  moneytransfertype: topLine,
                  paymentMethod: paymentMethod,
                  leftsideLabel: contact.displayName || "no name",
                  leftsideImage: leftsideImage,
                  leftsideId: contact.recipientUpiId || "No id",
                  rightsideLabel: selfLabel,
                  rightsideImage: rightsideImage,
                  rightsideId: rightsideId,
                },
                pot: { id: walletId, name: externalLabel },
                status: tx.status === "FAILED" ? "failed" : "success",
              })
            }
            activeOpacity={0.8} style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}>
            <View style={[styles.row, { justifyContent: "space-between" }]}>
              <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                <Text style={[styles.AED, { color: "#FFFFFFA6" }]}>AED</Text>
                <Text style={[styles.amountText, { color: "#fff" }]}>{item.amount}</Text>
              </View>
              <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color="#fff" />
            </View>
            <View style={styles.separator} />
            <View style={styles.row}>
              <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(18)} color="#fff" />
              <Text style={[styles.statusText, { color: "#FFFFFFA6" }]}>
                {item.status} at {item.time}
              </Text>
            </View>
          </TouchableOpacity>
        );
      }
      case "reminder": {

        const rem = item.raw || item;
        // If merged item passed, use item fields (displayTime, timeLeft, etc.)
        const leftLabel = item.timeLeft || computeLabelFromNextDue(rem, item.showAt).label;
        const overdue = item.overdue ?? computeLabelFromNextDue(rem, item.showAt).overdue;

        // hide rule (same as before)
        if (!leftLabel) return null;

        const freqLabel = rem.duration ? rem.duration.charAt(0).toUpperCase() + rem.duration.slice(1).toLowerCase() : "One time";
        const amount = rem.amount ? String(rem.amount) : null;
        const title = rem.remark || rem.contactName || "Reminder";


        return (
          <View style={[styles.reminderCard, overdue && { borderColor: "red", borderWidth: 1 }]}>
            <View style={styles.LeftSideReminder}>
              <View style={[styles.daysLeftBadge, overdue && { backgroundColor: "#ffe5e5", borderColor: "red", borderWidth: 1 }]}>
                <Text style={[styles.daysLeftText, overdue && { color: "red" }]}>{leftLabel}</Text>
              </View>

              <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1), marginTop: scale(8) }}>
                {amount ? (
                  <>
                    <Text style={styles.AED}>AED</Text>
                    <Text style={[styles.amountText, { color: "#C7A348" }]}>{amount}</Text>
                  </>
                ) : (
                  <Text style={styles.AED}>No Amount</Text>
                )}
              </View>
            </View>

            <View style={styles.RightSideReminder}>
              <Text style={styles.frequencyText}>{freqLabel}</Text>
              <Text style={[styles.reminderTitle, title === "you haven't added a remark" && { color: "#00000075" }]} numberOfLines={2}>
                {title}
              </Text>

              <TouchableOpacity
                style={styles.payButton}
                onPress={() => {

                  setInputText(String(rem.amount));
                  setIsNumericInput(true);
                  setIsInputActive(true);
                  setSelectedReminderId(rem.id);
                  setTimeout(() => inputRef?.current?.focus?.(), 80);

                }}
              >
                <Text style={styles.payButtonText}>Pay</Text>
              </TouchableOpacity>
            </View>
          </View>
        );
      }


      default:
        return null;
    }
  };


  const handleSaveContact = async (contact) => {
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
            Alert.alert("Success", "Contact saved successfully!");
            // setIsNewContact(true);
            setIsContactSaved(true);
            setIsNewContact(false);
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

  if (!contact) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <ActivityIndicator size="large" color="#C19945" />
          <Text style={{ marginTop: 10, color: '#666' }}>Loading contact...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* <View> */}
      {/* Header */}
      <View style={[styles.header, { marginTop: verticalScale(0) }]}>
        <TouchableOpacity style={{ marginLeft: scale(4) }} onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={28} color="black" />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {contact.displayName && contact.displayName.length > 0
                ? contact.displayName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
                : name
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase()
              }
            </Text>
          </View>
          <View>
            <Text style={styles.contactName}>{contact.displayName && contact.displayName.length > 0 ? contact.displayName : name}</Text>
            <Text style={styles.contactNumber}>
              {contact?.phoneNumbers?.length > 0 && contact.phoneNumbers[0]?.number
                ? contact.phoneNumbers[0]?.number
                : recipientUpiId}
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
                  activeOpacity={1}
                  style={styles.menuItem}
                  onPress={async () => {
                    try {
                      setMenuVisible(false);

                      const contactName =
                        contact.displayName || contact.name;

                      const contactNumber = contact?.phoneNumbers?.[0]?.number
                        ? formatPhoneNumber(contact.phoneNumbers[0].number)
                        : contact?.phone;


                      // Small delay: Bettejr UI closing animation
                      setTimeout(async () => {
                        try {
                          const BASE_URL = `${BACKEND_URL}/api/sunduk-service/wallet`;

                          const storedUser = await AsyncStorage.getItem("userData");

                          // 🧩 Safe JSON parse
                          let userData = null;
                          try {
                            userData = storedUser ? JSON.parse(storedUser) : null;
                          } catch (err) {
                            console.warn("⚠ Invalid userData JSON", storedUser);
                          }

                          const uuid = userData?.uuid;

                          const payload = {
                            requestType: "FETCH_REMINDERS",
                            uuid,
                            contactNumber,
                            page: "0",
                            size: "10",
                            sortBy: "startDate",
                            sortDirection: "desc",
                          };

                          const response = await fetch(BASE_URL, {
                            method: "POST",
                            headers: { "Content-Type": "application/json" },
                            body: JSON.stringify(payload),
                          });

                          const text = await response.text(); // raw response

                          if (!response.ok) {
                            console.error("   Server Error:", response.status, text);
                            throw new Error(`HTTP Error ${response.status}`);
                          }

                          let data;
                          try {
                            data = JSON.parse(text); // safe parse
                            console.log(data, "YE REMINDER KA DATAAAAAAAAAAAA HEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEE")
                          } catch (err) {
                            console.error("   Backend returned NON-JSON response:", text);
                            data = null;
                          }

                          const reminders = data?.reminders || [];

                          if (reminders.length > 0) {
                            navigation.navigate("ManageReminderScreen", {
                              contactName,
                              contactNumber,
                              ROUTE: route,
                            });
                          } else {
                            navigation.navigate("Reminderpage", {
                              contactName,
                              contactNumber,
                            });
                          }
                        } catch (err) {
                          console.error("⚠ Reminder Checking Error:", err);

                          navigation.navigate("Reminderpage", {
                            contactName,
                            contactNumber,
                          });
                        }
                      }, 150);
                    } catch (err) {
                      console.error("⚠ Outer Error:", err);

                      navigation.navigate("Reminderpage", {
                        contactName: contact?.displayName || contact?.name || "Unknown",
                        contactNumber: contact?.phoneNumbers?.[0]?.number || contact?.phone || "",
                      });
                    }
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

                <TouchableOpacity style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    navigation.navigate("ChatTransactionHistory", { contact, receiverId: formatPhoneNumber(contact?.phoneNumbers?.[0]?.number) });
                  }}
                >
                  <Image source={hestoryimg} style={styles.menuIcon} />
                  <Text style={styles.menuText}>History</Text>
                </TouchableOpacity>

                <TouchableOpacity style={styles.menuItem}
                  onPress={() => {
                    setMenuVisible(false);
                    setBlockVisible(true); // 👈 show block modal
                    setModalMode(isBlocked ? "unblock" : "block"); // 👈 dynamically set mode
                    handleSend(isBlocked)
                  }}>
                  <Image source={modalMode !== "block" ? UnblockImg : BlockImg} style={styles.menuIcon} />
                  <Text style={styles.menuText}>{isBlocked ? "Unblock" : "Block"}</Text>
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

        {(isNewContact && chatData.length === 0) ? (
          <>
            {/* ✅ FIXED: Safe check for phoneNumbers */}
            {!isContactSaved && (!contact?.phoneNumbers?.length || contact?.phoneNumbers?.length === 0) && (
              <View style={styles.saveContact}>
                <Text style={styles.saveContactText}>
                  {/* ✅ FIXED: Safe access */}
                  {maskPhoneNumber(contact?.phoneNumbers?.[0]?.number || contact?.phone || "")} is not in your contact
                </Text>
                <TouchableOpacity style={styles.saveButton}>
                  <Text style={styles.saveButtonText}
                    onPress={() => {
                      handleSaveContact(contact)
                    }}
                  >Save</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* ✅ FIXED: Safe UPI check */}
            {(!contact?.recipientUpiId || contact?.recipientUpiId?.trim() === '') && !recipientUpiId ? (
              <View style={styles.centerContent}>
                <Image source={sundukLogo} style={styles.logoContainer} />
                <Text style={styles.messageHeading}>No UPI ID linked with this number</Text>
                <Text style={styles.messageSubHeading}>
                  This mobile number is not linked any UPI payment app. Please try making this payment after the user register with Sunduk Pay or any Other UPI app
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
        ) : (
          <FlatList
            ref={flatListRef}
            data={[...chatData].reverse()}
            keyExtractor={(item) => item.id.toString()}
            renderItem={renderItem}
            inverted
            showsVerticalScrollIndicator={false}
            onScrollBeginDrag={() => (flatListRef.current.isUserScrolling = true)}
            onMomentumScrollEnd={() => (flatListRef.current.isUserScrolling = false)}
            ListEmptyComponent={
              (!isNewContact || (contact?.recipientUpiId && contact.recipientUpiId.trim() === '')) &&
              <View style={styles.emptyChatContainer}>
                <Text style={styles.emptyChatText}>
                  The easiest way to interact is to start a chat or send a payment.
                </Text>
              </View>
            }

            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "flex-end",
              paddingHorizontal: scale(16),
              paddingBottom: verticalScale(20), // small padding is enough now
              backgroundColor: "#fff",
            }}
            style={{ flex: 1 }}
          />
        )}

        {isBlocked ? (
          <View style={{ paddingHorizontal: scale(10), paddingBottom: verticalScale(12) }}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                backgroundColor: "#fff",
                borderRadius: moderateScale(10),
                borderWidth: 1,
                borderColor: "#C19945",
                padding: scale(8),
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <Text style={{ color: "#000", fontSize: RFValue(16), fontWeight: "500" }}>
                  {maskPhoneNumber(contact?.phoneNumbers?.[0]?.number || "").slice(0, 6)}
                </Text>
                <Text style={{ color: "#000", fontSize: RFValue(14), fontWeight: "500", marginTop: scale(2) }}>
                  {maskPhoneNumber(contact?.phoneNumbers?.[0]?.number || "").slice(6,)} has been blocked
                </Text>
              </View>

              <TouchableOpacity
                onPress={() => {
                  setModalMode("unblock");
                  setBlockVisible(true);
                }}
                style={{
                  borderWidth: 1,
                  borderColor: "#E0C7A6",
                  borderRadius: moderateScale(8),
                  paddingVertical: verticalScale(2),
                  paddingHorizontal: scale(6),
                }}
              >
                <Text style={{ color: "#C19945", fontWeight: "600" }}>Unblock</Text>
              </TouchableOpacity>
            </View>
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}
          </View>
        ) : (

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


            {/* Error message only */}
            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}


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
                  onChangeText={disableInput ? () => { } : handleInputChange}
                  editable={!disableInput}
                  placeholder="Enter amount or chat"
                  placeholderTextColor="#C7A348"
                  keyboardType="default"
                  maxLength={230}
                  onFocus={() => !disableInput && setIsInputFocused(true)}
                  onBlur={() => !disableInput && setIsInputFocused(false)}
                  style={[
                    styles.input,
                    isNumericInput && { paddingLeft: scale(6) }, // Adjust padding for AED prefix
                    disableInput && { opacity: 0.5 }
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

                    <TouchableOpacity style={styles.greenSend} onPress={() => {
                      // if (contact.recipientUpiId) {
                      //   handleUpiSendAmount()
                      //   console.log('trigger handleupisendamount')
                      // } else {
                      //   handleSend()
                      //   console.log(contact.recipientUpiId)
                      //   console.log('trigger handleSend')
                      // }
                      handleSend()
                      setIsNumericInput(false)
                      setInputText("")
                      setSelectedTag(null)
                      setTagText('')
                      // setIsInputActive(false)

                    }}>
                      <Text style={{ color: "white", fontWeight: "500" }}>Send</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                    <TouchableOpacity onPress={handleImagePick} disabled={disableInput}>
                      <HugeiconsIcon
                        icon={Image01Icon}
                        size={25}
                        color={disableInput ? "#ccc" : "#C7A348"}
                      />
                    </TouchableOpacity>
                    <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
                    <TouchableOpacity
                      disabled={disableInput}
                      style={styles.sendButton}
                      onPress={() => {
                        if (!disableInput) handleSend();
                      }}
                    >
                      <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
      {/* </View> */}
      {/* Mute Component */}
      <Mute
        visible={muteModalVisible}
        onClose={() => setMuteModalVisible(false)}
        contactName={contact.displayName || contact.name}
        contactNumber={contact.phoneNumbers?.[0]?.number}
        onMuteSuccess={(value) => {
          setIsMuted(value); // <-- THIS FIXES YOUR ISSUE
          console.log("Mute value updated:", value);
          handleSend("MUTE_UPDATED", value);
        }}
        initialMuted={isMuted}
      />
      <BlockModal />



      {/* Image Preview Modal */}
      <Modal
        visible={imagePreviewVisible}
        transparent={true}
        animationType="slide"
        onRequestClose={handleClearImage}
      >
        <View style={imageStyles.modalOverlay}>
          <View style={imageStyles.previewContainer}>
            {/* Header */}
            <View style={imageStyles.previewHeader}>
              <TouchableOpacity
                onPress={handleClearImage}
                disabled={imageUploading}
              >
                <HugeiconsIcon
                  icon={CancelCircleIcon}
                  size={28}
                  color={imageUploading ? "#ccc" : "#000"}
                />
              </TouchableOpacity>
              <Text style={imageStyles.previewTitle}>
                {selectedImage?.uri?.startsWith('file://') || selectedImage?.uri?.startsWith('content://')
                  ? 'Send Image'
                  : 'View Image'}
              </Text>
              <View style={{ width: 28 }} />
            </View>

            {/* Image Preview */}
            {selectedImage && (
              <View style={imageStyles.imageWrapper}>
                <Image
                  source={{ uri: selectedImage.uri }}
                  style={imageStyles.previewImage}
                  resizeMode="contain"
                />
                {/* Loading Overlay */}
                {imageUploading && (
                  <View style={imageStyles.uploadingOverlay}>
                    <ActivityIndicator size="large" color="#C7A348" />
                    <Text style={imageStyles.uploadingText}>Uploading...</Text>
                  </View>
                )}
              </View>
            )}

            {/* Only show send options for new images (file:// or content://) */}
            {(selectedImage?.uri?.startsWith('file://') || selectedImage?.uri?.startsWith('content://')) && (
              <>
                {/* Recipient Info */}
                <View style={imageStyles.recipientInfo}>
                  <Text style={imageStyles.sendingTo}>Sending to:</Text>
                  <Text style={imageStyles.recipientName}>
                    {contact.displayName || name || 'Unknown'}
                  </Text>
                </View>

                {/* Optional Caption Input */}
                <View style={imageStyles.captionContainer}>
                  <TextInput
                    placeholder="Add a caption (optional)"
                    placeholderTextColor="#999"
                    style={imageStyles.captionInput}
                    value={inputText}
                    onChangeText={setInputText}
                    maxLength={200}
                    editable={!imageUploading}
                  />
                </View>

                {/* Send Button */}
                <TouchableOpacity
                  style={[
                    imageStyles.sendImageButton,
                    imageUploading && { opacity: 0.6 }
                  ]}
                  onPress={handleSendImage}
                  disabled={imageUploading}
                >
                  {imageUploading ? (
                    <ActivityIndicator size="small" color="#fff" />
                  ) : (
                    <>
                      <Text style={imageStyles.sendImageButtonText}>Send</Text>
                      <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#fff" />
                    </>
                  )}
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>


      {/* Compression Loading Modal */}
      {isCompressing && (
        <Modal transparent visible={isCompressing} animationType="fade">
          <View style={imageStyles.compressionOverlay}>
            <View style={imageStyles.compressionBox}>
              <ActivityIndicator size="large" color="#C7A348" />
              <Text style={imageStyles.compressionText}>Processing image...</Text>
              <Text style={imageStyles.compressionSubText}>Please wait</Text>
            </View>
          </View>
        </Modal>
      )}



    </SafeAreaView>
  )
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
    marginBottom: verticalScale(1)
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
  avatarText: { color: "#fff", fontWeight: "500", fontSize: moderateScale(16), marginTop: scale(4) },
  contactName: { fontWeight: "500", color: "#000", fontSize: moderateScale(16) },
  contactNumber: { fontSize: moderateScale(11), color: "gray" },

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
    fontSize: moderateScale(15),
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
    fontSize: moderateScale(12),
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
    fontSize: moderateScale(20),
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  messageSubHeading: {
    fontSize: moderateScale(14),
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
    fontSize: moderateScale(16),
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
  menuText: { fontSize: moderateScale(12), color: "#000" },

  // Date divider styling for chat timeline
  dateDivider: {
    alignSelf: "center",
    color: "#00000075",
    fontSize: moderateScale(15),
    marginVertical: verticalScale(8),
    fontWeight: "500",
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
  messageTextLeft: { color: "#fff", fontSize: moderateScale(13) },
  messageTextRight: { color: "#000", fontSize: moderateScale(13), fontWeight: "500" },

  // Time text styling for messages
  timeText: {
    alignSelf: "flex-end",
    fontSize: moderateScale(10),
    color: "gray",
    marginTop: 2,
  },
  timeTextLight: {
    alignSelf: "flex-start",
    fontSize: moderateScale(10),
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
    paddingHorizontal: scale(22),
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
  amountText: { fontWeight: "700", fontSize: moderateScale(18), color: "#000" },
  AED: { fontWeight: "600", fontSize: moderateScale(12), color: "#000", },
  failedText: { fontSize: moderateScale(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: moderateScale(12), marginLeft: 4 },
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
    fontSize: moderateScale(10),
    marginTop: scale(5),
  },
  errorText: {
    color: "red",
    fontSize: moderateScale(11),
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
    fontSize: moderateScale(14),
    color: "#000",
    marginBottom: scale(2),
  },
  sendMoneyBank: {
    fontSize: moderateScale(12),
    color: "#555",
    fontWeight: "400",
  },
  sendMoneyBankName: {
    color: "#C19945",
    fontWeight: "500",
    fontSize: moderateScale(12),
  },
  tagYourPayment: {
    marginTop: scale(6),
    fontSize: moderateScale(14),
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
    fontSize: moderateScale(11),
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
    fontSize: moderateScale(15),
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
    fontSize: moderateScale(15),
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
    fontSize: moderateScale(11),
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
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "black",
  },

  selectedPotAmount: {
    fontSize: moderateScale(10),
    color: "#C19945",
    fontWeight: "500",
  },

  selectedPotAED: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(7),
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
    fontSize: moderateScale(14),
    color: "#000",
    fontWeight: "500",
  },
  dropdownAmount: {
    fontSize: moderateScale(12),
    color: "#C19945",
  },
  AEDstyle: {
    fontSize: moderateScale(9),
    color: "#666",
  },
  emptyPotsContainer: {
    paddingVertical: verticalScale(12),
    paddingHorizontal: scale(8),
    alignItems: "center",
    justifyContent: "center",
  },
  emptyPotsText: {
    fontSize: moderateScale(12),
    color: "#999",
    textAlign: "center",
  },
  emptyChatContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: scale(200),
    paddingHorizontal: scale(8),
  },
  emptyChatText: {
    color: "#00000075",
    fontWeight: "400",
    fontSize: moderateScale(22),
    textAlign: "center",
  },

  //  Reminder UI
  reminderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#FFF",
    padding: moderateScale(10),
    paddingHorizontal: moderateScale(15),
    borderRadius: moderateScale(10),
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#C7A348",
    marginVertical: verticalScale(10),
    marginTop: verticalScale(16),
    marginHorizontal: scale(30)
  },

  /* LEFT SIDE */
  LeftSideReminder: {
    width: "30%",
  },

  daysLeftBadge: {
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(1),
    borderTopLeftRadius: scale(13),
    borderTopRightRadius: scale(10),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: scale(10),
    alignSelf: "flex-start",
    borderWidth: moderateScale(1.5),
    borderColor: "#C7A348"
  },

  daysLeftText: {
    color: "#C7A348",
    fontSize: moderateScale(10),
    fontWeight: "600",
  },

  amountBold: {
    fontWeight: "700",
  },

  /* RIGHT SIDE */
  RightSideReminder: {
    width: "68%",
    alignItems: "flex-end",
  },

  frequencyText: {
    fontSize: moderateScale(12),
    color: "#C7A348",
    fontWeight: "600",
  },

  reminderTitle: {
    marginTop: verticalScale(2),
    fontSize: moderateScale(13),
    color: "#000",
    fontWeight: "600",
    textAlign: "right",
  },

  payButton: {
    marginTop: verticalScale(2),
    backgroundColor: "#0A800EC2",
    paddingVertical: verticalScale(5),
    paddingHorizontal: scale(15),
    borderRadius: moderateScale(10),
  },
  payButtonText: {
    color: "#FFF",
    fontSize: moderateScale(14),
    fontWeight: "600",
  },


  //     Image Bubble Styles
  imageBubbleRight: {
    alignSelf: "flex-end",
    backgroundColor: "#FFF8E7",
    borderRadius: moderateScale(12),
    borderTopRightRadius: 0,
    padding: scale(4),
    marginVertical: verticalScale(4),
    maxWidth: "75%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  imageBubbleLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#F5F5F5",
    borderRadius: moderateScale(12),
    borderTopLeftRadius: 0,
    padding: scale(4),
    marginVertical: verticalScale(4),
    maxWidth: "75%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },

  chatImage: {
    width: scale(200),
    height: verticalScale(200),
    borderRadius: moderateScale(10),
  },

  imageCaptionRight: {
    color: "#333",
    fontSize: RFValue(13),
    marginTop: verticalScale(6),
    marginHorizontal: scale(6),
    marginBottom: verticalScale(2),
  },

  imageCaptionLeft: {
    color: "#333",
    fontSize: RFValue(13),
    marginTop: verticalScale(6),
    marginHorizontal: scale(6),
    marginBottom: verticalScale(2),
  },

  imageTimeRight: {
    color: "#999",
    fontSize: RFValue(10),
    textAlign: "right",
    marginRight: scale(6),
    marginBottom: scale(4),
  },

  imageTimeLeft: {
    color: "#999",
    fontSize: RFValue(10),
    textAlign: "left",
    marginLeft: scale(6),
    marginBottom: scale(4),
  },


});



// BlockModal stylesheet 
const Block = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "95%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    alignItems: "center",
    padding: moderateScale(20),
    paddingBottom: moderateScale(25),
  },
  Image: {
    width: scale(60),
    height: scale(60),
    resizeMode: "contain",
    marginBottom: verticalScale(10),
  },
  title: {
    fontSize: moderateScale(22),
    fontWeight: "800",
    color: "#000",
    marginBottom: verticalScale(6),
    textAlign: "center",
  },
  subtitle1: {
    fontSize: moderateScale(14),
    color: "#555",
    textAlign: "center",
    width: scale(250)
  },
  subtitle2: {
    fontSize: moderateScale(14),
    color: "#555",
    marginBottom: verticalScale(20),
    textAlign: "center",
  },
  userinfo: {
    borderWidth: moderateScale(1),
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(10),
    padding: moderateScale(10),
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(55),
    height: scale(55),
    borderRadius: scale(55) / 2,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: moderateScale(6),
  },
  avatar: {
    width: scale(40),
    height: scale(40),
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(18),
    color: "black",
    maxWidth: scale(120), // 👈 restrict width so amount/icon always fit
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "90%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
  buttonsRow: {
    flexDirection: "row",
    marginTop: verticalScale(10),
    width: "90%",
    // gap: moderateScale(25),
    justifyContent: "space-between"
  },
  doneBtnNO: {
    backgroundColor: "#C19945",
    width: "48%",
    paddingVertical: verticalScale(12),  // scaled
    borderRadius: moderateScale(8),      // scaled
    alignItems: "center",
  },
  doneBtnYES: {
    backgroundColor: "#fff",
    borderColor: "#C19945",
    borderWidth: moderateScale(1),
    width: "48%",
    paddingVertical: verticalScale(12),  // scaled
    borderRadius: moderateScale(8),      // scaled
    alignItems: "center",
  },
  doneBtnTextNO: {
    color: "#fff",
    fontSize: moderateScale(16),         // scaled
    fontWeight: "700",
    textAlign: "center",
  },
  doneBtnTextYES: {
    color: "#C19945",
    fontSize: moderateScale(16),         // scaled
    fontWeight: "700",
    textAlign: "center",
  },
});




const imageStyles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
  },
  previewContainer: {
    flex: 1,
    backgroundColor: '#fff',
    marginTop: verticalScale(50),
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    paddingHorizontal: scale(16),
    paddingTop: verticalScale(16),
  },
  previewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingBottom: verticalScale(16),
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  previewTitle: {
    fontSize: RFValue(18),
    fontWeight: '600',
    color: '#000',
  },
  imageWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: verticalScale(20),
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: scale(12),
  },
  recipientInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: verticalScale(12),
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  sendingTo: {
    fontSize: RFValue(14),
    color: '#666',
  },
  recipientName: {
    fontSize: RFValue(14),
    fontWeight: '600',
    color: '#000',
    marginLeft: scale(8),
  },
  captionContainer: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: scale(12),
    marginBottom: verticalScale(16),
  },
  captionInput: {
    paddingHorizontal: scale(16),
    paddingVertical: verticalScale(12),
    fontSize: RFValue(14),
    color: '#000',
  },
  sendImageButton: {
    backgroundColor: '#C7A348',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: verticalScale(14),
    borderRadius: scale(12),
    marginBottom: verticalScale(30),
    gap: scale(8),
  },
  sendImageButtonText: {
    color: '#fff',
    fontSize: RFValue(16),
    fontWeight: '600',
  },

  uploadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: moderateScale(12),
  },

  uploadingText: {
    color: '#fff',
    marginTop: verticalScale(10),
    fontSize: RFValue(14),
    fontWeight: '500',
  },

  // compress image lodaing modal
  compressionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compressionBox: {
    backgroundColor: 'white',
    paddingVertical: verticalScale(30),
    paddingHorizontal: scale(40),
    borderRadius: scale(15),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  compressionText: {
    marginTop: verticalScale(15),
    fontSize: RFValue(16),
    fontWeight: '600',
    color: '#333',
  },
  compressionSubText: {
    marginTop: verticalScale(5),
    fontSize: RFValue(12),
    color: '#666',
  },


});