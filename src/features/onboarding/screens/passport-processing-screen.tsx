import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/ui/button';
import { usePassportProcessing } from '@/features/onboarding/hooks/usePassportProcessing';

import { ProcessingRadialLoader } from '../components/processing-radial-loader';

const PASSPORT_LOADING_GIF = require('../../../../assets/animations/passport-loading.gif');

const TRUST_ITEMS = [
  { label: 'Encrypted', icon: 'shield-outline' },
  { label: 'Private', icon: 'lock-closed-outline' },
  { label: 'Fast', icon: 'rocket-outline' },
] as const;

export function PassportProcessingScreen() {
  const router = useRouter();
  const { width } = useWindowDimensions();
  const { state, isProcessing, start } = usePassportProcessing();

  useEffect(() => {
    void start();
  }, [start]);

  useEffect(() => {
    if (state !== 'completed') return;
    router.replace('/onboarding/passport-details-review');
  }, [router, state]);

  const gifSize = Math.max(160, Math.min(240, Math.floor(width * 0.56)));
  const trustCircleSize = Math.max(48, Math.min(56, Math.floor(width * 0.14)));
  const trustIconSize = Math.max(
    16,
    Math.min(18, Math.floor(trustCircleSize * 0.34)),
  );

  return (
    <SafeAreaView
      className="flex-1 bg-white"
      edges={['top', 'left', 'right', 'bottom']}
    >
      <ScrollView
        bounces={false}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <View className="flex-1 px-4 pt-4">
          <View className="flex-row items-center justify-between">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              hitSlop={10}
              className="h-10 w-10 items-center justify-center rounded-full bg-[#eef2ff]"
            >
              <Ionicons name="arrow-back" size={18} color="#5b6bff" />
            </Pressable>
            <View className="w-10" />
          </View>

          <View className="flex-1 items-center pt-10 pb-6">
            <Image
              source={PASSPORT_LOADING_GIF}
              resizeMode="contain"
              style={{ width: gifSize, height: gifSize }}
            />

            <Text className="mt-6 text-center text-[18px] font-semibold leading-7 text-ink">
              Securely Processing Your Details
            </Text>

            <Text className="mt-2 max-w-[320px] text-center text-[14px] leading-6 text-ink-description">
              Your information is being safely analyzed to personalize your visa
              process and help avoid missing documents or delays.
            </Text>

            {isProcessing ? (
              <View className="mt-[30px] items-center justify-center">
                <ProcessingRadialLoader size={72} />
              </View>
            ) : null}

            {state === 'failed' ? (
              <View className="mt-6 w-full max-w-[340px]">
                <Button
                  label="Try Again"
                  variant="outline"
                  onPress={() => void start()}
                />
              </View>
            ) : null}

            <View className="mt-[30px] w-full flex-row items-center justify-center">
              {TRUST_ITEMS.map((item) => (
                <View
                  key={item.label}
                  className="items-center"
                  style={{ width: trustCircleSize + 24 }}
                >
                  <View
                    className="items-center justify-center rounded-full bg-[#dbe5ff]"
                    style={{ width: trustCircleSize, height: trustCircleSize }}
                  >
                    <Ionicons
                      name={item.icon}
                      size={trustIconSize}
                      color="#386EFF"
                    />
                  </View>
                  <Text
                    className="mt-2 font-normal text-[#7b828f]"
                    style={{ fontSize: 12, lineHeight: 16 }}
                  >
                    {item.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
