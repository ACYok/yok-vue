// 碎碎念：按展示顺序排列，新的写在前面。
// 每条记录：
//   slug   详情页地址 /moments/<slug>，建议用小写字母、数字和连字符
//   title  标题
//   date   '2026.12.26'
//   text   正文，字符串数组，每个元素是一段
//   images 可选，图片放在 public/moments/ 下，例如 ['/moments/desk.jpg']
export const moments = [
  {
    slug: '2026-12-26-2218',
    title: '未来该做什么呢？',
    date: '2026.12.26',
    text: [
      '距离考研也过去了一段时间，看到身边的同学参加了考研，想着自己也要不要去试试，虽然都在劝408不好考，性价比已经不高了但是自己还是不服输。本科真的太难了，还是有一个考研梦。',
      '如果真要考研的话，这一年便要忍受很多痛苦，这么多年还没有做出什么成就，我不知道这是不是此生仅有的机会，最近刷抖音也全是说28考研的事，真的好痛苦。现在也不是在纠结的地步，而是下定决心了要去尝试，就是害怕会浪费这一年的时间，但是我个人感觉还好，可能是现在还没有开始吧。',
      '408的内容学过感觉要备考的话应该会轻松一些，就是这一年能不能坚持下去吧。',
      '突然想去考研也是看到现在的就业环境并不理想，还是想要提升自己，我不想就这样度过求学生涯，大学真的太快了。计算机可能就是我唯一擅长的事情了，也是希望未来能好过一些。',
    ],
    images: ['/moments/xuejing.jpg'],
  },
]

export function getMomentBySlug(slug) {
  return moments.find((moment) => moment.slug === slug)
}

export function getMomentParagraphs(moment) {
  if (!moment) return []
  if (Array.isArray(moment.text)) return moment.text.filter(Boolean)
  return moment.text ? [String(moment.text)] : []
}
