import crypto from "node:crypto";
import dayjs from "dayjs";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const hashPassword = (input) =>
  crypto.createHash("sha256").update(input).digest("hex");

async function main() {
  const now = dayjs();

  await prisma.ruleConfig.upsert({
    where: { id: "default-rule-config" },
    create: {
      id: "default-rule-config",
      dedupeWindowMinutes: 10,
      sustainedThreshold: 5,
      sustainedWindowMinute: 30
    },
    update: {}
  });

  await prisma.user.upsert({
    where: { username: "admin" },
    create: {
      username: "admin",
      passwordHash: hashPassword("123456"),
      role: "ADMIN"
    },
    update: {}
  });

  const samples = [
    {
      sourceType: "HTTP",
      sourceName: "园区温湿度传感器-01",
      content: "温度超过阈值：37.4℃",
      severity: "HIGH",
      fingerprint: "sensor-temp-01-high",
      firstSeenAt: now.subtract(20, "minute").toDate(),
      lastSeenAt: now.subtract(20, "minute").toDate(),
      occurrences: 1
    },
    {
      sourceType: "MQTT",
      sourceName: "机房烟雾探测器-A",
      content: "烟雾浓度异常升高",
      severity: "CRITICAL",
      fingerprint: "smoke-a-critical",
      firstSeenAt: now.subtract(13, "minute").toDate(),
      lastSeenAt: now.subtract(2, "minute").toDate(),
      occurrences: 3
    },
    {
      sourceType: "WEBSOCKET",
      sourceName: "视频分析引擎",
      content: "检测到非授权人员闯入",
      severity: "HIGH",
      fingerprint: "video-intrusion-1",
      firstSeenAt: now.subtract(8, "minute").toDate(),
      lastSeenAt: now.subtract(8, "minute").toDate(),
      occurrences: 1
    }
  ];

  for (const item of samples) {
    const exists = await prisma.alarm.findFirst({
      where: { fingerprint: item.fingerprint }
    });
    if (!exists) {
      await prisma.alarm.create({ data: item });
    }
  }

  const sourceSamples = [
    {
      name: "园区温湿度传感器-01",
      type: "HTTP",
      endpoint: "/api/ingest/http",
      description: "通过 HTTP 上报环境报警"
    },
    {
      name: "机房烟雾探测器-A",
      type: "MQTT",
      endpoint: "alarm/events",
      description: "通过 MQTT 推送报警消息"
    },
    {
      name: "视频分析引擎",
      type: "WEBSOCKET",
      endpoint: "/ws/ingest",
      description: "通过 WebSocket 实时推送告警"
    }
  ];

  for (const source of sourceSamples) {
    await prisma.dataSource.upsert({
      where: { name: source.name },
      create: source,
      update: source
    });
  }
}

main()
  .catch(async (error) => {
    process.stderr.write(`seed 执行失败: ${error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
