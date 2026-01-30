import React, { useContext, useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  FlatList,
  StatusBar,
  RefreshControl,
  Platform,
} from "react-native";
import { ProgressBar } from "react-native-paper";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowUp02Icon,
  ArrowDown02Icon,
  ArrowUpRight03Icon,
  MessageQuestionIcon,
  ArrowLeft02Icon,
  Settings01Icon,
  ArrowRight02Icon,
  CancelCircleIcon,
} from "@hugeicons/core-free-icons";
import { useNavigation, useIsFocused, useFocusEffect } from "@react-navigation/native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import notyetimg from "../../assets/notyet.png";

// Responsive
import { RFValue } from "react-native-responsive-fontsize";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

// Images
import potimg from "../../assets/addpotimages/potimg.png";
import plusimg from "../../assets/addpotimages/plus.png";
import carimg from "../../assets/addpotimages/carimg.png";
import Homeimg from "../../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import hajjimg from "../../assets/addpotimages/hajjimg.png";
import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
import Walletimg from "../../assets/addpotimages/Wallet.png";
import userimg from "../../assets/addpotimages/user.png";
import WalletImg from "../../assets/addpotimages/Wallet.png";
import PotsImg from "../../assets/addpotimages/potimg.png";

//  use AvatarHomeHeader (CommonHeader removed)
import AvatarHomeHeader from "../../Allcomponents/Reuseble componenets/AvatarHomeHeader";

import { AppContext } from "../ContextApi";

const { width } = Dimensions.get("window");

const Pot = () => {
  const [pots, setPots] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [txnLoading, setTxnLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currentPage, setCurrentPage] = useState(0);

  //  NEW: userData for AvatarHomeHeader
  const [userData, setUserData] = useState(null);

  const scrollViewRef = useRef(null);
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const { BACKEND_URL, cameFromHome, setCameFromHome } = useContext(AppContext);

  // Mapping of icon keys to images
  const normalizeIcon = (iconName) => {
    if (!iconName) return "";
    return iconName
      .trim()
      .toLowerCase()
      .replace(/\s/g, "")
      .replace(/[0-9]/g, "");
  };

  const iconMap = {
    car: carimg,
    home: Homeimg,
    aeroplane: aeroplaneimg,
    vacation: aeroplaneimg,
    emergency: emergencyimg,
    hajj: hajjimg,
    education: eduactionimg,
    wallet: WalletImg,
    mainwallet: WalletImg,
    default: PotsImg,
  };

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle("dark-content", true);
        StatusBar.setBackgroundColor("#ffffff", true);
      }, 50);

      return () => clearTimeout(timeout);
    }, [])
  );

  // --- Fetch Data Functions ---

  const fetchWallets = async () => {
    try {
      if (!refreshing) setLoading(true);

      const storedUser = await AsyncStorage.getItem("userData");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;

      //  set userData for header
      setUserData(parsedUser);

      const uuid = parsedUser?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });

      const data = await res.json();
      console.log(
        data.subWallets,
        "ye Pot ke andar ka data heeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee"
      );

      const potIcons = {
        car: carimg,
        home: Homeimg,
        aeroplane: aeroplaneimg,
        vacation: aeroplaneimg,
        emergency: emergencyimg,
        hajj: hajjimg,
        education: eduactionimg,
        wallet: WalletImg,
        mainwallet: WalletImg,
        default: PotsImg,
      };

      const getIcon = (keyOrName) => {
        if (!keyOrName) return potIcons.default;
        const key = String(keyOrName).toLowerCase().replace(/\s/g, "");
        return potIcons[key] || potIcons.default;
      };

      if (res.ok && data) {
        const mappedPots = data.subWallets.map((w) => ({
          ...w,
          id: w.subWalletId,
          name: w.subWalletName,
          saved: Math.floor(Number(String(w.balance).replace(/,/g, ""))),
          goal: w.targetBalance,
          goalDate: w.targetDate,
          progress:
            w.targetBalance > 0
              ? Math.floor(Number(String(w.balance).replace(/,/g, ""))) / w.targetBalance
              : 0,
          created: w.createdAt,
          img: getIcon(w.subWalletIcon || w.icon || w.walletIcon || w.subWalletName),
          icon: w.subWalletName,
          mainWalletId: data.mainWalletId,
        }));

        setPots(mappedPots);
      }
    } catch (error) {
      console.error("Error fetching wallets:", error);
    } finally {
      if (!refreshing) setLoading(false);
    }
  };

  const fetchTransactions = async () => {
    try {
      if (!refreshing) setTxnLoading(true);

      const storedUser = await AsyncStorage.getItem("userData");
      const parsedUser = storedUser ? JSON.parse(storedUser) : null;

      //  set userData for header
      setUserData(parsedUser);

      const uuid = parsedUser?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "FETCH_TRANSACTIONS",
          uuid,
          page: "0",
          size: "200",
          sortBy: "dateTime",
          sortDirection: "desc",
        }),
      });

      const data = await res.json();

      if (res.ok && data) {
        setTransactions(data.transactionHistory || []);
      }
    } catch (err) {
      console.error("Error fetching transactions:", err);
    } finally {
      if (!refreshing) setTxnLoading(false);
    }
  };

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await Promise.all([fetchWallets(), fetchTransactions()]);
    setRefreshing(false);
  }, []);

  // --- Effects ---
  useEffect(() => {
    if (isFocused) {
      fetchWallets();
      fetchTransactions();
    }
  }, [isFocused]);

  // --- Helper Logic ---
  const groupPots = (arr) => {
    const pages = [];
    for (let i = 0; i < arr.length; i += 3) {
      const chunk = arr.slice(i, i + 3);
      chunk.push("ADD_POT");
      pages.push(chunk);
    }
    return pages;
  };

  const pages = groupPots(pots);

  const onScrollEnd = (e) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / (width - scale(24)));
    setCurrentPage(page);
  };

  const handleArrowPress = (dir) => {
    let nextPage = currentPage + dir;
    if (nextPage < 0) nextPage = 0;
    if (nextPage >= pages.length) nextPage = pages.length - 1;
    setCurrentPage(nextPage);
    scrollViewRef.current?.scrollTo({
      x: (width - scale(24)) * nextPage,
      animated: true,
    });
  };

  if (loading)
    return (
      <ActivityIndicator
        size="large"
        style={{ flex: 1, justifyContent: "center" }}
        color="#C7A348"
      />
    );

  const combinedBalance = pots.reduce(
    (acc, p) => acc + Number(String(p.balance).replace(/,/g, "")),
    0
  );
  const combinedGoal = pots.reduce((acc, p) => acc + p.goal, 0);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            color={["#C7A348"]}
          />
        }
      >
        {/*  Header (AvatarHomeHeader) */}
        <AvatarHomeHeader
          navigation={navigation}
          userData={userData}
          title="Pots"
          onAvatarPress={() => navigation.navigate("UserProfile")}
          rightComponent={
            <View style={{ flexDirection: "row", alignItems: "center", columnGap: verticalScale(16) }}>
              {/* <TouchableOpacity activeOpacity={0.85}>
                <HugeiconsIcon icon={Settings01Icon} size={20} color="#000" />
              </TouchableOpacity> */}
              <TouchableOpacity activeOpacity={0.85}>
                <HugeiconsIcon
                  icon={MessageQuestionIcon}
                  size={25}
                  color="rgba(193,153,69,0.8)"
                />
              </TouchableOpacity>
            </View>
          }
        />

        <View style={{ paddingHorizontal: scale(12) }}>
          {/* 1. BALANCE CARD */}
          <View style={styles.balanceCard}>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <Text style={styles.balanceTitle}>Combined Pot Balance</Text>
              <Image source={potimg} style={{ width: scale(50), height: scale(50) }} />
            </View>

            <View>
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Text style={styles.balanceAmount}>
                  <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "black" }}>
                    AED{" "}
                  </Text>
                  {Number(combinedBalance.toFixed(2)).toLocaleString("en-US")}
                </Text>

                <Text style={styles.balanceGoal}>
                  <Text style={{ fontSize: RFValue(12), fontWeight: "500", color: "gray" }}>
                    of AED
                  </Text>{" "}
                  {combinedGoal.toLocaleString("en-US")}
                </Text>
              </View>

              <ProgressBar
                progress={combinedGoal ? combinedBalance / combinedGoal : 0}
                color="#C7A348"
                style={{
                  borderRadius: 5,
                  height: scale(6),
                  marginTop: 0,
                  backgroundColor: "rgba(193, 153, 69, 0.3)",
                }}
              />
            </View>
          </View>

          {/* 2. POTS SECTION */}
          {pots.length === 0 ? (
            <>
              <View style={styles.chooseHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: scale(9) }}>
                  <Text style={styles.sectionTitle}>Total Savings Pots</Text>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.sectionCount}>0</Text>
                    <Text style={styles.sectionTotal}>/ 20</Text>
                  </View>
                </View>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  marginBottom: verticalScale(15),
                }}
              >
                <View
                  style={[
                    styles.potnotyetCard,
                    { alignItems: "center", justifyContent: "center" },
                  ]}
                >
                  <View style={styles.iconWrapper}>
                    <Image source={potimg} style={styles.potImage} />
                  </View>
                  <Text style={styles.potTitle}>No Pots Yet</Text>
                </View>

                <TouchableOpacity
                  style={[styles.potnotyetCard, styles.addPot]}
                  onPress={() => navigation.navigate("Addpot")}
                >
                  <View style={styles.iconWrapper}>
                    <Image source={plusimg} style={styles.plusimg} />
                  </View>
                  <Text style={{ fontWeight: "800", color: "black", fontSize: scale(13) }}>
                    Add Pot
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <>
              <View style={styles.chooseHeader}>
                <View style={{ flexDirection: "row", alignItems: "center", gap: scale(9) }}>
                  <Text
                    style={{
                      fontSize: moderateScale(14),
                      fontWeight: "500",
                      color: "#000",
                      letterSpacing: -0.5,
                      marginLeft: scale(8),
                    }}
                  >
                    Total Savings Pots
                  </Text>

                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={styles.sectionCount}>{pots.length}</Text>
                    <Text style={styles.sectionTotal}>/ 20</Text>
                  </View>
                </View>

                {pages.length > 1 && (
                  <View style={{ flexDirection: "row" }}>
                    <TouchableOpacity
                      onPress={() => handleArrowPress(-1)}
                      disabled={currentPage === 0}
                      style={{
                        marginRight: scale(10),
                        opacity: currentPage === 0 ? 0.3 : 1,
                      }}
                    >
                      <HugeiconsIcon
                        icon={ArrowLeft02Icon}
                        size={scale(30)}
                        color="rgba(193, 153, 69, 0.8)"
                        strokeWidth={2.5}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      onPress={() => handleArrowPress(1)}
                      disabled={currentPage === pages.length - 1}
                      style={{ opacity: currentPage === pages.length - 1 ? 0.3 : 1 }}
                    >
                      <HugeiconsIcon
                        icon={ArrowRight02Icon}
                        size={scale(30)}
                        color="rgba(193, 153, 69, 0.8)"
                        strokeWidth={2.5}
                      />
                    </TouchableOpacity>
                  </View>
                )}
              </View>

              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                ref={scrollViewRef}
                onMomentumScrollEnd={onScrollEnd}
              >
                {pages.map((page, pageIndex) => (
                  <View
                    key={pageIndex}
                    style={{
                      width: width - scale(24.7),
                      flexDirection: "row",
                      flexWrap: "wrap",
                      justifyContent: "space-between",
                      alignContent: "flex-start",
                    }}
                  >
                    {page.map((item, index) => {
                      if (item === "ADD_POT") {
                        return (
                          <TouchableOpacity
                            key={`add-${index}`}
                            style={[styles.potCard, styles.addPot]}
                            onPress={() => navigation.navigate("Addpot")}
                          >
                            <View style={styles.iconWrapper}>
                              <Image source={plusimg} style={styles.plusimg} />
                            </View>
                            <Text style={styles.potTitle}>Add Pot</Text>
                          </TouchableOpacity>
                        );
                      }

                      return (
                        <TouchableOpacity
                          key={item.id}
                          style={styles.potCard}
                          onPress={() => {
                            setCameFromHome(false);
                            navigation.navigate("PotsDetails", { pot1: item, pots });
                            console.log(item, "item in Pot");
                          }}
                        >
                          <View style={{ gap: scale(9) }}>
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                justifyContent: "space-between",
                              }}
                            >
                              <View
                                style={{
                                  flexDirection: "row",
                                  alignItems: "center",
                                  gap: scale(4),
                                  flex: 1,
                                }}
                              >
                                <View style={styles.iconWrapper}>
                                  <Image source={item.img} style={styles.potImage} />
                                </View>
                                <Text style={styles.potTitle} numberOfLines={1} ellipsizeMode="tail">
                                  {item.name}
                                </Text>
                              </View>

                              <HugeiconsIcon
                                icon={ArrowUpRight03Icon}
                                size={scale(25)}
                                color={"rgba(199, 163, 72, 0.5)"}
                              />
                            </View>

                            <View className="flex-row items-center justify-between">
                              <Text style={styles.potAmount}>
                                <Text style={{ fontSize: 9, color: "grey", fontWeight: "400" }}>
                                  AED
                                </Text>{" "}
                                {item.saved}
                              </Text>

                              <Text style={styles.potAmount}>
                                <Text style={{ fontSize: 9, color: "grey", fontWeight: "400" }}>
                                  of AED
                                </Text>{" "}
                                {item.goal}
                              </Text>
                            </View>
                          </View>

                          <ProgressBar progress={item.progress} color="#C7A348" style={styles.progress} />
                          <Text style={styles.progressText}>{(item.progress * 100).toFixed(1)}% Complete</Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                ))}
              </ScrollView>
            </>
          )}

          {/* 3. TRANSACTIONS SECTION */}
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <TouchableOpacity onPress={() => navigation.navigate("TransactionsHistory")}>
              <Text style={styles.viewAll}>View All</Text>
            </TouchableOpacity>
          </View>

          {txnLoading ? (
            <ActivityIndicator size="small" style={{ marginTop: 10 }} color="#C7A348" />
          ) : transactions.length === 0 ? (
            <View style={styles.emptyTransactionsWrapper}>
              <Image style={styles.notyetimg} source={notyetimg} />
              <Text style={styles.emptyTransactionsText}>You don’t have transaction yet</Text>
            </View>
          ) : (
            <FlatList
              scrollEnabled={false}
              data={transactions}
              keyExtractor={(item, index) => item.transactionId?.toString() || index.toString()}
              renderItem={({ item }) => {
                const isCredit = item.transactionType === "CREDIT";
                const topLine = isCredit ? "Received From" : "Payment To";

                const externalLabel = isCredit ? item.fromWallet : item.toWallet;
                const selfLabel = isCredit ? item.toWallet : item.fromWallet;

                if (item.transactionLevel === "INVESTED") return null;

                const potIcons = {
                  car: carimg,
                  home: Homeimg,
                  aeroplane: aeroplaneimg,
                  vacation: aeroplaneimg,
                  emergency: emergencyimg,
                  hajj: hajjimg,
                  education: eduactionimg,
                  mainwallet: Walletimg,
                  wallet: Walletimg,
                  external: userimg,
                  pot: potimg,
                  default: potimg,
                };

                const getIcon = (keyOrName) => {
                  if (!keyOrName) return potIcons.default;
                  const key = String(keyOrName).toLowerCase().replace(/\s/g, "");
                  return potIcons[key] || potIcons.default;
                };

                const externalIcon = getIcon(
                  isCredit ? item.fromWalletIcon || item.fromWallet : item.toWalletIcon || item.toWallet
                );
                const selfIcon = getIcon(
                  isCredit ? item.toWalletIcon || item.toWallet : item.fromWalletIcon || item.fromWallet
                );

                const isFailed = item.status === "FAILED";

                let paymentText = null;
                if (item.transactionLevel === "EXTERNAL") {
                  if (item.paymentMethod == "PHONE_NUMBER") {
                    paymentText = "Mobile";
                  } else if (item.paymentMethod == "CARD") {
                    paymentText = "Card";
                  } else {
                    paymentText = item.paymentMethod;
                  }
                } else {
                  paymentText = "Internal";
                }

                return (
                  <TouchableOpacity
                    style={styles.txnCard}
                    onPress={() => {
                      navigation.navigate("Pots", {
                        screen: "TransactionDetailsScreen",
                        params: {
                          data: {
                            name: externalLabel || "Unknown",
                            walletId: item.toWalletId || item.fromWalletId,
                            amount: item.amount,
                            date: item.dateTime,
                            transactionGroupId: item.transactionId,
                            moneytransfertype: topLine,
                            paymentMethod: paymentText,
                            leftsideLabel: externalLabel,
                            leftsideImage: externalIcon,
                            leftsideId: isCredit ? item.fromWalletId : item.toWalletId,
                            rightsideLabel: selfLabel,
                            rightsideImage: selfIcon,
                            rightsideId: isCredit ? item.toWalletId : item.fromWalletId,
                          },
                          pot: { id: item.toWalletId || item.fromWalletId, name: externalLabel },
                          status: item.status === "FAILED" ? "failed" : "success",
                          cameFromHome: null,
                        },
                      });
                    }}
                  >
                    <View style={styles.txnLeftIconWrapper}>
                      <Image source={externalIcon} style={styles.txnIconBig} />
                    </View>

                    <View style={{ flex: 1 }}>
                      <Text style={styles.txnDescription}>{topLine}</Text>
                      <Text style={{ fontWeight: "500", fontSize: RFValue(12), color: "#333" }}>
                        {externalLabel || "Unknown"}
                      </Text>
                      <Text style={styles.txnDate}>{item.date}</Text>
                    </View>

                    <View style={{ alignItems: "flex-end" }}>
                      <View style={{ flexDirection: "row", alignItems: "center" }}>
                        <Text style={styles.txnAmount}>
                          <Text style={{ fontWeight: "500", fontSize: 9 }}>AED</Text>{" "}
                          {Number(item.amount || 0).toLocaleString()}
                        </Text>

                        {!isFailed && (
                          <HugeiconsIcon
                            icon={isCredit ? ArrowDown02Icon : ArrowUp02Icon}
                            size={scale(20)}
                            color={isCredit ? "green" : "red"}
                          />
                        )}
                      </View>

                      {selfLabel && (
                        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                          <Text
                            style={{
                              fontSize: RFValue(10),
                              color: "rgba(0, 0, 0, 0.46)",
                              fontWeight: "400",
                              marginRight: 4,
                            }}
                          >
                            {selfLabel}
                          </Text>
                          <Image source={selfIcon} style={{ width: scale(24), height: scale(24) }} />
                        </View>
                      )}

                      {!isFailed && (
                        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
                          <Text
                            style={{
                              fontSize: RFValue(10),
                              color: "#000000",
                              marginTop: 4,
                              fontWeight: "400",
                              marginRight: scale(4),
                            }}
                          >
                            {paymentText}
                          </Text>
                        </View>
                      )}

                      {isFailed && (
                        <View style={{ flexDirection: "row", alignItems: "center", marginTop: 4 }}>
                          <Text
                            style={{
                              color: "red",
                              fontSize: RFValue(10),
                              fontWeight: "700",
                              marginRight: 4,
                            }}
                          >
                            Failed
                          </Text>
                          <HugeiconsIcon icon={CancelCircleIcon} size={scale(16)} color="red" />
                        </View>
                      )}
                    </View>
                  </TouchableOpacity>
                );
              }}
            />
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },

  balanceCard: {
    marginTop: moderateScale(12),
    paddingLeft: moderateScale(15),
    paddingRight: moderateScale(15),
    paddingBottom: moderateScale(35),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(3),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap: verticalScale(1),
  },

  txnCard: {
    flexDirection: "row",
    backgroundColor: "white",
    borderRadius: scale(12),
    padding: scale(12),
    marginBottom: verticalScale(12),
    alignItems: "center",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    shadowRadius: 4,
  },

  txnLeftIconWrapper: {
    width: scale(50),
    height: scale(50),
    borderRadius: scale(50),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
    borderColor: "rgba(193, 153, 69, 0.3)",
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
    marginRight: scale(12),
  },

  txnIconBig: {
    width: scale(34),
    height: scale(34),
    resizeMode: "contain",
  },

  txnDescription: {
    fontSize: RFValue(12),
    color: "rgba(0, 0, 0, 0.46)",
  },

  balanceTitle: { fontSize: RFValue(14), color: "black", fontWeight: "500" },

  balanceAmount: {
    fontSize: RFValue(18),
    fontWeight: "500",
    color: "black",
  },

  balanceGoal: {
    fontSize: moderateScale(18),
    fontWeight: "400",
    color: "#000",
  },

  sectionTitle: {
    fontSize: moderateScale(16),
    fontWeight: "500",
    color: "#000",
    letterSpacing: -0.5,
  },

  sectionCount: { fontSize: RFValue(20), color: "#C7A348", fontWeight: "600" },
  sectionTotal: { fontSize: RFValue(20), color: "#C7A348", opacity: 0.4, fontWeight: "600" },

  potCard: {
    width: "48%",
    padding: moderateScale(12),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap: 2,
    minHeight: verticalScale(120),
  },

  potnotyetCard: {
    backgroundColor: "#fff",
    width: "48%",
    padding: moderateScale(26),
    borderRadius: moderateScale(12),
    marginBottom: verticalScale(12),
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
    gap: 2,
  },

  potImage: { width: scale(40), height: scale(40), marginBottom: verticalScale(2) },
  potTitle: { fontSize: RFValue(12), fontWeight: "500", color: "black", flexShrink: 1 },
  potAmount: { fontSize: RFValue(12), fontWeight: "400", color: "#000" },

  progress: {
    borderRadius: 5,
    height: scale(4),
    marginTop: verticalScale(6),
    backgroundColor: "rgba(193, 153, 69, 0.3)",
  },

  progressText: { fontSize: RFValue(9), color: "#C7A348", marginTop: verticalScale(4) },

  iconWrapper: {
    width: width / 6 - scale(14),
    height: width / 6 - scale(14),
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 60,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },

  chooseHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(10),
    marginBottom: verticalScale(15),
  },

  addPot: { alignItems: "center", justifyContent: "center" },
  plusimg: { height: scale(40), width: scale(40) },

  viewAll: { fontSize: moderateScale(12), fontWeight: "400", color: "black" },

  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: verticalScale(1),
    marginBottom: verticalScale(10),
    marginLeft: verticalScale(6),
  },

  txnDate: { fontSize: RFValue(11), color: "#888", marginTop: verticalScale(2) },
  txnAmount: { fontSize: RFValue(14), fontWeight: "500", color: "black" },

  notyetimg: {
    width: scale(50),
    height: scale(50),
    resizeMode: "contain",
  },

  emptyTransactionsWrapper: {
    alignItems: "center",
    marginTop: verticalScale(70),
    marginBottom: verticalScale(50),
  },

  emptyTransactionsText: {
    fontSize: moderateScale(18),
    fontWeight: "600",
    color: "rgba(0, 0, 0, 0.46)",
    marginTop: verticalScale(8),
  },
});

export default Pot;