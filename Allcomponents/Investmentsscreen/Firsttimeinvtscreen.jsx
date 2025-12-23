import React, { useCallback, useContext, useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
  Dimensions,
  ActivityIndicator,
  Modal,
  Alert
} from "react-native";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  MessageQuestionIcon,
  MoreVerticalCircle01Icon,
  InformationCircleIcon,
  AutoConversationsIcon,
} from "@hugeicons/core-free-icons";
import investimg from "../../assets/investimg.png";
import { RFValue } from "react-native-responsive-fontsize";
// -------------------- POT IMAGES --------------------
import carimg from "../../assets/addpotimages/carimg.png";
import Homeimg from "../../assets/addpotimages/Homeimg.png";
import aeroplaneimg from "../../assets/addpotimages/aeroplaneimg.png";
import emergencyimg from "../../assets/addpotimages/emergencyimg.png";
import hajjimg from "../../assets/addpotimages/hajjimg.png";
import eduactionimg from "../../assets/addpotimages/eduactionimg.png";
import WalletImg from "../../assets/addpotimages/Wallet.png";
import PotsImg from "../../assets/addpotimages/potimg.png";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";
import { AppContext } from "../ContextApi";
const { width } = Dimensions.get("window");

// ICON MAP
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


const getPotIcon = (name) => {
  if (!name) return iconMap.default;
  const key = name.trim().toLowerCase().replace(/\s/g, "");
  return iconMap[key] || iconMap.default;
};

export default function InvestmentScreen() {
  const { BACKEND_URL } = useContext(AppContext);
  const [pots, setPots] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showNoPotModal, setShowNoPotModal] = useState(false);
  const [isInvested, setIsInvested] = useState(false);




  useFocusEffect(
    useCallback(() => {
      fetchWallets();
    }, [])
  );



  // -------------------- FETCH POTS --------------------
  const fetchWallets = async () => {
    try {
      setLoading(true);
      const storedUser = await AsyncStorage.getItem("userData");
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;
      if (!uuid) return;

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ requestType: "FETCH_WALLET", uuid }),
      });

      const data = await res.json();
      console.log(data.subWallets, "ye Pot ke andar ka data heeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee");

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
          progress: w.targetBalance > 0 ? Math.floor(Number(String(w.balance).replace(/,/g, ""))) / w.targetBalance : 0,
          created: w.createdAt,
          img: getIcon(w.subWalletIcon || w.icon || w.walletIcon || w.subWalletName),
          icon: w.subWalletName,
          mainWalletId: data.mainWalletId,
        }));

        setPots(mappedPots);
      }
      if (res.ok && data?.subWallets) {
        const invested = data.subWallets.some(w => w.isInvested);
        if (invested) {
          navigation.replace('MainTabs', {
            screen: 'Invest',
          })
          }
        }

        } catch (err) {
          console.log("Pots fetch error:", err);
        } finally {
          setLoading(false);
        }
      };

      useEffect(() => {
        fetchWallets();
      }, []);

      // -------------------- INVEST NOW HANDLER --------------------
      const handleInvestNow = () => {
        if (pots.length === 0) {
          setShowNoPotModal(true);
        } else {
      const checkpotamount = pots.filter(
        (w) => Math.floor(w.saved) !== 0
      );
          if(checkpotamount.length === 0){
Alert.alert('First add amount in pot');
          }else{
          console.log("Navigate to investment flow");
          navigation.navigate('RiskLevel', { fromPotDetails: false, potsList: pots })
          }
        }
      };

      const navigation = useNavigation();


      // -------------------- POT CARD --------------------
      const renderPotCard = (item) => (
        <View
          key={item.id}
          style={{
            flexDirection: "row",
            backgroundColor: "#fff",
            borderRadius: moderateScale(12),
            paddingVertical: verticalScale(8),
            paddingHorizontal: scale(12),
            borderWidth: 1,
            borderColor: "rgba(199,163,72,0.18)",
            marginBottom: verticalScale(8),
            marginHorizontal: scale(12),
            marginTop: scale(10),
          }}
        >
          {/* LEFT */}
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View
                style={{
                  width: scale(50),
                  height: scale(50),
                  borderRadius: scale(25),
                  backgroundColor: "#C199454D",
                  justifyContent: "center",
                  alignItems: "center",
                  marginRight: scale(10),
                  borderColor: "#C199454D",
                  borderWidth: 1,
                }}
              >
                <Image
                  source={item.img}
                  style={{ width: scale(38), height: scale(38), resizeMode: "contain" }}
                />
              </View>

              <View style={{ marginTop: scale(10) }}>
                <Text style={{ fontSize: RFValue(12), fontWeight: "600", color: "#000" }}>
                  {item.name}
                </Text>
                <Text style={{ fontSize: RFValue(17), fontWeight: "500", color: "#000" }}>
                  <Text style={{ color: "#00000075", fontSize: RFValue(8) }}>AED </Text>
                  {Math.floor(item.saved)}
                </Text>
              </View>
            </View>

            {/* INFO */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(4), marginTop: verticalScale(12) }}>
              <HugeiconsIcon icon={InformationCircleIcon} size={moderateScale(20)} color="#00000075" />
              <Text style={{ fontSize: RFValue(8), color: "#00000075", width: "85%", fontWeight: "500" }}>
                Returns are not Guarantee.Based on moderate risk portfolio
              </Text>
            </View>
          </View>

          {/* RIGHT */}
          <View style={{ width: scale(110), alignItems: "flex-end", justifyContent: "center" }}>
            <Text style={{ fontSize: RFValue(9), color: "gray",textAlign:"right", fontWeight: "500", width: scale(113) }}>
              Grow your fund faster
            </Text>
            <View style={{ flexDirection: "row", alignItems: "center", gap: scale(4) }}>
              <Text style={{ fontSize: RFValue(9), color: "#00000075" }}>AED</Text>
              <Text style={{ fontSize: RFValue(14), fontWeight: "500", color: "#0A800E" }}>+{(
  Math.floor(item.saved) + Math.floor(item.saved) * 0.14).toFixed(2)}</Text>
              <HugeiconsIcon icon={AutoConversationsIcon} size={moderateScale(18)} color="#0A800E" />
            </View>
            <View style={{ position: "absolute", top: scale(35) }}>
              <Text style={{ fontSize: RFValue(11), color: "gray", fontWeight: "500" }}>in year</Text>
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: "#0A800EC2",
                paddingVertical: verticalScale(6),
                paddingHorizontal: scale(16),
                borderRadius: moderateScale(6),
                marginTop: verticalScale(16),
              }}
              onPress={() => { 
              if(Math.floor(item.saved) == 0 ){
                  Alert.alert('First add amount in pot');
              }else{
                navigation.navigate('RiskLevel', { pot: item, fromPotDetails: true, potsList: pots }) 
              }  
              }}
            >
              <Text style={{ color: "#fff", fontSize: RFValue(10), fontWeight: "500" }}>Invest Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      );

      return (
        <SafeAreaView style={styles.root}>
          <ScrollView contentContainerStyle={{ paddingBottom: verticalScale(50) }} showsVerticalScrollIndicator={false}>
            {/* HEADER */}
            <CommonHeader
              title="Investment"
              alignLeft={true}   // title left aligned
              hideBack={true}    // no back button (same as your code)
              rightComponent={
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <TouchableOpacity>
                    <HugeiconsIcon
                      icon={MessageQuestionIcon}
                      size={24}
                      color="#C19945"
                    />
                  </TouchableOpacity>

                  <TouchableOpacity style={{ marginLeft: scale(14) }}>
                    <HugeiconsIcon
                      icon={MoreVerticalCircle01Icon}
                      size={24}
                      color="#000"
                    />
                  </TouchableOpacity>
                </View>
              }
            />


            {/* EMPTY BOX */}
            <View style={styles.textbox}>
              <Image source={investimg} style={styles.emoji} />
              <Text style={styles.text}>
                Start growing your money.{"\n"}
                You haven’t made any Invests yet{"\n"}
                Begin today and earn around{"\n"}
                10% returns any pot Fund
              </Text>

              <View style={styles.footer}>
                <TouchableOpacity style={styles.investButton} activeOpacity={0.9} onPress={handleInvestNow}>
                  <Text style={styles.investText}>Invest Now</Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* POT HEADING */}
            {pots[0] && 
            <View style={{ marginLeft: scale(15), marginTop: scale(12) }}>
              <Text style={{ color: "black", fontSize: RFValue(16), fontWeight: "500" }}>Pots</Text>
            </View>
}
            {/* LOADING */}
            {loading && <ActivityIndicator size="small" color="#C19945" style={{ marginTop: scale(20) }} />}

            {/* POT LIST */}
            {!loading && pots.map((item) => renderPotCard(item))}

            {/* NO POT MODAL */}
            <Modal visible={showNoPotModal} transparent animationType="fade" onRequestClose={() => setShowNoPotModal(false)}>
              <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", alignItems: "center" }}>
                <View style={{ width: "95%", height: "37%", backgroundColor: "#fff", borderRadius: 12, padding: moderateScale(20), alignItems: "center" }}>
                  <Image source={PotsImg} style={{ width: scale(80), height: scale(80), marginBottom: moderateScale(15) }} />
                  <Text style={{ fontSize: RFValue(18), fontWeight: "500", textAlign: "center", marginBottom: moderateScale(10), color: "black" }}>
                    You don’t have any Pots yet.
                  </Text>
                  <Text style={{ fontSize: RFValue(12), color: "rgba(19, 21, 25, 1)", textAlign: "center", marginBottom: moderateScale(20) }}>
                    First, create your POT, and then make an investment.
                  </Text>
                  <View style={{ flexDirection: "row", gap: scale(10) }}>
                    <TouchableOpacity
                      style={{
                        flex: 1,
                        borderWidth: 1,
                        borderColor: "#C19A45",
                        borderRadius: 6,
                        paddingVertical: scale(10),
                        alignItems: "center",
                      }}
                      onPress={() => setShowNoPotModal(false)}
                    >
                      <Text style={{ color: "#C19A45", fontWeight: "600" }}>Close</Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={{
                        flex: 1,
                        backgroundColor: "#C19A45",
                        borderRadius: 6,
                        paddingVertical: scale(10),
                        alignItems: "center",
                      }}
                      onPress={() => {
                        setShowNoPotModal(false);
                        navigation.navigate('Addpot')
                      }}
                    >
                      <Text style={{ color: "#fff", fontWeight: "500" }}>Create your pot</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            </Modal>
          </ScrollView>
        </SafeAreaView>
      );
    }

/* --------------------- STYLES --------------------- */
const styles = StyleSheet.create({
      root: { flex: 1, backgroundColor: "#fff" },
      topHeader: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingHorizontal: scale(16),
        paddingVertical: verticalScale(12),
        marginTop: verticalScale(10),
        backgroundColor: "#fff",
        ...Platform.select({
          ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 4 },
          android: { elevation: 4 },
        }),
      },
      headerTitle: { fontSize: moderateScale(22), fontWeight: "600", color: "#C19945" },
      topHeaderRight: { flexDirection: "row", alignItems: "center" },
      textbox: {
        borderWidth: 1,
        borderColor: "rgba(193, 153, 69, 0.3)",
        paddingVertical: moderateScale(18),
        width: "95%",
        marginLeft: scale(10),
        marginTop: scale(20),
        borderRadius: 9,
      },
      text: {
        fontSize: RFValue(20),
        color: "rgba(0, 0, 0, 0.46)",
        textAlign: "center",
        marginTop: verticalScale(2),
        lineHeight: RFValue(30),
        fontWeight: "500",
        paddingHorizontal: scale(10),
      },
      emoji: { width: scale(60), height: scale(60), alignSelf: "center", marginBottom: verticalScale(20), resizeMode: "contain" },
      footer: { paddingHorizontal: scale(44), paddingVertical: verticalScale(6), marginTop: scale(65) },
      investButton: { backgroundColor: "#C19A45", paddingVertical: verticalScale(10), borderRadius: scale(10), alignItems: "center" },
      investText: { color: "#fff", fontSize: RFValue(14), fontWeight: "500" },
    });
