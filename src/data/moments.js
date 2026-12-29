// 碎碎念：列表会按 date 自动倒序排列（最近的在前），分组也按年月倒序。
// 每条记录：
//   slug   详情页地址 /moments/<slug>，建议用小写字母、数字和连字符
//   title  标题
//   date   '2026.12.26'
//   text   正文，字符串数组，每个元素是一段
//   images 可选，图片放在 public/moments/ 下，例如 ['/moments/desk.jpg']
export const moments = [
  {
    slug: '2026-12-29-1339',
    title: '明天看考场',
    date: '2026.12.29',
    text: [
      '今天练车感觉差不多了，模拟考试三次过了，明天下午一点半就去看考场，31号考科二。元旦放假也练不了车，只有等后面才练习科目三了。c1的科目三项目会多一点，不知道能不能一个星期练习完，早点练完早点回家。张家界冷死了，回怀化又有后续的安排。',
      '时间真的好快，今年就这样过去了，2026年好像也没有做什么，期望明年能有所变化吧。我总是把期望寄托于明年，因为现状已经很难改变了，大学三年就这样度过了，可能心态上会有所改变吧。今年其实过得并不好，没有达成心里的预期，没有做到什么改变，每次都欺骗自己说明年会好起来的，可是事实就是一年比一年糟糕，真的心好累。人太浮躁了，什么事情都做不好，急于求成最后却搞砸了一切。希望能好起来吧。',
      '回学校也有一段时间了，这段时间每天都在练车，项目也就把农芯智联给稍微跟进了一下，其他的项目目前没有什么好的一个想法，打算再做一个ai应用，在探索现在市场的需求是什么，而不是单纯做一个demo玩具，其实要做的事情有很多，只能每天多去花点时间琢磨琢磨。',
    ]
  },
  {
    slug: '2026-12-28-1730',
    title: '一觉起来睡懵了',
    date: '2026.12.28',
    text:[
      '早上八点去练的车，今天把右倒车练的差不多，五项联考就开始的倒车入库有点难受，稍微注意一点还是能满分的。侧方停车不知道具体怎么有点没停进去，左边有点没入库，车速还是要开慢一点。主要的问题就在半坡定点，之前练习的时候黄线和边线随便开，今天好几次压线扣100分，烦死了，明天接着去练了。',
      '科二自己还是没有什么底，在驾校都开成这个样子，不知道能不能过，越练越烦。慢点开仔细点细心一点吧。',
      '中午睡个午觉一下子睡了三小时，真的好困。今天又是这样过去了，马上就要过年了，今年真的好快，回想一下其实也发生了许多事情，要给今年一个总结，我也不知道要说些什么。一年又一年，26年真的快速且短暂，经历了许多事情但不知道有没有成长，今年的感受就是物是人非了，可能毕业了大家都各自分散，我的大学生涯也就这样了，连最后的告别都没有好好的做到，真的很可惜，有可能这就是最后一次见面了，各位之后只能江湖再见了。愿安好！',
    ]
  },
  {
    slug: '2026-12-26-1855',
    title: '今日练车',
    date: '2026.12.27',
    text: [
      '今天在练科二，早上八点就去练车困得死。驾校那个车真的服了，倒车入库练了一上午，明天还要接着去，烦的很。每次都压线，还有4天就考科二了，不知道能不能过，感觉还是看车的状态，车要是好开就直接一把过了，其他科目开慢点我随便过，就是右边倒车入库每次会压线，真的是破车。今天还一直带档溜车，我要怎么开，直接起步十码得了，怎么有病一直紧急制动，车动不动就熄火。不知道年前能拿下吗。',
    ],
  },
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

function compareDateDesc(a, b) {
  const left = String(a.date).split('.').map(Number)
  const right = String(b.date).split('.').map(Number)
  for (let index = 0; index < 3; index += 1) {
    const diff = (right[index] || 0) - (left[index] || 0)
    if (diff !== 0) return diff
  }
  return 0
}

export function getSortedMoments(list = moments) {
  return list
    .filter((moment) => moment && moment.slug && moment.date)
    .sort(compareDateDesc)
}

export function groupMomentsByMonth(list) {
  const groups = []
  for (const moment of list) {
    const parts = String(moment.date).split('.')
    const key = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : String(moment.date)
    let group = groups.find((item) => item.key === key)
    if (!group) {
      group = { key, items: [] }
      groups.push(group)
    }
    group.items.push(moment)
  }
  return groups
}
