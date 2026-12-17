// 音乐：src 填音频地址（推荐放到 public/music/ 下，如 '/music/song.mp3'），cover 可填封面图地址
// 其余分类统一为图文卡片：cover 填图片地址（推荐放到 public/games/、public/images/ 下），desc 为介绍，tags 为可选标签
// 每个分类独立为一个分组，可按同样格式复制新增，修改 group、unit 与 items 即可
export const interests = [
  {
    group: '音乐',
    type: 'music',
    unit: '首',
    items: [
      {
        title: '予你',
        artist: '队长',
        cover: '/images/yuni.png',
        src: '/music/队长 - 予你.mp3',
      },
      {
        title: '海屿你',
        artist: '三七',
        cover: '/images/haiyuni.jpg',
        src: '/music/海屿你-三七.mp3',
      },
      {
        title: '落了白',
        artist: '蒋雪儿',
        cover: '/images/luolebai.png',
        src: '/music/落了白-蒋雪儿.mp3',
      },
    ],
  },
  {
    group: '游戏',
    type: 'cards',
    unit: '款',
    items: [
      {
        title: '英雄联盟',
        tags: ['MOBA'],
        cover: './images/yxlm.jpg',
        desc: '《英雄联盟》（League of Legends，简称LOL）是由美国拳头游戏（Riot Games）开发、中国内地由腾讯游戏代理运营的多人在线战术竞技（MOBA）网游。',
      },
      {
        title: '钢铁雄心4',
        tags: ['策略战棋'],
        cover: './images/gtxx.jpg',
        desc: '《钢铁雄心4》（Hearts of Iron IV）是由瑞典游戏公司Paradox Development Studio开发、Paradox Interactive发行的一款二战模拟策略游戏。',
      },
      {
        title: '欧陆风云4',
        tags: ['策略战棋'],
        cover: './images/olfy.jpg',
        desc: '游戏时间跨度从1444年开始，一直延续到1821年，覆盖了四个多世纪的历史变迁。玩家在游戏中可以选择扮演来自欧洲、美洲、非洲或亚洲的超过250个国家，体验不同国家的发展和扩张。游戏的特色在于其深度的历史模拟和策略制定，玩家的决策将直接影响到所选国家的命运。',
      },
    ],
  },
  {
    group: '动漫',
    type: 'cards',
    unit: '部',
    items: [
      { title: '葬送的芙莉莲', tags: ['奇幻','冒险'], cover: './images/zsdfll.jpg', desc: '活了千年的精灵魔法使芙莉莲与勇者辛美尔一行历经十年冒险打败魔王，相约再会后独自踏上旅途。五十年后再访，辛美尔已老去离世，芙莉莲由此意识到自己从未"了解人类"，遂与勇者小队后人菲伦、休塔尔克结伴前往灵魂安眠之地，在追忆与告别中重新理解时间、记忆与羁绊' },
      { title: '咒术回战', tags: ['热血','少年','战斗'], cover: './images/zshz.jpg', desc: '17岁体育特长生虎杖悠仁偶然捡到被布包裹的手指，为救同学吞下后与特级咒物融合。在最强咒术师五条悟帮助下，他进入咒术高专学习，开启咒术师之旅' },
      { title: '鬼灭之刃', tags: ['热血','战斗'], cover: './images/gmzr.jpg', desc: '大正时期，日本。心地善良的卖炭少年·炭治郎，有一天他的家人被鬼杀死了。而唯一幸存下来的妹妹——祢豆子变成了鬼。被绝望的现实打垮的炭治郎，为了寻找让妹妹变回人类的方法，决心朝着“鬼杀队”的道路前进。' },
    ],
  },
]
