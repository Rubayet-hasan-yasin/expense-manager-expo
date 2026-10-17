import NetInfo, {
  useNetInfo as useRNNetInfo,
  NetInfoState,
  NetInfoStateType,
} from '@react-native-community/netinfo';

export { NetInfo, useRNNetInfo };
export type { NetInfoState, NetInfoStateType };

/**
 * Hook to retrieve and subscribe to real-time network info.
 *
 * @example
 * ```tsx
 * const { isConnected, isInternetReachable, isOnline, isOffline, type } = useNetInfo();
 * ```
 */
export function useNetInfo() {
  const netInfo = useRNNetInfo();

  return {
    ...netInfo,
    isOffline: netInfo.isConnected === false || netInfo.isInternetReachable === false,
    isOnline: Boolean(netInfo.isConnected && netInfo.isInternetReachable !== false),
  };
}

/**
 * One-shot helper to get current network state.
 */
export async function getNetInfo(): Promise<NetInfoState> {
  return NetInfo.fetch();
}

/**
 * One-shot helper to check if device is currently online.
 */
export async function isDeviceOnline(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return Boolean(state.isConnected && state.isInternetReachable !== false);
}
