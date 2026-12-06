import { useState, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** The ends of a CSS gradient line at an angle across a box. */
function gradientLine(angle: number, width: number, height: number) {
  const radians = (angle * Math.PI) / 180;
  const x = Math.sin(radians);
  const y = -Math.cos(radians);
  const half = (Math.abs(width * x) + Math.abs(height * y)) / 2;
  return {
    x1: width / 2 - x * half,
    y1: height / 2 - y * half,
    x2: width / 2 + x * half,
    y2: height / 2 + y * half,
  };
}

type GradientBoxProps = {
  angle: number;
  from: string;
  to: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
};

/** A box with a two color gradient behind its content. Used only by the rank card and Rank screen. */
export function GradientBox({ angle, from, to, style, children }: GradientBoxProps) {
  const [box, setBox] = useState({ width: 0, height: 0 });
  return (
    <View
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setBox({ width, height });
      }}
      style={[style, styles.clip]}
    >
      {box.width > 0 ? (
        <Svg width={box.width} height={box.height} style={StyleSheet.absoluteFill}>
          <Defs>
            <LinearGradient id="box" gradientUnits="userSpaceOnUse" {...gradientLine(angle, box.width, box.height)}>
              <Stop offset="0" stopColor={from} />
              <Stop offset="1" stopColor={to} />
            </LinearGradient>
          </Defs>
          <Rect width={box.width} height={box.height} fill="url(#box)" />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({ clip: { overflow: 'hidden' } });
