import React, { useContext, useState } from "react";
import { View, Text, Modal, TouchableOpacity, Image, TextInput, StyleSheet,ScrollView,Pressable } from "react-native";
import wallet from "../../assets/addpotimages/Wallet.png";  // adjust path as needed
import { AppContext } from "../ContextApi";


const Internalwallet = ({ visible, onClose, pot }) => {

  const {Success,Failed,} = useContext(AppContext); 
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFailed, setShowFailed] = useState(false);

return (
<ScrollView>    
<Modal
  transparent
  visible={visible}
  animationType="fade"                                              // ye isliye hota he jab popup aay to kese aay 
  onRequestClose={() => onClose()}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      
      {/* Header */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Withdrawal</Text>
        <TouchableOpacity onPress={() => onClose()}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* From → To Section */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
        <TouchableOpacity style={styles.fromToBox}>
          <Text style={styles.smallLabel}>From</Text>
          <View style={styles.walletBox}>
            <Image source={pot.img} style={styles.walletIcon} />
            <View>
              <Text style={styles.walletName}>{pot.name}</Text>
              <Text style={styles.walletBalance}><Text style={styles.AEDstyle}>{pot.saved.slice(0,3)}</Text> {pot.saved.slice(4,)}</Text>
            </View>
          </View>
        </TouchableOpacity>

        <TouchableOpacity style={styles.fromToBox}>
          <Text style={styles.smallLabel}>To</Text>
          <View style={styles.walletBox}>
            <Image source={wallet} style={styles.walletIcon} />
            <View>
              <Text style={styles.walletName}>My Wallet</Text>
              <Text style={styles.walletBalance}><Text style={styles.AEDstyle}>AED</Text> 12,000.90</Text>
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Amount Input */}
      <Text style={{fontWeight:800,marginBottom:8,color:"black"}}>Amount</Text>
      <TextInput
        disableFullscreenUI={true}
        placeholder="Enter your amount you want transfer"
        style={styles.amountInput}
        keyboardType="numeric"
        value={amount}
        onChangeText={setAmount}
        placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
      />

      <Text style={{fontWeight:800,marginBottom:8,color:"black"}}>Remark</Text>
      <TextInput
        disableFullscreenUI={true}
        placeholder="Enter your remark"
        style={styles.amountInput}
        value={remark}
        onChangeText={setRemark}
        placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
      />

      {/* Transfer Button */}
      <TouchableOpacity style={styles.transferBtn} onPress={()=>{ 
        setShowSuccess(true)
        onClose()
        }}>
        <Text style={styles.transferBtnText}>Transfer</Text>
      </TouchableOpacity>

      {/* Failed Transfer Button */}
      <TouchableOpacity style={[styles.transferBtn,{marginTop:10}]} onPress={()=>{ 
        setShowFailed(true)
        onClose()        
        }}>
        <Text style={styles.transferBtnText}>Failed Transfer</Text>
      </TouchableOpacity>

    </View>
   </View>
 </Modal>

   {/*Internal wallet Success Modal */}
  
    <Success
      visible={showSuccess}
      onClose={() => setShowSuccess(false)}
      data={{
        name: "My Wallet",
        img:wallet,
        amount: amount,
        date: new Date().toLocaleString(),
        setAmount:setAmount,
        setRemark:setRemark,
      }}
      pot={pot}
    />
   {/*Internal wallet Failed Modal */}
  
    <Failed
      visible={showFailed}
      onClose={() => setShowFailed(false)}
      data={{
        name: "My Wallet",
        img:wallet,
        amount: amount,
        date: new Date().toLocaleString(),
        setAmount:setAmount,
        setRemark:setRemark,
      }}
      pot={pot}
    />

 </ScrollView>
  )
}

export default Internalwallet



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
    padding: 20,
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
  inputLabel: {
    fontWeight: "800",
    marginBottom: 8,
  },
  amountInput: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    marginBottom: 20,
    fontSize: 14,
    paddingHorizontal: 20,
    color:"black"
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
});







