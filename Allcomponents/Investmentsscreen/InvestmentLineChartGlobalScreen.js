// InvestmentLineChartGlobalScreen.js
import React, { useState, useRef, useMemo } from "react";
import { View, PanResponder, useWindowDimensions } from "react-native";
import Svg, { Path, Line, Text as SvgText, Circle, G, TSpan } from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

export default function InvestmentLineChartGlobalScreen({ data: dataarray }) {
  const { width: screenWidth } = useWindowDimensions();
  const [selected, setSelected] = useState(null);

  // -------------------------------
  // PROCESS DATA (KEEP DAILY POINTS)
  // -------------------------------
  const processed = useMemo(() => {
    if (!dataarray) return { points: [], monthTicks: [] };

    const all = [];

    Object.keys(dataarray).forEach(monthKey => {
      (dataarray[monthKey] || []).forEach(item => {
        const ts = new Date(item.rawDate).getTime();
        all.push({
          ts,
          date: new Date(ts),
          balance: Number(item.balance ?? 0),
        });
      });
    });

    if (!all.length) return { points: [], monthTicks: [] };

    // sort ascending by day
    all.sort((a, b) => a.ts - b.ts);

    // last 6 months range
    const lastTs = all[all.length - 1].ts;
    const sixMonthsAgo = new Date(lastTs);
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const points = all.filter(p => p.ts >= sixMonthsAgo.getTime());

    // month labels (first occurrence per month in range)
    const seen = new Set();
    const monthTicks = points.filter(p => {
      const key = `${p.date.getFullYear()}-${p.date.getMonth()}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    return { points, monthTicks };
  }, [dataarray]);

  const { points, monthTicks } = processed;

  // -------------------------------
  // CHART GEOMETRY (TIME BASED)
  // -------------------------------
  const height = verticalScale(170);
  const svgWidth = screenWidth - scale(42);
  const paddingLeft = scale(25);
  const paddingRight = scale(25);
  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35);

  if (!points.length) return null;

  const minTs = points[0].ts;
  const maxTs = points[points.length - 1].ts;
  const usableWidth = svgWidth - paddingLeft - paddingRight;

  const xFromTs = ts =>
    paddingLeft + ((ts - minTs) / (maxTs - minTs)) * usableWidth;

  const balances = points.map(p => p.balance);
  const max = Math.max(...balances);
  const min = Math.min(...balances);
  const range = max - min || 1;

  const yFromVal = v =>
    topLimit + ((max - v) / range) * (bottomLimit - topLimit);

  const linePath = d3
    .line()
    .x(p => xFromTs(p.ts))
    .y(p => yFromVal(p.balance))
    .curve(d3.curveMonotoneX)(points);

  const monthNames = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  const fmtDate = d => `${d.getDate()} ${monthNames[d.getMonth()]} ${d.getFullYear()}`;

  // -------------------------------
  // FIND NEAREST DAY FOR TOUCH
  // -------------------------------
  const findNearestPoint = globalX => {
    const t = minTs + ((globalX - paddingLeft) / usableWidth) * (maxTs - minTs);
    let nearest = points[0];

    for (let i = 1; i < points.length; i++) {
      if (Math.abs(points[i].ts - t) < Math.abs(nearest.ts - t)) {
        nearest = points[i];
      }
    }

    return nearest;
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: e => {
        const x = e.nativeEvent.locationX;
        setSelected(findNearestPoint(x));
      },
      onPanResponderMove: e => {
        const x = e.nativeEvent.locationX;
        setSelected(findNearestPoint(x));
      },
    })
  ).current;

  // -------------------------------
  // RENDER
  // -------------------------------
  return (
    <View style={{ height: verticalScale(165), alignItems: "center", backgroundColor: "#fff" }}>
      <View style={{ width: svgWidth, height, position: "relative" }}>
        <Svg width={svgWidth} height={height}>
          {/* Line */}
          <Path d={linePath} stroke="#C19945" strokeWidth={moderateScale(3.5)} fill="none" />

          {/* Month Labels */}
          {monthTicks.map((m, i) => (
            <SvgText
              key={i}
              x={xFromTs(m.ts)}
              y={height - verticalScale(5)}
              fill="rgba(0,0,0,0.45)"
              fontSize={moderateScale(12)}
              textAnchor="middle"
              fontWeight="500"
            >
              {monthNames[m.date.getMonth()]}
            </SvgText>
          ))}

          {/* Touch Indicator */}
          {selected && (
            <>
              <Line
                x1={xFromTs(selected.ts)}
                x2={xFromTs(selected.ts)}
                y1={topLimit}
                y2={bottomLimit}
                stroke="#C19945"
                strokeDasharray="6 4"
              />

              <Circle
                cx={xFromTs(selected.ts)}
                cy={yFromVal(selected.balance)}
                r={moderateScale(5)}
                fill="#C19945"
              />

              <SvgText x={xFromTs(selected.ts) - 40} y={10} textAnchor="end">
                <TSpan fill="gray" fontSize={8}>AED </TSpan>
                <TSpan fill="#C19945" fontSize={13} fontWeight="700">
                  {Math.round(selected.balance)}
                </TSpan>
              </SvgText>

              <SvgText x={xFromTs(selected.ts) + 5} y={10} textAnchor="start" fontSize={13} fontWeight="700">
                {fmtDate(selected.date)}
              </SvgText>
            </>
          )}
        </Svg>

        {/* Touch Layer */}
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
    </View>
  );
}
