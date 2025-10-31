import { PermissionState } from "@/components/StatusCard";
import { normalizeAngle } from "@/lib/angle";
import * as Location from "expo-location";
import type { PermissionResponse } from "expo-modules-core";
import { PermissionStatus } from "expo-modules-core";
import { AppState } from "react-native";
import { DeviceMotion, Magnetometer } from "expo-sensors";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type HeadingSensorState = {
  heading: number;
  status: PermissionState;
  isChecking: boolean;
  requestPermission: () => Promise<void>;
};

type PermissionMode = "check" | "request";

const evaluatePermissionState = (
  permission: PermissionResponse,
  isAvailable: boolean
): PermissionState => {
  if (!isAvailable) {
    return "denied";
  }
  if (permission.status === PermissionStatus.GRANTED || permission.granted) {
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

const resolvePermissionFetcher = (mode: PermissionMode) => {
  const canRequest =
    mode === "request" &&
    typeof DeviceMotion.requestPermissionsAsync === "function";
  return canRequest
    ? DeviceMotion.requestPermissionsAsync.bind(DeviceMotion)
    : DeviceMotion.getPermissionsAsync.bind(DeviceMotion);
};

export const useHeadingSensor = (): HeadingSensorState => {
  const [status, setStatus] = useState<PermissionState>("prompt");
  const [heading, setHeading] = useState(0);
  const [isChecking, setIsChecking] = useState(true);
  const headingWatchRef = useRef<Location.LocationSubscription | null>(
    null
  );

  const fetchPermissionState = useCallback(
    async (mode: PermissionMode): Promise<PermissionState> => {
      const permissionFetcher = resolvePermissionFetcher(mode);
      const [permission, isAvailable] = await Promise.all([
        permissionFetcher(),
        Magnetometer.isAvailableAsync().catch(() => false),
      ]);
      return evaluatePermissionState(
        permission as PermissionResponse,
        Boolean(isAvailable)
      );
    },
    []
  );

  const refreshPermission = useCallback(async () => {
    setIsChecking(true);
    try {
      const nextStatus = await fetchPermissionState("check");
      setStatus(nextStatus);
    } catch (error) {
      setStatus("denied");
    } finally {
      setIsChecking(false);
    }
  }, [fetchPermissionState]);

  useEffect(() => {
    refreshPermission();
    const appStateListener = AppState.addEventListener("change", (nextState) => {
      if (nextState === "active") {
        refreshPermission();
      }
    });
    return () => {
      appStateListener.remove();
    };
  }, [refreshPermission]);

  const stopHeadingWatch = useCallback(() => {
    if (headingWatchRef.current) {
      headingWatchRef.current.remove();
      headingWatchRef.current = null;
    }
  }, []);

  const startHeadingWatch = useCallback(async () => {
    if (headingWatchRef.current) {
      return;
    }
    try {
      headingWatchRef.current = await Location.watchHeadingAsync((event) => {
        const headingValue =
          typeof event.trueHeading === "number" && !Number.isNaN(event.trueHeading)
            ? event.trueHeading
            : event.magHeading ?? 0;
        setHeading(normalizeAngle(headingValue));
      });
    } catch (error) {
      stopHeadingWatch();
      setStatus("denied");
    }
  }, [stopHeadingWatch]);

  useEffect(() => {
    if (status === "granted") {
      void startHeadingWatch();
    } else {
      stopHeadingWatch();
    }
    return stopHeadingWatch;
  }, [startHeadingWatch, status, stopHeadingWatch]);

  const requestPermission = useCallback(async () => {
    try {
      const nextStatus = await fetchPermissionState("request");
      setStatus(nextStatus);
    } catch (error) {
      setStatus("denied");
    }
  }, [fetchPermissionState]);

  return useMemo(
    () => ({ heading, status, isChecking, requestPermission }),
    [heading, status, isChecking, requestPermission]
  );
};
