<script setup>
import { computed } from 'vue'
import { COLORS, FONTS, SAMPLE_RESUME, isMeaningful } from '../data.js'

const props = defineProps({
  data: { type: Object, required: true },
  theme: { type: Object, required: true }
})

const demo = computed(() => !isMeaningful(props.data))
const cv = computed(() => (demo.value ? SAMPLE_RESUME : props.data))
const accent = computed(() => COLORS.find((c) => c.id === props.theme.color)?.value || '#4A7DFF')
const font = computed(() => FONTS.find((f) => f.id === props.theme.font)?.value || 'sans-serif')
const contacts = computed(() => [cv.value.basic.gender, cv.value.basic.phone, cv.value.basic.email, cv.value.basic.city].filter(Boolean))
</script>

<template>
  <article
    class="resume-paper"
    :class="`template-${theme.template}`"
    :style="{ '--accent': accent, '--accent-soft': accent + '18', '--resume-font': font }"
  >
    <div v-if="demo" class="demo-flag">示例内容 · 请在左侧填写你的信息</div>

    <template v-if="theme.template === 'classic'">
      <header class="resume-header resume-block">
        <div class="name-line"><h1>{{ cv.basic.name || '你的姓名' }}</h1><span class="a4-tag">A4 实时预览</span></div>
        <p class="intent">{{ cv.basic.intention || '求职意向' }}</p>
        <p class="contacts">{{ contacts.join('  |  ') }}</p>
      </header>

      <section class="resume-section resume-block">
        <h2><b>01</b> 教育经历</h2>
        <div v-for="item in cv.education" :key="item.id" class="resume-item">
          <div class="item-title"><strong>{{ item.school }}</strong><span>{{ item.period }}</span></div>
          <p class="sub-line">{{ [item.major, item.degree].filter(Boolean).join('  ·  ') }}</p>
          <p v-if="item.note" class="desc">{{ item.note }}</p>
        </div>
      </section>

      <section class="resume-section resume-block">
        <h2><b>02</b> 项目经历</h2>
        <div v-for="item in cv.projects" :key="item.id" class="resume-item">
          <div class="item-title"><strong>{{ item.name }}</strong><span>{{ item.period }}</span></div>
          <p class="sub-line">{{ [item.role, item.stack].filter(Boolean).join('  ·  ') }}</p>
          <p v-if="item.desc" class="desc">{{ item.desc }}</p>
        </div>
      </section>

      <section class="resume-section resume-block">
        <h2><b>03</b> 专业技能</h2>
        <div class="skill-cloud"><span v-for="(s, i) in cv.skills" :key="i">{{ s }}</span></div>
      </section>

      <section class="resume-section resume-block">
        <h2><b>04</b> 个人荣誉</h2>
        <div v-for="item in cv.honors" :key="item.id" class="resume-item">
          <div class="item-title"><strong>{{ item.name }}</strong><span>{{ item.date }}</span></div>
          <p v-if="item.note" class="desc">{{ item.note }}</p>
        </div>
      </section>
    </template>

    <template v-else>
      <header class="resume-header modern-header resume-block">
        <h1>{{ cv.basic.name || '你的姓名' }}</h1>
        <p class="intent">{{ cv.basic.intention || '求职意向' }}</p>
      </header>
      <div class="modern-body">
        <aside class="modern-side">
          <section class="resume-section resume-block">
            <h2>联系方式</h2>
            <p v-for="(c, i) in contacts" :key="i" class="side-line">{{ c }}</p>
          </section>
          <section class="resume-section resume-block">
            <h2>专业技能</h2>
            <div class="skill-cloud"><span v-for="(s, i) in cv.skills" :key="i">{{ s }}</span></div>
          </section>
          <section class="resume-section resume-block">
            <h2>个人荣誉</h2>
            <div v-for="item in cv.honors" :key="item.id" class="side-item">
              <strong>{{ item.name }}</strong><span>{{ item.date }}</span>
            </div>
          </section>
        </aside>
        <main class="modern-main">
          <section v-if="cv.basic.summary" class="resume-section resume-block">
            <h2><b>01</b> 个人简介</h2>
            <p class="desc">{{ cv.basic.summary }}</p>
          </section>
          <section class="resume-section resume-block">
            <h2><b>02</b> 教育经历</h2>
            <div v-for="item in cv.education" :key="item.id" class="resume-item">
              <div class="item-title"><strong>{{ item.school }}</strong><span>{{ item.period }}</span></div>
              <p class="sub-line">{{ [item.major, item.degree].filter(Boolean).join('  ·  ') }}</p>
              <p v-if="item.note" class="desc">{{ item.note }}</p>
            </div>
          </section>
          <section class="resume-section resume-block">
            <h2><b>03</b> 项目经历</h2>
            <div v-for="item in cv.projects" :key="item.id" class="resume-item">
              <div class="item-title"><strong>{{ item.name }}</strong><span>{{ item.period }}</span></div>
              <p class="sub-line">{{ [item.role, item.stack].filter(Boolean).join('  ·  ') }}</p>
              <p v-if="item.desc" class="desc">{{ item.desc }}</p>
            </div>
          </section>
        </main>
      </div>
    </template>
  </article>
</template>

<style scoped>
.resume-paper {
  width: 794px; min-height: 1123px; box-sizing: border-box; background: #fff;
  padding: 46px 52px; font-family: var(--resume-font); color: #1e293b;
  font-size: 12px; line-height: 1.65; position: relative;
  -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility;
  box-shadow: 0 8px 28px rgba(35, 50, 85, .12); border-radius: 3px;
}
.demo-flag {
  position: absolute; top: 14px; right: 52px; font-size: 10px; color: #9aa5b5;
  border: 1px dashed #d6dde8; padding: 1px 6px; border-radius: 4px;
}
.resume-header { border-bottom: 2px solid var(--accent); padding-bottom: 12px; margin-bottom: 18px; }
.name-line { display: flex; align-items: baseline; justify-content: space-between; }
.resume-paper h1 { font-size: 29px; letter-spacing: 5px; margin: 0; color: #202b3d; font-weight: 700; }
.a4-tag { font-size: 10px; color: #a2acbb; letter-spacing: 0; }
.intent { color: var(--accent); font-size: 14px; font-weight: 600; margin: 6px 0 4px; }
.contacts { color: #556174; font-size: 11px; margin: 0; }
.resume-section { margin-bottom: 16px; }
.resume-section h2 {
  font-size: 13px; color: #1e293b; margin: 0 0 8px; padding-bottom: 4px;
  border-bottom: 1px solid #e5e9f0; display: flex; align-items: center; gap: 6px;
}
.resume-section h2 b { color: var(--accent); font-size: 12px; }
.resume-item { margin-bottom: 11px; break-inside: avoid; page-break-inside: avoid; }
.resume-item:last-child { margin-bottom: 0; }
.item-title { display: flex; justify-content: space-between; align-items: baseline; gap: 10px; }
.item-title strong { font-size: 12px; color: #1f2937; }
.item-title span { color: #64748b; font-size: 11px; white-space: nowrap; }
.sub-line { margin: 1px 0 2px; color: #475569; font-size: 11px; }
.desc { margin: 2px 0 0; color: #475569; font-size: 11.5px; text-align: justify; }
.skill-cloud { display: flex; flex-wrap: wrap; gap: 6px; }
.skill-cloud span {
  font-size: 11px; color: var(--accent); background: var(--accent-soft);
  border: 1px solid var(--accent-soft); border-radius: 4px; padding: 2px 8px;
}
/* 简约双栏 */
.template-modern { padding: 44px 46px; }
.modern-header { padding-bottom: 10px; margin-bottom: 18px; }
.modern-header h1 { letter-spacing: 3px; }
.modern-body { display: grid; grid-template-columns: 208px 1fr; gap: 30px; }
.modern-side { border-right: 1px solid #e8ecf3; padding-right: 18px; }
.modern-side .resume-section h2, .modern-main .resume-section h2 { font-size: 12.5px; }
.side-line { margin: 0 0 3px; color: #5b677a; font-size: 10.5px; word-break: break-all; }
.side-item { margin-bottom: 8px; display: flex; flex-direction: column; }
.side-item strong { font-size: 11px; color: #263043; }
.side-item span { color: #8a94a5; font-size: 10px; }
.modern-main .resume-item { margin-bottom: 13px; }
@media print {
  .resume-paper { box-shadow: none; border-radius: 0; }
}
</style>
