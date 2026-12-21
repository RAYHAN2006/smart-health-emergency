import React, { useEffect, useCallback } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSpring,
  cancelAnimation,
} from 'react-native-reanimated';
import { useEmergencyStore } from '../store/emergencyStore';

function PanicButton() {
  // Precision Selectors Zustand
  const isPanicActive = useEmergencyStore((s) => s.isPanicActive);
  const triggerPanic = useEmergencyStore((s) => s.triggerPanic);
  const cancelPanic = useEmergencyStore((s) => s.cancelPanic);

  const pulseScale = useSharedValue(1);
  const pulseOpacity = useSharedValue(0.6);
  const buttonScale = useSharedValue(1);

  useEffect(() => {
    if (isPanicActive) {
      pulseScale.value = withRepeat(withTiming(1.45, { duration: 900 }), -1, false);
      pulseOpacity.value = withRepeat(withTiming(0, { duration: 900 }), -1, false);
    } else {
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
      pulseScale.value = withTiming(1, { duration: 250 });
      pulseOpacity.value = withTiming(0.45, { duration: 250 });
    }

    return () => {
      cancelAnimation(pulseScale);
      cancelAnimation(pulseOpacity);
    };
  }, [isPanicActive, pulseScale, pulseOpacity]);

  const pulseAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulseScale.value }],
    opacity: pulseOpacity.value,
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handlePressIn = useCallback(() => {
    buttonScale.value = withSpring(0.93);
  }, [buttonScale]);

  const handlePressOut = useCallback(() => {
    buttonScale.value = withSpring(1);
  }, [buttonScale]);

  const handlePress = useCallback(() => {
    if (isPanicActive) {
      cancelPanic();
    } else {
      triggerPanic();
    }
  }, [isPanicActive, cancelPanic, triggerPanic]);

  return (
    <View style={styles.wrapper}>
      {isPanicActive && <Animated.View style={[styles.pulseRing, pulseAnimatedStyle]} />}
      <Animated.View style={buttonAnimatedStyle}>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.button, isPanicActive && styles.buttonActive]}
        >
          <Text style={styles.buttonText}>
            {isPanicActive ? '🚨 BATALKAN DARURAT' : '🆘 PANIC SOS'}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    </View>
  );
}

export default React.memo(PanicButton);

const styles = StyleSheet.create({
  wrapper: { alignSelf: 'flex-end', justifyContent: 'center', alignItems: 'center' },
  pulseRing: {
    position: 'absolute',
    width: 170,
    height: 46,
    borderRadius: 9999,
    backgroundColor: '#EF4444',
  },
  button: {
    backgroundColor: '#D91B24',
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 9999,
    elevation: 6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
  },
  buttonActive: { backgroundColor: '#991B1B' },
  buttonText: { color: '#FFFFFF', fontWeight: 'bold', fontSize: 13, letterSpacing: 0.4 },
});