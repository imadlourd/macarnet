// what: the cook date as a button; the Material date picker changes it, never to a day after today.
import { DatePickerDialog, Host } from "@expo/ui/jetpack-compose";
import { useState } from "react";
import { StyleSheet } from "react-native-unistyles";

import { Icon } from "@/components/ui/icon";
import { Pressable } from "@/components/ui/pressable";
import { Text } from "@/components/ui/text";
import { dayHeading } from "@/modules/diary";
import { t } from "@/modules/lang";

import { CardField } from "./card-field";

const pad = (n: number): string => String(n).padStart(2, "0");

interface Props {
  value: string;
  today: string;
  onChange: (day: string) => void;
}

export function DateField({ value, today, onChange }: Props) {
  const [picking, setPicking] = useState(false);
  const label =
    value === today ? `${dayHeading(value, today)}${t.common.separator}${t.dates.today}` : dayHeading(value, today);

  return (
    <CardField label={t.diary.date}>
      <Pressable
        variant="surface"
        style={styles.button}
        accessibilityLabel={t.diary.changeDate(label)}
        onPress={() => setPicking(true)}
      >
        <Text style={styles.text}>{label}</Text>
        <Icon name="expand" size="regular" tone="muted" />
      </Pressable>
      {picking ? (
        <Host matchContents>
          <DatePickerDialog
            initialDate={value}
            confirmButtonLabel={t.common.ok}
            dismissButtonLabel={t.common.cancel}
            selectableDates={{ end: new Date(`${today}T23:59:59Z`) }}
            onDateSelected={picked => {
              // why: the Material picker hands back midnight UTC of the chosen day.
              onChange(`${picked.getUTCFullYear()}-${pad(picked.getUTCMonth() + 1)}-${pad(picked.getUTCDate())}`);
              setPicking(false);
            }}
            onDismissRequest={() => setPicking(false)}
          />
        </Host>
      ) : null}
    </CardField>
  );
}

const styles = StyleSheet.create(theme => ({
  button: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: theme.space.md,
    borderRadius: theme.radius.md,
    borderCurve: theme.curve,
    borderWidth: theme.border.thin,
    borderColor: theme.colors.border,
  },
  text: {
    flex: 1,
  },
}));
