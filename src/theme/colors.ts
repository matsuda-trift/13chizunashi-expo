export const colors = {
  background: '#000000',
  textPrimary: '#ffffff',
  textMuted: '#b3b3b3',
  accent: '#ff2d55',
  card: '#111111',
  border: '#1f1f1f',
  success: '#ffffff',
  warning: '#ffc130',
  error: '#ff3b30',
} as const;

export type AppColor = keyof typeof colors;
