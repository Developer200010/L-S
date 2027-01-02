import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { BlockedHour } from "@/components/admin/blocked-hours";
import type { BookingData, ClientData, DocumentData, MessageData, PaymentData } from "@/components/admin/record-data";

export type RecordTypes = {
  bookings: BookingData;
  payments: PaymentData;
  documents: DocumentData;
  messages: MessageData;
  clients: ClientData;
  blocked: BlockedHour;
};
export type Kind = keyof RecordTypes;
/** The kinds of record that have a status to change. */
export type StatusKind = "bookings" | "payments" | "documents" | "messages";

export type WaitingCounts = { payments: number; documents: number; messages: number };

type RecordsState = {
  /** Every record once, by its id, so each list shows the same version of it. */
  byId: { [K in Kind]: Record<string, RecordTypes[K]> };
  /** The ids each list shows, in order, by the name of the list. */
  lists: Record<string, string[]>;
  /** Null until the first numbers arrive. */
  counts: WaitingCounts | null;
};

type Loaded = { [K in Kind]: { kind: K; list: string; rows: RecordTypes[K][] } }[Kind];

const initialState: RecordsState = {
  byId: { bookings: {}, payments: {}, documents: {}, messages: {}, clients: {}, blocked: {} },
  lists: {},
  counts: null,
};

const records = createSlice({
  name: "records",
  initialState,
  reducers: {
    listLoaded(state, { payload }: PayloadAction<Loaded>) {
      const byId = state.byId[payload.kind] as Record<string, RecordTypes[Kind]>;
      for (const row of payload.rows) byId[row.id] = row;
      state.lists[payload.list] = payload.rows.map((row) => row.id);
    },
    statusChanged(state, { payload }: PayloadAction<{ kind: StatusKind; id: string; status: string }>) {
      const row = state.byId[payload.kind][payload.id] as { status: string } | undefined;
      if (row) row.status = payload.status;
    },
    countsLoaded(state, { payload }: PayloadAction<WaitingCounts>) {
      state.counts = payload;
    },
  },
});

export const { listLoaded, statusChanged, countsLoaded } = records.actions;
export const recordsReducer = records.reducer;
