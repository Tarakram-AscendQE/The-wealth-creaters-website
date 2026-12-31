/** The id of the message under a field. */
export const errorId = (id: string) => `${id}-error`;

/** The attributes of a control that say whether its value is accepted. */
export function validity(id: string, error: string | undefined) {
  return error ? { "aria-invalid": true, "aria-describedby": errorId(id) } : {};
}
