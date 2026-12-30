import { DiaryList } from "@/components/diary-list";
import { TabScreen } from "@/components/tab-screen";
import { useEntries } from "@/hooks/use-store-values";
import { useToday } from "@/hooks/use-today";
import { monthHeading } from "@/modules/diary";
import { t } from "@/modules/lang";

export default function DiaryScreen() {
  const entries = useEntries();
  const today = useToday();

  return (
    <TabScreen title={t.diary.title} subtitle={entries.length === 0 ? undefined : monthHeading(entries, today)}>
      <DiaryList entries={entries} today={today} />
    </TabScreen>
  );
}
