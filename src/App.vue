<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import AISettingsModal from './components/AISettingsModal.vue'
import EditorPanel from './components/EditorPanel.vue'
import ResumePreview from './components/ResumePreview.vue'
import TopBar from './components/TopBar.vue'
import { data, savedAt, schedulePersist } from './store.js'
import { loadAISettings, polishText, saveAISettings } from './utils/ai.js'
import { exportPDF, exportPNG, waitForRender } from './utils/export.js'

const exporting = ref('')
const polishingKey = ref('')
const previewVisible = ref(window.innerWidth >= 1280)
const showAISettings = ref(false)
const aiSettings = ref(loadAISettings())
const toast = ref(null)
const zoomLevels = [0.75, 1, 1.25, 1.5]
const zoomIndex = ref(1)
const paperScale = computed(() => zoomLevels[zoomIndex.value])
const paperHeight = ref(1123)
let toastTimer = null

const savedText = computed(() =>
  savedAt.value
    ? `已自动保存 ${savedAt.value.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })}`
    : '自动保存已开启'
)

function parseRange(value) {
  const points = [...String(value || '').matchAll(/(\d{4})[.\-/年](\d{1,2})?/g)]
    .map((m) => Number(m[1]) * 12 + Number(m[2] || 1))
  return points.length >= 2 ? { start: points[0], end: points[1] } : null
}

const hints = computed(() => {
  const result = []
  if (!data.basic.phone?.trim()) result.push('缺少手机号，建议补充以便 HR 联系')
  if (!data.basic.email?.trim()) result.push('缺少邮箱地址')
  data.projects.forEach((p) => {
    if (p.desc?.trim() && !/\d/.test(p.desc)) result.push(`项目「${p.name || '未命名'}」的描述没有量化结果（数字 / 百分比）`)
  })
  let overlapAdded = false
  ;[['教育经历', data.education, 'period'], ['项目经历', data.projects, 'period']].forEach(([label, list, field]) => {
    const ranges = list.map((item) => parseRange(item[field])).filter(Boolean)
    for (let i = 0; i < ranges.length && !overlapAdded; i++) {
      for (let j = i + 1; j < ranges.length; j++) {
        if (ranges[i].start <= ranges[j].end && ranges[j].start <= ranges[i].end) {
          result.push(`${label}中存在时间区间重叠，请核对起止时间`)
          overlapAdded = true
          break
        }
      }
    }
  })
  return [...new Set(result)]
})

function showToast(text, type = 'success', undo = null) {
  clearTimeout(toastTimer)
  toast.value = { text, type, undo }
  toastTimer = setTimeout(() => { toast.value = null }, undo ? 7000 : 3200)
}
function doUndo() {
  const undo = toast.value?.undo
  if (undo) { undo(); showToast('已撤回润色'); }
}

function setByKey(key, value) {
  if (key === 'basic.summary') { data.basic.summary = value; return }
  const [section, id, field] = key.split('.')
  const item = (data[section] || []).find((i) => i.id === id)
  if (item) item[field] = value
}

async function runPolish(payload) {
  let target = payload
  if (!target) {
    if (data.basic.summary?.trim()) {
      target = { key: 'basic.summary', text: data.basic.summary, label: '个人简介' }
    } else {
      const project = data.projects.find((p) => p.desc?.trim())
      if (!project) { showToast('请先在左侧填写个人简介或项目描述', 'info'); return }
      target = { key: `projects.${project.id}.desc`, text: project.desc, label: '项目描述' }
    }
  }
  polishingKey.value = target.key
  try {
    const polished = await polishText(target.text, aiSettings.value)
    setByKey(target.key, polished)
    showToast(`${target.label}润色完成`, 'success', () => setByKey(target.key, target.text))
  } catch (e) {
    showToast(`润色失败：${e.message || '未知错误'}`, 'error')
  } finally {
    polishingKey.value = ''
  }
}

async function doExport(kind) {
  if (exporting.value) return
  exporting.value = kind
  const missingPhone = !data.basic.phone?.trim()
  try {
    await nextTick()
    const element = document.getElementById('export-paper')
    const name = (data.basic.name?.trim() || '我的简历').replace(/[\\/:*?"<>|]/g, '_')
    if (kind === 'pdf') {
      await exportPDF(element, `${name}_简历.pdf`)
      showToast(missingPhone ? 'A4 PDF 已导出（提醒：尚未填写手机号）' : 'A4 PDF 已导出', missingPhone ? 'warn' : 'success')
    } else {
      await exportPNG(element, `${name}_简历.png`)
      const text = missingPhone
        ? '高清 PNG 已导出（提醒：尚未填写手机号）'
        : '高清 PNG 已导出（2 倍设备像素比）'
      showToast(text, missingPhone ? 'warn' : 'success')
    }
  } catch (e) {
    showToast(`导出失败：${e.message || '请稍后重试'}`, 'error')
  } finally {
    exporting.value = ''
  }
}

function changeTheme(key, value) { data.theme[key] = value }
function doPrint() { window.print() }

function saveAISettingsFromModal(settings) {
  aiSettings.value = settings
  saveAISettings(settings)
  showAISettings.value = false
  showToast('AI 设置已保存')
}

function updatePaperHeight() {
  const element = document.getElementById('preview-paper')
  if (element) paperHeight.value = element.offsetHeight
}

function zoomOut() {
  zoomIndex.value = Math.max(0, zoomIndex.value - 1)
}

function zoomIn() {
  zoomIndex.value = Math.min(zoomLevels.length - 1, zoomIndex.value + 1)
}

watch(data, () => { schedulePersist(); nextTick(updatePaperHeight) }, { deep: true })
watch(previewVisible, async () => {
  await nextTick()
  updatePaperHeight()
})

onMounted(async () => {
  await waitForRender()
  updatePaperHeight()
})
onBeforeUnmount(() => {
  clearTimeout(toastTimer)
})
</script>

<template>
  <div class="app">
    <TopBar
      :theme="data.theme"
      :polishing="!!polishingKey"
      :exporting="exporting"
      :saved-text="savedText"
      :preview-visible="previewVisible"
      @change-theme="changeTheme"
      @polish="runPolish()"
      @ai-settings="showAISettings = true"
      @export-image="doExport('image')"
      @export-pdf="doExport('pdf')"
      @print-pdf="doPrint"
      @toggle-preview="previewVisible = !previewVisible"
    />

    <main class="workspace">
      <EditorPanel
        :hints="hints"
        :saved-text="savedText"
        :polishing-key="polishingKey"
        @polish-field="runPolish"
        @clear="showToast('已清空当前简历数据')"
      />

      <section v-if="previewVisible" class="preview-area">
        <div class="preview-caption">
          <span>预览区 · A4 210 × 297 mm · 输入即刷新</span>
          <span class="zoom-control">
            <button type="button" title="缩小预览" :disabled="zoomIndex === 0" @click="zoomOut">−</button>
            <b>{{ Math.round(paperScale * 100) }}%</b>
            <button type="button" title="放大预览" :disabled="zoomIndex === zoomLevels.length - 1" @click="zoomIn">＋</button>
          </span>
        </div>
        <div class="preview-shell">
          <div class="paper-scaler" :style="{ width: 794 * paperScale + 'px', height: paperHeight * paperScale + 'px' }">
            <div class="paper-inner" :style="{ transform: `scale(${paperScale})` }">
              <ResumePreview id="preview-paper" :data="data" :theme="data.theme" />
            </div>
          </div>
        </div>
      </section>
      <section v-else class="preview-collapsed">
        <div class="collapsed-card">
          <div class="collapsed-icon">📄</div>
          <strong>预览区已收起</strong>
          <p>点击顶部右侧的展开按钮，实时查看 A4 简历效果</p>
        </div>
      </section>
    </main>

    <!-- 导出 / 打印使用同一份未缩放的 A4 节点 -->
    <div id="export-root" class="export-root">
      <ResumePreview id="export-paper" :data="data" :theme="data.theme" />
    </div>

    <AISettingsModal
      v-if="showAISettings"
      :settings="aiSettings"
      @close="showAISettings = false"
      @save="saveAISettingsFromModal"
    />

    <transition name="toast">
      <div v-if="toast" class="toast" :class="toast.type">
        <span>{{ toast.text }}</span>
        <button v-if="toast.undo" @click="doUndo">撤回</button>
      </div>
    </transition>
  </div>
</template>
