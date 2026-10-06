import { useCallback, useEffect, useState } from 'react';
import * as svc from '../services/requestService';

// Re-renders when the service data changes (swap for a SQLite/BLE subscription later).
function useStore<T>(selector: () => T): T {
  const [value, setValue] = useState<T>(selector);
  useEffect(() => {
    setValue(selector());
    return svc.subscribe(() => setValue(selector()));
  }, [selector]);
  return value;
}

export const useRequests = () => useStore(svc.getRequests);
export const useRequest = (id?: string) => useStore(useCallback(() => svc.getRequestById(id), [id]));
export const useRescuer = () => useStore(svc.getRescuer);
export const useRescuerLocation = () => useStore(svc.getLocation);
export const useConnection = () => svc.getConnection();
