<script setup>
import { ref } from "vue";
import { useRouter } from "vue-router";
import { ElMessage } from "element-plus";
import { z } from "zod";
import { setCurrentUser } from "../composables/auth";
import api from "../services/api";

const router = useRouter();
const loading = ref(false);
const form = ref({
  username: "admin",
  password: "123456"
});

const loginSchema = z.object({
  username: z.string().min(1, "请输入用户名"),
  password: z.string().min(1, "请输入密码")
});

const submit = async () => {
  const parsed = loginSchema.parse(form.value);
  loading.value = true;
  try {
    const { data } = await api.post("/auth/login", parsed);
    setCurrentUser(data.data);
    ElMessage.success("登录成功");
    router.push("/dashboard");
  } finally {
    loading.value = false;
  }
};
</script>

<template>
  <section class="full-page-center">
    <div class="panel login-card">
      <h2>登录报警管理后台</h2>
      <p class="desc">请输入账号和密码进入系统</p>
      <el-form :model="form" label-width="72px">
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input
            v-model="form.password"
            placeholder="请输入密码"
            show-password
            type="password"
            @keyup.enter="submit"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="loading" @click="submit">登录</el-button>
        </el-form-item>
      </el-form>
      <div class="hint">默认账号：admin / 123456</div>
    </div>
  </section>
</template>

<style scoped>
.login-card {
  width: min(460px, 92vw);
}

h2 {
  margin: 0 0 10px;
}

.desc {
  margin: 0 0 16px;
  color: #5f7592;
}

.hint {
  color: #607d9c;
  font-size: 12px;
}
</style>
