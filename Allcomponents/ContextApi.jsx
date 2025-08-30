import React, { createContext, useState, useContext } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet,Dimensions,ScrollView, Pressable,Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native';
// Images
import Failedimg from "../assets/addpotimages/Failed-removebg-preview.png";
import Successfull from "../assets/addpotimages/successfull.png";
import { HugeiconsIcon } from '@hugeicons/react-native';
import {NoteIcon,Share08Icon,ArrowUp02Icon,ArrowDown02Icon} from "@hugeicons/core-free-icons";

const AppContext = createContext();

const { width, height } = Dimensions.get("window");

const AppProvider = (props) => {

  const [userData, setUserData] = useState(null);
  const [WithdrawalDepositCheck, setWithdrawalDepositCheck] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [pots, setPots] = useState([]);

  // Success

const Success = ({ visible, onClose, data,pot,selectedToPot }) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={()=>{
            onClose()
            data.setAmount("")
            data.setRemark("")
            data.setExternalAccount?data.setExternalAccount(""):null
      }}>
        <Pressable style={styles.container}>
          {/* Success Icon */}
          <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Successfull}/>
          </View>

          {/* Title */}
          <Text style={styles.title}>Transfer Successful</Text>

          {/* Date/Time */}
          <Text style={styles.dateText}>{data?.date}</Text>

          {/* User Box */}
           <View style={styles.userinfo}>
          <View style={styles.userBox}>
            <View style={{ flexDirection: "row", alignItems: "center"}}>
              <View style={styles.userboximgcontain}>  
              <Image
                source={selectedToPot?selectedToPot.img:data.img?data.img:""}
                style={styles.avatar}
              />
              </View>
              <View>
                <Text style={styles.userName}>{selectedToPot?selectedToPot.name:data.name?data.name:""}</Text>
                <Text style={styles.userId}>{data?.walletId}</Text>
              </View>
            </View>
            <View style={{justifyContent:'center',alignItems:"center"}}>
              <Text style={styles.amountLabel}>Amount</Text>
              <View style={styles.amountValue}>
                <Text style={styles.currency}>{data?.amount}</Text>
                { data?.amount && <HugeiconsIcon
                    icon={WithdrawalDepositCheck==="Withdrawal"?ArrowUp02Icon:ArrowDown02Icon}
                    size={22}
                    color={WithdrawalDepositCheck==="Withdrawal"?"red":"green"}
                    style={{ marginLeft: 4 }}
                    />}
                </View>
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
            data.setAmount("")
            data.setRemark("")
          }}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

  // Failed
  
 const Failed = ({ visible, onClose, data,pot,selectedToPot }) => {
  return (
    <Modal
      transparent
      visible={visible}
      animationType="fade"
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={()=>{
            onClose()
            data.setAmount("")
            data.setRemark("")
      }}>
        <Pressable style={styles.container}>
          {/* Success Icon */}
          <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Failedimg}/>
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
                source={selectedToPot?selectedToPot.img:data.img?data.img:""}
                style={styles.avatar}
              />
              </View>
              <View>
                <Text style={styles.userName}>{selectedToPot?selectedToPot.name:data.name?data.name:""}</Text>
                <Text style={styles.userId}>{data?.walletId}</Text>
              </View>
            </View>
            <View style={{justifyContent:'center',alignItems:"center"}}>
              <Text style={styles.amountLabel}>Amount</Text>
              <View style={styles.amountValue}>
                <Text style={styles.currency}>{data?.amount}</Text>
                { data?.amount && <HugeiconsIcon
                    icon={WithdrawalDepositCheck==="Withdrawal"?ArrowUp02Icon:ArrowDown02Icon}
                    size={22}
                    color={WithdrawalDepositCheck==="Withdrawal"?"red":"green"}
                    style={{ marginLeft: 4 }}
                    />}
                </View>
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
            <Text style={{fontSize:30,color:"black"}}>|</Text>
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
            data.setAmount("")
            data.setRemark("")
          }}>
            <Text style={styles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      </Pressable>
    </Modal>
  );
};


  return (
    <AppContext.Provider value={{userData, setUserData,walletBalance, setWalletBalance,pots, setPots,Success,Failed,setWithdrawalDepositCheck}}>
      {props.children}
    </AppContext.Provider>
  );
};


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
    alignItems: "center",
    padding: 22,
    paddingBottom:25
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
    paddingVertical:10,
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
    justifyContent:"center",
    alignItems:"center",
    flexDirection:"row",
  },
  currency: {
    fontSize: 20,
    fontWeight: "700",
    color: "#C19945",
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
},

});



export { AppContext, AppProvider };