import crypto from "node:crypto";
import dayjs from "dayjs";
import { AppError } from "../errors.js";
import { prisma } from "../prisma.js";

const buildFingerprint = (sourceName, content) =>
  crypto.createHash("sha256").update(`${sourceName}:${content}`).digest("hex");

const toDate = (raw) => (raw ? dayjs(raw).toDate() : new Date());

const escalateSeverity = (current, incoming) => {
  const order = ["LOW", "MEDIUM", "HIGH", "CRITICAL"];
  return order.indexOf(incoming) > order.indexOf(current) ? incoming : current;
};

export const ingestAlarm = async (payload) => {
  const rules = await prisma.ruleConfig.findFirst({
    where: { id: "default-rule-config" }
  });
  if (!rules) {
    throw new AppError("规则配置不存在", 500);
  }

  const eventTime = toDate(payload.timestamp);
  const fingerprint = buildFingerprint(payload.sourceName, payload.content);
  const dedupeStart = dayjs(eventTime)
    .subtract(rules.dedupeWindowMinutes, "minute")
    .toDate();

  const existing = await prisma.alarm.findFirst({
    where: {
      fingerprint,
      status: { in: ["OPEN", "MERGED"] },
      lastSeenAt: { gte: dedupeStart }
    },
    orderBy: { lastSeenAt: "desc" }
  });

  if (existing) {
    const nextOccurrences = existing.occurrences + 1;
    const isSustained =
      nextOccurrences >= rules.sustainedThreshold &&
      dayjs(eventTime).diff(existing.firstSeenAt, "minute") <=
        rules.sustainedWindowMinute;

    const updated = await prisma.alarm.update({
      where: { id: existing.id },
      data: {
        occurrences: nextOccurrences,
        lastSeenAt: eventTime,
        status: "MERGED",
        severity: escalateSeverity(existing.severity, payload.severity),
        content: isSustained
          ? `${payload.content}（异常持续，已触发规则）`
          : payload.content
      }
    });
    return { alarm: updated, merged: true };
  }

  const created = await prisma.alarm.create({
    data: {
      sourceType: payload.sourceType,
      sourceName: payload.sourceName,
      externalId: payload.externalId,
      content: payload.content,
      severity: payload.severity,
      status: "OPEN",
      fingerprint,
      firstSeenAt: eventTime,
      lastSeenAt: eventTime
    }
  });

  await prisma.notificationLog.create({
    data: {
      alarmId: created.id,
      channel: "站内消息",
      target: "管理员",
      content: `新报警：${created.sourceName} - ${created.content}`,
      success: true
    }
  });

  return { alarm: created, merged: false };
};
