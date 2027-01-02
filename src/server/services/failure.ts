import { InputError } from "@/lib/form-data";
import type { FormState } from "@/types/forms";

/** What a dashboard form shows when its action fails. */
export function failure(error: unknown): FormState {
  if (error instanceof InputError) return { message: error.message, errors: error.errors };
  console.error("Dashboard action failed:", error);
  return { message: "That did not save. Please try again." };
}
