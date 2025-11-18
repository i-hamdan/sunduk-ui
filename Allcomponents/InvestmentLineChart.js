import React, { useState, useRef } from "react";
import {
  View,
  ScrollView,
  PanResponder,
  useWindowDimensions,
} from "react-native";
import Svg, { Path, Line, Text as SvgText, Circle } from "react-native-svg";
import * as d3 from "d3-shape";
import { scale, verticalScale, moderateScale } from "react-native-size-matters";

export default function InvestmentLineChart() {
  // Full-Year Data (12 months)
  const data = [
    2000, 4500, 8000, 6000, 7000, 9000,
    6500, 7200, 8100, 9300, 8800, 10200
  ];

  const labels = [
    "Jan","Feb","Mar","Apr","May","Jun",
    "Jul","Aug","Sep","Oct","Nov","Dec"
  ];

  const { width: screenWidth } = useWindowDimensions();

  const height = verticalScale(160);
  const svgWidth = (screenWidth - scale(40)) * 2; // full scrollable width
  const paddingLeft = scale(25);
  const paddingRight = scale(25);

  const topLimit = verticalScale(30);
  const bottomLimit = height - verticalScale(35); // don't cover label area
  const numLines = 4;
  const step = (bottomLimit - topLimit) / (numLines - 1);

  const xScale = (i) =>
    paddingLeft +
    (i / (labels.length - 1)) * (svgWidth - paddingLeft - paddingRight);

  const max = Math.max(...data);
  const min = Math.min(...data);

  const yScale = (value) => {
    const chartHeight = bottomLimit - topLimit;
    return topLimit + ((max - value) / (max - min)) * chartHeight;
  };

  const linePath = d3
    .line()
    .x((d, i) => xScale(i))
    .y((d) => yScale(d))
    .curve(d3.curveMonotoneX)(data);

  const [selectedIndex, setSelectedIndex] = useState(null);

  const findNearestIndex = (touchXGlobal) => {
    // touchXGlobal should be in SVG coordinate space (0..svgWidth)
    let nearest = 0;
    let minDist = Infinity;
    labels.forEach((_, i) => {
      const dx = Math.abs(touchXGlobal - xScale(i));
      if (dx < minDist) {
        minDist = dx;
        nearest = i;
      }
    });
    return nearest;
  };

  // track ScrollView offset so pan overlay can map local touch -> global svg x
  const [scrollX, setScrollX] = useState(0);
  const scrollRef = useRef(null);

  const panResponder = useRef(
    PanResponder.create({
      // overlay should capture touches for drag in graph area
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,

      onPanResponderGrant: (evt, gestureState) => {
        // locationX is local to overlay; add scroll offset to get SVG space X
        const localX = evt.nativeEvent.locationX;
        const globalX = localX + scrollX;
        setSelectedIndex(findNearestIndex(globalX));
      },

      onPanResponderMove: (evt, gestureState) => {
        const localX = evt.nativeEvent.locationX;
        const globalX = localX + scrollX;
        setSelectedIndex(findNearestIndex(globalX));
      },

      onPanResponderRelease: () => {
        // keep selectedIndex (or optionally clear)
      },

      onPanResponderTerminationRequest: () => true,
    })
  ).current;

  return (
    <View style={{ height: verticalScale(160), alignItems: "center"}}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        ref={scrollRef}
        onScroll={(e) => setScrollX(e.nativeEvent.contentOffset.x)}
        scrollEventThrottle={16}
        // add some padding so first/last points are nicely visible
        contentContainerStyle={{ paddingHorizontal: 0 }}
      >
        {/* container relative so overlay can be absolutely positioned on top of chart area only */}
        <View style={{ width: svgWidth, height, position: "relative" }}>
          <Svg width={svgWidth} height={height}>
            {/* BG Lines */}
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

            {/* Line Path */}
            <Path
              d={linePath}
              stroke="#C19945"
              strokeWidth={moderateScale(3.5)}
              fill="none"
            />

            {/* Vertical Line */}
            {selectedIndex !== null && (
               <Line
                 x1={xScale(selectedIndex)}
                 x2={xScale(selectedIndex)}
                 y1={topLimit}
                 y2={bottomLimit}
                 stroke="#C19945"
                 strokeWidth={1}
                 strokeDasharray="6 4"
               />
            )}

            {/* Dot */}
            {selectedIndex !== null && (
              <Circle
                cx={xScale(selectedIndex)}
                cy={yScale(data[selectedIndex])}
                r={moderateScale(5)}
                fill="#C19945"
              />
            )}

            {/* Labels: keep them interactive (taps) but allow scroll when dragging on labels */}
            {labels.map((label, i) => (
              <SvgText
                key={i}
                x={xScale(i)}
                y={height - verticalScale(5)}
                fill="rgba(0,0,0,0.45)"
                fontSize={moderateScale(11)}
                textAnchor="middle"
                onPress={() => {
                  // tapping a label should select it (and keep ScrollView behavior)
                  setSelectedIndex(i);
                  // optionally you can also scroll to center that x: scrollRef.current?.scrollTo(...)
                }}
              >
                {label}
              </SvgText>
            ))}

            {/* Value Label */}
            {selectedIndex !== null && (

            
              <SvgText
                x={xScale(selectedIndex)}
                y={yScale(data[selectedIndex]) - verticalScale(10)}
                fill="#000"
                fontSize={moderateScale(11)}
                textAnchor="middle"
              >
                {data[selectedIndex]}
              </SvgText>
            )}
          </Svg>

          {/* Transparent overlay for gesture handling, only covering the chart area (NOT labels) */}
          <View
            {...panResponder.panHandlers}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: svgWidth,
              // cover only up to bottomLimit (chart plotting area). This leaves labels area touchable by ScrollView.
              height: bottomLimit,
              // keep it transparent but ensure it receives touches
              backgroundColor: "transparent",
            }}
            // allow touches to pass-through vertically to ScrollView when needed
            pointerEvents="auto"
          />
        </View>
      </ScrollView>
    </View>
  );
}
