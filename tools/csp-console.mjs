const cspViolationMessage = /content security policy|violat(?:e|es|ed).*policy/i;

export function getCspViolation(entry) {
  if (
    (entry.source === "security" || entry.source === "violation") &&
    cspViolationMessage.test(entry.text ?? "")
  ) {
    return entry.text;
  }

  return null;
}
