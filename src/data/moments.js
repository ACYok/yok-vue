// 碎碎念：按展示顺序排列，新的写在前面。
// 每条记录：
//   slug   详情页地址 /moments/<slug>，建议用小写字母、数字和连字符
//   title  标题
//   date   '2026.12.26'
//   text   正文，换行会保留
//   images 可选，图片放在 public/images/moments/ 下，例如 ['/images/moments/desk.jpg']
export const moments = [
  {
    // slug: '2026-12-26-xxx',
    // title: '标题',
    // date: '2026.12.26',
    // text: '正文，换行会保留。',
    // images: ['/moments/xxx.jpg'],
  },
]

export function getMomentBySlug(slug) {
  return moments.find((moment) => moment.slug === slug)
}
