// what: empty space under the last grid cards, so they scroll clear of the "+" button.
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

export function FabClearance() {
  return <View style={styles.space} />;
}

const styles = StyleSheet.create(theme => ({
  space: {
    height: theme.size.fab + theme.space.xl,
  },
}));
