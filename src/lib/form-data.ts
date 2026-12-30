/** Thrown when a visitor's input needs correcting. The message is shown to them. */
export class InputError extends Error {}

export function text(data: FormData, name: string, max = 200): string {
  const value = data.get(name);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function required(data: FormData, name: string, label: string, max = 200): string {
  const value = text(data, name, max);
  if (!value) throw new InputError(`Please enter ${label}.`);
  return value;
}

export function person(data: FormData) {
  const name = required(data, "name", "your full name", 120);
  const email = required(data, "email", "your email address", 200).toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new InputError("Please check your email address.");
  }
  const phone = required(data, "phone", "your phone number", 30);
  const digits = phone.replace(/\D/g, "").length;
  if (digits < 10 || digits > 15) {
    throw new InputError("Please enter a phone number with area code.");
  }
  return { name, email, phone };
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
