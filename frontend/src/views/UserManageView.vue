<script setup>
import { onMounted, ref } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import { z } from "zod";
import api from "../services/api";

const loading = ref(false);
const users = ref([]);
const dialogVisible = ref(false);
const form = ref({
  username: "",
  password: "",
  role: "OPERATOR"
});

const schema = z.object({
  username: z.string().min(3, "用户名至少 3 位"),
  password: z.string().min(6, "密码至少 6 位"),
  role: z.enum(["ADMIN", "OPERATOR"])
});

const loadUsers = async () => {
  loading.value = true;
  try {
    const { data } = await api.get("/admin/users");
    users.value = data.data;
  } finally {
    loading.value = false;
  }
};

const createUser = async () => {
  const parsed = schema.parse(form.value);
  await api.post("/admin/users", parsed);
  ElMessage.success("用户创建成功");
  dialogVisible.value = false;
  form.value = { username: "", password: "", role: "OPERATOR" };
  await loadUsers();
};

const removeUser = async (row) => {
  await ElMessageBox.confirm(`确认删除用户「${row.username}」吗？`, "删除确认", {
    confirmButtonText: "确认删除",
    cancelButtonText: "取消",
    type: "warning"
  });
  await api.delete(`/admin/users/${row.id}`);
  ElMessage.success("用户已删除");
  await loadUsers();
};

onMounted(loadUsers);
</script>

<template>
  <section class="panel" v-loading="loading">
    <div class="header-row">
      <h3>用户管理</h3>
      <el-button type="primary" @click="dialogVisible = true">新建用户</el-button>
    </div>

    <el-table :data="users">
      <el-table-column prop="username" label="用户名" min-width="180" />
      <el-table-column prop="role" label="角色" width="130" />
      <el-table-column prop="createdAt" label="创建时间" min-width="200" />
      <el-table-column label="操作" width="120">
        <template #default="{ row }">
          <el-button type="danger" link @click="removeUser(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog v-model="dialogVisible" title="新建用户" width="460px">
      <el-form :model="form" label-width="86px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" show-password type="password" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="form.role">
            <el-option label="管理员" value="ADMIN" />
            <el-option label="操作员" value="OPERATOR" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createUser">确认创建</el-button>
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
