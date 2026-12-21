import React, { useEffect } from 'react';
import { StyleSheet, View, DimensionValue } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  cancelAnimation,
} from 'react-native-reanimated';
import { useThemeColors } from '../theme/colors';

interface SkeletonBoxProps {
  width?: DimensionValue;
  height?: number;
  borderRadius?: number;
}

export const SkeletonBox = React.memo(function SkeletonBox({
  width = '100%',
  height = 16,
  borderRadius = 8,
}: SkeletonBoxProps) {
  const { colors } = useThemeColors();
  const opacity = useSharedValue(0.35);

  useEffect(() => {
    opacity.value = withRepeat(withTiming(0.85, { duration: 750 }), -1, true);
    return () => {
      cancelAnimation(opacity);
    };
  }, [opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        { width, height, borderRadius, backgroundColor: colors.border },
        animatedStyle,
      ]}
    />
  );
});

export const MapSkeleton = React.memo(function MapSkeleton() {
  const { colors } = useThemeColors();
  return (
    <View style={[styles.mapSkeletonContainer, { backgroundColor: colors.surface }]}>
      <View style={[styles.skeletonCard, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}>
        <SkeletonBox width={140} height={22} borderRadius={999} />
        <View style={styles.spacer} />
        <SkeletonBox width="75%" height={20} />
        <View style={styles.spacerSmall} />
        <SkeletonBox width="55%" height={14} />
        <View style={styles.spacer} />
        <SkeletonBox width="100%" height={42} borderRadius={10} />
      </View>
    </View>
  );
});

export const HospitalListSkeleton = React.memo(function HospitalListSkeleton() {
  const { colors } = useThemeColors();
  return (
    <View style={styles.listSkeletonContainer}>
      {[1, 2, 3].map((item) => (
        <View
          key={item}
          style={[styles.skeletonCard, { backgroundColor: colors.surfaceCard, borderColor: colors.border }]}
        >
          <View style={styles.rowBetween}>
            <SkeletonBox width="65%" height={18} />
            <SkeletonBox width={60} height={22} borderRadius={6} />
          </View>
          <View style={styles.spacerSmall} />
          <SkeletonBox width="85%" height={14} />
          <View style={styles.spacerSmall} />
          <SkeletonBox width="45%" height={14} />
        </View>
      ))}
    </View>
  );
});

const styles = StyleSheet.create({
  mapSkeletonContainer: { flex: 1, justifyContent: 'flex-end', padding: 16 },
  listSkeletonContainer: { gap: 10 },
  skeletonCard: { borderRadius: 16, padding: 16, borderWidth: 1 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  spacer: { height: 12 },
  spacerSmall: { height: 8 },
});