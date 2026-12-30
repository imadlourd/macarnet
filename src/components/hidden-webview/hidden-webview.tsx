// what: loads a page out of sight and runs a script in it after each load; the script posts back what it read.
import { useEffect } from "react";
import { View } from "react-native";
import { StyleSheet } from "react-native-unistyles";
import { WebView } from "react-native-webview";

import { MAX_HTML_CHARS, PHONE_USER_AGENT } from "@/lib/fetch-page";
import { isAllowedAddress } from "@/utils/web-address";

// why: a bot check posts its own page first and then loads the real one, so every load posts again.
export const POST_HTML = `window.ReactNativeWebView.postMessage(document.documentElement.outerHTML.slice(0, ${MAX_HTML_CHARS})); true;`;

// why: a page we never show must not open other apps through intent:, market: or a new window.
const WEB_ORIGINS = ["http://*", "https://*"];

interface Props {
  url: string;
  script: string;
  // why: a script that waits for the page by itself can start before the load event, which on YouTube takes seconds.
  runAt: "start" | "load";
  onMessage: (data: string) => void;
  onFail: () => void;
  // why: null lets the page go anywhere on the web; a list keeps a script-carrying view on the hosts it was made for.
  allowedHosts: string[] | null;
  // why: null when the caller owns the time limit itself.
  timeoutMs: number | null;
}

export function HiddenWebView({ url, script, runAt, onMessage, onFail, allowedHosts, timeoutMs }: Props) {
  useEffect(() => {
    if (timeoutMs === null) return undefined;
    const timer = setTimeout(onFail, timeoutMs);
    return () => clearTimeout(timer);
  }, [onFail, timeoutMs]);

  return (
    <View style={styles.offscreen} pointerEvents="none" importantForAccessibility="no-hide-descendants">
      <WebView
        source={{ uri: url }}
        userAgent={PHONE_USER_AGENT}
        injectedJavaScript={runAt === "load" ? script : undefined}
        injectedJavaScriptBeforeContentLoaded={runAt === "start" ? script : undefined}
        onMessage={event => onMessage(event.nativeEvent.data)}
        onError={onFail}
        originWhitelist={WEB_ORIGINS}
        onShouldStartLoadWithRequest={request => isAllowedAddress(request.url, allowedHosts)}
        mediaPlaybackRequiresUserAction
        setSupportMultipleWindows={false}
        javaScriptEnabled
        domStorageEnabled
      />
    </View>
  );
}

// why: display:none can stop Android loading the page, so the view keeps a size, a single invisible pixel.
const styles = StyleSheet.create(theme => ({
  offscreen: {
    position: "absolute",
    top: 0,
    left: 0,
    width: theme.size.hiddenView,
    height: theme.size.hiddenView,
    opacity: 0,
  },
}));
