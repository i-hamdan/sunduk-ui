import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  Alert,
  Linking,
  StatusBar,
  AppState,
  ActivityIndicator,
} from "react-native";
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
  useCameraPermission,
} from "react-native-vision-camera";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  scale,
  verticalScale,
  moderateScale,
} from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

// Assets
import QR from "../assets/addpotimages/QR.png";
import Torch from "../assets/Torch.png";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  Settings01Icon,
  CloseCircleIcon,
} from "@hugeicons/core-free-icons";

// Import gallery picker
import { launchImageLibrary } from "react-native-image-picker";
import { useFocusEffect } from "@react-navigation/native";

const { width, height } = Dimensions.get("window");

export default function QRScannerScreen({ navigation }) {
  // States to manage the scanner's behavior
  const [scannedData, setScannedData] = useState(null);
  const [torchOn, setTorchOn] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [appState, setAppState] = useState(AppState.currentState);
  const [isRequesting, setIsRequesting] = useState(true);

  // Hooks for camera functionality and permissions
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();
  const [hasCheckedPermission, setHasCheckedPermission] = useState(false);

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);
      return () => clearTimeout(timeout);
    }, [requestPermission])
  )

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);

      return () => clearTimeout(timeout);
    }, [])
  );

  // Code scanner configuration (unchanged)
  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'code-128'],
    onCodeScanned: (codes) => {
      if (isScanning) {
        setIsScanning(false);
        setScannedData(codes[0].value);
        console.log(`Scanned code: ${codes[0].value}`);
      }
    },
  });


  // Function to handle the scanned data (e.g., open a URL)
  const handleScannedData = async () => {
    if (scannedData && scannedData.startsWith('http')) {
      await Linking.openURL(scannedData);
      console.log('Opening URL:', scannedData);
    }
  };

  // Function to reset the scanner
  const handleScanAgain = () => {
    setScannedData(null);
    setIsScanning(true);
  };


  const handleUploadQR = async () => {
    const result = await launchImageLibrary({ mediaType: "photo" });
    if (result.didCancel) {
      console.log("User cancelled image picker");
    } else if (result.assets && result.assets.length > 0) {
      const uri = result.assets[0].uri;
      Alert.alert("Image Selected", uri || "No URI found");
      console.log("Picked image:", uri);
    }
  };


  // ask permission initially
  useEffect(() => {
    const initPermission = async () => {
      const permission = await requestPermission();
      setIsRequesting(false);
      if (!permission) showPermissionAlert();
    };
    initPermission();
  }, []);

  // handle when user returns from Settings
  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextAppState) => {
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        const status = await Camera.getCameraPermissionStatus();

        console.log("App resumed, camera permission status:", status);

        if (status === "authorized") {
          setIsRequesting(false);
        }
        else if (status === "denied" || status === "restricted") {
          // User denied permanently → Ask again normally to trigger OS dialog
          const permission = await requestPermission();

          // if still denied, show alert (optional fallback)
          if (!permission) {
            Alert.alert(
              "Camera Permission Required",
              "Please allow camera access to scan QR codes.",
              [
                {
                  text: "Go to Settings",
                  onPress: () => Linking.openSettings(),
                },
                {
                  text: "Cancel", style: "cancel",
                  onPress: () => { navigation.navigate("MainTabs", { screen: "HomeScreen" }) }
                },
              ],
              { cancelable: true }
            );
          }
        }
        else if (status === "not-determined") {
          // Not asked yet → ask now
          await requestPermission();
        }
      }

      setAppState(nextAppState);
    });

    return () => subscription.remove();
  }, [appState]);


  const showPermissionAlert = () => {
    Alert.alert(
      "Camera Permission Required",
      "Please allow camera access to scan QR codes.",
      [
        {
          text: "Go to Settings",
          onPress: () => Linking.openSettings(),
        },
        {
          text: "Cancel",
          onPress: () => navigation.navigate("MainTabs", { screen: "HomeScreen" }),
          style: "cancel",
        },
      ],
      { cancelable: false }
    );
  };


  return (
    <View style={styles.container}>
      {/* Loader overlay when requesting or device not ready */}
      {(isRequesting || !device || !hasPermission) && (
        <View style={styles.permissionOverlay}>
          <ActivityIndicator size="large" color="#C19945" />
          <Text style={styles.permissionText}>
            {isRequesting
              ? "Requesting camera permission..."
              : ""}
          </Text>
        </View>
      )}
      {/* The camera is always rendered but its 'isActive' prop is controlled */}
      {device && hasPermission && (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isScanning}
          codeScanner={codeScanner}
          torch={torchOn ? "on" : "off"}
        />
      )}

      <View style={StyleSheet.absoluteFill}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <HugeiconsIcon icon={ArrowLeft02Icon} size={moderateScale(28)} />
          </TouchableOpacity>
          <Text style={styles.title}>Scan Any QR</Text>
          <View style={styles.headerRight}>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={Settings01Icon}
                size={moderateScale(22)}
                color="black"
              />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={MessageQuestionIcon}
                size={moderateScale(22)}
                color="#C19945"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Scanner Box */}
        <View style={styles.scannerBox}>
          <View style={styles.scannerFrame}>
            <View style={styles.cornerTopLeft} />
            <View style={styles.cornerTopRight} />
            <View style={styles.cornerBottomLeft} />
            <View style={styles.cornerBottomRight} />
          </View>
        </View>

        {/* Bottom Buttons */}
        <View style={styles.bottomButtons}>
          <TouchableOpacity style={styles.actionBox} onPress={handleUploadQR}>
            <Image source={QR} style={styles.iconImage} resizeMode="contain" />
            <Text style={styles.actionText}>Upload QR</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionBox}
            onPress={() => setTorchOn(!torchOn)}
          >
            <Image source={Torch} style={styles.iconImage} resizeMode="contain" />
            <Text style={styles.actionText}>
              Torch
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Show the scanned result when a code is detected */}
      {scannedData && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Scanned Successfully!</Text>
          {/* Extract and show Name */}
          <Text style={styles.resultText}>
            Name: {decodeURIComponent(scannedData.split("pn=")[1]?.split("&")[0] || "Not found")}
          </Text>

          {/* Extract and show UPI ID */}
          <Text style={styles.resultText}>
            UPI ID: {scannedData.split("pa=")[1]?.split("&")[0] || "Not found"}
          </Text>
          {scannedData.startsWith('http') && (
            <TouchableOpacity style={styles.actionButton} onPress={handleScannedData}>
              <Text style={styles.actionButtonText}>Open Link</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity style={styles.actionButton} onPress={handleScanAgain}>
            <Text style={styles.actionButtonText}>Scan Again</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: moderateScale(12),
    paddingVertical: verticalScale(12),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 6,
  },
  title: {
    fontSize: RFValue(24, height),
    fontWeight: "500",
    color: "#C19945",
  },
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: moderateScale(15),
  },
  scannerBox: {
    position: "absolute",
    top: height * 0.15,
    left: width * 0.1,
    width: width * 0.8,
    height: height * 0.4,
    backgroundColor: "rgba(255,255,255,0.1)",
    borderRadius: moderateScale(20),
    justifyContent: "center",
    alignItems: "center",
  },
  scannerFrame: {
    flex: 1,
    width: "100%",
    height: "100%",
    position: "relative",
  },
  cornerTopLeft: {
    position: "absolute",
    top: 0,
    left: 0,
    width: moderateScale(40),
    height: moderateScale(40),
    borderTopWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#C19945",
    borderTopLeftRadius: moderateScale(15)
  },
  cornerTopRight: {
    position: "absolute",
    top: 0,
    right: 0,
    width: moderateScale(40),
    height: moderateScale(40),
    borderTopWidth: 4,
    borderRightWidth: 4,
    borderColor: "#C19945",
    borderTopRightRadius: moderateScale(15)
  },
  cornerBottomLeft: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: moderateScale(40),
    height: moderateScale(40),
    borderBottomWidth: 4,
    borderLeftWidth: 4,
    borderColor: "#C19945",
    borderBottomLeftRadius: moderateScale(15)
  },
  cornerBottomRight: {
    position: "absolute",
    bottom: 0,
    right: 0,
    width: moderateScale(40),
    height: moderateScale(40),
    borderBottomWidth: 4,
    borderRightWidth: 4,
    borderColor: "#C19945",
    borderBottomRightRadius: moderateScale(15)
  },
  bottomButtons: {
    position: "absolute",
    bottom: verticalScale(120),
    flexDirection: "row",
    justifyContent: "space-evenly",
    width: "100%",
  },
  actionBox: {
    backgroundColor: "rgba(255,255,255,0.15)",
    width: moderateScale(85),
    height: moderateScale(85),
    borderRadius: moderateScale(12),
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: '#C199454D'
  },
  iconImage: {
    width: moderateScale(38),
    height: moderateScale(38),
  },
  actionText: {
    marginTop: verticalScale(6),
    fontSize: RFValue(10, height),
    color: "#fff",
    fontWeight: "600",
    textAlign: "center",
  },
  resultContainer: {
    flex: 1,
    backgroundColor: '#333',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 20,
  },
  resultText: {
    fontSize: 18,
    color: 'white',
    textAlign: 'center',
    marginBottom: 30,
    paddingHorizontal: 20,
  },
  actionButton: {
    backgroundColor: '#4CAF50',
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 8,
    marginVertical: 10,
  },
  actionButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  permissionOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 999,
  },
  permissionText: {
    color: "#fff",
    fontSize: 16,
    marginTop: 10,
    fontWeight: "500",
  },

});
