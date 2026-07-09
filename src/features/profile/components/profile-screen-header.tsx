import { ChevronLeft, LogOut } from 'lucide-react-native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

type ProfileScreenHeaderProps = {
  onPressBack?: () => void;
  onPressLogout?: () => void;
  showLogout?: boolean;
};

export function ProfileScreenHeader({
  onPressBack,
  onPressLogout,
  showLogout = true,
}: ProfileScreenHeaderProps) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Go back"
        onPress={onPressBack}
        style={styles.iconButton}
      >
        <ChevronLeft color="#386EFF" size={20} strokeWidth={2.2} />
      </Pressable>

      <Text style={styles.title}>Profile</Text>

      {showLogout ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Logout"
          onPress={onPressLogout}
          style={styles.iconButton}
        >
          <LogOut color="#386EFF" size={18} strokeWidth={2.2} />
        </Pressable>
      ) : (
        <View style={styles.iconSpacer} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#E8F0FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconSpacer: {
    width: 40,
    height: 40,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    fontWeight: 'normal',
    color: '#1a1a2e',
  },
});
