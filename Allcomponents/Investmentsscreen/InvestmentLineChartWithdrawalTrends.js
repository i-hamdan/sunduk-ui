// InvestmentLineChartWithdrawalTrends.js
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

export default function InvestmentLineChartWithdrawalTrends({ data: dataobj }) {
  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

  const getLastNMonths = (endMonth, n = 6) => {
    const endIndex = monthNames.indexOf(endMonth);
    return Array.from({ length: n }, (_, i) =>
      monthNames[(endIndex - (n - 1 - i) + 12) % 12]
    );
  };

  /* ---------------- PROCESS DATA ---------------- */

  const { points, monthTicks } = useMemo(() => {
    if (!dataobj) return { points: [], monthTicks: [] };

    const points = [];
    const monthTicks = [];

    const dataMonths = Object.keys(dataobj).sort(
      (a, b) => monthNames.indexOf(a) - monthNames.indexOf(b)
    );

    if (!dataMonths.length) {
      return { points, monthTicks };
    }

    const lastMonth = dataMonths[dataMonths.length - 1];
    const displayMonths = getLastNMonths(lastMonth, 6);

    displayMonths.forEach((month) => {
      const monthIndex = monthTicks.length;
      const arr = dataobj[month];

if (Array.isArray(arr) && arr.length > 0) {
  arr.forEach((d) => {
    const date = new Date(d.rawDate);
    if (Number.isFinite(d.balance)) {
      points.push({
        date,
        value: d.balance,
        monthIndex,
        day: date.getDate(),
        daysInMonth: new Date(
          date.getFullYear(),
          date.getMonth() + 1,
          0
        ).getDate(),
      });
    }
  });
}


      monthTicks.push({
        month,
        monthIndex,
      });
    });

    return { points, monthTicks };
  }, [dataobj]);

  const isReady = points.length > 0;

  /* ---------------- LAYOUT ---------------- */

  const { width: screenWidth } = useWindowDimensions();
  const height = verticalScale(170);
  const svgWidth = screenWidth - scale(42);
  const paddingLeft = scale(30);
  const paddingRight = scale(20);

  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35);
  const numLines = 4;
  const step = (bottomLimit - topLimit) / (numLines - 1);

  /* ---------------- SCALES ---------------- */

  const monthXScale = (monthIndex) => {
    const usable = svgWidth - paddingLeft - paddingRight;
    return (
      paddingLeft +
      (monthIndex / (monthTicks.length - 1)) * usable
    );
  };

const xScale = (point) => {
  const usable = svgWidth - paddingLeft - paddingRight;
  const monthWidth = usable / monthTicks.length;

  const dayProgress =
    (point.day - 1) / Math.max(point.daysInMonth - 1, 1);

  return (
    paddingLeft +
    point.monthIndex * monthWidth +
    dayProgress * monthWidth
  );
};


  const values = points.map(p => p.value);
  const max = Math.max(...values);
  const min = Math.min(...values);

  const yScale = (value) => {
    const chartHeight = bottomLimit - topLimit;
    const range = max - min || 1;
    return topLimit + ((max - value) / range) * chartHeight;
  };

  /* ---------------- LINE PATH ---------------- */

  const linePath = d3
    .line()
    .defined(d => Number.isFinite(d.value)) // 🔥 skip empty months
    .x(d => xScale(d))
    .y(d => yScale(d.value))
    .curve(d3.curveMonotoneX)(points);

  /* ---------------- TOUCH ---------------- */

  const [selectedX, setSelectedX] = useState(null);
  const [selectedValue, setSelectedValue] = useState(null);
  const [selectedDate, setSelectedDate] = useState(null);

const handleTouch = (x) => {
  if (!points.length) return;

  let nearestPoint = null;
  let minDistance = Infinity;

  points.forEach(p => {
    const px = xScale(p);
    const distance = Math.abs(px - x);

    if (distance < minDistance) {
      minDistance = distance;
      nearestPoint = p;
    }
  });

  if (!nearestPoint) return;

  setSelectedX(xScale(nearestPoint));
  setSelectedValue(nearestPoint.value);
  setSelectedDate(nearestPoint.date);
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
  }, [isReady, points]);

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
            <Path d={linePath} stroke="#C19945" strokeWidth={moderateScale(2)} fill="none" />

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
            {monthTicks.map(({ month, monthIndex }) => (
              <SvgText
                key={month}
                x={monthXScale(monthIndex)}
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
