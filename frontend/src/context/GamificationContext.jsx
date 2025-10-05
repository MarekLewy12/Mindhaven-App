import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import axiosInstance from "../api/axiosInstance";

const GamificationContext = createContext(null);

export const GamificationProvider = ({
  children,
  autostart = true,
  // TTL statycznych
  staticTTLMs = 24 * 60 * 60 * 1000, // 24h
  // TTL dynamicznych
  dynamicTTLMs = 60 * 1000, // 60s
}) => {
  // STANY
  // quasi-statyczne
  const [allBadges, setAllBadges] = useState(null);
  const [levels, setLevels] = useState(null);
  // dynamiczne
  const [userBadges, setUserBadges] = useState(null);
  const [userExperience, setUserExperience] = useState(null);
  const [storyProgress, setStoryProgress] = useState(null);

  //status
  const [loadingStatic, setLoadingStatic] = useState(false);
  const [loadingDynamic, setLoadingDynamic] = useState(false);
  const [error, setError] = useState(null);

  const lastStaticFetchAt = useRef(0);
  const lastDynamicFetchAt = useRef(0);
  const abortRef = useRef(null);

  const now = () => Date.now();
  const isExpired = (ts, ttl) => !ts || now() - ts > ttl;

  const cancelInFlight = () => {
    try {
      if (abortRef.current) {
        abortRef.current.abort("cancelled");
      }
    } finally {
      abortRef.current = null;
    }
  };

  // --- POBIERANIE: quasi-statyczne ---
  const fetchStatic = useCallback(
    async ({ force = false } = {}) => {
      if (
        !force &&
        allBadges &&
        levels &&
        !isExpired(lastStaticFetchAt.current, staticTtlMs)
      ) {
        return; // wciąż świeże
      }
      setLoadingStatic(true);
      setError(null);
      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const [badgesRes, levelsRes] = await Promise.all([
          axiosInstance.get("/gamification/badges/", {
            signal: controller.signal,
          }),
          axiosInstance.get("/gamification/levels/", {
            signal: controller.signal,
          }),
        ]);
        setAllBadges(badgesRes?.data ?? []);
        setLevels(levelsRes?.data ?? []);
        lastStaticFetchAt.current = now();
      } catch (e) {
        if (e?.name !== "CanceledError" && e?.message !== "canceled")
          setError(e);
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setLoadingStatic(false);
      }
    },
    [allBadges, levels, staticTtlMs]
  );

  // --- POBIERANIE: dynamiczne (per-user) ---
  const fetchDynamic = useCallback(
    async ({ force = false } = {}) => {
      if (
        !force &&
        userBadges &&
        userExperience &&
        storyProgress &&
        !isExpired(lastDynamicFetchAt.current, dynamicTtlMs)
      ) {
        return; // wciąż świeże
      }
      setLoadingDynamic(true);
      setError(null);
      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;
      try {
        const [uBadgesRes, uXpRes, storyRes] = await Promise.all([
          axiosInstance.get("/gamification/user-badges/", {
            signal: controller.signal,
          }),
          axiosInstance.get("/gamification/user-experience/", {
            signal: controller.signal,
          }),
          axiosInstance.get("/gamification/narrative/status/", {
            signal: controller.signal,
          }),
        ]);
        setUserBadges(uBadgesRes?.data ?? []);
        setUserExperience(uXpRes?.data ?? null);
        setStoryProgress(storyRes?.data ?? null);
        lastDynamicFetchAt.current = now();
      } catch (e) {
        if (e?.name !== "CanceledError" && e?.message !== "canceled")
          setError(e);
      } finally {
        if (abortRef.current === controller) abortRef.current = null;
        setLoadingDynamic(false);
      }
    },
    [dynamicTtlMs, userBadges, userExperience, storyProgress]
  );

  const fetchInitialData = useCallback(
    async ({ force = false } = {}) => {
      await Promise.all([fetchStatic({ force }), fetchDynamic({ force })]);
    },
    [fetchStatic, fetchDynamic]
  );

  const refreshUserData = useCallback(async () => {
    await fetchDynamic({ force: true });
  }, [fetchDynamic]);

  const invalidateAll = useCallback(() => {
    lastStaticFetchAt.current = 0;
    lastDynamicFetchAt.current = 0;
  }, []);

  const reset = useCallback(() => {
    cancelInFlight();
    setAllBadges(null);
    setLevels(null);
    setUserBadges(null);
    setUserExperience(null);
    setStoryProgress(null);
    lastStaticFetchAt.current = 0;
    lastDynamicFetchAt.current = 0;
    setError(null);
  }, []);

  useEffect(() => {
    if (!autostart) return;
    fetchInitialData().catch(() => {});
    return () => cancelInFlight();
  }, [autostart, fetchInitialData]);

  const value = useMemo(
    () => ({
      // dane
      allBadges,
      levels,
      userBadges,
      userExperience,
      storyProgress,
      // status
      loading: loadingStatic || loadingDynamic,
      loadingStatic,
      loadingDynamic,
      error,
      // akcje
      fetchInitialData,
      fetchStatic,
      fetchDynamic,
      refreshUserData,
      invalidateAll,
      reset,
      // meta
      lastStaticFetchAt: lastStaticFetchAt.current,
      lastDynamicFetchAt: lastDynamicFetchAt.current,
      staticTtlMs,
      dynamicTtlMs,
    }),
    [
      allBadges,
      levels,
      userBadges,
      userExperience,
      storyProgress,
      loadingStatic,
      loadingDynamic,
      error,
      fetchInitialData,
      fetchStatic,
      fetchDynamic,
      refreshUserData,
      invalidateAll,
      reset,
      staticTtlMs,
      dynamicTtlMs,
    ]
  );

  return (
    <GamificationContext.Provider value={value}>
      {children}
    </GamificationContext.Provider>
  );
};

export function useGamification() {
  const ctx = useContext(GamificationContext);
  if (!ctx)
    throw new Error(
      "useGamification must be used within <GamificationProvider>"
    );
  return ctx;
}
