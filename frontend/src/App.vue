<script setup>
import { computed } from "vue";
import { useRoute, useRouter } from "vue-router";
import AppErrorBoundary from "./components/AppErrorBoundary.vue";
import { clearCurrentUser, getCurrentUser } from "./composables/auth";

const route = useRoute();
const router = useRouter();

const isLoginPage = computed(() => route.path === "/login");
const user = computed(() => getCurrentUser());

const menuItems = [
  { path: "/dashboard", label: "报警看板" },
  { path: "/sources", label: "数据源管理" },
  { path: "/users", label: "用户管理" },
  { path: "/notifications", label: "通知日志" },
  { path: "/rules", label: "规则配置" }
];

const logout = () => {
  clearCurrentUser();
  router.push("/login");
};
</script>

<template>
  <router-view v-if="isLoginPage" />

  <div v-else class="app-shell">
    <aside class="sidebar">
      <div class="brand">云端多源报警管理后台</div>
      <div class="menu-list">
        <el-button
          v-for="item in menuItems"
          :key="item.path"
          class="menu-item"
          :type="route.path === item.path ? 'primary' : 'default'"
          @click="router.push(item.path)"
        >
          {{ item.label }}
        </el-button>
      </div>
    </aside>

    <section class="content-area">
      <header class="topbar panel">
        <div>
          <div class="title">{{ menuItems.find((item) => item.path === route.path)?.label || "管理后台" }}</div>
          <div class="subtitle">欢迎，{{ user?.username || "管理员" }}</div>
        </div>
        <el-button type="danger" plain @click="logout">退出登录</el-button>
      </header>

      <main>
        <AppErrorBoundary>
          <router-view />
        </AppErrorBoundary>
      </main>
    </section>
  </div>
</template>
