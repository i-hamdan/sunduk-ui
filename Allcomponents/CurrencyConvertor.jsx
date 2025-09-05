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
  ActivityIndicator,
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
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';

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

// Backend URL - consistent with other components
const BACKEND_URL = "https://3e3caa0ca697.ngrok-free.app";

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

// Static chart data for different time periods
const staticChartData = {
  WEEK: {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    data: [74.1, 74.5, 74.2, 74.8, 75.0, 74.7, 75.2],
  },
  MONTH: {
    labels: ["Week 1", "Week 2", "Week 3", "Week 4"],
    data: [74.3, 74.8, 75.1, 74.9],
  },
  YEAR: {
    labels: ["Jan", "Mar", "May", "Jul", "Sep", "Nov"],
    data: [72.5, 73.8, 74.9, 76.2, 75.8, 77.0],
  },
};

export default function CurrencyConverter() {
  // Set default currencies: INR to AED as requested
  const [selectedFrom, setSelectedFrom] = useState(currencies[0]); // INR
  const [selectedTo, setSelectedTo] = useState(currencies[2]); // AED
  const [fromCurrency, setFromCurrency] = useState(false);
  const [toCurrency, setToCurrency] = useState(false);

  const [convertedAmount, setConvertedAmount] = useState("");
  const [fromAmount, setFromAmount] = useState("");

  const [sessionId, setSessionId] = useState(null);

  const [labels, setLabels] = useState(staticChartData.WEEK.labels);
  const [chartData, setChartData] = useState(staticChartData.WEEK.data);
  const [selectedRange, setSelectedRange] = useState("WEEK");
  
  // Loading states
  const [isLoadingConversion, setIsLoadingConversion] = useState(false);
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const cookies = await CookieManager.get(BACKEND_URL);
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

  // Currency conversion API call
  useEffect(() => {
    if (!fromAmount || !sessionId) {
      if (!fromAmount) {
        setConvertedAmount('');
      }
      return;
    }
    const handler = setTimeout(() => {
      fetchConversion(fromAmount);
    }, 300);
    return () => clearTimeout(handler);
  }, [fromAmount, selectedFrom, selectedTo, sessionId]);

  const fetchConversion = async (amount) => {
    if (!sessionId || !amount) return;
    
    setIsLoadingConversion(true);
    
    try {
      const res = await axios.post(
       ` ${BACKEND_URL}/api/sunduk-service/convert`,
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

      console.log('currency conversion', res.data);

      if (res.data?.finalAmount !== undefined) {
        setConvertedAmount(res.data.convertedAmount.toFixed(2));
      } else {
        setConvertedAmount('');
      }
      
    } catch (err) {
      console.error("Currency API error:", err.response?.data || err.message);
      Alert.alert("Error", "Failed to fetch conversion rate. Please try again.");
    } finally {
      setIsLoadingConversion(false);
    }
  };

  // Update chart with static data
  const updateChart = (timePeriod) => {
    setLabels(staticChartData[timePeriod].labels);
    setChartData(staticChartData[timePeriod].data);
    setSelectedRange(timePeriod);
  };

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
                  fontSize: moderateScale(13),
                  paddingHorizontal: scale(8),
                  paddingVertical: verticalScale(4),
                  height: verticalScale(40),
                  textAlign:'center',
                  width: screenWidth * 0.25,
                  color: "#000",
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
              <View style={{ position: 'relative' }}>
                <TextInput
                  value={convertedAmount}
                  editable={false}
                  style={{
                    borderWidth: 1,
                    borderColor: "#C199454D",
                    borderRadius: 10,
                    paddingHorizontal: scale(8),
                    paddingVertical: verticalScale(4),
                    height: verticalScale(40),
                    textAlign:'center',
                    width: screenWidth * 0.25,
                    color: "#000",
                    fontSize: moderateScale(13),
                  }}
                />
                {isLoadingConversion && (
                  <ActivityIndicator 
                    size="small" 
                    color="#C19945" 
                    style={{
                      position: 'absolute',
                      right: scale(8),
                      top: verticalScale(12),
                    }}
                  />
                )}
              </View>
            </View>
          </View>

          {/* Tabs */}
          <View style={styles.tabs}>
            {["WEEK", "MONTH", "YEAR"].map((label) => (
              <TouchableOpacity
                key={label}
                onPress={() => updateChart(label)}
                style={[
                  styles.tab,
                  selectedRange === label && styles.tabSelected,
                ]}
                disabled={isLoadingChart}
              >
                <Text
                  style={{
                    color: selectedRange === label ? "#C19945" : "#888",
                    fontSize: moderateScale(14),
                    fontWeight: "500",
                  }}
                >
                  {label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Chart */}
          <View style={styles.chartContainer}>
            {isLoadingChart ? (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <ActivityIndicator size="large" color="#C19945" />
                <Text style={{ marginTop: 10, color: "#888", fontSize: moderateScale(14) }}>
                  Loading chart data...
                </Text>
              </View>
            ) : chartData.length > 0 ? (
              <ScrollView 
                style={{ paddingVertical: verticalScale(8) }} 
                horizontal 
                showsHorizontalScrollIndicator={true}
              >
                <LineChart
                  data={{
                    labels,
                    datasets: [{ data: chartData }],
                  }}
                  width={Math.max(screenWidth * 0.9, chartData.length * scale(80))}
                  height={screenHeight < 700 ? verticalScale(240) : verticalScale(300)}
                  withVerticalLines={false}
                  chartConfig={{
                    backgroundGradientFrom: "#fff",
                    backgroundGradientTo: "#fff",
                    decimalPlaces: 2,
                    color: (o = 1) => `rgba(210,167,86,${o})`,
                    labelColor: (o = 1) => `rgba(0,0,0,${o})` ,
                    propsForDots: {
                      r: scale(4),
                      strokeWidth: scale(2),
                      stroke: "#d2a756",
                    },
                    propsForBackgroundLines: { stroke: "#e6e6e6" },
                  }}
                  bezier
                />
              </ScrollView>
            ) : (
              <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
                <Text style={{ textAlign: "center", color: "#888", fontSize: moderateScale(14) }}>
                  No chart data available
                </Text>
                <Text style={{ textAlign: "center", color: "#999", fontSize: moderateScale(12), marginTop: 5 }}>
                  Please check your connection and try again
                </Text>
              </View>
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
    zIndex: -999,
  },
});
