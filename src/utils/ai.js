// AI 润色：可调用 OpenAI 兼容接口；未配置密钥时可用本地演示模式
const KEY = 'resume-builder:ai:v1'

export const defaultAISettings = {
  mode: 'local', // local | api
  apiUrl: 'https://api.openai.com/v1/chat/completions',
  apiKey: '',
  model: 'gpt-4o-mini'
}

export function loadAISettings() {
  try {
    return { ...defaultAISettings, ...(JSON.parse(localStorage.getItem(KEY) || '{}')) }
  } catch {
    return { ...defaultAISettings }
  }
}

export function saveAISettings(settings) {
  localStorage.setItem(KEY, JSON.stringify(settings))
}

function localPolish(text) {
  let result = String(text || '').replace(/\s+/g, ' ').trim()
  const rules = [
    [/熟悉([^，。；]{1,16})与([^，。；]{1,16})实践/g, '具备扎实的$1与$2实践经验'],
    [/做过([^，。；]{1,12})项目/g, '主导$1项目落地'],
    [/习惯先写清楚需求再写代码/g, '习惯先明确需求再编写代码，注重交付质量'],
    [/负责了/g, '主导'],
    [/参与了/g, '参与'],
    [/做了/g, '完成'],
    [/使用(.{1,12})搭建/g, '基于$1搭建'],
    [/封装 axios/g, '独立封装 axios'],
    [/联调接口/g, '完成接口联调'],
    [/很多/g, '大量'],
    [/一些/g, '多项'],
    [/挺好的/g, '良好的'],
    [/提高了/g, '提升了'],
    [/减少了/g, '降低了']
  ]
  rules.forEach(([pattern, replacement]) => { result = result.replace(pattern, replacement) })
  if (!/[。！!]$/.test(result)) result += '。'
  return result
}

export async function polishText(text, settings, signal) {
  const source = String(text || '').trim()
  if (!source) throw new Error('请先填写需要润色的内容')
  if (settings.mode === 'local') {
    await new Promise((r) => setTimeout(r, 650))
    return localPolish(source)
  }
  if (!settings.apiKey) throw new Error('请先在 AI 设置中填写 API Key，或切换到本地演示模式')
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 20000)
  if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true })
  try {
    const response = await fetch(settings.apiUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${settings.apiKey}` },
      body: JSON.stringify({
        model: settings.model,
        temperature: 0.7,
        messages: [
          { role: 'system', content: '你是资深简历顾问。请润色用户给出的中文简历文字：保持原意与事实，语言更专业简洁，使用动词开头，保留数字与专有名词，只输出润色后的正文，不要解释。' },
          { role: 'user', content: source }
        ]
      }),
      signal: controller.signal
    })
    if (!response.ok) throw new Error(`AI 接口返回 ${response.status}`)
    const json = await response.json()
    const content = json?.choices?.[0]?.message?.content?.trim()
    if (!content) throw new Error('AI 未返回有效内容')
    return content
  } finally {
    clearTimeout(timer)
  }
}
