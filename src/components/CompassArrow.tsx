import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

type Props = {
  pointerAngle: number;
  deviceHeading: number;
  distanceLabel: string;
  bearingLabel: string;
  arrival: boolean;
  accuracyWarning?: string | null;
};

export const CompassArrow = memo(
  ({ pointerAngle, deviceHeading, distanceLabel, bearingLabel, arrival, accuracyWarning }: Props) => {
    // 方角ラベル（N, E, S, W）のみ
    const cardinalLabels = useMemo(() => [
      { angle: 0, label: 'N', isRed: true },
      { angle: 90, label: 'E', isRed: false },
      { angle: 180, label: 'S', isRed: false },
      { angle: 270, label: 'W', isRed: false },
    ], []);

    // デバイスの回転に合わせて方角ラベルを逆回転させる（常にNが北を指すように）
    const dialRotation = -deviceHeading;

    return (
      <View style={styles.container}>
        <View style={styles.dial}>
          {/* 外周の微細なリング */}
          <View style={styles.outerRing} />

          {/* 方角ラベル（N, E, S, W）を回転させる */}
          <View style={[styles.labelsContainer, { transform: [{ rotate: `${dialRotation}deg` }] }]}>
            {cardinalLabels.map(({ angle, label, isRed }) => {
              const labelRadius = CARDINAL_LABEL_RADIUS;
              const angleRad = (angle * Math.PI) / 180;
              const x = Math.sin(angleRad) * labelRadius;
              const y = -Math.cos(angleRad) * labelRadius;
              
              return (
                <View
                  key={`cardinal-${label}`}
                  style={[
                    styles.cardinalLabel,
                    {
                      transform: [
                        { translateX: x },
                        { translateY: y },
                      ],
                    },
                  ]}
                >
                  <View
                    style={{
                      transform: [{ rotate: `${deviceHeading}deg` }],
                    }}
                  >
                    <Text style={[styles.cardinalText, isRed && styles.cardinalTextRed]}>
                      {label}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>

          {/* 赤い三角ニードル（目的地を指す） */}
          <View style={[styles.pointerContainer, { transform: [{ rotate: `${pointerAngle}deg` }] }]}>
            <View style={styles.needleTriangle} />
            <View style={styles.pivotCircle} />
          </View>
        </View>
        
        {/* デジタル表示 */}
        <Text style={styles.digitalBearing}>{bearingLabel}</Text>
        <Text style={styles.distance}>{distanceLabel}</Text>
        {accuracyWarning && (
          <View style={styles.accuracyBadge}>
            <View style={styles.accuracyDot} />
            <Text style={styles.accuracyText}>{accuracyWarning}</Text>
          </View>
        )}
        {arrival && <Text style={styles.arrivalText}>目的地付近です</Text>}
      </View>
    );
  }
);

CompassArrow.displayName = 'CompassArrow';

const DIAL_SIZE = 280;
const DIAL_RADIUS = DIAL_SIZE / 2;
const CARDINAL_LABEL_RADIUS = DIAL_RADIUS - 36;
const CARDINAL_LABEL_BOX = 44;
const PIVOT_SIZE = 28;
const NEEDLE_BASE = PIVOT_SIZE;
const NEEDLE_LENGTH = DIAL_RADIUS - 36;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing(1.5),
  },
  dial: {
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    borderRadius: DIAL_RADIUS,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  outerRing: {
    position: 'absolute',
    width: DIAL_SIZE - 8,
    height: DIAL_SIZE - 8,
    borderRadius: (DIAL_SIZE - 8) / 2,
    borderWidth: 1,
    borderColor: colors.textPrimary + '33',
  },
  labelsContainer: {
    position: 'absolute',
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
    pointerEvents: 'none',
  },
  cardinalLabel: {
    position: 'absolute',
    left: DIAL_RADIUS,
    top: DIAL_RADIUS,
    width: CARDINAL_LABEL_BOX,
    height: CARDINAL_LABEL_BOX,
    marginLeft: -CARDINAL_LABEL_BOX / 2,
    marginTop: -CARDINAL_LABEL_BOX / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardinalText: {
    color: colors.textPrimary,
    fontSize: 24,
    fontWeight: typography.weights.bold,
  },
  cardinalTextRed: {
    color: colors.accent,
  },
  pointerContainer: {
    position: 'absolute',
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    zIndex: 10,
    pointerEvents: 'none',
    alignItems: 'center',
    justifyContent: 'center',
  },
  needleTriangle: {
    position: 'absolute',
    left: DIAL_RADIUS - NEEDLE_BASE / 2,
    top: DIAL_RADIUS - NEEDLE_LENGTH,
    width: 0,
    height: 0,
    borderLeftWidth: NEEDLE_BASE / 2,
    borderRightWidth: NEEDLE_BASE / 2,
    borderBottomWidth: NEEDLE_LENGTH,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: colors.accent,
  },
  pivotCircle: {
    position: 'absolute',
    width: PIVOT_SIZE,
    height: PIVOT_SIZE,
    borderRadius: PIVOT_SIZE / 2,
    backgroundColor: colors.textMuted,
    left: DIAL_RADIUS - PIVOT_SIZE / 2,
    top: DIAL_RADIUS - PIVOT_SIZE / 2,
  },
  digitalBearing: {
    color: colors.textPrimary,
    fontSize: 32,
    fontWeight: typography.weights.bold,
    marginTop: spacing(1),
  },
  distance: {
    color: colors.textMuted,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.medium,
  },
  accuracyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(0.5),
  },
  accuracyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: colors.warning,
  },
  accuracyText: {
    color: colors.warning,
    fontSize: typography.sizes.sm,
  },
  arrivalText: {
    color: colors.success,
    fontSize: typography.sizes.sm,
    marginTop: spacing(0.5),
  },
});
