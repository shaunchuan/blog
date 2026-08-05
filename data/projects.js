// 项目数据：在这里新增或修改项目，projects.html 会同步渲染。
// demo 目前是占位链接，有线上演示后替换成真实地址。
window.PROJECTS = [
  {
    slug: "pawsense",
    path: "pawsense",
    name: "PawSense",
    desc: "宠物行为分析推理服务：YOLOv11 视觉检测 + GLM-4V 物种校验 + DeepSeek 健康建议，三级 AI 决策管线。",
    status: "shipped",
    statusText: "已上线",
    version: "v1.0.0",
    progress: 100,
    tech: ["Python", "FastAPI", "YOLOv11", "Spring Boot"],
    demo: "#",
    repo: "#",
    updated: "2026.06.30",
    lastLog: "LOG #04"
  },
  {
    slug: "msgpush",
    path: "msgpush",
    name: "MsgPush",
    desc: "实时消息推送平台：WebSocket 点对点 / 广播 / 多端同步，离线消息存储，可达率 99.9%。",
    status: "maintaining",
    statusText: "维护中",
    version: "v1.2.0",
    progress: 100,
    tech: ["Java", "Spring Boot", "RabbitMQ", "Redis", "MySQL"],
    demo: "#",
    repo: "https://github.com/shaunchuan/msg-push",
    updated: "2026.05.15",
    lastLog: "LOG #03"
  },
  {
    slug: "smartlight",
    path: "smartlight",
    name: "SmartLight",
    desc: "基于树莓派的智能家居灯光控制系统：GPIO 继电器控制 220V 电路，frp 内网穿透远程访问。",
    status: "shipped",
    statusText: "已上线",
    version: "v1.0.0",
    progress: 100,
    tech: ["Python", "Flask", "树莓派", "GPIO"],
    demo: "#",
    repo: "#",
    updated: "2025.08.20",
    lastLog: "—"
  },
  {
    slug: "shortlink",
    path: "shortlink",
    name: "短链接服务",
    desc: "正在规划的下一个项目：短链接 + 访问统计，练手高并发下的缓存与分布式 ID。",
    status: "planned",
    statusText: "规划中",
    version: "v0.0.1",
    progress: 15,
    tech: ["Java", "Spring Boot", "Redis"],
    demo: "#",
    repo: "#",
    updated: "2026.08.04",
    lastLog: "—"
  }
];
