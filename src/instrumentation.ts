/** Connects to the database as the server starts, so the first visitor does not wait for it. */
export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs" || process.env.NEXT_PHASE === "phase-production-build") return;
  const { connectToDatabase } = await import("@/server/db/mongodb");
  // Not awaited, so the server still starts without a database. The next request tries again.
  void (async () => connectToDatabase())().catch((error) => console.error("Could not connect to the database yet:", error));
}
