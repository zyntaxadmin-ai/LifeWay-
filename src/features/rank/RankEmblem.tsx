import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';

import { emblemColors } from '@/ui/theme';

import { emblemLayers, type Layer, type Shape } from './emblems';

const BOX = 120;

function Shapes({ shapes, size }: { shapes: readonly Shape[]; size: number }) {
  return (
    <Svg width={size} height={size} viewBox={`0 0 ${BOX} ${BOX}`}>
      {shapes.map((shape, index) => {
        const paint = {
          fill: shape.fill ? emblemColors[shape.fill] : 'none',
          stroke: shape.stroke ? emblemColors[shape.stroke] : 'none',
          strokeWidth: shape.width ?? 0,
          strokeDasharray: shape.dash,
          strokeLinejoin: 'round' as const,
          strokeLinecap: 'round' as const,
          opacity: shape.opacity ?? 1,
        };
        return shape.kind === 'path' ? (
          <Path key={index} d={shape.d} {...paint} />
        ) : (
          <Circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} {...paint} />
        );
      })}
    </Svg>
  );
}

/** One layer. Only transform and opacity change, so nothing is laid out again. */
function MovingLayer({ layer, size }: { layer: Layer; size: number }) {
  const progress = useSharedValue(0);
  const { effect, seconds = 4, delay = 0, travel = 0 } = layer;

  useEffect(() => {
    const reverses = effect === 'pulse' || effect === 'twinkle';
    const cycle = withRepeat(
      withTiming(1, {
        duration: reverses ? (seconds * 1000) / 2 : seconds * 1000,
        easing: reverses ? Easing.inOut(Easing.sin) : Easing.linear,
      }),
      -1,
      reverses,
    );
    progress.value = 0;
    progress.value = delay > 0 ? withDelay(delay * 1000, cycle) : cycle;
  }, [effect, seconds, delay, progress]);

  const scale = size / BOX;
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    switch (effect) {
      case 'spin':
        return { transform: [{ rotate: `${p * 360}deg` }] };
      case 'spinBack':
        return { transform: [{ rotate: `${-p * 360}deg` }] };
      case 'pulse':
        return { opacity: interpolate(p, [0, 1], [0.45, 1]), transform: [{ scale: 1 + p * 0.04 }] };
      case 'twinkle':
        return { opacity: interpolate(p, [0, 1], [0.3, 1]), transform: [{ scale: 0.9 + p * 0.2 }] };
      case 'rise':
        return {
          opacity: interpolate(p, [0, 0.2, 0.8, 1], [0, 1, 0.8, 0]),
          transform: [{ translateY: -p * travel * scale }],
        };
      case 'fall':
        return {
          opacity: interpolate(p, [0, 0.2, 0.8, 1], [0, 1, 0.8, 0]),
          transform: [{ translateY: p * travel * scale }],
        };
      default:
        return {};
    }
  });

  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]}>
      <Shapes shapes={layer.shapes} size={size} />
    </Animated.View>
  );
}

type RankEmblemProps = {
  /** 0 for Warrior up to 9 for Mythical Immortal. */
  rank: number;
  size: number;
  /** Only the emblem of the current rank moves. */
  animate?: boolean;
  accessibilityLabel?: string;
};

/**
 * A rank emblem, drawn in code. Emblems are always drawn for a deep or dark
 * surface, so they use their own colors and ignore the theme.
 */
export function RankEmblem({ rank, size, animate = false, accessibilityLabel }: RankEmblemProps) {
  const reduceMotion = useReducedMotion();
  const moves = animate && !reduceMotion;
  return (
    <View
      accessible={!!accessibilityLabel}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
      style={{ width: size, height: size }}
    >
      {emblemLayers(rank).map((layer, index) =>
        moves && layer.effect !== 'none' ? (
          <MovingLayer key={index} layer={layer} size={size} />
        ) : layer.effect === 'rise' || layer.effect === 'fall' ? null : (
          <View key={index} style={StyleSheet.absoluteFill}>
            <Shapes shapes={layer.shapes} size={size} />
          </View>
        ),
      )}
    </View>
  );
}
