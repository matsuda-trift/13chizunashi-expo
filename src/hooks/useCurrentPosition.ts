import { PermissionState } from "@/components/StatusCard";
import { Coordinate } from "@/lib/geo";
import { logWarn } from "@/lib/logger";
import * as Location from "expo-location";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PermissionStatus } from "expo-modules-core";
import { AppState, AppStateStatus, Linking, Platform } from "react-native";

export type CurrentPositionState = {
  coords: Coordinate | null;
  accuracy: number | null;
  status: PermissionState;
  isChecking: boolean;
  requestPermission: () => Promise<void>;
  openSettings: () => Promise<void>;
};

const mapPermission = (
  permission: Location.PermissionResponse
): PermissionState => {
  if (permission.granted || permission.status === PermissionStatus.GRANTED) {
    return "granted";
  }
  if (
    permission.status === PermissionStatus.UNDETERMINED ||
    permission.canAskAgain
  ) {
    return "prompt";
  }
  return "denied";
};

export const useCurrentPosition = (): CurrentPositionState => {
  const watchRef = useRef<Location.LocationSubscription | null>(null);
  const [coords, setCoords] = useState<Coordinate | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [status, setStatus] = useState<PermissionState>("prompt");
  const [isChecking, setIsChecking] = useState(true);

  const stopWatch = useCallback(() => {
    if (!watchRef.current) return;
    try {
      if (typeof watchRef.current.remove === "function") {
        watchRef.current.remove();
      }
    } catch (err) {
      logWarn("Failed to stop location watch", err);
    }
    watchRef.current = null;
  }, []);

  const startWatch = useCallback(
    async (force = false) => {
      if (watchRef.current) return;
      if (!force && status !== "granted") return;
      try {
        watchRef.current = await Location.watchPositionAsync(
          {
            accuracy:
              Platform.OS === "ios"
                ? Location.Accuracy.BestForNavigation
                : Location.Accuracy.Highest,
            distanceInterval: 1,
            timeInterval: 1000,
          },
          (location) => {
            setCoords({
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            });
            setAccuracy(location.coords.accuracy ?? null);
          }
        );
      } catch (err) {
        logWarn("watchPositionAsync failed", err);
      }
    },
    [status]
  );

  const syncStatus = useCallback(async () => {
    setIsChecking(true);
    try {
      const permission = await Location.getForegroundPermissionsAsync();
      const mapped = mapPermission(permission);
      setStatus(mapped);
      if (mapped === "granted") {
        startWatch(true);
      } else {
        stopWatch();
        setCoords(null);
      }
    } finally {
      setIsChecking(false);
    }
  }, [startWatch, stopWatch]);

  useEffect(() => {
    syncStatus();
    return () => {
      stopWatch();
    };
  }, [syncStatus, stopWatch]);

  // アプリがフォアグラウンドに戻ったときに権限状態を再チェック
  useEffect(() => {
    const handleAppStateChange = (nextAppState: AppStateStatus) => {
      if (nextAppState === "active") {
        syncStatus();
      }
    };

    const subscription = AppState.addEventListener(
      "change",
      handleAppStateChange
    );
    return () => {
      subscription.remove();
    };
  }, [syncStatus]);

  const requestPermission = useCallback(async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    const mapped = mapPermission(permission);
    setStatus(mapped);
    if (mapped === "granted") {
      await startWatch(true);
    }
  }, [startWatch]);

  const openSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  return useMemo(
    () => ({
      coords,
      accuracy,
      status,
      isChecking,
      requestPermission,
      openSettings,
    }),
    [accuracy, coords, isChecking, openSettings, requestPermission, status]
  );
};
