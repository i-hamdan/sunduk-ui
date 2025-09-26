import React, { useState, useRef, useContext, useCallback } from 'react';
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
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { RFValue } from 'react-native-responsive-fontsize';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { verticalScale, scale } from 'react-native-size-matters';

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
import { CommonActions } from '@react-navigation/native';
import { AppContext } from '../ContextApi';
import { moderateScale } from 'react-native-size-matters';

const { width } = Dimensions.get('window');

function AddPot({route}) {

const {BACKEND_URL}=useContext(AppContext)

  const [date, setDate] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [isDateSelected, setIsDateSelected] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState(0);
  const [potName, setPotName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentPage, setCurrentPage] = useState(0);
 
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();

  // Icon list with keys for backend
  const icons = [potimg, carimg, Homeimg, aeroplaneimg, emergencyimg, hajjimg, eduactionimg,];
  const iconKeys = ["pot", "car", "home", "aeroplane", "emergency", "hajj", "education"];

// Handle Go Back
  const { from } = route.params || {};
  console.log("User came from:", from);

  const handleBack = () => {
  if (from === "HomeScreen") {
    navigation.dispatch(
      CommonActions.reset({
        index: 0, 
        routes: [
          {
            name: "MainTabs", 
            params: {
              screen: "HomeScreen", 
            },
          },
        ],
      })
    );
  } else {
    navigation.goBack(); 
  }
};

  useFocusEffect(
    useCallback(() => {
      const timeout = setTimeout(() => {
        StatusBar.setBarStyle('dark-content', true);             // Use the second argument true to force update on Android.
        StatusBar.setBackgroundColor('#ffffff', true);
      }, 50);
  
      return () => clearTimeout(timeout);
    }, [])
  );

  
  const onChange = (event, selectedDate) => {
    setShowPicker(Platform.OS === 'ios');
    if (selectedDate) {
      setDate(selectedDate);
      setIsDateSelected(true); // Mark that user has selected a date
    }
  };

  // ---------------------------
  // Create Pot Logic (From Component 2)
  // ---------------------------
  const handleCreatePot = async () => {
    if (!potName.trim() || !targetAmount.trim() || !isDateSelected) {
      Alert.alert('Missing Fields', 'Please fill all fields before creating a pot.');
      return;
    }
  
    try {
      // Get UUID from AsyncStorage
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
      console.log("Create Pot Response:", data);
  
      if (res.ok) {
        // Show alert first
        Alert.alert(
          "Pot Created",
          "Your saving pot has been created successfully!",
          [
            {
              text: "OK",
              onPress: () => {
                // Navigate to PotsMain after user clicks OK
                navigation.reset({
                  index: 0,
                  routes: [{ name: "PotsMain" }],
                });
              },
            },
          ]
        );
      } else {
        Alert.alert("Error", data?.message || "Failed to create pot");
      }
    } catch (error) {
      console.error("Create Pot Error:", error);
      Alert.alert("Error", "Something went wrong. Please try again.");
    }
  };
  
  

  // Split icons into pages for horizontal scrolling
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
      "July", "August", "September", "October", "November", "December"
    ];
  
    const day = date.getDate();
    const month = months[date.getMonth()];
    const year = date.getFullYear();
  
    return `${day} ${month} ${year}`;
  };

  // ---------------------------
  // UI (From Component 1)
  // ---------------------------
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 30 }}>
          {/* Header */}
                <View style={styles.header}>
                  <TouchableOpacity onPress={handleBack}>
                    <HugeiconsIcon icon={ArrowLeft02Icon} size={25} color="#000" />
                  </TouchableOpacity>
                  <TouchableOpacity>
                    <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="rgba(193,153,69,0.8)" />
                  </TouchableOpacity>
                </View>

          <View style={styles.scrollContent}>
            {/* Heading */}
            <Text style={styles.heading}>Create Your Saving Pot</Text>
            <Text style={styles.subHeading}>
              Enter pot name, duration, amount, and icon to start saving.
            </Text>

            {/* Pot Name */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Pot Name</Text>
              <TextInput
                style={styles.input}
                value={potName}
                onChangeText={setPotName}
                placeholder="Enter your pot name"
                placeholderTextColor="#C1994566"
                disableFullscreenUI={true}
              />
            </View>

            {/* Target Amount */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Target Amount</Text>
              <TextInput
                style={styles.input}
                value={targetAmount}
                onChangeText={setTargetAmount}
                placeholder="Enter your target amount"
                placeholderTextColor="#C1994566"
                keyboardType="numeric"
                disableFullscreenUI={true}
              />
            </View>

            {/* Target Date */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Target Date</Text>
              <Pressable onPress={() => setShowPicker(true)}>
                <View style={styles.datePicker}>
                  {/* <TextInput
                    editable={false}
                    style={[styles.dateText, !isDateSelected && styles.placeholderText]}
                    value={
                      isDateSelected
    ? date.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    : ""

                    }
                    placeholder="Select your target date"
                    placeholderTextColor="#C1994566"
                  /> */}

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
                />
              )}
            </View>

            {/* Choose Icon Header */}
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

            {/* Icons Display */}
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
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: moderateScale(16),
  },
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: verticalScale(8),
    marginTop: verticalScale(3),
    backgroundColor: "#fff",
    paddingHorizontal: scale(6),
    paddingVertical: verticalScale(13),
    shadowColor: "gray",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 8,
  },
  heading: {
    fontSize: RFValue(24),
    fontWeight: '600',
    color: '#1A1C1E',
    textAlign: 'left',
    width: '100%',
    marginTop: moderateScale(8),
  },
  subHeading: {
    fontSize: RFValue(11),
    fontWeight: '400',
    color: '#6C7278',
    marginTop: 5,
    marginBottom: 20,
    textAlign: 'left',
    width: '100%',
  },
  inputGroup: {
    width: '100%',
    marginBottom: RFValue(10),
  },
  label: {
    fontSize: RFValue(14),
    color: '#000',
    fontWeight: '500',
  },
  input: {
    borderWidth: 1.5,
    borderRadius: RFValue(10),
    paddingHorizontal: RFValue(20),
    paddingVertical: RFValue(10),
    borderColor: '#C199454D',
    color: "#C19945",
    fontSize: RFValue(14),
    fontFamily: 'Poppins-Regular',
    alignItems:'center',
    paddingBottom: RFValue(5)
  },
  datePicker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: RFValue(10),
    paddingHorizontal: RFValue(15),
    borderColor: '#C199454D',
    height: RFValue(45),
    fontSize: RFValue(14)
  },
  dateText: {
    color: '#C19945',
    fontSize: RFValue(14),
    flex: 1,
    fontFamily: 'Poppins-Regular',
    paddingBottom: RFValue(5)
  },
  placeholderText: {
    color: '#C1994566',
  },
  chooseHeader: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: RFValue(25),
    marginBottom: RFValue(10),
  },
  iconContainer: {
    height: (width / 4 - 20) * 2 + 20,
    width: '100%',
    marginBottom: RFValue(15),
    // marginLeft: RFValue(24)
    width: RFValue(300)
  },
  iconPage: {
    width: width - 40,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 15,
  },
  iconWrapper: {
    width: width / 4 - 25,
    height: width / 4 - 25,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 50,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  selectedIconWrapper: {
    borderColor: 'rgba(193, 153, 69, 0.2)',
    backgroundColor: 'rgba(193, 153, 69, 0.1)',
  },
  iconImage: { width: '70%', height: '70%', resizeMode: 'contain' },
  button: {
    backgroundColor: '#C19945',
    height: RFValue(48),
    borderRadius: RFValue(10),
    justifyContent: 'center',
    alignItems: 'center',
    width: '100%',
    // marginTop: RFValue(2),
  },
  buttonText: {
    color: '#fff',
    fontWeight: '500',
    fontSize: RFValue(14),
  },
});

export default AddPot;