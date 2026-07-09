import { Ionicons } from '@expo/vector-icons';
import { Text, View } from 'react-native';
import type { BaseToastProps } from 'react-native-toast-message';

const toastBase = {
  borderLeftWidth: 4,
  borderRadius: 12,
  paddingHorizontal: 16,
  paddingVertical: 14,
  minHeight: 56,
  width: '92%' as const,
  shadowColor: '#0f172a',
  shadowOffset: { width: 0, height: 4 },
  shadowOpacity: 0.18,
  shadowRadius: 12,
  elevation: 16,
};

function ToastCard({
  text1,
  backgroundColor,
  borderColor,
  textColor,
}: BaseToastProps & {
  backgroundColor: string;
  borderColor: string;
  textColor: string;
}) {
  return (
    <View
      style={[toastBase, { backgroundColor, borderLeftColor: borderColor }]}
    >
      <Text
        style={{
          color: textColor,
          fontSize: 15,
          fontWeight: '600',
          lineHeight: 22,
        }}
      >
        {text1}
      </Text>
    </View>
  );
}

export const toastConfig = {
  success: (props: BaseToastProps) => (
    <ToastCard
      {...props}
      backgroundColor="#ecfdf5"
      borderColor="#10b981"
      textColor="#065f46"
    />
  ),
  error: (props: BaseToastProps) => (
    <ToastCard
      {...props}
      backgroundColor="#fef2f2"
      borderColor="#ef4444"
      textColor="#991b1b"
    />
  ),
  info: (props: BaseToastProps) => (
    <ToastCard
      {...props}
      backgroundColor="#eff6ff"
      borderColor="#3b82f6"
      textColor="#1e3a8a"
    />
  ),
  savedSuccess: (props: BaseToastProps) => (
    <View
      style={{
        width: '92%',
        borderRadius: 16,
        backgroundColor: '#fff',
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 0,
        shadowColor: '#0f172a',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
        elevation: 16,
        overflow: 'hidden',
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
        <View
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: '#e8f7ee',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Ionicons name="checkmark" size={20} color="#1f9d55" />
        </View>
        <View style={{ flex: 1, paddingBottom: 14 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: '#1f9d55' }}>
            {props.text1}
          </Text>
          {props.text2 ? (
            <Text
              style={{
                marginTop: 4,
                fontSize: 13,
                lineHeight: 18,
                color: '#8c95ac',
              }}
            >
              {props.text2}
            </Text>
          ) : null}
        </View>
      </View>
      <View style={{ height: 3, backgroundColor: '#1f9d55' }} />
    </View>
  ),
};
