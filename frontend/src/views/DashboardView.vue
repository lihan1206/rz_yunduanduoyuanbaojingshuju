<script setup>
import { computed, onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import VChart from "vue-echarts";
import { use } from "echarts/core";
import { CanvasRenderer } from "echarts/renderers";
import { LineChart } from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  TitleComponent,
  TooltipComponent
} from "echarts/components";
import { z } from "zod";
import api from "../services/api";

use([CanvasRenderer, LineChart, GridComponent, TooltipComponent, LegendComponent, TitleComponent]);

const loading = ref(false);
const summary = ref({ total: 0, open: 0, resolved: 0, critical: 0 });
const alarms = ref([]);
const trend = ref([]);
const filters = ref({
  severity: "",
  status: "",
  sourceType: "",
  keyword: ""
});

const manualForm = ref({
  sourceType: "HTTP",
  sourceName: "",
  content: "",
  severity: "MEDIUM"
});

const manualSchema = z.object({
  sourceType: z.enum(["HTTP", "MQTT", "WEBSOCKET", "FILE"]),
  sourceName: z.string().min(1, "来源名称不能为空"),
  content: z.string().min(1, "报警内容不能为空"),
  severity: z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL"])
});

const chartOption = computed(() => ({
  tooltip: { trigger: "axis" },
  grid: { left: 18, right: 20, bottom: 16, top: 42, containLabel: true },
  xAxis: { type: "category", data: trend.value.map((item) => item.date) },
  yAxis: { type: "value", minInterval: 1 },
  series: [
    {
      name: "报警数",
      type: "line",
      smooth: true,
      data: trend.value.map((item) => item.count),
      areaStyle: { opacity: 0.18 }
    }
  ]
}));

const severityTag = (severity) => {
  if (severity === "CRITICAL") return "danger";
  if (severity === "HIGH") return "warning";
  if (severity === "LOW") return "info";
  return "success";
};

const loadSummary = async () => {
  const { data } = await api.get("/dashboard/summary");
  summary.value = data.data;
};

const loadTrend = async () => {
  const { data } = await api.get("/dashboard/trend?days=7");
  trend.value = data.data;
};

const loadAlarms = async () => {
  const { data } = await api.get("/alarms", { params: filters.value });
  alarms.value = data.data;
};

const refreshAll = async () => {
  loading.value = true;
  try {
    await Promise.all([loadSummary(), loadTrend(), loadAlarms()]);
  } finally {
    loading.value = false;
  }
};

const createManualAlarm = async () => {
  const parsed = manualSchema.parse(manualForm.value);
  await api.post("/alarms", parsed);
  ElMessage.success("报警提交成功");
  manualForm.value.content = "";
  await refreshAll();
};

const resolveAlarm = async (id) => {
  await api.patch(`/alarms/${id}/resolve`);
  ElMessage.success("报警已标记为已处理");
  await refreshAll();
};

const deleteAlarm = async (row) => {
  await ElMessageBox.confirm(
    `确认删除「${row.sourceName}」的报警记录吗？删除后不可恢复。`,
    "删除确认",
    {
      confirmButtonText: "确认删除",
      cancelButtonText: "取消",
      type: "warning"
    }
  );
  await api.delete(`/alarms/${row.id}`);
  ElMessage.success("删除成功");
  await refreshAll();
};

const uploadFile = async ({ file }) => {
  const form = new FormData();
  form.append("file", file);
  await api.post("/ingest/file", form, {
    headers: { "Content-Type": "multipart/form-data" }
  });
  ElMessage.success("文件导入完成");
  await refreshAll();
};

onMounted(refreshAll);
</script>

<template>
  <section class="dashboard-grid" v-loading="loading">
    <div class="panel stats">
      <div class="stat-card">
        <div class="label">总报警数</div>
        <div class="value">{{ summary.total }}</div>
      </div>
      <div class="stat-card">
        <div class="label">待处理</div>
        <div class="value">{{ summary.open }}</div>
      </div>
      <div class="stat-card">
        <div class="label">已处理</div>
        <div class="value">{{ summary.resolved }}</div>
      </div>
      <div class="stat-card">
        <div class="label">严重报警</div>
        <div class="value critical">{{ summary.critical }}</div>
      </div>
    </div>

    <div class="panel">
      <v-chart :option="chartOption" autoresize style="height: 280px" />
    </div>

    <div class="panel form-area">
      <el-form :model="manualForm" label-width="88px">
        <el-form-item label="来源类型">
          <el-select v-model="manualForm.sourceType">
            <el-option label="HTTP" value="HTTP" />
            <el-option label="MQTT" value="MQTT" />
            <el-option label="WebSocket" value="WEBSOCKET" />
            <el-option label="文件导入" value="FILE" />
          </el-select>
        </el-form-item>
        <el-form-item label="来源名称">
          <el-input v-model="manualForm.sourceName" placeholder="请输入来源名称" />
        </el-form-item>
        <el-form-item label="报警内容">
          <el-input
            v-model="manualForm.content"
            type="textarea"
            :rows="2"
            placeholder="请输入报警内容"
          />
        </el-form-item>
        <el-form-item label="严重等级">
          <el-select v-model="manualForm.severity">
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
            <el-option label="严重" value="CRITICAL" />
          </el-select>
        </el-form-item>
      </el-form>
      <div class="action-row">
        <el-button type="primary" @click="createManualAlarm">提交报警</el-button>
        <el-upload :http-request="uploadFile" :show-file-list="false" accept=".json,.csv">
          <el-button>导入 JSON/CSV</el-button>
        </el-upload>
      </div>
    </div>

    <div class="panel">
      <div class="filter-row">
        <el-input v-model="filters.keyword" placeholder="搜索来源或内容" clearable />
        <el-select v-model="filters.severity" placeholder="等级" clearable>
          <el-option label="低" value="LOW" />
          <el-option label="中" value="MEDIUM" />
          <el-option label="高" value="HIGH" />
          <el-option label="严重" value="CRITICAL" />
        </el-select>
        <el-select v-model="filters.status" placeholder="状态" clearable>
          <el-option label="待处理" value="OPEN" />
          <el-option label="已合并" value="MERGED" />
          <el-option label="已处理" value="RESOLVED" />
        </el-select>
        <el-select v-model="filters.sourceType" placeholder="来源类型" clearable>
          <el-option label="HTTP" value="HTTP" />
          <el-option label="MQTT" value="MQTT" />
          <el-option label="WebSocket" value="WEBSOCKET" />
          <el-option label="文件导入" value="FILE" />
        </el-select>
        <el-button type="primary" @click="loadAlarms">筛选</el-button>
      </div>

      <el-table :data="alarms" style="width: 100%">
        <el-table-column label="来源" prop="sourceName" min-width="160" />
        <el-table-column label="内容" prop="content" min-width="260" show-overflow-tooltip />
        <el-table-column label="等级" width="90">
          <template #default="{ row }">
            <el-tag :type="severityTag(row.severity)">{{ row.severity }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" prop="status" width="95" />
        <el-table-column label="次数" prop="occurrences" width="70" />
        <el-table-column label="最后出现" prop="lastSeenAt" min-width="150" />
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button
              type="success"
              link
              :disabled="row.status === 'RESOLVED'"
              @click="resolveAlarm(row.id)"
            >
              设为已处理
            </el-button>
            <el-button type="danger" link @click="deleteAlarm(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
  </section>
</template>

<style scoped>
.dashboard-grid {
  display: grid;
  gap: 14px;
}

.stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 10px;
}

.stat-card {
  background: #f4f9ff;
  border-radius: 12px;
  padding: 14px;
}

.label {
  font-size: 13px;
  color: #4f647e;
}

.value {
  margin-top: 8px;
  font-size: 24px;
  font-weight: 700;
}

.critical {
  color: #e74a3b;
}

.form-area {
  display: grid;
  gap: 8px;
}

.action-row {
  display: flex;
  gap: 10px;
}

.filter-row {
  display: grid;
  grid-template-columns: 1.5fr repeat(3, 1fr) auto;
  gap: 10px;
  margin-bottom: 10px;
}

@media (max-width: 900px) {
  .stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .filter-row {
    grid-template-columns: 1fr;
  }
}
</style>
