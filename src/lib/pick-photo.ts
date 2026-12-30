// what: picks a dish photo from the gallery or the camera; the file stays where the picker put it until Save copies it.
import { launchCameraAsync, launchImageLibraryAsync, requestCameraPermissionsAsync } from "expo-image-picker";

export type PickResult = { kind: "picked"; uri: string } | { kind: "cancelled" } | { kind: "denied" };

const OPTIONS = { mediaTypes: ["images" as const], quality: 1 };

export const pickPhoto = async (from: "gallery" | "camera"): Promise<PickResult> => {
  if (from === "camera") {
    const permission = await requestCameraPermissionsAsync();
    if (!permission.granted) return { kind: "denied" };
  }
  const result = from === "camera" ? await launchCameraAsync(OPTIONS) : await launchImageLibraryAsync(OPTIONS);
  const asset = result.canceled ? undefined : result.assets[0];
  return asset === undefined ? { kind: "cancelled" } : { kind: "picked", uri: asset.uri };
};
