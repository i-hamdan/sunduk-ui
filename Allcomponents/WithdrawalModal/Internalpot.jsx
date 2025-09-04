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
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';
import potimg from "../../assets/addpotimages/potimg.png";
import { AppContext } from "../ContextApi";
import { SafeAreaView } from "react-native-safe-area-context";

const Internalpot = ({ visible, onClose, pot, potsList }) => {
   const {showSuccess,showFailed,} = useContext(AppContext); 
  const [selectedToPot, setSelectedToPot] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false);
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [isTransferring, setIsTransferring] = useState(false);



  // Filter out the current pot from the list so user can't transfer to itself
  const availablePots = potsList.filter(p => p.id !== pot.id);

  const handleTransfer = async () => {
    // Validation
    if (!selectedToPot) {
      Alert.alert("Error", "Please select a pot to transfer to");
      return;
    }

    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    const transferAmount = parseFloat(amount);
    const availableBalance = parseFloat(pot.saved) || 0;

    if (transferAmount > availableBalance) {
            showFailed({
             amount: transferAmount,
             walletId: pot.id,
             name: pot.name,
             img: pot.img,
             date: formatDate(new Date()),   // 👈 use formatted date
             message: data.message || "Transfer failed"
           },selectedToPot);
            resetModal();
      return;
    }

    setIsTransferring(true);

    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User not found. Please login again.");
        setIsTransferring(false);
        return;
      }

      const backendUrl = process.env.EXPO_PUBLIC_BACKEND_URL || "https://e6906c4429be.ngrok-free.app";

      // ✅ Updated API call with correct parameter names
      const response = await fetch(`${backendUrl}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "ngrok-skip-browser-warning": "true"
        },
        credentials: "include",
        body: JSON.stringify({
          requestType: "TRANSFER_MONEY",
          uuid: uuid,
          sourceWalletId: pot.id,        
          targetWalletId: selectedToPot.id,  
          amount: transferAmount,
          remark: remark || `Transfer from ${pot.name} to ${selectedToPot.name}`,
        }),
      });

      const data = await response.json();
console.log(data ,"ye tranfer money ka data he");

      if (response.ok && (data.success || data.status === "SUCCESS")) {
               showSuccess({
                 amount: transferAmount,
                 walletId: pot.id,
                 name: pot.name,
                 img: pot.img,
                 date: formatDate(new Date()),   // 👈 use formatted date
               },selectedToPot);
               handleClose();   
      } else {
           showFailed({
             amount: transferAmount,
             walletId: pot.id,
             name: pot.name,
             img: pot.img,
             date: formatDate(new Date()),   // 👈 use formatted date
             message: data.message || "Transfer failed"
           },selectedToPot);
            resetModal();
      }
    } catch (error) {
      console.error("Transfer error:", error);
      Alert.alert("Error", "Network error. Please check your connection and try again.");
    } finally {
      setIsTransferring(false);
    }
  };

const formatDate = (date) => {
  const options = { day: 'numeric', month: 'long', year: 'numeric' };
  const formattedDate = date.toLocaleDateString('en-GB', options); 
  const formattedTime = date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${formattedDate} at ${formattedTime}`;
};


  const resetModal = () => {
    setAmount("");
    setRemark("");
    setSelectedToPot(null);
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
        onRequestClose={handleClose}
      >
        <Pressable style={styles.modalOverlay} onPress={() => setShowPotDropdown(false)}>
          <Pressable style={styles.modalContent} onPress={() => setShowPotDropdown(false)}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Transfer Between Pots</Text>
              <TouchableOpacity onPress={handleClose}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20}}>

              <Pressable style={styles.fromToBox} onPress={() => setShowPotDropdown(false)}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={pot.img} style={styles.walletIcon} />
                  <View>
                    <Text style={styles.walletName}>{pot.name}</Text>
                    <Text style={styles.walletBalance}>
                      <Text style={styles.AEDstyle}>AED</Text> {pot?.saved ? Number(pot.saved).toLocaleString() : "0"}
                    </Text>
                  </View>
                </View>
              </Pressable>

              {/* 🔹 To Section with Dropdown */}
              <Pressable style={styles.fromToBox} onPress={() => setShowPotDropdown(!showPotDropdown)}>
                <Text style={styles.smallLabel}>To</Text>
                {/* Clickable Box */}
                <Pressable style={styles.walletBox} onPress={() => setShowPotDropdown(!showPotDropdown)}>
                  
                  {selectedToPot ? (
                    <>
                      <Image source={selectedToPot.img} style={styles.walletIcon} />
                      <View>
                        <Text style={styles.walletName}>{selectedToPot.name}</Text>
                        <Text style={styles.walletBalance}>
                          <Text style={styles.AEDstyle}>AED</Text> {selectedToPot.balance}
                        </Text>
                      </View>
                    </>
                  ) : (
                    <View style={styles.selectBox}>
                      <Image source={potimg} style={{width: 35, height: 35, resizeMode: "contain"}} />
                      <Text style={styles.selectText}>Select the pot</Text>
                      <HugeiconsIcon
                        icon={ArrowDown01Icon}
                        size={18}
                        color="black"
                        style={{ marginLeft: 4 }}
                      />
                    </View>
                  )}
                </Pressable>

                {/*  Inline Dropdown placed INSIDE To box */}
                {showPotDropdown && (
                  <View style={styles.dropdownList}>
                    <FlatList 
                      data={availablePots}
                      keyExtractor={(item) => item.id.toString()}
                      nestedScrollEnabled={true}
                      showsVerticalScrollIndicator={false}
                      style={{ maxHeight: 380}}
                      renderItem={({item}) => (
                        <Pressable
                          style={styles.dropdownItem}
                          onPress={() => {
                            setSelectedToPot(item);
                            setShowPotDropdown(false);
                            Keyboard.dismiss();  
                          }}
                        >
                          <Image source={item.img} style={styles.walletIcon} />
                          <View>
                            <Text style={styles.walletName}>{item.name}</Text>
                            <Text style={styles.walletBalance}>
                              <Text style={styles.AEDstyle}>AED</Text> {item.balance}
                            </Text>
                          </View>
                        </Pressable>
                      )}
                    />
                  </View>
                )}

              </Pressable>
            </View>

            {/* Amount Input */}
            <Pressable style={{zIndex: -999}}>
              <Text style={styles.label}>Amount</Text>  
              <TextInput 
                disableFullscreenUI={true} 
                placeholder="Enter amount to transfer" 
                onPress={() => setShowPotDropdown(false)} 
                style={styles.amountInput} 
                keyboardType="numeric"
                value={amount}
                onChangeText={setAmount}
                editable={!isTransferring}
                placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
              />

              <Text style={styles.label}>Remark (Optional)</Text>
              <TextInput 
                disableFullscreenUI={true} 
                placeholder="Enter transfer remark"  
                onPress={() => setShowPotDropdown(false)} 
                style={styles.amountInput}
                value={remark}
                onChangeText={setRemark}
                editable={!isTransferring}
                 placeholderTextColor={"rgba(193, 153, 69, 0.3)"}
              />

              {/* Transfer Button */}
              <TouchableOpacity 
                style={[styles.transferBtn, { opacity: isTransferring ? 0.6 : 1 }]} 
                onPress={handleTransfer}
                disabled={isTransferring}
              >
                <Text style={styles.transferBtnText}>
                  {isTransferring ? "Transferring..." : "Transfer"}
                </Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>



    </SafeAreaView>  
  )
}

export default Internalpot

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "black",
  },
  closeBtn: {
    fontSize: 24,
    fontWeight: "700",
    color: "red",
  },
  fromToBox: {
    flex: 1,
    marginHorizontal: 5,
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderRadius: 10,
    padding: 10,
  },
  smallLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: "#444",
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  walletIcon: {
    width: 35,
    height: 35,
    resizeMode: "contain",
    marginRight: 8,
  },
  walletName: {
    fontSize: 14,
    fontWeight: "700",
    color: "#000",
  },
  walletBalance: {
    fontSize: 12,
    color: "#C19945",
    marginTop: 2,
  },
  AEDstyle: {
    fontSize: 9,
    color: "#666",
  },
  selectBox: {
    flexDirection: "row",
    alignItems: "center",
  },
  selectText: {
    color: "black",
    fontWeight: "700",
    marginLeft: 8,
  },
  dropdownList: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderBottomLeftRadius: 10,
    borderBottomRightRadius: 10,
    maxHeight: 360,
    zIndex: 1000,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderBottomWidth: 1,
    borderColor: "#eee",
    borderRadius: 10,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 14,
    paddingHorizontal: 20,
    color:"rgba(193, 153, 69, 0.5)"
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
  label: {
    fontWeight: "800",
    marginBottom: 8,
    color: "#000",
  },
});