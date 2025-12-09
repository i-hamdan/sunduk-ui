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
  G,
  TSpan
} from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

/**
 * Props:
 *  - data: the raw server object you showed, e.g.
 *    { Dec: [ { rawDateTime: '2025-12-08T11:58:28.642346', ... }, ... ] }
 */
export default function InvestmentLineChartWithdrawalTrends({ data: dataObj }) {
  const { width: screenWidth } = useWindowDimensions();

  // --- layout ---
  const height = verticalScale(160);
  const svgWidth = screenWidth - scale(50);
  const paddingLeft = scale(25);
  const paddingRight = scale(25);

  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35); // leave space for labels
  const numLines = 4;
  const step = (bottomLimit - topLimit) / (numLines - 1);

  // --- month utilities ---
  const monthNamesShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthNameToIndex = (m) => monthNamesShort.indexOf(m);

  // --- parse incoming server data into a flat array of entries with timestamps ---
  // dataObj is expected to be like: { Dec: [ { rawDateTime, rawDate, date, balance }, ... ] }
  // Build an array of entries [{ ts, monthIndex, year, balance }]
  const allEntries = [];
  if (dataObj && typeof dataObj === "object") {
    Object.keys(dataObj).forEach((monthKey) => {
      const arr = dataObj[monthKey];
      if (!Array.isArray(arr)) return;
      arr.forEach((it) => {
        if (!it?.rawDateTime) return;
        const d = new Date(it.rawDateTime);
        if (isNaN(d.getTime())) return;
        allEntries.push({
          ts: d.getTime(),
          monthIndex: d.getMonth(),
          year: d.getFullYear(),
          balance: typeof it.balance === "number" ? it.balance : Number(it.balance) || null,
        });
      });
    });
  }

  // if no server entries, fall back to current date as "recent"
  const mostRecentTs = allEntries.length ? Math.max(...allEntries.map(e => e.ts)) : Date.now();
  const mostRecentDate = new Date(mostRecentTs);
  const recentMonthIndex = mostRecentDate.getMonth();
  const recentYear = mostRecentDate.getFullYear();

  // Build labels for last 6 months ending at recentMonthIndex
  const monthsBack = 6;
  const labels = [];
  const monthsMeta = []; // will store { monthIndex, year }
  for (let i = monthsBack - 1; i >= 0; i--) {
    // compute month/year for (recent - i)
    const m = new Date(recentYear, recentMonthIndex - i, 1);
    labels.push(monthNamesShort[m.getMonth()]);
    monthsMeta.push({ monthIndex: m.getMonth(), year: m.getFullYear() });
  }

  // For each month, pick the most recent entry belonging to that month (if any).
  // If none, set null (not 0)
  const values = monthsMeta.map(({ monthIndex, year }) => {
    const entriesForMonth = allEntries.filter(e => e.monthIndex === monthIndex && e.year === year);
    if (entriesForMonth.length === 0) return null;
    // pick the one with maximum ts (most recent)
    entriesForMonth.sort((a,b) => b.ts - a.ts);
    return entriesForMonth[0].balance;
  });

  // Determine numeric max/min for y-scale using only non-null values
  const numericValues = values.filter(v => v !== null && !isNaN(v));
  const hasAnyValue = numericValues.length > 0;
  const max = hasAnyValue ? Math.max(...numericValues) : 1;
  let min = hasAnyValue ? Math.min(...numericValues) : 0;
  if (min === max) {
    // avoid division by zero when single point: expand range a bit
    min = Math.min(0, min - 1);
  }

  // xScale maps index (0..labels.length-1) to X inside svgWidth
  const xScale = (i) =>
    paddingLeft + (i / (labels.length - 1)) * (svgWidth - paddingLeft - paddingRight);

  // yScale maps numeric value to SVG Y
  const yScale = (value) => {
    if (value == null || isNaN(value)) return bottomLimit; // fallback
    const chartHeight = bottomLimit - topLimit;
    return topLimit + ((max - value) / (max - min)) * chartHeight;
  };

  // Build line path; tell d3 to skip null values so path breaks where data is missing
  const linePath = d3
    .line()
    .defined((d) => d != null) // important: skip nulls
    .x((d, i) => xScale(i))
    .y((d) => yScale(d))
    .curve(d3.curveMonotoneX)(values);

  // anchorDates for label positions (middle of each month)
  const anchorDates = monthsMeta.map(({ monthIndex, year }) => new Date(year, monthIndex, 15));

  // --- interaction state ---
  const [selectedXGlobal, setSelectedXGlobal] = useState(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  // scroll state
  const [scrollX, setScrollX] = useState(0);
  const scrollRef = useRef(null);

  // convert a globalX (same coordinate used while rendering) to fractional t in [0..labels.length-1]
  const globalXToT = (globalX) => {
    const usableWidth = svgWidth - paddingLeft - paddingRight;
    let t = ((globalX - paddingLeft) / usableWidth) * (labels.length - 1);
    if (t < 0) t = 0;
    if (t > labels.length - 1) t = labels.length - 1;
    return t;
  };

  // evaluate at fractional t, but only interpolate if both neighbors exist.
  // If neighbors are null, return nearest non-null (if any). If none, return {value: null}
  const evaluateAtT = (t) => {
    const leftIndex = Math.floor(t);
    const rightIndex = Math.ceil(t);
    const alpha = t - leftIndex;

    const vLeft = values[leftIndex];
    const vRight = values[rightIndex];

    const dLeft = anchorDates[leftIndex];
    const dRight = anchorDates[rightIndex];

    // if both null => nothing to show
    if ((vLeft == null || isNaN(vLeft)) && (vRight == null || isNaN(vRight))) {
      return { value: null, date: null };
    }

    // if both present -> linear interpolate
    if (vLeft != null && vRight != null) {
      const interpValue = vLeft * (1 - alpha) + vRight * alpha;
      const ts = dLeft.getTime() * (1 - alpha) + dRight.getTime() * alpha;
      return { value: interpValue, date: new Date(ts) };
    }

    // if only one side present, choose nearest side
    if (vLeft != null) {
      return { value: vLeft, date: dLeft };
    }
    // else right exists
    return { value: vRight, date: dRight };
  };

  const fmtDate = (dateObj) => {
    if (!dateObj) return "";
    const d = dateObj.getDate();
    const m = monthNamesShort[dateObj.getMonth()];
    const y = dateObj.getFullYear();
    return `${d} ${m} ${y}`;
  };

  // pan responder for touches
  const findNearestFromGlobal = (globalX) => {
    const t = globalXToT(globalX);
    return evaluateAtT(t);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (evt) => {
        const localX = evt.nativeEvent.locationX;
        const globalX = localX + scrollX;
        const { value, date } = findNearestFromGlobal(globalX);

        if (value == null) {
          setSelectedXGlobal(null);
          setSelectedValue(null);
          setSelectedDate(null);
          return;
        }

        setSelectedXGlobal(globalX);
        setSelectedValue(Math.round(value));
        setSelectedDate(date);
      },

      onPanResponderMove: (evt) => {
        const localX = evt.nativeEvent.locationX;
        const globalX = localX + scrollX;
        const { value, date } = findNearestFromGlobal(globalX);

        if (value == null) {
          setSelectedXGlobal(null);
          setSelectedValue(null);
          setSelectedDate(null);
          return;
        }

        setSelectedXGlobal(globalX);
        setSelectedValue(Math.round(value));
        setSelectedDate(date);
      },

      onPanResponderRelease: () => {
        // keep tooltip visible - or clear if you prefer
      },
    })
  ).current;

  const computeTooltipX = () => {
    if (selectedXGlobal == null) return null;
    const visibleX = selectedXGlobal - scrollX;
    const leftPad = 8;
    const tooltipW = moderateScale(110);
    let tx = visibleX - tooltipW / 2;
    if (tx < leftPad) tx = leftPad;
    if (tx + tooltipW > screenWidth - leftPad) tx = screenWidth - leftPad - tooltipW;
    return tx;
  };

  // --- render ---
  return (
    <View style={{ height: verticalScale(165), alignItems: "center", backgroundColor: "#fff" }}>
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

            {/* curve (d3 will skip nulls) */}
            <Path
              d={linePath}
              stroke="#C19945"
              strokeWidth={moderateScale(3.5)}
              fill="none"
            />

            {/* vertical dashed selector + dot */}
            {selectedXGlobal !== null && selectedValue !== null && (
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
                  // snap to that month's x; if value is null, clear selection
                  const globalX = xScale(i);
                  const v = values[i];
                  const date = anchorDates[i];
                  if (v == null) {
                    setSelectedXGlobal(null);
                    setSelectedValue(null);
                    setSelectedDate(null);
                    return;
                  }
                  setSelectedXGlobal(globalX);
                  setSelectedValue(Math.round(v));
                  setSelectedDate(date);
                }}
              >
                {label}
              </SvgText>
            ))}

            {/* value + date display above (inside SVG) */}
            {selectedXGlobal !== null && selectedValue !== null && selectedDate && (
              <G>
                <SvgText
                  x={selectedXGlobal - moderateScale(40)}
                  y={verticalScale(10)}
                  textAnchor="end"
                >
                  <TSpan fill="gray" fontSize={moderateScale(8)} dx={moderateScale(8)}>AED </TSpan>
                  <TSpan fill="#C19945" fontSize={moderateScale(13)} dx={moderateScale(11)} fontWeight="700">
                    {selectedValue}
                  </TSpan>
                </SvgText>

                <SvgText
                  x={selectedXGlobal}
                  y={verticalScale(10)}
                  textAnchor="middle"
                  fontSize={moderateScale(13)}
                  fill="#000"
                >
                  |
                </SvgText>

                <SvgText
                  x={selectedXGlobal + moderateScale(5)}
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

          {/* transparent overlay for pan gestures (only over plotting area) */}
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
