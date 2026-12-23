import { useCallback, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import type { ProfileConfig } from '../types/profile.ts';

interface HistoryState {
  past: ProfileConfig[];
  present: ProfileConfig;
  future: ProfileConfig[];
}

const MAX_HISTORY = 30;
const COALESCE_MS = 450;

export function useConfigHistory(initialConfig: ProfileConfig) {
  const [state, setState] = useState<HistoryState>({
    past: [],
    present: initialConfig,
    future: [],
  });
  const lastPushAtRef = useRef(0);

  const setConfig: Dispatch<SetStateAction<ProfileConfig>> = useCallback((action) => {
    const now = Date.now();
    const shouldCoalesce = now - lastPushAtRef.current < COALESCE_MS;
    lastPushAtRef.current = now;

    setState((curr) => {
      const next = typeof action === 'function' ? action(curr.present) : action;
      if (Object.is(next, curr.present)) return curr;

      if (shouldCoalesce && curr.past.length > 0) {
        return {
          past: curr.past,
          present: next,
          future: [],
        };
      }

      const nextPast =
        curr.past.length >= MAX_HISTORY
          ? [...curr.past.slice(curr.past.length - MAX_HISTORY + 1), curr.present]
          : [...curr.past, curr.present];

      return {
        past: nextPast,
        present: next,
        future: [],
      };
    });
  }, []);

  const commitDiscrete = useCallback((action: SetStateAction<ProfileConfig>) => {
    lastPushAtRef.current = 0;
    setState((curr) => {
      const next = typeof action === 'function' ? action(curr.present) : action;
      if (Object.is(next, curr.present)) return curr;

      const nextPast =
        curr.past.length >= MAX_HISTORY
          ? [...curr.past.slice(curr.past.length - MAX_HISTORY + 1), curr.present]
          : [...curr.past, curr.present];

      return {
        past: nextPast,
        present: next,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    lastPushAtRef.current = 0;
    setState((curr) => {
      if (curr.past.length === 0) return curr;
      const previous = curr.past[curr.past.length - 1];
      return {
        past: curr.past.slice(0, -1),
        present: previous,
        future: [curr.present, ...curr.future].slice(0, MAX_HISTORY),
      };
    });
  }, []);

  const redo = useCallback(() => {
    lastPushAtRef.current = 0;
    setState((curr) => {
      if (curr.future.length === 0) return curr;
      const [next, ...rest] = curr.future;
      return {
        past: [...curr.past, curr.present].slice(-MAX_HISTORY),
        present: next,
        future: rest,
      };
    });
  }, []);

  const resetHistory = useCallback((nextConfig: ProfileConfig) => {
    lastPushAtRef.current = 0;
    setState({ past: [], present: nextConfig, future: [] });
  }, []);

  return {
    config: state.present,
    setConfig,
    commitDiscrete,
    undo,
    redo,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
    resetHistory,
  };
}
