import { useCallback, useSyncExternalStore } from "react";

const EVENT = "urlparamchange";
const subscribe = (cb) => {
  window.addEventListener("popstate", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("popstate", cb);
    window.removeEventListener(EVENT, cb);
  };
};

// URL state: ?region=Western&type=nature
export function useUrlParam(key, fallback = "all") {
  const value = useSyncExternalStore(
    subscribe,
    () => new URLSearchParams(window.location.search).get(key) ?? fallback
  );
  const setValue = useCallback(
    (next) => {
      const params = new URLSearchParams(window.location.search);
      if (next === fallback) params.delete(key);
      else params.set(key, next);
      const query = params.toString();
      window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
      window.dispatchEvent(new Event(EVENT));
    },
    [key, fallback]
  );
  return [value, setValue];
}
