// 项目数据：在这里新增或修改项目，projects.html 会同步渲染。
// demo / repo 填真实链接才会显示按钮（留空则不显示）。
// 项目截图：把图片放到 assets/projects/<slug>.png（或 .jpg），卡片会自动显示。
window.PROJECTS = [
  {
    slug: "zhiyue",
    path: "novel-match",
    name: "知阅",
    desc: "小说偏好推荐与匹配系统：LLM 偏好画像 + 多维喜欢/不喜欢分析 + 跨平台推荐，含追读与全本花费估算。四端架构：FastAPI 后端、React Web、鸿蒙与 Android 原生。",
    status: "developing",
    statusText: "开发中",
    version: "v0.2.0",
    progress: 35,
    tech: ["Python", "FastAPI", "React", "Vite", "ArkTS", "鸿蒙", "LLM"],
    demo: "",
    repo: "",
    updated: "2026.08.05",
    lastLog: "暂无",
    detail: {
      overview: [
        "知阅最早是 2026 年 8 月初在 Codex 里搭起来的一个实验项目。起因是我自己找书太费劲：看完一本喜欢的小说，下一本经常凭感觉乱点，踩雷概率很高。就想做一个能记住我偏好、还能解释为什么推荐的书架。",
        "现在的形态是四端一套后端：FastAPI 负责画像、匹配和推荐接口，Web 端做手动分析和书架，鸿蒙和 Android 端做悬浮窗识别。核心是一个可解释的偏好画像，每次推荐都带理由，不喜欢也能反馈回去改画像。"
      ],
      features: [
        "LLM 偏好画像：从阅读记录和反馈生成可版本化的画像，无 LLM 时用规则引擎降级",
        "多维喜欢/不喜欢分析：按情节、文风、人设、节奏等维度打分，每条结论都附理由",
        "跨平台推荐与花费估算：同一本书在起点、晋江、番茄、七猫的追读和全本价格估算",
        "书架与内置阅读器：本地导入、分组管理、翻页阅读、进度记忆、夜间与护眼模式",
        "悬浮窗识别（规划中）：鸿蒙 / Android 端覆盖主流小说应用，识别当前阅读的书"
      ],
      related: []
    },
    stages: [
      { label: "产品与设计定稿", date: "2026.08.05", status: "done", desc: "知阅品牌与设计系统 v3（晴空）定稿，四端实施方案与决策基线确认" },
      { label: "后端骨架与领域模型", date: "进行中", status: "doing", desc: "FastAPI + SQLite：账号体系、数据接入适配层、偏好画像引擎雏形" },
      { label: "Web 端分析与控制台", date: "进行中", status: "doing", desc: "React + Vite：引导式偏好分析、书架、反馈历史与管理控制台" },
      { label: "官方 API 与花费估算", date: "规划中", status: "planned", desc: "起点 / 晋江 / 番茄 / 七猫四家计价规则与官方元数据接入" },
      { label: "鸿蒙 / Android 原生端", date: "规划中", status: "planned", desc: "悬浮窗 + 屏幕识别 + 无障碍服务，覆盖主流小说应用" },
      { label: "书架阅读器与迁移", date: "规划中", status: "planned", desc: "内置阅读器、翻页与护眼模式、跨设备迁移包" }
    ]
  },
  {
    slug: "pawsense",
    path: "pawsense",
    name: "PawSense",
    desc: "毕业设计：宠物健康分析推理服务。YOLOv11 视觉检测 + GLM-4V 物种校验 + DeepSeek 健康建议，三级 AI 决策管线，规则引擎兜底 7×24 可用。",
    status: "shipped",
    statusText: "已完成",
    version: "v1.0.0",
    progress: 100,
    tech: ["Python", "FastAPI", "YOLOv11", "Spring Boot", "Vue 3"],
    demo: "",
    repo: "",
    updated: "2026.08.02",
    lastLog: "LOG #04",
    detail: {
      overview: [
        "PawSense 是我的毕业设计，方向是宠物健康分析。用户上传一张宠物照片，系统判断品种、检测皮肤病、分析行为，最后给出一份健康建议。",
        "技术上是 Python 和 Java 的混合：FastAPI 承担模型推理和 LLM 调用，Spring Boot 管业务和数据。模型升级不碰业务层，这是最初定下的架构原则。"
      ],
      features: [
        "三个 YOLOv11 模型并行：行为检测、皮肤病检测、猫品种分类",
        "三级决策管线：YOLO 检测 → GLM-4V 物种校验 → DeepSeek 健康建议",
        "规则引擎 + 知识库兜底：大模型不可用时仍能输出建议，7×24 可用",
        "容错链：置信度过滤、多模型交叉验证、非猫狗内容拦截、LLM 失败降级",
        "配套 Vue 3 前端：分析结果可视化，管理端可配置模型来源"
      ],
      related: ["pawsense-review"]
    }
  },
  {
    slug: "msgpush",
    path: "msgpush",
    name: "MsgPush",
    desc: "实时消息推送平台：WebSocket 点对点 / 广播 / 多端同步，离线消息存储 + ACK 确认，消息可达率 99.9%。",
    status: "maintaining",
    statusText: "维护中",
    version: "v1.2.0",
    progress: 100,
    tech: ["Java", "Spring Boot", "RabbitMQ", "Redis", "MySQL"],
    demo: "",
    repo: "https://github.com/shaunchuan/msg-push",
    updated: "2026.05.22",
    lastLog: "LOG #03",
    detail: {
      overview: [
        "MsgPush 是一个实时消息推送平台，支持点对点、广播和多端同步。做完它的过程中，我把 WebSocket 断线重连、离线补偿、ACK 确认这些实时系统的坑都踩了一遍。",
        "代码在 GitHub 开源，是简历和博客里最早拿得出手的后端项目。"
      ],
      features: [
        "WebSocket(STOMP) + SockJS 全双工通道，心跳保活与自动重连，断线 5 秒内恢复",
        "离线消息存储：RabbitMQ 异步投递，离线持久化 MySQL，上线后拉取补偿",
        "消息状态机 + ACK 确认，不丢失不重复，可达率 99.9%",
        "Redis 做在线状态与缓存，Nginx 配置负载均衡入口"
      ],
      related: ["msgpush-reliability", "msgpush-start"]
    }
  },
  {
    slug: "shortlink",
    path: "short-link",
    name: "ShortLink",
    desc: "高并发短链接服务：Snowflake 分布式 ID + Bloom Filter 防缓存穿透 + Redis 三级缓存 + Nginx 一致性哈希，支持多实例横向扩展。",
    status: "maintaining",
    statusText: "维护中",
    version: "v1.0.0",
    progress: 100,
    tech: ["Java", "Spring Boot", "Redis", "MySQL", "Nginx"],
    demo: "",
    repo: "https://github.com/shaunchuan/short-link",
    updated: "2026.05.22",
    lastLog: "暂无",
    detail: {
      overview: [
        "ShortLink 是高并发短链接服务，用来练分布式系统的几个经典问题：ID 生成、缓存穿透、负载均衡。",
        "短码用 Snowflake 生成，Redis 做三级缓存，Bloom Filter 挡穿透，Nginx 一致性哈希支撑多实例扩展。"
      ],
      features: [
        "Snowflake 分布式 ID，无中心化依赖",
        "Bloom Filter 防缓存穿透 + 互斥锁防击穿",
        "Redis 三级缓存：热点短链直接命中内存",
        "Nginx 一致性哈希，多实例横向扩展",
        "访问日志落库，支持访问统计"
      ],
      related: []
    }
  },
  {
    slug: "mcp-vision",
    path: "mcp-zhipu-vision",
    name: "MCP 智谱视觉服务",
    desc: "MCP 工具服务器：把智谱 GLM-4V 视觉能力接入 DeepSeek 等大模型，支持本地图片、网络 URL、剪贴板图片识别，自动压缩大图。",
    status: "shipped",
    statusText: "已完成",
    version: "v0.1.0",
    progress: 100,
    tech: ["Python", "MCP", "GLM-4V"],
    demo: "",
    repo: "",
    updated: "2026.05.19",
    lastLog: "暂无",
    detail: {
      overview: [
        "一个很薄的 MCP 工具服务器：把智谱 GLM-4V 的视觉能力包装成 MCP 工具，让 DeepSeek 这类没有视觉的模型也能看图。",
        "支持本地图片路径、网络 URL、剪贴板图片和 base64，图片太大时自动压缩，规避 API 的尺寸限制。"
      ],
      features: [
        "MCP 协议工具封装，一行配置即可接入",
        "多种图片输入：本地路径 / URL / 剪贴板 / base64",
        "自动压缩大图，避免 API 1210 错误",
        "纯 Python 单文件实现，易于部署"
      ],
      related: []
    }
  },
  {
    slug: "dianping-audit",
    path: "dianping-security-audit",
    name: "大众点评安全审计",
    desc: "依据美团点评漏洞分级标准，对大众点评进行系统性安全评估与漏洞挖掘，输出可复现的审计检查清单与报告。",
    status: "shipped",
    statusText: "已完成",
    version: "v1.0.0",
    progress: 100,
    tech: ["渗透测试", "漏洞挖掘", "安全审计"],
    demo: "",
    repo: "",
    updated: "2026.06.23",
    lastLog: "暂无",
    detail: {
      overview: [
        "依据美团点评的漏洞分级标准，对大众点评做了一次系统性安全评估。不是目标明确的渗透测试，而是把资产梳理、漏洞挖掘和报告产出完整走了一遍。",
        "产出包括审计检查清单、方法论文档和可复现的漏洞报告，主要用来沉淀安全审计的流程和工具。"
      ],
      features: [
        "资产梳理与分级：按美团点评标准划分风险等级",
        "漏洞挖掘：接口、越权、弱口令等方向的系统性检查",
        "可复现报告：每个发现都附复现步骤与修复建议",
        "检查清单与工具脚本沉淀，可直接复用到其他目标"
      ],
      related: []
    }
  },
  {
    slug: "smartlight",
    path: "smartlight",
    name: "SmartLight",
    desc: "基于树莓派 Zero 2W 的智能家居灯光控制系统：GPIO 控制 220V 电路，frp 内网穿透远程访问，支持 Cron 定时与光照联动。",
    status: "shipped",
    statusText: "已完成",
    version: "v1.0.0",
    progress: 100,
    tech: ["Python", "Flask", "树莓派", "GPIO"],
    demo: "",
    repo: "",
    updated: "2025.08.20",
    lastLog: "暂无",
    detail: {
      overview: [
        "SmartLight 是一个跑在树莓派 Zero 2W 上的智能灯光控制系统。树莓派通过 GPIO 控制继电器，通断家里的 220V 灯路。",
        "Flask 提供 API 和网页控制面板，frp 内网穿透让公网也能访问；APScheduler 做定时开关，光照传感器联动自动调光。"
      ],
      features: [
        "GPIO 驱动继电器，控制 220V 灯光电路通断",
        "Flask 后端 API + Web 控制面板",
        "frp 内网穿透，公网远程访问",
        "Cron 定时开关策略，光照联动 PWM 调光，响应小于 200ms"
      ],
      related: []
    }
  }
];

