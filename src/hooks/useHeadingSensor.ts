import { PermissionState } from "@/components/StatusCard";
import { normalizeAngle } from "@/lib/angle";
import { logWarn } from "@/lib/logger";
import * as Location from "expo-location";
import type { PermissionResponse } from "expo-modules-core";
import { PermissionStatus } from "expo-modules-core";
import { AppState, Linking } from "react-native";
import { DeviceMotion, Magnetometer } from "expo-sensors";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type HeadingSensorState = {
  heading: number;
  status: PermissionState;
  isChecking: boolean;
  requestPermission: () => Promise<void>;
  openSettings: () => Promise<void>;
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

type UseHeadingSensorOptions = {
  locationStatus?: PermissionState;
};

export const useHeadingSensor = (
  options?: UseHeadingSensorOptions
): HeadingSensorState => {
  const [status, setStatus] = useState<PermissionState>("prompt");
  const [statusRevision, setStatusRevision] = useState(0);
  const [heading, setHeading] = useState(0);
  const [isChecking, setIsChecking] = useState(true);
  const headingWatchRef = useRef<Location.LocationSubscription | null>(
    null
  );
  const locationStatus = options?.locationStatus ?? "granted";

  const updateStatus = useCallback((nextStatus: PermissionState) => {
    setStatus((prev) => {
      if (prev === nextStatus) {
        return prev;
      }
      return nextStatus;
    });
    setStatusRevision((rev) => rev + 1);
  }, []);

  const fetchPermissionState = useCallback(
    async (mode: PermissionMode): Promise<PermissionState> => {
      const permissionFetcher = resolvePermissionFetcher(mode);
      const permission = await permissionFetcher();
      const isAvailable = await Magnetometer.isAvailableAsync().catch(
        () => false
      );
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
      updateStatus(nextStatus);
    } catch {
      updateStatus("denied");
    } finally {
      setIsChecking(false);
    }
  }, [fetchPermissionState, updateStatus]);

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
      logWarn("watchHeadingAsync failed", error);
    }
  }, [stopHeadingWatch]);

  useEffect(() => {
    const canStartHeadingWatch =
      status === "granted" && locationStatus === "granted";
    if (canStartHeadingWatch) {
      void startHeadingWatch();
    } else {
      stopHeadingWatch();
    }
    return stopHeadingWatch;
  }, [
    locationStatus,
    startHeadingWatch,
    status,
    statusRevision,
    stopHeadingWatch,
  ]);

  const requestPermission = useCallback(async () => {
    try {
      const nextStatus = await fetchPermissionState("request");
      updateStatus(nextStatus);
    } catch {
      updateStatus("denied");
    }
  }, [fetchPermissionState, updateStatus]);

  const openSettings = useCallback(async () => {
    await Linking.openSettings();
  }, []);

  return useMemo(
    () => ({ heading, status, isChecking, requestPermission, openSettings }),
    [heading, status, isChecking, requestPermission, openSettings]
  );
};
