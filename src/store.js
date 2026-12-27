// 本地持久化：自动保存当前简历及多份版本，刷新 / 关闭浏览器后可恢复
import { reactive, ref } from 'vue'
import { clone, emptyResume, SAMPLE_RESUME, uid } from './data.js'

const KEY = 'resume-builder:v1'

function readStorage() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch (e) {
    console.warn('读取本地数据失败：', e)
    return null
  }
}

function normalize(source) {
  const base = emptyResume()
  if (!source || typeof source !== 'object') return base
  const basic = { ...base.basic, ...(source.basic || {}) }
  const withIds = (list, factory) =>
    Array.isArray(list)
      ? list.map((item) => ({ ...factory(), ...item, id: item?.id || uid() }))
      : []
  return {
    basic,
    education: withIds(source.education, () => ({ id: uid(), school: '', major: '', degree: '', period: '', note: '' })),
    projects: withIds(source.projects, () => ({ id: uid(), name: '', role: '', period: '', stack: '', desc: '' })),
    honors: withIds(source.honors, () => ({ id: uid(), name: '', date: '', note: '' })),
    skills: Array.isArray(source.skills) ? source.skills.filter((s) => typeof s === 'string') : [],
    theme: { ...base.theme, ...(source.theme || {}) }
  }
}

const stored = readStorage()
const initialVersions =
  Array.isArray(stored?.versions) && stored.versions.length
    ? stored.versions
    : [{ id: 'default', name: '我的简历', savedAt: null, data: null }]

export const data = reactive(normalize(stored?.data || SAMPLE_RESUME))
export const versions = ref(initialVersions)
export const activeId = ref(stored?.activeId || initialVersions[0].id)
export const savedAt = ref(stored?.savedAt ? new Date(stored.savedAt) : null)
export const storageError = ref('')

let timer = null

export function persist() {
  const now = new Date()
  savedAt.value = now
  const stamp = now.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' })
  versions.value = versions.value.map((v) =>
    v.id === activeId.value ? { ...v, data: clone(data), savedAt: stamp } : v
  )
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ data: clone(data), versions: clone(versions.value), activeId: activeId.value, savedAt: now.toISOString() })
    )
    storageError.value = ''
  } catch (e) {
    storageError.value = '本地保存失败，请检查浏览器存储权限'
    console.warn('保存失败：', e)
  }
}

export function schedulePersist() {
  clearTimeout(timer)
  timer = setTimeout(persist, 350)
}

export function switchVersion(id) {
  const target = versions.value.find((v) => v.id === id)
  if (!target) return
  persist()
  activeId.value = id
  const next = normalize(target.data || emptyResume())
  Object.keys(next).forEach((key) => { data[key] = next[key] })
  savedAt.value = target.savedAt ? new Date() : null
  persist()
}

export function addVersion(name) {
  persist()
  const id = uid()
  versions.value.push({ id, name: name?.trim() || `简历 ${versions.value.length + 1}`, savedAt: null, data: null })
  activeId.value = id
  const next = normalize(emptyResume())
  Object.keys(next).forEach((key) => { data[key] = next[key] })
  persist()
  return id
}

export function deleteVersion(id) {
  if (versions.value.length <= 1) return false
  versions.value = versions.value.filter((v) => v.id !== id)
  if (activeId.value === id) {
    activeId.value = versions.value[0].id
    const next = normalize(versions.value[0].data || emptyResume())
    Object.keys(next).forEach((key) => { data[key] = next[key] })
  }
  persist()
  return true
}

export function renameVersion(name) {
  versions.value = versions.value.map((v) => (v.id === activeId.value ? { ...v, name: name || v.name } : v))
  persist()
}

export function clearAll() {
  const next = normalize(emptyResume())
  Object.keys(next).forEach((key) => { data[key] = next[key] })
  persist()
}
