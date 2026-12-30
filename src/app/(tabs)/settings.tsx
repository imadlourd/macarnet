import { useValue } from "@legendapp/state/react";
import Constants from "expo-constants";
import { useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { StyleSheet } from "react-native-unistyles";

import { SegmentedField, SwitchRow } from "@/components/settings-screen";
import { TabScreen } from "@/components/tab-screen";
import { Text } from "@/components/ui/text";
import { photosSize } from "@/lib/photos";
import { t } from "@/modules/lang";
import { settings$, settingsActions } from "@/stores/settings-store";

export default function SettingsScreen() {
  const ratingStyle = useValue(settings$.ratingStyle);
  const units = useValue(settings$.units);
  const [storage, setStorage] = useState(0);
  useFocusEffect(
    // why: a fresh callback each render would re-read the photos folder on every render, not just on focus.
    useCallback(() => {
      setStorage(photosSize());
    }, [])
  );

  return (
    <TabScreen title={t.tabs.settings}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <View style={styles.content}>
          <View style={styles.card}>
            <SegmentedField
              label={t.settings.ratingStyle}
              value={ratingStyle}
              options={[
                { value: "fork", label: t.settings.forks },
                { value: "plates", label: t.settings.plates },
              ]}
              onChange={settingsActions.setRatingStyle}
            />
            <SegmentedField
              label={t.settings.units}
              value={units}
              options={[
                { value: "metric", label: t.settings.metric },
                { value: "us", label: t.settings.us },
              ]}
              onChange={settingsActions.setUnits}
            />
            <SwitchRow
              label={t.settings.lightCook}
              value={settings$.lightCook}
              onChange={settingsActions.setLightCook}
            />
            <SwitchRow label={t.settings.waveToAdvance} value={settings$.wave} onChange={settingsActions.setWave} />
          </View>
          <View style={styles.card}>
            <Text variant="title">{t.settings.about}</Text>
            <View style={styles.line}>
              <Text variant="label">{t.settings.version}</Text>
              <Text tone="muted">{Constants.expoConfig?.version ?? ""}</Text>
            </View>
            <View style={styles.line}>
              <Text variant="label">{t.settings.storageUsed}</Text>
              <Text tone="muted">{t.settings.size(storage)}</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </TabScreen>
  );
}

const styles = StyleSheet.create(theme => ({
  content: {
    gap: theme.space.lg,
    paddingBottom: theme.space.xxl,
  },
  card: {
    gap: theme.space.lg,
    padding: theme.space.lg,
    borderRadius: theme.radius.lg,
    borderCurve: theme.curve,
    backgroundColor: theme.colors.card,
  },
  line: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
}));
