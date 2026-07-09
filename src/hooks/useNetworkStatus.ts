import NetInfo, { type NetInfoState } from '@react-native-community/netinfo';
import { useEffect, useState } from 'react';

export function useNetworkStatus() {
  const [online, setOnline] = useState(true);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state: NetInfoState) => {
      setOnline(
        Boolean(state.isConnected && state.isInternetReachable !== false),
      );
    });
    return () => unsubscribe();
  }, []);

  return { online };
}
