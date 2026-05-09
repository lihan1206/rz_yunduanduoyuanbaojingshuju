<script setup>
import { ref, onErrorCaptured } from "vue";

const hasError = ref(false);
const errorMessage = ref("");

onErrorCaptured((error) => {
  hasError.value = true;
  errorMessage.value = error?.message || "页面发生未知错误";
  return false;
});

const retry = () => {
  hasError.value = false;
  errorMessage.value = "";
};
</script>

<template>
  <div v-if="hasError" class="error-boundary">
    <h2>页面加载失败</h2>
    <p>{{ errorMessage }}</p>
    <el-button type="primary" @click="retry">重试</el-button>
  </div>
  <slot v-else />
</template>

<style scoped>
.error-boundary {
  max-width: 480px;
  margin: 56px auto;
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.95);
  padding: 24px;
  box-shadow: 0 10px 25px rgba(38, 63, 109, 0.18);
  text-align: center;
}
</style>
