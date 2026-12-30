// what: a round "more" button that opens the platform's own dropdown of actions (recipe page, Cook mode).
import { DropdownMenu, DropdownMenuItem, Host, RNHostView, Text as MenuText } from "@expo/ui/jetpack-compose";
import { useState } from "react";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { t } from "@/modules/lang";

export interface MenuAction {
  label: string;
  onPress: () => void;
}

interface Props {
  actions: MenuAction[];
}

const ThemedMenu = withUnistyles(DropdownMenu, theme => ({ color: theme.colors.card }));
// why: the platform text stays black unless told, which vanishes on Cook mode's dark menu.
const ThemedMenuText = withUnistyles(MenuText, theme => ({ color: theme.colors.text }));

export function MoreMenu({ actions }: Props) {
  const [open, setOpen] = useState(false);

  const pick = (action: MenuAction) => {
    setOpen(false);
    action.onPress();
  };

  return (
    <Host matchContents>
      <ThemedMenu expanded={open} onDismissRequest={() => setOpen(false)}>
        <DropdownMenu.Trigger>
          <RNHostView matchContents>
            <Pressable
              variant="ghost"
              style={styles.button}
              accessibilityLabel={t.recipe.moreOptions}
              onPress={() => setOpen(true)}
            >
              <Icon name="more" size="regular" tone="default" />
            </Pressable>
          </RNHostView>
        </DropdownMenu.Trigger>
        <DropdownMenu.Items>
          {actions.map(action => (
            <DropdownMenuItem key={action.label} onClick={() => pick(action)}>
              <DropdownMenuItem.Text>
                <ThemedMenuText>{action.label}</ThemedMenuText>
              </DropdownMenuItem.Text>
            </DropdownMenuItem>
          ))}
        </DropdownMenu.Items>
      </ThemedMenu>
    </Host>
  );
}

const styles = StyleSheet.create(theme => ({
  button: {
    width: theme.size.roundButton,
    height: theme.size.roundButton,
    paddingVertical: 0,
    paddingHorizontal: 0,
    borderRadius: theme.radius.pill,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.overlay,
    boxShadow: theme.shadow.float,
  },
}));
