export function greet(name) {
  const prefix = process.env.GREETING_PREFIX || "hello";
  const trimmed = typeof name === "string" ? name.trim() : "";
  if (!trimmed) return `${prefix}, stranger`;
  return `${prefix}, ${trimmed}`;
}
