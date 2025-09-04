import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
  ScrollView,
  Pressable,
} from "react-native";

// Images
import Failed from "../../assets/addpotimages/Failed-removebg-preview.png";
import { HugeiconsIcon } from '@hugeicons/react-native';
import {NoteIcon,Share08Icon} from "@hugeicons/core-free-icons";

const { width, height } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const ExternalWalletFailed = ({ visible, onClose, data, }) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={()=>{
            onClose()
      }}>
        <Pressable style={styles.container}>
          {/* Success Icon */}
          <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Failed}/>
          </View>

          {/* Title */}
          <Text style={styles.title}>Transfer Failed</Text>

          {/* Date/Time */}
          <Text style={styles.dateText}>{data?.date}</Text>

          {/* User Box */}
           <View style={styles.userinfo}>
          <View style={styles.userBox}>
            <View style={{ flexDirection: "row", alignItems: "center"}}>
              <View style={styles.userboximgcontain}>  
              <Image
                source={require("../../assets/addpotimages/merchantlogo.png")} // Replace with your avatar
                style={styles.avatar}
              />
              </View>
              <View>
                <Text style={styles.userName}>{data?.name}</Text>
                <Text style={styles.userId}>{data?.walletId}</Text>
              </View>
            </View>
            <View>
              <Text style={styles.amountLabel}>Amount</Text>
              <Text style={styles.amountValue}>
                <Text style={styles.currency}>AED </Text>
                {data?.amount}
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
            <Text style={{fontSize:30}}>|</Text>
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
          <TouchableOpacity style={styles.doneBtn} onPress={()=>{
            onClose()
          }}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

export default ExternalWalletFailed;

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: scale(20),
  },
  container: {
    width: "100%",
    maxWidth: scale(400),
    backgroundColor: "#fff",
    borderRadius: moderateScale(16),
    padding: scale(20),
    alignItems: "center",
  },
  iconWrapper: {
     marginTop: verticalScale(10),
    marginBottom: verticalScale(10),
  },
  title: {
    fontSize: moderateScale(24),
    fontWeight: "800",
    color: "#222",
    marginBottom: verticalScale(6),
  },
  dateText: {
    fontSize: moderateScale(14),
    color: "#666",
    marginBottom: verticalScale(20),
  },
  userBox: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "100%",
    paddingVertical: verticalScale(10),
    borderBottomWidth: 0.5,
    borderColor: "rgba(193,153,69,0.5)",
  },
  userinfo:{
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(16),
    padding: scale(12),
    width: "100%",
    alignItems: "center",
  },
  avatar: {
    width: scale(35),
    height: scale(35),
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(16),
    color:"black"
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  amountLabel: {
    fontSize: moderateScale(12),
    color: "#777",
    textAlign: "right",
  },
  amountValue: {
    fontSize: moderateScale(16),
    fontWeight: "700",
    color: "#C19945",
    textAlign: "right",
  },
  currency: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#C19945",
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    width: "100%",
    paddingTop: verticalScale(10),
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(4),
  },
  actionText: {
    fontSize: moderateScale(13),
    fontWeight: "600",
    color: "#333",
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "100%",
    paddingVertical: verticalScale(12),
    borderRadius: moderateScale(8),
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: moderateScale(16),
    fontWeight: "700",
  },
  Image: {
    width: scale(80),
    height: scale(80),
    resizeMode: 'contain',
  },
  iconcontainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: scale(35),
    height: scale(35),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.1)"
  },
  userboximgcontain: {
    alignItems: 'center',
    justifyContent: 'center',
    width: scale(55),
    height: scale(55),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.1)",
    marginRight: scale(6)
  }
});
