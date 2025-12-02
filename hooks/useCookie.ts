
import { useState, useCallback } from 'react';

export const getCookie = (name: string): string | null => {
  const nameEQ = name + "=";
  const ca = document.cookie.split(';');
  for(let i=0; i < ca.length; i++) {
    let c = ca[i];
    while (c.charAt(0) === ' ') c = c.substring(1, c.length);
    if (c.indexOf(nameEQ) === 0) return c.substring(nameEQ.length, c.length);
  }
  return null;
}

export const setCookie = (name: string, value: string, days: number): void => {
  let expires = "";
  if (days) {
    const date = new Date();
    date.setTime(date.getTime() + (days*24*60*60*1000));
    expires = "; expires=" + date.toUTCString();
  }
  document.cookie = name + "=" + (value || "")  + expires + "; path=/";
}

export const useCookie = (key: string, initialValue: string | (() => string)): [string, (value: string) => void] => {
  const [storedValue, setStoredValue] = useState<string>(() => {
    try {
      const item = getCookie(key);
      if (item) {
        return item;
      }
      const valueToStore = initialValue instanceof Function ? initialValue() : initialValue;
      setCookie(key, valueToStore, 7); // Default to 7 days
      return valueToStore;
    } catch (error) {
      console.error(error);
      return initialValue instanceof Function ? initialValue() : initialValue;
    }
  });

  const setValue = useCallback((value: string) => {
    try {
      setStoredValue(value);
      setCookie(key, value, 7);
    } catch (error) {
      console.error(error);
    }
  }, [key]);

  return [storedValue, setValue];
};
