import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ScrollView,
  KeyboardAvoidingView, 
  Platform
} from "react-native";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowLeft02Icon,
  MessageQuestionIcon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Image01Icon,
  PlusSignCircleIcon,
  MoreVerticalIcon,
  ArrowUpRight01Icon,
  ArrowRight01Icon,
} from "@hugeicons/core-free-icons";
import { scale, verticalScale } from "react-native-size-matters";
import { RFValue } from "react-native-responsive-fontsize";
import { SafeAreaView } from "react-native-safe-area-context";


const ChatTransactionScreen = ({ navigation, route }) => {
  const contact = route.params?.contact || {
    name: "Abdullah Ahmed",
    phone: "9899334317",
  };

  return (
 <KeyboardAvoidingView
  behavior={Platform.OS === "ios" ? "padding" : "height"}
  style={{ flex: 1 }}
>
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={[styles.header, { marginTop: verticalScale(10)}]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{marginLeft:scale(4)}}>
          <HugeiconsIcon icon={ArrowLeft02Icon} size={28} color="black" />
        </TouchableOpacity>

        <View style={styles.headerInfo}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>
              {contact.displayName
                ? contact.displayName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase()
                : "AA"}
            </Text>
          </View>
          <View>
            <Text style={styles.contactName}>
              {contact.displayName || contact.name}
            </Text>
            <Text style={styles.contactNumber}>
              {contact.phoneNumbers[0].number || contact.phone}
            </Text>
          </View>
        </View>

        <View style={{ flexDirection: "row", gap: scale(12) }}>
          <HugeiconsIcon icon={MessageQuestionIcon} size={24} color="#C7A348" />
          <HugeiconsIcon icon={MoreVerticalIcon} size={24} color="black" />
        </View>
      </View>

      {/* Chat Scroll */}
      <ScrollView
        contentContainerStyle={{ padding: scale(16), paddingBottom: scale(90) }}
        showsVerticalScrollIndicator={false}
      >
        {/* Date Divider */}
        <Text style={styles.dateDivider}>2 Sep 2025</Text>

        {/* 💬 Message (Right) */}
        <View style={[styles.messageBubbleRight]}>
          <Text style={styles.messageTextRight}>Hey, did you get the money?</Text>
          <Text style={styles.timeText}>1:07 pm</Text>
        </View>

        {/* ❌ Failed Transaction */}
        <View style={[styles.transactionCard, styles.failedCard, styles.rightAlign]}>
          <View style={[styles.row,{ justifyContent: "space-between" }]}>
            <View style={{flexDirection:"row",alignItems:"baseline",gap:scale(1)}}>
              <Text style={styles.AED}>AED</Text><Text style={[styles.amountText,{color: "#C7A348"}]}>10,000</Text>
            </View>
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(16)} color="#C7A348" />
          </View>
          <View style={styles.separatorLight} />
          <View style={styles.row}>
            <HugeiconsIcon icon={CancelCircleIcon} size={scale(15)} color="#D9534F" />
            <Text style={styles.failedText}>Failed at 1:07 pm</Text>
          </View>
        </View>

        {/* Date Divider */}
        <Text style={styles.dateDivider}>Today</Text>

        {/* ✅ Received (Left) */}
        <View style={[styles.transactionCard, styles.receivedCard, styles.leftAlign]}>
          <View style={[styles.row, { justifyContent: "space-between" }]}>
            <View style={{flexDirection:"row",alignItems:"baseline",gap:scale(1)}}>
              <Text style={[styles.AED, { color: "#FFFFFFA6"}]}>AED</Text><Text style={[styles.amountText,{color: "#fff"}]}>500</Text>
            </View>
            <HugeiconsIcon icon={ArrowUpRight01Icon} size={scale(15)} color="#fff" />
          </View>
          <View style={styles.separator} />
          <View style={styles.row}>
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(15)} color="#fff" />
            <Text style={[styles.statusText, { color: "#FFFFFFA6" }]}>Received at 1:02 pm</Text>
          </View>
        </View>

        {/* ✅ Paid (Right) */}
        <View style={[styles.transactionCard, styles.paidCard, styles.rightAlign]}>
          <View style={styles.row}>
            <View style={{flexDirection:"row",alignItems:"baseline",gap:scale(1)}}>
              <Text style={styles.AED}>AED</Text><Text style={[styles.amountText,{color: "#C7A348"}]}>100</Text>
            </View>
          </View>
          <Text style={{ color: "gray", fontSize: RFValue(10) }}>
            Electricity bill payment Sept
          </Text>
          <View style={styles.separatorLight} />
          <View style={styles.row}>
            <HugeiconsIcon icon={CheckmarkCircle02Icon} size={scale(20)} color="#4BB543" />
            <Text style={[styles.statusText, { color: "#4BB543" }]}>Paid at 1:07 pm</Text>
          </View>
        </View>

        {/* 💬 Message (Left) */}
        <View style={[styles.messageBubbleLeft]}>
          <Text style={styles.messageTextLeft}>Yes, I received it. Thanks!</Text>
          <Text style={styles.timeTextLight}>1:08 pm</Text>
        </View>
      </ScrollView>

      {/* Input Box */}
      <SafeAreaView style={styles.bottomInputWrapper}>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Enter amount or chat"
            placeholderTextColor="#C7A348"
            style={styles.input}
          />

          <View style={{ flexDirection: "row", gap: scale(10),alignItems:"center" }}>
            <HugeiconsIcon icon={Image01Icon} size={25} color="#C7A348" />
            <HugeiconsIcon icon={PlusSignCircleIcon} size={25} color="#C7A348" />
            <TouchableOpacity style={styles.sendButton}>
              <HugeiconsIcon icon={ArrowRight01Icon} size={20} color="#C19945" />
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    </SafeAreaView>
    </KeyboardAvoidingView>
  );
};

export default ChatTransactionScreen;

const shadowStyle = {
  shadowColor: "#000",
  shadowOffset: { width: 0, height: 2 },
  shadowOpacity: 0.15,
  shadowRadius: 3,
  elevation: 4, // for Android
};


const styles = StyleSheet.create({
  container: { backgroundColor: "#fff" },

  header: {
  width: "100%",
  flexDirection: "row",
  justifyContent: "space-between",
  alignItems: "center",
  backgroundColor: "#fff",
  paddingHorizontal: scale(10),
  paddingVertical: verticalScale(13),
  // Added elevation/shadow to visually fix the header
  ...Platform.select({
      ios: { zIndex: 10, shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 1 },
      android: { elevation: 3 },
  }),
},
  headerInfo: { flexDirection: "row", alignItems: "center", flex: 1 },
  
  avatar: {
    width: scale(40),
    height: scale(40),
    borderRadius: scale(20),
    backgroundColor: "#C7A348",
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: scale(10),
  },
  avatarText: { color: "#fff", fontWeight: "700", fontSize: RFValue(16) },
  contactName: { fontWeight: "700", color: "#000",fontSize: RFValue(16) },
  contactNumber: { fontSize: RFValue(11), color: "gray" },

  dateDivider: {
    alignSelf: "center",
    color: "gray",
    fontSize: RFValue(13),
    marginVertical: verticalScale(8),
    fontWeight:700
  },

  /* 💬 Message Bubbles */
  messageBubbleLeft: {
    alignSelf: "flex-start",
    backgroundColor: "#C7A348",
    borderRadius: scale(20),
    borderBottomLeftRadius: 0,
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6), // ✅ added horizontal margin 
     ...shadowStyle, // ✅ added shadow
  },
  messageBubbleRight: {
    alignSelf: "flex-end",
    backgroundColor: "#FFFFFF",
    borderRadius: scale(20),
    borderBottomRightRadius: 0,
    padding: scale(10),
    marginVertical: 6,
    maxWidth: "65%",
    borderWidth: 1,
    borderColor: "#F2E2E2",
    paddingHorizontal: scale(16),
    marginHorizontal: scale(6), // ✅ added horizontal margin
     ...shadowStyle, // ✅ added shadow
  },
  messageTextLeft: { color: "#fff", fontSize: RFValue(13) },
  messageTextRight: { color: "#000", fontSize: RFValue(13),fontWeight:700 },

  /* ⏱️ Time Texts */
  timeText: {
    alignSelf: "flex-end",
    fontSize: RFValue(10),
    color: "gray",
    marginTop: 2,
  },
  timeTextLight: {
    alignSelf: "flex-start",
    fontSize: RFValue(10),
    color: "#fff",
    opacity: 0.8,
    marginTop: 2,
  },

  /* 💸 Transaction Cards */
  transactionCard: {
    borderRadius: scale(20),
    padding: scale(14),
    marginVertical: 8,
    marginHorizontal: scale(6), // ✅ added horizontal margin 
    maxWidth: "80%",
    paddingHorizontal: scale(16),
     ...shadowStyle, // ✅ added shadow
  },
  failedCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#F2E2E2",
  },
  receivedCard: {
    backgroundColor: "#C7A348",
  },
  paidCard: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#EBD79B",
  },

  leftAlign: {
    alignSelf: "flex-start",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderBottomLeftRadius: 0,
    borderBottomRightRadius:scale(20),
    overflow: "hidden",
    gap: scale(8),
  },
  rightAlign: {
    alignSelf: "flex-end",
    borderTopLeftRadius: scale(20),
    borderTopRightRadius: scale(20),
    borderBottomLeftRadius: scale(20),
    borderBottomRightRadius: 0,
    overflow: "hidden",
    gap: scale(8),
  },

  row: { flexDirection: "row", alignItems: "center",gap:scale(4) },
  amountText: { fontWeight: "700", fontSize: RFValue(16), color: "#000" },
  AED: { fontWeight: "600", fontSize: RFValue(11), color: "#000", },
  failedText: { fontSize: RFValue(11), color: "#D9534F", marginLeft: 4 },
  statusText: { fontSize: RFValue(11), marginLeft: 4 },
  separator: { height: 0.9, backgroundColor: "white", marginTop: 6 },
  separatorLight: { height: 0.9, backgroundColor: "#EBD79B", marginTop: 6 },

  /* 📝 Input Section */
  bottomInputWrapper: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: verticalScale(6),
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#C7A348",
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 6,
    marginHorizontal: 10,
    backgroundColor: "#fff",
  },
  input: {
    flex: 1,
    fontSize: RFValue(13),
    color: "#000",
    marginRight: 8,
  },
  sendButton: {
    width: scale(28),
    height: scale(28),
    borderRadius: scale(20),
    backgroundColor: "#FAF0E6",
    borderWidth: 2,
    borderColor: "#C19945",
    justifyContent: "center",
    alignItems: "center",
  },
});
