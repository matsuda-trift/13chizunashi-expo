import { memo, useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

type Props = {
  pointerAngle: number;
  deviceHeading: number;
  distanceLabel: string;
  bearingLabel: string;
  arrival: boolean;
};

export const CompassArrow = memo(
  ({ pointerAngle, deviceHeading: _deviceHeading, distanceLabel, bearingLabel, arrival }: Props) => {
    const grainLines = useMemo(() => Array.from({ length: 14 }, (_, i) => i), []);
    const grainRings = useMemo(() => Array.from({ length: 3 }, (_, i) => i), []);

    return (
      <View style={styles.container}>
        <View style={styles.dial}>
          <View style={styles.outerRing} />
          <View style={styles.innerFace}>
            <View style={styles.woodBase} />
            <View style={styles.woodOverlay} />
            <View style={styles.woodGrain}>
              {grainLines.map((index) => (
                <View
                  key={`grain-line-${index}`}
                  style={[
                    styles.woodGrainLine,
                    {
                      top: 18 + index * 16,
                      opacity: index % 2 === 0 ? 0.16 : 0.08,
                      transform: [{ rotate: `${index % 3 === 0 ? -4 : 3}deg` }],
                    },
                  ]}
                />
              ))}
            </View>
            <View style={styles.woodKnotsLayer}>
              {grainRings.map((index) => {
                const size = FACE_SIZE - 90 - index * 28;
                return (
                  <View
                    key={`grain-ring-${index}`}
                    style={[
                      styles.woodRing,
                      {
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        opacity: 0.1 - index * 0.015,
                      },
                    ]}
                  />
                );
              })}
            </View>
            <View pointerEvents="none" style={styles.glassHighlight} />
            <View style={[styles.pointerContainer, { transform: [{ rotate: `${pointerAngle}deg` }] }]}>
              <View style={styles.pointer}>
                <View style={styles.pointerTopOutline} />
                <View style={styles.pointerTop} />
                <View style={styles.pointerBottomOutline} />
                <View style={styles.pointerBottom} />
                <View style={styles.pointerCenterOutline} />
                <View style={styles.pointerCenter} />
              </View>
            </View>
          </View>
          <View pointerEvents="none" style={styles.innerShadow} />
        </View>
        <Text style={styles.distance}>{distanceLabel}</Text>
        <Text style={styles.bearing}>{bearingLabel}</Text>
        {arrival && <Text style={styles.arrivalText}>目的地付近です</Text>}
      </View>
    );
  }
);

CompassArrow.displayName = 'CompassArrow';

const DIAL_SIZE = 260;
const RADIUS = DIAL_SIZE / 2;
const FACE_MARGIN = 32;
const FACE_SIZE = DIAL_SIZE - FACE_MARGIN;
const FACE_RADIUS = FACE_SIZE / 2;
const POINTER_WIDTH = 18;
const POINTER_LENGTH = FACE_RADIUS - 8;

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing(1),
  },
  dial: {
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    borderRadius: RADIUS,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#bdeaf3',
  },
  outerRing: {
    position: 'absolute',
    width: DIAL_SIZE - 8,
    height: DIAL_SIZE - 8,
    borderRadius: (DIAL_SIZE - 8) / 2,
    backgroundColor: '#bdeaf3',
    borderWidth: 4,
    borderColor: '#9fd5e2',
  },
  innerFace: {
    width: FACE_SIZE,
    height: FACE_SIZE,
    borderRadius: FACE_RADIUS,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#d4e6e0',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  woodBase: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#cde2dc',
  },
  woodOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#b7d1cb',
    opacity: 0.35,
  },
  woodGrain: {
    ...StyleSheet.absoluteFillObject,
  },
  woodGrainLine: {
    position: 'absolute',
    left: -20,
    width: FACE_SIZE + 40,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#ffffff',
  },
  woodKnotsLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
  },
  woodRing: {
    position: 'absolute',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.25)',
  },
  glassHighlight: {
    position: 'absolute',
    top: 10,
    width: FACE_SIZE * 0.94,
    height: FACE_SIZE * 0.52,
    borderRadius: FACE_SIZE,
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
    transform: [{ rotate: '-7deg' }],
    opacity: 0.5,
  },
  pointerContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2,
  },
  pointer: {
    width: FACE_SIZE,
    height: FACE_SIZE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pointerTopOutline: {
    position: 'absolute',
    top: 10,
    width: 0,
    height: 0,
    borderLeftWidth: POINTER_WIDTH + 1,
    borderRightWidth: POINTER_WIDTH + 1,
    borderBottomWidth: POINTER_LENGTH + 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#111111',
  },
  pointerTop: {
    position: 'absolute',
    top: 14,
    width: 0,
    height: 0,
    borderLeftWidth: POINTER_WIDTH,
    borderRightWidth: POINTER_WIDTH,
    borderBottomWidth: POINTER_LENGTH + 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#bf3d6b',
  },
  pointerBottomOutline: {
    position: 'absolute',
    bottom: 10,
    width: 0,
    height: 0,
    borderLeftWidth: POINTER_WIDTH + 1,
    borderRightWidth: POINTER_WIDTH + 1,
    borderTopWidth: POINTER_LENGTH + 10,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#111111',
  },
  pointerBottom: {
    position: 'absolute',
    bottom: 14,
    width: 0,
    height: 0,
    borderLeftWidth: POINTER_WIDTH,
    borderRightWidth: POINTER_WIDTH,
    borderTopWidth: POINTER_LENGTH + 6,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderTopColor: '#d9e3e2',
  },
  pointerCenterOutline: {
    position: 'absolute',
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#1d1d1d',
    borderWidth: 2,
    borderColor: '#2c2c2c',
  },
  pointerCenter: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#d6dfe1',
    borderWidth: 2,
    borderColor: '#111111',
  },
  innerShadow: {
    position: 'absolute',
    width: FACE_SIZE,
    height: FACE_SIZE,
    borderRadius: FACE_RADIUS,
    borderWidth: 2,
    borderColor: 'rgba(0, 0, 0, 0.08)',
  },
  distance: {
    color: colors.textPrimary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
  },
  bearing: {
    color: colors.textMuted,
    fontSize: typography.sizes.md,
  },
  arrivalText: {
    color: colors.success,
    fontSize: typography.sizes.sm,
  },
});
