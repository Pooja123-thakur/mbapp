import { MMKV } from 'react-native-mmkv';

import { MMKV_NAMESPACES } from '@/config/constants';

export const appStorage = new MMKV({ id: MMKV_NAMESPACES.app });

export const offlineStorage = new MMKV({ id: MMKV_NAMESPACES.offline });
