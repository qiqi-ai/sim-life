export type ScriptItem = {
  id: string;
  title: string;
  category: string;
  playersText: string;
  coverImage: string;
  description: string;
  mainCharacters: string[];
  todayViewerIds: string[];
  eventPool?: {
    id: string;
    title: string;
    scene: string;
    illustration?: string;
    options: {
      label: string;
      effect: string;
      affinityDelta: number;
    }[];
  }[];
  isFavorite?: boolean;
  badgeText?: string;
  icon: string;
  bgClassName: string;
};

export const scriptList: ScriptItem[] = [
  {
    id: "script-001",
    title: "合租心动挑战",
    category: "恋爱互动",
    playersText: "6 人联机 · 好感度对决",
    coverImage: "/characters/materials/role-10.webp",
    description:
      "故事发生在一套合租公寓中，固定六位性格与风格各异的女性角色共同生活。玩家通过日常互动触发事件并做出选择来提升好感度。每位玩家都会遇到不同任务分支，例如角色受伤时选择呼叫 120、现场包扎、或陪同前往附近医院；不同选择会改变角色好感、关系走向与后续剧情。参与者人数即玩家人数，最终以累计好感度进行排名，好感度最高的玩家将与心仪角色达成结局。",
    mainCharacters: [
      "林晚晴（温柔邻家）",
      "顾星遥（高冷职场）",
      "唐小桃（元气少女）",
      "苏瑾（成熟知性）",
      "许知夏（文艺慢热）",
      "白芷（外冷内热）",
    ],
    todayViewerIds: ["viewer-01", "viewer-02", "viewer-03", "viewer-04"],
    eventPool: [
      {
        id: "evt-001",
        title: "夜归受伤",
        scene: "深夜回家时，林晚晴脚踝扭伤坐在楼下台阶。",
        illustration: "/characters/materials/role-10.webp",
        options: [
          { label: "立即拨打 120", effect: "稳妥但显得距离感偏强", affinityDelta: 1 },
          { label: "先做简单包扎再询问意愿", effect: "展现细心与尊重", affinityDelta: 4 },
          { label: "直接抱去附近医院", effect: "行动力强但可能冒进", affinityDelta: 2 },
        ],
      },
      {
        id: "evt-002",
        title: "厨房停电",
        scene: "做晚饭时突然停电，唐小桃有些慌张。",
        illustration: "/characters/materials/role-11.webp",
        options: [
          { label: "打开手机灯并安抚情绪", effect: "稳定氛围，增加安全感", affinityDelta: 3 },
          { label: "先去检查电闸", effect: "效率优先，观感中性", affinityDelta: 1 },
          { label: "提议点外卖并玩小游戏", effect: "转移焦虑，气氛拉满", affinityDelta: 4 },
        ],
      },
      {
        id: "evt-003",
        title: "职场低谷",
        scene: "顾星遥加班失利，回家后明显情绪低落。",
        illustration: "/characters/materials/role-12.webp",
        options: [
          { label: "理性复盘方案", effect: "专业加分但情绪支持一般", affinityDelta: 2 },
          { label: "先倾听再给建议", effect: "共情能力突出", affinityDelta: 5 },
          { label: "让她自己静一静", effect: "边界感有但距离拉开", affinityDelta: 0 },
        ],
      },
      {
        id: "evt-004",
        title: "生日冲突",
        scene: "许知夏生日当天与白芷在布置风格上发生争执。",
        illustration: "/characters/materials/role-13.webp",
        options: [
          { label: "分别沟通后折中方案", effect: "处理冲突能力优秀", affinityDelta: 5 },
          { label: "偏袒一方快速定案", effect: "效率高但埋下隐患", affinityDelta: 1 },
          { label: "让大家投票决定", effect: "公平但缺乏温度", affinityDelta: 2 },
        ],
      },
      {
        id: "evt-005",
        title: "雨夜送伞",
        scene: "苏瑾下班被暴雨困在地铁口。",
        illustration: "/characters/materials/role-08.webp",
        options: [
          { label: "开车去接并带热饮", effect: "照顾周到，强烈加分", affinityDelta: 5 },
          { label: "线上叫车并提醒安全", effect: "理智可靠", affinityDelta: 2 },
          { label: "发消息让她等雨停", effect: "投入度不足", affinityDelta: -1 },
        ],
      },
      {
        id: "evt-006",
        title: "公开误会",
        scene: "公寓群里出现对你的误会发言。",
        illustration: "/characters/materials/role-07.webp",
        options: [
          { label: "立即长文澄清", effect: "态度积极但容易扩大冲突", affinityDelta: 1 },
          { label: "私聊核心当事人解释", effect: "有效止损，关系修复快", affinityDelta: 4 },
          { label: "选择沉默观望", effect: "短期平静，长期扣分", affinityDelta: -2 },
        ],
      },
      {
        id: "evt-007",
        title: "猫咪走失",
        scene: "唐小桃的猫从阳台跑丢，大家急着找。",
        illustration: "/characters/materials/role-06.webp",
        options: [
          { label: "组织分区搜寻并建定位群", effect: "执行力强，团队信任提升", affinityDelta: 5 },
          { label: "安慰她并陪在身边", effect: "情绪价值高，效率一般", affinityDelta: 3 },
          { label: "建议明天再找", effect: "现实但不近人情", affinityDelta: -1 },
        ],
      },
      {
        id: "evt-008",
        title: "双人晚餐邀约",
        scene: "林晚晴和顾星遥同一天向你发出晚餐邀约。",
        illustration: "/characters/materials/role-05.webp",
        options: [
          { label: "坦诚说明并改成三人局", effect: "公开透明，风险较低", affinityDelta: 2 },
          { label: "先答应一方再补偿另一方", effect: "操作空间大，翻车风险高", affinityDelta: 1 },
          { label: "轮流安排两场并解释原因", effect: "时间管理佳，诚意加分", affinityDelta: 4 },
        ],
      },
      {
        id: "evt-009",
        title: "深夜情绪电话",
        scene: "许知夏凌晨来电，情绪崩溃。",
        illustration: "/characters/materials/role-04.webp",
        options: [
          { label: "耐心倾听 20 分钟", effect: "强共情，关系显著升温", affinityDelta: 5 },
          { label: "建议第二天再聊", effect: "保护边界但温度不足", affinityDelta: 0 },
          { label: "发送安慰语音后挂断", effect: "低投入，容易降好感", affinityDelta: -2 },
        ],
      },
      {
        id: "evt-010",
        title: "最终表白夜",
        scene: "阶段结算前夕，角色会根据累计好感给出最终回应。",
        illustration: "/characters/materials/role-03.webp",
        options: [
          { label: "真诚表达长期规划", effect: "稳定型角色高加成", affinityDelta: 4 },
          { label: "浪漫惊喜式告白", effect: "感性型角色高加成", affinityDelta: 4 },
          { label: "含糊试探态度", effect: "触发保守结局", affinityDelta: 0 },
        ],
      },
    ],
    isFavorite: true,
    badgeText: "主推",
    icon: "💘",
    bgClassName: "from-rose-100 to-amber-100",
  },
  {
    id: "script-002",
    title: "喵喵喵",
    category: "休闲娱乐",
    playersText: "4.88w 人 收藏",
    coverImage: "/characters/materials/role-11.webp",
    description:
      "猫咪主题轻剧情玩法，玩家在限定回合完成协作任务，解锁隐藏剧情结局和宠物彩蛋。",
    mainCharacters: ["店长 糖糖", "实习生 夏至", "神秘访客 No.7"],
    todayViewerIds: ["viewer-02", "viewer-03", "viewer-05", "viewer-06"],
    icon: "🐱",
    bgClassName: "from-yellow-100 to-orange-100",
  },
  {
    id: "script-003",
    title: "我的颜色世界",
    category: "闯关益智",
    playersText: "3.77w 人 收藏",
    coverImage: "/characters/materials/role-12.webp",
    description:
      "通过色彩组合与路径规划推进关卡，逐步恢复世界颜色秩序，兼具视觉体验与策略思考。",
    mainCharacters: ["色彩师 蓝汐", "导航者 米洛", "守门人 维塔"],
    todayViewerIds: ["viewer-01", "viewer-04", "viewer-05", "viewer-07"],
    isFavorite: true,
    badgeText: "收藏",
    icon: "🧩",
    bgClassName: "from-sky-100 to-cyan-100",
  },
  {
    id: "script-004",
    title: "你说我猜",
    category: "烧脑竞技",
    playersText: "1.87w 人 收藏",
    coverImage: "/characters/materials/role-13.webp",
    description:
      "语言表达与逻辑推断并重的竞技剧本。玩家需要在有限描述中快速锁定正确答案。",
    mainCharacters: ["推理官 玖璃", "分析师 江远", "挑战者 K"],
    todayViewerIds: ["viewer-03", "viewer-06", "viewer-07", "viewer-08"],
    icon: "🎯",
    bgClassName: "from-rose-100 to-pink-100",
  },
  {
    id: "script-005",
    title: "扫雷大作战",
    category: "烧脑竞技",
    playersText: "2.22w 人 收藏",
    coverImage: "/characters/materials/role-08.webp",
    description:
      "高压节奏的多人脑力竞技玩法，结合信息共享和概率判断，在最短时间内排除风险区。",
    mainCharacters: ["队长 沈言", "破译者 可可", "观察员 阿布"],
    todayViewerIds: ["viewer-01", "viewer-05", "viewer-08", "viewer-09"],
    isFavorite: true,
    badgeText: "收藏",
    icon: "💣",
    bgClassName: "from-pink-100 to-rose-100",
  },
  {
    id: "script-006",
    title: "一起连连看",
    category: "闯关益智",
    playersText: "2.32w 人 收藏",
    coverImage: "/characters/materials/role-09.webp",
    description:
      "双人或多人合作的连线消除玩法，强调沟通节奏和配合策略，适合组队挑战高难度模式。",
    mainCharacters: ["搭档 小羽", "策士 乔伊", "冒险者 莉安"],
    todayViewerIds: ["viewer-02", "viewer-04", "viewer-06", "viewer-09"],
    isFavorite: true,
    badgeText: "收藏",
    icon: "🧸",
    bgClassName: "from-fuchsia-100 to-pink-100",
  },
];
