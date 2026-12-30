import { StyleSheet } from "react-native-unistyles";

const space = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32, xxxl: 48 } as const;

const radius = { sm: 6, md: 10, lg: 16, xl: 24, pill: 999 } as const;

const curve = "continuous" as const;

const size = {
  hiddenView: 1,
  iconSm: 18,
  icon: 24,
  tabIcon: 26,
  fab: 56,
  photo: 180,
  cardPhoto: 116,
  hero: 250,
  dot: 20,
  stepButton: 36,
  roundButton: 40,
  amount: 64,
  letter: 44,
  progress: 5,
  timerBar: 3,
  timerTile: 96,
  rating: 16,
  ratingInput: 40,
  plateHalfHit: 24,
  ratingHit: 48,
  entryPhoto: 56,
} as const;

const border = { thin: 1, mark: 2 } as const;

const shadow = { fab: "0px 6px 14px rgba(0, 0, 0, 0.25)", float: "0px 2px 6px rgba(0, 0, 0, 0.18)" } as const;

const FONT = "Outfit";

const text = {
  display: { fontFamily: FONT, fontSize: 32, lineHeight: 38, fontWeight: "800" },
  title: { fontFamily: FONT, fontSize: 22, lineHeight: 28, fontWeight: "700" },
  body: { fontFamily: FONT, fontSize: 16, lineHeight: 22, fontWeight: "400" },
  label: { fontFamily: FONT, fontSize: 14, lineHeight: 18, fontWeight: "600" },
  caption: { fontFamily: FONT, fontSize: 12, lineHeight: 16, fontWeight: "500" },
  // why: Cook mode's step, read from across the kitchen.
  cook: { fontFamily: FONT, fontSize: 29, lineHeight: 36, fontWeight: "600", letterSpacing: -0.3 },
} as const;

const shared = { space, radius, curve, size, border, shadow, text } as const;

// what: ground is the screen, card the white surface on it, have the "I have it" olive, note the yellow Next-time box;
const light = {
  ...shared,
  colors: {
    background: "#F3F4F1",
    card: "#FFFFFF",
    border: "#E3E5DF",
    text: "#14160F",
    textMuted: "#6B7065",
    textInverted: "#FFFFFF",
    accent: "#F2A91D",
    onAccent: "#14160F",
    have: "#3E4D22",
    haveSoft: "#E6EDD8",
    note: "#FFF1D2",
    noteInk: "#8B5A00",
    danger: "#B5441E",
    scrim: "rgba(20, 22, 15, 0.4)",
    overlay: "rgba(255, 255, 255, 0.85)",
    // why: a recipe with no photo gets one of these tiles, picked by its id so it never changes.
    tiles: ["#F7E3B5", "#DCE6C8", "#F2CDBE", "#D9E2E3", "#E9DCCB"],
  },
} as const;

// what: Cook mode only. Same keys as light so a ScopedTheme swaps the whole palette; amounts use accent.
const cookDark = {
  ...shared,
  colors: {
    background: "#121410",
    card: "#1C1F18",
    border: "#2A2D25",
    text: "#FFFFFF",
    textMuted: "#A5AA9C",
    textInverted: "#14160F",
    accent: "#F2A91D",
    onAccent: "#14160F",
    have: "#8FA860",
    haveSoft: "#2C3522",
    note: "#3A3220",
    noteInk: "#F2C46A",
    danger: "#E0775A",
    scrim: "rgba(0, 0, 0, 0.6)",
    overlay: "rgba(28, 31, 24, 0.85)",
    tiles: ["#3A3220", "#2C3522", "#3A2A22", "#26302F", "#332C24"],
  },
} as const;

const themes = { light, cookDark } as const;

const breakpoints = { xs: 0, sm: 360, md: 480, lg: 768, xl: 1024 } as const;

type AppThemes = typeof themes;
type AppBreakpoints = typeof breakpoints;

declare module "react-native-unistyles" {
  export interface UnistylesThemes extends AppThemes {}
  export interface UnistylesBreakpoints extends AppBreakpoints {}
}

StyleSheet.configure({
  themes,
  breakpoints,
  settings: { initialTheme: "light" },
});
