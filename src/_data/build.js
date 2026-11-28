// Values computed at build time.
export default function () {
  const now = new Date();
  return { year: now.getFullYear(), timestamp: now.toISOString() };
}
