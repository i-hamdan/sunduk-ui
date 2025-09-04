// import React from "react";
// import {
//   View,
//   Text,
//   Modal,
//   TouchableOpacity,
//   StyleSheet,
//   Image,
//   Dimensions,
//   ScrollView,
//   Pressable,
// } from "react-native";

// // Images
// import Successfull from "../../assets/addpotimages/successfull.png";
// import { HugeiconsIcon } from '@hugeicons/react-native';
// import {NoteIcon,Share08Icon} from "@hugeicons/core-free-icons";

// const { width, height } = Dimensions.get("window");

// const ExternalWalletSuccess = ({ visible, onClose, data, }) => {
//   return (
//     <Modal
//       transparent
//       visible={visible}
//       animationType="fade"
//       onRequestClose={onClose}
//     >
//       <View style={styles.overlay}>
//         <View style={styles.container}>
//           {/* ✅ Success Icon */}
//           <Image style={styles.Image} source={Successfull} />

//           {/* ✅ Title */}
//           <Text style={styles.title}>Transfer Successful</Text>

//           {/* ✅ Date/Time */}
//           <Text style={styles.dateText}>
//             {data?.date
//               ? new Date(data.date).toLocaleString()
//               : new Date().toLocaleString()}
//           </Text>

//           {/* ✅ User Info Box */}
//           <View style={styles.userinfo}>
//             <View style={styles.userBox}>
//               <View style={{ flexDirection: "row", alignItems: "center" }}>
//                 <View style={styles.userboximgcontain}>
//                   <Image
//                     source={require("../../assets/addpotimages/merchantlogo.png")}
//                     style={styles.avatar}
//                   />
//                 </View>
//                 <View>
//                   <Text style={styles.userName}>{data?.name}</Text>
//                   <Text style={styles.userId}>
//                     {data?.walletId ? `@${data.walletId.slice(0, 8)}...` : ""}
//                   </Text>
//                 </View>
//               </View>

//               <View>
//                 <Text style={styles.amountLabel}>Amount</Text>
//                 <Text style={styles.amountValue}>
//                   <Text style={styles.currency}>AED </Text>
//                   {data?.amount ? parseFloat(data.amount).toLocaleString() : ""}
//                 </Text>
//               </View>
//             </View>

//             {/* ✅ Action Buttons */}
//             <View style={styles.actionRow}>
//               <TouchableOpacity style={styles.actionBtn}>
//                 <View style={styles.iconcontainer}>
//                   <HugeiconsIcon
//                     icon={NoteIcon}
//                     size={18}
//                     color="#C19945"
//                     strokeWidth={1.5}
//                   />
//                 </View>
//                 <Text style={styles.actionText}>View Details</Text>
//               </TouchableOpacity>

//               <Text style={{ fontSize: 20, color: "#ccc" }}>|</Text>

//               <TouchableOpacity style={styles.actionBtn}>
//                 <View style={styles.iconcontainer}>
//                   <HugeiconsIcon
//                     icon={Share08Icon}
//                     size={18}
//                     color="#C19945"
//                     strokeWidth={1.5}
//                   />
//                 </View>
//                 <Text style={styles.actionText}>Share Receipt</Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* ✅ Done Button */}
//           <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
//             <Text style={styles.doneBtnText}>Done</Text>
//           </TouchableOpacity>
//         </View>
//       </View>
//     </Modal>
//   );
// };

// export default ExternalWalletSuccess;

// const styles = StyleSheet.create({
//   overlay: {
//     flex: 1,
//     backgroundColor: "rgba(0,0,0,0.5)",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   container: {
//     width: "90%",
//     backgroundColor: "#fff",
//     borderRadius: 16,
//     padding: 20,
//     alignItems: "center",
//   },
//   title: {
//     fontSize: 24,
//     fontWeight: "800",
//     color: "#222",
//     marginTop: 10,
//     marginBottom: 4,
//   },
//   dateText: {
//     fontSize: 14,
//     color: "#666",
//     marginBottom: 16,
//   },
//   userinfo: {
//     borderWidth: 1,
//     borderColor: "rgba(193,153,69,0.5)",
//     marginBottom: 20,
//     borderRadius: 16,
//     padding: 12,
//     width: "100%",
//     alignItems: "center",
//   },
//   userBox: {
//     flexDirection: "row",
//     justifyContent: "space-between",
//     alignItems: "center",
//     width: "100%",
//     paddingVertical: 10,
//     borderBottomWidth: 0.5,
//     borderColor: "rgba(193,153,69,0.5)",
//   },
//   avatar: {
//     width: 35,
//     height: 35,
//   },
//   userName: {
//     fontWeight: "700",
//     fontSize: 16,
//     color: "black",
//   },
//   userId: {
//     fontSize: 12,
//     color: "#777",
//   },
//   amountLabel: {
//     fontSize: 12,
//     color: "#777",
//     textAlign: "right",
//   },
//   amountValue: {
//     fontSize: 16,
//     fontWeight: "700",
//     color: "#C19945",
//     textAlign: "right",
//   },
//   currency: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#C19945",
//   },
//   actionRow: {
//     flexDirection: "row",
//     justifyContent: "space-around",
//     alignItems: "center",
//     width: "100%",
//     paddingTop: 10,
//   },
//   actionBtn: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 4,
//   },
//   actionText: {
//     fontSize: 13,
//     fontWeight: "600",
//     color: "#333",
//   },
//   doneBtn: {
//     backgroundColor: "#C19945",
//     width: "100%",
//     paddingVertical: 12,
//     borderRadius: 8,
//     alignItems: "center",
//   },
//   doneBtnText: {
//     color: "#fff",
//     fontSize: 16,
//     fontWeight: "700",
//   },
//   Image: {
//     width: 80,
//     height: 80,
//     resizeMode: "contain",
//     marginBottom: 10,
//   },
//   iconcontainer: {
//     alignItems: "center",
//     justifyContent: "center",
//     width: 35,
//     height: 35,
//     borderRadius: 50,
//     backgroundColor: "rgba(193, 153, 69, 0.1)",
//   },
//   userboximgcontain: {
//     alignItems: "center",
//     justifyContent: "center",
//     width: 55,
//     height: 55,
//     borderRadius: 50,
//     backgroundColor: "rgba(193, 153, 69, 0.1)",
//     marginRight: 6,
//   },
// });














import React from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  StyleSheet,
  Image,
  Dimensions,
} from "react-native";
import Successfull from "../../assets/addpotimages/successfull.png";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { NoteIcon, Share08Icon, ArrowUp02Icon, ArrowDown02Icon } from "@hugeicons/core-free-icons";

const { width, height } = Dimensions.get("window");

// Responsive scaling functions
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

const ExternalWalletSuccess = ({ visible, onClose, data }) => {
  console.log('PaymentSuccess modal data received:', data);
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={styles.container}>
          {/* ✅ Success Icon */}
          <Image style={styles.Image} source={Successfull} />

          {/* ✅ Title */}
          <Text style={styles.title}>Transfer Successful</Text>

          {/* ✅ Date/Time */}
          <Text style={styles.dateText}>
            {data?.date || new Date().toISOString()}
          </Text>

          {/* ✅ User Info Box */}
          <View style={styles.userinfo}>
            <View style={styles.userBox}>
              <View style={{ flexDirection: "row", alignItems: "center" }}>
                <View style={styles.userboximgcontain}>
                  <Image
                    source={require("../../assets/addpotimages/merchantlogo.png")}
                    style={styles.avatar}
                  />
                </View>
                <View>
                  <Text style={styles.userName}>{data?.name}</Text>
                  <Text style={styles.userId}>
                    {data?.walletId ? `${data.walletId.slice(0, 8)}...` : ""}
                  </Text>
                </View>
              </View>

              <View style={styles.amountSection}>
                <Text style={styles.amountLabel}>Amount</Text>
                <View style={styles.amountRow}>
                  <Text style={styles.amountValue}>
                    <Text style={styles.currency}>AED </Text>
                    {data?.amount ? parseFloat(data.amount).toLocaleString() : ""}
                  </Text>
                  <HugeiconsIcon
                    icon={data?.isAddMoney ? ArrowDown02Icon : ArrowUp02Icon}
                    size={16}
                    color={data?.isAddMoney ? "green" : "red"}
                    strokeWidth={2}
                  />
                </View>
              </View>
            </View>

            {/* ✅ Action Buttons */}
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

              <Text style={{ fontSize: 20, color: "#ccc" }}>|</Text>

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

          {/* ✅ Done Button */}
          <TouchableOpacity style={styles.doneBtn} onPress={onClose}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

export default ExternalWalletSuccess;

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
  title: {
    fontSize: moderateScale(24),
    fontWeight: "800",
    color: "#222",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(4),
  },
  dateText: {
    fontSize: moderateScale(14),
    color: "#666",
    marginBottom: verticalScale(16),
  },
  userinfo: {
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: verticalScale(20),
    borderRadius: moderateScale(16),
    padding: scale(12),
    width: "100%",
    alignItems: "center",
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
  avatar: {
    width: scale(35),
    height: scale(35),
  },
  userName: {
    fontWeight: "700",
    fontSize: moderateScale(16),
    color: "black",
  },
  userId: {
    fontSize: moderateScale(12),
    color: "#777",
  },
  amountSection: {
    alignItems: "flex-end",
  },
  amountLabel: {
    fontSize: moderateScale(12),
    color: "#777",
    textAlign: "right",
  },
  amountRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: scale(6),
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
    resizeMode: "contain",
    marginBottom: verticalScale(10),
  },
  iconcontainer: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(35),
    height: scale(35),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.1)",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: scale(55),
    height: scale(55),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.1)",
    marginRight: scale(6),
  },
});