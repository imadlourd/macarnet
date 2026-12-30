import { router } from "expo-router";

// why: a screen opened on a cold start (an alarm or a link) has nothing behind it, so back would do nothing.
export const closeScreen = () => {
  if (router.canGoBack()) router.back();
  else router.replace("/");
};
