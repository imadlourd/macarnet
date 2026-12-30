import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export function RowGap() {
  return <View style={styles.gap} />;
}

const styles = StyleSheet.create(theme => ({
  gap: {
    height: theme.space.sm,
  },
}));
