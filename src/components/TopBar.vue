<script setup>
import { COLORS, FONTS, TEMPLATES } from '../data.js'

defineProps({
  theme: { type: Object, required: true },
  polishing: { type: Boolean, default: false },
  exporting: { type: String, default: '' },
  savedText: { type: String, default: '' },
  previewVisible: { type: Boolean, default: true }
})

defineEmits(['change-theme', 'polish', 'ai-settings', 'export-image', 'export-pdf', 'print-pdf', 'toggle-preview'])
</script>

<template>
  <header class="topbar">
    <div class="brand">
      <div class="brand-logo">历</div>
      <strong>简历生成助手</strong>
      <span class="brand-sub">Web 框架技术 · 期末大作业</span>
    </div>

    <div class="top-tools">
      <div class="tool-group">
        <span class="tool-label">模板</span>
        <div class="segmented">
          <button
            v-for="t in TEMPLATES"
            :key="t.id"
            :class="{ active: theme.template === t.id }"
            :title="t.desc"
            @click="$emit('change-theme', 'template', t.id)"
          >{{ t.name }}</button>
        </div>
      </div>

      <div class="tool-group">
        <span class="tool-label">主题色</span>
        <div class="color-dots">
          <button
            v-for="c in COLORS"
            :key="c.id"
            class="color-dot"
            :class="{ active: theme.color === c.id }"
            :style="{ '--dot': c.value }"
            :title="c.name"
            :aria-label="c.name"
            @click="$emit('change-theme', 'color', c.id)"
          />
        </div>
      </div>

      <div class="tool-group">
        <span class="tool-label">字体</span>
        <select class="font-select" :value="theme.font" @change="$emit('change-theme', 'font', $event.target.value)">
          <option v-for="f in FONTS" :key="f.id" :value="f.id">{{ f.name }}</option>
        </select>
      </div>
    </div>

    <div class="top-actions">
      <button class="icon-btn" title="浏览器打印（可选：文字可复制）" @click="$emit('print-pdf')">🖨</button>
      <button class="icon-btn" title="AI 接口设置" @click="$emit('ai-settings')">⚙</button>
      <button class="btn btn-outline" :disabled="polishing" @click="$emit('polish')">
        <span class="spark">✦</span>{{ polishing ? '润色中…' : 'AI 润色' }}
      </button>
      <button class="btn btn-outline" :disabled="!!exporting" @click="$emit('export-image')">
        {{ exporting === 'image' ? '导出中…' : '导出图片' }}
      </button>
      <button class="btn btn-primary" :disabled="!!exporting" @click="$emit('export-pdf')">
        {{ exporting === 'pdf' ? '导出中…' : '导出 PDF' }}
      </button>
      <button class="icon-btn preview-toggle" :title="previewVisible ? '收起预览' : '展开预览'" @click="$emit('toggle-preview')">
        {{ previewVisible ? '◧' : '◨' }}
      </button>
    </div>
  </header>
</template>

<style scoped>
.topbar {
  height: 62px;
  flex: 0 0 62px;
  background: #fff;
  border-bottom: 1px solid #e8edf5;
  display: flex;
  align-items: center;
  gap: 18px;
  padding: 0 20px;
  box-shadow: 0 1px 3px rgba(24, 45, 87, .04);
  z-index: 10;
}
.brand { display: flex; align-items: center; gap: 9px; white-space: nowrap; }
.brand-logo {
  width: 30px; height: 30px; border-radius: 9px;
  background: linear-gradient(135deg, #5a8bff, #4069ee);
  color: #fff; font-weight: 700; font-size: 16px;
  display: grid; place-items: center;
}
.brand strong { font-size: 16px; color: #1f2937; }
.brand-sub { font-size: 11px; color: #9aa5b5; border-left: 1px solid #e3e8f0; padding-left: 9px; }
.top-tools { display: flex; align-items: center; gap: 20px; margin: 0 auto; flex-wrap: nowrap; }
.tool-group { display: flex; align-items: center; gap: 8px; }
.tool-label { font-size: 12px; color: #7a8598; white-space: nowrap; }
.segmented { display: flex; background: #f2f5fa; border-radius: 8px; padding: 3px; }
.segmented button {
  border: 0; background: transparent; color: #64748b; font-size: 12px;
  padding: 5px 11px; border-radius: 6px; cursor: pointer; white-space: nowrap;
}
.segmented button.active { background: #fff; color: #4069ee; font-weight: 600; box-shadow: 0 1px 4px rgba(40, 70, 130, .12); }
.color-dots { display: flex; gap: 9px; align-items: center; }
.color-dot {
  width: 19px; height: 19px; border-radius: 50%; border: 2px solid #fff;
  background: var(--dot); cursor: pointer; padding: 0;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, .06);
}
.color-dot.active { box-shadow: 0 0 0 2px var(--dot), 0 0 0 4px #fff; }
.font-select {
  height: 30px; border: 1px solid #dbe2ec; border-radius: 7px; background: #fff;
  color: #334155; padding: 0 8px; font-size: 12px; cursor: pointer; min-width: 96px;
}
.top-actions { display: flex; align-items: center; gap: 8px; }
.btn {
  height: 32px; padding: 0 13px; border-radius: 7px; font-size: 12px;
  cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: 4px;
}
.btn:disabled { opacity: .6; cursor: not-allowed; }
.btn-outline { border: 1px solid #d9e1ee; background: #fff; color: #475569; }
.btn-outline:hover:not(:disabled) { border-color: #4a7dff; color: #4a7dff; }
.btn-primary { border: 1px solid #4a7dff; background: #4a7dff; color: #fff; font-weight: 600; box-shadow: 0 2px 6px rgba(74, 125, 255, .25); }
.btn-primary:hover:not(:disabled) { background: #3b6cf0; }
.spark { color: #8b61ff; font-size: 14px; }
.icon-btn {
  width: 30px; height: 30px; border: 1px solid #e2e8f2; background: #fff;
  border-radius: 7px; color: #64748b; cursor: pointer; font-size: 15px;
}
.icon-btn:hover { color: #4a7dff; border-color: #4a7dff; }
.preview-toggle { display: none; }
@media (max-width: 1360px) {
  .brand-sub { display: none; }
  .top-tools { gap: 12px; }
}
@media (max-width: 1280px) {
  .preview-toggle { display: inline-flex; align-items: center; justify-content: center; }
}
@media (max-width: 1180px) {
  .topbar { gap: 8px; padding: 0 12px; }
  .tool-label { display: none; }
  .brand strong { font-size: 14px; }
  .btn { padding: 0 9px; }
}
</style>
