<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { z } from "zod";
import api from "../services/api";

const loading = ref(false);
const sources = ref([]);
const dialogVisible = ref(false);
const form = ref({
  name: "",
  type: "HTTP",
  endpoint: "",
  description: "",
  enabled: true
});

const schema = z.object({
  name: z.string().min(1, "请输入数据源名称"),
  type: z.enum(["HTTP", "MQTT", "WEBSOCKET", "FILE"]),
  endpoint: z.string().optional(),
  description: z.string().optional(),
  enabled: z.boolean()
});

const loadSources = async () => {
  loading.value = true;
  try {
    const { data } = await api.get("/admin/sources");
    sources.value = data.data;
  } finally {
    loading.value = false;
  }
};

const createSource = async () => {
  const parsed = schema.parse(form.value);
  await api.post("/admin/sources", parsed);
  ElMessage.success("数据源创建成功");
  dialogVisible.value = false;
  form.value = {
    name: "",
    type: "HTTP",
    endpoint: "",
    description: "",
    enabled: true
  };
  await loadSources();
};

const toggleSource = async (row) => {
  await api.patch(`/admin/sources/${row.id}`, { enabled: !row.enabled });
  ElMessage.success("数据源状态已更新");
  await loadSources();
};

const removeSource = async (row) => {
  await ElMessageBox.confirm(`确认删除数据源「${row.name}」吗？`, "删除确认", {
    confirmButtonText: "确认删除",
    cancelButtonText: "取消",
    type: "warning"
  });
  await api.delete(`/admin/sources/${row.id}`);
  ElMessage.success("数据源已删除");
  await loadSources();
};

onMounted(loadSources);
</script>

<template>
  <section class="panel" v-loading="loading">
    <div class="header-row">
      <h3>数据源管理</h3>
      <el-button type="primary" @click="dialogVisible = true">新增数据源</el-button>
    </div>

    <el-table :data="sources">
      <el-table-column prop="name" label="数据源名称" min-width="180" />
      <el-table-column prop="type" label="类型" width="120" />
      <el-table-column prop="endpoint" label="接入地址" min-width="180" />
      <el-table-column prop="description" label="描述" min-width="180" />
      <el-table-column label="状态" width="120">
        <template #default="{ row }">
          <el-tag :type="row.enabled ? 'success' : 'info'">
            {{ row.enabled ? "启用" : "停用" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220">
        <template #default="{ row }">
          <el-button link type="primary" @click="toggleSource(row)">
            {{ row.enabled ? "停用" : "启用" }}
          </el-button>
          <el-button link type="danger" @click="removeSource(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="新增数据源" width="520px">
      <el-form :model="form" label-width="96px">
        <el-form-item label="数据源名称">
          <el-input v-model="form.name" />
        </el-form-item>
        <el-form-item label="接入类型">
          <el-select v-model="form.type">
            <el-option label="HTTP" value="HTTP" />
            <el-option label="MQTT" value="MQTT" />
            <el-option label="WebSocket" value="WEBSOCKET" />
            <el-option label="文件导入" value="FILE" />
          </el-select>
        </el-form-item>
        <el-form-item label="接入地址">
          <el-input v-model="form.endpoint" placeholder="例如 /api/ingest/http 或 alarm/events" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createSource">确认创建</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

h3 {
  margin: 0;
}
</style>
