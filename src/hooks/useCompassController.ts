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

// 16方向（22.5度刻み、漢字3文字まで）
const CARDINALS = [
  '北',      // 0°
  '北北東',  // 22.5°
  '北東',    // 45°
  '東北東',  // 67.5°
  '東',      // 90°
  '東南東',  // 112.5°
  '南東',    // 135°
  '南南東',  // 157.5°
  '南',      // 180°
  '南南西',  // 202.5°
  '南西',    // 225°
  '西南西',  // 247.5°
  '西',      // 270°
  '西北西',  // 292.5°
  '北西',    // 315°
  '北北西',  // 337.5°
];

const toCardinal = (angle: number) => {
  const normalized = normalizeAngle(angle);
  const index = Math.round(normalized / 22.5) % CARDINALS.length;
  return CARDINALS[index] ?? '---';
};

export const useCompassController = ({ heading, origin, target, accuracy }: CompassControllerArgs) => {
  const previousAngleRef = useRef(0);
  const displayAngleRef = useRef(0);
  const lastTargetIdRef = useRef<string | null>(null);

  return useMemo(() => {
    const getDistanceMessage = (meters: number) => {
      if (meters <= 30) return '到着！';
      if (meters <= 50) return 'すぐそこ！';
      if (meters <= 100) return 'もうすぐ！';
      return formatDistance(meters);
    };

    if (!origin || !target) {
      previousAngleRef.current = 0;
      displayAngleRef.current = 0;
      lastTargetIdRef.current = null;
      return {
        rotation: 0,
        distanceLabel: '---',
        accuracyWarning: null,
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

    // アンラップのみで滑らかな動きを実現（量子化は削除）
    // 微小なデッドバンドのみ適用（揺れ抑制）
    const DEAD_BAND = 0.3; // 0.3°以内は固定
    const reference = displayAngleRef.current;
    const delta = unwrapped - reference;
    
    // 360度を跨ぐ場合の処理
    let targetAngle = unwrapped;
    if (Math.abs(delta) > 180) {
      targetAngle = unwrapped > reference ? unwrapped - 360 : unwrapped + 360;
    }

    // デッドバンド適用（微小な揺れのみ抑制）
    const withinDeadBand = Math.abs(targetAngle - reference) <= DEAD_BAND;
    const stabilized = withinDeadBand ? reference : targetAngle;

    // 滑らかな回転を実現（実質的に制限なし、NEWSの文字と同じようにスムーズに）
    // 180度/フレームの制限で、ほぼ即座に追従
    const limited = limitRotationSpeed(displayAngleRef.current, stabilized, 180);
    displayAngleRef.current = limited;

    const threshold = Math.max(10, (accuracy ?? 0) * 1.2);
    const arrived = distance <= threshold;
    const accuracyWarning = accuracy != null && accuracy > 25 ? 'GPS測位が不安定です' : null;

    return {
      rotation: limited,
      distanceLabel: getDistanceMessage(distance),
      bearingLabel: toCardinal(bearing),
      arrived,
      distance,
      threshold,
      deviceHeading: headingFromNorth,
      targetBearing: bearing,
      accuracyWarning,
    };
  }, [accuracy, heading, origin, target]);
};
