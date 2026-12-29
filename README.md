# 世界地理与地缘政治学习平台（World Atlas & Geopolitics）

面向中文学习者的纯前端、可离线运行的互动世界地图册与国际关系知识平台（PWA）。  
从地图认识世界，从地理理解国家，从历史、资源与贸易脉络客观理解现代国际格局。

## 核心功能一览

- **离线可交互世界矢量地图（10 大专题图层）**：基于 Natural Earth 公共领域矢量地理数据，无需任何在线地图瓦片即可完整渲染。支持缩放拖拽、双指捏合、点击查看国家档案、国家名称/首都开关、洲际快跳、图例、全屏模式，以及政治版图、地形地貌、气候带、人口分布、经济规模、自然资源、能源分布、贸易航线（教学示意）、国际组织成员、文化语言 10 种专题图层。
- **全球国家百科（约 195 国）**：按六大洲分类，含 30 个重点大国深度百科与全球其余主权国家完整真实档案（基础信息、自然地理、历史文化、经济产业、国际关系、学习辅助与本地笔记）。
- **全球地理系统课程（6 大章 / 102 节）**：涵盖认识地球、世界地形、世界水系、世界气候、人口人文与经济地理，每节配有通俗解释、SVG 原理示意图、现实案例、地图定位与延伸关联。
- **世界关键地理通道（55 条目）**：覆盖马六甲、霍尔木兹、曼德、直布罗陀、苏伊士、巴拿马、好望角、北极航道等 14 大核心咽喉及全球重要海峡、运河、陆海走廊与枢纽港，支持地图高亮教学示意航线。
- **地缘政治与国际组织（54 篇专题 + 32 个机构）**：系统拆解 12 大地缘主题，严格区分客观事实、结构分析与多元视角；32 个国际组织注明成员统计日期并支持地图高亮成员版图。
- **国家多维对比工具**：支持 2–4 国同口径横向对比，内置柱状图、对数归一化雷达图、全球位置与首都球面距离小地图、13 项结构表，并可保存自定义对比方案。
- **世界地理与历史时间轴（11 时期 / 105 事件）**：按年代与大洲筛选，从古代文明追踪至当代国际格局，支持一键地图定位。
- **8 种轻量互动探索**：地图寻国、首都匹配、国旗识别、邻国识别、海峡运河定位、真实矢量轮廓识别、地理知识翻卡与随机国家探索，配错题回顾。
- **全站本地搜索 & 个人学习中心**：支持中英文及别名离线即时检索；学习进度、收藏、笔记、错题与对比方案全部保存在本地 IndexedDB，支持 JSON 导入导出与一键清理。

## 安装与本地启动

前置环境：Node.js 20+（推荐 22+）与 npm。

```bash
# 1. 进入项目目录
cd world-atlas-pwa

# 2. 安装依赖
npm install

# 3. 启动本地开发服务器
npm run dev
```

浏览器访问终端输出的 `http://localhost:5173`。

## 构建与质量验收命令

```bash
# TypeScript 静态类型检查
npm run typecheck

# 生产构建（默认相对路径 ./，适合任意静态托管）
npm run build

# 模拟 GitHub Pages 子路径生产构建
VITE_BASE_PATH="/world-atlas-pwa/" npm run build

# 本地预览生产包
npm run preview

# 一键运行完整自动质检（类型检查 + 子路径构建 + PWA/数据集烟雾测试）
bash scripts/check.sh
```

## GitHub Pages 部署方法

本项目已做好静态子路径与刷新兼容：
- `vite.config.ts` 支持 `VITE_BASE_PATH` 环境变量（默认 `./`），打包产物的脚本与样式路径自动适配子路径；
- 应用采用 Hash 路由（`#/map`、`#/countries` 等）并附带 `public/404.html`，刷新子页面不会出现 404。

部署步骤（默认账号 `xiaguowei-simon`）：

1. 在 GitHub 账号 `xiaguowei-simon` 下创建仓库 `world-atlas-pwa` 并推送源码至 `main` 分支。
2. 构建生产包：
   ```bash
   VITE_BASE_PATH="/world-atlas-pwa/" npm run build
   ```
3. 将 `dist/` 目录发布至 `gh-pages` 分支，或在仓库 **Settings → Pages** 中启用 GitHub Actions 工作流部署。
4. 访问 `https://xiaguowei-simon.github.io/world-atlas-pwa/`。

## 离线使用与添加到手机主屏幕

- **PWA 离线缓存**：构建时通过 `vite-plugin-pwa` 自动生成 Service Worker（Workbox 预缓存全站脚本、样式、矢量世界地图 TopoJSON 与全部结构化知识数据）。首次联网访问后，断网亦可完整浏览地图、搜索、查阅百科与记录笔记。
- **iPhone / iPad（Safari）**：打开网页 → 点击底部「分享」按钮 → 选择「添加到主屏幕」，即可获得全屏原生状态栏与安全区适配体验。
- **Android（Chrome / Edge）**：打开网页 → 点击浏览器菜单 → 选择「安装应用 / 添加到主屏幕」。
- **个人数据备份**：在「个人中心」可随时导出 JSON 备份文件，换设备或清缓存后导入恢复。

## 数据维护方式

所有知识内容均以强类型 TypeScript 模块组织在 `src/data/` 下，无后端依赖，方便增量修订：

- `src/data/countriesPriority1.ts` / `2.ts` / `3.ts`：30 个重点国家深度档案
- `src/data/countriesGlobal.ts`：其余全球主权国家基础档案
- `src/data/geographyTopics.ts`：6 大章 102 节地理课程
- `src/data/chokepoints.ts`：55 条战略地理通道与航线
- `src/data/geopolitics.ts`：12 大模块 54 篇地缘政治专题
- `src/data/organizations.ts`：32 个国际组织与区域机制档案
- `src/data/historyEvents.ts`：11 个时期 105 条世界历史事件
- `src/data/mapLayers.ts`：10 种地图图层配色、图例与教学示意航线

修改数据后运行 `bash scripts/check.sh`，确认类型与完整性校验全部通过。

## 数据来源与许可声明

- **世界矢量底图**：[Natural Earth](https://www.naturalearthdata.com/)（Public Domain 公共领域许可），经 `world-atlas` (`countries-110m.json`) 封装为 TopoJSON。底图边界采用中立制图呈现，仅作地理教学参考，不代表任何争议领土的政治立场。
- **国旗矢量图标**：`flag-icons`（MIT License）。
- **UI 矢量图标**：`lucide-react`（ISC License）。
- **宏观经济与人口统计**：参考联合国经社部《世界人口展望》（UN WPP）、世界银行（World Bank Open Data）与国际货币基金组织（IMF WEO）2023 年公开统计口径；无法获取权威统一口径的条目已明确标注为「暂无数据」。
- **航线与通道示意**：地图中的贸易航线与战略通道弧线为地理教学知识示意，并非实时 AIS 船舶位置数据。
