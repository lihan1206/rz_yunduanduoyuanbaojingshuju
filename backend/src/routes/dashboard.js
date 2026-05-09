import dayjs from "dayjs";
import express from "express";
import { prisma } from "../prisma.js";

const router = express.Router();

router.get("/summary", async (req, res, next) => {
  try {
    const [total, open, resolved, critical] = await Promise.all([
      prisma.alarm.count(),
      prisma.alarm.count({ where: { status: { in: ["OPEN", "MERGED"] } } }),
      prisma.alarm.count({ where: { status: "RESOLVED" } }),
      prisma.alarm.count({ where: { severity: "CRITICAL" } })
    ]);

    res.json({
      success: true,
      data: {
        total,
        open,
        resolved,
        critical
      }
    });
  } catch (error) {
    next(error);
  }
});

router.get("/trend", async (req, res, next) => {
  try {
    const days = Number(req.query.days || 7);
    const start = dayjs().subtract(days - 1, "day").startOf("day").toDate();
    const alarms = await prisma.alarm.findMany({
      where: { createdAt: { gte: start } },
      select: { createdAt: true }
    });

    const bucket = {};
    for (let i = 0; i < days; i += 1) {
      const key = dayjs().subtract(i, "day").format("YYYY-MM-DD");
      bucket[key] = 0;
    }
    alarms.forEach((item) => {
      const key = dayjs(item.createdAt).format("YYYY-MM-DD");
      if (bucket[key] !== undefined) {
        bucket[key] += 1;
      }
    });

    const data = Object.entries(bucket)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => (a.date > b.date ? 1 : -1));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
});

export default router;
