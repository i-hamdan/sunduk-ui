// import React, { useContext, useState } from "react";
// import {
//   View,
//   Text,
//   Modal,
//   TouchableOpacity,
//   Pressable,
//   FlatList,
//   TextInput,
//   Image,
//   Keyboard,
//   StyleSheet,
//   Alert,
// } from "react-native";
// import { HugeiconsIcon } from "@hugeicons/react-native";
// import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
// import AsyncStorage from "@react-native-async-storage/async-storage";
// import potimg from "../../assets/addpotimages/potimg.png";
// import { AppContext } from "../ContextApi";
// import { SafeAreaView } from "react-native-safe-area-context";


// const DepositInternalpot = ({ visible, onClose, pot, potsList }) => {
//    const {showSuccess,showFailed,BACKEND_URL} = useContext(AppContext); 
//   const [selectedFromPot, setSelectedFromPot] = useState(null);
//   const [showPotDropdown, setShowPotDropdown] = useState(false);
//   const [amount, setAmount] = useState("");
//   const [remark, setRemark] = useState("");
//   const [isDepositing, setIsDepositing] = useState(false);

//   const handleDeposit = async () => {
//     if (!selectedFromPot) {
//       Alert.alert("Error", "Please select a pot to deposit from");
//       return;
//     }

//     if (!amount || parseFloat(amount) <= 0) {
//       Alert.alert("Error", "Please enter a valid amount");
//       return;
//     }

//     const depositAmount = parseFloat(amount);
//     const availableBalance = parseFloat(selectedFromPot.saved) || 0;

//     if (depositAmount > availableBalance) {
//        showFailed({
//          amount: depositAmount,
//          walletId: pot.id,
//          name: pot.name,
//          img: pot.img,
//          date: formatDate(new Date()), 
//          message: data.message || "Transfer failed"
//        },selectedFromPot);
//        resetModal()
//       return;
//     }

//     setIsDepositing(true);

//     try {
//       const storedUser = await AsyncStorage.getItem("userData");
//       const userData = storedUser ? JSON.parse(storedUser) : null;
//       const uuid = userData?.uuid;

//       if (!uuid) {
//         Alert.alert("Error", "User not found. Please login again.");
//         setIsDepositing(false);
//         return;
//       }

//       // const backendUrl ="https://3e3caa0ca697.ngrok-free.app";

//       //  API Call
//       const response = await fetch(`${ACKEND_URL}/api/sunduk-service/wallet`, {
//         method: "POST",
//         headers: {
//           "Content-Type": "application/json",
//           "ngrok-skip-browser-warning": "true",
//         },
//         credentials: "include",
//         body: JSON.stringify({
//           requestType: "TRANSFER_MONEY",
//           uuid: uuid,
//           sourceWalletId: selectedFromPot.id, 
//           targetWalletId: pot.id,       
//           amount: depositAmount,
//           remark: remark || `Deposit from ${selectedFromPot.name} to ${pot.name}`,
//         }),
//       });

//       const data = await response.json();
//       console.log("Deposit response:", data);

//       if (response.ok && (data.success || data.status === "SUCCESS")) {
//                showSuccess({
//                  amount: depositAmount,
//                  walletId: pot.id,
//                  name: pot.name,
//                  img: pot.img,
//                  date: formatDate(new Date()), 
//                },selectedFromPot);
//                handleClose();   
//       } else {
//             showFailed({
//              amount: depositAmount,
//              walletId: pot.id,
//              name: pot.name,
//              img: pot.img,
//              date: formatDate(new Date()), 
//              message: data.message || "Transfer failed"
//            },selectedFromPot);
//            resetModal()
//       }
//     } catch (error) {
//       console.error("Deposit error:", error);
//       Alert.alert("Error", "Network error. Please check your connection and try again.");
//     } finally {
//       setIsDepositing(false);
//     }   
//   };

// const formatDate = (date) => {
//   const options = { day: 'numeric', month: 'long', year: 'numeric' };
//   const formattedDate = date.toLocaleDateString('en-GB', options); 
//   const formattedTime = date.toLocaleTimeString('en-US', {
//     hour: 'numeric',
//     minute: '2-digit',
//   });
//   return `${formattedDate} at ${formattedTime}`;
// };


//   const resetModal = () => {
//     setAmount("");
//     setRemark("");
//     setSelectedFromPot(null);
//     setShowPotDropdown(false);
//   };

//   const handleClose = () => {
//     resetModal();
//     onClose();
//   };



//   return (
//     <SafeAreaView>
//     <Modal
//       transparent
//       visible={visible}
//       animationType="slide"
//       onRequestClose={() => onClose()}
//     >
//       <Pressable
//         style={styles.modalOverlay}
//         onPress={() => {
//           setShowPotDropdown(false);
//         }}
//       >
//         <Pressable
//           style={styles.modalContent}
//           onPress={() => {
//             setShowPotDropdown(false);
//           }}
//         >
//           {/* Header */}
//           <View style={styles.modalHeader}>
//             <Text style={styles.modalTitle}>Deposit</Text>
//             <TouchableOpacity onPress={() => onClose()}>
//               <Text style={styles.closeBtn}>✕</Text>
//             </TouchableOpacity>
//           </View>

//           {/* From → To Section */}
//           <View
//             style={{
//               flexDirection: "row",
//               justifyContent: "space-between",
//               marginBottom: 20,
//             }}
//           >
//             {/* From Pot (Dropdown) */}
//             <Pressable
//               style={styles.fromToBox}
//               onPress={() => {
//                 setShowPotDropdown(!showPotDropdown);
//               }}
//             >
//               <Text style={styles.smallLabel}>From</Text>
//               <Pressable
//                 style={styles.walletBox}
//                 onPress={() => setShowPotDropdown(!showPotDropdown)}
//               >
//                 {selectedFromPot ? (
//                   <>
//                     <Image
//                       source={selectedFromPot.img}
//                       style={styles.walletIcon}
//                     />
//                     <View>
//                       <Text style={styles.walletName}>
//                         {selectedFromPot.name}
//                       </Text>
//                       <Text style={styles.walletBalance}>
//                         <Text style={styles.AEDstyle}>AED</Text>{" "}
//                         {selectedFromPot.saved}
//                       </Text>
//                     </View>
//                   </>
//                 ) : (
//                   <View style={{ flexDirection: "row", alignItems: "center" }}>
//                     <Image
//                       source={potimg}
//                       style={{
//                         width: 35,
//                         height: 35,
//                         resizeMode: "contain",
//                       }}
//                     />
//                     <Text style={{ color: "black", fontWeight: "700" }}>
//                       Select the pot
//                     </Text>
//                     <HugeiconsIcon
//                       icon={ArrowDown01Icon}
//                       size={18}
//                       color="black"
//                       style={{ marginLeft: 4 }}
//                     />
//                   </View>
//                 )}
//               </Pressable>

//               {/* Dropdown */}
//               {showPotDropdown && (
//                 <View style={styles.dropdownList}>
//                   <FlatList
//                     data={potsList.filter((p) => p.id !== pot.id)} //  exclude current pot
//                     keyExtractor={(item) => item.id.toString()}
//                     nestedScrollEnabled={true}
//                     showsVerticalScrollIndicator={false}
//                     style={{ maxHeight: 380 }}
//                     renderItem={({ item }) => (
//                       <Pressable
//                         style={styles.dropdownItem}
//                         onPress={() => {
//                           setSelectedFromPot(item);
//                           setShowPotDropdown(false);
//                           Keyboard.dismiss();
//                         }}
//                       >
//                         <Image source={item.img} style={styles.walletIcon} />
//                         <View>
//                           <Text style={styles.walletName}>{item.name}</Text>
//                           <Text style={styles.walletBalance}>
//                             <Text style={styles.AEDstyle}>AED</Text>{" "}
//                             {item.saved}
//                           </Text>
//                         </View>
//                       </Pressable>
//                     )}
//                   />
//                 </View>
//               )}
//             </Pressable>

//             {/* To Pot */}
//             <Pressable style={styles.fromToBox}>
//               <Text style={styles.smallLabel}>To</Text>
//               <View style={styles.walletBox}>
//                 <Image source={pot.img} style={styles.walletIcon} />
//                 <View>
//                   <Text style={styles.walletName}>{pot.name}</Text>
//                   <Text style={styles.walletBalance}>
//                     <Text style={styles.AEDstyle}>AED</Text>{" "}
//                     {pot?.saved ? Number(pot.saved).toLocaleString() : "0"}
//                   </Text>
//                 </View>
//               </View>
//             </Pressable>
//           </View>

//           {/* Amount + Remark */}
//           <Text style={styles.label}>Amount</Text>
//           <TextInput
//             disableFullscreenUI={true}
//             placeholder="Enter your amount"
//             style={styles.amountInput}
//             keyboardType="numeric"
//             value={amount}
//             onChangeText={setAmount}
//             editable={!isDepositing}
//             placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
//           />

//           <Text style={styles.label}>Remark</Text>
//           <TextInput
//             disableFullscreenUI={true}
//             placeholder="Enter your remark"
//             style={styles.amountInput}
//             value={remark}
//             onChangeText={setRemark}
//             editable={!isDepositing}
//             placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
//           />

//           {/* Transfer Button */}
//           <TouchableOpacity
//             style={[
//               styles.transferBtn,
//               { opacity: isDepositing ? 0.6 : 1 },
//             ]}
//             onPress={handleDeposit}
//             disabled={isDepositing}
//           >
//             <Text style={styles.transferBtnText}>
//               {isDepositing ? "Depositing..." : "Deposit"}
//             </Text>
//           </TouchableOpacity>
//         </Pressable>
//       </Pressable>
//     </Modal>
//   </SafeAreaView>  
//   );
// };

// export default DepositInternalpot;

// const styles = StyleSheet.create({
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   modalContent: {
//     width: "90%",
//     backgroundColor: "#fff",
//     borderRadius: 12,
//     padding: 15,
//   },
//   modalHeader: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     marginBottom: 15,
//   },
//   modalTitle: {
//     fontSize: 18,
//     fontWeight: "800",
//     color: "black",
//   },
//   closeBtn: {
//     fontSize: 24,
//     fontWeight: "700",
//     color: "red",
//   },
//   fromToBox: {
//     flex: 1,
//     marginHorizontal: 5,
//     borderWidth: 1,
//     borderColor: "rgba(193, 153, 69, 0.3)",
//     borderRadius: 10,
//     padding: 10,
//     zIndex:1000
//   },
//   smallLabel: {
//     fontSize: 13,
//     fontWeight: "700",
//     color: "#444",
//   },
//   walletBox: {
//     flexDirection: "row",
//     alignItems: "center",
//   },
//   walletIcon: {
//     width: 35,
//     height: 35,
//     resizeMode: "contain",
//     marginRight: 8,
//   },
//   walletName: {
//     fontSize: 14,
//     fontWeight: "700",
//     color: "#000",
//   },
//   walletBalance: {
//     fontSize: 12,
//     color: "#C19945",
//     marginTop: 2,
//   },
//   AEDstyle: {
//     fontSize: 9,
//     color: "#666",
//   },
//   dropdownList: {
//     position: "absolute",
//     top: 60,
//     left: 0,
//     right: 0,
//     backgroundColor: "#fff",
//     borderWidth: 1,
//     borderColor: "rgba(193, 153, 69, 0.5)",
//     borderBottomLeftRadius: 10,
//     borderBottomRightRadius: 10,
//     maxHeight: 360,
//     zIndex: 1000,
//     overflow: "hidden",
//   },
//   dropdownItem: {
//     flexDirection: "row",
//     alignItems: "center",
//     padding: 12,
//     borderBottomWidth: 1,
//     borderColor: "#eee",
//   },
//   amountInput: {
//     borderWidth: 1,
//     borderColor: "rgba(193, 153, 69, 0.5)",
//     borderRadius: 10,
//     padding: 12,
//     marginBottom: 20,
//     fontSize: 14,
//     paddingHorizontal: 20,
//     color:"#C19945"
//   },
//   transferBtn: {
//     backgroundColor: "#C19945",
//     paddingVertical: 12,
//     borderRadius: 10,
//     alignItems: "center",
//   },
//   transferBtnText: {
//     color: "#fff",
//     fontWeight: "600",
//     fontSize: 16,
//   },
//   label: {
//     fontWeight: "800",
//     marginBottom: 8,
//     color: "#000",
//   },
// });












import React, { useContext, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  FlatList,
  TextInput,
  Image,
  Keyboard,
  StyleSheet,
  Alert,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import potimg from "../../assets/addpotimages/potimg.png";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";

// ✅ For responsive scaling
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";

const DepositInternalpot = ({ visible, onClose, pot, potsList }) => {
  const { showSuccess, showFailed, BACKEND_URL } = useContext(AppContext);
  const [selectedFromPot, setSelectedFromPot] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isDepositing, setIsDepositing] = useState(false);

  const handleDeposit = async () => {
    if (!selectedFromPot) {
      Alert.alert("Error", "Please select a pot to deposit from");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const depositAmount = parseFloat(amount);
    const availableBalance = parseFloat(selectedFromPot.saved) || 0;

    if (depositAmount > availableBalance) {
      showFailed(
        {
          amount: depositAmount,
          walletId: pot.id,
          name: pot.name,
          img: pot.img,
          date: formatDate(new Date()),
          message: "Transfer failed",
        },
        selectedFromPot
      );
      resetModal();
      return;
    }

    setIsDepositing(true);

    try {
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        setIsDepositing(false);
        return;
      }

      const response = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true",
        },
        credentials: "include",
        body: JSON.stringify({
          requestType: "TRANSFER_MONEY",
          uuid,
          sourceWalletId: selectedFromPot.id,
          targetWalletId: pot.id,
          amount: depositAmount,
          remark:
            remark || `Deposit from ${selectedFromPot.name} to ${pot.name}`,
        }),
      });

      const data = await response.json();
      console.log("Deposit response:", data);

      if (response.ok && (data.success || data.status === "SUCCESS")) {
        showSuccess(
          {
            amount: depositAmount,
            walletId: pot.id,
            name: pot.name,
            img: pot.img,
            date: formatDate(new Date()),
          },
          selectedFromPot
        );
        handleClose();
      } else {
        showFailed(
          {
            amount: depositAmount,
            walletId: pot.id,
            name: pot.name,
            img: pot.img,
            date: formatDate(new Date()),
            message: data.message || "Transfer failed",
          },
          selectedFromPot
        );
        resetModal();
      }
    } catch (error) {
      console.error("Deposit error:", error);
      Alert.alert(
        "Error",
        "Network error. Please check your connection and try again."
      );
    } finally {
      setIsDepositing(false);
    }
  };

  const formatDate = (date) => {
    const options = { day: "numeric", month: "long", year: "numeric" };
    const formattedDate = date.toLocaleDateString("en-GB", options);
    const formattedTime = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
    });
    return `${formattedDate} at ${formattedTime}`;
  };

  const resetModal = () => {
    setAmount("");
    setRemark("");
    setSelectedFromPot(null);
    setShowPotDropdown(false);
  };

  const handleClose = () => {
    resetModal();
    onClose();
  };

  return (
    <SafeAreaView>
      <Modal
        transparent
        visible={visible}
        animationType="slide"
        onRequestClose={() => onClose()}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1 }}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => {
              setShowPotDropdown(false);
            }}
          >
            <Pressable style={styles.modalContent} onPress={() => null}>
              <ScrollView
                showsVerticalScrollIndicator={false}
                keyboardShouldPersistTaps="handled"
              >
                {/* Header */}
                <View style={styles.modalHeader}>
                  <Text style={styles.modalTitle}>Deposit</Text>
                  <TouchableOpacity onPress={onClose}>
                    <Text style={styles.closeBtn}>✕</Text>
                  </TouchableOpacity>
                </View>

                {/* From → To Section */}
                <View style={styles.fromToContainer}>
                  {/* From Pot (Dropdown) */}
                  <Pressable
                    style={styles.fromToBox}
                    onPress={() => setShowPotDropdown(!showPotDropdown)}
                  >
                    <Text style={styles.smallLabel}>From</Text>
                    <Pressable
                      style={styles.walletBox}
                      onPress={() => setShowPotDropdown(!showPotDropdown)}
                    >
                      {selectedFromPot ? (
                        <>
                          <Image
                            source={selectedFromPot.img}
                            style={styles.walletIcon}
                          />
                          <View>
                            <Text style={styles.walletName}>
                              {selectedFromPot.name}
                            </Text>
                            <Text style={styles.walletBalance}>
                              <Text style={styles.AEDstyle}>AED</Text>{" "}
                              {selectedFromPot.saved}
                            </Text>
                          </View>
                        </>
                      ) : (
                        <View
                          style={{ flexDirection: "row", alignItems: "center" }}
                        >
                          <Image source={potimg} style={styles.defaultIcon} />
                          <Text style={styles.defaultText}>Select the pot</Text>
                          <HugeiconsIcon
                            icon={ArrowDown01Icon}
                            size={moderateScale(18)}
                            color="black"
                            style={{ marginLeft: scale(4) }}
                          />
                        </View>
                      )}
                    </Pressable>

                    {/* Dropdown */}
                    {showPotDropdown && (
                      <View style={styles.dropdownList}>
                        <FlatList
                          data={potsList.filter((p) => p.id !== pot.id)}
                          keyExtractor={(item) => item.id.toString()}
                          nestedScrollEnabled={true}
                          showsVerticalScrollIndicator={false}
                          style={{ maxHeight: verticalScale(250) }}
                          renderItem={({ item }) => (
                            <Pressable
                              style={styles.dropdownItem}
                              onPress={() => {
                                setSelectedFromPot(item);
                                setShowPotDropdown(false);
                                Keyboard.dismiss();
                              }}
                            >
                              <Image
                                source={item.img}
                                style={styles.walletIcon}
                              />
                              <View>
                                <Text style={styles.walletName}>{item.name}</Text>
                                <Text style={styles.walletBalance}>
                                  <Text style={styles.AEDstyle}>AED</Text>{" "}
                                  {item.saved}
                                </Text>
                              </View>
                            </Pressable>
                          )}
                        />
                      </View>
                    )}
                  </Pressable>

                  {/* To Pot */}
                  <Pressable style={styles.fromToBox}>
                    <Text style={styles.smallLabel}>To</Text>
                    <View style={styles.walletBox}>
                      <Image source={pot.img} style={styles.walletIcon} />
                      <View>
                        <Text style={styles.walletName}>{pot.name}</Text>
                        <Text style={styles.walletBalance}>
                          <Text style={styles.AEDstyle}>AED</Text>{" "}
                          {pot?.saved ? Number(pot.saved).toLocaleString() : "0"}
                        </Text>
                      </View>
                    </View>
                  </Pressable>
                </View>

                {/* Amount + Remark */}
                <Text style={styles.label}>Amount</Text>
                <TextInput
                  placeholder="Enter your amount"
                  style={styles.amountInput}
                  keyboardType="numeric"
                  value={amount}
                  onChangeText={setAmount}
                  editable={!isDepositing}
                  placeholderTextColor="rgba(193, 153, 69, 0.3)"
                />

                <Text style={styles.label}>Remark</Text>
                <TextInput
                  placeholder="Enter your remark"
                  style={styles.amountInput}
                  value={remark}
                  onChangeText={setRemark}
                  editable={!isDepositing}
                  placeholderTextColor="rgba(193, 153, 69, 0.3)"
                />

                {/* Transfer Button */}
                <TouchableOpacity
                  style={[
                    styles.transferBtn,
                    { opacity: isDepositing ? 0.6 : 1 },
                  ]}
                  onPress={handleDeposit}
                  disabled={isDepositing}
                >
                  <Text style={styles.transferBtnText}>
                    {isDepositing ? "Depositing..." : "Deposit"}
                  </Text>
                </TouchableOpacity>
              </ScrollView>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

export default DepositInternalpot;

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(10),
  },
  modalContent: {
    width: "100%",
    maxHeight: "90%",
    backgroundColor: "#fff",
    borderRadius: moderateScale(12),
    padding: moderateScale(15),
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(15),
  },
  modalTitle: {
    fontSize: RFValue(18),
    fontWeight: "800",
    color: "black",
  },
  closeBtn: {
    fontSize: RFValue(22),
    fontWeight: "700",
    color: "red",
  },
  fromToContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: verticalScale(20),
  },
  fromToBox: {
    flex: 1,
    marginHorizontal: scale(5),
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: moderateScale(10),
    padding: moderateScale(2),
    height: scale(70),
    width: verticalScale(100),
    zIndex: 1000,
  },
  smallLabel: {
    fontSize: RFValue(12),
    fontWeight: "700",
    color: "#444",
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletIcon: {
    width: scale(35),
    height: scale(35),
    resizeMode: "contain",
    marginRight: scale(8),
  },
  defaultIcon: {
    width: scale(35),
    height: scale(35),
    resizeMode: "contain",
  },
  defaultText: {
    color: "black",
    fontWeight: "700",
    fontSize: RFValue(12),
    // marginLeft: scale(4),
  },
  walletName: {
    fontSize: RFValue(14),
    fontWeight: "700",
    color: "#000",
  },
  walletBalance: {
    fontSize: RFValue(11),
    color: "#C19945",
    marginTop: verticalScale(2),
  },
  AEDstyle: {
    fontSize: RFValue(9),
    color: "#666",
  },
  dropdownList: {
    position: "absolute",
    top: verticalScale(60),
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderBottomLeftRadius: moderateScale(10),
    borderBottomRightRadius: moderateScale(10),
    maxHeight: verticalScale(250),
    zIndex: 1000,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: moderateScale(12),
    borderBottomWidth: 1,
    borderColor: "#eee",
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: moderateScale(10),
    padding: moderateScale(12),
    marginBottom: verticalScale(20),
    fontSize: RFValue(14),
    paddingHorizontal: scale(20),
    color: "#C19945",
    fontFamily: 'Poppins-Regular'
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(10),
    alignItems: "center",
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: RFValue(15),
  },
  label: {
    fontWeight: "500",
    color: "#000",
    fontSize: RFValue(13),
  },
});
  