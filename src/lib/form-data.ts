import { phoneProblem, toPhone } from "./phone";
import { EMAIL_PROBLEM, isEmail } from "./validate";

/** Thrown when a visitor's input needs correcting. The message is shown to them. */
export class InputError extends Error {
  /** Messages to show under single fields, by field name. */
  constructor(
    message: string,
    readonly errors?: Record<string, string>,
  ) {
    super(message);
  }
}

export function text(data: FormData, name: string, max = 200): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function required(data: FormData, name: string, label: string, max = 200): string {
  const value = text(data, name, max);
  if (!value) throw new InputError(`Please enter ${label}.`);
  return value;
}

/** Runs every check before failing, so people see all the problems at once. Name each check after its field. */
export function checkAll<T extends Record<string, () => unknown>>(
  checks: T,
): { [K in keyof T]: ReturnType<T[K]> } {
  const values: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const [name, check] of Object.entries(checks)) {
    try {
      values[name] = check();
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      Object.assign(errors, error.errors ?? { [name]: error.message });
    }
  }
  if (Object.keys(errors).length) throw new InputError("Please check the marked fields.", errors);
  return values as { [K in keyof T]: ReturnType<T[K]> };
}

/** Reads a PhoneField: the country code and the number, joined in the form we save. */
export function phoneNumber(data: FormData, label = "your phone number"): string {
  const local = required(data, "phone", label, 30);
  const code = text(data, "phoneCode");
  const phone = toPhone(code, local);
  if (!phone) {
    const message = phoneProblem(code);
    throw new InputError(message, { phone: message });
  }
  return phone;
}

export function person(data: FormData) {
  return checkAll({
    name: () => required(data, "name", "your full name", 120),
    email: () => {
      const email = required(data, "email", "your email address", 200).toLowerCase();
      if (!isEmail(email)) throw new InputError(EMAIL_PROBLEM);
      return email;
    },
    phone: () => phoneNumber(data),
  });
}

export function oneOf<T extends string>(
  value: string,
  options: readonly T[],
  label: string,
): T {
  const match = options.find((option) => option === value);
  if (!match) throw new InputError(`Please choose ${label}.`);
  return match;
}
