<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({ settings: { type: Object, required: true } })
const emit = defineEmits(['close', 'save'])
const form = reactive({ ...props.settings })
watch(() => props.settings, (v) => Object.assign(form, v), { deep: true })
</script>

<template>
  <div class="mask" @click.self="emit('close')">
    <div class="modal">
      <h3>AI 润色设置</h3>
      <p class="tip">支持 OpenAI 兼容的 Chat Completions 接口。密钥只保存在你的浏览器本地，不会上传到其他服务器。</p>
      <label>运行模式
        <select v-model="form.mode">
          <option value="local">本地演示模式（无需密钥）</option>
          <option value="api">调用在线 AI 接口</option>
        </select>
      </label>
      <template v-if="form.mode === 'api'">
        <label>接口地址<input v-model.trim="form.apiUrl" placeholder="https://api.openai.com/v1/chat/completions" /></label>
        <label>API Key<input v-model.trim="form.apiKey" type="password" placeholder="sk-..." /></label>
        <label>模型名称<input v-model.trim="form.model" placeholder="gpt-4o-mini" /></label>
      </template>
      <div class="actions">
        <button class="cancel" @click="emit('close')">取消</button>
        <button class="save" @click="emit('save', { ...form })">保存设置</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mask { position: fixed; inset: 0; background: rgba(20, 30, 55, .36); display: grid; place-items: center; z-index: 100; }
.modal { width: 440px; max-width: calc(100vw - 32px); background: #fff; border-radius: 14px; padding: 22px; box-shadow: 0 18px 60px rgba(20, 35, 70, .2); }
h3 { margin: 0 0 8px; font-size: 16px; color: #1f2937; }
.tip { font-size: 11px; color: #8a94a5; line-height: 1.6; margin: 0 0 16px; }
label { display: flex; flex-direction: column; gap: 5px; font-size: 12px; color: #64748b; margin-bottom: 12px; }
input, select { height: 34px; border: 1px solid #dfe5ee; border-radius: 7px; padding: 0 9px; font-size: 12px; color: #334155; background: #fff; outline: none; }
input:focus, select:focus { border-color: #4a7dff; box-shadow: 0 0 0 3px rgba(74, 125, 255, .12); }
.actions { display: flex; justify-content: flex-end; gap: 8px; margin-top: 18px; }
.actions button { height: 34px; padding: 0 16px; border-radius: 7px; cursor: pointer; font-size: 12px; }
.cancel { border: 1px solid #dfe5ee; background: #fff; color: #64748b; }
.save { border: 1px solid #4a7dff; background: #4a7dff; color: #fff; font-weight: 600; }
</style>
