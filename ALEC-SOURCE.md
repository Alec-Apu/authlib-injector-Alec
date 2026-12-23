# Alec 皮肤站当前部署源码

本分支保存从服务器导出的 Blessing Skin 6.0.2 定制部署文件，包括邀请注册、邀请码后台、自定义界面以及 Yggdrasil API 插件。原仓库的 authlib-injector Java 代码保留在 develop 分支。

## 文件范围

包含 PHP 应用、Twig 模板、Alec 主题和 Yggdrasil API 5.2.1 插件。Blessing Skin 核心前端使用官方发布包，仓库不包含原始前端工程、完整的 Webpack 构建产物或生产壁纸。

不包含生产 .env、数据库、用户和皮肤数据、会话、缓存、日志、TLS 私钥及 vendor 依赖。此仓库不是服务器完整备份。

## 部署说明

1. 使用官方 Blessing Skin 6.0.2 发布包作为基础，保留其 vendor 依赖和运行目录。
2. 将本分支文件覆盖到发布包，保留 plugins 内的定制插件。
3. 根据 .env.example 创建自己的 .env，生成新 APP_KEY，配置数据库及 Web 服务。不要将生产凭据提交到 Git。
4. 邀请码管理依赖当前定制代码及对应数据表；迁移前检查 database/migrations 和邀请相关控制器，先在测试环境验证。
5. 生产 vendor 中曾对 Carbon 的 setLastErrors(false) 兼容做过调整，vendor 未包含在本导出中，部署时需验证该兼容性。

## 主题与启动器

- 用户中心和管理后台使用 `public/alec/user-lattice.js` 挂载点阵动效、主题开关和 Ctrl K 快捷导航。首页和皮肤库的玻璃效果使用 `public/alec/lens/`。保留站点原有壁纸 `public/app/alec-home-20261129.jpg`，若更换文件名，同时更新首页配置、shared/head.twig 和 pcl.css。
- 在发布目录外执行 `python tools/patch_previewer.py <原版目录>/public/app/613.3837fe8.js <发布目录>/public/app/613.3837fe8.js`，和 shared/previewer.twig 一起部署。此补丁适用于 6.0.2 的预览组件，跳过空披风和未选择的背景；原文件不匹配时会停止。
- 新站通过插件管理启用 Yggdrasil API，确认创建了 `uuid` 和 `ygg_log` 表。迁移站点时保留原 UUID 映射、算法、签名密钥及 JWT 配置。打开「显示快速配置板块」和「API 地址指示」。确保 `public/plugins/yggdrasil-api/assets/` 中的两个 JS 和插件内版本一致；更新语言文件时保留有效的修改时间，以便刷新翻译。
- 清理视图缓存后，检查首页自动发现标头、用户中心「快速配置启动器」及 `/pcl.html#auth` 均指向本站 `/api/yggdrasil`。验证时分别测试登录、进服会话、刷新及撤销令牌；单看元数据不能确认登录可用。

## 上游与许可证

- Blessing Skin: https://github.com/bs-community/blessing-skin-server
- Yggdrasil API 插件保留其包元数据及源码声明。
- 主题基于获授权的 KeZ 皮肤站界面适配，保留点阵及 Lens 交互。Lens 许可见 [LICENSE.txt](public/alec/lens/LICENSE.txt)。
- 上游 README 和 LICENSE 保留在仓库中，分发时遵守对应许可证。
