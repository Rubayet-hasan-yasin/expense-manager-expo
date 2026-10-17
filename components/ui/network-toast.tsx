import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useNetInfo } from '@/hooks/use-net-info';

export function NetworkToast() {
  const insets = useSafeAreaInsets();
  const { isConnected, isInternetReachable } = useNetInfo();

  // Track if we were offline previously to show "Back online"
  const wasOffline = useRef(false);
  const [toastStatus, setToastStatus] = useState<'hidden' | 'offline' | 'restored'>('hidden');
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const translateY = useSharedValue(120);
  const opacity = useSharedValue(0);

  useEffect(() => {
    // Wait until network status is determined
    if (isConnected === null) return;

    const isOfflineNow = isConnected === false || isInternetReachable === false;

    if (isOfflineNow) {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
        hideTimer.current = null;
      }
      wasOffline.current = true;
      setToastStatus('offline');
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
      translateY.value = withSpring(0, { damping: 16, stiffness: 140 });
      opacity.value = withTiming(1, { duration: 180 });
    } else {
      // If returning online after being offline
      if (wasOffline.current) {
        wasOffline.current = false;
        setToastStatus('restored');
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
        translateY.value = withSpring(0, { damping: 16, stiffness: 140 });
        opacity.value = withTiming(1, { duration: 180 });

        if (hideTimer.current) clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
          translateY.value = withTiming(120, { duration: 280 });
          opacity.value = withTiming(0, { duration: 220 });
          setTimeout(() => {
            setToastStatus('hidden');
          }, 300);
        }, 2500);
      } else {
        // App launched online: stay hidden
        setToastStatus('hidden');
        translateY.value = 120;
        opacity.value = 0;
      }
    }

    return () => {
      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
      }
    };
  }, [isConnected, isInternetReachable]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  if (toastStatus === 'hidden') return null;

  const isRestored = toastStatus === 'restored';

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.container,
        { bottom: Math.max(insets.bottom + 16, 24) },
        animatedStyle,
      ]}
    >
      <View
        style={[
          styles.pill,
          isRestored ? styles.pillRestored : styles.pillOffline,
        ]}
      >
        <Ionicons
          name={isRestored ? 'checkmark-circle' : 'cloud-offline'}
          size={17}
          color="#ffffff"
          style={styles.icon}
        />
        <Text style={styles.text}>
          {isRestored ? 'Back online' : 'No internet connection'}
        </Text>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    alignItems: 'center',
    zIndex: 999999,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 8,
  },
  pillOffline: {
    backgroundColor: '#18181b', // dark zinc
    borderWidth: 1,
    borderColor: '#3f3f46',
  },
  pillRestored: {
    backgroundColor: '#059669', // emerald green
    borderWidth: 1,
    borderColor: '#10b981',
  },
  icon: {
    marginRight: 8,
  },
  text: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
