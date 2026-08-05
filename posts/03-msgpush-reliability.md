---
no: "03"
slug: msgpush-reliability
title: MsgPush：把实时消息可达率做到 99.9%
dateLabel: 2026.05.15
minutes: 5
tags: ["消息推送", "后端", "Spring Boot"]
excerpt: WebSocket + RabbitMQ + 离线消息存储，聊聊实时推送里最容易翻车的三个地方。
---

MsgPush 是一个实时消息推送平台，支持点对点、广播和多端同步。做完之后回头看，实时推送里最容易翻车的其实是三个看起来"不太难"的地方。

## 1. 连接断了，消息不能丢

WebSocket 最大的问题不是建立连接，而是连接随时会断。电梯里、地铁里、App 切后台，断线是常态。

我的方案是**离线消息存储**：

1. 消息先投递到 RabbitMQ 队列，异步分发
2. 在线用户实时推送
3. 离线用户的消息持久化到 MySQL，上线后拉取

```java
// 发送时先入库，再推送；推送失败不阻塞主流程
messageService.save(message);
pushService.trySend(userId, message);
```

## 2. 心跳和重连要快

断线 5 秒内恢复，这是给自己定的硬指标。实现上就是心跳检测 + 自动重连：

- 客户端每 30 秒发送心跳
- 服务端连续两次收不到心跳就判定离线
- 客户端检测到连接关闭后立即重连，指数退避上限 5 秒

这套机制跑下来，消息可达率稳定在 99.9%。

## 3. 已读未读要用状态机管

消息"发出去"和"被看到"是两回事。我用一个简单的状态机管理消息状态：

```text
SENT → DELIVERED → READ
  ↘         ↘
  FAILED    UNREAD
```

配合 ACK 确认机制，保证消息不丢失也不重复。

## 技术栈小结

- Spring Boot + WebSocket(STOMP) + SockJS
- RabbitMQ 做消息队列，Redis 做在线状态与缓存
- MySQL 做离线消息持久化

项目代码开源在 GitHub：[shaunchuan/msg-push](https://github.com/shaunchuan/msg-push)。

> 实时系统的每一个 9，都是用"这条消息丢了会怎样"的问题问出来的。
