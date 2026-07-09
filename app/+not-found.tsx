import { Link, Stack } from 'expo-router';
import { Text, View } from 'react-native';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not found' }} />
      <View className="flex-1 items-center justify-center gap-3 bg-white p-6 dark:bg-zinc-950">
        <Text className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
          This screen does not exist.
        </Text>
        <Link href="/">
          <Text className="text-base font-semibold text-blue-600">
            Go to start
          </Text>
        </Link>
      </View>
    </>
  );
}
