/**
 * Mode économie de données (CDC §8.3) : images et animations coupées.
 * Automatique si le navigateur signale un réseau lent ou l'option « économiser les données ».
 */
import { useEffect, useSyncExternalStore } from 'react';
import { createStore } from './create-store';

export type DataSaverPreference = 'auto' | 'on' | 'off';
const STORAGE_KEY = 'kim-data-saver';
const SLOW_CONNECTION_TYPES = ['slow-2g', '2g'];

interface NetworkInformationLike { saveData?: boolean; effectiveType?: string }

function readStoredPreference(): DataSaverPreference {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return stored === 'on' || stored === 'off' ? stored : 'auto';
  } catch {
    return 'auto';
  }
}

const preferenceStore = createStore<DataSaverPreference>(readStoredPreference());

function isNetworkSlow(): boolean {
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  return Boolean(connection?.saveData) || SLOW_CONNECTION_TYPES.includes(connection?.effectiveType ?? '');
}

function isDataSaverActive(preference: DataSaverPreference): boolean {
  return preference === 'on' || (preference === 'auto' && isNetworkSlow());
}

export function useDataSaver(): { preference: DataSaverPreference; isActive: boolean; setPreference: (next: DataSaverPreference) => void } {
  const preference = useSyncExternalStore(preferenceStore.subscribe, preferenceStore.getState);
  const isActive = isDataSaverActive(preference);
  useEffect(() => {
    document.documentElement.classList.toggle('data-saver', isActive);
  }, [isActive]);
  const setPreference = (next: DataSaverPreference) => {
    preferenceStore.setState(() => next);
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* préférence non enregistrée : sans conséquence */
    }
  };
  return { preference, isActive, setPreference };
}
