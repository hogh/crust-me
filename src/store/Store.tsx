import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppData, Bake, Bread, Formula, Grade } from "../types";
import { loadData, resetToSeed, saveData } from "../lib/storage";
import { removePhoto, uploadPhoto } from "../lib/api";
import { uid } from "../lib/math";
import { useAuth } from "./Auth";

type Store = {
  ready: boolean;
  saving: boolean;
  error: string | null;
  data: AppData;
  breads: Bread[];
  formulas: Formula[];
  bakes: Bake[];
  getBread: (id: string) => Bread | undefined;
  formulasForBread: (breadId: string) => Formula[];
  bakesForBread: (breadId: string) => Bake[];
  currentFormula: (breadId: string) => Formula | undefined;
  createBread: (input: { name: string; style: string; description: string }) => Promise<Bread>;
  updateBread: (bread: Bread) => Promise<void>;
  saveFormula: (formula: Formula) => Promise<void>;
  forkFormula: (
    source: Formula,
    opts: { name: string; hypothesis: string; makeCurrent?: boolean },
  ) => Promise<Formula>;
  setCurrentFormula: (formulaId: string) => Promise<void>;
  setKeeper: (formulaId: string, value: boolean) => Promise<void>;
  createBake: (input: {
    breadId: string;
    formula: Formula;
    grade: Grade;
    whatHappened: string;
    whatNext: string;
    doughTempC?: number;
    roomTempC?: number;
    ovenTempC?: number;
  }) => Promise<Bake>;
  uploadBreadPhoto: (breadId: string, kind: "crust" | "crumb", file: File) => Promise<void>;
  clearBreadPhoto: (breadId: string, kind: "crust" | "crumb") => Promise<void>;
  resetSampleData: () => Promise<void>;
  reload: () => Promise<void>;
};

const emptyData: AppData = { breads: [], formulas: [], bakes: [] };
const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const { me } = useAuth();
  const authenticated = Boolean(me?.authenticated);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AppData>(emptyData);

  const reload = useCallback(async () => {
    if (!authenticated) {
      setData(emptyData);
      setReady(true);
      return;
    }
    setError(null);
    const next = await loadData();
    setData(next);
    setReady(true);
  }, [authenticated]);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    (async () => {
      try {
        if (!authenticated) {
          if (!cancelled) {
            setData(emptyData);
            setReady(true);
          }
          return;
        }
        const next = await loadData();
        if (!cancelled) {
          setData(next);
          setReady(true);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "load_failed");
          setReady(true);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [authenticated]);

  const persist = useCallback(async (next: AppData) => {
    setSaving(true);
    setError(null);
    try {
      const saved = await saveData(next);
      setData(saved);
      return saved;
    } catch (err) {
      setError(err instanceof Error ? err.message : "save_failed");
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const update = useCallback(
    async (fn: (prev: AppData) => AppData) => {
      const next = fn(data);
      setData(next);
      return persist(next);
    },
    [data, persist],
  );

  const getBread = useCallback(
    (id: string) => data.breads.find((b) => b.id === id),
    [data.breads],
  );

  const formulasForBread = useCallback(
    (breadId: string) =>
      data.formulas
        .filter((f) => f.breadId === breadId)
        .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    [data.formulas],
  );

  const bakesForBread = useCallback(
    (breadId: string) =>
      data.bakes
        .filter((b) => b.breadId === breadId)
        .sort((a, b) => b.date.localeCompare(a.date)),
    [data.bakes],
  );

  const currentFormula = useCallback(
    (breadId: string) =>
      data.formulas.find((f) => f.breadId === breadId && f.isCurrent) ??
      formulasForBread(breadId)[0],
    [data.formulas, formulasForBread],
  );

  const createBread = useCallback(
    async (input: { name: string; style: string; description: string }) => {
      const t = new Date().toISOString();
      const bread: Bread = {
        id: uid("bread"),
        name: input.name.trim(),
        style: input.style.trim(),
        description: input.description.trim(),
        hasCrustImage: false,
        hasCrumbImage: false,
        createdAt: t,
        updatedAt: t,
      };
      const formula: Formula = {
        id: uid("formula"),
        breadId: bread.id,
        name: "v1 · first formula",
        hypothesis: "Starting point for this bread.",
        parentFormulaId: null,
        isCurrent: true,
        isKeeper: false,
        totalFlourG: 500,
        ingredients: [
          { id: uid("ing"), name: "Bread flour", role: "flour", percent: 100 },
          { id: uid("ing"), name: "Water", role: "liquid", percent: 70 },
          {
            id: uid("ing"),
            name: "Levain",
            role: "preferment",
            percent: 20,
            prefermentHydration: 100,
          },
          { id: uid("ing"), name: "Salt", role: "salt", percent: 2 },
        ],
        stages: [
          {
            id: uid("stage"),
            title: "Mix",
            instruction: "Combine flour and water until no dry bits remain.",
            durationMin: 5,
          },
          {
            id: uid("stage"),
            title: "Bulk",
            instruction: "Ferment with folds as needed until dough is lively.",
            durationMin: 180,
          },
          {
            id: uid("stage"),
            title: "Shape",
            instruction: "Shape for this bread style.",
            durationMin: 20,
          },
          {
            id: uid("stage"),
            title: "Proof",
            instruction: "Final proof until ready for the oven.",
            durationMin: 45,
          },
          {
            id: uid("stage"),
            title: "Bake",
            instruction: "Bake until done. Note crust color and set.",
            durationMin: 30,
          },
        ],
        createdAt: t,
        updatedAt: t,
      };
      await update((prev) => ({
        ...prev,
        breads: [bread, ...prev.breads],
        formulas: [formula, ...prev.formulas],
      }));
      return bread;
    },
    [update],
  );

  const updateBread = useCallback(
    async (bread: Bread) => {
      await update((prev) => ({
        ...prev,
        breads: prev.breads.map((b) =>
          b.id === bread.id ? { ...bread, updatedAt: new Date().toISOString() } : b,
        ),
      }));
    },
    [update],
  );

  const saveFormula = useCallback(
    async (formula: Formula) => {
      await update((prev) => ({
        ...prev,
        formulas: prev.formulas.map((f) =>
          f.id === formula.id
            ? { ...formula, updatedAt: new Date().toISOString() }
            : f,
        ),
      }));
    },
    [update],
  );

  const forkFormula = useCallback(
    async (
      source: Formula,
      opts: { name: string; hypothesis: string; makeCurrent?: boolean },
    ) => {
      const t = new Date().toISOString();
      const forked: Formula = {
        ...structuredClone(source),
        id: uid("formula"),
        name: opts.name.trim() || `${source.name} · fork`,
        hypothesis: opts.hypothesis.trim(),
        parentFormulaId: source.id,
        isCurrent: false,
        isKeeper: false,
        ingredients: source.ingredients.map((i) => ({ ...i, id: uid("ing") })),
        stages: source.stages.map((s) => ({ ...s, id: uid("stage") })),
        createdAt: t,
        updatedAt: t,
      };
      await update((prev) => {
        let formulas = [forked, ...prev.formulas];
        if (opts.makeCurrent) {
          formulas = formulas.map((f) =>
            f.breadId === source.breadId
              ? { ...f, isCurrent: f.id === forked.id }
              : f,
          );
        }
        return { ...prev, formulas };
      });
      return forked;
    },
    [update],
  );

  const setCurrentFormula = useCallback(
    async (formulaId: string) => {
      await update((prev) => {
        const target = prev.formulas.find((f) => f.id === formulaId);
        if (!target) return prev;
        return {
          ...prev,
          formulas: prev.formulas.map((f) =>
            f.breadId === target.breadId
              ? {
                  ...f,
                  isCurrent: f.id === formulaId,
                  updatedAt: f.id === formulaId ? new Date().toISOString() : f.updatedAt,
                }
              : f,
          ),
        };
      });
    },
    [update],
  );

  const setKeeper = useCallback(
    async (formulaId: string, value: boolean) => {
      await update((prev) => {
        const target = prev.formulas.find((f) => f.id === formulaId);
        if (!target) return prev;
        return {
          ...prev,
          formulas: prev.formulas.map((f) => {
            if (f.breadId !== target.breadId) return f;
            if (f.id === formulaId) return { ...f, isKeeper: value };
            if (value) return { ...f, isKeeper: false };
            return f;
          }),
        };
      });
    },
    [update],
  );

  const createBake = useCallback(
    async (input: {
      breadId: string;
      formula: Formula;
      grade: Grade;
      whatHappened: string;
      whatNext: string;
      doughTempC?: number;
      roomTempC?: number;
      ovenTempC?: number;
    }) => {
      const bake: Bake = {
        id: uid("bake"),
        breadId: input.breadId,
        formulaId: input.formula.id,
        formulaSnapshot: structuredClone(input.formula),
        date: new Date().toISOString().slice(0, 10),
        grade: input.grade,
        whatHappened: input.whatHappened,
        whatNext: input.whatNext,
        doughTempC: input.doughTempC,
        roomTempC: input.roomTempC,
        ovenTempC: input.ovenTempC,
        createdAt: new Date().toISOString(),
      };
      await update((prev) => ({ ...prev, bakes: [bake, ...prev.bakes] }));
      return bake;
    },
    [update],
  );

  const uploadBreadPhoto = useCallback(
    async (breadId: string, kind: "crust" | "crumb", file: File) => {
      setSaving(true);
      setError(null);
      try {
        await uploadPhoto(breadId, kind, file);
        setData((prev) => ({
          ...prev,
          breads: prev.breads.map((b) =>
            b.id === breadId
              ? {
                  ...b,
                  hasCrustImage: kind === "crust" ? true : b.hasCrustImage,
                  hasCrumbImage: kind === "crumb" ? true : b.hasCrumbImage,
                  updatedAt: new Date().toISOString(),
                }
              : b,
          ),
        }));
      } catch (err) {
        setError(err instanceof Error ? err.message : "upload_failed");
        throw err;
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  const clearBreadPhoto = useCallback(async (breadId: string, kind: "crust" | "crumb") => {
    setSaving(true);
    setError(null);
    try {
      await removePhoto(breadId, kind);
      setData((prev) => ({
        ...prev,
        breads: prev.breads.map((b) =>
          b.id === breadId
            ? {
                ...b,
                hasCrustImage: kind === "crust" ? false : b.hasCrustImage,
                hasCrumbImage: kind === "crumb" ? false : b.hasCrumbImage,
                updatedAt: new Date().toISOString(),
              }
            : b,
        ),
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "delete_failed");
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const resetSampleData = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const next = await resetToSeed();
      setData(next);
    } catch (err) {
      setError(err instanceof Error ? err.message : "reset_failed");
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const value = useMemo<Store>(
    () => ({
      ready,
      saving,
      error,
      data,
      breads: data.breads,
      formulas: data.formulas,
      bakes: data.bakes,
      getBread,
      formulasForBread,
      bakesForBread,
      currentFormula,
      createBread,
      updateBread,
      saveFormula,
      forkFormula,
      setCurrentFormula,
      setKeeper,
      createBake,
      uploadBreadPhoto,
      clearBreadPhoto,
      resetSampleData,
      reload,
    }),
    [
      ready,
      saving,
      error,
      data,
      getBread,
      formulasForBread,
      bakesForBread,
      currentFormula,
      createBread,
      updateBread,
      saveFormula,
      forkFormula,
      setCurrentFormula,
      setKeeper,
      createBake,
      uploadBreadPhoto,
      clearBreadPhoto,
      resetSampleData,
      reload,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
