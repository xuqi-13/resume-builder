<script setup>
import { computed, ref } from 'vue'
import { jobMatch, newEducation, newHonor, newProject } from '../data.js'
import {
  activeId, addVersion, clearAll, data, deleteVersion,
  renameVersion, storageError, switchVersion, versions
} from '../store.js'

defineProps({
  hints: { type: Array, default: () => [] },
  savedText: { type: String, default: '' },
  polishingKey: { type: String, default: '' }
})
const emit = defineEmits(['polish-field', 'clear'])

const skillInput = ref('')
const role = ref('前端')
const match = computed(() => jobMatch(data, role.value))
const currentVersion = computed(() => versions.value.find((v) => v.id === activeId.value))

function addSkill() {
  const value = skillInput.value.trim()
  if (value && !data.skills.includes(value)) data.skills.push(value)
  skillInput.value = ''
}
function removeSkill(index) { data.skills.splice(index, 1) }

function createVersion() {
  const name = window.prompt('请输入新简历的名称', `简历 ${versions.value.length + 1}`)
  if (name !== null) addVersion(name)
}
function rename() {
  const name = window.prompt('重命名当前简历', currentVersion.value?.name || '')
  if (name !== null && name.trim()) renameVersion(name.trim())
}
function removeVersion() {
  if (versions.value.length <= 1) { window.alert('至少需要保留一份简历'); return }
  if (window.confirm(`确定删除「${currentVersion.value?.name}」吗？`)) deleteVersion(activeId.value)
}
function doClear() {
  if (window.confirm('确定清空当前简历的全部内容吗？此操作不可撤销。')) {
    clearAll()
    emit('clear')
  }
}
function polishField(key, text, label) {
  emit('polish-field', { key, text, label })
}
</script>

<template>
  <aside class="editor">
    <div class="editor-head">
      <div class="editor-title">
        <strong>编辑区</strong>
        <span class="save-status" :class="{ error: storageError }">{{ storageError || savedText }}</span>
      </div>
      <div class="version-bar">
        <select :value="activeId" title="切换简历版本" @change="switchVersion($event.target.value)">
          <option v-for="v in versions" :key="v.id" :value="v.id">{{ v.name }}</option>
        </select>
        <button title="新建简历" @click="createVersion">＋</button>
        <button title="重命名当前简历" @click="rename">✎</button>
        <button title="删除当前简历" @click="removeVersion">✕</button>
      </div>
    </div>

    <div class="editor-body">
      <!-- 基本信息 -->
      <section class="form-section">
        <h3>基本信息</h3>
        <div class="grid">
          <label>姓名<input v-model="data.basic.name" placeholder="请输入姓名" /></label>
          <label>性别<input v-model="data.basic.gender" placeholder="男 / 女" /></label>
          <label>
            手机
            <input
              v-model="data.basic.phone"
              :class="{ 'is-invalid': !data.basic.phone?.trim() }"
              placeholder="138-0000-0000"
            />
            <small v-if="!data.basic.phone?.trim()" class="field-error">⚠ 缺少手机号，请补充以便 HR 联系</small>
          </label>
          <label>邮箱<input v-model="data.basic.email" placeholder="name@example.com" /></label>
          <label>所在城市<input v-model="data.basic.city" placeholder="如：广东 佛山" /></label>
          <label>求职意向<input v-model="data.basic.intention" placeholder="如：前端开发工程师" /></label>
        </div>
        <label class="full-label">
          <span class="label-row">个人简介
            <button class="mini-ai" :disabled="polishingKey === 'basic.summary'" @click="polishField('basic.summary', data.basic.summary, '个人简介')">
              {{ polishingKey === 'basic.summary' ? '润色中…' : '✦ AI 润色' }}
            </button>
          </span>
          <textarea v-model="data.basic.summary" rows="3" placeholder="简述你的专业背景、优势与求职方向"></textarea>
        </label>
      </section>

      <!-- 教育经历 -->
      <section class="form-section">
        <h3>教育经历<button class="add-btn" @click="data.education.push(newEducation())">＋ 添加</button></h3>
        <div v-for="(item, i) in data.education" :key="item.id" class="entry">
          <div class="entry-head"><span>第 {{ i + 1 }} 段</span><button class="del-btn" @click="data.education.splice(i, 1)">删除</button></div>
          <div class="grid">
            <label>学校<input v-model="item.school" placeholder="学校名称" /></label>
            <label>专业<input v-model="item.major" placeholder="所学专业" /></label>
            <label>学历<input v-model="item.degree" placeholder="本科 / 硕士" /></label>
            <label>起止时间<input v-model="item.period" placeholder="2023.09 - 2027.06" /></label>
          </div>
          <label class="full-label">补充说明<textarea v-model="item.note" rows="2" placeholder="主修课程、成绩或在校经历"></textarea></label>
        </div>
        <p v-if="!data.education.length" class="empty-tip">暂无教育经历，点击右上角添加</p>
      </section>

      <!-- 项目经历 -->
      <section class="form-section">
        <h3>项目经历<button class="add-btn" @click="data.projects.push(newProject())">＋ 添加</button></h3>
        <div v-for="(item, i) in data.projects" :key="item.id" class="entry">
          <div class="entry-head"><span>第 {{ i + 1 }} 段</span><button class="del-btn" @click="data.projects.splice(i, 1)">删除</button></div>
          <div class="grid">
            <label>项目名称<input v-model="item.name" placeholder="项目名称" /></label>
            <label>担任角色<input v-model="item.role" placeholder="如：前端负责人" /></label>
            <label>起止时间<input v-model="item.period" placeholder="如：2026.11" /></label>
            <label>技术栈<input v-model="item.stack" placeholder="Vue 3 · TypeScript" /></label>
          </div>
          <label class="full-label">
            <span class="label-row">项目描述
              <button class="mini-ai" :disabled="polishingKey === `projects.${item.id}.desc`" @click="polishField(`projects.${item.id}.desc`, item.desc, `项目 ${i + 1} 描述`)">
                {{ polishingKey === `projects.${item.id}.desc` ? '润色中…' : '✦ AI 润色' }}
              </button>
            </span>
            <textarea v-model="item.desc" rows="3" placeholder="做了什么、用了什么技术、取得了什么结果（尽量量化）"></textarea>
          </label>
        </div>
        <p v-if="!data.projects.length" class="empty-tip">暂无项目经历，点击右上角添加</p>
      </section>

      <!-- 个人荣誉 -->
      <section class="form-section">
        <h3>个人荣誉<button class="add-btn" @click="data.honors.push(newHonor())">＋ 添加</button></h3>
        <div v-for="(item, i) in data.honors" :key="item.id" class="entry">
          <div class="entry-head"><span>第 {{ i + 1 }} 段</span><button class="del-btn" @click="data.honors.splice(i, 1)">删除</button></div>
          <div class="grid">
            <label>荣誉名称<input v-model="item.name" placeholder="奖项或荣誉称号" /></label>
            <label>获得时间<input v-model="item.date" placeholder="如：2026.05" /></label>
          </div>
          <label class="full-label">说明<input v-model="item.note" placeholder="补充说明（选填）" /></label>
        </div>
        <p v-if="!data.honors.length" class="empty-tip">暂无个人荣誉，点击右上角添加</p>
      </section>

      <!-- 专业技能 -->
      <section class="form-section">
        <h3>专业技能</h3>
        <div class="skill-input-row">
          <input v-model="skillInput" placeholder="输入技能后回车，如 Vue 3" @keyup.enter="addSkill" />
          <button class="add-btn" @click="addSkill">添加</button>
        </div>
        <div class="skill-tags">
          <span v-for="(s, i) in data.skills" :key="i" class="skill-chip">{{ s }}<button title="移除" @click="removeSkill(i)">×</button></span>
          <span v-if="!data.skills.length" class="empty-tip">暂无技能标签</span>
        </div>
      </section>

      <!-- 选做：完整性提醒 + 岗位匹配 -->
      <section v-if="hints.length" class="hint-box">
        <strong>⚠ 完整性提醒</strong>
        <p v-for="(h, i) in hints" :key="i">{{ h }}</p>
      </section>
      <section class="match-box">
        <div class="match-head">
          <strong>岗位匹配</strong>
          <select v-model="role"><option>前端</option><option>后端</option><option>测试</option></select>
        </div>
        <template v-if="match">
          <div class="match-bar"><i :style="{ width: match.rate + '%' }" /></div>
          <p>技能关键词命中率 <b>{{ match.rate }}%</b>（{{ match.hits.length }}/{{ match.total }}）</p>
          <p v-if="match.missing.length" class="missing">缺失项：{{ match.missing.join('、') }}</p>
          <p v-else class="good">已覆盖全部关键词</p>
        </template>
      </section>

      <button class="clear-btn" @click="doClear">清空数据</button>
    </div>
  </aside>
</template>

<style scoped>
.editor {
  width: 340px; flex: 0 0 340px; background: #fff; border: 1px solid #e6ebf3;
  border-radius: 12px; margin: 14px 0 14px 14px; display: flex; flex-direction: column;
  overflow: hidden; box-shadow: 0 2px 10px rgba(30, 50, 90, .04);
}
.editor-head { padding: 14px 16px 10px; border-bottom: 1px solid #eef1f6; }
.editor-title { display: flex; justify-content: space-between; align-items: center; }
.editor-title strong { font-size: 14px; color: #1f2937; }
.save-status { font-size: 11px; color: #94a3b8; }
.save-status.error { color: #ef4444; }
.version-bar { display: flex; gap: 5px; margin-top: 10px; }
.version-bar select { flex: 1; min-width: 0; height: 27px; border: 1px solid #dfe5ee; border-radius: 6px; font-size: 12px; color: #334155; padding: 0 5px; background: #fff; }
.version-bar button { width: 27px; height: 27px; border: 1px solid #dfe5ee; background: #fff; border-radius: 6px; cursor: pointer; color: #64748b; font-size: 12px; }
.version-bar button:hover { color: #4a7dff; border-color: #4a7dff; }
.editor-body { overflow-y: auto; padding: 4px 16px 20px; flex: 1; }
.form-section { padding: 12px 0 14px; border-bottom: 1px dashed #e6ebf3; }
.form-section h3 {
  display: flex; align-items: center; justify-content: space-between;
  font-size: 13px; color: #1f2937; margin: 0 0 10px; padding-left: 8px;
  border-left: 3px solid #4a7dff; line-height: 15px;
}
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
label { display: flex; flex-direction: column; gap: 4px; font-size: 11px; color: #7a8598; }
label.full-label { margin-top: 8px; }
input, textarea {
  width: 100%; box-sizing: border-box; border: 1px solid #dfe5ee; border-radius: 6px;
  background: #fff; color: #334155; font-size: 12px; padding: 6px 8px; font-family: inherit;
  outline: none; transition: border-color .15s, box-shadow .15s;
}
input { height: 29px; }
textarea { resize: vertical; line-height: 1.5; }
input::placeholder, textarea::placeholder { color: #b9c2d0; }
input:focus, textarea:focus { border-color: #4a7dff; box-shadow: 0 0 0 3px rgba(74, 125, 255, .12); }
input.is-invalid { border-color: #e05252; background: #fffafa; }
.field-error { color: #d94b4b; font-size: 10px; line-height: 1.35; }
.label-row { display: flex; justify-content: space-between; align-items: center; }
.mini-ai { border: 0; background: #f2eeff; color: #7b61ff; border-radius: 4px; font-size: 10px; padding: 2px 6px; cursor: pointer; }
.mini-ai:disabled { opacity: .5; }
.add-btn { border: 0; background: transparent; color: #4a7dff; font-size: 11px; cursor: pointer; padding: 2px 4px; }
.del-btn { border: 0; background: transparent; color: #f07373; font-size: 11px; cursor: pointer; }
.entry { background: #f8fafc; border: 1px solid #edf1f7; border-radius: 8px; padding: 9px; margin-bottom: 8px; }
.entry-head { display: flex; justify-content: space-between; font-size: 11px; color: #64748b; margin-bottom: 7px; }
.empty-tip { font-size: 11px; color: #a8b1bf; margin: 6px 0 0; }
.skill-input-row { display: flex; gap: 6px; }
.skill-input-row input { flex: 1; }
.skill-input-row .add-btn { border: 1px solid #dbe3ef; border-radius: 6px; padding: 0 10px; }
.skill-tags { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
.skill-chip { background: #eef3ff; color: #4069ee; border-radius: 5px; font-size: 11px; padding: 3px 6px; }
.skill-chip button { border: 0; background: transparent; color: #7d92c9; cursor: pointer; margin-left: 3px; }
.hint-box { margin-top: 12px; background: #fff9ea; border: 1px solid #ffe4a3; border-radius: 8px; padding: 10px; font-size: 11px; color: #92610b; }
.hint-box strong, .hint-box p { margin: 0 0 4px; }
.hint-box p:last-child { margin-bottom: 0; }
.match-box { margin-top: 12px; background: #f7f9fd; border: 1px solid #e7ecf5; border-radius: 8px; padding: 10px; font-size: 11px; color: #64748b; }
.match-head { display: flex; justify-content: space-between; align-items: center; color: #334155; margin-bottom: 8px; }
.match-head select { height: 24px; border: 1px solid #dfe5ee; border-radius: 5px; font-size: 11px; }
.match-bar { height: 5px; background: #e6ebf3; border-radius: 4px; overflow: hidden; }
.match-bar i { display: block; height: 100%; background: #4a7dff; }
.match-box p { margin: 7px 0 0; }
.match-box b { color: #4a7dff; }
.match-box .missing { color: #d97706; }
.match-box .good { color: #16a34a; }
.clear-btn {
  width: 100%; margin-top: 14px; height: 31px; border: 1px solid #f5d5d5; background: #fff;
  color: #e05252; border-radius: 7px; cursor: pointer; font-size: 12px;
}
.clear-btn:hover { background: #fff5f5; }
@media (max-width: 900px) { .editor { width: 300px; flex-basis: 300px; margin-left: 8px; } }
</style>
