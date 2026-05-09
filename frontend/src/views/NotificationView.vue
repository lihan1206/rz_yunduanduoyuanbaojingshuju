<script setup>
import { onMounted, ref } from "vue";
import api from "../services/api";

const loading = ref(false);
const logs = ref([]);

const loadLogs = async () => {
  loading.value = true;
  try {
    const { data } = await api.get("/admin/notifications");
    logs.value = data.data;
  } finally {
    loading.value = false;
  }
};

onMounted(loadLogs);
</script>

<template>
  <section class="panel" v-loading="loading">
    <div class="header-row">
      <h3>通知日志</h3>
      <el-button @click="loadLogs">刷新</el-button>
    </div>

    <el-table :data="logs">
      <el-table-column prop="channel" label="通知渠道" width="120" />
      <el-table-column prop="target" label="接收目标" width="120" />
      <el-table-column prop="content" label="通知内容" min-width="280" />
      <el-table-column label="结果" width="100">
        <template #default="{ row }">
          <el-tag :type="row.success ? 'success' : 'danger'">
            {{ row.success ? "成功" : "失败" }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="createdAt" label="时间" min-width="180" />
    </el-table>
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
