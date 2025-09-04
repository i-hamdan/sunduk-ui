// import React, { useState, useEffect } from "react";
// import {
//     View,
//     Text,
//     TouchableOpacity,
//     Image,
//     Dimensions,
//     TextInput,
//     Alert,
//     ScrollView,
//     FlatList,
//     StyleSheet,
// } from "react-native";
// import { LineChart } from "react-native-chart-kit";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { HugeiconsIcon } from "@hugeicons/react-native";
// import { ArrowDown01Icon, MessageQuestionIcon, Settings01Icon } from "@hugeicons/core-free-icons";
// import axios from "axios";
// import CookieManager from "@react-native-cookies/cookies";

// // Images
// import swap from "../assets/CurrencyConverter/Swap.png";
// import INR from "../assets/CurrencyConverter/IND.png";
// import TRK from "../assets/CurrencyConverter/turkey.png";
// import AED from "../assets/CurrencyConverter/UAE.png";
// import USA from "../assets/CurrencyConverter/USA.png";
// import GBP from "../assets/CurrencyConverter/GBP.png";
// import CNY from "../assets/CurrencyConverter/China.png";
// import SAR from "../assets/CurrencyConverter/Saudi.png";
// import KWD from "../assets/CurrencyConverter/Kuwait.png";
// import OMR from "../assets/CurrencyConverter/oman.png";
// import JPY from "../assets/CurrencyConverter/Japan.png";

// const { width } = Dimensions.get("window");

// const currencies = [
//     { code: "INR", flag: INR },
//     { code: "TRY", flag: TRK },
//     { code: "AED", flag: AED },
//     { code: "USD", flag: USA },
//     { code: "GBP", flag: GBP },
//     { code: "CNY", flag: CNY },
//     { code: "SAR", flag: SAR },
//     { code: "KWD", flag: KWD },
//     { code: "OMR", flag: OMR },
//     { code: "JPY", flag: JPY },
// ];

// export default function CurrencyConverter() {
//     const [selectedFrom, setSelectedFrom] = useState(currencies[0]);
//     const [selectedTo, setSelectedTo] = useState(currencies[2]);
//     const [fromCurrency, setFromCurrency] = useState(false);
//     const [toCurrency, setToCurrency] = useState(false);

//     const [convertedAmount, setConvertedAmount] = useState("");
//     const [fromAmount, setFromAmount] = useState("");

//     const [sessionId, setSessionId] = useState(null);

//     const [labels, setLabels] = useState([]);
//     const [chartData, setChartData] = useState([]);
//     const [selectedRange, setSelectedRange] = useState("Week");

//     const chartWidth = Math.max(width, chartData.length * 80);

//     useEffect(() => {
//         (async () => {
//             try {
//                 const cookies = await CookieManager.get("https://4b44fa0e5081.ngrok-free.app");
//                 let id = cookies?.JSESSIONID?.value || cookies?.sessionId?.value || null;
//                 if (!id) return Alert.alert("Error", "No session found. Please log in again.");
//                 setSessionId(id.replace(/['"]+/g, ""));
//             } catch (err) {
//                 console.error("Cookie error:", err);
//             }
//         })();
//     }, []);

//     useEffect(() => {
//         if (!fromAmount || !sessionId) return;
//         const handler = setTimeout(() => {
//             fetchConversion(fromAmount);
//         });
//         return () => clearTimeout(handler);
//     }, [fromAmount, selectedFrom, selectedTo, sessionId]);

//     const fetchConversion = async (amount) => {
//         try {
//             const res = await axios.post(
//                 "https://64ed6004c891.ngrok-free.app/api/sunduk-service/convert",
//                 {
//                     fromCurrency: selectedFrom.code,
//                     toCurrency: selectedTo.code,
//                     amount: Number(amount),
//                 },
//                 {
//                     headers: { Cookie: `JSESSIONID=${sessionId}` },
//                     withCredentials: true,
//                 }
//             );

//             if (res.data?.finalAmount) {
//                 setConvertedAmount(res.data.finalAmount.toFixed(2));
//             }
//         } catch (err) {
//             console.error("API error:", err.response?.data || err.message);
//         }
//     };

//     const staticData = {
//         Week: {
//             labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
//             data: [74.1, 74.5, 74.2, 74.8, 75.0, 74.7, 75.2],
//         },
//         Month: {
//             labels: ["Aug 01", "Aug 05", "Aug 10", "Aug 15", "Aug 20", "Aug 25", "Aug 30"],
//             data: [74.3, 74.5, 74.9, 75.1, 74.8, 75.0, 74.6],
//         },
//         Year: {
//             labels: ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
//             data: [72.5, 73.8, 74.9, 76.2, 75.8, 77.0],
//         },
//     };

//     const updateChart = (range) => {
//         setLabels(staticData[range].labels);
//         setChartData(staticData[range].data);
//         setSelectedRange(range);
//     };

//     useEffect(() => {
//         updateChart("Week");
//     }, []);

//     return (
//         <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
//             <ScrollView showsVerticalScrollIndicator={false}>

//                 {/* Header */}
//                 <View style={styles.header}>
//                     <Text style={styles.title}>Currency Converter</Text>
//                     <View style={{ flexDirection: 'row', alignItems: 'center', gap: 15 }}>
//                         <TouchableOpacity>
//                             <HugeiconsIcon icon={Settings01Icon} size={22} color="black" />
//                         </TouchableOpacity>
//                         <TouchableOpacity>
//                             <HugeiconsIcon
//                                 icon={MessageQuestionIcon}
//                                 size={22}
//                                 color="#C19945"
//                             />
//                         </TouchableOpacity>
//                     </View>
//                 </View>

                // {/* Amount Card */}
                // <View style={{ paddingHorizontal: 18, paddingBottom: 10 }}>
                //     <View
                //         style={{
                //             backgroundColor: "#fff",
                //             borderRadius: 16,
                //             borderWidth: 1,
                //             borderColor: "#C199454D",
                //             padding: 16,
                //             flexDirection: "row",
                //             alignItems: 'center',
                //             justifyContent: "space-between",
                //             marginTop: 14,
                //         }}
                //     >
                //         {/* From */}
                //         <View>
                //             <Text style={{ fontSize: 16, fontWeight: "500", color: "#000000" }}>Amount</Text>
                //             <TouchableOpacity
                //                 style={{ flexDirection: "row", alignItems: "center", marginVertical: 6 }}
                //                 onPress={() => setFromCurrency(!fromCurrency)}
                //             >
                //                 <Image source={selectedFrom.flag} style={{ width: 38, height: 38 }} />
                //                 <Text style={{ marginLeft: 8, fontSize: 15, color: "#000000", fontWeight: '500' }}>{selectedFrom.code}</Text>
                //                 <HugeiconsIcon icon={ArrowDown01Icon} size={16} color="black" />
                //             </TouchableOpacity>
                //             {fromCurrency && (
                //                 <FlatList
                //                     data={[
                //                         selectedFrom,
                //                         ...currencies.filter((c) => c.code !== selectedFrom.code),
                //                     ]}
                //                     nestedScrollEnabled={true}
                //                     keyExtractor={(item) => item.code}
                //                     renderItem={({ item }) => {
                //                         const isSelected = selectedFrom?.code === item.code;
                //                         return (
                //                             <TouchableOpacity
                //                                 className={`flex-row items-center px-2 py-2 gap-6 ${isSelected ? "border border-[#C19945] rounded-xl" : ""
                //                                     }`}
                //                                 onPress={() => {
                //                                     setSelectedFrom(item);
                //                                     setFromCurrency(false);
                //                                 }}
                //                             >
                //                                 <Image
                //                                     source={item.flag}
                //                                     className="w-6 h-6 rounded-full"
                //                                 />
                //                                 <View className="flex-row items-center">
                //                                     <Text className="ml-2 text-black">{item.code}</Text>
                //                                     {isSelected && (
                //                                         <HugeiconsIcon
                //                                             icon={ArrowDown01Icon}
                //                                             size={20}
                //                                             color="black"
                //                                         />
                //                                     )}
                //                                 </View>
                //                             </TouchableOpacity>
                //                         );
                //                     }}
                //                     style={{
                //                         position: "absolute",
                //                         backgroundColor: "white",
                //                         borderWidth: 1,
                //                         borderColor: "#C199454D",
                //                         borderRadius: 8,
                //                         padding: 2,
                //                         top: 30,
                //                         width: 110,
                //                         zIndex: 9999,
                //                         elevation: 10,
                //                     }}
                //                 />
                //             )}
                //             <TextInput
                //                 keyboardType="numeric"
                //                 value={fromAmount}
                //                 onChangeText={setFromAmount}
                //                 style={{
                //                     borderWidth: 1,
                //                     borderColor: "#C199454D",
                //                     borderRadius: 10,
                //                     fontSize: 14,
                //                     paddingHorizontal: 8,
                //                     height: 40,
                //                     width: 100,
                //                     color: "#000",
                //                 }}
                //             />
                //         </View>

                //         {/* Swap */}
                //         <View style={{ justifyContent: "center", alignItems: "center" }}>
                //             <Image source={swap} style={{ width: 36, height: 36 }} />
                //         </View>

                //         {/* To */}
                //         <View >
                //             <View style={{}}>
                //                 <Text style={{ fontSize: 16, color: "#000000", fontWeight: '500' }}>Equivalent</Text>
                //                 <TouchableOpacity
                //                     style={{ flexDirection: "row", alignItems: "center", marginVertical: 6 }}
                //                     onPress={() => setToCurrency(!toCurrency)}
                //                 >
                //                     <Image source={selectedTo.flag} style={{ width: 38, height: 38 }} />
                //                     <Text style={{ marginLeft: 8, fontSize: 15, color: "#000000", fontWeight: '500' }}>{selectedTo.code}</Text>
                //                     <HugeiconsIcon icon={ArrowDown01Icon} size={18} color="black" />
                //                 </TouchableOpacity>

                //                 {toCurrency && (
                //                     <FlatList
                //                         data={[
                //                             selectedTo,
                //                             ...currencies.filter((c) => c.code !== selectedTo.code),
                //                         ]}
                //                         nestedScrollEnabled={true}
                //                         keyExtractor={(item) => item.code}
                //                         renderItem={({ item }) => {
                //                             const isSelected = selectedTo?.code === item.code;
                //                             return (
                //                                 <TouchableOpacity
                //                                     className={`flex-row items-center px-2 py-2 gap-6 ${isSelected ? "border border-[#C19945] rounded-xl" : ""
                //                                         }`}
                //                                     onPress={() => {
                //                                         setSelectedTo(item);
                //                                         setToCurrency(false);
                //                                     }}
                //                                 >
                //                                     <Image
                //                                         source={item.flag}
                //                                         className="w-6 h-6 rounded-full"
                //                                     />
                //                                     <View className="flex-row items-center">
                //                                         <Text className="ml-2 text-black">{item.code}</Text>
                //                                         {isSelected && (
                //                                             <HugeiconsIcon
                //                                                 icon={ArrowDown01Icon}
                //                                                 size={20}
                //                                                 color="black"
                //                                             />
                //                                         )}
                //                                     </View>
                //                                 </TouchableOpacity>
                //                             );
                //                         }}
                //                         style={{
                //                             position: "absolute",
                //                             backgroundColor: "white",
                //                             borderWidth: 1,
                //                             borderColor: "#C199454D",
                //                             borderRadius: 8,
                //                             padding: 2,
                //                             top: 30,
                //                             width: 110,
                //                             zIndex: 9999,
                //                             elevation: 10,
                //                         }}
                //                     />
                //                 )}
                //                 <TextInput
                //                     value={convertedAmount}
                //                     editable={false}
                //                     style={{
                //                         borderWidth: 1,
                //                         borderColor: "#C199454D",
                //                         borderRadius: 10,
                //                         paddingHorizontal: 8,
                //                         height: 40,
                //                         width: 100,
                //                         color: "#000",
                //                     }}
                //                 />
                //             </View>
                //         </View>
                //     </View>

//                     {/* Tabs */}
//                     <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 20, zIndex: -999, paddingHorizontal:20 }}>
//                         {["Week", "Month", "Year"].map((label) => (
//                             <TouchableOpacity
//                                 key={label}
//                                 onPress={() => updateChart(label)}
//                                 style={{
//                                     borderRadius: 8,
//                                     paddingVertical: 6,
//                                     paddingHorizontal: 14,
//                                     borderColor: selectedRange === label ? "#C199454D" : "#fff",
//                                     borderWidth: 1,
//                                     marginHorizontal: 6,
//                                 }}
//                             >
//                                 <Text
//                                     style={{
//                                         color: selectedRange === label ? "#C19945" : "#888",
//                                         fontWeight: "400",
//                                         fontSize: 14,
//                                     }}
//                                 >
//                                     {label}
//                                 </Text>
//                             </TouchableOpacity>
//                         ))}
//                     </View>

//                     {/* Chart */}
//                     <View
//                         style={{
//                             zIndex: -999,
//                             borderColor: "#C199454D",
//                             borderWidth: 1,
//                             borderRadius: 16,
//                             backgroundColor: "#fff",
//                             marginTop: 16,
//                             paddingVertical: 10,
//                             height: 350,
//                             justifyContent: "center",
//                             alignItems: "center",
//                         }}
//                     >
//                         {chartData.length > 0 ? (
//                             <ScrollView horizontal showsHorizontalScrollIndicator={true}>
//                                 <LineChart
//                                     data={{
//                                         labels,
//                                         datasets: [{ data: chartData }],
//                                     }}
//                                     width={chartWidth}
//                                     height={240}
//                                     withVerticalLines={false}
//                                     chartConfig={{
//                                         backgroundGradientFrom: "#fff",
//                                         backgroundGradientTo: "#fff",
//                                         decimalPlaces: 2,
//                                         color: (o = 1) => `rgba(210,167,86,${o})`,
//                                         labelColor: (o = 1) => `rgba(0,0,0,${o})`,
//                                         propsForDots: {
//                                             r: "4",
//                                             strokeWidth: "2",
//                                             stroke: "#d2a756",
//                                         },
//                                         propsForBackgroundLines: { stroke: "#e6e6e6" },
//                                     }}
//                                     bezier
//                                 />
//                             </ScrollView>
//                         ) : (
//                             <Text style={{ textAlign: "center", color: "#888" }}>
//                                 No chart data available
//                             </Text>
//                         )}
//                     </View>

//                     {/* Favourites */}
//                     <View style={{ marginTop: 25, marginBottom: 50 }}>
//                         <Text
//                             style={{
//                                 fontSize: 15,
//                                 fontWeight: "500",
//                                 color: "#000",
//                                 marginBottom: 10,
//                             }}
//                         >
//                             Favourite
//                         </Text>
//                         <View style={{ flexDirection: "row", justifyContent: "center", gap: 15 }}>
//                             {[
//                                 {
//                                     from: currencies.find((c) => c.code === "AED"),
//                                     to: currencies.find((c) => c.code === "INR"),
//                                 },
//                                 {
//                                     from: currencies.find((c) => c.code === "INR"),
//                                     to: currencies.find((c) => c.code === "CNY"),
//                                 },
//                             ].map((pair, index) => (
//                                 <TouchableOpacity
//                                     key={index}
//                                     onPress={() => {
//                                         setSelectedFrom(pair.from), setSelectedTo(pair.to);
//                                     }}
//                                     style={{
//                                         flexDirection: "row",
//                                         alignItems: "center",
//                                         borderWidth: 1,
//                                         borderColor: "#C199454D",
//                                         borderRadius: 12,
//                                         paddingVertical: 10,
//                                         paddingHorizontal: 14,
//                                         backgroundColor: "#fff",
//                                         width: "48%",
//                                         justifyContent: "space-between",
//                                     }}
//                                 >
//                                     <Image
//                                         source={pair.from.flag}
//                                         style={{ width: 30, height: 30, borderRadius: 14 }}
//                                     />
//                                     <Image source={swap} style={{ width: 26, height: 26 }} />
//                                     <Image
//                                         source={pair.to.flag}
//                                         style={{ width: 30, height: 30, borderRadius: 14 }}
//                                     />
//                                 </TouchableOpacity>
//                             ))}
//                         </View>
//                     </View>
//                 </View>
//             </ScrollView>
//         </SafeAreaView>
//     );
// }



// const styles = StyleSheet.create({
//     header: {
//         width: '100%',
//         flexDirection: 'row',
//         justifyContent: 'space-between',
//         alignItems: 'center',
//         marginBottom: 15,
//         marginTop: 5,
//         backgroundColor: '#fff',
//         paddingHorizontal: 10,
//         paddingVertical: 15,

//         // iOS Shadow
//         shadowColor: 'gray',
//         shadowOffset: { width: 0, height: 2 },
//         shadowOpacity: 0.05,
//         shadowRadius: 3,

//         // Android Shadow
//         elevation: 8,
//     },
//     title: {
//         fontSize: 24,
//         fontWeight: "500",
//         color: "#C19945",
//     },
// })











import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  Dimensions,
  TextInput,
  Alert,
  ScrollView,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { SafeAreaView } from "react-native-safe-area-context";
import { HugeiconsIcon } from "@hugeicons/react-native";
import {
  ArrowDown01Icon,
  MessageQuestionIcon,
  Settings01Icon,
} from "@hugeicons/core-free-icons";
import axios from "axios";
import CookieManager from "@react-native-cookies/cookies";

// Images
import swap from "../assets/CurrencyConverter/Swap.png";
import INR from "../assets/CurrencyConverter/IND.png";
import TRK from "../assets/CurrencyConverter/turkey.png";
import AED from "../assets/CurrencyConverter/UAE.png";
import USA from "../assets/CurrencyConverter/USA.png";
import GBP from "../assets/CurrencyConverter/GBP.png";
import CNY from "../assets/CurrencyConverter/China.png";
import SAR from "../assets/CurrencyConverter/Saudi.png";
import KWD from "../assets/CurrencyConverter/Kuwait.png";
import OMR from "../assets/CurrencyConverter/oman.png";
import JPY from "../assets/CurrencyConverter/Japan.png";

const { height: screenHeight, width: screenWidth } = Dimensions.get("window");

const currencies = [
  { code: "INR", flag: INR },
  { code: "TRY", flag: TRK },
  { code: "AED", flag: AED },
  { code: "USD", flag: USA },
  { code: "GBP", flag: GBP },
  { code: "CNY", flag: CNY },
  { code: "SAR", flag: SAR },
  { code: "KWD", flag: KWD },
  { code: "OMR", flag: OMR },
  { code: "JPY", flag: JPY },
];

export default function CurrencyConverter() {
  const [selectedFrom, setSelectedFrom] = useState(currencies[0]);
  const [selectedTo, setSelectedTo] = useState(currencies[2]);
  const [fromCurrency, setFromCurrency] = useState(false);
  const [toCurrency, setToCurrency] = useState(false);

  const [convertedAmount, setConvertedAmount] = useState("");
  const [fromAmount, setFromAmount] = useState("");

  const [sessionId, setSessionId] = useState(null);

  const [labels, setLabels] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [selectedRange, setSelectedRange] = useState("Week");

  const chartWidth = Math.max(screenWidth, chartData.length * 80);

  useEffect(() => {
    (async () => {
      try {
        const cookies = await CookieManager.get(
          "https://95a58f361c2c.ngrok-free.app"
        );
        let id =
          cookies?.JSESSIONID?.value || cookies?.sessionId?.value || null;
        if (!id)
          return Alert.alert("Error", "No session found. Please log in again.");
        setSessionId(id.replace(/['"]+/g, ""));
      } catch (err) {
        console.error("Cookie error:", err);
      }
    })();
  }, []);

  useEffect(() => {
    if (!fromAmount || !sessionId) return;
    const handler = setTimeout(() => {
      fetchConversion(fromAmount);
    }, 300);
    return () => clearTimeout(handler);
  }, [fromAmount, selectedFrom, selectedTo, sessionId]);

  const fetchConversion = async (amount) => {
    try {
      const res = await axios.post(
        "https://95a58f361c2c.ngrok-free.app/api/sunduk-service/convert",
        {
          fromCurrency: selectedFrom.code,
          toCurrency: selectedTo.code,
          amount: Number(amount),
        },
        {
          headers: { Cookie: `JSESSIONID=${sessionId}` },
          withCredentials: true,
        }
      );

      if (res.data?.finalAmount) {
        setConvertedAmount(res.data.finalAmount.toFixed(2));
      }
    } catch (err) {
      console.error("API error:", err.response?.data || err.message);
    }
  };

  const staticData = {
    Week: {
      labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      data: [74.1, 74.5, 74.2, 74.8, 75.0, 74.7, 75.2],
    },
    Month: {
      labels: [
        "Aug 01",
        "Aug 05",
        "Aug 10",
        "Aug 15",
        "Aug 20",
        "Aug 25",
        "Aug 30",
      ],
      data: [74.3, 74.5, 74.9, 75.1, 74.8, 75.0, 74.6],
    },
    Year: {
      labels: ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
      data: [72.5, 73.8, 74.9, 76.2, 75.8, 77.0],
    },
  };

  const updateChart = (range) => {
    setLabels(staticData[range].labels);
    setChartData(staticData[range].data);
    setSelectedRange(range);
  };

  useEffect(() => {
    updateChart("Week");
  }, []);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Currency Converter</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: 15 }}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Settings01Icon} size={22} color="black" />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={MessageQuestionIcon}
                size={22}
                color="#C19945"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Amount Card */}
        <View style={{ paddingHorizontal: screenWidth * 0.05, paddingBottom: 10 }}>
          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 16,
              borderWidth: 1,
              borderColor: "#C199454D",
              padding: screenWidth * 0.04,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: 14,
            }}
          >
            {/* From */}
            <View>
              <Text style={{ fontSize: 16, fontWeight: "500", color: "#000" }}>
                Amount
              </Text>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center", marginVertical: 6 }}
                onPress={() => setFromCurrency(!fromCurrency)}
              >
                <Image source={selectedFrom.flag} style={{ width: 38, height: 38 }} />
                <Text style={{ marginLeft: 8, fontSize: 15, color: "#000", fontWeight: "500" }}>
                  {selectedFrom.code}
                </Text>
                <HugeiconsIcon icon={ArrowDown01Icon} size={16} color="black" />
              </TouchableOpacity>
              {fromCurrency && (
                <FlatList
                  data={[
                    selectedFrom,
                    ...currencies.filter((c) => c.code !== selectedFrom.code),
                  ]}
                  nestedScrollEnabled
                  keyExtractor={(item) => item.code}
                  renderItem={({ item }) => {
                    const isSelected = selectedFrom?.code === item.code;
                    return (
                      <TouchableOpacity
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingVertical: 6,
                          paddingHorizontal: 8,
                          borderRadius: 8,
                          borderWidth: isSelected ? 1 : 0,
                          borderColor: "#C19945",
                          marginVertical: 2,
                        }}
                        onPress={() => {
                          setSelectedFrom(item);
                          setFromCurrency(false);
                        }}
                      >
                        <Image source={item.flag} style={{ width: 24, height: 24, borderRadius: 12 }} />
                        <Text style={{ marginLeft: 8, color: "#000" }}>{item.code}</Text>
                        {isSelected && <HugeiconsIcon icon={ArrowDown01Icon} size={18} color="black" />}
                      </TouchableOpacity>
                    );
                  }}
                  style={{
                    position: "absolute",
                    backgroundColor: "white",
                    borderWidth: 1,
                    borderColor: "#C199454D",
                    borderRadius: 8,
                    padding: 4,
                    top: 30,
                    width: screenWidth * 0.30,
                    zIndex: 9999,
                    elevation: 10,
                  }}
                />
              )}
              <TextInput
                keyboardType="numeric"
                value={fromAmount}
                onChangeText={setFromAmount}
                style={{
                  borderWidth: 1,
                  borderColor: "#C199454D",
                  borderRadius: 10,
                  fontSize: 13,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  height: 40,
                  textAlign:'center',
                  width: screenWidth * 0.25,
                  color: "#000",
                  fontFamily:'Poppins-Medium'
                }}
              />
            </View>

            {/* Swap */}
            <View style={{ justifyContent: "center", alignItems: "center" }}>
              <Image source={swap} style={{ width: 36, height: 36 }} />
            </View>

            {/* To */}
            <View>
              <Text style={{ fontSize: 16, color: "#000", fontWeight: "500" }}>
                Equivalent
              </Text>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center", marginVertical: 6 }}
                onPress={() => setToCurrency(!toCurrency)}
              >
                <Image source={selectedTo.flag} style={{ width: 38, height: 38 }} />
                <Text style={{ marginLeft: 8, fontSize: 15, color: "#000", fontWeight: "500" }}>
                  {selectedTo.code}
                </Text>
                <HugeiconsIcon icon={ArrowDown01Icon} size={18} color="black" />
              </TouchableOpacity>

              {toCurrency && (
                <FlatList
                  data={[
                    selectedTo,
                    ...currencies.filter((c) => c.code !== selectedTo.code),
                  ]}
                  nestedScrollEnabled
                  keyExtractor={(item) => item.code}
                  renderItem={({ item }) => {
                    const isSelected = selectedTo?.code === item.code;
                    return (
                      <TouchableOpacity
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          paddingVertical: 6,
                          paddingHorizontal: 8,
                          borderRadius: 8,
                          borderWidth: isSelected ? 1 : 0,
                          borderColor: "#C19945",
                          marginVertical: 2,
                        }}
                        onPress={() => {
                          setSelectedTo(item);
                          setToCurrency(false);
                        }}
                      >
                        <Image source={item.flag} style={{ width: 24, height: 24, borderRadius: 12 }} />
                        <Text style={{ marginLeft: 8, color: "#000" }}>{item.code}</Text>
                        {isSelected && <HugeiconsIcon icon={ArrowDown01Icon} size={18} color="black" />}
                      </TouchableOpacity>
                    );
                  }}
                  style={{
                    position: "absolute",
                    backgroundColor: "white",
                    borderWidth: 1,
                    borderColor: "#C199454D",
                    borderRadius: 8,
                    padding: 4,
                    top: 30,
                    width: screenWidth * 0.30,
                    zIndex: 9999,
                    elevation: 10,
                  }}
                />
              )}
              <TextInput
                value={convertedAmount}
                editable={false}
                style={{
                  borderWidth: 1,
                  borderColor: "#C199454D",
                  borderRadius: 10,
                  paddingHorizontal: 8,
                  paddingVertical: 4,
                  height: 40,
                  textAlign:'center',
                  width: screenWidth * 0.25,
                  color: "#000",
                  fontFamily:'Poppins-Medium'
                }}
              />
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            {["Week", "Month", "Year"].map((label) => (
              <TouchableOpacity
                key={label}
                onPress={() => updateChart(label)}
                style={[
                  styles.tab,
                  selectedRange === label && styles.tabSelected,
                ]}
              >
                <Text
                  style={{
                    color: selectedRange === label ? "#C19945" : "#888",
                  }}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Chart */}
          <View style={styles.chartContainer} >
            {chartData.length > 0 ? (
              <ScrollView className='py-8' horizontal showsHorizontalScrollIndicator={true}>
                <LineChart
                  data={{
                    labels,
                    datasets: [{ data: chartData }],
                  }}
                  width={chartWidth}
                  height={screenHeight < 700 ? 240 : 300}
                  withVerticalLines={false}
                  chartConfig={{
                    backgroundGradientFrom: "#fff",
                    backgroundGradientTo: "#fff",
                    decimalPlaces: 2,
                    color: (o = 1) => `rgba(210,167,86,${o})`,
                    labelColor: (o = 1) => `rgba(0,0,0,${o})`,
                    propsForDots: {
                      r: "4",
                      strokeWidth: "2",
                      stroke: "#d2a756",
                    },
                    propsForBackgroundLines: { stroke: "#e6e6e6" },
                  }}
                  bezier
                />
              </ScrollView>
            ) : (
              <Text style={{ textAlign: "center", color: "#888" }}>
                No chart data available
              </Text>
            )}
          </View>

          {/* Favourites */}
          <View style={{ marginTop: 25, marginBottom: 50 }}>
            <Text
              style={{
                fontSize: 15,
                fontWeight: "500",
                color: "#000",
                marginBottom: 10,
              }}
            >
              Favourite
            </Text>
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                gap: 15,
              }}
            >
              {[
                {
                  from: currencies.find((c) => c.code === "AED"),
                  to: currencies.find((c) => c.code === "INR"),
                },
                {
                  from: currencies.find((c) => c.code === "INR"),
                  to: currencies.find((c) => c.code === "CNY"),
                },
              ].map((pair, index) => (
                <TouchableOpacity
                  key={index}
                  onPress={() => {
                    setSelectedFrom(pair.from);
                    setSelectedTo(pair.to);
                  }}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    borderWidth: 1,
                    borderColor: "#C199454D",
                    borderRadius: 12,
                    paddingVertical: 10,
                    paddingHorizontal: 14,
                    backgroundColor: "#fff",
                    width: screenWidth * 0.42,
                    justifyContent: "space-between",
                  }}
                >
                  <Image
                    source={pair.from.flag}
                    style={{ width: 30, height: 30, borderRadius: 14 }}
                  />
                  <Image source={swap} style={{ width: 26, height: 26 }} />
                  <Image
                    source={pair.to.flag}
                    style={{ width: 30, height: 30, borderRadius: 14 }}
                  />
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
    marginTop: Platform.OS === "ios" ? 10 : 5,
    paddingHorizontal: 10,
    paddingVertical: 15,
    backgroundColor: "#fff",

    ...Platform.select({
      ios: {
        shadowColor: "gray",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 3,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  title: {
    fontSize: 22,
    fontWeight: "500",
    color: "#C19945",
  },
  tabs: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
    paddingHorizontal: 20,
    zIndex: -999,
  },
  tab: {
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#fff",
  },
  tabSelected: {
    borderColor: "#C199454D",
  },
  chartContainer: {
    borderColor: "#C199454D",
    borderWidth: 1,
    borderRadius: 16,
    backgroundColor: "#fff",
    marginTop: 16,
    paddingVertical: 10,
    height: screenHeight < 700 ? 250 : 320,
    justifyContent: "center",
    alignItems: "center",
    zIndex: -999,
  },
});
