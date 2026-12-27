// 导出工具：html2pdf.js 渲染 + jsPDF 精确 A4 分页；html2canvas 导出 2 倍以上 PNG
import html2pdf from 'html2pdf.js'
import html2canvas from 'html2canvas'
import { jsPDF } from 'jspdf'

export const waitForRender = async () => {
  if (document.fonts?.ready) await document.fonts.ready
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
}

// 按 .resume-block 边界寻找安全切页点，避免分页切断条目
function slicePositions(canvas, element) {
  const ratio = canvas.width / element.offsetWidth
  const pagePx = Math.floor((297 * canvas.width) / 210)
  // 1px 左右的取整误差不应产生一张空白页
  if (canvas.height <= pagePx + 8) return [0, canvas.height]
  const starts = [...element.querySelectorAll('.resume-block')]
    .map((node) => Math.round((node.offsetTop - element.offsetTop) * ratio))
    .filter((y) => y > 0)
  const positions = [0]
  let cursor = 0
  while (cursor + pagePx < canvas.height - 8) {
    const limit = cursor + pagePx
    const candidates = starts.filter((y) => y > cursor + pagePx * 0.55 && y <= limit)
    const next = candidates.length ? Math.max(...candidates) : limit
    positions.push(next)
    cursor = next
  }
  positions.push(canvas.height)
  return positions
}

export async function exportPDF(element, filename = '我的简历.pdf') {
  if (!element) throw new Error('预览节点未就绪')
  await waitForRender()
  const options = {
    margin: 0,
    html2canvas: {
      scale: Math.max(2, (window.devicePixelRatio || 1) * 2),
      useCORS: true,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: element.scrollWidth
    },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
  }
  // 使用 html2pdf.js 将 DOM 渲染为高清 canvas
  const canvas = await html2pdf().set(options).from(element).toCanvas().get('canvas')
  if (!canvas) throw new Error('PDF 渲染失败')

  const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait' })
  const positions = slicePositions(canvas, element)
  const pxPerMm = canvas.width / 210
  positions.slice(0, -1).forEach((start, index) => {
    const end = positions[index + 1]
    const height = end - start
    const slice = document.createElement('canvas')
    slice.width = canvas.width
    slice.height = height
    slice.getContext('2d').drawImage(canvas, 0, start, canvas.width, height, 0, 0, canvas.width, height)
    if (index > 0) pdf.addPage()
    pdf.addImage(slice.toDataURL('image/jpeg', 0.96), 'JPEG', 0, 0, 210, height / pxPerMm)
  })
  pdf.save(filename)
}

export async function exportPNG(element, filename = '我的简历.png') {
  if (!element) throw new Error('预览节点未就绪')
  await waitForRender()
  const scale = Math.max(2, (window.devicePixelRatio || 1) * 2)
  const canvas = await html2canvas(element, {
    scale,
    useCORS: true,
    backgroundColor: '#ffffff',
    logging: false,
    windowWidth: element.scrollWidth
  })
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'))
  if (!blob) throw new Error('图片生成失败')
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
