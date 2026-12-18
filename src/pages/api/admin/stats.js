import { getAdminSession } from "@/lib/adminSession";
import { getAdminStats, STATS_RANGES } from "@/lib/adminStats";

export default async function handler(req, res) {
  // Non-admins get a 404 so the endpoint's existence isn't revealed.
  const session = await getAdminSession(req, res);
  if (!session) return res.status(404).json({ message: "Not found" });
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ message: "Method not allowed" });
  }

  const days = STATS_RANGES.includes(Number(req.query.days)) ? Number(req.query.days) : 30;
  try {
    const stats = await getAdminStats(days);
    res.setHeader("Cache-Control", "no-store");
    return res.status(200).json(stats);
  } catch (e) {
    console.error("Admin stats error:", e);
    return res.status(500).json({ message: "Internal server error" });
  }
}
