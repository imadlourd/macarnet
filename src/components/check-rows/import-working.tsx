// what: the fetch in progress, with the hidden WebView when the plain fetch was blocked or a transcript is read.
import { ActivityIndicator, View } from "react-native";
import { StyleSheet, withUnistyles } from "react-native-unistyles";

import { HiddenWebView, POST_HTML } from "@/components/hidden-webview";
import { Text } from "@/components/ui/text";
import { READ_TRANSCRIPT, TRANSCRIPT_HOSTS } from "@/lib/transcript-script";
import { t } from "@/modules/lang";
import { importActions } from "@/stores/import-store";

const ThemedSpinner = withUnistyles(ActivityIndicator, theme => ({ color: theme.colors.text }));

const WEBVIEW_TIMEOUT_MS = 20_000;

interface WorkingProps {
  webViewUrl: string | null;
  transcriptUrl: string | null;
}

export function ImportWorking({ webViewUrl, transcriptUrl }: WorkingProps) {
  return (
    <View style={styles.working}>
      <ThemedSpinner size="large" />
      <Text tone="muted">{transcriptUrl === null ? t.link.fetching : t.link.readingTranscript}</Text>
      {webViewUrl === null ? null : (
        <HiddenWebView
          key={webViewUrl}
          url={webViewUrl}
          script={POST_HTML}
          runAt="load"
          onMessage={importActions.pageLoaded}
          onFail={importActions.pageFailed}
          allowedHosts={null}
          timeoutMs={WEBVIEW_TIMEOUT_MS}
        />
      )}
      {transcriptUrl === null ? null : (
        <HiddenWebView
          key={transcriptUrl}
          url={transcriptUrl}
          script={READ_TRANSCRIPT}
          runAt="start"
          onMessage={importActions.transcriptMessage}
          onFail={importActions.transcriptFailed}
          allowedHosts={TRANSCRIPT_HOSTS}
          timeoutMs={null}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create(theme => ({
  working: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: theme.space.md,
  },
}));
