// what: the local Proximity module (modules/proximity, Android only); listening starts the sensor, stopping frees it.
import { type NativeModule, requireOptionalNativeModule } from "expo";

import type { ProximityReading } from "@/utils/detect-wave";

type ProximityEvents = { onChange: (reading: ProximityReading) => void };

declare class ProximityModule extends NativeModule<ProximityEvents> {
  isAvailable(): boolean;
  start(): void;
  stop(): void;
}

// why: optional, so iOS, web and a build without the module get nothing instead of a crash.
const native = requireOptionalNativeModule<ProximityModule>("Proximity");

// why: a phone without a proximity sensor gets no listener at all.
export const listenToProximity = (onReading: (reading: ProximityReading) => void): (() => void) => {
  if (native === null || !native.isAvailable()) return () => undefined;
  const subscription = native.addListener("onChange", onReading);
  native.start();
  return () => {
    native.stop();
    subscription.remove();
  };
};
