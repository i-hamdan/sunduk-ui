import React, { useState, useEffect, useContext } from "react";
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
import { RFValue } from "react-native-responsive-fontsize";
import { AppContext } from "./ContextApi";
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

// Responsive breakpoints
const isSmallScreen = screenWidth < 360;
const isMediumScreen = screenWidth >= 360 && screenWidth < 400;
const isLargeScreen = screenWidth >= 400;

// Backend URL - consistent with other components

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

  let { BACKEND_URL } = useContext(AppContext)
  // Set default currencies: INR to AED as requested
  const [selectedFrom, setSelectedFrom] = useState(currencies[0]); // INR
  const [selectedTo, setSelectedTo] = useState(currencies[2]); // AED
  const [fromCurrency, setFromCurrency] = useState(false);
  const [toCurrency, setToCurrency] = useState(false);

  const [convertedAmount, setConvertedAmount] = useState("");
  const [fromAmount, setFromAmount] = useState("");

  const [sessionId, setSessionId] = useState(null);

  const [labels, setLabels] = useState([]);
  const [chartData, setChartData] = useState([]);
  const [selectedRange, setSelectedRange] = useState("WEEK");

  // Loading states
  const [isLoadingConversion, setIsLoadingConversion] = useState(false);
  const [isLoadingChart, setIsLoadingChart] = useState(false);

  // Cache for chart data
  const [chartCache, setChartCache] = useState({});



  // universal responsive height
  const getChartHeight = () => {
    if (screenHeight < 650) return verticalScale(220);   // very small phones
    if (screenHeight < 800) return verticalScale(260);   // normal phones
    if (screenHeight < 1000) return verticalScale(300);  // large phones
    return verticalScale(350);                           // tablets
  };


  // Get session when app starts
  useEffect(() => {
    getSession();
  }, []);

  // Load chart when currencies change
  useEffect(() => {
    if (sessionId) {
      loadChart(selectedRange);
      setChartCache({}); // Clear cache
    }
  }, [selectedFrom, selectedTo, sessionId]);

  // Convert when amount changes
  useEffect(() => {
    if (fromAmount && sessionId) {
      const timer = setTimeout(() => convert(), 300);
      return () => clearTimeout(timer);
    } else {
      setConvertedAmount("");
    }
  }, [fromAmount, selectedFrom, selectedTo]);
  // Simple functions
  const getSession = async () => {
    try {
      const cookies = await CookieManager.get(BACKEND_URL);
      const id = cookies?.JSESSIONID?.value || cookies?.sessionId?.value;
      if (id) setSessionId(id.replace(/['"]+/g, ""));
    } catch (err) {
      console.log("Session error");
    }
  };

  const convert = async () => {
    setIsLoadingConversion(true);
    try {
      const response = await axios.post(`${BACKEND_URL}/api/sunduk-service/convert`, {
        fromCurrency: selectedFrom.code,
        toCurrency: selectedTo.code,
        amount: Number(fromAmount),
        timeSeries: selectedRange
      }, {
        headers: { 'Cookie': `JSESSIONID=${sessionId}` }
      });

      if (response.data?.convertedAmount) {
        setConvertedAmount(response.data.finalAmount.toFixed(2));
      }
    } catch (err) {
      console.log("Convert failed");
    }
    setIsLoadingConversion(false);
  };

  const loadChart = async (period) => {
    const cacheKey = `${selectedFrom.code}-${selectedTo.code}-${period}`;

    // Check cache first
    if (chartCache[cacheKey]) {
      const data = chartCache[cacheKey];
      setLabels(data.labels);
      setChartData(data.chartData);
      setSelectedRange(period);
      return;
    }

    setIsLoadingChart(true);

    try {
      const response = await axios.post(`${BACKEND_URL}/api/sunduk-service/convert`, {
        fromCurrency: selectedFrom.code,
        toCurrency: selectedTo.code,
        amount: 1,
        timeSeries: period
      }, {
        headers: { 'Cookie': `JSESSIONID=${sessionId}` }
      });

      // Get the right data based on period
      let rates = null;
      if (period === 'WEEK') rates = response.data?.weeklyRates;
      if (period === 'MONTH') rates = response.data?.monthlyRates;
      if (period === 'YEAR') rates = response.data?.yearlyRates;

      if (rates && rates.length > 0) {
        const labels = rates.map(item => item.day || item.dayMonth || item.month).filter(Boolean);
        const values = rates.map(item => item.value).filter(val => val !== undefined);

        // Save to cache
        setChartCache(prev => ({
          ...prev,
          [cacheKey]: { labels, chartData: values }
        }));

        setLabels(labels);
        setChartData(values);
        setSelectedRange(period);
      }
    } catch (err) {
      console.log("Chart failed");
    }

    setIsLoadingChart(false);
  };
  const changeTab = (period) => {
    loadChart(period);
  };


  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>Currency Converter</Text>
          <View style={{ flexDirection: "row", alignItems: "center", gap: scale(15) }}>
            <TouchableOpacity>
              <HugeiconsIcon icon={Settings01Icon} size={moderateScale(20)} color="black" />
            </TouchableOpacity>
            <TouchableOpacity>
              <HugeiconsIcon
                icon={MessageQuestionIcon}
                size={moderateScale(20)}
                color="#C19945"
              />
            </TouchableOpacity>
          </View>
        </View>

        {/* Amount Card */}
        <View style={{ paddingHorizontal: moderateScale(12) }}>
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
              marginTop: 4,
            }}
          >
            {/* From */}
            <View>
              <Text style={{ fontSize: RFValue(14), fontWeight: "500", color: "#000" }}>
                Amount
              </Text>
              <TouchableOpacity
                style={{ flexDirection: "row", alignItems: "center", marginVertical: verticalScale(6) }}
                onPress={() => setFromCurrency(!fromCurrency)}
              >
                <Image source={selectedFrom.flag} style={{ width: scale(32), height: scale(32) }} />
                <Text style={{ marginLeft: scale(8), fontSize: RFValue(13), color: "#000", fontWeight: "500" }}>
                  {selectedFrom.code}
                </Text>
                <HugeiconsIcon icon={ArrowDown01Icon} size={moderateScale(14)} color="black" />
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
                          paddingVertical: verticalScale(6),
                          paddingHorizontal: scale(8),
                          borderRadius: moderateScale(8),
                          borderWidth: isSelected ? 1 : 0,
                          borderColor: "#C19945",
                          marginVertical: verticalScale(2),
                        }}
                        onPress={() => {
                          setSelectedFrom(item);
                          setFromCurrency(false);
                        }}
                      >
                        <Image source={item.flag} style={{ width: scale(20), height: scale(20), borderRadius: scale(10) }} />
                        <Text style={{ marginLeft: scale(8), color: "#000", fontSize: RFValue(12) }}>{item.code}</Text>
                        {isSelected && <HugeiconsIcon icon={ArrowDown01Icon} size={moderateScale(16)} color="black" />}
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
                  height: verticalScale(35),
                  textAlign: 'center',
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
                    height: verticalScale(35),
                    textAlign: 'center',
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
                onPress={() => changeTab(label)}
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
                style={{ paddingVertical: verticalScale(8)}}
                horizontal
                showsHorizontalScrollIndicator={true}
              >
                <LineChart
                  data={{
                    labels: labels,
                    datasets: [{ data: chartData }],
                  }}
                  width={Math.max(screenWidth * 0.9, chartData.length * scale(70))}
                  height={getChartHeight()}
                  withVerticalLines={false}
                  chartConfig={{
                    backgroundGradientFrom: "#fff",
                    backgroundGradientTo: "#fff",
                    decimalPlaces: 2,
                    color: (o = 1) => `rgba(210,167,86,${o})`,
                    labelColor: (o = 1) => `rgba(0,0,0,${o})`,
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
    paddingVertical: 10,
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
