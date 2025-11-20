import React, { useCallback, useState } from "react";
import { useFocusEffect, CommonActions } from "@react-navigation/native";
import {
    View,
    Text,
    StyleSheet,
    Image,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    StatusBar,
    Alert,
    Platform,
    Share,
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
    CancelCircleIcon,
} from "@hugeicons/core-free-icons";

import RNBlobUtil from "react-native-blob-util";

import payagain from "../../assets/TransactionDetailimages/payagain.png";
import ReceiptDownload from "../../assets/TransactionDetailimages/ReceiptDownload.png";
import shareReceipt from "../../assets/TransactionDetailimages/shareReceipt.png";
import viewHistory from "../../assets/TransactionDetailimages/viewHistory.png";
import { RFValue } from "react-native-responsive-fontsize";

const { width, height } = Dimensions.get("window");
const scale = (size) => (width / 375) * size;
const verticalScale = (size) => (height / 812) * size;
const moderateScale = (size, factor = 0.5) =>
    size + (scale(size) - size) * factor;

export default function TransactionDetailsScreenUser({ route, navigation }) {
    const { data, status, pot } = route.params;
    const cameFromHome = route.params?.cameFromHome;
    const [showDetails, setShowDetails] = useState(false);

    console.log(data.moneytransfertype, "moneytransfertype");

    console.log(data, "transaction data");

    useFocusEffect(
        useCallback(() => {
            setShowDetails(true);
        }, [])
    );

    const titleText =
        status === "success" ? "Transaction Successful" : "Transaction Failed";
    const headerColor = data.riskLevel == 'Low' ? '#F4C430' : data.riskLevel == 'Medium' ? '#FD9F47' : data.isProfit ? '#2445CE' : '#D51212';
    const FailedTitle =
        status === "success"
            ? null
            : "Note : No money has left your account for this payment.";

    // ✅ Download Receipt Function
    const downloadReceipt = async () => {
        if (!data) {
            Alert.alert(" Failed", "No transaction data found.");
            return;
        }

        try {
            const receiptContent = `
        ===== Sunduk Pay Receipt =====

        Transaction ID: ${data?.transactionGroupId || "N/A"}
        Amount: AED ${data?.amount || "0.00"}
        Date: ${data?.date || new Date().toLocaleDateString()}
        Status: ${status?.toUpperCase() || "UNKNOWN"}

        ==============================
      `;

            const fileName = `receipt_${data?.transactionGroupId || Date.now()}.txt`;

            // Save in /Download (Android) or DocumentDir (iOS)
            const path =
                Platform.OS === "android"
                    ? `/storage/emulated/0/Download/${fileName}`
                    : `${RNBlobUtil.fs.dirs.DocumentDir}/${fileName}`;

            await RNBlobUtil.fs.writeFile(path, receiptContent, "utf8");

            Alert.alert(" Receipt Downloaded", `Saved to: ${path}`);
        } catch (err) {
            console.error("Download Error:", err);
            Alert.alert("Failed", "Could not download receipt.");
        }
    };

    //  Share Receipt Function
    const shareReceiptFn = async () => {
        if (!data) {
            Alert.alert("Failed", "No transaction data found.");
            return;
        }

        try {
            const receiptContent = `
        ===== Sunduk Pay Receipt =====

        Transaction ID: ${data?.transactionGroupId || "N/A"}
        Amount: AED ${data?.amount || "0.00"}
        Date: ${data?.date || new Date().toLocaleDateString()}
        Status: ${status?.toUpperCase() || "UNKNOWN"}

        ==============================
      `;

            await Share.share({
                message: receiptContent, // Works for WhatsApp, Gmail, SMS, Telegram, etc.
            });
        } catch (error) {
            console.error("Share Error:", error);
            Alert.alert(" Failed", "Could not share receipt.");
        }
    };

    return (
        <ScrollView style={{ flex: 1, backgroundColor: "#f9f9f9" }}>
            <StatusBar barStyle="light-content" backgroundColor={headerColor} />
            {/* HEADER */}
            <View style={[styles.headerBar, { backgroundColor: headerColor }]}>
                <TouchableOpacity
                    onPress={() => {
                        navigation.goBack();
                    }}
                    style={styles.headerBackBtn}
                >
                    <HugeiconsIcon icon={ArrowLeft02Icon} size={scale(22)} color="white" />
                </TouchableOpacity>
                <View style={styles.headerCenter}>
                    <Text style={styles.headerTitle}>Transaction Successfull</Text>
                    <Text style={styles.headerDate}>{data?.dateFrom}</Text>
                </View>
                <View style={{ width: scale(25) }} />
            </View>

            <View style={styles.container}>
                {/* MAIN CARD */}
                <View style={styles.mainCard}>
                    {/* === RECEIVED FROM AND Paid To SECTION === */}
                    <Text style={styles.paidToLabel}>
                        {data.moneytransfertype === "Received From"
                            ? "Received from"
                            : "Paid to"}
                    </Text>

                    <View style={styles.paidToRow}>
                        {/* onether person icon */}
                        <View style={styles.iconCircleLg}>
                            <Image
                                source={
                                    data?.leftsideImage
                                        ? typeof data.leftsideImage === "string"
                                            ? { uri: data.leftsideImage }
                                            : data.leftsideImage
                                        : require("../../assets/addpotimages/user.png")
                                }
                                style={styles.iconImageLg}
                            />
                        </View>

                        <View style={{ flex: 1, marginRight: moderateScale(24) }}>
                            <Text style={styles.paidToId}>{data.id}</Text>
                            <Text style={styles.paidToName}>{data.name}</Text>
                            <Text style={styles.paidToId2}>
                                {data?.paymentMethod || "unknown"}
                            </Text>
                        </View>

                        {/* ==== Right Side Content ==== */}
                        <View style={{ alignItems: "flex-end" }}>

                            <View style={{ flexDirection: 'row', alignItems: 'center', marginRight: scale(8) }}>
                                <View
                                    style={{
                                        width: scale(4),
                                        height: scale(4),
                                        borderRadius: scale(5),
                                        backgroundColor: data.riskLevel == 'Low' ? '#F4C430' : '#FD9F47',
                                        marginRight: scale(4),
                                    }}
                                />
                                <Text style={{ fontSize: RFValue(10), fontWeight: '500', color: data.riskLevel == 'Low' ? '#F4C430' : '#FD9F47' }}>
                                    {data.riskLevel}</Text>
                            </View>


                            <View style={{ flexDirection: "row", alignItems: "center" }}>
                                {data.amount === '' ? (
                                    <Text style={{ fontSize: RFValue(12), fontWeight: '500', marginTop: scale(2), color: data.isProfit ? '#10B981' : '#EF4444' }}>
                                        <Text style={{ fontWeight: "500", fontSize: RFValue(8), color: '#00000075' }}>AED</Text>{" "}
                                        {data.percentage}
                                    </Text>
                                ) : (
                                    <>
                                        <Text style={styles.amount}>
                                            <Text
                                                style={{
                                                    fontSize: moderateScale(9),
                                                    fontWeight: "500",
                                                    color: "#000",
                                                }}
                                            >
                                                AED
                                            </Text>{" "}
                                            {data?.amount}
                                        </Text>
                                        <HugeiconsIcon
                                            icon={
                                                data.moneytransfertype === "Received From"
                                                    ? ArrowDown02Icon
                                                    : ArrowUp02Icon
                                            }
                                            size={scale(18)}
                                            color={
                                                data.moneytransfertype === "Received From" ? "green" : "red"
                                            }
                                            style={{ marginLeft: scale(4) }}
                                        />
                                    </>
                                )}

                            </View>

                            <View
                                style={{ flexDirection: "row", alignItems: "center" }}
                            >
                                <Text style={styles.walletText}>{pot.name}</Text>
                                <Image style={styles.Image} source={pot.img} />
                            </View>
                        </View>
                    </View>

                    <View style={styles.separator} />

                    {/* === TRANSACTIONS DETAILS === */}
                    <TouchableOpacity
                        style={[
                            styles.detailsToggle,
                            {
                                borderBottomWidth: showDetails ? 0 : moderateScale(0.5),
                                borderColor: showDetails ? "transparent" : "#C199454D",
                            },
                        ]}
                        onPress={() => setShowDetails(!showDetails)}
                    >
                        <View style={{ flexDirection: "row", alignItems: "center" }}>
                            <HugeiconsIcon icon={NoteIcon} size={scale(20)} color="#000" />
                            <Text style={styles.detailsToggleText}>Transaction Details</Text>
                        </View>
                        <HugeiconsIcon
                            icon={showDetails ? ArrowUp01Icon : ArrowDown01Icon}
                            size={scale(20)}
                            color="#000"
                        />
                    </TouchableOpacity>

{showDetails && (
    <View style={styles.detailsBox}>

        {/* Transaction Id */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>Transaction Id</Text>
                <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data.transactionId || "T2500821347004627897628"}
                </Text>
            </View>
            <HugeiconsIcon icon={Copy02Icon} size={24} color="#000" />
        </View>
        
        {/* Fund Name */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>Fund Name</Text>
                <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data.fundName || "Sunduk Technology PVT LTD"}
                </Text>
            </View>
        </View>

        {/* Portfolio Number */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>Portfolio Number</Text>
                <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data.portfolioNumber || "510237631"}
                </Text>
            </View>
        </View>

        {/* Date of Investment */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>Date of Investment</Text>
                <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data.dateOfInvestment || "01 June 2025"}
                </Text>
            </View>
        </View>

        {/* Units Alloted */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>Units Alloted</Text>
                <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data.units || "98.8"}
                </Text>
            </View>
        </View>

        {/* Scheme Name */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>Scheme Name</Text>
                <Text style={[styles.detailValue, { width: scale(230) }]}>
                    {data.schemeName || "Quant ELSS Tax Saver Fund Direct Growth"}
                </Text>
            </View>
        </View>

        {/* Sent From / Credited To */}
        <View style={styles.detailRow}>
            <View>
                <Text style={styles.detailLabel}>
                    {data.moneytransfertype === "Received From"
                        ? "Credited To"
                        : "Sent From"}
                </Text>

                <View style={styles.sentFromRow}>
                    <View style={styles.iconcontainer}>
                        <Image
                            source={pot.img}
                            style={{ width: scale(28), height: scale(28), resizeMode: "contain" }}
                        />
                    </View>

                    <View>
                        <Text style={[styles.detailValue, { fontWeight: "700" }]}>
                            {pot.name || "Emergency"}
                        </Text>
                        <Text style={[styles.detailLabel, { width: scale(230) }]}>
                            {data.leftsideId || "9384xxxx@sundukpay"}
                        </Text>
                    </View>
                </View>
            </View>
        </View>

    </View>
)}

                </View>

                {/* ACTION BUTTONS */}
                <View style={styles.iconActionsRow}>
                    {[
                        { img: payagain, text: "Pay\nAgain", action: () => { } },
                        {
                            img: ReceiptDownload,
                            text: "Receipt\nDownload",
                            action: downloadReceipt,
                        },
                        { img: viewHistory, text: "View\nHistory", action: () => { } },
                        { img: shareReceipt, text: "Share\nReceipt", action: shareReceiptFn },
                    ].map((item, i) => (
                        <TouchableOpacity
                            key={i}
                            style={styles.iconActionBtn}
                            onPress={item.action} // ✅ wired actions here
                        >
                            <View style={styles.iconcontainer}>
                                <Image source={item.img} style={styles.Image} />
                            </View>
                            <Text style={styles.iconActionText}>{item.text}</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* SUPPORT */}
                <TouchableOpacity style={styles.supportBtn}>
                    <HugeiconsIcon
                        icon={MessageQuestionIcon}
                        size={scale(22)}
                        color="#000"
                    />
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
        paddingTop: verticalScale(30),
    },
    headerCenter: { flex: 1, alignItems: "center" },
    headerTitle: {
        color: "#fff",
        fontSize: moderateScale(18),
        fontWeight: "600",
    },
    headerDate: { color: "#eee", fontSize: moderateScale(12) },
    mainCard: {
        borderWidth: moderateScale(1),
        borderColor: "#C199454D",
        borderRadius: moderateScale(12),
        backgroundColor: "#fff",
        paddingVertical: verticalScale(12),
        paddingHorizontal: moderateScale(14),
        marginVertical: verticalScale(16),
        shadowColor: "#000",
        shadowOpacity: 0.05,
        shadowRadius: 6,
        elevation: 3,
    },
    failedSection: {
        paddingVertical: verticalScale(10),
        borderBottomWidth: moderateScale(1),
        borderColor: "#C199454D",
        marginBottom: verticalScale(8),
    },
    failedText: {
        fontSize: moderateScale(14),
        color: "black",
        fontWeight: "600",
        textAlign: "center",
        paddingBottom: moderateScale(10),
    },
    paidToSection: { marginBottom: verticalScale(6) },
    paidToLabel: { fontSize: moderateScale(13), color: "#777", },
    paidToRow: { flexDirection: "row", alignItems: "center" },
    iconCircleLg: {
        width: scale(48),
        height: scale(48),
        borderRadius: scale(24),
        backgroundColor: "#EAD9B8",
        alignItems: "center",
        justifyContent: "center",
        marginRight: moderateScale(10),
    },
    iconImageLg: { width: scale(34), height: scale(34), resizeMode: "contain" },
    paidToName: {
        fontSize: RFValue(12),
        fontWeight: "500",
        color: "#000",
    },
    paidToId: { fontSize: moderateScale(12), color: "#999" },
    paidToId2: { fontSize: moderateScale(12), color: "#999" },
    amount: { fontSize: moderateScale(15), fontWeight: "700", color: "#000" },
    walletText: { fontSize: moderateScale(11), color: "#777" },
    failedTag: {
        flexDirection: "row",
        alignItems: "center",
        marginTop: 4,
        gap: scale(4),
        justifyContent: "flex-end",
    },
    failedTagText: { color: "red", fontSize: RFValue(10), fontWeight: "700" },
    separator: {
        height: verticalScale(1),
        backgroundColor: "#C199454D",
        marginVertical: verticalScale(10),
    },
    detailsToggle: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: verticalScale(12),
    },
    detailsToggleText: {
        fontSize: RFValue(14),
        fontWeight: "500",
        color: "#333",
        marginLeft: moderateScale(6),
    },
    detailsBox: {
        marginTop: verticalScale(8),
        borderBottomWidth: moderateScale(0.5),
        borderColor: "#C199454D",
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        paddingVertical: verticalScale(4),
    },
    detailLabel: { fontSize: RFValue(12), color: "#777", fontWeight: '500' },
    detailValue: { fontSize: RFValue(12), fontWeight: "400", color: "#000000" },
    sentFromRow: {
        flexDirection: "row",
        alignItems: "center",
        gap: moderateScale(10),
        marginTop: verticalScale(12),
        marginBottom: verticalScale(16),
    },
    iconActionsRow: {
        flexDirection: "row",
        justifyContent: "space-around",
        marginBottom: verticalScale(18),
    },
    iconActionBtn: { alignItems: "center", width: scale(70) },
    iconcontainer: {
        backgroundColor: "#EAD9B8",
        width: scale(44),
        height: scale(44),
        borderRadius: scale(22),
        alignItems: "center",
        justifyContent: "center",
    },
    Image: { width: scale(30), height: scale(30), resizeMode: "contain" },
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
        backgroundColor: "#fafafa",
    },
    supportBtnText: {
        fontSize: moderateScale(14),
        fontWeight: "500",
        color: "#333",
    },
    iconCircleLg: {
        width: scale(48),
        height: scale(48),
        borderRadius: scale(24),
        backgroundColor: "#EAD9B8",
        alignItems: "center",
        justifyContent: "center",
        marginRight: moderateScale(10),
    },
    iconImageLg: { width: scale(34), height: scale(34), resizeMode: "contain" },
});
