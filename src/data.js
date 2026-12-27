// 简历数据结构、模板 / 主题 / 字体配置与示例数据

export const uid = () => Math.random().toString(36).slice(2, 10)

export const TEMPLATES = [
  { id: 'classic', name: '经典单栏', desc: '适合大多数岗位，信息层级清晰' },
  { id: 'modern', name: '简约双栏', desc: '左栏展示联系方式与技能，右栏展示经历' }
]

export const COLORS = [
  { id: 'blue', name: '学院蓝', value: '#4A7DFF' },
  { id: 'purple', name: '典雅紫', value: '#7B61FF' },
  { id: 'green', name: '青草绿', value: '#18A96B' },
  { id: 'orange', name: '活力橙', value: '#F2892C' },
  { id: 'dark', name: '沉稳灰', value: '#334155' }
]

export const FONTS = [
  { id: 'source', name: '思源黑体', value: '"Source Han Sans SC", "Noto Sans SC", "Microsoft YaHei", sans-serif' },
  { id: 'yahei', name: '微软雅黑', value: '"Microsoft YaHei", "Segoe UI", sans-serif' },
  { id: 'song', name: '宋体', value: 'SimSun, "Songti SC", serif' },
  { id: 'kai', name: '楷体', value: 'KaiTi, "Kaiti SC", serif' }
]

export const emptyResume = () => ({
  basic: { name: '', gender: '', phone: '', email: '', city: '', intention: '', summary: '' },
  education: [],
  projects: [],
  honors: [],
  skills: [],
  theme: { template: 'classic', color: 'blue', font: 'source' }
})

export const newEducation = () => ({ id: uid(), school: '', major: '', degree: '', period: '', note: '' })
export const newProject = () => ({ id: uid(), name: '', role: '', period: '', stack: '', desc: '' })
export const newHonor = () => ({ id: uid(), name: '', date: '', note: '' })

// 参考图中的示例内容：空数据时 preview 展示它，避免一片空白
export const SAMPLE_RESUME = {
  basic: {
    name: '林嘉怡',
    gender: '女',
    phone: '138-0000-0000',
    email: 'lin@example.com',
    city: '广东 佛山',
    intention: '前端开发工程师',
    summary: '熟悉 Vue 3 与工程化实践，做过两个从 0 到 1 的项目，习惯先写清楚需求再写代码。'
  },
  education: [
    {
      id: 'edu-sample-1',
      school: '广东东软学院',
      major: '计算机科学与技术',
      degree: '本科',
      period: '2023.09 - 2027.06',
      note: '主修 Web 前端开发技术、数据库原理、软件工程；连续两年获得校级奖学金。'
    }
  ],
  projects: [
    {
      id: 'pro-sample-1',
      name: '学生成绩管理系统',
      role: '前端负责人',
      period: '2026.11',
      stack: 'Vue 3 · TypeScript · axios',
      desc: '使用 Vue 3 + Vite 搭建和管理端，封装 axios 请求层，实现业务分流、分类与权限校验 9 个，分层与容器化，与后端联调接口 9 个。'
    },
    {
      id: 'pro-sample-2',
      name: '校园二手书交易平台',
      role: '全栈开发',
      period: '2025.09',
      stack: 'Spring Boot · MyBatis-Plus · MySQL',
      desc: '独立设计图书、订单与用户三张表，完成发布、搜索与下单流程，使用 Redis 缓存热门书籍，首屏加载时间缩短 40%。'
    }
  ],
  honors: [
    { id: 'hon-sample-1', name: '校级网页设计大赛 二等奖', date: '2026.05', note: '' },
    { id: 'hon-sample-2', name: '院级优秀学生干部', date: '2025.12', note: '' }
  ],
  skills: ['Vue 3', 'TypeScript', 'Vite', 'Spring Boot', 'MySQL', 'Git'],
  theme: { template: 'classic', color: 'blue', font: 'source' }
}

export const clone = (value) => JSON.parse(JSON.stringify(value))

export function isMeaningful(data) {
  const b = data.basic || {}
  const textFields = [b.name, b.intention, b.summary, b.phone, b.email, b.city]
  return (
    textFields.some((v) => String(v || '').trim()) ||
    (data.education || []).some((e) => e.school || e.major || e.note) ||
    (data.projects || []).some((p) => p.name || p.desc || p.stack) ||
    (data.honors || []).some((h) => h.name || h.note) ||
    (data.skills || []).some((s) => String(s || '').trim())
  )
}

// AI 润色：目标岗位关键词，供选做的“岗位匹配”使用
export const JOB_KEYWORDS = {
  前端: ['Vue', 'React', 'TypeScript', 'JavaScript', 'Vite', 'CSS', 'HTML', 'axios', 'Pinia', '响应式', '组件'],
  后端: ['Java', 'Spring Boot', 'MyBatis', 'MySQL', 'Redis', '接口', '高并发', '事务', '微服务', '分布式'],
  测试: ['测试用例', '自动化测试', 'Selenium', 'Playwright', 'JUnit', '接口测试', '性能测试', '缺陷', '覆盖率']
}

export function jobMatch(data, role) {
  const keywords = JOB_KEYWORDS[role] || []
  if (!keywords.length) return null
  const corpus = [
    ...Object.values(data.basic || {}),
    ...(data.projects || []).flatMap((p) => [p.name, p.role, p.stack, p.desc]),
    ...(data.education || []).flatMap((e) => [e.major, e.note]),
    ...(data.skills || [])
  ].join(' ').toLowerCase()
  const hit = keywords.filter((k) => corpus.includes(k.toLowerCase()))
  return { role, total: keywords.length, hits: hit, missing: keywords.filter((k) => !hit.includes(k)), rate: Math.round(hit.length / keywords.length * 100) }
}
