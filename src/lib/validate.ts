// Shared by the forms in the browser and the server, so both always agree.
export const EMAIL_PROBLEM = "Please enter a valid email address, such as name@example.com.";

export const isEmail = (value: string) =>
  /^[a-z0-9._%+'-]+@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z][a-z0-9-]*[a-z0-9]$/i.test(value);
