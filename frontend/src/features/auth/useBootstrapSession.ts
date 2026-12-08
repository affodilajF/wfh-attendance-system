import { useEffect } from 'react';
import { me } from './auth.api';
import { useAuthStore } from './auth.store';

export function useBootstrapSession() {
  useEffect(() => {
    let active = true;
    me()
      .then((user) => {
        if (active) useAuthStore.getState().setUser(user);
      })
      .catch(() => {
        if (active) useAuthStore.getState().clear();
      });
    return () => {
      active = false;
    };
  }, []);
}
