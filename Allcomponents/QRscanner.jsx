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
  Platform,
} from "react-native";
import {
  Camera,
  useCameraDevice,
  useCodeScanner,
  useCameraPermission,
} from "react-native-vision-camera";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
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
} from "@hugeicons/core-free-icons";
import RNQRGenerator from "rn-qr-generator";
import CommonHeader from "../Allcomponents/Reuseble componenets/CommonHeader";
// Import gallery picker
import { launchImageLibrary } from "react-native-image-picker";
import { useFocusEffect } from "@react-navigation/native";
import { SafeAreaView } from "react-native-safe-area-context";

const { width, height } = Dimensions.get("window");

export default function QRScannerScreen({ navigation }) {
  // States to manage the scanner's behavior
  const [scannedData, setScannedData] = useState(null);
  const [torchOn, setTorchOn] = useState(false);
  const [isScanning, setIsScanning] = useState(true);
  const [appState, setAppState] = useState(AppState.currentState);
  const [permissionChecked, setPermissionChecked] = useState(false);
  const [showPermissionScreen, setShowPermissionScreen] = useState(false);

  // Hooks for camera functionality and permissions
  const device = useCameraDevice('back');
  const { hasPermission, requestPermission } = useCameraPermission();

  // Show custom permission screen
  const showPermissionAlert = useCallback(() => {
    setShowPermissionScreen(true);
  }, []);

  // Handle go to settings
  const handleGoToSettings = async () => {
    setShowPermissionScreen(false);
    await Linking.openSettings();
  };

  // Handle cancel
  const handleCancel = () => {
    setShowPermissionScreen(false);
    navigation.goBack();
  };

      useFocusEffect(
    useCallback(() => {
      if (permissionChecked) return; // Already checked, skip
      const checkOnFocus = async () => {
        try {
          if (hasPermission === true) {
            setShowPermissionScreen(false);
            setPermissionChecked(true);
          } else if (hasPermission === false || hasPermission === null) {
            const granted = await requestPermission();
            setPermissionChecked(true);
            
            if (!granted) {
               showPermissionAlert()
            } else {
              setShowPermissionScreen(false);
            }
          }
        } catch (error) {
          console.log("Permission check error on focus:", error);
          setPermissionChecked(true);
          // Show alert on error as well
           showPermissionAlert()
        }
      };
      
      checkOnFocus();

      
    }, [permissionChecked, hasPermission, requestPermission, showPermissionAlert])
  );

  // Code scanner configuration
  const codeScanner = useCodeScanner({
    codeTypes: ['qr'],
    onCodeScanned: (codes) => {
      if (isScanning && codes && codes.length > 0 && codes[0]?.value) {
        setIsScanning(false);
  navigation.goBack(); // Ensure the camera is re-initialized properly when going back

  const rawName = codes[0].value.split("pn=")[1]?.split("&")[0] || "";
  const rawUpi = codes[0].value.split("pa=")[1]?.split("&")[0] || "";

  navigation.navigate("ChatTransactionScreen", {
    name: decodeURIComponent(rawName),
    recipientUpiId: decodeURIComponent(rawUpi),
  });
        console.log(`Scanned code: ${codes[0].value}`);
      }
    },
  });

  // Check permission immediately on mount
  useEffect(() => {
    let isMounted = true;
    
    const checkPermission = async () => {
      try {
        if (!isMounted) return;
        
        // If permission is already granted
        if (hasPermission === true) {
          setPermissionChecked(true);
          return;
        }
        
        // If permission is denied or null, request it
        if (hasPermission === false || hasPermission === null) {
          const granted = await requestPermission();
          
          if (isMounted) {
            setPermissionChecked(true);
            // Show alert if permission still not granted
            if (!granted) {
               showPermissionAlert()
            }
          }
        }
      } catch (error) {
        console.log("Permission check error:", error);
        if (isMounted) {
          setPermissionChecked(true);
          // Show alert on error
           showPermissionAlert()
        }
      }
    };
    
    checkPermission();
    
    return () => {
      isMounted = false;
    };
  }, [hasPermission, requestPermission, showPermissionAlert]);

  // Handle app resume (when user returns from settings)
  useEffect(() => {
    const subscription = AppState.addEventListener("change", async (nextAppState) => {
      if (appState.match(/inactive|background/) && nextAppState === "active") {
        try {
          // User returned to app, check permission again
          if (hasPermission === false || hasPermission === null) {
            const granted = await requestPermission();
            
            if (!granted) {
              // Show alert after a brief delay
               showPermissionAlert()
            } else {
              // Permission granted, hide permission screen
              setShowPermissionScreen(false);
            }
          } else if (hasPermission === true) {
            // Permission already granted, hide permission screen
            setShowPermissionScreen(false);
          }
        } catch (error) {
          console.log("Permission recheck error:", error);
          // Show alert on error
           showPermissionAlert()
        }
      }
      setAppState(nextAppState);
    });

    return () => subscription.remove();
  }, [appState, hasPermission, requestPermission, showPermissionAlert]);

  // Function to handle the scanned data (e.g., open a URL)
  const handleScannedData = async () => {
    try {
      if (scannedData && typeof scannedData === 'string' && scannedData.startsWith('http')) {
        await Linking.openURL(scannedData);
        console.log('Opening URL:', scannedData);
      }
    } catch (error) {
      console.log('Error opening URL:', error);
      Alert.alert('Error', 'Unable to open the link');
    }
  };

  // Function to reset the scanner
  const handleScanAgain = () => {
    setScannedData(null);
    setIsScanning(true);
  };


  
  const handleUploadQR = async () => {
    try {
      const options = {
        mediaType: "photo",
        includeBase64: false,
      };

      launchImageLibrary(options, response => {
        if (response.didCancel) {
          console.log('User cancelled photo picker');
        } else if (response.errorCode) {
          console.log('ImagePicker Error: ', response.errorMessage);
        } else {
          RNQRGenerator.detect({ uri: response.assets[0].uri })
            .then(res => {
              console.log('Detected value', res);

              if (res.values.length === 0) {
                Alert.alert("No QR Found", "Please upload a correct QR image.");
              } else {
                const qrValue = res.values[0];
                console.log('QR Value: ', qrValue);

                setScannedData(qrValue);
                setIsScanning(false);

                const rawName = qrValue.split("pn=")[1]?.split("&")[0] || "";
                const rawUpi = qrValue.split("pa=")[1]?.split("&")[0] || "";

                navigation.navigate("ChatTransactionScreen", {
                  name: decodeURIComponent(rawName),
                  recipientUpiId: decodeURIComponent(rawUpi),
                });
              }
            })
            .catch(err => {
              console.log('Cannot detect', err);
              Alert.alert("Error", "Unable to detect QR from this image");
            });
        }
      });
    } catch (error) {
      console.log("Upload QR error:", error);
      Alert.alert("Error", "Unable to open image picker");
    }
  };



  return (
    <>
    <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />

    <View style={styles.container}>
      {/* Render camera only if permission granted and device available */}
      {device && hasPermission === true && (
        <Camera
          style={StyleSheet.absoluteFill}
          device={device}
          isActive={isScanning && !scannedData}
          codeScanner={codeScanner}
          torch={torchOn ? "on" : "off"}
          onError={(error) => {
            console.log("Camera error:", error);
          }}
        />
      )}

      <View style={StyleSheet.absoluteFill}>
        {/* Header */}
        <SafeAreaView style={styles.headerSafeArea}>
         <CommonHeader
      title="Scan QR"
      navigation={navigation}
      rightIconPress={() => navigation.navigate("FilterScreen")}
    />
        </SafeAreaView>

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
            onPress={() => {
              if (hasPermission === true && device) {
                setTorchOn(!torchOn);
              }
            }}
          >
            <Image source={Torch} style={styles.iconImage} resizeMode="contain" />
            <Text style={styles.actionText}>Torch</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Show the scanned result when a code is detected */}
      {/* {scannedData && typeof scannedData === 'string' && (
        <View style={styles.resultContainer}>
          <Text style={styles.resultTitle}>Scanned Successfully!</Text> */}
          {/* Extract and show Name */}
          {/* <Text style={styles.resultText}>
            Name: {decodeURIComponent(scannedData.split("pn=")[1]?.split("&")[0] || "Not found")}
          </Text> */}

          {/* Extract and show UPI ID */}
          {/* <Text style={styles.resultText}>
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
      )} */}

      {/* Custom Permission Screen */}
      {showPermissionScreen && (
        <>
         <StatusBar barStyle="light-content" backgroundColor="#000" />
        <View style={styles.permissionScreenOverlay}>
          <View style={styles.permissionScreenContainer}>
            <View style={styles.permissionIconContainer}>
              <HugeiconsIcon 
                icon={Settings01Icon} 
                size={moderateScale(60)} 
                color="#C19945" 
              />
            </View>
            
            <Text style={styles.permissionTitle}>Camera Permission Required</Text>
            <Text style={styles.permissionMessage}>
              Please allow camera access to scan QR codes. Go to settings and enable camera permission.
            </Text>

            <TouchableOpacity 
              style={styles.settingsButton} 
              onPress={handleGoToSettings}
            >
              <Text style={styles.settingsButtonText}>Go to Settings</Text>
            </TouchableOpacity>

            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={handleCancel}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
        </>
      )}
    </View>
    </>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "black" },
  headerSafeArea: {
    backgroundColor: "#fff",
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 6,
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    paddingHorizontal: moderateScale(12),
    paddingVertical: verticalScale(12),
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
  permissionScreenOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
  },
  permissionScreenContainer: {
    width: width * 0.85,
    backgroundColor: '#1a1a1a',
    borderRadius: moderateScale(20),
    padding: moderateScale(30),
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C19945',
  },
  permissionIconContainer: {
    width: moderateScale(100),
    height: moderateScale(100),
    borderRadius: moderateScale(50),
    backgroundColor: 'rgba(193, 153, 69, 0.15)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: verticalScale(20),
  },
  permissionTitle: {
    fontSize: RFValue(20, height),
    fontWeight: '600',
    color: '#C19945',
    marginBottom: verticalScale(12),
    textAlign: 'center',
  },
  permissionMessage: {
    fontSize: RFValue(14, height),
    color: '#fff',
    textAlign: 'center',
    marginBottom: verticalScale(25),
    lineHeight: 22,
  },
  settingsButton: {
    width: '100%',
    backgroundColor: '#C19945',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    alignItems: 'center',
    shadowColor: '#C19945',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  settingsButtonText: {
    fontSize: RFValue(16, height),
    fontWeight: '600',
    color: '#000',
  },
  cancelButton: {
    width: '100%',
    backgroundColor: 'transparent',
    paddingVertical: verticalScale(14),
    borderRadius: moderateScale(12),
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#C19945',
  },
  cancelButtonText: {
    fontSize: RFValue(16, height),
    fontWeight: '600',
    color: '#C19945',
  },

});