# 双兴供应链 · 管理后台操作手册

在线文档：<https://qfangy.github.io/sumsig-admin-guide/>

这是一份纯静态的网页版操作手册，按 **主站工作台 → 识货之君 → 商家站** 的顺序编写，包含直白的操作步骤与界面截图。

## 目录结构

```text
.
├── index.html                 首页
├── *.html                     各操作页面（由 tools/ 生成）
├── assets/
│   ├── style.css              站点样式
│   ├── app.js                 目录、搜索、大图查看
│   ├── logo.png               SUMSIG 标志
│   ├── search-index.json      搜索索引
│   └── images/*.webp          界面截图
└── tools/
    ├── build.mjs              静态站点生成脚本
    └── content/               文档内容源文件
```

## 本地预览

无需构建工具和依赖，直接双击 `index.html` 即可查看；也可以启动一个本地静态服务器：

```bash
python -m http.server 8080
```

然后打开 <http://127.0.0.1:8080/>。

## 修改文档

1. 编辑 `tools/content/` 下的 `.mjs` 内容文件。
2. 运行 `node tools/build.mjs`，重新生成根目录的 HTML 页面和搜索索引。
3. 提交并推送到 `main` 分支，GitHub Pages 会自动更新。

## 截图说明

- 截图来自真实的后台前端页面，但使用本地演示数据生成；所有姓名、手机号、地址、金额、账号等均为虚构，仅用于说明界面位置。
- 截图可通过页面中的图片点开查看大图。
- 文档不包含任何登录地址、账号密码或真实客户信息。

## 发布

本仓库使用 GitHub Pages 发布（分支 `main`，目录 `/`）。页面全部为静态文件，不需要后端。
