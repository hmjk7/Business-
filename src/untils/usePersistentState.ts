import { useState, type Dispatch, type SetStateAction } from 'react';
import { readStorage, writeStorage } from './storage';

export function usePersistentState<T>(key: string, initial: T): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => readStorage(key, initial));
  const update: Dispatch<SetStateAction<T>> = (next) => {
    setValue((previous) => {
      const resolved = typeof next === 'function' ? (next as (value: T) => T)(previous) : next;
      writeStorage(key, resolved);
      return resolved;
    });
  };
  return [value, update];
}
