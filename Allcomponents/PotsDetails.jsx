import { View, Text, Image, ScrollView, TouchableOpacity, TextInput, StyleSheet,Modal } from "react-native";
import { useWindowDimensions } from "react-native";
import Emergency from "../assets/addpotimages/emergencyimg.png";
import { useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowUp02Icon, ArrowDown02Icon, Pen01Icon,  ArrowLeft02Icon,Calendar03Icon,MessageQuestionIcon } from "@hugeicons/core-free-icons";

// Images
import potimg from "../assets/addpotimages/potimg.png";
import carimg from '../assets/addpotimages/carimg.png';
import Homeimg from '../assets/addpotimages/Homeimg.png';
import aeroplaneimg from '../assets/addpotimages/aeroplaneimg.png';
import emergencyimg from '../assets/addpotimages/emergencyimg.png';
import hajjimg from '../assets/addpotimages/hajjimg.png';
import eduactionimg from '../assets/addpotimages/eduactionimg.png';
import wallet from '../assets/addpotimages/Wallet.png';
import bank from '../assets/addpotimages/Bank.png';
import QR from '../assets/addpotimages/QR.png';
import card from '../assets/addpotimages/Card.png';
import { useNavigation } from "@react-navigation/native";

function PotsDetails({route}) {
const { pot } = route.params; // 👈 yahan data receive hoga
console.log(pot,'pots here')

    const { width } = useWindowDimensions();
    const [goal, setGoal] = useState(`AED ${pot.goal}`);
    const [goalDate, setGoalDate] = useState("25 July 2025");
    const [InternalselectedIcon, setInternalSelectedIcon] = useState(0);
    const [ExternalselectedIcon, setExternalSelectedIcon] = useState(0);
    const [editGoal, setEditGoal] = useState(false);
    const [editGoalDate, setEditGoalDate] = useState(false);

const Navigation=useNavigation()

const icons1 = [
  { img: wallet, Name: "Wallet" },
  { img: potimg, Name: "Pots" },
];


const icons2 = [
  { img: wallet, Name: "Wallet" },
  { img: QR, Name: "QR" },
  { img: bank, Name: "Bank" },
  { img: card, Name: "Card" },
];



    // Modal state
    const [showMainModal, setShowMainModal] = useState(false);
    const [showInternalWalletModal, setShowInternalWalletModal] = useState(false);
    

    return (
        <ScrollView className="flex-1 px-4 py-5 bg-white">

            {/* Header */}
            <View style={styles.header}>
              <TouchableOpacity onPress={() => Navigation.goBack()}>
                <HugeiconsIcon icon={ArrowLeft02Icon} size={25} color="#000" />
              </TouchableOpacity>
              <TouchableOpacity>
                <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="rgba(193, 153, 69, 0.8)" />
              </TouchableOpacity>
            </View>
            <View
                className="bg-white rounded-xl px-5 py-6 border border-[#C199454D] shadow-md"
                style={{
                    minHeight: width < 400 ? 250 : 300,
                }}
            >
                {/* Header Row */}
                <View className="flex-row items-center gap-3">
                    <Image
                        source={pot.img}
                        className="rounded-full"
                        style={{
                            width: width * 0.15,
                            height: width * 0.15,
                        }}
                        resizeMode="contain"
                    />
                    <View>
                        <Text
                            className="text-black font-medium"
                            style={{ fontSize: width < 400 ? 16 : 18 }}
                        >
                            {pot.name}
                        </Text>
                        <Text className="text-[#00000075] text-xs">
                            Created at: <Text className="text-black">25 July 2025</Text>
                        </Text>
                    </View>
                </View>

                {/* Goal and Goal Date */}
                <View className="flex-row justify-between mt-4">
                    <View>
                        <View className="flex-row items-center">
                            <Text className="text-[#00000075] text-xs">Goal</Text>
                            <HugeiconsIcon
                                icon={Pen01Icon}
                                size={12}
                                color="#A0A0A0"
                                style={{ marginLeft: 4 }}
                            />
                        </View>
                        <TouchableOpacity onPress={() => setEditGoal(true)}>
                            {editGoal ? (
                                <TextInput
                                    value={goal}
                                    onChangeText={setGoal}
                                    onBlur={() => setEditGoal(false)}
                                    className="text-[#C19945] text-lg font-medium border border-[#C199454D] rounded-lg px-2.5 py-2"
                                    keyboardType="numeric"
                                    style={{
                                        fontSize: width < 400 ? 14 : 16,
                                    }}
                                />
                            ) : (
                                <Text
                                    className="text-[#C19945] font-medium"
                                    style={{ fontSize: width < 400 ? 14 : 16 }}
                                >
                                    {goal}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                    <View className="items-end">
                        <View className="flex-row items-end">
                            <Text className="text-[#00000075] text-xs">Goal Date</Text>
                            <HugeiconsIcon
                                icon={Pen01Icon}
                                size={12}
                                color="#A0A0A0"
                                style={{ marginLeft: 4 }}
                            />
                        </View>
                        <TouchableOpacity onPress={() => setEditGoalDate(true)}>
                            {editGoalDate ? (
                                <TextInput
                                    value={goalDate}
                                    onChangeText={setGoalDate}
                                    onBlur={() => setEditGoalDate(false)}
                                    className="text-[#000000] text-lg font-medium border border-[#000000] rounded-lg px-2.5 py-2"
                                    style={{
                                        fontSize: width < 400 ? 14 : 16,
                                    }}
                                />
                            ) : (
                                <Text
                                    className="text-[#000000] font-medium"
                                    style={{ fontSize: width < 400 ? 14 : 16 }}
                                >
                                    {goalDate}
                                </Text>
                            )}
                        </TouchableOpacity>
                    </View>
                </View>

                {/* Balance */}
                <View className="mt-4">
                    <Text className="text-[#00000075]" style={{ fontSize: width < 400 ? 14 : 16 }}>
                        Balance
                    </Text>
                    <Text
                        className="text-black font-semibold"
                        style={{ fontSize: width < 400 ? 18 : 22 }}
                    >
                        AED 50,000.90
                    </Text>

                    {/* Progress bar */}
                    <View className="w-full bg-[#C199454D] rounded-full mt-2" style={{ height: 6 }}>
                        <View className="bg-[#C19945] rounded-full" style={{ width: "10%", height: 6 }} />
                    </View>
                    <Text className="text-[#00000075] text-xs mt-1">10%</Text>
                </View>

                {/* Buttons */}
                <View className="flex-row justify-between mt-4">
                    <TouchableOpacity className="flex-1 border border-red-500 rounded-lg py-2 mr-2" onPress={()=>{setShowMainModal(true)}}>
                        <Text className="text-red-500 text-center font-medium">Withdrawal</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-1 bg-green-500 rounded-lg py-2 ml-2">
                        <Text className="text-white text-center font-medium">Deposit</Text>
                    </TouchableOpacity>
                </View>
            </View>

            {/* Transactions */}
            <View className="mt-6">
                <View className="flex-row items-center justify-between mb-4">
                    <Text
                        className="font-semibold text-[#000000]"
                        style={{ fontSize: width < 400 ? 16 : 18 }}
                    >
                        Pot Transaction
                    </Text>
                    <TouchableOpacity>
                        <Text className="text-sm font-medium text-[#000000]">View All</Text>
                    </TouchableOpacity>
                </View>

                {[
                    { title: "Home", date: "22 July 10:34 pm", amount: "AED 280", type: "up" },
                    { title: "Car", date: "22 July 10:40 pm", amount: "AED 200", type: "down" },
                    { title: "Home", date: "22 July 10:34 pm", amount: "AED 280", type: "up" },
                    { title: "Car", date: "22 July 10:40 pm", amount: "AED 200", type: "down" },
                ].map((item, index) => (
                    <View
                        key={index}
                        className="flex-row items-center justify-between bg-white p-3 rounded-lg mb-2 shadow-sm"
                    >
                        <View className="flex-row items-center gap-3">
                            <Image
                                source={Emergency}
                                style={{
                                    width: width * 0.08,
                                    height: width * 0.08,
                                }}
                                resizeMode="contain"
                            />
                            <View>
                                <Text className="text-black font-medium">{item.title}</Text>
                                <Text className="text-[#00000075] text-xs">{item.date}</Text>
                            </View>
                        </View>
                        <View className="flex-row items-center gap-1">
                            <Text
                                className={`font-medium`}
                                style={{
                                    color: item.type === "up" ? "green" : "red",
                                }}
                            >
                                {item.amount}
                            </Text>
                            <HugeiconsIcon
                                icon={item.type === "up" ? ArrowUp02Icon : ArrowDown02Icon}
                                size={18}
                                color={item.type === "up" ? "green" : "red"}
                            />
                        </View>
                    </View>
                ))}
            </View>

            {/* Main Modal */}
            <Modal
                transparent
                visible={showMainModal}
                animationType="fade"
                onRequestClose={() => setShowMainModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Withdrawal To</Text>
                            <TouchableOpacity onPress={() => setShowMainModal(false)}>
                                <Text style={styles.closeBtn}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Internal Section */}
                        <Text style={styles.sectionTitle}>Internal</Text>
                        <View style={styles.optionRow}>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={styles.option} onPress={()=>{setShowInternalWalletModal(true)}}><Image source={wallet} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>Wallet</Text>
                            </View>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={styles.option}><Image source={potimg} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>Pots</Text>
                            </View>
                        </View>

                        {/* External Section */}
                        <Text style={styles.sectionTitle}>External</Text>
                        <View style={styles.optionRow}>
                            {icons2.map((Externalvalue,index)=>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={[styles.option,{backgroundColor:ExternalselectedIcon === index?"rgba(193, 153, 69, 0.3)'":null}]} onPress={()=>{setExternalSelectedIcon(index)}}><Image source={Externalvalue.img} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>{Externalvalue.Name}</Text>
                            </View>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>


                {/* Internal Wallet Modal */}        
<Modal
  transparent
  visible={showInternalWalletModal}
  animationType="fade"                                              // ye isliye hota he jab popup aay to kese aay 
  onRequestClose={() => setShowInternalWalletModal(false)}
>
  <View style={styles.modalOverlay}>
    <View style={styles.modalContent}>
      
      {/* Header */}
      <View style={styles.modalHeader}>
        <Text style={styles.modalTitle}>Withdrawal</Text>
        <TouchableOpacity onPress={() => setShowInternalWalletModal(false)}>
          <Text style={styles.closeBtn}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* From → To Section */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
        <View style={styles.fromToBox}>
          <Text style={styles.smallLabel}>From</Text>
          <View style={styles.walletBox}>
            <Image source={pot.img} style={styles.walletIcon} />
            <View>
              <Text style={styles.walletName}>{pot.name}</Text>
              <Text style={styles.walletBalance}><Text style={styles.AEDstyle}>AED</Text> {pot.saved}</Text>
            </View>
          </View>
        </View>

        <View style={styles.fromToBox}>
          <Text style={styles.smallLabel}>To</Text>
          <View style={styles.walletBox}>
            <Image source={wallet} style={styles.walletIcon} />
            <View>
              <Text style={styles.walletName}>My Wallet</Text>
              <Text style={styles.walletBalance}><Text style={styles.AEDstyle}>AED</Text> 12,000.90</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Amount Input */}
      <Text style={{fontWeight:800}}>Amount</Text>
      <TextInput
        placeholder="Enter your amount you want transfer"
        style={styles.amountInput}
        keyboardType="numeric"
      />

      <Text style={{fontWeight:800}}>Remark</Text>
      <TextInput
        placeholder="Enter your remark"
        style={styles.amountInput}
      />

      {/* Transfer Button */}
      <TouchableOpacity style={styles.transferBtn}>
        <Text style={styles.transferBtnText}>Transfer</Text>
      </TouchableOpacity>
    </View>
   </View>
 </Modal>
          
</ScrollView>
    );
}


const styles = StyleSheet.create({
  header: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
    marginTop: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 2,
    paddingVertical: 15,
    borderBottomColor:'rgba(199, 163, 72, 0.5)',
    borderWidth:1,
    borderColor:'transparent',

    // iOS Shadow
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,

    // Android Shadow
    // elevation: 3,
  },
//  Main modal styling
  modalOverlay: {
  flex: 1,
  backgroundColor: 'rgba(0,0,0,0.5)',
  justifyContent: 'center',
  alignItems: 'center',
  },
  modalContent: {
  width: '85%',
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 20,
  },
    modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
    paddingHorizontal:8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
  },
  closeBtn: {
    fontSize: 24,
    fontWeight:700,
    color: 'red',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginTop: 10,
    marginBottom: 10,
    paddingHorizontal:12,
  },
  optionRow: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 10,
  },
  option: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(199, 163, 72, 0.5)',
    borderRadius: 10,
    maxWidth: 58,
    maxHeight:58,
    borderRadius:50
  },
  Image: {
  width: 50,
  height: 50,
  resizeMode: 'contain',
},
optioncontainer:{
  justifyContent: 'center',
  alignItems: 'center',   
  gap:6,
},
optionlable:{
fontSize:13, 
fontWeight:700
},

// Internal Wallet Styling

fromToBox: {
  flex: 1,
  marginHorizontal: 5,
},
walletBox: {
  flexDirection: "row",
  alignItems: "center",
  backgroundColor: "#fff",
  borderWidth: 1,
  borderColor: "rgba(193, 153, 69, 0.3)",
  borderRadius: 10,
  padding: 10,
  marginTop: 5,
},
walletIcon: {
  width: 35,
  height: 35,
  marginRight: 8,
  resizeMode: "contain",
},
walletName: {
  fontSize: 14,
  fontWeight: "600",
  color: "#000",
},
walletBalance: {
  fontSize: 12,
  color: "#C19945",
},
smallLabel: {
  fontSize: 13,
  fontWeight: "600",
  color: "#444",
},
amountInput: {
  borderWidth: 1,
  borderColor: "rgba(193, 153, 69, 0.5)",
  borderRadius: 10,
  padding: 12,
  marginBottom: 20,
  fontSize: 14,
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
AEDstyle:{
fontSize:9,
color:"#666",
},


})



export default PotsDetails;
