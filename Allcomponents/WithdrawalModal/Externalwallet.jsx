import React, { useContext, useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Image,
  ScrollView
} from "react-native";
import { AppContext } from "../ContextApi";

const Externalwallet = ({ visible, onClose, pot }) => {

  const { Success,Failed, } = useContext(AppContext);  
  const [externalAccount, setExternalAccount] = useState("");
  const [amount, setAmount] = useState("");
  const [remark, setRemark] = useState("");
  const [showSuccess, setShowSuccess] = useState(false);
  const [showFailed, setShowFailed] = useState(false);

const handleTransfer = () => {
  // your API / transfer logic here
  setShowSuccess(true);
  onClose()
};

  
  
  return (
<ScrollView>
    <Modal
      transparent
      visible={visible}
      animationType="fade"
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

          {/* From Section */}
          <View style={styles.fromToBox}>
            <Text style={styles.smallLabel}>From</Text>
            <View style={styles.walletBox}>
              <Image source={pot.img} style={styles.walletIcon} />
              <View>
                <Text style={styles.walletName}>{pot.name}</Text>
                <Text style={styles.walletBalance}>
                  <Text style={styles.AEDstyle}>{pot.saved.slice(0, 3)}</Text>{" "}
                  {pot.saved.slice(4)}
                </Text>
              </View>
            </View>
          </View>

          {/* To → External Wallet ID */}
          <View style={{ marginTop: 15 }}>
            <Text style={{ fontWeight: "800", marginBottom: 8,color:"black" }}>To</Text>
            <TextInput
              placeholder="Enter external Wallet ID"
              style={styles.input}
              value={externalAccount}
              onChangeText={setExternalAccount}
              placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
            />
          </View>

          {/* Amount Input */}
          <Text style={{ fontWeight: "800", marginBottom: 8, marginTop: 15,color:"black" }}>
            Amount   
          </Text>
          <TextInput
            placeholder="Enter amount you want to transfer"
            style={styles.input}
            keyboardType="numeric"
            value={amount}
            onChangeText={setAmount}
            disableFullscreenUI={true}
            placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
          />

          {/* Remark Input */}
          <Text style={{ fontWeight: "800", marginBottom: 8, marginTop: 15,color:"black" }}>
            Remark
          </Text>
          <TextInput
            disableFullscreenUI={true}
            placeholder="Enter your remark"
            style={styles.input}
            value={remark}
            onChangeText={setRemark}
            placeholderTextColor={"rgba(193, 153, 69, 0.5)"}
          />

          {/* Transfer Button */}
          <TouchableOpacity style={styles.transferBtn} onPress={handleTransfer}>
            <Text style={styles.transferBtnText}>Transfer</Text>
          </TouchableOpacity>

     {/* Failed Transfer Button */}
      <TouchableOpacity style={[styles.transferBtn,{marginTop:10}]} onPress={()=>{ 
          setShowFailed(true);
          onClose()
        }}>
        <Text style={styles.transferBtnText}>Failed Transfer</Text>
      </TouchableOpacity>
        
        </View>
      </View>
    </Modal>

  {/*external wallet Success Modal */}
  
    <Success
      visible={showSuccess}
      onClose={() => setShowSuccess(false)}
      data={{
        name: "Wallet",
        walletId:externalAccount ,
        amount: amount,
        date: new Date().toLocaleString(),
        setExternalAccount:setExternalAccount,
        setAmount:setAmount,
        setRemark:setRemark,
      }}
    />

   {/*external wallet Failed Modal */}
  
    <Failed
      visible={showFailed}
      onClose={() => setShowFailed(false)}
      data={{
        name: "Wallet",
        walletId:externalAccount ,
        amount: amount,
        date: new Date().toLocaleString(),
        setExternalAccount:setExternalAccount,
        setAmount:setAmount,
        setRemark:setRemark,
      }}
    />

    </ScrollView>
  );
};


export default Externalwallet;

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
    marginBottom: 10,
  },
  smallLabel: {
    fontWeight: "700",
    marginBottom: 6,
    fontSize: 13,
  },
  walletBox: {
    flexDirection: "row",
    alignItems: "center",
    padding: 10,
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    borderRadius: 10,
  },
  walletIcon: {
    width: 40,
    height: 40,
    marginRight: 10,
    resizeMode: "contain",
  },
  walletName: {
    fontWeight: "700",
    fontSize: 15,
  },
  walletBalance: {
    fontSize: 14,
    color: "#444",
  },
  AEDstyle: {
    fontWeight: "800",
    color: "#C19945",
  },
  input: {
    borderWidth: 1,
    borderColor: "rgba(193, 153, 69, 0.5)",
    borderRadius: 10,
    padding: 12,
    fontSize: 14,
    marginBottom: 15,
    backgroundColor:"white",
    color:"black"
  },
  transferBtn: {
    backgroundColor: "#C19945",
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  transferBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
  },
});