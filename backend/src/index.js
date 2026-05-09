import "dotenv/config";
import http from "node:http";
import cors from "cors";
import express from "express";
import mqtt from "mqtt";
import pinoHttp from "pino-http";
import { WebSocketServer } from "ws";
import adminRouter from "./routes/admin.js";
import alarmsRouter from "./routes/alarms.js";
import authRouter from "./routes/auth.js";
import dashboardRouter from "./routes/dashboard.js";
import ingestRouter from "./routes/ingest.js";
import rulesRouter from "./routes/rules.js";
import { errorHandler, notFoundHandler } from "./errors.js";
import { logger } from "./logger.js";
import { ingestSchema } from "./schemas.js";
import { ingestAlarm } from "./services/ingestService.js";

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(
  pinoHttp({
    logger,
    serializers: {
      req: (req) => ({
        method: req.method,
        url: req.url
      })
    }
  })
);

app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "服务运行正常"
  });
});

app.use("/api/auth", authRouter);
app.use("/api/admin", adminRouter);
app.use("/api/ingest", ingestRouter);
app.use("/api/alarms", alarmsRouter);
app.use("/api/dashboard", dashboardRouter);
app.use("/api/rules", rulesRouter);
app.use(notFoundHandler);
app.use(errorHandler);

const wss = new WebSocketServer({ server, path: "/ws/ingest" });
wss.on("connection", (socket) => {
  socket.send(JSON.stringify({ message: "WebSocket 接入成功" }));

  socket.on("message", async (message) => {
    try {
      const parsedRaw = JSON.parse(String(message));
      const payload = ingestSchema.parse({
        ...parsedRaw,
        sourceType: "WEBSOCKET"
      });
      const result = await ingestAlarm(payload);
      socket.send(
        JSON.stringify({
          success: true,
          merged: result.merged,
          alarmId: result.alarm.id
        })
      );
    } catch (error) {
      socket.send(
        JSON.stringify({
          success: false,
          message: error.message || "消息处理失败"
        })
      );
    }
  });
});

const mqttUrl = process.env.MQTT_URL || "mqtt://mqtt:1883";
const mqttTopic = process.env.MQTT_TOPIC || "alarm/events";
const mqttClient = mqtt.connect(mqttUrl);

mqttClient.on("connect", () => {
  logger.info({ mqttUrl, mqttTopic }, "MQTT 已连接");
  mqttClient.subscribe(mqttTopic, (error) => {
    if (error) {
      logger.error({ err: error }, "MQTT 订阅失败");
    }
  });
});

mqttClient.on("message", async (topic, payload) => {
  try {
    const parsedRaw = JSON.parse(payload.toString("utf-8"));
    const parsed = ingestSchema.parse({
      ...parsedRaw,
      sourceType: "MQTT"
    });
    await ingestAlarm(parsed);
  } catch (error) {
    logger.error({ err: error, topic }, "MQTT 消息处理失败");
  }
});

mqttClient.on("error", (error) => {
  logger.error({ err: error }, "MQTT 连接异常");
});

const port = Number(process.env.PORT || 8207);
server.listen(port, () => {
  logger.info({ port }, "后端服务启动成功");
});
