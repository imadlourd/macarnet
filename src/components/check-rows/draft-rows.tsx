// what: the Draft's rows as a list under a screen's own header, with Save and the label menu.
import { LegendList } from "@legendapp/list/react-native";
import type { ComponentType } from "react";
import { StyleSheet } from "react-native-unistyles";

import { CheckRow } from "@/components/check-rows/check-row";
import { LabelMenu } from "@/components/check-rows/label-menu";
import { RowGap } from "@/components/check-rows/row-gap";
import { SaveRecipeButton } from "@/components/check-rows/save-recipe-button";

interface Props {
  rowIds: string[];
  header: ComponentType;
  footer?: ComponentType;
  // why: a row added at the end stays in view; off where typing in the header grows the list under it.
  keepEndInView?: boolean;
  onSaved: (id: string) => void;
}

const renderRow = ({ item }: { item: string }) => <CheckRow id={item} />;
const keyOf = (id: string) => id;

export function DraftRows({ rowIds, header, footer, keepEndInView = false, onSaved }: Props) {
  return (
    <>
      <LegendList
        data={rowIds}
        renderItem={renderRow}
        keyExtractor={keyOf}
        recycleItems
        estimatedItemSize={56}
        ListHeaderComponent={header}
        ListFooterComponent={footer}
        ItemSeparatorComponent={RowGap}
        keyboardShouldPersistTaps="handled"
        maintainScrollAtEnd={keepEndInView}
        style={styles.list}
      />
      <SaveRecipeButton onSaved={onSaved} />
      <LabelMenu />
    </>
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
});
