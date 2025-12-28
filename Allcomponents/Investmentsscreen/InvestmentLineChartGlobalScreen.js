// InvestmentLineChartGlobalScreen.js
import React, { useState, useMemo, useEffect } from "react";
import { View, PanResponder, useWindowDimensions } from "react-native";
import Svg, {
  Path,
  Line,
  Text as SvgText,
  Circle,
  G,
  TSpan,
} from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

export default function InvestmentLineChartGlobalScreen({ data: dataobj }) {

  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  /* ---------------- PROCESS DATA (DAILY + MONTH TICKS) ---------------- */

  const { points, monthTicks } = useMemo(() => {
    if (!dataobj) return { points: [], monthTicks: [] };

    const points = [];
    const monthTicks = [];

const sortedMonths = Object.keys(dataobj)
  .sort((a, b) => monthNames.indexOf(a) - monthNames.indexOf(b));

const lastSixMonths = sortedMonths.slice(-6);

lastSixMonths.forEach((month) => {
  const arr = dataobj[month];
  if (!arr?.length) return;

  const startIndex = points.length;

  arr.forEach(d => {
    points.push({
      date: new Date(d.rawDate),
      value: d.balance,
    });
  });

  monthTicks.push({ month, index: startIndex });
});

    return { points, monthTicks };
  }, [dataobj]);

  const cleanData = points.map(p => Number.isFinite(p.value) ? p.value : 0);
  const isReady = points.length > 0;

  /* ---------------- LAYOUT ---------------- */

  const { width: screenWidth } = useWindowDimensions();
  const height = verticalScale(170);
  const svgWidth = screenWidth - scale(42);
  const paddingLeft = scale(30);
  const paddingRight = scale(1);

  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35);
  const numLines = 4;
  const step = (bottomLimit - topLimit) / (numLines - 1);

  /* ---------------- SCALES ---------------- */

  const xScale = (i) => {
    if (points.length <= 1) return paddingLeft;
    return (
      paddingLeft +
      (i / (points.length - 1)) *
        (svgWidth - paddingLeft - paddingRight)
    );
  };

  const max = Math.max(...cleanData);
  const min = Math.min(...cleanData);

  const yScale = (value) => {
    const chartHeight = bottomLimit - topLimit;
    const range = max - min || 1;
    return topLimit + ((max - value) / range) * chartHeight;
  };

  /* ---------------- LINE PATH ---------------- */

  const linePath = d3
    .line()
    .x((_, i) => xScale(i))
    .y(d => yScale(d))
    .curve(d3.curveMonotoneX)(cleanData);

  /* ---------------- TOUCH HANDLING ---------------- */

  const [selectedX, setSelectedX] = useState(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

  const handleTouch = (x) => {
    const usable = svgWidth - paddingLeft - paddingRight;
    const ratio = (x - paddingLeft) / usable;
    const index = Math.round(ratio * (points.length - 1));
    const clamped = Math.max(0, Math.min(points.length - 1, index));

    const p = points[clamped];
    if (!p) return;

    setSelectedX(xScale(clamped));
    setSelectedValue(p.value);
    setSelectedDate(p.date);
  };

  const panResponder = useMemo(() => {
    if (!isReady) return null;

    return PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: ({ nativeEvent }) => {
        handleTouch(nativeEvent.locationX);
      },
      onPanResponderMove: ({ nativeEvent }) => {
        handleTouch(nativeEvent.locationX);
      },
    });
  }, [isReady, points.length]);

  useEffect(() => {
    setSelectedX(null);
    setSelectedValue(null);
    setSelectedDate(null);
  }, [points.length]);

  const fmtDate = (d) =>
    `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;

  if (!isReady) return <View />;

  /* ---------------- RENDER ---------------- */

  return (
    <View style={{ height: verticalScale(165), alignItems: "center", backgroundColor: "#fff" }}>
      <View style={{ width: svgWidth, height }}>
        <View style={{ position: "absolute", inset: 0 }} {...panResponder.panHandlers}>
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

            {/* SELECTION */}
            {selectedX !== null && (
              <>
                <Line
                  x1={selectedX}
                  x2={selectedX}
                  y1={topLimit}
                  y2={bottomLimit}
                  stroke="#C19945"
                  strokeDasharray="6 4"
                />
                <Circle
                  cx={selectedX}
                  cy={yScale(selectedValue)}
                  r={moderateScale(5)}
                  fill="#C19945"
                />
              </>
            )}

            {/* MONTH LABELS */}
            {monthTicks.map(({ month, index }) => (
              <SvgText
                key={month}
                x={xScale(index)}
                y={height - verticalScale(5)}
                fill="rgba(0,0,0,0.45)"
                fontSize={moderateScale(12)}
                textAnchor="middle"
                fontWeight="500"
              >
                {month}
              </SvgText>
            ))}

            {/* TOOLTIP */}
            {selectedDate && (
              <G>
                <SvgText x={selectedX - moderateScale(40)} y={verticalScale(10)} textAnchor="end">
                  <TSpan fill="gray" fontSize={moderateScale(8)} dx={moderateScale(-5)}>AED </TSpan>
                  <TSpan fill="#C19945" fontSize={moderateScale(13)} dx={moderateScale(20)} fontWeight="700">
                    {Math.floor(selectedValue)}
                  </TSpan>
                </SvgText>

                <SvgText
                  x={selectedX}
                  y={verticalScale(10)}
                  textAnchor="middle"
                  fontSize={moderateScale(13)}
                  fill="#000"
                >
                  |
                </SvgText>

                <SvgText
                  x={selectedX + moderateScale(5)}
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
        </View>
      </View>
    </View>
  );
}
