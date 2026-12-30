import { useState } from "react";
import { Share, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { AddField, ShoppingList } from "@/components/shopping-list";
import { SectionPicker } from "@/components/shopping-row";
import { TabScreen } from "@/components/tab-screen";
import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { useShopItems } from "@/hooks/use-store-values";
import { t } from "@/modules/lang";
import { shareText } from "@/modules/shopping";
import { shoppingActions } from "@/stores/shopping-store";

export default function ShoppingScreen() {
  const items = useShopItems();
  const [moving, setMoving] = useState<string | null>(null);
  const mover = items.find(item => item.id === moving);
  const hasChecked = items.some(item => item.checked);
  const hasOpen = items.some(item => !item.checked);

  return (
    <TabScreen title={t.shopping.title}>
      <AddField />
      <View style={styles.actions}>
        <Pressable
          variant="surface"
          style={styles.action}
          disabled={!hasOpen}
          onPress={() => void Share.share({ message: shareText(items) })}
        >
          <Icon name="open" size="small" tone={hasOpen ? "default" : "muted"} />
          <Text variant="label" tone={hasOpen ? "default" : "muted"}>
            {t.shopping.share}
          </Text>
        </Pressable>
        <Pressable
          variant="surface"
          style={styles.action}
          disabled={!hasChecked}
          onPress={shoppingActions.clearChecked}
        >
          <Icon name="delete" size="small" tone={hasChecked ? "default" : "muted"} />
          <Text variant="label" tone={hasChecked ? "default" : "muted"}>
            {t.shopping.clearChecked}
          </Text>
        </Pressable>
      </View>
      {mover === undefined ? null : (
        <SectionPicker
          name={mover.name}
          current={mover.section}
          onClose={() => setMoving(null)}
          onPick={section => {
            shoppingActions.moveTo(mover.id, section);
            setMoving(null);
          }}
        />
      )}
      <ShoppingList items={items} onMove={setMoving} />
    </TabScreen>
  );
}

const styles = StyleSheet.create(theme => ({
  actions: {
    flexDirection: "row",
    gap: theme.space.sm,
  },
  action: {
    flexDirection: "row",
    gap: theme.space.xs,
  },
}));
