import { updateBookingStatus, updateDocumentStatus, updateMessageStatus, updatePaymentStatus } from "@/server/actions/admin";
import type { FormAction, FormState } from "@/types/forms";
import { statusChanged, type StatusKind } from "./records";
import type { AppDispatch, RootState } from "./store";

const ACTIONS: Record<StatusKind, FormAction> = {
  bookings: updateBookingStatus,
  payments: updatePaymentStatus,
  documents: updateDocumentStatus,
  messages: updateMessageStatus,
};

/** Shows the new status straight away, saves it, and puts the old one back if it did not save. */
export const changeStatus =
  (kind: StatusKind, id: string, status: string) =>
  async (dispatch: AppDispatch, getState: () => RootState): Promise<FormState> => {
    const before = getState().records.byId[kind][id]?.status;
    const undo = () => before && dispatch(statusChanged({ kind, id, status: before }));
    const data = new FormData();
    data.set("id", id);
    data.set("status", status);
    dispatch(statusChanged({ kind, id, status }));
    try {
      const result = await ACTIONS[kind]({}, data);
      if (!result.ok) undo();
      return result;
    } catch (error) {
      undo();
      throw error;
    }
  };
