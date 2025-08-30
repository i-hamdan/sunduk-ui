import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  Pressable,
} from "react-native";

// Images
import Failed from "../../assets/addpotimages/Failed-removebg-preview.png";

// Hugeicons
import { HugeiconsIcon } from "@hugeicons/react-native";
import { NoteIcon, Share08Icon } from "@hugeicons/core-free-icons";

const { width, height } = Dimensions.get("window");

const DepositInternalWalletFailed = ({ visible, onClose, data, pot }) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable
        style={styles.overlay}
        onPress={() => {
          onClose();
          data.setAmount("");
          data.setRemark("");
        }}
      >
        <Pressable style={styles.container}>
          {/* Failed Icon */}
          <View style={styles.iconWrapper}>
            <Image style={styles.Image} source={Failed} />
          </View>

          {/* Title */}
          <Text style={styles.title}>Transfer Failed</Text>

          {/* Date */}
          <Text style={styles.dateText}>{data?.date}</Text>

          {/* User Info */}
          <View style={styles.userinfo}>
            <View style={styles.userBox}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={styles.userboximgcontain}>
                  <Image source={pot.img} style={styles.avatar} />
                </View>
                <View>
                  <Text style={styles.userName}>{pot.name}</Text>
                  <Text style={styles.userId}>{data?.walletId}</Text>
                </View>
              </View>

              {/* Amount */}
              <View>
                <Text style={styles.amountLabel}>Amount</Text>
                <Text style={styles.amountValue}>
                  <Text style={styles.currency}>AED </Text>
                  {data?.amount
                    ? String(data.amount).slice(0, 3)
                    : "0"}{" "}
                  {data?.amount ? String(data.amount).slice(3) : ""}
                </Text>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.actionBtn}>
                <View style={styles.iconcontainer}>
                  <HugeiconsIcon
                    icon={NoteIcon}
                    size={18}
                    color="#C19945"
                    strokeWidth={1.5}
                  />
                </View>
                <Text style={styles.actionText}>View Details</Text>
              </TouchableOpacity>

              <Text style={{ fontSize: 30 }}>|</Text>

              <TouchableOpacity style={styles.actionBtn}>
                <View style={styles.iconcontainer}>
                  <HugeiconsIcon
                    icon={Share08Icon}
                    size={18}
                    color="#C19945"
                    strokeWidth={1.5}
                  />
                </View>
                <Text style={styles.actionText}>Share Receipt</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Done Button */}
          <TouchableOpacity
            style={styles.doneBtn}
            onPress={() => {
              onClose();
              data.setAmount("");
              data.setRemark("");
            }}
          >
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default DepositInternalWalletFailed;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  container: {
    width: "90%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  iconWrapper: {
    marginTop: 10,
    marginBottom: 10,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#222",
    marginBottom: 6,
  },
  dateText: {
    fontSize: 24,
    color: "#666",
    marginBottom: 20,
  },
  userBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "85%",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "rgba(193,153,69,0.5)",
  },
  
  userinfo:{
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom:20,
    borderRadius:20,
    padding:10, 
    marginHorizontal:10
  },
  avatar: {
    width: 40,
    height: 40,
  },
  userName: {
    fontWeight: "700",
    fontSize: 20,
    color:"black"
  },
  userId: {
    fontSize: 12,
    color: "#777",
  },
  amountLabel: {
    fontSize: 12,
    color: "#777",
    textAlign: "right",
  },
  amountValue: {
    fontSize: 16,
    fontWeight: "700",
    color: "#C19945",
    textAlign: "right",
  },
  currency: {
    fontSize: 13,
    fontWeight: "700",
    color: "black",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems:"center",
    width: "85%",
    height:50,
    borderTopWidth: 0.5,
    borderColor: "rgba(193,153,69,0.5)",
    gap:10,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    flexDirection:"row",
    justifyContent:"center",
    gap:4
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "black",
    fontWeight:600,
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "100%",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
  Image: {
  width: 80,
  height: 80,
  resizeMode: 'contain',
},
iconcontainer:{
alignItems: 'center',
justifyContent: 'center',
width: 35,
height:35,
borderRadius:50,
backgroundColor:"rgba(193, 153, 69, 0.4)"   
},
userboximgcontain:{
alignItems: 'center',
justifyContent: 'center',
width: 55,
height:55,
borderRadius:50,
backgroundColor:"rgba(193, 153, 69, 0.4)"  ,
marginRight:6   
}
});
