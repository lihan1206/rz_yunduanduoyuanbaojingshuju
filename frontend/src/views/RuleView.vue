<script setup>
import { onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { z } from "zod";
import api from "../services/api";

const loading = ref(false);
const form = ref({
  dedupeWindowMinutes: 10,
  sustainedThreshold: 5,
  sustainedWindowMinute: 30
});

const ruleSchema = z.object({
  dedupeWindowMinutes: z.number().int().min(1, "去重窗口最小 1 分钟"),
  sustainedThreshold: z.number().int().min(2, "持续阈值至少 2 次"),
  sustainedWindowMinute: z.number().int().min(5, "持续窗口至少 5 分钟")
});

const loadRule = async () => {
  loading.value = true;
  try {
    const { data } = await api.get("/rules");
    if (data.data) {
      form.value = {
        dedupeWindowMinutes: data.data.dedupeWindowMinutes,
        sustainedThreshold: data.data.sustainedThreshold,
        sustainedWindowMinute: data.data.sustainedWindowMinute
      };
    }
  } finally {
    loading.value = false;
  }
};

const saveRule = async () => {
  const parsed = ruleSchema.parse(form.value);
  await api.put("/rules", parsed);
  ElMessage.success("规则更新成功");
};

onMounted(loadRule);
</script>

<template>
  <section class="panel" v-loading="loading">
    <h3>规则配置</h3>
    <p class="desc">
      当前引擎支持“10分钟内重复报警自动合并”与“持续报警标记”两类轻量规则。
    </p>
    <el-form label-width="180px" class="rule-form">
      <el-form-item label="去重窗口（分钟）">
        <el-input-number v-model="form.dedupeWindowMinutes" :min="1" :max="120" />
      </el-form-item>
      <el-form-item label="持续报警阈值（次数）">
        <el-input-number v-model="form.sustainedThreshold" :min="2" :max="50" />
      </el-form-item>
      <el-form-item label="持续窗口（分钟）">
        <el-input-number v-model="form.sustainedWindowMinute" :min="5" :max="240" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="saveRule">保存规则</el-button>
      </el-form-item>
    </el-form>
  </section>
</template>

<style scoped>
h3 {
  margin: 0 0 8px;
}

.desc {
  margin-top: 0;
  color: #58708e;
}

.rule-form {
  max-width: 680px;
}
</style>
