# 图片资源放置说明

把图片放到对应的位置，页面会自动显示，无需改代码。

## 个人头像

把照片放到：

```
assets/avatar.jpg
```

支持 `avatar.jpg` 或 `avatar.png`（当前固定读取 `avatar.jpg`，如果要换格式请改 `js/main.js` 里的文件名）。

## 项目截图

项目卡片会自动尝试读取：

```
assets/projects/<slug>.png
```

`<slug>` 是 `data/projects.js` 里每个项目的 `slug` 字段（如 `pawsense`、`msgpush`、`shortlink`）。支持 `.png` 或 `.jpg`，推荐 16:9 比例。

例如给 PawSense 加截图，把图片命名为 `pawsense.png` 放到 `assets/projects/` 目录即可。

## 在线演示链接

在 `data/projects.js` 里给项目填 `demo` 字段：

```js
demo: "https://你的演示地址",
```

只有填了真实链接，卡片上才会出现"在线演示"按钮；留空则隐藏。
