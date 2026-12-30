import type { ConfigContext, ExpoConfig } from "expo/config";
import { type ConfigPlugin, withAppBuildGradle, withGradleProperties } from "expo/config-plugins";

interface Variant {
  suffix: string;
}

const VARIANTS: Record<string, Variant> = {
  development: { suffix: " (Dev)" },
  preview: { suffix: " (Preview)" },
  production: { suffix: "" },
};

// why: Gradle's default 512m Metaspace runs out on a full native build, and `android/` is regenerated on prebuild.
const GRADLE_JVM_ARGS = "-Xmx3g -XX:MaxMetaspaceSize=1g -XX:+HeapDumpOnOutOfMemoryError -Dfile.encoding=UTF-8";

const withGradleJvmArgs: ConfigPlugin = config =>
  withGradleProperties(config, gradle => {
    gradle.modResults = gradle.modResults.filter(item => item.type !== "property" || item.key !== "org.gradle.jvmargs");
    gradle.modResults.push({ type: "property", key: "org.gradle.jvmargs", value: GRADLE_JVM_ARGS });
    return gradle;
  });

// why: the template signs releases with the public debug key, so anyone could ship an "update" over a friend's install.
const RELEASE_SIGNING = `
        release {
            if (project.hasProperty('MACARNET_UPLOAD_STORE_FILE')) {
                storeFile file(MACARNET_UPLOAD_STORE_FILE)
                storePassword MACARNET_UPLOAD_STORE_PASSWORD
                keyAlias MACARNET_UPLOAD_KEY_ALIAS
                keyPassword MACARNET_UPLOAD_KEY_PASSWORD
            }
        }`;

const SIGNING_CONFIG =
  "project.hasProperty('MACARNET_UPLOAD_STORE_FILE') ? signingConfigs.release : signingConfigs.debug";

const withReleaseSigning: ConfigPlugin = config =>
  withAppBuildGradle(config, modConfig => {
    let gradle = modConfig.modResults.contents;
    if (!gradle.includes("MACARNET_UPLOAD_STORE_FILE")) {
      gradle = gradle.replace(/signingConfigs \{/, match => `${match}${RELEASE_SIGNING}`);
      // why: debug builds signed with the debug key cannot install over the release app without wiping its data.
      gradle = gradle.replace(
        /(buildTypes \{\s*debug \{[\s\S]*?)signingConfig signingConfigs\.debug/,
        `$1signingConfig ${SIGNING_CONFIG}`
      );
      gradle = gradle.replace(
        /(buildTypes \{[\s\S]*?release \{[\s\S]*?)signingConfig signingConfigs\.debug/,
        `$1signingConfig ${SIGNING_CONFIG}`
      );
      if (gradle.split("signingConfigs.release :").length !== 3)
        console.warn("withReleaseSigning: build.gradle changed shape; builds may still use the debug key.");
    }
    modConfig.modResults.contents = gradle;
    return modConfig;
  });

export default ({ config }: ConfigContext): ExpoConfig => {
  const variant = VARIANTS[process.env.APP_VARIANT ?? "production"] ?? { suffix: "" };

  return withReleaseSigning(
    withGradleJvmArgs({
      ...config,
      name: `${config.name ?? "App"}${variant.suffix}`,
      slug: config.slug ?? "app",

      runtimeVersion: { policy: "fingerprint" },

      updates: {
        ...config.updates,
        checkAutomatically: "ON_LOAD",
        fallbackToCacheTimeout: 0,
        enableBsdiffPatchSupport: true,
      },

      ios: {
        ...config.ios,
        deploymentTarget: "16.4",
        infoPlist: {
          ...config.ios?.infoPlist,
          ITSAppUsesNonExemptEncryption: false,
        },
      },

      android: {
        ...config.android,
        // why: timers are alarms; these let expo-notifications use setAlarmClock on Android 12+ (else inexact).
        permissions: [
          ...(config.android?.permissions ?? []),
          "android.permission.USE_EXACT_ALARM",
          "android.permission.SCHEDULE_EXACT_ALARM",
        ],
        // why: the template adds it, and it makes the install screen ask to "display over other apps".
        blockedPermissions: [...(config.android?.blockedPermissions ?? []), "android.permission.SYSTEM_ALERT_WINDOW"],
      },

      plugins: [
        // what: `expo install` adds the bare entry, and a second run of the plugin resets options to defaults.
        ...(config.plugins ?? []).filter(
          plugin => plugin !== "expo-build-properties" && plugin !== "expo-notifications"
        ),
        // why: without an icon the status bar shows the full-colour launcher icon as a white blob.
        ["expo-notifications", { icon: "./assets/images/android-icon-monochrome.png" }],
        [
          "expo-build-properties",
          {
            android: {
              enableMinifyInReleaseBuilds: true,
              enableShrinkResourcesInReleaseBuilds: true,
              usePrecompiledHeaders: true,
              minSdkVersion: 26,
            },
            ios: { ccacheEnabled: true },
          },
        ],
        // why: Android-only share menu entry; the native module reads only text/plain shares.
        ["expo-share-intent", { androidIntentFilters: ["text/plain"], disableIOS: true }],
      ],
    })
  );
};
