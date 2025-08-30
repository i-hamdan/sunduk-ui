import { View, Text, Image, ScrollView, TouchableOpacity, TextInput, StyleSheet,Modal, TouchableWithoutFeedback,Keyboard, FlatList, Pressable } from "react-native";
import { useWindowDimensions } from "react-native";
import { useContext, useEffect, useState } from "react";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { ArrowUp02Icon, ArrowDown02Icon, Pen01Icon,  ArrowLeft02Icon,Calendar03Icon,MessageQuestionIcon, ArrowDown01Icon } from "@hugeicons/core-free-icons";

// Images
import potimg from "../assets/addpotimages/potimg.png";
import carimg from '../assets/addpotimages/carimg.png';
import Homeimg from '../assets/addpotimages/Homeimg.png';
import aeroplaneimg from '../assets/addpotimages/aeroplaneimg.png';
import Emergency from "../assets/addpotimages/emergencyimg.png";
import hajjimg from '../assets/addpotimages/hajjimg.png';
import eduactionimg from '../assets/addpotimages/eduactionimg.png';
import wallet from '../assets/addpotimages/Wallet.png';
import bank from '../assets/addpotimages/Bank.png';
import QR from '../assets/addpotimages/QR.png';
import card from '../assets/addpotimages/Card.png';
import { useNavigation } from "@react-navigation/native";
import Internalwallet from "./WithdrawalModal/Internalwallet";
import Internalpot from "./WithdrawalModal/Internalpot";
import Externalwallet from "./WithdrawalModal/Externalwallet";
import DepositInternalwallet from "./DepositModal/DepositInternalwallet";
import DepositInternalpot from "./DepositModal/DepositInternalpot";
import DepositExternalwallet from "./DepositModal/DepositExternalwallet";
import DepositExternalCard from "./DepositModal/DepositExternalCard";
import { AppContext } from "./ContextApi";


function PotsDetails({route}) {


const { pot } = route.params; // 👈 yahan data receive hoga
console.log(pot,'pots here')

    const {setWithdrawalDepositCheck} = useContext(AppContext); 
    const { width } = useWindowDimensions();
    const [goal, setGoal] = useState(pot.goal);
    const [goalDate, setGoalDate] = useState("25 July 2025");
    const [InternalselectedIcon, setInternalSelectedIcon] = useState("Wallet");
    const [ExternalselectedIcon, setExternalSelectedIcon] = useState(null);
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
    const [showWithdrawalModal, setShowWithdrawalModal] = useState(false);
    const [showInternalWalletModal, setShowInternalWalletModal] = useState(false);
    const [showInternalPotsModal, setShowInternalPotsModal] = useState(false);
    const [showExternalWalletModal, setShowExternalWalletModal] = useState(false);

    // Deposit state
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [showDepositInternalPotsModal, setShowDepositInternalPotsModal] = useState(false);
    const [showDepositInternalWalletModal, setShowDepositInternalWalletModal] = useState(false);
    const [showDepositExternalWalletModal, setShowDepositExternalWalletModal] = useState(false);
    const [showDepositExternalCardModal, setShowDepositExternalCardModal] = useState(false);


    // 🔹 Example Pots List
  const potsList = [
    { id: 1, name: "Hajj", balance: "25,000.90", img: hajjimg },
    { id: 2, name: "Car", balance: "50,000.90", img: carimg },
    { id: 3, name: "Home", balance: "2,50,000.90", img: Homeimg },
    { id: 4, name: "Vacation", balance: "70,500.90", img: aeroplaneimg },
    { id: 5, name: "Saving", balance: "60,000.90", img: potimg },
    { id: 6, name: "Education", balance: "26,000.90", img: eduactionimg },
  ];

function Externalwalletcheck(selected){
if(selected==="Wallet"){
  setShowExternalWalletModal(true)
}

}

function ExternalDepositwalletcheck(selected){
if(selected==="Wallet"){
  setShowDepositExternalWalletModal(true)
}
else if(selected==="Card"){
setShowDepositExternalCardModal(true)
}
}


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
                                    onChangeText={setGoal}    // isse directly iski value setgoal me arahi he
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
                                  <Text style={{color:"black",fontSize:10}}>{goal.slice(0,4)}</Text>{goal.slice(4,)}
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
                    <TouchableOpacity className="flex-1 border border-red-500 rounded-lg py-2 mr-2" onPress={()=>{
                        setShowWithdrawalModal(true)
                        setWithdrawalDepositCheck("Withdrawal")
                        }}>
                        <Text className="text-red-500 text-center font-medium">Withdrawal</Text>
                    </TouchableOpacity>
                    <TouchableOpacity className="flex-1 bg-green-500 rounded-lg py-2 ml-2" onPress={()=>{
                        setShowDepositModal(true)
                        setWithdrawalDepositCheck("Deposit")
                        }}>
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

              {/* Widthdrawal Modal */}

            <Modal
                transparent
                visible={showWithdrawalModal}
                animationType="fade"
                onRequestClose={() => setShowWithdrawalModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        {/* Header */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Withdrawal To</Text>
                            <TouchableOpacity onPress={() => setShowWithdrawalModal(false)}>
                                <Text style={styles.closeBtn}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Internal Section */}
                        <Text style={styles.sectionTitle}>Internal</Text>
                        <View style={styles.optionRow1}>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={[styles.option,{backgroundColor:InternalselectedIcon=== "Wallet"?"rgba(193, 153, 69, 0.3)'":null}]} onPress={()=>{setShowInternalWalletModal(true);setInternalSelectedIcon("Wallet")}}><Image source={wallet} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>Wallet</Text>
                            </View>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={[styles.option,{backgroundColor:InternalselectedIcon=== "Pots"?"rgba(193, 153, 69, 0.3)'":null}]} onPress={()=>{setShowInternalPotsModal(true);setInternalSelectedIcon("Pots")}}><Image source={potimg} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>Pots</Text>
                            </View>
                        </View>

                        {/* External Section */}
                        <Text style={styles.sectionTitle}>External</Text>
                        <View style={styles.optionRow}>
                            {icons2.map((Externalvalue,index)=>
                            <Pressable key={index} style={styles.optioncontainer} onPress={()=>{
                                  console.warn("muneeb");
                                  const selected = Externalvalue.Name;
                                  setExternalSelectedIcon(index);
                                  Externalwalletcheck(selected);

                            }}>
                            <View style={[styles.option,{backgroundColor:ExternalselectedIcon === index?"rgba(193, 153, 69, 0.3)":null}]} ><Image source={Externalvalue.img} style={styles.Image}/></View>
                            <Text style={styles.optionlable}>{Externalvalue.Name}</Text>
                            </Pressable>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>



            {/* Internal Wallet Modal */}       

 <Internalwallet
  visible={showInternalWalletModal} 
  onClose={() => setShowInternalWalletModal(false)} 
  pot={pot}
/>        

            {/* Internal Pots Modal */}

<Internalpot
  visible={showInternalPotsModal}
  onClose={() => setShowInternalPotsModal(false)}
  pot={pot}
  potsList={potsList}
/>


    {/* External Wallet Modal */}

<Externalwallet
  visible={showExternalWalletModal}
  onClose={() => setShowExternalWalletModal(false)}
  pot={pot}
/>


       {/* Deposit Modal */}

           <Modal
                transparent
                visible={showDepositModal}
                animationType="fade"
                onRequestClose={() => setShowDepositModal(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                         {/* Header  */}
                        <View style={styles.modalHeader}>
                            <Text style={styles.modalTitle}>Deposit To</Text>
                            <TouchableOpacity onPress={() => setShowDepositModal(false)}>
                                <Text style={styles.closeBtn}>✕</Text>
                            </TouchableOpacity>
                        </View>

                        {/* Internal Section */}
                        <Text style={styles.sectionTitle}>Internal</Text>
                        <View style={styles.optionRow1}>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={[styles.option,{backgroundColor:InternalselectedIcon=== "Wallet"?"rgba(193, 153, 69, 0.3)'":null}]} onPress={()=>{setShowDepositInternalWalletModal(true);setInternalSelectedIcon("Wallet")}}><Image source={wallet} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>Wallet</Text>
                            </View>
                            <View style={styles.optioncontainer}>
                            <TouchableOpacity style={[styles.option,{backgroundColor:InternalselectedIcon=== "Pots"?"rgba(193, 153, 69, 0.3)'":null}]} onPress={()=>{setShowDepositInternalPotsModal(true);setInternalSelectedIcon("Pots")}}><Image source={potimg} style={styles.Image}/></TouchableOpacity>
                            <Text style={styles.optionlable}>Pots</Text>
                            </View>
                        </View>

                        {/* External Section */}
                        <Text style={styles.sectionTitle}>External</Text>
                        <View style={styles.optionRow}>
                            {icons2.map((Externalvalue,index)=>
                            <Pressable key={index} style={styles.optioncontainer} onPress={()=>{
                                  console.warn("muneeb");
                                  const selected = Externalvalue.Name;
                                  setExternalSelectedIcon(index);
                                  ExternalDepositwalletcheck(selected);

                            }}>
                            <View style={[styles.option,{backgroundColor:ExternalselectedIcon === index?"rgba(193, 153, 69, 0.3)":null}]} ><Image source={Externalvalue.img} style={styles.Image}/></View>
                            <Text style={styles.optionlable}>{Externalvalue.Name}</Text>
                            </Pressable>
                            )}
                        </View>
                    </View>
                </View>
            </Modal>


            {/* Deposit Internal Wallet Modal */}       

 <DepositInternalwallet
  visible={showDepositInternalWalletModal} 
  onClose={() => setShowDepositInternalWalletModal(false)} 
  pot={pot}
/>        

            {/* Deposit Internal Pots Modal */}

<DepositInternalpot
  visible={showDepositInternalPotsModal}
  onClose={() => setShowDepositInternalPotsModal(false)}
  pot={pot}
  potsList={potsList}
/>


    {/* Deposit External Wallet Modal */}

<DepositExternalwallet
  visible={showDepositExternalWalletModal}
  onClose={() => setShowDepositExternalWalletModal(false)}
  pot={pot}
/>


    {/* Deposit External Card Modal */}

<DepositExternalCard
  visible={showDepositExternalCardModal}
  onClose={() => setShowDepositExternalCardModal(false)}
  pot={pot}
/>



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
  width: '90%',
  backgroundColor: '#fff',
  borderRadius: 12,
  padding: 20,
  // elevation: 10,       // Android shadow
  // shadowColor: "#000", // iOS shadow
  // shadowOpacity: 0.2,
  // shadowOffset: { width: 0, height: 2 },
  // shadowRadius: 6,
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
    color:"black"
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
    color:'black'
  },
   optionRow1: {
    flexDirection: 'row',
    marginBottom: 10,
    gap:40,
  },
  optionRow: {
    flexDirection: 'row',
    marginBottom: 10,
    // gap:40,
    justifyContent:"space-between"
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
fontWeight:400,
color:"black"
},


})



export default PotsDetails;
