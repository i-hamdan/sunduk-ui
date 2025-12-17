// InvestmentLineChart.js
import React, { useState, useRef, useMemo } from "react";
import { View, ScrollView, PanResponder, useWindowDimensions } from "react-native";
import Svg, { Path, Line, Text as SvgText, Circle, G, TSpan } from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

export default function InvestmentLineChart({ data: dataObj }) {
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

  const monthNamesShort = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  // ---------- FLATTEN DAILY DATA ----------
  const dailyPoints = useMemo(() => {
    const arr = [];

    if (dataObj && typeof dataObj === "object") {
      Object.values(dataObj).forEach((monthArr) => {
        if (!Array.isArray(monthArr)) return;

        monthArr.forEach((it) => {
          const dateStr = it?.rawDateTime ?? it?.rawDate;
          if (!dateStr) return;

          const d = new Date(dateStr);
          if (isNaN(d.getTime())) return;

          const value = Number(it.balance);
          if (!Number.isFinite(value)) return;

          arr.push({
            ts: d.getTime(),
            date: d,
            value,
          });
        });
      });
    }

    return arr.sort((a, b) => a.ts - b.ts);
  }, [dataObj]);

  if (dailyPoints.length === 0) {
    return null;
  }

  // ---------- Y SCALE ----------
  const values = dailyPoints.map(p => p.value);
  const max = Math.max(...values);
  let min = Math.min(...values);
  if (min === max) min -= 1;

  const xScale = (i) =>
    paddingLeft +
    (i / (dailyPoints.length - 1)) *
    (svgWidth - paddingLeft - paddingRight);

  const yScale = (value) => {
    const chartHeight = bottomLimit - topLimit;
    return topLimit + ((max - value) / (max - min)) * chartHeight;
  };

  // ---------- LINE PATH (DAILY) ----------
  const linePath = d3
    .line()
    .x((d, i) => xScale(i))
    .y(d => yScale(d.value))
    .curve(d3.curveMonotoneX)(dailyPoints);

  // ---------- MONTH LABEL POSITIONS ----------
  const monthLabels = useMemo(() => {
    const result = [];
    let lastMonth = null;

    dailyPoints.forEach((p, i) => {
      const m = p.date.getMonth();
      if (m !== lastMonth) {
        result.push({
          index: i,
          label: monthNamesShort[m],
        });
        lastMonth = m;
      }
    });

    return result;
  }, [dailyPoints]);

  // ---------- INTERACTION ----------
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [scrollX, setScrollX] = useState(0);

  const getNearestIndex = (globalX) => {
    const usableWidth = svgWidth - paddingLeft - paddingRight;
    let t =
      ((globalX - paddingLeft) / usableWidth) *
      (dailyPoints.length - 1);

    t = Math.max(0, Math.min(dailyPoints.length - 1, t));
    return Math.round(t);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (evt) => {
        const globalX = evt.nativeEvent.locationX + scrollX;
        setSelectedIndex(getNearestIndex(globalX));
      },

      onPanResponderMove: (evt) => {
        const globalX = evt.nativeEvent.locationX + scrollX;
        setSelectedIndex(getNearestIndex(globalX));
      },
    })
  ).current;

  const selectedPoint = selectedIndex != null ? dailyPoints[selectedIndex] : null;

  const fmtDate = (d) =>
    `${d.getDate()} ${monthNamesShort[d.getMonth()]} ${d.getFullYear()}`;

  // ---------- RENDER ----------
  return (
    <View style={{ height: verticalScale(165), alignItems: "center", backgroundColor: "#fff" }}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
        scrollEventThrottle={16}
      >
        <View style={{ width: svgWidth, height }}>
          <Svg width={svgWidth} height={height}>
            {/* GRID */}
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

            {/* LINE */}
            <Path d={linePath} stroke="#C19945" strokeWidth={moderateScale(3.5)} fill="none" />

            {/* SELECTOR */}
            {selectedPoint && (
              <>
                <Line
                  x1={xScale(selectedIndex)}
                  x2={xScale(selectedIndex)}
                  y1={topLimit}
                  y2={bottomLimit}
                  stroke="#C19945"
                  strokeDasharray="6 4"
                />
                <Circle
                  cx={xScale(selectedIndex)}
                  cy={yScale(selectedPoint.value)}
                  r={moderateScale(5)}
                  fill="#C19945"
                />
              </>
            )}

            {/* MONTH LABELS */}
            {monthLabels.map(({ index, label }) => (
              <SvgText
                key={index}
                x={xScale(index)}
                y={height - verticalScale(5)}
                fontSize={moderateScale(12)}
                fill="rgba(0,0,0,0.45)"
                textAnchor="middle"
                fontWeight="500"
              >
                {label}
              </SvgText>
            ))}

            {/* TOOLTIP */}
            {selectedPoint && (
              <G>
                <SvgText x={xScale(selectedIndex)} y={verticalScale(10)} textAnchor="middle">
                  <TSpan fill="gray" fontSize={moderateScale(8)}>
                    AED{" "}
                  </TSpan>
                  <TSpan fill="#C19945" fontSize={moderateScale(13)} fontWeight="700">
                    {Math.round(selectedPoint.value)}
                  </TSpan>
                  <TSpan fill="#000" fontSize={moderateScale(11)}>
                    {" "} | {fmtDate(selectedPoint.date)}
                  </TSpan>
                </SvgText>
              </G>
            )}
          </Svg>

          {/* GESTURE LAYER */}
          <View
            {...panResponder.panHandlers}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: svgWidth,
              height: bottomLimit,
            }}
          />
        </View>
      </ScrollView>
    </View>
  );
}
