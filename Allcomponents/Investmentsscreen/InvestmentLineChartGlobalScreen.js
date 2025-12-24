// InvestmentLineChartGlobalScreen.js
import React, { useState, useRef } from "react";
import {
  View,
  ScrollView,
  PanResponder,
  useWindowDimensions,
} from "react-native";
import Svg, {
  Path,
  Line,
  Text as SvgText,
  Circle,
  Rect,
  G,
  TSpan
} from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

export default function InvestmentLineChartGlobalScreen() {
  // Full-Year Data (12 months)
  const data = [
    1000, 4523, 2000, 6000, 700, 9000,
    650, 7200, 8100, 9300, 5000, 1020
  ];

  const labels = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];

  const { width: screenWidth } = useWindowDimensions();

  // layout
  const height = verticalScale(170);
  const svgWidth = (screenWidth - scale(42)) * 2; // full scrollable width
  const paddingLeft = scale(25);
  const paddingRight = scale(25);

  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35); // don't cover label area
  const numLines = 4;
  const step = (bottomLimit - topLimit) / (numLines - 1);

  // maps an index to x coordinate across svgWidth
  const xScale = (i) =>
    paddingLeft +
    (i / (labels.length - 1)) * (svgWidth - paddingLeft - paddingRight);

  const max = Math.max(...data);
  const min = Math.min(...data);

  const yScale = (value) => {
    const chartHeight = bottomLimit - topLimit;
    return topLimit + ((max - value) / (max - min)) * chartHeight;
  };

  // path for the visual curve
  const linePath = d3
    .line()
    .x((d, i) => xScale(i))
    .y((d) => yScale(d))
    .curve(d3.curveMonotoneX)(data);

  // ---------- DATE SETUP ----------
  // anchor dates for each data point (mid-month). adjust year if you want.
  const baseYear = 2025;
  const anchorDates = labels.map((_, i) => new Date(baseYear, i, 15)); // 15th of each month
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // ---------- INTERACTION STATE ----------
  // selectedXGlobal = X coordinate in SVG-space (0..svgWidth)
  const [selectedXGlobal, setSelectedXGlobal] = useState(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  // map a globalTouchX to fractional index (0..labels.length-1)
  const globalXToT = (globalX) => {
    const usableWidth = svgWidth - paddingLeft - paddingRight;
    let t = (globalX - paddingLeft) / usableWidth * (labels.length - 1);
    // clamp
    if (t < 0) t = 0;
    if (t > labels.length - 1) t = labels.length - 1;
    return t;
  };

  // given fractional t, compute interpolated value and date
  const evaluateAtT = (t) => {
    const leftIndex = Math.floor(t);
    const rightIndex = Math.ceil(t);
    const alpha = t - leftIndex;

    // linear interpolate value
    const vLeft = data[leftIndex];
    const vRight = data[rightIndex] ?? vLeft;
    const interpValue = vLeft * (1 - alpha) + vRight * alpha;

    // interpolate date (by timestamp)
    const dLeft = anchorDates[leftIndex];
    const dRight = anchorDates[rightIndex] ?? dLeft;
    const ts = dLeft.getTime() * (1 - alpha) + dRight.getTime() * alpha;
    const interpDate = new Date(ts);

    return { value: interpValue, date: interpDate };
  };

  // friendly formatting for date: "16 Mar 2025"
  const fmtDate = (dateObj) => {
    const d = dateObj.getDate();
    const m = monthNames[dateObj.getMonth()];
    const y = dateObj.getFullYear();
    return `${d} ${m} ${y}`;
  };

  // ---------- PANRESPONDER (handles press + long drag) ----------
  const [scrollX, setScrollX] = useState(0);
  const scrollRef = useRef(null);

  const findNearestFromGlobal = (globalX) => {
    // compute fractional t and evaluate
    const t = globalXToT(globalX);
    return evaluateAtT(t);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (evt) => {
        const localX = evt.nativeEvent.locationX; // relative to overlay
        const globalX = localX + scrollX;
        const t = globalXToT(globalX);
        const { value, date } = evaluateAtT(t);

        setSelectedXGlobal(globalX);
        setSelectedValue(Math.round(value)); // round for display (AED)
        setSelectedDate(date);
      },

      onPanResponderMove: (evt) => {
        const localX = evt.nativeEvent.locationX;
        const globalX = localX + scrollX;
        const t = globalXToT(globalX);
        const { value, date } = evaluateAtT(t);

        setSelectedXGlobal(globalX);
        setSelectedValue(Math.round(value));
        setSelectedDate(date);
      },

      onPanResponderRelease: () => {
        // keep tooltip visible; you could clear it here if desired
      },
    })
  ).current;

  // tooltip box geometry helper: compute tooltip X inside visible viewport (clamped)
  const computeTooltipX = () => {
    if (selectedXGlobal == null) return null;
    // convert globalX to local displayed X inside ScrollView viewport:
    const visibleX = selectedXGlobal - scrollX;
    // clamp so tooltip doesn't overflow viewport edges
    const leftPad = 8;
    const rightPad = 8;
    const tooltipW = moderateScale(110);
    let tx = visibleX - tooltipW / 2;
    if (tx < leftPad) tx = leftPad;
    if (tx + tooltipW > screenWidth - leftPad) tx = screenWidth - leftPad - tooltipW;
    return tx;
  };

  // render
  return (
    <View style={{ height: verticalScale(165), alignItems: "center",backgroundColor:"#fff" }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        ref={scrollRef}
        onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingHorizontal: 0 }}
      >
        <View style={{ width: svgWidth, height, position: "relative" }}>
          <Svg width={svgWidth} height={height}>
            {/* horizontal grid */}
            {Array.from({ length: numLines }).map((_, i) => (
              <Line
                key={i}
                x1={paddingLeft}
                x2={svgWidth - paddingRight}
                y1={topLimit + step * i}
                y2={topLimit + step * i}
                stroke="rgba(193,153,69,0.3)"
                strokeDasharray="4 4"
              />
            ))}

            {/* curve */}
            <Path
              d={linePath}
              stroke="#C19945"
              strokeWidth={moderateScale(3.5)}
              fill="none"
            />

            {/* vertical dashed selector (global X -> convert to same SVG coords) */}
            {selectedXGlobal !== null && (
              <>
                <Line
                  x1={selectedXGlobal}
                  x2={selectedXGlobal}
                  y1={topLimit}
                  y2={bottomLimit}
                  stroke="#C19945"
                  strokeWidth={1}
                  strokeDasharray="6 4"
                />

                {/* dot at interpolated value */}
                <Circle
                  cx={selectedXGlobal}
                  cy={yScale(selectedValue)}
                  r={moderateScale(5)}
                  fill="#C19945"
                />
              </>
            )}

            {/* month labels */}
            {labels.map((label, i) => (
              <SvgText
                key={i}
                x={xScale(i)}
                y={height - verticalScale(5)}
                fill="rgba(0,0,0,0.45)"
                fontSize={moderateScale(12)}
                textAnchor="middle"
                fontWeight={"500"}
                onPress={() => {
                  // if user taps a label, snap to that month's exact x
                  const globalX = xScale(i);
                  const { value, date } = evaluateAtT(i);
                  setSelectedXGlobal(globalX);
                  setSelectedValue(Math.round(value));
                  setSelectedDate(date);

                  // optionally center that month in scrollView:
                  // scrollRef.current?.scrollTo({ x: Math.max(globalX - screenWidth/2 + 40, 0), animated: true });
                }}
              >
                {label}
              </SvgText>
            ))}

            {/* value text (inside SVG, above dot). We could render tooltip outside SVG for easier styling, but rendering inside is fine */}
{selectedXGlobal !== null && selectedValue !== null && selectedDate && (
  <G>
  {/* Left side: AED + Amount */}
  <SvgText
    x={selectedXGlobal - moderateScale(40)} // move left
    y={verticalScale(10)}
    textAnchor="end"
  >
    <TSpan fill="gray" fontSize={moderateScale(8)} dx={moderateScale(8)}>AED </TSpan>
    <TSpan fill="#C19945" fontSize={moderateScale(13)} dx={moderateScale(11)} fontWeight="700">
      {selectedValue}
    </TSpan>
  </SvgText>

  {/* Center separator */}
  <SvgText
    x={selectedXGlobal}
    y={verticalScale(10)}
    textAnchor="middle"
    fontSize={moderateScale(13)}
    fill="#000"
  >
    |
  </SvgText>

  {/* Right side: Date */}
  <SvgText
    x={selectedXGlobal + moderateScale(5)} // move right
    y={verticalScale(10)}
    textAnchor="start"
    fontSize={moderateScale(13)}
    fill="#000"
    fontWeight="700"
  >
    {fmtDate(selectedDate)}
  </SvgText>
</G>
)}
          </Svg>

          {/* transparent overlay covering chart plotting area (NOT labels) */}
          <View
            {...panResponder.panHandlers}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: svgWidth,
              height: bottomLimit,
              backgroundColor: "transparent",
            }}
            pointerEvents="auto"
          />
        </View>
      </ScrollView>
    </View>
  );
}
