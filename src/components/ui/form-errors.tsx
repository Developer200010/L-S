"use client";

import { createContext, useContext } from "react";
import { phoneProblem, toPhone } from "@/lib/phone";
import { EMAIL_PROBLEM, isEmail } from "@/lib/validate";

export type Errors = Record<string, string>;

/** The problems in the form around a field, by field name. */
export const FormErrors = createContext<{ errors: Errors; clear: (...names: string[]) => void }>({
  errors: {},
  clear: () => {},
});

export const useFieldError = (name: string): string | undefined => useContext(FormErrors).errors[name];

/** The problem with one field, shown right under it. */
export function FieldError({ name, id }: { name: string; id?: string }) {
  const error = useFieldError(name);
  return (
    error && (
      <p id={id} className="mt-2 text-base font-semibold text-crimson">
        {error}
      </p>
    )
  );
}

export type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;

const isControl = (element: unknown): element is Control =>
  element instanceof HTMLInputElement ||
  element instanceof HTMLSelectElement ||
  element instanceof HTMLTextAreaElement;

/** data-missing is the message for an empty field. data-check asks for an email or phone check, and data-code is the phone's country code. */
function problemWith(control: Control): string {
  const { missing = "This field is required.", check, code = "1" } = control.dataset;
  // Hidden fields hold choices made with buttons. Browsers never check those.
  if (control.type === "hidden") return control.dataset.missing && !control.value ? missing : "";
  if (!control.willValidate) return "";

  const value = control.value.trim();
  if (control.validity.customError) return control.validationMessage;
  if (control.validity.valueMissing || (control.required && !value)) return missing;
  if (value && check === "phone") return toPhone(code, value) ? "" : phoneProblem(code);
  if (value && check === "email") return isEmail(value) ? "" : EMAIL_PROBLEM;
  return control.validationMessage;
}

/** Checks every field at once. Returns the problems and the first field that has one. */
export function checkForm(form: HTMLFormElement): { errors: Errors; first?: Control } {
  const errors: Errors = {};
  let first: Control | undefined;
  for (const control of form.elements) {
    if (!isControl(control) || !control.name || errors[control.name]) continue;
    const problem = problemWith(control);
    if (!problem) continue;
    errors[control.name] = problem;
    first ??= control;
  }
  return { errors, first };
}
