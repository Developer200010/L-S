import { useLayoutEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { countsLoaded, listLoaded, type Kind, type RecordTypes, type WaitingCounts } from "./records";
import type { AppDispatch, RootState } from "./store";

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

/**
 * Puts the rows the server sent into the store, and returns the list from the store.
 * The server's rows show until then, so the first page load already has them.
 */
export function useRecords<K extends Kind>(kind: K, list: string, rows: RecordTypes[K][]): RecordTypes[K][] {
  const dispatch = useAppDispatch();
  const ids = useAppSelector((state) => state.records.lists[list]);
  const byId = useAppSelector((state) => state.records.byId[kind]) as Record<string, RecordTypes[K]>;

  // Before the screen is painted, so an older copy of the list never flashes.
  useLayoutEffect(() => {
    dispatch(listLoaded({ kind, list, rows } as Parameters<typeof listLoaded>[0]));
  }, [dispatch, kind, list, rows]);

  return useMemo(() => (ids ? ids.map((id) => byId[id]) : rows), [ids, byId, rows]);
}

/** The same for the numbers in the menu. */
export function useWaitingCounts(loaded: WaitingCounts): WaitingCounts {
  const dispatch = useAppDispatch();
  const counts = useAppSelector((state) => state.records.counts);
  useLayoutEffect(() => {
    dispatch(countsLoaded(loaded));
  }, [dispatch, loaded]);
  return counts ?? loaded;
}
