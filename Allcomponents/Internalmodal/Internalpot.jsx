import React, { useState } from "react";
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
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";
import potimg from "../../assets/addpotimages/potimg.png";

const Internalpot = ({ visible, onClose, pot, potsList }) => {

  const [selectedToPot, setSelectedToPot] = useState(null);
  const [showPotDropdown, setShowPotDropdown] = useState(false)
        
  return (
   <Modal
        transparent
        visible={visible}
        animationType="fade"
        onRequestClose={() => onClose()}
      >
        <Pressable style={styles.modalOverlay}  onPress={()=>{setShowPotDropdown(false)}}>
          <Pressable style={styles.modalContent} onPress={()=>{setShowPotDropdown(false)}}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Withdrawal</Text>
              <TouchableOpacity onPress={() => onClose()}>
                <Text style={styles.closeBtn}>✕</Text>
              </TouchableOpacity>
            </View>

            {/* From → To Section */}
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20}}>

              <Pressable style={styles.fromToBox} onPress={()=>{setShowPotDropdown(false)}}>
                <Text style={styles.smallLabel}>From</Text>
                <View style={styles.walletBox}>
                  <Image source={pot.img} style={styles.walletIcon} />
                  <View>
                    <Text style={styles.walletName}>{pot.name}</Text>
                    <Text style={styles.walletBalance}><Text style={styles.AEDstyle}>{pot.saved.slice(0,3)}</Text> {pot.saved.slice(4,)}</Text>
                  </View>
                </View>
              </Pressable>

              {/* 🔹 To Section with Dropdown */}
              <Pressable style={styles.fromToBox} onPress={()=>{setShowPotDropdown(!showPotDropdown)}}>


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
                    <View className="flex-row items-center" >
                      <Image source={potimg} style={{width: 35,height: 35,resizeMode: "contain",}} />
                      <Text style={{color:"black",fontWeight:700}}>Select the pot</Text>
                      <HugeiconsIcon
                      icon={ArrowDown01Icon}
                      size={18}
                      color="black"
                      style={{ marginLeft: 4 }}
                      />
                    </View>
                  )}
                </Pressable>

 {/* 🔹 Inline Dropdown placed INSIDE To box */}
                {showPotDropdown && (
                  <View style={styles.dropdownList}>
                        <FlatList 
                         data={potsList}
                         keyExtractor={(item)=>item.id.toString()}
                         nestedScrollEnabled={true}   // ✅ allows scrolling inside modal
                         showsVerticalScrollIndicator={false}   // ✅ hides scrollbar
                         style={{ maxHeight: 380}}             // ✅ restrict height 
                         renderItem={({item})=>(<Pressable
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            padding: 12,
                            borderBottomWidth:1,
                            borderColor:"#eee",
                            borderRadius:10
                          }}
                          onPress={(event) => {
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
            <Pressable style={{zIndex:-999}}>
            <Text style={{ fontWeight: 800, marginBottom: 8 }}>Amount</Text>  
            <TextInput disableFullscreenUI={true} placeholder="Enter your amount you want transfer" onPress={()=>{setShowPotDropdown(false)}} style={styles.amountInput} keyboardType="numeric"/>

            <Text style={{ fontWeight: 800, marginBottom: 8 }}>Remark</Text>
            <TextInput disableFullscreenUI={true} placeholder="Enter your remark"  onPress={()=>{setShowPotDropdown(false)}} style={styles.amountInput} />

            {/* Transfer Button */}
            <TouchableOpacity style={styles.transferBtn} onPress={()=>{setShowPotDropdown(false)}}>
              <Text style={styles.transferBtnText}>Transfer</Text>
            </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Pressable>
      </Modal>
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
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 14,
    paddingHorizontal: 20,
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
  },
});

