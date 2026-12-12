import React, { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import type { Theme } from '../theme/colors';

type OrbProps = {
  size?: number;
  theme: Theme;
  label?: string;
};

/**
 * The JARVIS orb. It breathes gently while idle; it does not imply that a
 * model or microphone is active.
 */
export function Orb({ size = 136, theme, label }: OrbProps) {
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          duration: 2600,
          easing: Easing.inOut(Easing.quad),
          toValue: 1,
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          duration: 2600,
          easing: Easing.inOut(Easing.quad),
          toValue: 0,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();

    return () => {
      animation.stop();
    };
  }, [pulse]);

  const scale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });
  const glowOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 0.8],
  });

  const middleSize = Math.round(size * 0.74);
  const coreSize = Math.round(size * 0.37);

  return (
    <Animated.View
      accessible
      accessibilityLabel={label ?? 'JARVIS assistant orb, idle'}
      style={[
        styles.outer,
        {
          borderColor: theme.border,
          height: size,
          width: size,
          borderRadius: size / 2,
          transform: [{ scale }],
        },
      ]}
    >
      <View
        style={[
          styles.middle,
          {
            borderColor: theme.accent,
            borderRadius: middleSize / 2,
            height: middleSize,
            width: middleSize,
          },
        ]}
      >
        <Animated.View
          style={[
            styles.glow,
            {
              backgroundColor: theme.accent,
              borderRadius: coreSize,
              height: coreSize,
              opacity: glowOpacity,
              width: coreSize,
            },
          ]}
        />
        <View
          style={[
            styles.core,
            {
              backgroundColor: theme.accent,
              borderRadius: coreSize / 2.6,
              height: coreSize / 1.3,
              width: coreSize / 1.3,
            },
          ]}
        />
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  outer: {
    alignItems: 'center',
    borderWidth: 1,
    justifyContent: 'center',
  },
  middle: {
    alignItems: 'center',
    borderWidth: 1,
    justifyContent: 'center',
  },
  glow: {
    position: 'absolute',
  },
  core: {
    position: 'absolute',
  },
});
