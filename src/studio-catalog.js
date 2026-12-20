// Public portfolio, strictly matched product visuals, MP4 cinema videos, left filmstrip photos, and social channels.
export const author = 'Yan子坤';
export const github = 'https://github.com/McAuliffe-yzk';

// Personal photography exclusively displayed in the dedicated Left Vertical Filmstrip Reel
export const filmstripPhotos = [
  {key: 'photo1', label: '01 · 校园光影'},
  {key: 'photo2', label: '02 · 望江记忆'},
  {key: 'photo3', label: '03 · 随行定格'},
  {key: 'photo4', label: '04 · 日常记录'},
  {key: 'photo5', label: '05 · 青春现场'},
  {key: 'photo6', label: '06 · 远行瞬间'},
  {key: 'photo7', label: '07 · 校园一隅'},
  {key: 'photo8', label: '08 · 城市漫游'},
  {key: 'photo9', label: '09 · 自我剪影'},
  {key: 'photo10', label: '10 · 光阴流转'}
];

export const videos = [
  {
    id: 'demo',
    title: '《影视级提示词大师》成片效果演示视频',
    short: '效果演示视频',
    badge: 'AIGC 成片实录 · 60fps',
    src: './media/prompt-demo.mp4',
    poster: 'video-demo-poster',
    desc: '通过「意图理解—导演规划—RAG 案例检索—主笔初写—10 维质量审核—文稿重写」多阶段 Agent 工作流生成的影视级 AIGC 成片效果实录。'
  },
  {
    id: 'tour',
    title: '《影视级提示词大师》产品实操演示视频',
    short: '产品实操视频',
    badge: '产品全流程实操',
    src: './media/prompt-tour.mp4',
    poster: 'video-tour-poster',
    desc: '实机操作展示从自然语言创意输入、多 Agent 协同编排到高质量影视提示词稳定交付的完整产品闭环（30 组对照测试抽卡由 3.5 次降至 1.5 次）。'
  }
];

export const works = [
  {
    key: 'promptmaster',
    name: '影视级提示词大师',
    short: '提示词大师',
    title: 'Prompt Master',
    category: '创业 · 多 Agent 产品',
    labels: ['6 阶段 Agent', 'RAG 100+', '产能 +133%'],
    color: '#6ce8ff',
    photo: 'prompt-master',
    video: 'demo',
    text: '链星匣核心产品：搭建 6 阶段多 Agent 工作流与 100+ 影视级 RAG 案例库。30 组对照测试抽卡由 3.5 次降至 1.5 次，产能提升 133.33%，初芯黑客松点火榜第一并实现一轮 100+ 订单转化。',
    repo: 'cinematic-prompt-master-skill',
    url: 'https://promptmaster.novastarbox.com/login?returnTo=%2Fapp',
    cta: '访问提示词大师'
  },
  {
    key: 'xiazhongjing',
    name: '匣中镜 AI Vlogger Studio',
    short: '匣中镜',
    title: 'Mirror Studio',
    category: 'Personal Agent · 开源项目',
    labels: ['个人创作 DNA', '镜中人 · 书中人', '初稿 20 分钟'],
    color: '#94cde5',
    photo: 'xiazhongjing',
    text: '面向个人创作者的本地优先 Personal Agent。将历史文稿蒸馏为可迭代的「个人创作 DNA」，结合精神书库原文与素材编排打通创作闭环，初稿耗时由 2–3 小时缩至 20 分钟。',
    repo: 'Xiazhongjing'
  },
  {
    key: 'douyin_ip',
    name: '抖音 · Yan子坤（11.3万粉丝）',
    short: '自媒体主页',
    title: 'Creator IP',
    category: '副业 · 632 部原创作品',
    labels: ['11.3万粉丝', '120.7万获赞', '最高 314.7w'],
    color: '#76f2e8',
    photo: 'douyin-new',
    text: '全网 12w+ 粉丝（抖音最新 11.3 万粉 / 120.7 万获赞 / 632 作品，小红书 1w+ 粉）。《研一日记》50 集 500w+、《结果》51.4w、《秋招结束》24.3w、《科研进入 Agent 时代》18.3w。',
    url: 'https://v.douyin.com/PHjxAmv0urs/',
    cta: '打开抖音主页'
  },
  {
    key: 'pianguang',
    name: '《偏光而行》AI 漫剧先导片',
    short: '偏光而行 · 片',
    title: 'Polarized Film',
    category: 'AIGC 影视创作',
    labels: ['原创玄幻改编', '播放 10w+'],
    color: '#f68769',
    photo: 'aigc-cover',
    text: '基于个人原创玄幻长篇小说《偏光而行》独立制作的 AI 影视先导片。从分镜脚本、角色一致性控制到动态生成与声画剪辑全链路自制，全网播放量突破 10w+。',
    url: 'https://v.douyin.com/c1LjfhbDmns/',
    cta: '前往抖音观看'
  },
  {
    key: 'yinianjian',
    name: '《神器系列：一念键》',
    short: '一念键',
    title: 'One-Key Artifact',
    category: 'AI 数字人短片',
    labels: ['数字人叙事', '播放 10w+'],
    color: '#c9a4ff',
    photo: 'yijianjian',
    text: '融合真人数字人出镜与脑洞视觉特效的 AIGC 短片作品，探索「真实人物表达 + AI 奇观场景」的青年向短视频叙事范式，全网播放量破 10w+。',
    url: 'https://v.douyin.com/LUVBbccZ2-U/',
    cta: '前往抖音观看'
  },
  {
    key: 'novel',
    name: '长篇小说《偏光而行》',
    short: '偏光而行 · 书',
    title: 'Polarized Novel',
    category: '原创玄幻连载',
    labels: ['起点中文网', '8w+ 人气'],
    color: '#efc276',
    photo: 'novel-cover',
    text: '光与暗的边界，偏振与混沌的交织。当光的偏振方向改变，世界将呈现出不同的模样——在写代码与做科研之外，用长篇虚构世界保存想象力与叙事肌肉。',
    url: 'https://www.qidian.com/book/1049190666/',
    cta: '前往起点阅读'
  },
  {
    key: 'xiuxinglu',
    name: '《修行录》国风自律应用',
    short: '修行录',
    title: 'Cultivation Log',
    category: 'AI Coding · 个人成长',
    labels: ['书生 · 剑修 · 武夫', '竹简待办'],
    color: '#aff1ca',
    photo: 'xiuxinglu-paths',
    text: '以国风修行体系重构日常专注与长期坚持。用户可在书生、剑修、武夫三条路径中择道同修，通过计时功课、养魂打卡、洞察记录与境界晋升，把抽象自律化为可视成长。',
    url: 'https://mcauliffe-yzk.github.io/yzk_portfolio/',
    cta: '查看 2D 作品集'
  }
];

export const channels = [
  {
    id: 'douyin',
    name: '抖音',
    en: 'DOUYIN',
    color: '#171923',
    light: '#70f0e6',
    photo: 'douyin-new',
    action: '打开抖音主页',
    url: 'https://v.douyin.com/PHjxAmv0urs/',
    guide: '抖音号 ZikunZiqi926 · 最新数据 11.3 万粉丝 · 120.7 万获赞 · 632 部原创作品。'
  },
  {
    id: 'redbook',
    name: '小红书',
    en: 'REDNOTE',
    color: '#ff3552',
    light: '#ff99a1',
    photo: 'avatar-real',
    action: '打开小红书主页',
    url: 'https://www.xiaohongshu.com/user/profile/5be7f7716a9d040001637078',
    guide: '小红书 @Yan子坤 · 1w+ 粉丝 · 分享 AI 产品实践、AIGC 创作与青年成长思考。'
  },
  {
    id: 'qidian',
    name: '起点中文网',
    en: 'QIDIAN',
    color: '#b83227',
    light: '#ffbf7e',
    photo: 'novel-cover',
    action: '阅读《偏光而行》',
    url: 'https://www.qidian.com/book/1049190666/',
    guide: '原创长篇玄幻小说《偏光而行》连载中 · 8w+ 人气 · 光与暗偏振交织的异世界叙事。'
  },
  {
    id: 'github',
    name: 'GitHub',
    en: 'GITHUB',
    color: '#1b2838',
    light: '#86d6ff',
    photo: 'xiazhongjing',
    action: '访问 GitHub 主页',
    url: 'https://github.com/McAuliffe-yzk',
    guide: '开源「影视级提示词大师 Skill」「匣中镜 AI Vlogger Studio」与 2D 跨界作品集。'
  }
];

export const screenKey = 'screening';
export const startupCinemaKey = 'cinema_startup';
export const monitorPose = {x: -4.99, y: 1.64, z: .21, yaw: .58, tilt: -.105};
export const tvOffsets = channels.map((_, i) => [i % 2 === 0 ? -.729 : .729, i < 2 ? 2.32 : 1.082, .43]);
export const studioObjects = [
  {id: screenKey, name: '偏光作品与视频放映厅', category: '真实作品画廊 · 视频实播', p: [-1.18, 4.225, -4.036]},
  ...channels.map((ch, i) => {
    const [x, y, z] = tvOffsets[i], c = Math.cos(monitorPose.yaw), s = Math.sin(monitorPose.yaw);
    return {
      id: ch.id,
      name: ch.name + ' · ' + author,
      category: '公开频道与主页',
      p: [monitorPose.x + c * x + s * z, monitorPose.y + y, monitorPose.z - s * x + c * z]
    };
  })
];
export const studioIds = new Set([...studioObjects.map(o => o.id), startupCinemaKey]);
export const pad = n => String(n).padStart(2, '0');
