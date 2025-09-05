import React, { createContext, useState, useContext, useEffect } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  Pressable,
  Modal,
} from "react-native";
import DeleteImg from "../assets/addpotimages/delete.png";
import Failedimg from "../assets/addpotimages/Failed-removebg-preview.png";
import Successfull from "../assets/addpotimages/successfull.png";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  NoteIcon,
  Share08Icon,
  ArrowUp02Icon,
  ArrowDown02Icon,
} from "@hugeicons/core-free-icons";
import AsyncStorage from '@react-native-async-storage/async-storage';

const AppContext = createContext();
const { width, height } = Dimensions.get("window");

const AppProvider = (props) => {
  const [userData, setUserData] = useState(null);
  const [WithdrawalDepositCheck, setWithdrawalDepositCheck] = useState(null);
  const [walletBalance, setWalletBalance] = useState(0);
  const [pots, setPots] = useState([]);

  // 🔹 Global modal states
  const [successVisible, setSuccessVisible] = useState(false);
  const [failedVisible, setFailedVisible] = useState(false);
  const [modalData, setModalData] = useState(null);
  const [selectedToPot, setSelectedToPot] = useState(null);
  // delete
  const [deleteVisible, setDeleteVisible] = useState(false); 
const [deleteSuccessVisible, setDeleteSuccessVisible] = useState(false);
const [deleteFailedVisible, setDeleteFailedVisible] = useState(false);

  // 🔹 Global functions to trigger modals
  const showSuccess = (data, pot) => {
    setModalData(data);
    setSelectedToPot(pot);
    setSuccessVisible(true);
  };

  const showFailed = (data, pot) => {
    setModalData(data);
    setSelectedToPot(pot);
    setFailedVisible(true);
  };

  const showDelete = (data) => {
    setModalData(data);
    setDeleteVisible(true);
  };

  // Show delete success
const showDeleteSuccess = (data) => {
  setModalData(data);
  setDeleteSuccessVisible(true);
};

  // Show delete Failed
const showDeleteFailed = (data) => {
  setModalData(data);
  setDeleteFailedVisible(true);
};


  const hideSuccess = () => {
    setSuccessVisible(false);
    resetForm();
  };

  const hideFailed = () => {
    setFailedVisible(false);
    resetForm();
  };

  const hideDelete = () => {
    setDeleteVisible(false);
    setModalData(null);
  };

  const hideDeleteSuccess = () => {
  setDeleteSuccessVisible(false);
  setModalData(null);
  if (modalData?.onDone) {
    modalData.onDone(); // optional navigation callback
  }
};

  const hideDeleteFailed = () => {
  setDeleteFailedVisible(false);
  setModalData(null);
  if (modalData?.onDone) {
    modalData.onDone(); // optional navigation callback
  }
};

  const resetForm = () => {
    modalData?.setAmount?.("");
    modalData?.setRemark?.("");
    modalData?.setExternalAccount?.("");
  };

   
  // Load user data from AsyncStorage on app start
  useEffect(() => {
    // Load saved user on app start
    AsyncStorage.getItem('userdata').then(storedUser => {
      if (storedUser) setUserData(JSON.parse(storedUser));
    });
  }, []);

  const saveUserData = async (data) => {
    setUserData(data);
    await AsyncStorage.setItem('userdata', JSON.stringify(data));
  };

  // 🔹 Success Modal
  const Success = () => (
    <Modal transparent visible={successVisible} animationType="slide">
      <Pressable style={styles.overlay} onPress={hideSuccess}>
        {modalData && (
          <Pressable style={styles.container}>
            <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Successfull} />
            </View>

            <Text style={styles.title}>Transfer Successful</Text>
            <Text style={styles.dateText}>{modalData?.date}</Text>

            {/* User Box */}
            <View style={styles.userinfo}>
              <View style={styles.userBox}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={styles.userboximgcontain}>
                    <Image
                      source={
                        selectedToPot?.img
                          ? selectedToPot.img
                          : modalData?.img
                          ? modalData.img
                          : require("../assets/addpotimages/merchantlogo.png")
                      }
                      style={styles.avatar}
                    />
                  </View>
                  <View>
                    <Text style={styles.userName}>
                      {selectedToPot
                        ? selectedToPot.name
                        : modalData?.name
                        ? modalData.name
                        : ""}
                    </Text>
                    <Text style={styles.userId}>
                      {modalData?.walletId?.slice(0, 10)}
                      {modalData?.walletId ? "..." : ""}
                    </Text>
                  </View>
                </View>

                  <View>
                    <Text style={styles.amountLabel}>Amount</Text>
                    <View style={styles.amountRow}>
                      <Text style={styles.currencyText}>
                        {modalData?.amount ? "AED" : ""}
                      </Text>
                      <View style={styles.amountValueRow}>
                        <Text style={styles.amountText}>
                          {modalData?.amount ? String(modalData.amount).slice(0, 8) : ""}
                        </Text>
                        {modalData?.amount && (
                          <HugeiconsIcon
                            icon={
                              WithdrawalDepositCheck === "Withdrawal"
                                ? ArrowUp02Icon
                                : ArrowDown02Icon
                            }
                            size={22}
                            color={
                              WithdrawalDepositCheck === "Withdrawal"
                                ? "red"
                                : "green"
                            }
                            style={styles.amountIcon}
                          />
                        )}
                      </View>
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
                <Text style={{ fontSize: 30 }}>|</Text>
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
            <TouchableOpacity style={styles.doneBtn} onPress={hideSuccess}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

  // 🔹 Failed Modal
  const Failed = () => (
    <Modal transparent visible={failedVisible} animationType="slide">
      <Pressable style={styles.overlay} onPress={hideFailed}>
        {modalData && (
          <Pressable style={styles.container}>
            <View style={styles.iconWrapper}>
              <Image style={styles.Image} source={Failedimg} />
            </View>

            <Text style={styles.title}>Transfer Failed</Text>
            <Text style={styles.dateText}>{modalData?.date}</Text>

            {/* User Box */}
            <View style={styles.userinfo}>
              <View style={styles.userBox}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={styles.userboximgcontain}>
                    <Image
                      source={
                        selectedToPot?.img
                          ? selectedToPot.img
                          : modalData?.img
                          ? modalData.img
                          : require("../assets/addpotimages/merchantlogo.png")
                      }
                      style={styles.avatar}
                    />
                  </View>
                  <View>
                    <Text style={styles.userName}>
                      {selectedToPot
                        ? selectedToPot.name
                        : modalData?.name
                        ? modalData.name
                        : ""}
                    </Text>
                    <Text style={styles.userId}>
                      {modalData?.walletId?.slice(0, 10)}
                      {modalData?.walletId ? "..." : ""}
                    </Text>
                  </View>
                </View>

                <View>
                  <Text style={styles.amountLabel}>Amount</Text>
                  <View style={styles.amountRow}>
                    <Text style={styles.currencyText}>
                      {modalData?.amount ? "AED" : ""}
                    </Text>
                    <View style={styles.amountValueRow}>
                      <Text style={styles.amountText}>
                        {modalData?.amount ? String(modalData.amount).slice(0, 8) : ""}
                      </Text>
                      {modalData?.amount && (
                        <HugeiconsIcon
                          icon={
                            WithdrawalDepositCheck === "Withdrawal"
                              ? ArrowUp02Icon
                              : ArrowDown02Icon
                          }
                          size={22}
                          color={
                            WithdrawalDepositCheck === "Withdrawal"
                              ? "red"
                              : "green"
                          }
                          style={styles.amountIcon}
                        />
                      )}
                    </View>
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
                <Text style={{ fontSize: 30 }}>|</Text>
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
            <TouchableOpacity style={styles.doneBtn} onPress={hideFailed}>
              <Text style={styles.doneBtnText}>Done</Text>
            </TouchableOpacity>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );


  // 🔹 Delete Modal
  const DeleteModal = () => (
    <Modal transparent visible={deleteVisible} animationType="slide">
      <Pressable style={deleteModalStyles.overlay} onPress={hideDelete}>
        {modalData && (
          <Pressable style={deleteModalStyles.container}>
            <Image source={DeleteImg} style={deleteModalStyles.Image} />
            <View>
            <Text style={[deleteModalStyles.title,{marginBottom:0}]}>Are you sure you want</Text>
            <Text style={deleteModalStyles.title}>to delete?</Text>
            </View>

            {/* Info box */}
            <View style={deleteModalStyles.userinfo}>
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <View style={deleteModalStyles.userboximgcontain}>
                    <Image
                      source={modalData?.img}
                      style={deleteModalStyles.avatar}
                    />
                  </View>
                  <View>
                    <Text style={deleteModalStyles.userName}>{modalData?.name}</Text>
                    <Text style={deleteModalStyles.userId}>
                      {modalData?.id?.slice(0, 10)}
                      {modalData?.id ? "..." : ""}
                    </Text>
                  </View>
                </View>
                <View>
                <Text style={{fontWeight: "700",color:"#777"}}>Amount</Text>
                <Text style={{ fontWeight: "700", color: "black" }}>
                  AED <Text style={{ fontWeight: "700", color: "#C19945" }}>{modalData?.amount ? String(modalData.amount).slice(0, 8) : "00"}</Text>
                </Text>
                </View>

            </View>

            {/* Action buttons */}
            <View style={deleteModalStyles.buttonsRow}>
              <TouchableOpacity
                style={[deleteModalStyles.doneBtnNO,]}
                onPress={hideDelete}
              >
                <Text style={deleteModalStyles.doneBtnTextNO}>No</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[deleteModalStyles.doneBtnYES,]}
                onPress={() => {
                  if (modalData?.onConfirm) modalData.onConfirm(); // 👈 run delete callback
                  hideDelete();
                }}
              >
                <Text style={deleteModalStyles.doneBtnTextYES}>Yes</Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        )}
      </Pressable>
    </Modal>
  );

// 🔹 Delete Success Modal
const DeleteSuccess = () => (
  <Modal transparent visible={deleteSuccessVisible} animationType="slide">
    <Pressable style={deleteSuccessStyles.overlay} onPress={hideDeleteSuccess}>
      {modalData && (
        <Pressable style={deleteSuccessStyles.container}>
          {/* Success Icon */}
          <Image source={Successfull} style={deleteSuccessStyles.Image} />

          {/* Title */}
          <Text style={deleteSuccessStyles.title}>Deleted Successfully</Text>
          <Text style={deleteSuccessStyles.subtitle1}>
            Your selected Pot has been deleted
          </Text>
          <Text style={deleteSuccessStyles.subtitle2}>
            successfully from the system.
          </Text>

          {/* Info Box */}
          <View style={deleteSuccessStyles.userinfo}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={deleteSuccessStyles.userboximgcontain}>
                <Image
                  source={modalData?.img}
                  style={deleteSuccessStyles.avatar}
                />
              </View>
              <View>
                <Text style={deleteSuccessStyles.userName}>{modalData?.name}</Text>
                <Text style={deleteSuccessStyles.userId}>
                  {modalData?.id?.slice(0, 10)}
                  {modalData?.id ? "..." : ""}
                </Text>
              </View>
            </View>

            <View>
              <Text style={{ fontWeight: "700", color: "#777" }}>Amount</Text>
              <Text style={{ fontWeight: "700", color: "black" }}>
                AED{" "}
                <Text style={{ fontWeight: "700", color: "#C19945" }}>
                  {modalData?.amount
                    ? String(modalData.amount).slice(0, 8)
                    : "0.00"}
                </Text>
              </Text>
            </View>
          </View>

          {/* Done Button */}
          <TouchableOpacity
            style={deleteSuccessStyles.doneBtn}
            onPress={hideDeleteSuccess}
          >
            <Text style={deleteSuccessStyles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      )}
    </Pressable>
  </Modal>
);


// 🔹 Delete Failed Modal
const DeleteFailed = () => (
  <Modal transparent visible={deleteFailedVisible} animationType="slide">
    <Pressable style={deleteSuccessStyles.overlay} onPress={hideDeleteFailed}>
      {modalData && (
        <Pressable style={deleteSuccessStyles.container}>
          {/* Failed Icon */}
          <Image source={Failedimg} style={deleteSuccessStyles.Image} />

          {/* Title */}
          <Text style={deleteSuccessStyles.title}>Deletion Failed</Text>
          <Text style={deleteSuccessStyles.subtitle1}>
            Because it still contains a balance. Please
          </Text>
          <Text style={deleteSuccessStyles.subtitle2}>
            transfer or withdraw the fund first.
          </Text>

          {/* Info Box */}
          <View style={deleteSuccessStyles.userinfo}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <View style={deleteSuccessStyles.userboximgcontain}>
                <Image source={modalData?.img} style={deleteSuccessStyles.avatar} />
              </View>
              <View>
                <Text style={deleteSuccessStyles.userName}>{modalData?.name}</Text>
                <Text style={deleteSuccessStyles.userId}>
                  {modalData?.id?.slice(0, 10)}
                  {modalData?.id ? "..." : ""}
                </Text>
              </View>
            </View>

            <View>
              <Text style={{ fontWeight: "700", color: "#777" }}>Amount</Text>
              <Text style={{ fontWeight: "700", color: "black" }}>
                AED{" "}
                <Text style={{ fontWeight: "700", color: "#C19945" }}>
                  {modalData?.amount ? String(modalData.amount).slice(0, 8) : "0.00"}
                </Text>
              </Text>
            </View>
          </View>

          {/* Done Button */}
          <TouchableOpacity
            style={deleteSuccessStyles.doneBtn}
            onPress={hideDeleteFailed}
          >
            <Text style={deleteSuccessStyles.doneBtnText}>Done</Text>
          </TouchableOpacity>
        </Pressable>
      )}
    </Pressable>
  </Modal>
);



  return (
    <AppContext.Provider
      value={{
        userData,
        setUserData: saveUserData, // use saveUserData to also save to AsyncStorage
        walletBalance,
        setWalletBalance,
        pots,
        setPots,
        WithdrawalDepositCheck,
        setWithdrawalDepositCheck,
        showSuccess,
        showFailed,
        showDelete,
        showDeleteSuccess,
        showDeleteFailed,
      }}
    >
      {props.children}
      {/* Global Modals */}
  {/*{props.children} → renders your app UI normally.<Success /> <Failed /> <DeleteModal /> → ensures your modals are always present in the background, waiting to be shown.If you don’t include them here, then even if you call showSuccess() or showDelete(), React won’t render anything because the modal components aren’t mounted in the tree. */}
{successVisible && <Success />}
{failedVisible && <Failed />}
{deleteVisible && <DeleteModal />}
{deleteSuccessVisible && <DeleteSuccess />}
{deleteFailedVisible && <DeleteFailed />}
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
    paddingBottom: 25,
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
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderColor: "rgba(193,153,69,0.5)",
  },
  userinfo: {
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 10,
  },
  avatar: { width: 40, height: 40 },
  userName: { fontWeight: "700", fontSize: 20, color: "black" },
  userId: { fontSize: 12, color: "#777" },
  amountLabel: {
    fontSize: 12,
    color: "#777",
    textAlign: "left",
    marginRight: 10,
  },
  actionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "85%",
    height: 50,
    borderTopWidth: 0.5,
    borderColor: "rgba(193,153,69,0.5)",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 10,
    flexDirection: "row",
    justifyContent: "center",
    gap: 4,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
    color: "black",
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
  Image: { width: 80, height: 80, resizeMode: "contain" },
  iconcontainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 35,
    height: 35,
    borderRadius: 50,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: 55,
    height: 55,
    borderRadius: 50,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: 6,
  },
  amountRow: {
  flexDirection: "row",
  alignItems: "flex-end",
},
currencyText: {
  fontSize: 12,
  color: "black",
},
amountValueRow: {
  flexDirection: "row",
  alignItems: "center",
},
amountText: {
  fontSize: 22,
  color: "#C19945",
  fontWeight: "600",
},
amountIcon: {
  marginLeft: 2,
},
});

// delete stylesheet
const deleteModalStyles = StyleSheet.create({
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
    padding:10,
    paddingBottom: 25,
  },
  Image: { 
    width: 80, 
    height: 80, 
    resizeMode: "contain", 
    marginBottom: 10 
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#222",
    marginBottom: 12,
    textAlign: "center",
  },
  userinfo: {
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: 20,
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },

  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: 55,
    height: 55,
    borderRadius: 50,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: 6,
  },
  avatar: { 
    width: 40, 
    height: 40 
  },
  userName: { 
    fontWeight: "700", 
    fontSize: 18, 
    color: "black" 

  },
  userId: { 
    fontSize: 12, 
    color: "#777" 

  },
  doneBtnNO: {
    backgroundColor: "red",
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    width:"30%"
  },
    doneBtnYES: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
    borderWidth:2, 
    borderColor:"#0A8E0E",
    width:"30%"
  },
  doneBtnTextNO: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
    textAlign:"center",
  },
    doneBtnTextYES: {
    color: "#0A8E0E",
    fontSize: 16,
    fontWeight: "700",
    textAlign:"center",
  },
  buttonsRow: {
  flexDirection: "row",
  marginTop: 10,
  width:"90%",
  gap:25,
},
});

const deleteSuccessStyles = StyleSheet.create({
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
    padding: 20,
    paddingBottom: 25,
  },
  Image: {
    width: 80,
    height: 80,
    resizeMode: "contain",
    marginBottom: 10,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#000",
    marginBottom: 6,
    textAlign: "center",
  },
  subtitle1: {
    fontSize: 16,
    color: "#555",
    textAlign: "center",
  },
    subtitle2: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
    textAlign: "center",
  },
  userinfo: {
    borderWidth: 1,
    borderColor: "rgba(193,153,69,0.5)",
    marginBottom: 20,
    borderRadius: 10,
    padding: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
  },
  userboximgcontain: {
    alignItems: "center",
    justifyContent: "center",
    width: 55,
    height: 55,
    borderRadius: 50,
    backgroundColor: "rgba(193, 153, 69, 0.4)",
    marginRight: 6,
  },
  avatar: {
    width: 40,
    height: 40,
  },
  userName: {
    fontWeight: "700",
    fontSize: 18,
    color: "black",
  },
  userId: {
    fontSize: 12,
    color: "#777",
  },
  doneBtn: {
    backgroundColor: "#C19945",
    width: "90%",
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  doneBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});



export { AppContext, AppProvider };
