import React, { useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { ProgressBar } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { HugeiconsIcon } from '@hugeicons/react-native';
import { ArrowUp02Icon, ArrowDown02Icon,ArrowUpRight03Icon,MessageQuestionIcon,ArrowLeft02Icon,Settings01Icon,ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { useNavigation } from '@react-navigation/native';

// Images
import potimg from "../assets/addpotimages/potimg.png";
import carimg from '../assets/addpotimages/carimg.png';
import Homeimg from '../assets/addpotimages/Homeimg.png';
import aeroplaneimg from '../assets/addpotimages/aeroplaneimg.png';
import emergencyimg from '../assets/addpotimages/emergencyimg.png';
import hajjimg from '../assets/addpotimages/hajjimg.png';
import eduactionimg from '../assets/addpotimages/eduactionimg.png';

const { width } = Dimensions.get('window')            // isse puri screen ki width ka size ajata he

const Pot= function () {
  const [currentPage, setCurrentPage] = useState(0);
  const scrollViewRef = useRef(null);
  const navigation = useNavigation();

  // Dummy Pots data
  const pots = [
    { id: 1, name: "Vacation",  img: aeroplaneimg, saved: "AED 112500", goal:"AED 150000", progress: 0.75 },
    { id: 2, name: "Car",       img: carimg,       saved: "AED 50000",  goal:"AED 50000", progress: 0.1 },
    { id: 3, name: "Home",      img: Homeimg,      saved: "AED 20000", goal: "AED 100000", progress: 0.2 },
    { id: 4, name: "Emergency", img: emergencyimg, saved: "AED 1000", goal: "AED 20000", progress: 0.05 },
    { id: 5, name: "Hajj",      img: hajjimg,      saved: "AED 3000", goal: "AED 10000", progress: 0.3 },
    { id: 6, name: "Education", img: eduactionimg, saved: "AED 7000", goal: "AED 50000", progress: 0.14 },
    { id: 7, name: "Education", img: eduactionimg, saved: "AED 7000", goal: "AED 50000", progress: 0.14 },
  ];

  // 1 page me 3 pots + 1 Add Pot
  const groupPots = (arr) => {
    const pages = [];                               // sabhi pages ko store karne ke liye ek khali array banaya
    for (let i = 0; i < arr.length; i += 3) {       // Ye loop i ko 3–3 karke aage badhata hai.Matlab pehle i = 0, fir i = 3, fir i = 6 … aise chalti hai.
      const chunk = arr.slice(i, i + 3);            // slice(start, end) array ka part (sub-array) nikalta hai.i se start karega aur (i + 3) se pehle tak lega.Matlab ek baar me 3 items nikal lega.
      if (chunk.length < 3) {  
        while (chunk.length < 3) chunk.push(null);  // isme sabse pehle ye check karega ki chuck ki length 3 se smaller he agar he to iske andar ka while loop chalega jab iski length 3 nahi ho jati aur Agar last group me 3 se kam items hue, to usko null se fill kar dega.
        console.log(chunk,'this is chunk')
      }
      chunk.push("ADD_POT"); // har chunk ke last me Add Pot aayga
      pages.push(chunk);
    }
    return pages;
  };

  const pages = groupPots(pots);
console.log(pages,'muneeb ur rehman');

  const onScrollEnd = (e) => {
    const page = Math.round(e.nativeEvent.contentOffset.x / (width - 40));  // Ye batata hai ki ScrollView kitna x-axis par scroll ho chuka hai (horizontal offset).
    console.log(page,'onscrollEndpage');
    setCurrentPage(page);
  };

  const handleArrowPress = (dir) => {
    let nextPage = currentPage + dir;
    if (nextPage < 0) nextPage = 0;
    if (nextPage >= pages.length) nextPage = pages.length - 1;
    setCurrentPage(nextPage);
    scrollViewRef.current?.scrollTo({ x: (width - 40) * nextPage, animated: true });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={{padding:18,paddingTop:10}} showsVerticalScrollIndicator={false}>
     
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Pots</Text>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 15}}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Settings01Icon} size={22} />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon icon={MessageQuestionIcon} size={22} color="rgba(193, 153, 69, 0.8)" />
            </TouchableOpacity>
          </View>
        </View>

        {/* Combined Pot Balance */}
        <View style={styles.balanceCard}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.balanceTitle}>Combined Pot Balance</Text>
            <Image source={potimg} style={{ width: 30, height: 30 }} />
          </View>
          <View className="flex-row justify-between items-center">
          <Text style={styles.balanceAmount}>AED 20,875.90</Text>
          <Text style={styles.balanceGoal}>of AED <Text style={{color:"black",fontSize:20}}>80,000</Text></Text>
          </View>
          <ProgressBar progress={0.26} color="#C7A348" style={{ borderRadius: 5, height: 6, marginTop: 8 }} />
        </View>

        {/* Total Savings Pots Header */}
        <View style={styles.chooseHeader}>
          <View style={{ flexDirection: "row" }}>
            <Text style={styles.sectionTitle}>Total Savings Pots</Text>
            <Text style={styles.sectionCount}>{pots.length}/20</Text>
          </View>
          {pages.length > 1 && (
            <View style={{ flexDirection: "row" }}>
              <TouchableOpacity onPress={() => handleArrowPress(-1)} style={{marginRight:10}}>
                <HugeiconsIcon icon={ArrowLeft02Icon} size={30} color="rgba(193, 153, 69, 0.8)" strokeWidth={2.5} />
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handleArrowPress(1)}>
                <HugeiconsIcon icon={ArrowRight02Icon} size={30} color="rgba(193, 153, 69, 0.8)" strokeWidth={2.5} />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Pots Horizontal Scroll */}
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
                width: width - 40,
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "space-between",
              }}
            >
              {page.map((item, index) => {                   // iske yani page ke andar har baar ek array araha he to ye usko dikha raha he 
                if (item === "ADD_POT") {
                  return (
                    <TouchableOpacity
                      key={`add-${index}`}
                      style={[styles.potCard, styles.addPot]}
                      onPress={() => navigation.navigate("Addpot")}
                    >
                      <View style={styles.iconWrapper}>
                      <Text style={styles.addPotPlus}>+</Text>
                      </View>
                      <Text style={styles.potTitle}>Add Pot</Text>
                    </TouchableOpacity>
                  );
                }
                if (!item) return <View key={`empty-${pageIndex}-${index}`} style={[styles.potCard, {backgroundColor:"transparent", borderWidth:0}]} />;
                return (
                  <TouchableOpacity
                    key={item.id}
                    style={styles.potCard}
                    onPress={() => {
                      navigation.navigate("PotsDetails",{ pot: item });console.log(item,'itemsssssssss');}}
                  >
                    <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 5 }}>
                        <View style={styles.iconWrapper}>
                          <Image source={item.img} style={styles.potImage} />
                        </View>
                        <Text style={styles.potTitle}>{item.name}</Text>
                      </View>
                      <HugeiconsIcon
                        icon={ArrowUpRight03Icon}
                        size={18}
                        color={"rgba(199, 163, 72, 0.5)"}
                      />
                    </View>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={styles.potAmount}><Text style={styles.potGoal}>{item.saved.slice(0,3)}</Text> {item.saved.slice(4)}</Text>
                      <Text style={styles.potAmount}><Text style={styles.potGoal}>of {item.goal.slice(0,3)}</Text> {item.goal.slice(4)}</Text>
                    </View>
                    <ProgressBar progress={item.progress} color="#C7A348" style={styles.progress} />
                    <Text style={styles.progressText}>{(item.progress*100).toFixed(1)}% Complete</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </ScrollView>

        {/* Pot Transactions */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Pot Transaction</Text>
          <Text style={styles.viewAll}>View All</Text>
        </View>

        <View style={styles.transactionRow}>
          <View style={{flexDirection:"row", gap:15}}>
            <Image source={Homeimg} style={styles.txnIcon} />
            <View>
              <Text style={styles.txnTitle}>Home</Text>
              <Text style={styles.txnDate}>22 July 9:34 pm</Text>
            </View>
          </View>
          <View style={{flexDirection:"row"}}>
            <Text style={styles.txnAmount}><Text style={styles.txnAmountAED}>AED</Text> 280</Text>
            <HugeiconsIcon icon={ArrowDown02Icon} size={18} color={"green"} />
          </View>
        </View>

        <View style={styles.transactionRow}>
          <View style={{flexDirection:"row", gap:15}}>
            <Image source={carimg} style={styles.txnIcon} />
            <View>
              <Text style={styles.txnTitle}>Car</Text>
              <Text style={styles.txnDate}>22 July 10:40 pm</Text>
            </View>
          </View>
          <View style={{flexDirection:"row"}}>
            <Text style={styles.txnAmount}><Text style={styles.txnAmountAED}>AED</Text> 200</Text>
            <HugeiconsIcon icon={ArrowUp02Icon} size={18} color={"red"} />
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    // padding: 14,
  },

  title: {
    fontSize: 24,
    fontWeight: "700",
    color: "#C7A348",
  },

  balanceCard: {
    backgroundColor: "#fff",
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },
  balanceTitle: {
    fontSize: 16,
    color: "black",
    fontWeight: "700",
  },
  balanceAmount: {
    fontSize: 20,
    fontWeight: "700",
    color: "#000",
    marginTop: 6,
  },
  balanceGoal: {
    fontSize: 14,
    color: "#999",
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#000",
    marginRight: 4,
  },
  sectionCount: {
    fontSize: 14,
    color: "#999",
  },

  potCard: {
    backgroundColor: "#fff",
    width: "48%",
    padding: 12,
    borderRadius: 12,
    marginBottom: 12,
    gap: 3,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },
  potImage: {
    width: 50,
    height: 50,
    marginBottom: 6,
  },
  potTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#000",
  },
  potAmount: {
    fontSize: 12,
    fontWeight: "700",
    color: "#000",
  },
  potGoal: {
    fontSize: 8,
    color: "#999",
  },

  progress: {
    borderRadius: 5,
    height: 6,
    marginTop: 6,
  },
  progressText: {
    fontSize: 12,
    color: "#C7A348",
    marginTop: 4,
  },

  iconWrapper: {
    width: width / 5.5 - 11,
    height: width / 5.5 - 11,
    margin: 5,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 50,
    borderWidth: 1,
    borderColor: "rgba(199, 163, 72, 0.5)",
  },

  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    backgroundColor: "#fff",
    paddingHorizontal: 2,
    paddingVertical: 10,
    borderBottomColor: "rgba(199, 163, 72, 0.5)",
    borderWidth: 1,
    borderColor: "transparent",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },

  chooseHeader: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 10,
    marginBottom: 15,
  },

  addPot: {
    alignItems: "center",
    justifyContent: "center",
  },
  addPotPlus: {
    fontSize: 50,
    textAlign: "center",
    color: "#C7A348",
    fontWeight: "700",
    top: -4,
  },

  viewAll: {
    fontSize: 14,
    fontWeight: "700",
    color: "black",
  },

  transactionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: "#eee",
  },
  txnIcon: {
    width: 40,
    height: 40,
    marginRight: 10,
  },
  txnTitle: {
    fontSize: 20,
    fontWeight: "600",
    color: "#000",
  },
  txnDate: {
    fontSize: 12,
    color: "#888",
  },
  txnAmount: {
    fontSize: 16,
    fontWeight: "600",
  },
  txnAmountAED: {
    fontSize: 9,
    fontWeight: "600",
  },
});

export default Pot;
