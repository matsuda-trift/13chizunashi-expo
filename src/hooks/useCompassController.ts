import { useMemo, useRef } from 'react';
import { Coordinate, formatDistance, haversineDistanceMeters, bearingBetween } from '@/lib/geo';
import { TargetLocation } from './useTarget';
import { applyHysteresis, limitRotationSpeed, normalizeAngle, quantizeAngle, unwrapAngle } from '@/lib/angle';

export type CompassControllerArgs = {
  heading: number;
  origin?: Coordinate | null;
  target?: TargetLocation | null;
  accuracy?: number | null;
};

const CARDINALS = ['北', '北東', '東', '南東', '南', '南西', '西', '北西'];

const toCardinal = (angle: number) => {
  const normalized = normalizeAngle(angle);
  const index = Math.round(normalized / 45) % CARDINALS.length;
  return CARDINALS[index] ?? '---';
};

export const useCompassController = ({ heading, origin, target, accuracy }: CompassControllerArgs) => {
  const previousAngleRef = useRef(0);
  const displayAngleRef = useRef(0);
  const lastTargetIdRef = useRef<string | null>(null);

  return useMemo(() => {
    if (!origin || !target) {
      previousAngleRef.current = 0;
      displayAngleRef.current = 0;
      lastTargetIdRef.current = null;
      return {
        rotation: 0,
        distanceLabel: '---',
        bearingLabel: '目的地未選択',
        arrived: false,
        distance: null,
        threshold: null,
        deviceHeading: normalizeAngle(heading),
        targetBearing: null,
      };
    }

    const distance = haversineDistanceMeters(origin, target.location);
    const bearing = bearingBetween(origin, target.location);
    const headingFromNorth = normalizeAngle(heading);
    const relativeHeading = normalizeAngle(bearing - headingFromNorth);

    if (lastTargetIdRef.current !== target.id) {
      lastTargetIdRef.current = target.id;
      previousAngleRef.current = relativeHeading;
      displayAngleRef.current = relativeHeading;
    }

    const unwrapped = unwrapAngle(previousAngleRef.current, relativeHeading);
    previousAngleRef.current = unwrapped;

    // 7°量子化（小刻みな揺れを抑制）
    const quantized = quantizeAngle(unwrapped, 7);

    // デッドバンド＋ヒステリシス：微小変化は固定し、一定以上でのみ追従
    const DEAD_BAND_ENTER = 2; // 2°以内は固定
    const DEAD_BAND_EXIT = 5;  // 5°を超えたら追従再開
    const reference = displayAngleRef.current;
    const withinEnter = Math.abs(quantized - reference) <= DEAD_BAND_ENTER;
    const targetAfterHysteresis = withinEnter
      ? reference
      : applyHysteresis(quantized, reference, DEAD_BAND_EXIT);

    const delta = targetAfterHysteresis - displayAngleRef.current;
    let stabilized = quantized;
    if (Math.abs(delta) > 180) {
      stabilized = targetAfterHysteresis > displayAngleRef.current ? targetAfterHysteresis - 360 : targetAfterHysteresis + 360;
    }

    // 16°/frame の回転速度制限（スムーズさと追従の両立）
    const limited = limitRotationSpeed(displayAngleRef.current, stabilized, 16);
    displayAngleRef.current = limited;

    const threshold = Math.max(10, (accuracy ?? 0) * 1.2);
    const arrived = distance <= threshold;

    return {
      rotation: limited,
      distanceLabel: formatDistance(distance),
      bearingLabel: `${toCardinal(bearing)} ${Math.round(bearing)}°`,
      arrived,
      distance,
      threshold,
      deviceHeading: headingFromNorth,
      targetBearing: bearing,
    };
  }, [accuracy, heading, origin, target]);
};
