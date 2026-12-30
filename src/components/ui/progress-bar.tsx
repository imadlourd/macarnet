// what: a saffron bar filled to a percent: Cook mode's step progress (bold) and each running timer's (thin).
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

interface Props {
  percent: number;
  variant: "bold" | "thin";
}

export function ProgressBar({ percent, variant }: Props) {
  return <View style={styles.bar(Math.min(100, Math.max(0, percent)), variant === "bold")} />;
}

const styles = StyleSheet.create(theme => ({
  // why: one view, the fill drawn as a hard-stop gradient, instead of a track view holding a fill view.
  bar: (percent: number, bold: boolean) => ({
    height: bold ? theme.size.progress : theme.size.timerBar,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundImage: `linear-gradient(to right, ${theme.colors.accent} ${percent}%, ${theme.colors.border} ${percent}%)`,
  }),
}));
