import { z } from "zod";

const severityEnum = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"]);

export const ingestSchema = z.object({
  sourceType: z.enum(["HTTP", "MQTT", "WEBSOCKET", "FILE"]),
  sourceName: z.string().min(1, "来源名称不能为空"),
  externalId: z.string().optional(),
  content: z.string().min(1, "报警内容不能为空"),
  severity: severityEnum.default("MEDIUM"),
  timestamp: z.string().datetime().optional()
});

export const manualCreateAlarmSchema = ingestSchema.extend({
  sourceType: z.enum(["HTTP", "MQTT", "WEBSOCKET", "FILE"]).default("HTTP")
});

export const loginSchema = z.object({
  username: z.string().min(1, "用户名不能为空"),
  password: z.string().min(1, "密码不能为空")
});

export const updateRuleSchema = z.object({
  dedupeWindowMinutes: z.number().int().min(1).max(120),
  sustainedThreshold: z.number().int().min(2).max(50),
  sustainedWindowMinute: z.number().int().min(5).max(240)
});

export const createUserSchema = z.object({
  username: z.string().min(3, "用户名至少 3 位").max(32, "用户名不能超过 32 位"),
  password: z.string().min(6, "密码至少 6 位").max(64, "密码不能超过 64 位"),
  role: z.enum(["ADMIN", "OPERATOR"]).default("OPERATOR")
});

export const createSourceSchema = z.object({
  name: z.string().min(1, "数据源名称不能为空"),
  type: z.enum(["HTTP", "MQTT", "WEBSOCKET", "FILE"]),
  endpoint: z.string().optional(),
  description: z.string().optional(),
  enabled: z.boolean().default(true)
});
