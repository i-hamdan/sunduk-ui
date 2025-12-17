// InvestmentLineChartGlobalScreen.js
import React, { useState, useRef } from "react";
import { View, ScrollView, PanResponder, useWindowDimensions } from "react-native";
import Svg, { Path, Line, Text as SvgText, Circle, G, TSpan } from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

/**
 * Props:
 * - data: server object like { Jun: [{ rawDate:'2025-06-09', balance: 5015.78, ...}, ...], Jul: [...] }
 *
 * Behavior:
 * - Builds labels for the last 6 months ending at the most recent server timestamp (or now if none)
 * - For each month picks the most recent entry (by timestamp) if present, otherwise null
 * - Draws a line that breaks on nulls
 * - Pan / tap to show interpolated tooltip (if both neighbors present) or nearest existing month's value
 */
export default function InvestmentLineChartGlobalScreen({ data: dataObj }) {
  const { width: screenWidth } = useWindowDimensions();

  // ---------- layout ----------
  const height = verticalScale(160);
  const svgWidth = screenWidth - scale(50);
  const paddingLeft = scale(25);
  const paddingRight = scale(25);
  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35);
  const numLines = 4;
  const step = (bottomLimit - topLimit) / (numLines - 1);

  // ---------- month utilities ----------
  const monthNamesShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const monthNames = monthNamesShort;

  // ---------- parse incoming server data into a flat array of entries with timestamps ----------
  // Expectation: dataObj: { Jun: [{ rawDate, rawDateTime?, balance }, ...], Jul: [...] }
  const allEntries = [];
  if (dataObj && typeof dataObj === "object") {
    Object.keys(dataObj).forEach((monthKey) => {
      const arr = dataObj[monthKey];
      if (!Array.isArray(arr)) return;
      arr.forEach((it) => {
        // prefer rawDateTime if present, otherwise rawDate
        const dateStr = it?.rawDateTime ?? it?.rawDate ?? null;
        if (!dateStr) return;
        const d = new Date(dateStr);
        if (isNaN(d.getTime())) return;
        const balance = typeof it.balance === "number" ? it.balance : Number(it.balance);
        allEntries.push({
          ts: d.getTime(),
          monthIndex: d.getMonth(),
          year: d.getFullYear(),
          balance: Number.isFinite(balance) ? balance : null,
        });
      });
    });
  }

  // if no server entries, fallback to now for recent month anchor
  const mostRecentTs = allEntries.length ? Math.max(...allEntries.map(e => e.ts)) : Date.now();
  const mostRecentDate = new Date(mostRecentTs);
  const recentMonthIndex = mostRecentDate.getMonth();
  const recentYear = mostRecentDate.getFullYear();

  // Build last 6 months labels (older -> newer)
  const monthsBack = 6;
  const labels = [];
  const monthsMeta = []; // { monthIndex, year }
  for (let i = monthsBack - 1; i >= 0; i--) {
    const m = new Date(recentYear, recentMonthIndex - i, 1);
    labels.push(monthNamesShort[m.getMonth()]);
    monthsMeta.push({ monthIndex: m.getMonth(), year: m.getFullYear() });
  }

  // For each month pick the most recent entry of that month (or null)
  const values = monthsMeta.map(({ monthIndex, year }) => {
    const entriesForMonth = allEntries.filter(e => e.monthIndex === monthIndex && e.year === year);
    if (entriesForMonth.length === 0) return null;
    entriesForMonth.sort((a, b) => b.ts - a.ts);
    return entriesForMonth[0].balance;
  });

  // anchorDates (middle of each month) used for date interpolation
  const anchorDates = monthsMeta.map(({ monthIndex, year }) => new Date(year, monthIndex, 15));

  // y-scale domain from available numeric values only
  const numericValues = values.filter(v => v !== null && !isNaN(v));
  const hasAnyValue = numericValues.length > 0;
  const max = hasAnyValue ? Math.max(...numericValues) : 1;
  let min = hasAnyValue ? Math.min(...numericValues) : 0;
  if (min === max) {
    min = Math.min(0, min - 1);
  }

  // x/y mapping functions
  const xScale = (i) => paddingLeft + (i / (labels.length - 1)) * (svgWidth - paddingLeft - paddingRight);
  const yScale = (value) => {
    if (value == null || isNaN(value)) return bottomLimit;
    const chartHeight = bottomLimit - topLimit;
    return topLimit + ((max - value) / (max - min)) * chartHeight;
  };

  // d3 line path that respects nulls (breaks on nulls)
  const linePath = d3
    .line()
    .defined(d => d != null)
    .x((d, i) => xScale(i))
    .y(d => yScale(d))
    .curve(d3.curveMonotoneX)(values);

  // ---------- interaction state ----------
  const [selectedXGlobal, setSelectedXGlobal] = useState(null); // global SVG X (0..svgWidth)
  const [selectedValue, setSelectedValue] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  // scroll state for horizontal ScrollView (so we can convert local -> global X)
  const [scrollX, setScrollX] = useState(0);
  const scrollRef = useRef(null);

  // convert globalX to fractional t in [0..labels.length-1]
  const globalXToT = (globalX) => {
    const usableWidth = svgWidth - paddingLeft - paddingRight;
    let t = ((globalX - paddingLeft) / usableWidth) * (labels.length - 1);
    if (t < 0) t = 0;
    if (t > labels.length - 1) t = labels.length - 1;
    return t;
  };

  // evaluate at fractional t:
  // - if both neighbors null => return {value: null}
  // - if both present => linear interpolate value + timestamp
  // - if only one present => return that side's value/date (nearest)
  const evaluateAtT = (t) => {
    const leftIndex = Math.floor(t);
    const rightIndex = Math.ceil(t);
    const alpha = t - leftIndex;

    const vLeft = values[leftIndex];
    const vRight = values[rightIndex];
    const dLeft = anchorDates[leftIndex];
    const dRight = anchorDates[rightIndex];

    // both missing
    if ((vLeft == null || isNaN(vLeft)) && (vRight == null || isNaN(vRight))) {
      return { value: null, date: null };
    }

    // both present => interpolate
    if (vLeft != null && vRight != null) {
      const interpValue = vLeft * (1 - alpha) + vRight * alpha;
      const ts = dLeft.getTime() * (1 - alpha) + dRight.getTime() * alpha;
      return { value: interpValue, date: new Date(ts) };
    }

    // only left exists
    if (vLeft != null) {
      return { value: vLeft, date: dLeft };
    }

    // only right exists
    return { value: vRight, date: dRight };
  };

  const fmtDate = (dateObj) => {
    if (!dateObj) return "";
    const d = dateObj.getDate();
    const m = monthNames[dateObj.getMonth()];
    const y = dateObj.getFullYear();
    return `${d} ${m} ${y}`;
  };

  const findNearestFromGlobal = (globalX) => {
    const t = globalXToT(globalX);
    return evaluateAtT(t);
  };

  // panResponder to handle press + drag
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
        // keep tooltip visible; could clear here if desired
      },
    })
  ).current;

  // compute tooltip X inside visible viewport (clamped)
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

  // ---------- render ----------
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
            <Path d={linePath} stroke="#C19945" strokeWidth={moderateScale(3.5)} fill="none" />

            {/* vertical dashed selector + dot (globalX in SVG coords) */}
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
                <Circle cx={selectedXGlobal} cy={yScale(selectedValue)} r={moderateScale(5)} fill="#C19945" />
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
                <SvgText x={selectedXGlobal - moderateScale(40)} y={verticalScale(10)} textAnchor="end">
                  <TSpan fill="gray" fontSize={moderateScale(8)} dx={moderateScale(8)}>
                    AED{" "}
                  </TSpan>
                  <TSpan fill="#C19945" fontSize={moderateScale(13)} dx={moderateScale(11)} fontWeight="700">
                    {selectedValue}
                  </TSpan>
                </SvgText>

                <SvgText x={selectedXGlobal} y={verticalScale(10)} textAnchor="middle" fontSize={moderateScale(13)} fill="#000">
                  |
                </SvgText>

                <SvgText x={selectedXGlobal + moderateScale(5)} y={verticalScale(10)} textAnchor="start" fontSize={moderateScale(13)} fill="#000" fontWeight="700">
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
