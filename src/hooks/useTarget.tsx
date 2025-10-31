import { createContext, ReactNode, useContext, useMemo, useState } from 'react';
import { Coordinate } from '@/lib/geo';

export type TargetLocation = {
  id: string;
  name: string;
  address: string;
  location: Coordinate;
};

type TargetContextValue = {
  target: TargetLocation | null;
  setTarget: (target: TargetLocation) => void;
  clearTarget: () => void;
};

const TargetContext = createContext<TargetContextValue | undefined>(undefined);

export const TargetProvider = ({ children }: { children: ReactNode }) => {
  const [target, setTargetState] = useState<TargetLocation | null>(null);

  const value = useMemo<TargetContextValue>(
    () => ({
      target,
      setTarget: setTargetState,
      clearTarget: () => setTargetState(null),
    }),
    [target],
  );

  return <TargetContext.Provider value={value}>{children}</TargetContext.Provider>;
};

export const useTarget = () => {
  const ctx = useContext(TargetContext);
  if (!ctx) {
    throw new Error('useTarget must be used within TargetProvider');
  }
  return ctx;
};
