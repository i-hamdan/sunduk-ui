import React, { useState, useRef, useContext, useMemo, useCallback } from 'react';
import {
  View,
  Image,
  TouchableOpacity,
  Text,
  TextInput,
  Pressable,
  Platform,
  ScrollView,
  Dimensions,
  StyleSheet,
  Alert,
  KeyboardAvoidingView,
  StatusBar,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, CommonActions, useFocusEffect } from '@react-navigation/native';
import { RFValue } from 'react-native-responsive-fontsize';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { verticalScale, scale, moderateScale } from 'react-native-size-matters';

// Images
import potimg from "../../assets/addpotimages/potimg.png";
import carimg from '../../assets/addpotimages/carimg.png';
import Homeimg from '../../assets/addpotimages/Homeimg.png';
import aeroplaneimg from '../../assets/addpotimages/aeroplaneimg.png';
import emergencyimg from '../../assets/addpotimages/emergencyimg.png';
import hajjimg from '../../assets/addpotimages/hajjimg.png';
import eduactionimg from '../../assets/addpotimages/eduactionimg.png';

// Icons
import { HugeiconsIcon } from '@hugeicons/react-native';
import {
  ArrowRight02Icon,
  ArrowLeft02Icon,
  Calendar03Icon,
  MessageQuestionIcon,
} from "@hugeicons/core-free-icons";
import { AppContext } from '../ContextApi';
import CommonHeader from "../../Allcomponents/Reuseble componenets/CommonHeader";

const { width } = Dimensions.get('window');

function AddPot({ route }) {
  const { BACKEND_URL } = useContext(AppContext);

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState(0);
  const [potName, setPotName] = useState('');
  const [potNameError, setPotNameError] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [amountError, setAmountError] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
  const [potData, setPotData] = useState([])

  const scrollViewRef = useRef(null);
  const navigation = useNavigation();

  const icons = [potimg, carimg, Homeimg, aeroplaneimg, emergencyimg, hajjimg, eduactionimg];
  const iconKeys = ["pot", "car", "home", "aeroplane", "emergency", "hajj", "education"];

  // Back button handler
  const { from } = route.params || {};
  const handleBack = () => {
      navigation.goBack();
  };

  // for status bar
  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);
  
      return () => clearTimeout(timeout);
    }, [])
  );


const Navigation = useNavigation();

  // Handle Pot Name Validation
  const handlePotNameChange = (text) => {
    setPotName(text);
    if (text.length>12) {
      setPotNameError("The maximum limit for this pot name is 12");
    } else {
      setPotNameError("");
    }
  };

  // Handle Amount Validation
  const handleAmountChange = (text) => {
    setTargetAmount(text);

    if (text.startsWith("0") && text.length > 1 && !text.startsWith("0.")) {
      setAmountError("Amount should not start with 0");
    }else if (text.startsWith("0")) {
      setAmountError("Amount should not start with '0'");
    } else if (text.startsWith(".")) {
      setAmountError("Amount should not start with '.'");
    } else if (text.startsWith(",")) {
      setAmountError("Amount should not start with ','");
    } else if (text.startsWith(" ")) {
      setAmountError("Amount should not start with 'space'");
    } else if (text.includes("-")) {
      setAmountError("Amount should not contain '-'");
    } else if (parseFloat(text) > 200000) {
      setAmountError("Amount cannot exceed 2,00,000");
    } else {
      setAmountError("");
    }
  };

  // Handle Date Picker
  const onChange = (event, selectedDate) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      if (selectedDate < today) {
        Alert.alert("Invalid Date", "Please select today or a future date.");
        return;
      }
      setDate(selectedDate);
      setIsDateSelected(true);
    }
  };

  // Form Validity
  const isFormValid = useMemo(() => {
    return (
      potName.trim() !== "" &&
      potNameError === "" &&
      targetAmount.trim() !== "" &&
      amountError === "" &&
      isDateSelected
    );
  }, [potName, potNameError, targetAmount, amountError, isDateSelected]);

  // Create Pot API
  const handleCreatePot = async () => {
    if (!isFormValid) {
      Alert.alert('Missing Fields', 'Please fix errors and fill all fields before creating a pot.');
      return;
    }

    try {
      const storedUser = await AsyncStorage.getItem('userData');
      const userData = storedUser ? JSON.parse(storedUser) : null;
      const uuid = userData?.uuid;

      if (!uuid) {
        Alert.alert("Error", "User UUID not found. Please login again.");
        return;
      }

      const res = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          requestType: "CREATE",
          subWalletName: potName,
          targetBalance: targetAmount,
          targetDate: date.toISOString().split("T")[0],
          uuid: uuid,
          icon: iconKeys[selectedIcon] || "pot",
        }),
      });

      const data = await res.json();

      console.log("Data:",data);

      if (res.ok) {
        // Fetch mainWalletId first
        let mainWalletId = data.mainWalletId;
        console.log(data)
        if (!mainWalletId) {
          try {
            const walletRes = await fetch(`${BACKEND_URL}/api/sunduk-service/wallet`, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                requestType: "FETCH_WALLET",
                uuid,
              }),
            });
            const walletData = await walletRes.json();
            console.log("Wallet Data:",walletData);
            setPotData(walletData);
            mainWalletId = walletData.mainWalletId;
          } catch (error) {
            console.error("Error fetching main wallet ID:", error);
          }
        }

        // Create complete pot object
        const newPot = {
          id: data.createdSubWalletId,
          name: potName,
          goal: parseFloat(targetAmount),
          saved: 0,
          created: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }),
          goalDate: date.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' }).replace(/,/g, '').replace(/  /g, ' '),
          img: icons[selectedIcon],
          mainWalletId: mainWalletId,
          balance: "0"
        };

        console.log("Created pot object:", newPot);

        Alert.alert("Pot Created", data.message, [
          {
            text: "OK",
            onPress: () => {
              navigation.navigate("PotsDetails", {
                pot1: newPot,
                potId: data.createdSubWalletId,
                fromAddPot: true,
                from: route.params?.from || 'default' // Pass the from parameter
              });
            },
          },
        ]);
      } else {
        Alert.alert("Error", data?.message || "Failed to create pot");
      }
    } catch (error) {
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };

  // Split icons into pages
  const groupIcons = (iconsArr) => {
    const pages = [];
    for (let i = 0; i < iconsArr.length; i += 8) {
      pages.push(iconsArr.slice(i, i + 8));
    }
    return pages;
  };

  const pages = groupIcons(icons);

  const handleArrowPress = () => {
    const nextPage = currentPage === 0 ? 1 : 0;
    setCurrentPage(nextPage);
    scrollViewRef.current?.scrollTo({ x: width * nextPage, animated: true });
  };

  const onScrollEnd = (e) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / width);
    setCurrentPage(page);
  };

  const formatDate = (date) => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December",
    ];
    return `${date.getDate()} ${months[date.getMonth()]} ${date.getFullYear()}`;
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 30 }}>
          {/* Header */}
<CommonHeader
  title=""
  alignLeft={true}   // title left aligned
  navigation={Navigation}   // no back button (same as your code)
  rightComponent={
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <TouchableOpacity>
        <HugeiconsIcon
          icon={MessageQuestionIcon}
          size={24}
          color="#C19945"
        />
      </TouchableOpacity>

    </View>
  }
/>
          <View style={styles.scrollContent}>
            <Text style={styles.heading}>Create Your Saving Pot</Text>
            <Text style={styles.subHeading}>Enter pot name, duration, amount, and icon to start saving.</Text>

            {/* Pot Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Pot Name</Text>
              
              <TextInput
                style={[styles.input, potNameError ? styles.errorBorder : null]}
                value={potName}
                onChangeText={handlePotNameChange}
                placeholder="Enter your pot name"
                placeholderTextColor="#C1994566"
                 maxLength={13}   //  This limits input to 12 characters
              />
              {potNameError ? <Text style={styles.errorText}>{potNameError}</Text> : null}
            </View>

            {/* Target Amount */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Target Amount</Text>
              
              <TextInput
                style={[styles.input, amountError ? styles.errorBorder : null]}
                value={targetAmount}
                onChangeText={handleAmountChange}
                placeholder="Enter your target amount"
                placeholderTextColor="#C1994566"
                keyboardType="numeric"
              />
              {amountError ? <Text style={styles.errorText}>{amountError}</Text> : null}
            </View>

            {/* Target Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Target Date</Text>
              <Pressable onPress={() => setShowPicker(true)}>
                <View style={styles.datePicker}>
                  <TextInput
                    editable={false}
                    style={[styles.dateText, !isDateSelected && styles.placeholderText]}
                    value={isDateSelected ? formatDate(date) : ""}
                    placeholder="Enter your target date"
                    placeholderTextColor="#C1994566"
                  />
                  <HugeiconsIcon icon={Calendar03Icon} color="#C19945" size={RFValue(24)} />
                </View>
              </Pressable>
              {showPicker && (
                <DateTimePicker
                  value={date}
                  mode="date"
                  display="default"
                  onChange={onChange}
                  minimumDate={new Date()} // restrict past dates
                />
              )}
            </View>

            {/* Choose Icon */}
            <View style={styles.chooseHeader}>
              <Text style={styles.label}>Choose an Icon</Text>
              {pages.length > 1 && (
                <View style={{ flexDirection: "row" }}>
                  <TouchableOpacity
                    onPress={() => handleArrowPress(-1)}
                    disabled={currentPage === 0}
                    style={{ marginRight: 10, opacity: currentPage === 0 ? 0.3 : 1 }}
                  >
                    <HugeiconsIcon icon={ArrowLeft02Icon} size={RFValue(26)} color="#C19945" strokeWidth={2.5} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => handleArrowPress(1)}
                    disabled={currentPage === pages.length - 1}
                    style={{ opacity: currentPage === pages.length - 1 ? 0.3 : 1 }}
                  >
                    <HugeiconsIcon icon={ArrowRight02Icon} size={RFValue(26)} color="#C19945" strokeWidth={2.5} />
                  </TouchableOpacity>
                </View>
              )}
            </View>

            {/* Icons */}
            <View style={styles.iconContainer}>
              <ScrollView
                ref={scrollViewRef}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                onMomentumScrollEnd={onScrollEnd}
              >
                {pages.map((page, pageIndex) => (
                  <View key={pageIndex} style={styles.iconPage}>
                    {page.map((icon, index) => (
                      <TouchableOpacity
                        key={index}
                        style={[
                          styles.iconWrapper,
                          selectedIcon === icons.indexOf(icon) && styles.selectedIconWrapper,
                        ]}
                        onPress={() => setSelectedIcon(icons.indexOf(icon))}
                      >
                        <Image source={icon} style={styles.iconImage} />
                      </TouchableOpacity>
                    ))}
                  </View>
                ))}
              </ScrollView>
            </View>

            {/* Submit */}
          {/* Submit Button */}
            <TouchableOpacity style={styles.button} onPress={handleCreatePot}>
              <Text style={styles.buttonText}>Create a Pot</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { alignItems: 'center', paddingHorizontal: moderateScale(16) },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
    marginTop: verticalScale(3),
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(13),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
    backgroundColor: "#fff",
  },
  heading: { fontSize: RFValue(24), fontWeight: '600', color: '#1A1C1E', textAlign: 'left', width: '100%', marginTop: moderateScale(8) },
  subHeading: { fontSize: RFValue(11), fontWeight: '400', color: '#6C7278', marginTop: 5, marginBottom: 20, textAlign: 'left', width: '100%' },
  inputGroup: { width: '100%', marginBottom: RFValue(10) },
  label: { fontSize: RFValue(14), color: '#000', fontWeight: '500' },
  input: {
    borderWidth: 1.5,
    borderRadius: RFValue(10),
    paddingHorizontal: RFValue(20),
    paddingVertical: RFValue(10),
    borderColor: '#C199454D',
    color: "#C19945",
    fontSize: RFValue(14),
    fontFamily: 'Poppins-Regular',
  },
  errorText: { color: "red", fontSize: RFValue(11), marginTop: 2 },
  errorBorder: { borderColor: "red" },
  datePicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RFValue(10),
    paddingHorizontal: RFValue(15),
    borderColor: '#C199454D',
    height: RFValue(45),
  },
  dateText: { color: '#C19945', fontSize: RFValue(14), flex: 1, fontFamily: 'Poppins-Regular' },
  placeholderText: { color: '#C1994566' },
  chooseHeader: { width: '100%', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: RFValue(25), marginBottom: RFValue(10) },
  iconContainer: { height: (width / 4 - 20) * 2 + 20, marginBottom: RFValue(15), width: RFValue(300) },
  iconPage: { width: width - 40, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'flex-start', gap: 15 },
  iconWrapper: { width: width / 4 - 25, height: width / 4 - 25, alignItems: 'center', justifyContent: 'center', borderRadius: 50, borderWidth: 2, borderColor: 'transparent' },
  selectedIconWrapper: { borderColor: 'rgba(193, 153, 69, 0.2)', backgroundColor: 'rgba(193, 153, 69, 0.1)' },
  iconImage: { width: '70%', height: '70%', resizeMode: 'contain' },
  button: { backgroundColor: '#C19945', height: RFValue(48), borderRadius: RFValue(10), justifyContent: 'center', alignItems: 'center', width: '100%' },
  buttonDisabled: { backgroundColor: '#C199454D' },
  buttonText: { color: '#fff', fontWeight: '500', fontSize: RFValue(14) },
});

export default AddPot;
