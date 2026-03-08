import React, {
  useState,
  useRef,
  useContext,
  useCallback,
  useEffect,
  useMemo,
} from "react";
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
  ActivityIndicator,
  AppState,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  ArrowUpRight01Icon,
  ArrowUp01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  Image01Icon,
  PlusSignCircleIcon,
  MoreVerticalIcon,
  CheckmarkCircle01Icon,
  CheckmarkCircle02Icon,
  HeartIcon,
  CharityIcon,
  Tick02Icon,
  CancelCircleIcon
} from "@hugeicons/core-free-icons";
import { AppContext } from "./ContextApi";
import axios from "axios";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import LinearGradient from "react-native-linear-gradient";
import {
  connectGroupWebSocket,
  sendGroupMessageWS,
  disconnectGroupWebSocket,
} from "../src/utils/groupSocket";
import { useFocusEffect } from "@react-navigation/native";
import { launchImageLibrary } from 'react-native-image-picker'
import ImageResizer from 'react-native-image-resizer';
import eventBus from "../src/utils/eventBus";

// Import IMAGES from constants
import { IMAGES } from "../src/utils/constants/images";


// HealthCare Image
const HealthCareImage = { uri: IMAGES.globalScreenimages.healthimg };

// Payment tag images (same as ChatTransactionScreen)
const fuel = { uri: IMAGES.chatImages.fuel };
const groceries = { uri: IMAGES.chatImages.grocery };
const scholarship = { uri: IMAGES.chatImages.scholarship };
const carimg = { uri: IMAGES.addpotimages.carimg };
const Homeimg = { uri: IMAGES.addpotimages.homeimg };
const aeroplaneimg = { uri: IMAGES.addpotimages.aeroplaneimg };
const emergencyimg = { uri: IMAGES.addpotimages.emergencyimg };
const hajjimg = { uri: IMAGES.addpotimages.hajjimg };
const eduactionimg = { uri: IMAGES.addpotimages.eduactionimg };
const Walletimg = { uri: IMAGES.addpotimages.wallet };
const userimg = { uri: IMAGES.addpotimages.user };
const potimg = { uri: IMAGES.addpotimages.potimg };

// Profile/Chat Images
const Muneeb = { uri: IMAGES.globalchatscreen.muneeb };
const Abdullah = { uri: IMAGES.globalchatscreen.abdullah };
const IslamSir = { uri: IMAGES.globalchatscreen.islamSir };
const Bilal = { uri: IMAGES.globalchatscreen.bilal };
const Model = { uri: IMAGES.globalchatscreen.model1 };
const Model2 = { uri: IMAGES.globalchatscreen.model2 };
const User = { uri: IMAGES.addpotimages.user };

const GlobalPotChatTransactionScreen = ({ navigation, route }) => {
  const data = route?.params?.data || {};

  console.log(
    data,
    "ye GlobalPotChatTransactionScreen ka data heeeeeeeeeeeeeeeeeeeeeeeee"
  );

  // SIMPLE GROUP HEADER DATA
  const groupMeta = {
    name: "Medical",
    subtitle: "AED 45000 left",
  };

  // CONTEXT
  const { userData, BACKEND_URL, Domain_URL, ChatReminder, setChatReminder } =
    useContext(AppContext);

  const BACKEND_SOCKET_URL = `wss://${Domain_URL}/api/sunduk-service/ws`;

  //  FIX: define these 3 vars (trackingPotId, trackingUuid, isFromGlobalPot)
  const isFromGlobalPot = route?.params?.fromGlobalPot === true;

  const trackingPotId =
    route?.params?.globalPotId || route?.params?.data?.id || data?.id;

  // uuid for tracking (same style as HomeScreen)
  // fallback: local state uuid (AsyncStorage) if context not ready
  const trackingUuid = userData?.uuid;

  // REFS
  const flatListRef = useRef(null);
  const inputRef = useRef(null);

  // STATE
  const [inputText, setInputText] = useState("");
  const [isNumericInput, setIsNumericInput] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [selectedPot, setSelectedPot] = useState(null);
  const [selectedTag, setSelectedTag] = useState(null);
  const [tagText, setTagText] = useState("");
  const [isInputFocused, setIsInputFocused] = useState(false);
  const [makeAnonymous, setMakeAnonymous] = useState(false);
  const [tipPercentage, setTipPercentage] = useState(0);
  const [currentTime, setCurrentTime] = useState("3:15 pm");
  const [originalAmount, setOriginalAmount] = useState(null);
  const [myUserId, setMyUserId] = useState(null);
  const [isSocketConnected, setIsSocketConnected] = useState(false);
  const [uuid, setuuid] = useState(null);

  // for compress image 
  const [isCompressing, setIsCompressing] = useState(false);

  //  Add State for Selected Image
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);

  // ===================== LOCAL STATE FOR POT DATA =====================
  const [potData, setPotData] = useState({
    id: data?.id || trackingPotId,
    title: data?.title || "Global Pot",
    raised: data?.raised || 0,
    goal: data?.goal || 0,
    images: data?.images || [],
    category: data?.category || "",
  });

  const [isLoadingPotData, setIsLoadingPotData] = useState(false);


  // Track if we made a contribution (to notify parent)
  const hasContributedRef = useRef(false);
  const contributedAmountRef = useRef(0);

  // ===================== FETCH FRESH POT DATA FROM API =====================
  const fetchPotDetails = useCallback(async (potId) => {
    if (!potId || !BACKEND_URL) return null;

    try {
      console.log("🔄 Fetching fresh pot details for:", potId);
      setIsLoadingPotData(true);

      const fd = new FormData();
      fd.append("globalPotRequestType", "FETCH_GLOBAL_POT_DETAILS");
      fd.append("globalPotId", potId);
      if (uuid) fd.append("uuid", uuid);

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/global-pot`, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fd,
      });

      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const json = await res.json();
      console.log("     Fresh pot data:", json);

      if (json) {
        const freshData = {
          id: json.globalPotId || potId,
          title: json.caseTitle || data?.title || "Global Pot",
          raised: Number(json.currentBalance || 0),
          goal: Number(json.goalAmount || data?.goal || 0),
          images: json.images || data?.images || [],
          category: json.caseCategory || data?.category || "",
        };

        setPotData(freshData);
        console.log("     Pot data updated:", freshData);
        return freshData;
      }

      return null;
    } catch (error) {
      console.error("     Error fetching pot details:", error);
      return null;
    } finally {
      setIsLoadingPotData(false);
    }
  }, [BACKEND_URL, uuid, data]);




  // 🆕 Listen for global pot transaction updates from AuthMPIN
  useEffect(() => {
    const handleGlobalPotTxUpdate = ({ tempId, success, enrichedData }) => {
      console.log("📥 Received GLOBAL_POT_TX_UPDATE:", enrichedData);

      if (success) {
        // Update pot raised amount locally
        const txAmount = Number(enrichedData?.amount) || 0;
        setPotData(prev => ({
          ...prev,
          raised: prev.raised + txAmount,
        }));

        // Mark that we contributed
        hasContributedRef.current = true;
        contributedAmountRef.current += txAmount;

        // Refresh wallet balance
        if (uuid) {
          fetchWallet();
        }
      }

      // Add transaction to chat data
      setChatData((prev) => {
        const newMsg = {
          id: tempId || enrichedData?.transactionId || `${Date.now()}`,
          type: "senderAmount",
          amount: String(enrichedData?.amount || "0"),
          time: getCurrentTime(),
          dateTime: enrichedData?.dateTime || new Date().toISOString(),
          status: success ? "SUCCESS" : "FAILED",
          success: success,
          transactionType: "DEBIT",
          senderId: myUserId,
          senderName: enrichedData?.isAnonymous ? "~Anonymous" : (userData?.fullName || "You"),
          isAnonymous: enrichedData?.isAnonymous || false,
          fromWallet: enrichedData?.fromWallet || "Wallet",
          fromWalletId: enrichedData?.fromWalletId,
          toWallet: data?.title || potData?.title || "Global Pot",
          toWalletId: data?.id || potData?.id || trackingPotId,
          paymentMethod: "UPI",
          paymentTag: enrichedData?.paymentTag || "",
          icon: User,
        };

        return [...prev, newMsg];
      });
    };

    eventBus.on("GLOBAL_POT_TX_UPDATE", handleGlobalPotTxUpdate);

    return () => {
      eventBus.removeListener("GLOBAL_POT_TX_UPDATE", handleGlobalPotTxUpdate);
    };
  }, [myUserId, selectedPot, userData, uuid]);




  // image size logic:-

  // ===================== IMAGE SIZE CONSTANTS =====================
  const MAX_IMAGE_SIZE_MB = 10; // Maximum allowed size in MB
  const MAX_IMAGE_SIZE_BYTES = MAX_IMAGE_SIZE_MB * 1024 * 1024; // 10 MB in bytes
  const TARGET_COMPRESSED_SIZE = 2 * 1024 * 1024; // Target 2 MB after compression

  // ===================== IMAGE HELPER FUNCTIONS =====================

  /**
   * Get file size from URI
   */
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
            console.log('  Target size achieved!');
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
            console.log(`  Compression complete: ${formatFileSize(originalSize)} → ${formatFileSize(compressed.fileSize)}`);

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
        //   CASE 3: Image is small enough (< 2 MB) - Use as-is
        else {
          console.log(`  Image size ${formatFileSize(originalSize)} is acceptable. No compression needed.`);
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

    const globalPotIdForImage = data?.id || potData?.id || trackingPotId;

    if (!myUserId || !globalPotIdForImage) {
      Alert.alert("Error", "Missing user ID or Global Pot ID.");
      return;
    }

    try {
      setImageUploading(true);
      console.log(" Sending image to global pot...");

      // Step 1: Upload image to server
      const imageUrl = await uploadImageToServer(selectedImage);
      console.log(" Image URL:", imageUrl);

      // Step 2: Create message object for GROUP chat
      const caption = inputText.trim();
      const messageObj = {
        senderId: myUserId,
        globalPotId: globalPotIdForImage,
        content: caption,
        isAnonymous: makeAnonymous,
        isImage: true,
        imagePath: imageUrl,
      };

      console.log(" Sending image message via Group WebSocket:", messageObj);

      // Step 3: Send via GROUP WebSocket
      sendGroupMessageWS(messageObj);

      // Step 4: Add to local chat immediately
      // setChatData((prev) => {
      //   const newMsg = {
      //     id: Date.now().toString(),
      //     type: "senderImage",
      //     text: caption,
      //     time: getCurrentTime(),
      //     dateTime: new Date().toISOString(),
      //     senderId: myUserId,
      //     senderName: makeAnonymous ? "~Anonymous" : (userData?.fullName || "You"),
      //     isAnonymous: makeAnonymous,
      //     isImage: true,
      //     imagePath: imageUrl,
      //   };

      //   return [...prev, newMsg];
      // });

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
      console.log(" ============ IMAGE UPLOAD DEBUG START ============");

      //      Log the complete imageAsset object
      console.log(" Full imageAsset object:", JSON.stringify(imageAsset, null, 2));

      //      Log individual properties
      console.log(" imageAsset.uri:", imageAsset?.uri);
      console.log(" imageAsset.fileName:", imageAsset?.fileName);
      console.log(" imageAsset.type:", imageAsset?.type);
      console.log(" imageAsset.fileSize:", imageAsset?.fileSize);
      console.log(" imageAsset.width:", imageAsset?.width);
      console.log(" imageAsset.height:", imageAsset?.height);

      //      Check if URI exists and is valid
      if (!imageAsset?.uri) {
        console.error("     ERROR: imageAsset.uri is undefined or null!");
        throw new Error("Image URI is missing");
      }

      //      Check URI format
      console.log(" URI starts with 'file://':", imageAsset.uri.startsWith('file://'));
      console.log(" URI starts with 'content://':", imageAsset.uri.startsWith('content://'));
      console.log(" URI starts with 'ph://':", imageAsset.uri.startsWith('ph://'));

      // Generate unique filename with timestamp
      const timestamp = Date.now();
      const originalFileName = imageAsset.fileName || `image_${timestamp}.jpg`;
      const uniqueFileName = `${timestamp}_${originalFileName}`;

      console.log(" Generated uniqueFileName:", uniqueFileName);

      // Final upload URL
      const uploadUrl = `https://wallet.sundukpay.com/group_chat_images/${uniqueFileName}`;
      console.log(" Upload URL:", uploadUrl);

      //      Try to fetch the local file and convert to blob
      console.log(" Attempting to fetch local file...");

      let fileBlob;
      try {
        const fetchResponse = await fetch(imageAsset.uri);
        console.log(" Fetch response status:", fetchResponse.status);
        console.log(" Fetch response ok:", fetchResponse.ok);
        console.log(" Fetch response type:", fetchResponse.type);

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
      console.log(" Request headers:", JSON.stringify(headers, null, 2));

      //      PUT binary (NO FORMDATA)
      console.log(" Sending PUT request...");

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
      console.log(" ============ IMAGE UPLOAD DEBUG END ============");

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





  // GROUP USERS
  const GROUP_USERS = [
    { id: "u1", name: "Rehan" },
    { id: "u2", name: "Abdul" },
    { id: "u3", name: "Mustafa" },
    { id: "u4", name: "Faizan" },
    { id: "u5", name: "Ayaan" },
  ];

  // Icon mapping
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
    default: potimg,
  };

  // Payment tags data
  const Tags = [
    { id: "1", label: "#Fuel", img: fuel },
    { id: "2", label: "#Scholarship", img: scholarship },
    { id: "3", label: "#Groceries", img: groceries },
    { id: "4", label: "#Rent", img: Homeimg },
    { id: "5", label: "#Travel", img: aeroplaneimg },
    { id: "6", label: "#Car", img: carimg },
    { id: "7", label: "#Emergency", img: emergencyimg },
  ];

const [pots, setPots] = useState([])

  const [walletData, setWalletData] = useState(null);

  console.log(
    walletData?.mainWalletId,
    "this is walletData in gloablpotdetailsssssssssss"
  );

  // Fetch wallet and pots data
  const fetchWallet = async () => {
    try {
      const payload = { uuid, requestType: "FETCH_WALLET" };
      const res = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/wallet`,
        payload,
        { withCredentials: true }
      );
      if (res.data?.mainWalletId) {
        setWalletData(res.data);
      }

    //    ADD THIS: Set sub-wallets (pots) from API response
    if (res.data?.subWallets) {
      setPots(res.data.subWallets);
      console.log("📦 Pots loaded:", res.data.subWallets.length);
    }


    } catch (error) {
      console.error("Error fetching wallet:", error);
    }
  };

  useEffect(() => {
    if (uuid) {
      fetchWallet();
    }
  }, [uuid]);

  // Set default source wallet (user's main wallet) for payment
  useEffect(() => {
    if (walletData?.mainWalletId && !selectedPot) {
      setSelectedPot({
        id: walletData.mainWalletId,
        img: iconMap.mainwallet,
        name: "Wallet",
        balance: `${Number(walletData.balance || 0).toLocaleString("en-US")}`,
      });
    }
  }, [walletData]);




  // Format pots for display
  const formattedPots = useMemo(() => {
    if (!walletData) return [];

    return [
      {
        id: walletData.mainWalletId,
        img: iconMap.mainwallet,
        name: "Wallet",
        balance: `${Number(walletData.balance || 0).toLocaleString("en-US")}`,
      },
    ...(pots?.map((pot) => ({
      id: pot.subWalletId || pot.id,  //    API might use 'subWalletId'
      img: iconMap[pot.icon] || iconMap[pot.subWalletIcon] || iconMap.default,  //    Use icon from API
      name: (pot.subWalletName || pot.name)?.trim(),  //    API might use 'subWalletName'
      balance: `${Number(pot.balance || 0).toLocaleString("en-US")}`,
    })) || []),
    ];
  }, [walletData, pots]);

  // Update input text when tip percentage changes
  useEffect(() => {
    if (isNumericInput && originalAmount) {
      const tipAmount = (originalAmount * tipPercentage) / 100;
      const totalAmount = originalAmount + tipAmount;
      setInputText(String(totalAmount));
    }
  }, [tipPercentage, isNumericInput, originalAmount]);




  // ===================== CHAT SCREEN TIME TRACKING (ONLY if fromGlobalPot) =====================
  const startTimeRef = useRef(null);
  const accumulatedMsRef = useRef(0);
  const sentRef = useRef(false);

  const startTimer = useCallback(() => {
    if (!startTimeRef.current) {
      startTimeRef.current = Date.now();
      console.log("[CHAT_POT_INTERACTION] Timer START @", startTimeRef.current);
    }
  }, []);

  const stopTimerAndAccumulate = useCallback(() => {
    if (startTimeRef.current) {
      const now = Date.now();
      const delta = now - startTimeRef.current;
      accumulatedMsRef.current += delta;
      startTimeRef.current = null;

      console.log(
        "[CHAT_POT_INTERACTION] Timer STOP @",
        now,
        "| +ms:",
        delta,
        "| totalMs:",
        accumulatedMsRef.current
      );
    }
  }, []);

  const sendChatPotInteraction = useCallback(
    async (seconds) => {
      console.log("[CHAT_POT_INTERACTION] send called =>", {
        seconds,
        BACKEND_URL,
        trackingPotId,
        trackingUuid,
        isFromGlobalPot,
      });

      //  ONLY when came from GlobalPot contribute flow
      if (!isFromGlobalPot) return;

      if (!BACKEND_URL || !trackingPotId || !trackingUuid) {
        console.log("[CHAT_POT_INTERACTION] SKIP missing data");
        return;
      }

      if (seconds < 15) {
        console.log("[CHAT_POT_INTERACTION] SKIP seconds < 15");
        return;
      }

      try {
        const fd = new FormData();
        fd.append("globalPotRequestType", "POT_INTERACTION");
        fd.append("uuid", trackingUuid);
        fd.append("globalPotId", trackingPotId);
        fd.append("timeStampInSeconds", String(seconds));

        console.log("[CHAT_POT_INTERACTION] POST payload =>", {
          globalPotRequestType: "POT_INTERACTION",
          uuid: trackingUuid,
          globalPotId: trackingPotId,
          timeStampInSeconds: seconds,
        });

        const res = await fetch(
          `${BACKEND_URL}/api/sunduk-service/global-pot`,
          {
            method: "POST",
            headers: { Accept: "application/json" },
            body: fd,
          }
        );

        console.log("[CHAT_POT_INTERACTION] Response status:", res.status);
      } catch (e) {
        console.log("[CHAT_POT_INTERACTION] ERROR:", e?.message || e);
      }
    },
    [BACKEND_URL, trackingPotId, trackingUuid, isFromGlobalPot]
  );



  const finalizeAndSend = useCallback(
    (reason) => {
      if (sentRef.current) {
        console.log(
          "[CHAT_POT_INTERACTION] Already sent, skip. reason:",
          reason
        );
        return;
      }

      stopTimerAndAccumulate();
      const seconds = Math.floor(accumulatedMsRef.current / 1000);

      console.log("[CHAT_POT_INTERACTION] FINALIZE =>", {
        reason,
        totalMs: accumulatedMsRef.current,
        seconds,
      });

      sentRef.current = true;
      sendChatPotInteraction(seconds);
    },
    [stopTimerAndAccumulate, sendChatPotInteraction]
  );

  useFocusEffect(
    useCallback(() => {
      if (!isFromGlobalPot) {
        console.log("[CHAT_POT_INTERACTION] Not from global pot, tracking OFF");
        return;
      }

      console.log("[CHAT_POT_INTERACTION] Screen FOCUS");
      accumulatedMsRef.current = 0;
      sentRef.current = false;
      startTimer();

      const sub = AppState.addEventListener("change", (nextState) => {
        console.log("[CHAT_POT_INTERACTION] AppState =>", nextState);

        if (nextState === "background" || nextState === "inactive") {
          stopTimerAndAccumulate();
        } else if (nextState === "active") {
          startTimer();
        }
      });

      return () => {
        console.log("[CHAT_POT_INTERACTION] Screen BLUR/LEAVE");
        finalizeAndSend("CHAT_BLUR_OR_LEAVE");
        sub?.remove?.();
      };
    }, [isFromGlobalPot, startTimer, stopTimerAndAccumulate, finalizeAndSend])
  );


  // ===================== FETCH FRESH DATA ON SCREEN FOCUS =====================
  useFocusEffect(
    useCallback(() => {
      const potId = data?.id || trackingPotId;

      if (potId && uuid) {
        fetchPotDetails(potId);
      }

    }, [data?.id, trackingPotId, uuid, fetchPotDetails])
  );


  // Handle input change with numeric detection
  const handleInputChange = (text) => {
    if (text === inputText) return;

    const numericRegex = /^\d*\.?\d*$/;
    const newIsNumericInput =
      numericRegex.test(text.trim()) && text.trim() !== "";

    if (newIsNumericInput !== isNumericInput) {
      setIsNumericInput(newIsNumericInput);
    }

    if (newIsNumericInput) {
      const amount = parseFloat(text) || 0;
      setOriginalAmount(amount);
      const tipAmount = (amount * tipPercentage) / 100;
      const totalAmount = amount + tipAmount;
      setInputText(String(totalAmount));
    } else {
      setOriginalAmount(null);
      setInputText(text);
    }

    setErrorMessage("");

    if (text.length >= 230) {
      setErrorMessage("Character limit reached (230 characters maximum)");
    }

    if (newIsNumericInput && originalAmount) {
      if (originalAmount > 200000) {
        setErrorMessage(" Amount cannot exceed AED 2,00,000");
      }
    }
  };

  const [chatData, setChatData] = useState([]);

  const getCurrentTime = () => {
    const now = new Date();
    const hours = now.getHours() % 12 || 12;
    const minutes = now.getMinutes().toString().padStart(2, "0");
    const ampm = now.getHours() >= 12 ? "pm" : "am";
    return `${hours}:${minutes} ${ampm}`;
  };

  const padZero = (num) => (num < 10 ? `0${num}` : num);

  const formatChatTime = (dateInput) => {
    const d = new Date(dateInput);
    if (!(d instanceof Date) || isNaN(d.getTime())) return "";

    let hours = d.getHours();
    const minutes = d.getMinutes();

    const ampm = hours >= 12 ? "pm" : "am";
    hours = hours % 12;
    hours = hours === 0 ? 12 : hours;

    return `${hours}:${padZero(minutes)} ${ampm}`;
  };

  const addContributorToGlobalPot = async ({
    userContributorId,
    globalPotId,
    amountContributed,
    sourceWalletId,
    isAnonymous,
    BACKEND_URL,
  }) => {
    try {
      const formData = new FormData();

      formData.append("userContributorId", userContributorId);
      formData.append("globalPotRequestType", "ADD_CONTRIBUTOR");
      formData.append("globalPotId", globalPotId);
      formData.append("amountContributed", String(amountContributed));
      formData.append("sourceWalletId", sourceWalletId);
      formData.append("isAnonymous", String(isAnonymous));
      formData.append("paymentTag", String(tagText || ""));

      console.log("     ADD_CONTRIBUTOR FormData:");
      formData._parts.forEach((p) => {
        console.log(` → ${p[0]} :`, p[1]);
      });

      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/global-pot`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log(" ADD_CONTRIBUTOR SUCCESS:", response.data);
      return response.data;
    } catch (error) {
      console.log(" ADD_CONTRIBUTOR ERROR");

      if (error.response) {
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
      } else {
        console.log("Error:", error.message);
      }

      throw error;
    }
  };




  const fetchGroupChatHistory = async ({
    uuid,
    globalPotId,
    BACKEND_URL,
  }) => {
    try {
      console.log(" fetchGroupChatHistory CALLED");
      console.log("uuid:", uuid);
      console.log("globalPotId:", globalPotId);
      console.log("BACKEND_URL:", BACKEND_URL);

      const formData = new FormData();

      formData.append("uuid", uuid);
      formData.append("globalPotRequestType", "FETCH_GROUP_CHAT_HISTORY");
      formData.append("globalPotId", globalPotId);

      // LOG FORMDATA (React Native way)
      console.log(" FormData contents:");
      formData._parts.forEach((part) => {
        console.log(` → ${part[0]} :`, part[1]);
      });

      const response = await axios.post(
        `${BACKEND_URL}/api/sunduk-service/global-pot`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log(" API RESPONSE STATUSSSSSSSSSSSS:", response.status);
      console.log(" API RESPONSE DATAAAAAAAAAAAAAAA:", response.data);

      return response.data;
    } catch (error) {
      console.log(" fetchGroupChatHistory ERROR");

      if (error.response) {
        console.log("Status:", error.response.status);
        console.log("Data:", error.response.data);
      } else {
        console.log("Error:", error.message);
      }

      throw error;
    }
  };




  const mapHistoryToChatData = (historyArray, myUserId) => {

    console.log(historyArray, "this is a  data inside mapHistoryToChatDataAAAAAAAAAAAAAA");


    return historyArray.map((item, index) => {
      const { dataType, timestamp } = item;
      const data = item.data;

      console.log(`📋 [Item ${index}] dataType:`, dataType);

      /* ================= CHAT MESSAGE ================= */
      if (dataType === "CHAT_MESSAGE") {
        const senderId = data.sender?.uuid;
        const isMine = senderId === myUserId;

        //   FIX: Use 'data' instead of 'msgData'
        const isImageMessage = data.isImage === true;
        const imagePath = data.imagePath || "";

        console.log(`📋 [Item ${index}] CHAT - senderId:`, senderId, "isMine:", isMine);

        return {
          id: data.messageId || `chat_${Date.now()}_${index}`,
          //   FIX: Compare senderId with myUserId (not with itself)
          type: isMine
            ? (isImageMessage ? "senderImage" : "senderMessage")
            : (isImageMessage ? "receiverImage" : "receiverMessage"),
          text: data.content || "",
          time: formatChatTime(timestamp),
          dateTime: timestamp,
          senderId,
          senderName: data.isAnonymous
            ? "~Anonymous"
            : data.sender?.fullName || "Unknown",
          isAnonymous: data.isAnonymous || false,
          anonymousId: data.anonymousId || null,
          anonymousColor: data.anonymousColor || null,
          isImage: isImageMessage,
          imagePath: imagePath,
        };
      }

      /* ================= TRANSACTION MESSAGE ================= */
      if (dataType === "TRANSACTION_MESSAGE") {
        const senderId = data.uuid;
        const isMine = senderId === myUserId;

        return {
          id: data.transactionId,
          type: isMine ? "senderAmount" : "receiverAmount",
          amount: String(data.amount),
          time: formatChatTime(timestamp),
          dateTime: timestamp,

          senderId,
          senderName: data.isAnonymous
            ? "~Anonymous"
            : data.fullName,
          isAnonymous: data.isAnonymous,
          anonymousId: data.isAnonymous ? senderId : null,
          anonymousColor: data.anonymousColor || "#C19945",

          transactionType: data.transactionType,
          status: data.status,
          success: data.status === "SUCCESS",

          fromWallet: data.fromWallet,
          fromWalletId: data.fromWalletId,
          toWallet: "Global Pot",
          toWalletId: data.toGlobalPotId,
          paymentMethod: "UPI",
          icon: User,
        };
      }

      return null;
    }).filter(Boolean); // ⛔ remove nulls
  };



  useFocusEffect(
    useCallback(() => {
      let active = true;

      const init = async () => {
        const globalPotIdForHistory = data?.id || potData?.id || trackingPotId;
        if (!globalPotIdForHistory) return;

        //  Fetch user first
        const stored = await AsyncStorage.getItem("userData");
        const user = stored ? JSON.parse(stored) : null;
        setuuid(user?.uuid ? user.uuid : null)
        if (!user?.uuid) {
          console.log(" UserId not found, aborting");
          return;
        }

        if (!active) return;

        // 2️ Set userId immediately (WS depends on this)
        setMyUserId(user.uuid);

        // 3️ Fetch history
        const historyResponse = await fetchGroupChatHistory({
          uuid: user.uuid,
          globalPotId: globalPotIdForHistory,
          BACKEND_URL,
        });

        if (!active) return;

        const historyList = historyResponse?.groupChatHistory || [];

        const mappedHistory = mapHistoryToChatData(
          historyList,
          user.uuid
        )

        setChatData(mappedHistory);

        console.log(" History loaded:", mappedHistory.length);

        // 4️ Connect WS last
        connectGroupWebSocket(
          onGroupMessageReceived,
          user.uuid,
          BACKEND_SOCKET_URL,
          () => active && setIsSocketConnected(true),
          () => active && setIsSocketConnected(false),
          globalPotIdForHistory
        );
      };

      init();

      return () => {
        active = false;
        disconnectGroupWebSocket();
        setChatData([]); // ephemeral as required
      };
    }, [data?.id, trackingPotId])
  );



  const onGroupMessageReceived = (event) => {
    const { dataType, data } = event;
    const msgData = data?.data || data; // CHAT_MESSAGE nesting

    console.log("WS event received:", event);
    console.log("Using msgData:", msgData);


    if (dataType === "TRANSACTION_MESSAGE") {
      const tx = data?.data || data;
      if (tx.status === "SUCCESS" && tx.amount) {
        const txAmount = Number(tx.amount) || 0;
        const isMine = myUserId && tx.uuid === myUserId;

        // Only update if NOT our own transaction (already updated in handleSend)
        if (!isMine) {
          setPotData(prev => ({
            ...prev,
            raised: prev.raised + txAmount,
          }));
        }
      }
    }



    setChatData((prev) => {
      let message = null;

      /* ===================== CHAT MESSAGE ===================== */
      if (dataType === "CHAT_MESSAGE") {
        const senderId = msgData.sender?.uuid;
        const isMine = myUserId && senderId === myUserId; //  SAFE CHECK
        const isImageMessage = msgData.isImage === true;

        message = {
          id: msgData.messageId || `${Date.now()}`,
          type: isMine
            ? (isImageMessage ? "senderImage" : "senderMessage")
            : (isImageMessage ? "receiverImage" : "receiverMessage"),
          text: msgData.content,
          time: getCurrentTime(),
          dateTime: msgData.timestamp,
          senderId,
          senderName: msgData.isAnonymous
            ? "~Anonymous"
            : msgData.sender?.fullName,
          isAnonymous: msgData.isAnonymous,

          anonymousId: msgData.anonymousId || null,
          anonymousColor: msgData.anonymousColor || null,
          isImage: isImageMessage,
          imagePath: msgData.imagePath || "",
        };

        console.log("Processed CHAT_MESSAGE:", message);
      }

      /* ================= TRANSACTION MESSAGE ================= */
      if (dataType === "TRANSACTION_MESSAGE") {
        const tx = data?.data || data;
        const isMine = myUserId && tx.uuid === myUserId;

        message = {
          id: tx.transactionId || `${Date.now()}`,
          type: isMine ? "senderAmount" : "receiverAmount",
          amount: String(tx.amount),
          time: getCurrentTime(),
          dateTime: tx.chatDateTime,

          status: tx.status,
          success: tx.status === "SUCCESS",
          transactionType: tx.transactionType,

          senderId: tx.uuid,
          senderName: tx.isAnonymous ? "~Anonymous" : tx.fullName,

          isAnonymous: tx.isAnonymous,

          // THIS IS THE KEY FIX
          anonymousId: tx.anonymousId || null,
          anonymousColor: tx.anonymousColor || "#C19945",

          fromWallet: tx.fromWallet || "",
          fromWalletId: tx.fromWalletId || "",
          toWallet: data?.title || potData?.title || "Global Pot",
          toWalletId: tx.toGlobalPotId,

          paymentMethod: "UPI",
          transactionId: tx.transactionId,
          paymentTag: tx.paymentTag || "",
          icon: User,
        };
      }


      if (!message) return prev;

      console.log("Message added to chatData:", message);
      return [...prev, message];
    });
  };




  // 🆕 MODIFIED handleSend - Navigate to AuthMPIN for amount transactions
  const handleSend = async () => {
    if (!inputText.trim()) return;
    const globalPotIdToSend = data?.id || potData?.id || trackingPotId;


    if (!myUserId) return;

    if (!globalPotIdToSend) {
      Alert.alert("Error", "Global Pot ID not found");
      return;
    }

    if (!selectedPot?.id) {
      Alert.alert("Error", "Please select a source wallet");
      return;
    }


    // Detect numeric input
    const isAmount = isNumericInput && !isNaN(Number(originalAmount));

    /* ===================== MONEY (TRANSACTION) - Navigate to MPIN ===================== */
    if (isAmount) {
      const amount = Number(originalAmount);

      if (amount <= 0) {
        Alert.alert("Invalid Amount", "Please enter a valid amount");
        return;
      }

      // Calculate total amount with tip
      const tipAmount = (amount * tipPercentage) / 100;
      const totalAmount = amount + tipAmount;

      const tempId = Date.now().toString();

      // 🆕 Navigate to AuthMPIN instead of direct API call
      navigation.navigate("AuthMPIN", {
        // Flag for global pot
        fromGlobalPot: true,

        // Transaction details
        tempId,
        amount: totalAmount.toString(),
        originalAmount: amount.toString(),
        tipAmount: tipAmount.toString(),
        tipPercentage: tipPercentage,

        // User & Pot details
        senderId: myUserId,
        globalPotId: globalPotIdToSend,  // Destination: Global Pot
        globalPotName: data?.title || potData?.title || "Global Pot",
        sourceWalletId: selectedPot?.id ? selectedPot?.id : walletData?.mainWalletId,  //    Source: User's selected wallet
        sourcePotName: selectedPot?.name || "Wallet",
        sourcePotImg: selectedPot?.img || Walletimg,

        // Anonymous & Tag
        isAnonymous: makeAnonymous,
        paymentTag: tagText || "",

        // For success screen
        potImage: potData.images?.[0] || data?.images?.[0],
      });

      // Clear input after navigation
      setInputText("");
      setOriginalAmount(null);
      setTipPercentage(0);
      setSelectedTag(null);
      setTagText("");
      setMakeAnonymous(false);

      return;
    }

    /* ===================== CHAT MESSAGE ===================== */
    if (!isSocketConnected) {
      Alert.alert("Connection error", "Chat is not connected");
      return;
    }

    const payload = {
      senderId: myUserId,
      globalPotId: globalPotIdToSend,
      content: inputText.trim(),
      isAnonymous: makeAnonymous,
      isImage: false,
      imagePath: ""
    };

    sendGroupMessageWS(payload);
    setInputText("");
  };

  // for Anonymous
  const getDisplayName = (item) => {
    if (item.isAnonymous) {
      return {
        name: "~Anonymous",
        code: item.anonymousId?.slice(0, 4)?.toUpperCase() || "", // optional
        color: item.anonymousColor || "#A2001D", //  backend color
      };
    }

    return {
      name: item.senderName,
      code: null,
      color: null,
    };
  };

  // for today date
  const getDateLabelFromDateTime = (dateTime) => {
    if (!dateTime) return "Unknown Date";

    const date = new Date(dateTime);
    if (isNaN(date)) return "Unknown Date";

    const today = new Date();

    const isToday =
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear();

    if (isToday) return "Today";

    const months = [
      "Jan", "Feb", "Mar", "Apr", "May", "Jun",
      "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
    ];

    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };


  // const handleGoBack = useCallback(() => {
  //   if (hasContributedRef.current) {
  //     // Navigate back with params using merge
  //     navigation.navigate({
  //       name: 'GlobalPotOverviewTab', // or your tab/screen name
  //       params: {
  //         refreshPot: potData.id,
  //         updatedRaised: potData.raised,
  //       },
  //       merge: true,
  //     });
  //   } else {
  //     navigation.goBack();
  //   }
  // }, [navigation, potData.id, potData.raised]);


  const chatDataWithDates = useMemo(() => {
    const output = [];
    let lastDateLabel = null;

    chatData.forEach((item) => {
      // Skip if already a date item (we auto-handle)
      if (item.type === "date") return;

      const dateLabel = getDateLabelFromDateTime(item.dateTime);

      if (dateLabel !== lastDateLabel) {
        output.push({
          id: `date_${dateLabel}`,
          type: "date",
          text: dateLabel,
        });
        lastDateLabel = dateLabel;
      }

      output.push(item);
    });

    return output;
  }, [chatData]);


  //  TYPE NORMALIZER (NEW – IMPORTANT)
  //  UI safety for backend mistakes
  const normalizeType = (item) => {
    if (!item.senderId) return item.type;

    const isMine = item.senderId === myUserId;

    // Text messages
    if (item.type === "senderMessage" || item.type === "receiverMessage") {
      return isMine ? "senderMessage" : "receiverMessage";
    }

    // Amount/Transaction messages
    if (item.type === "senderAmount" || item.type === "receiverAmount") {
      return isMine ? "senderAmount" : "receiverAmount";
    }

    //   ADD: Image messages
    if (item.type === "senderImage" || item.type === "receiverImage") {
      return isMine ? "senderImage" : "receiverImage";
    }

    return item.type;
  };


  // ================== STATIC (TEMP) DATA ==================
  // ================== DYNAMIC PROGRESS DATA ==================
  const progressPct = useMemo(() => {
    if (!potData.goal || potData.goal === 0) return 0;
    return Math.min(100, (potData.raised / potData.goal) * 100);
  }, [potData.raised, potData.goal]);

  const amountLeft = useMemo(() => {
    if (!potData.goal) return 0;
    return Math.max(potData.goal - potData.raised, 0);
  }, [potData.raised, potData.goal]);


  //  RENDER CHAT ITEM
  //  ONLY senderName ADDED
  //  Existing amount UI stays untouched
  const renderItem = ({ item }) => {
    const finalType = normalizeType(item);

    switch (finalType) {
      case "date":
        return (
          <Text style={styles.dateDivider}>
            {item.text}
          </Text>
        );

      case "senderMessage":
        return (
          <View style={styles.messageBubbleRight}>
            <Text style={styles.messageTextRight}>
              {item.text}
            </Text>
            <Text style={styles.timeText}>
              {item.time}
            </Text>
          </View>
        );

      case "receiverMessage": {
        const { name, code, color } = getDisplayName(item);

        return (
          <View style={styles.messageBubbleLeft}>
            {/* name + anonymous code */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(6) }}>
              <Text
                style={[
                  { color: "gray" },
                  item.isAnonymous && {
                    color: color,
                    fontWeight: "600",
                  },
                ]}
              >
                {name}
              </Text>

              {code && (
                <>
                  <Text style={{ fontSize: scale(11), color }}>
                    {code}
                  </Text>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={scale(14)}
                    color={color}
                  />
                </>
              )}
            </View>

            {/* Message text */}
            <Text style={styles.messageTextLeft}>
              {item.text}
            </Text>

            {/* Time */}
            <Text style={styles.timeTextLight}>
              {item.time}
            </Text>
          </View>
        );
      }

      //     NEW: Receiver Image Message
      case "receiverImage": {
        const { name, code, color } = getDisplayName(item);
        return (
          <View style={styles.imageBubbleLeft}>
            {/* name + anonymous code */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(6) }}>
              <Text
                style={[
                  { color: "gray" },
                  item.isAnonymous && {
                    color: color,
                    fontWeight: "600",
                  },
                ]}
              >
                {name}
              </Text>

              {code && (
                <>
                  <Text style={{ fontSize: scale(11), color }}>
                    {code}
                  </Text>
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={scale(14)}
                    color={color}
                  />
                </>
              )}
            </View>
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
      }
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
        const paymentTag = tx.paymentTag ? tx.paymentTag : ""

        const isPaidFromPot = item.paidFromPot === true;


        if (isPaidFromPot) {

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
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";



          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    walletId: walletId,
                    amount: tx.amount || item.amount,
                    date: tx.dateTime || new Date().toISOString(),
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: externalLabel || "No name",
                    leftsideImage: leftsideImage,
                    leftsideId: leftsideId,
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                    senderName: tx.senderName
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              style={[
                styles.transactionCard,
                paymentTag && { padding: scale(12) },
                item.pending
                  ? { backgroundColor: "#FFF7E0" }
                  : item.success
                    ? styles.paidCard
                    : styles.failedCard,
                styles.centerAlign,
                {
                  borderWidth: 1.5,
                  borderStyle: "dashed",
                  borderColor: "#fff",
                }
              ]}
            >
              <View style=
                {[styles.row, { justifyContent: "space-between", }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={styles.AED}>AED</Text>
                  <Text style={[styles.amountText, { color: "white" }]}>{item.amount}</Text>
                </View>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color={item.pending ? "gray" : item.success ? "#fff" : "#D9534F"} />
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
                          color: isTag ? "white" : "#FFFFFFA6", // 🟡 Yellow for tag, gray for normal text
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
                  color="#fff"

                />
                <Text
                  style={[
                    styles.statusText,
                    { color: "#FFFFFFA6" },
                  ]}
                >
                  {item.status} {item.pending ? "" : `at ${item.time}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }
        else {

          const tx = item.raw || item;
          const isCredit = tx.transactionType === "CREDIT";
          const topLine = "Paid from";

          // Safe extractions and fallbacks
          const externalLabel = tx.fromWallet || tx.fromWalletName
          const selfLabel = tx.toWallet || tx.toWalletName
          const walletId = tx.toWalletId || tx.fromWalletId;
          const leftsideId = tx.fromWalletId;
          const rightsideId = tx.toWalletId;
          const paymentTag = tx.paymentTag ? tx.paymentTag : ""
          // Attempt to reuse any icons passed from backend, otherwise fallback to default
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";

          return (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    amount: tx.amount || item.amount,
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: externalLabel || "No name",
                    leftsideImage: leftsideImage,
                    leftsideId: leftsideId || "no id",
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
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
                  <Text style={[styles.amountText, { color: "white" }]}>{item.amount}</Text>
                </View>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color={item.pending ? "gray" : item.success ? "#fff" : "#D9534F"} />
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
                          color: isTag ? "white" : "#FFFFFFA6", // 🟡 Yellow for tag, gray for normal text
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
                  color="#fff"

                />
                <Text
                  style={[
                    styles.statusText,
                    { color: "#FFFFFFA6" },
                  ]}
                >
                  {item.status} {item.pending ? "" : `at ${item.time}`}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }

      }

      case "receiverAmount": {

        const tx = item.raw || item;
        const isCredit = tx.transactionType === "CREDIT";
        const paymentTag = tx.paymentTag ? tx.paymentTag : ""
        const isPaidFromPot = item.paidFromPot === true;

        if (isPaidFromPot) {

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
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";



          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    walletId: walletId,
                    amount: tx.amount || item.amount,
                    date: tx.dateTime || new Date().toISOString(),
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: externalLabel || "No name",
                    leftsideImage: leftsideImage,
                    leftsideId: leftsideId,
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                    senderName: tx.senderName
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              activeOpacity={0.8} style={[styles.transactionCard, styles.receivedCard, styles.centerAlign, styles.whiteCard,
              {
                borderWidth: 1.5,
                borderStyle: "dashed",
                borderColor: "#C7A348",
              }
              ]}>


              <LinearGradient
                colors={[
                  "rgba(255,255,255,0.0)", // center stays white
                  "rgba(213,18,18,0.18)",  // red edge glow
                ]}
                start={{ x: 0.3, y: 0.6 }}   // center
                end={{ x: 1, y: 1 }}         // edges
                style={styles.innerGradient}
                pointerEvents="none"
              />

              {/* CONTENT */}
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <Text style={{ color: "gray" }}>
                  {item.senderName}
                </Text>
                <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(18)} color="gray" />
              </View>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={[styles.AED, { color: "#000" }]}>AED</Text>
                  <Text style={[styles.amountText, { color: "#C19945" }]}>{item.amount}</Text>
                </View>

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
                          color: isTag ? "#C19945" : "gray", // 🟡 Yellow for tag, gray for normal text
                          fontWeight: isTag ? "600" : "400",
                          fontSize: scale(13)
                        }}
                      >
                        {part}
                      </Text>
                    );
                  })}
                </Text>)
              })()}

              <View style={styles.separator} />
              <View style={styles.row}>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(18)} color="#0A800E75" />
                <Text style={[styles.statusText, { color: item.pending ? "gray" : item.success ? "#0A800E75" : "#D9534F" }]}>
                  {item.status} at {item.time}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }

        else {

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
          const leftsideImage = tx.icon || null;
          const rightsideImage = HealthCareImage || null;
          const paymentMethod = tx.paymentMethod || tx.method || "UPI";



          const { name, code, color } = getDisplayName(item);
          return (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate("GlobalTransactionDetailsScreen", {
                  data: {
                    name: externalLabel || "Unknown",
                    walletId: walletId,
                    amount: tx.amount || item.amount,
                    date: tx.dateTime || new Date().toISOString(),
                    transactionGroupId: tx.transactionId || tx.transactionGroupId || item.id,
                    moneytransfertype: topLine,
                    paymentMethod: paymentMethod,
                    leftsideLabel: item.isAnonymous ? "~Anonymous" : externalLabel || "No name",
                    leftsideImage: item.isAnonymous ? User : leftsideImage,
                    leftsideId: leftsideId,
                    rightsideLabel: selfLabel,
                    rightsideImage: rightsideImage,
                    rightsideId: rightsideId,
                    remark: paymentTag || null,
                    code: code
                  },
                  pot: { id: walletId, name: externalLabel },
                  status: tx.status === "FAILED" ? "failed" : "success",
                })
              }
              activeOpacity={0.8} style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <Text
                  style={[
                    { color: "gray" },
                    item.isAnonymous && { color: color, fontWeight: "600" },
                  ]}
                >
                  {name}
                </Text>

                <View style={{ flexDirection: "row" }}>
                  {code && (
                    <Text style={{ fontSize: scale(11), color: color }}>
                      {code}
                    </Text>
                  )}
                  <HugeiconsIcon
                    icon={ArrowUpRight01Icon}
                    size={scale(16)}
                    color={color || "gray"}   //  backend color
                  />
                </View>
              </View>
              <View style={[styles.row, { justifyContent: "space-between" }]}>
                <View style={{ flexDirection: "row", alignItems: "baseline", gap: scale(1) }}>
                  <Text style={[styles.AED, { color: "#000" }]}>AED</Text>
                  <Text style={[styles.amountText, { color: "#C19945" }]}>{item.amount}</Text>
                </View>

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
                          color: isTag ? "#C19945" : "gray", // 🟡 Yellow for tag, gray for normal text
                          fontWeight: isTag ? "600" : "400",
                          fontSize: scale(13)
                        }}
                      >
                        {part}
                      </Text>
                    );
                  })}
                </Text>)
              })()}

              <View style={styles.separator} />
              <View style={styles.row}>
                <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(18)} color="#0A800E75" />
                <Text style={[styles.statusText, { color: item.pending ? "gray" : item.success ? "#0A800E75" : "#D9534F" }]}>
                  {item.status} at {item.time}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }
      }


      default:
        return null;
    }
  };


  /* =====================================================
     MAIN RETURN (FIXED STRUCTURE)
  ===================================================== */
  return (
    <SafeAreaView style={styles.container}>
      {/* <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      > */}
      {/* ================= SIMPLE GLOBAL HEADER ================= */}
      <View style={styles.simpleHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={26} color="#000" />
        </TouchableOpacity>
        <View style={styles.simpleHeaderCenter}>
          <View style={styles.actionIconContainer}>
            <Image source={potData.images?.[0] || data?.images?.[0]} style={styles.actionImg} />
          </View>

          <View style={{ flex: 1 }}>
            {/* Title */}
            <Text
              style={styles.simpleHeaderTitle}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {potData?.title ? potData.title : "My 4 years old is battling with..."}
            </Text>

            {/* ===== PROGRESS BAR ===== */}
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBar,
                  { width: `${progressPct}%` },
                ]}
              />
            </View>

            {/* ===== PROGRESS INFO ROW ===== */}
            <View style={styles.progressInfoRow}>
              <Text style={styles.progressLeftText}>
                {progressPct.toFixed(0)}% Complete
              </Text>

              <Text style={styles.progressRightText}>
                AED <Text style={{
                  fontSize: RFValue(10),
                  color: "#C19945",
                  fontWeight: "500",
                }}>{amountLeft.toLocaleString("en-IN")} left</Text>
              </Text>
            </View>



          </View>
        </View>


        <TouchableOpacity>
          <HugeiconsIcon icon={MoreVerticalIcon} size={22} color="#000" />
        </TouchableOpacity>
      </View>


      <KeyboardAvoidingView
        behavior="padding"
        style={{ flex: 1 }}
        keyboardVerticalOffset={Platform.OS === "ios" ? 10 : 0}
      >
        <FlatList
          ref={flatListRef}
          data={[...chatDataWithDates].reverse()}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          inverted
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{
            flexGrow: 1,
            justifyContent: "flex-end",
            paddingHorizontal: scale(16),
            paddingBottom: verticalScale(20),
          }}
        />

        {/* ================= INPUT BAR ================= */}

        <View style={styles.bottomInputWrapper}>
          <ScrollView>
            {/* Show "Send money to" box only when numeric input */}
            {isNumericInput && (
              <View>

                {/* Main white card */}
                <View style={styles.sendMoneyBox}>
                  <Text style={styles.sendMoneyTitle}>Send money to</Text>


                  {/* Anonymous Checkbox */}
                  <TouchableOpacity
                    style={styles.makeAnonymousContainer}
                    onPress={() => setMakeAnonymous(!makeAnonymous)}
                  >
                    <View
                      style={[styles.checkbox, makeAnonymous && styles.checkboxChecked]}
                    >
                      {makeAnonymous && (
                        <HugeiconsIcon
                          icon={Tick02Icon}
                          size={moderateScale(12)}
                          color="#fff"
                        />
                      )}
                    </View>
                    <Text style={styles.makeAnonymousText}>Make Anonymous</Text>
                  </TouchableOpacity>


                  <View style={{ flexDirection: "row", }}>
                    <Text style={styles.sendMoneyBank}>
                      Banking name:
                    </Text>
                    <Text style={styles.sendMoneyBankName}> {groupMeta.name?.toUpperCase()}</Text>
                    <HugeiconsIcon icon={CheckmarkCircle01Icon} size={scale(16)} color='#417505' />
                  </View>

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

                  {/* Help Keep Sunduk Fee-Free Section */}
                  <View style={styles.feeFreeRow}>

                    {/* Text section */}
                    <View style={styles.feeFreeTextWrapper}>
                      <Text style={styles.feeFreeTitle}>
                        Help Keep Sunduk Fee-Free
                      </Text>

                      <Text style={styles.feeFreeDescription}>
                        Sunduq charges 0% platform fee and survives only through generous tips from supporters like you.
                      </Text>
                    </View>

                    {/* Icon */}
                    <HugeiconsIcon
                      icon={CharityIcon}
                      size={moderateScale(50)}
                      color="#00000070"
                    />
                  </View>


                  {/* Tip Percentage Section */}
                  <View style={styles.tipSection}>
                    <Text style={styles.tipTitle}>Support Sunduk With a Small Tip (%)</Text>
                    {/* <View style={styles.tipControls}>
                    <Text style={styles.tipPercentage}>{tipPercentage}%</Text>
                    <TouchableOpacity 
                      style={styles.tipButton}
                      onPress={() => setTipPercentage(0)}
                    >
                      <Text style={styles.tipButtonText}>-</Text>
                    </TouchableOpacity>
                  </View> */}
                    <View style={styles.tipControls}>
                      <View style={styles.tipInputContainer}>
                        <TextInput
                          value={String(tipPercentage)}
                          onChangeText={(text) => {
                            const value = text.replace(/[^0-9]/g, '');
                            const numValue = parseInt(value) || 0;
                            setTipPercentage(Math.min(100, numValue));
                          }}
                          keyboardType="numeric"
                          maxLength={3}
                          style={styles.tipInput}
                          placeholder="0"
                          placeholderTextColor="#999"
                        />
                        <Text style={styles.percentText}>%</Text>
                      </View>
                      <TouchableOpacity
                        style={styles.tipButton}
                        onPress={() => setTipPercentage(0)}
                      >
                        <Text style={styles.tipButtonText}>-</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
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

              {/* Anonymous Checkbox */}
              {inputText != "" && !isNumericInput &&
                <TouchableOpacity
                  style={styles.makeAnonymousContainer}
                  onPress={() => setMakeAnonymous(!makeAnonymous)}
                >
                  <View
                    style={[styles.checkbox, makeAnonymous && styles.checkboxChecked]}
                  >
                    {makeAnonymous && (
                      <HugeiconsIcon
                        icon={Tick02Icon}
                        size={moderateScale(12)}
                        color="#fff"
                      />
                    )}
                  </View>
                  <Text style={styles.makeAnonymousText}>Make Anonymous</Text>
                </TouchableOpacity>
              }


              <View style={{ flexDirection: "row", alignItems: "center", marginTop: inputText != "" ? verticalScale(20) : "" }}>

                {isNumericInput && <Text style={styles.currencyIndicator}>AED</Text>}

                <TextInput
                  value={inputText}
                  onChangeText={handleInputChange}
                  placeholder={isNumericInput ? "Amount + message (optional)" : "Enter amount or chat"}
                  placeholderTextColor="#C7A348"
                  keyboardType="default"
                  maxLength={230}
                  onFocus={() => setIsInputFocused(true)}
                  onBlur={() => setIsInputFocused(false)}
                  style={[
                    styles.input,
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

                    {/* Green Send Button */}
                    <TouchableOpacity style={styles.sendButtonGreen}
                      onPress={() => { handleSend() }}
                    >
                      <Text style={{ color: "white", fontWeight: "500" }}>Send</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <View style={{ flexDirection: "row", gap: scale(10), alignItems: "center" }}>
                    <TouchableOpacity onPress={handleImagePick} >
                      <HugeiconsIcon
                        icon={Image01Icon}
                        size={25}
                        color={"#C7A348"}
                      />
                    </TouchableOpacity>
                    <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
                    <TouchableOpacity
                      onPress={() => { handleSend() }}
                      style={styles.sendButton}
                    >
                      <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
                    </TouchableOpacity>
                  </View>
                )}
              </View>
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>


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
                    {/*   FIX: Use data.title or selectedPot.name for global pot */}
                    {data?.title || selectedPot?.name || 'Global Pot'}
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

  );
};

export default GlobalPotChatTransactionScreen;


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
  simpleHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: scale(14),
    paddingVertical: verticalScale(10),
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderTopColor: "#00000010",
    borderBottomColor: "#00000010",
  },

  simpleHeaderCenter: {
    flex: 1,
    flexDirection: "row",
    marginRight: scale(20),
    alignItems: "center",
    gap: scale(8)
  },

  simpleHeaderTitle: {
    fontSize: RFValue(16),
    fontWeight: "600",
    color: "#000",
    lineHeight: moderateScale(20)
  },

  simpleHeaderSubtitle: {
    fontSize: RFValue(9),
    color: "#00000075",
    marginTop: verticalScale(2),
  },


  progressInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: verticalScale(4),
  },

  progressLeftText: {
    fontSize: RFValue(9),
    color: "#C19945",
    fontWeight: "600",
  },

  progressRightText: {
    fontSize: RFValue(9),
    color: "#00000075",
    fontWeight: "500",
  },

  progressBarContainer: {
    width: "100%",
    height: 4,
    backgroundColor: "#EAD9A3",
    borderRadius: 2,
    marginTop: verticalScale(4),
  },

  progressBar: {
    height: 4,
    backgroundColor: "#C19945",
    borderRadius: 2,
  },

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

  // header icon
  actionIconContainer: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C199454D",
    overflow: "hidden"
  },
  actionImg: {
    width: scale(60),  // ⬅️ reduce size
    height: scale(60),
    resizeMode: "contain",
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
    backgroundColor: "#FFFFFF", // Golden color for received messages
    borderWidth: 0.3,
    borderColor: "#C7A348",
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
    backgroundColor: "#C7A348",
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
  messageTextLeft: { color: "#000", fontSize: moderateScale(13), fontWeight: "500" },
  messageTextRight: { color: "#fff", fontSize: moderateScale(13), },


  // Time text styling for messages
  timeText: {
    alignSelf: "flex-end",
    fontSize: moderateScale(10),
    color: "#fff",
    marginTop: 2,
  },
  timeTextLight: {
    alignSelf: "flex-start",
    fontSize: moderateScale(10),
    color: "gray",
    opacity: 0.8,
    marginTop: 2,
  },
  whiteCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1.5,
    borderStyle: "dashed",
    borderColor: "#C7A348",
    borderRadius: scale(16),
    overflow: "hidden",
  },

  innerGradient: {
    position: "absolute",

    // 👇 THIS CREATES THE INNER GLOW EFFECT
    top: scale(30),
    left: scale(130),
    right: 0,
    bottom: 0,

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
    backgroundColor: "#fff", // Golden for received payments
  },
  paidCard: {
    backgroundColor: "#C7A348",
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
  centerAlign: {
    borderTopLeftRadius: scale(10),
    borderTopRightRadius: scale(10),
    borderBottomLeftRadius: scale(10),
    borderBottomRightRadius: scale(10),
    alignSelf: "center",
    overflow: "hidden",
    gap: scale(8),
  },


  // Common layout utilities
  row: { flexDirection: "row", alignItems: "center", gap: scale(4) },
  amountText: { fontWeight: "700", fontSize: moderateScale(18), color: "#000" },
  AED: { fontWeight: "600", fontSize: moderateScale(12), color: "#FFFFFFA6", },
  failedText: { fontSize: moderateScale(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: moderateScale(12), marginLeft: 4 },
  separator: { height: 0.9, backgroundColor: "#C7A348", marginTop: 6 },
  separatorLight: { height: 0.9, backgroundColor: "#EBD79B", marginTop: 6 },

  // Input area styling - Fixed at bottom with proper spacing
  bottomInputWrapper: {
    paddingVertical: scale(2),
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
    marginBottom: scale(8),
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
    marginTop: scale(4),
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
    alignItems: "center",
    borderWidth: 1,
    borderRadius: scale(12),
    paddingHorizontal: scale(12),
    paddingVertical: scale(4),
    marginHorizontal: scale(10),
    backgroundColor: "#fff",
    minHeight: scale(50),
    maxHeight: scale(80),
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

  // Send money box styling (same as ChatTransactionScreen)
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
    marginRight: scale(2)
  },
  tagYourPayment: {
    marginTop: scale(6),
    fontSize: moderateScale(14),
    color: "black",
    fontWeight: "600",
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
  errorText: {
    color: "red",
    fontSize: moderateScale(12),
    marginTop: scale(4),
    marginHorizontal: scale(10),
  },

  // Pot dropdown styling (same as ChatTransactionScreen)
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
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(12),
    borderBottomWidth: 1,
    borderBottomColor: "#F0F0F0",
  },

  selectedDropdownItem: {
    backgroundColor: "#C1994510",
  },

  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(10),
  },

  dropdownIcon: {
    width: scale(32),
    height: scale(32),
    resizeMode: "contain",
  },

  dropdownLabel: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#000",
  },

  dropdownAmount: {
    fontSize: moderateScale(10),
    color: "#C19945",
    fontWeight: "500",
  },

  AEDstyle: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(7),
  },

  emptyPotsContainer: {
    paddingVertical: verticalScale(20),
    alignItems: "center",
  },

  emptyPotsText: {
    fontSize: moderateScale(12),
    color: "#999",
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

  greenSendText: {
    color: "#FFF",
    fontSize: moderateScale(12),
    fontWeight: "600",
  },

  // New Figma Design Styles
  paidAtBar: {
    backgroundColor: "#8B7355", // Golden-brown color
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(16),
    alignItems: "center",
  },
  paidAtText: {
    color: "#FFFFFF",
    fontSize: moderateScale(14),
    fontWeight: "500",
  },

  // for anonymous box
  makeAnonymousContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    position: "absolute",
    right: scale(10),
    top: verticalScale(4)
  },
  makeAnonymousText: {
    fontSize: RFValue(12),
    color: '#666',
    fontWeight: '500',
  },
  checkbox: {
    width: scale(12),
    height: scale(12),
    borderWidth: 2,
    borderColor: '#999',
    borderRadius: moderateScale(3),
    marginRight: scale(8),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxChecked: {
    backgroundColor: '#C19945',
    borderColor: '#C19945',
  },

  feeFreeRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: scale(14),
  },

  feeFreeTextWrapper: {
    flex: 1,
    paddingHorizontal: scale(10),
    marginLeft: scale(0)
  },

  feeFreeTitle: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#000",
    marginBottom: scale(4),
  },

  feeFreeDescription: {
    fontSize: moderateScale(12),
    color: "#00000075",
    lineHeight: moderateScale(16),
  },

  tipSection: {
    marginTop: scale(12),
    paddingTop: scale(8),
    // borderTopWidth: 1,
    // borderTopColor: "#E0E0E0",
  },
  tipTitle: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
    marginBottom: scale(8),
  },
  tipControls: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C199454D",
    borderRadius: scale(12),
    paddingVertical: scale(4),
    paddingHorizontal: scale(20),
  },
  tipButton: {
    width: scale(20),
    height: scale(20),
    borderRadius: scale(20),
    backgroundColor: "#D51212",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D51212",
  },
  tipButtonText: {
    color: "#FFFFFF",
    fontSize: moderateScale(18),
    fontWeight: "600",
    lineHeight: moderateScale(10)
  },
  tipPercentage: {
    fontSize: RFValue(16),
    fontWeight: "500",
    color: "#C19945",
  },
  tipPercentageDisplay: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#C19945",
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    paddingVertical: scale(2),
  },
  tipInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    // borderWidth: 1,
    // borderColor: "#E0E0E0",
    borderRadius: scale(8),
    paddingHorizontal: scale(12),
    // paddingVertical: scale(4),
    flex: 1,
    // marginRight: scale(40),
  },
  tipInput: {
    fontSize: moderateScale(18),
    fontWeight: "500",
    color: "#C19945",
  },
  percentText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#C7A348",
    marginLeft: scale(4),
  },
  amountDisplay: {
    flex: 1,
    alignItems: "flex-start",
  },
  amountText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
  },
  potDropdownButton: {
    flexDirection: "column",
    alignItems: "flex-start",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#C7A348",
    borderRadius: scale(8),
    paddingVertical: scale(8),
    paddingHorizontal: scale(12),
    minWidth: scale(80),
  },
  potName: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
  },
  potBalance: {
    fontSize: moderateScale(12),
    color: "#666",
    marginTop: verticalScale(2),
  },
  sendButtonGreen: {
    backgroundColor: "#4CAF50",
    paddingVertical: scale(8),
    paddingHorizontal: scale(16),
    borderRadius: scale(8),
    justifyContent: "center",
    alignItems: "center",
  },
  sendButtonTextWhite: {
    color: "#FFFFFF",
    fontSize: moderateScale(14),
    fontWeight: "600",
  },
  dropUpItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: verticalScale(8),
    paddingHorizontal: scale(8),
    borderRadius: moderateScale(8),
    marginVertical: verticalScale(2),
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  dropUpItemSelected: {
    borderColor: "#C19945",
    backgroundColor: "#C1994510",
  },
  dropUpItemIcon: {
    width: scale(32),
    height: scale(32),
    resizeMode: "contain",
    marginRight: scale(8),
  },
  dropUpItemTextContainer: {
    flex: 1,
    justifyContent: "center",
  },
  dropUpItemName: {
    fontSize: moderateScale(12),
    fontWeight: "500",
    color: "#000",
  },
  dropUpItemBalance: {
    fontSize: moderateScale(10),
    color: "#C19945",
    fontWeight: "500",
  },
  dropUpItemAED: {
    color: "#00000075",
    fontWeight: "500",
    fontSize: moderateScale(7),
  },
  noPotsText: {
    fontSize: moderateScale(12),
    color: "#999",
    textAlign: "center",
    paddingVertical: verticalScale(8),
  },
  inputContainerFocused: {
    borderColor: "#C7A348",
    borderWidth: 1.5,
  },
  errorBorder: {
    borderColor: "red",
    borderWidth: 1.5,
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

  // for compress image
  compressionOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  compressionBox: {
    backgroundColor: '#fff',
    borderRadius: moderateScale(16),
    padding: scale(30),
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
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