export const normalizeAngle = (angle: number) => ((angle % 360) + 360) % 360;

export const unwrapAngle = (previous: number, current: number) => {
  let delta = current - previous;
  if (delta > 180) delta -= 360;
  if (delta < -180) delta += 360;
  return previous + delta;
};

export const quantizeAngle = (angle: number, step: number) => {
  if (step <= 0) return angle;
  return Math.round(angle / step) * step;
};

export const applyHysteresis = (angle: number, reference: number, threshold: number) => {
  const delta = Math.abs(angle - reference);
  if (delta <= threshold) {
    return reference;
  }
  return angle;
};

export const limitRotationSpeed = (previous: number, target: number, maxDelta: number) => {
  const delta = target - previous;
  if (Math.abs(delta) <= maxDelta) {
    return target;
  }
  return previous + Math.sign(delta) * maxDelta;
};
