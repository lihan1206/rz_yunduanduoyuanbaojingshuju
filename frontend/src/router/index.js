import { createRouter, createWebHistory } from "vue-router";
import DashboardView from "../views/DashboardView.vue";
import LoginView from "../views/LoginView.vue";
import NotificationView from "../views/NotificationView.vue";
import RuleView from "../views/RuleView.vue";
import SourceManageView from "../views/SourceManageView.vue";
import UserManageView from "../views/UserManageView.vue";
import { isAuthenticated } from "../composables/auth";

const routes = [
  { path: "/", redirect: "/dashboard" },
  { path: "/login", component: LoginView },
  { path: "/dashboard", component: DashboardView, meta: { requiresAuth: true } },
  { path: "/rules", component: RuleView, meta: { requiresAuth: true } },
  { path: "/sources", component: SourceManageView, meta: { requiresAuth: true } },
  { path: "/users", component: UserManageView, meta: { requiresAuth: true } },
  { path: "/notifications", component: NotificationView, meta: { requiresAuth: true } }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to) => {
  if (to.path === "/login" && isAuthenticated()) {
    return "/dashboard";
  }
  if (to.meta.requiresAuth && !isAuthenticated()) {
    return "/login";
  }
  return true;
});

export default router;
