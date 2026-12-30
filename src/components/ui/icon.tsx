import { SymbolView, type AndroidSymbol } from "expo-symbols";
import type { ColorValue } from "react-native";
import { withUnistyles } from "react-native-unistyles";

export type IconName =
  | "recipes"
  | "shopping"
  | "diary"
  | "settings"
  | "add"
  | "close"
  | "link"
  | "paste"
  | "type"
  | "expand"
  | "delete"
  | "search"
  | "more"
  | "back"
  | "minus"
  | "check"
  | "note"
  | "photo"
  | "camera"
  | "tag"
  | "open"
  | "timer"
  | "previous"
  | "next";

type IconSize = "small" | "regular" | "tab";
type IconTone = "default" | "muted" | "inverted" | "accent" | "note" | "onAccent";

const SYMBOLS: Record<IconName, AndroidSymbol> = {
  recipes: "menu_book",
  shopping: "shopping_cart",
  diary: "edit_note",
  settings: "settings",
  add: "add",
  close: "close",
  link: "link",
  paste: "content_paste",
  type: "edit",
  expand: "expand_more",
  delete: "delete",
  search: "search",
  more: "more_vert",
  back: "arrow_back",
  minus: "remove",
  check: "check",
  note: "sticky_note_2",
  photo: "image",
  camera: "photo_camera",
  tag: "sell",
  open: "open_in_new",
  timer: "timer",
  previous: "chevron_left",
  next: "chevron_right",
};

const ThemedSymbol = withUnistyles(SymbolView);

// why: the tab bar hands its own active/inactive colour; every other icon takes a theme tone.
type Props = { name: IconName; size?: IconSize } & ({ color: ColorValue } | { tone: IconTone });

export function Icon({ name, size = "tab", ...paint }: Props) {
  return (
    <ThemedSymbol
      name={{ android: SYMBOLS[name], ios: "circle", web: SYMBOLS[name] }}
      uniProps={theme => ({
        size: { small: theme.size.iconSm, regular: theme.size.icon, tab: theme.size.tabIcon }[size],
        tintColor:
          "color" in paint
            ? paint.color
            : {
                default: theme.colors.text,
                muted: theme.colors.textMuted,
                inverted: theme.colors.textInverted,
                accent: theme.colors.accent,
                note: theme.colors.noteInk,
                onAccent: theme.colors.onAccent,
              }[paint.tone],
      })}
      accessibilityElementsHidden
      importantForAccessibility="no"
    />
  );
}
