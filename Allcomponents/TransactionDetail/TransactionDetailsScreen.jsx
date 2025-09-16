import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  StatusBar,
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  NoteIcon,
  ArrowUp02Icon,
  ArrowDown02Icon,
  MessageQuestionIcon,
  ArrowDown01Icon,
  ArrowUp01Icon,
  ArrowLeft02Icon,
  ArrowRight01Icon,
  Copy02Icon,
} from "@hugeicons/core-free-icons";

import payagain from "../../assets/TransactionDetailimages/payagain.png";
import ReceiptDownload from "../../assets/TransactionDetailimages/ReceiptDownload.png";
import shareReceipt from "../../assets/TransactionDetailimages/shareReceipt.png";
import viewHistory from "../../assets/TransactionDetailimages/viewHistory.png";

// image
import wallet from '../../assets/addpotimages/Wallet.png'

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
  size + (scale(size) - size) * factor;

export default function TransactionDetailsScreen({ route, navigation }) {
  const { data, pot, status } = route.params;
  const [showDetails, setShowDetails] = useState(false);
  const cameFromHome = route.params?.cameFromHome;

  const titleText = status === "success" ? "Transaction Successful" : "Transaction Failed";
  const headerColor = status === "success" ? "#2E7D32" : "#C62828";
  const arrowIcon = status === "success" ? ArrowDown02Icon : ArrowUp02Icon;
  const FailedTitle = status === "success" ? "Note : No money has left your account for this payment.":""

  return (
    <ScrollView>
      <StatusBar barStyle="light-content" backgroundColor={headerColor} />
      {/* HEADER */}
      <View style={[styles.headerBar, { backgroundColor: headerColor }]}>
        <TouchableOpacity
          onPress={() =>{ 
                if (cameFromHome) {
                  // 👈 Go back to the Home tab
                  navigation.navigate('MainTabs', { screen: 'Home' });
                } else {
                  navigation.goBack();
                }
          }}
          style={styles.headerBackBtn}
        >
          <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} color="white" />
        </TouchableOpacity>
        <View style={styles.headerCenter}>
          <Text style={styles.headerTitle}>{titleText}</Text>
          <Text style={styles.headerDate}>{data?.date}</Text>
        </View>
        <View style={{ width: scale(25) }} />
      </View>

      <View style={styles.container}>
        {/* === MAIN CARD CONTAINER === */}
        <View style={styles.mainCard}>

          {/* Failed Title */}
          { FailedTitle &&
            <View style={styles.paidToSection}>
              <Text style={{}}>{FailedTitle}</Text>
          </View>
           }

          {/* === Paid To Section === */}
          <View style={styles.paidToSection}>
            <Text style={styles.paidToLabel}>{status === "success"? "Paid to":"Payment tO"}</Text>
            <View style={styles.paidToRow}>
              <View style={styles.iconCircleLg}>
                <Image
                  source={
                    data?.img
                      ? typeof data.img === "string"
                        ? { uri: data.img }
                        : data.img
                      : require("../../assets/addpotimages/merchantlogo.png")
                  }
                  style={styles.iconImageLg}
                />
              </View>
              <View style={{ flex: 1,marginRight:moderateScale(10)}}>
                <Text style={styles.paidToName}>
                  { data?.name || ""}
                </Text>
                <Text style={styles.paidToId}>{data?.targetTransactionId}</Text>
              </View>
              <View style={{ alignItems: "flex-end" }}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Text style={styles.amount}>AED {data?.amount}</Text>
                  <HugeiconsIcon
                    icon={arrowIcon}
                    size={scale(16)}
                    color={status === "success" ? "green" : "red"}
                    style={{ marginLeft: scale(4) }}
                  />
                </View>
                <View style={{flexDirection:"row",alignItems:"center"}}>
                <Text style={styles.walletText}>My Wallet</Text>
                <Image style={styles.Image} source={wallet}/>
                </View>
              </View>
            </View>
          </View>

          {/* SEPARATOR LINE */}
          <View style={styles.separator} />

          {/* === Payment Details Section === */}
          <TouchableOpacity
            style={[styles.detailsToggle,{ borderBottomWidth:showDetails==false ?moderateScale(0.5):0,borderColor:showDetails==false ?"#C199454D":"",}]}
            onPress={() => setShowDetails(!showDetails)}
          >
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <HugeiconsIcon icon={NoteIcon} size={scale(20)} color="#000" />
              <Text style={styles.detailsToggleText}>Payment Details</Text>
            </View>
            {showDetails ? (
              <HugeiconsIcon icon={ArrowUp01Icon} size={scale(20)} color="#000" />
            ) : (
              <HugeiconsIcon icon={ArrowDown01Icon} size={scale(20)} color="#000" />
            )}
          </TouchableOpacity>

          {showDetails && (
            <View style={styles.detailsBox}>
              <View style={styles.detailRow}>
                <View>
                <Text style={styles.detailLabel}>Transaction Id</Text>
                <Text style={[styles.detailValue,{width:scale(230)}]}>{data?.transactionGroupId}</Text>
                </View>
                    <HugeiconsIcon
                     icon={Copy02Icon}
                     size={24}
                     color="#000000"
                     strokeWidth={1.5}
                   />
              </View>
              <View style={styles.detailRow}>
                <View>
                <Text style={styles.detailLabel}>Sent From</Text>
                <View style={{flexDirection:"row",alignItems:"center",gap:moderateScale(10),marginTop:verticalScale(12),marginBottom:verticalScale(16)}}>
                  <View style={styles.iconcontainer}>
                    <Image source={wallet} style={styles.Image} />
                  </View>
                 <View>
                  <Text style={[styles.detailValue,{fontWeight:"700"}]}>My Wallet</Text>
                   <Text style={[styles.detailLabel,{width:scale(230)}]}>{data?.sourceTransactionId}</Text>
                </View> 
                </View>
                </View>
              </View>
              <View style={styles.detailRow}>
                <View>
                <Text style={styles.detailLabel}>Unique Transaction Receipt</Text>
                <Text style={[styles.detailValue,{width:scale(230)}]}>{data?.uniqueReceipt}</Text>
                </View>
                    <HugeiconsIcon
                     icon={Copy02Icon}
                     size={24}
                     color="#000000"
                     strokeWidth={1.5}
                   />
             </View>
            </View>
          )}
        </View>

        {/* ACTION BUTTONS */}
        <View style={styles.iconActionsRow}>
          {[{img:payagain,text:"Pay\nAgain"},{img:ReceiptDownload,text:"Receipt\nDownload"},
            {img:viewHistory,text:"View\nHistory"},{img:shareReceipt,text:"Share\nReceipt"}]
            .map((item,i)=>(
            <TouchableOpacity key={i} style={styles.iconActionBtn}>
              <View style={styles.iconcontainer}>
                <Image source={item.img} style={styles.Image} />
              </View>
              <Text style={styles.iconActionText}>{item.text}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SUPPORT */}
        <TouchableOpacity style={styles.supportBtn}>
          <HugeiconsIcon icon={MessageQuestionIcon} size={scale(22)} color="#000" />
          <Text style={styles.supportBtnText}>Contact Sunduk Pay Support</Text>
          <HugeiconsIcon icon={ArrowRight01Icon} size={scale(22)} color="#000" />
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: moderateScale(16),
    backgroundColor: "#fff",
    minHeight: height,
  },

  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: moderateScale(12),
    paddingTop:verticalScale(30)
  },
  headerCenter: {
    flex: 1,
    alignItems: "center",
  },
  headerTitle: {
    color: "#fff",
    fontSize: moderateScale(18),
    fontWeight: "700",
  },
  headerDate: {
    color: "#eee",
    fontSize: moderateScale(12),
  },

  mainCard: {
    borderWidth: moderateScale(1),
    borderColor: "#C199454D",
    borderRadius: moderateScale(12),
    backgroundColor: "#fff",
    paddingVertical: verticalScale(12),
    paddingHorizontal: moderateScale(14),
    marginBottom: verticalScale(16),
    marginTop: verticalScale(16),
  },

  paidToSection: {
    marginBottom: verticalScale(6),
  },
  paidToLabel: {
    fontSize: moderateScale(13),
    color: "#777",
    marginBottom: verticalScale(8),
  },
  paidToRow: {
    flexDirection: "row",
    alignItems: "center",
  },

  iconCircleLg: {
    width: scale(42),
    height: scale(42),
    borderRadius: scale(21),
    backgroundColor: "#EAD9B8",
    alignItems: "center",
    justifyContent: "center",
    marginRight: moderateScale(10),
  },
  iconImageLg: {
    width: scale(28),
    height: scale(28),
    resizeMode: "contain",
  },

  paidToName: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#000",
  },
  paidToId: {
    fontSize: moderateScale(12),
    color: "#999",
    marginTop: verticalScale(2),
  },

  amount: {
    fontSize: moderateScale(15),
    fontWeight: "700",
    color: "#000",
  },
  walletText: {
    fontSize: moderateScale(11),
    color: "#777",
  },

  separator: {
    height: verticalScale(1),
    backgroundColor: "#C199454D",
    marginVertical: verticalScale(10),
  },

  detailsToggle: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical:verticalScale(12),
  },
  detailsToggleText: {
    fontSize: moderateScale(16),
    fontWeight: "600",
    color: "#333",
    marginLeft: moderateScale(6),
  },
  detailsBox: {
    marginTop: verticalScale(8),
  },

  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: verticalScale(4),
  },
  detailLabel: {
    fontSize: moderateScale(13),
    color: "#777",
  },
  detailValue: {
    fontSize: moderateScale(14),
    fontWeight: "600",
    color: "#000",
  },

  iconActionsRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: verticalScale(18),
  },
  iconActionBtn: {
    alignItems: "center",
    width: scale(70),
  },
  iconcontainer: {
    backgroundColor: "#EAD9B8",
    width: scale(44),
    height: scale(44),
    borderRadius: scale(22),
    alignItems: "center",
    justifyContent: "center",
  },
  Image: {
    width: scale(26),
    height: scale(26),
    resizeMode: "contain",
  },
  iconActionText: {
    fontSize: moderateScale(12),
    color: "#444",
    textAlign: "center",
    marginTop: verticalScale(4),
  },

  supportBtn: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: moderateScale(1),
    borderColor: "#C199454D",
    padding: moderateScale(12),
    borderRadius: moderateScale(10),
  },
  supportBtnText: {
    fontSize: moderateScale(14),
    fontWeight: "500",
    color: "#333",
  },
}); 