# TravelPose Coach

一个给英国旅行现场使用的个人拍照指导原型，支持 iPhone Safari 打开、实时人体姿势识别、英国旅行场景建议和拍后点评。

## 文件

- `index.html`：应用入口。
- `styles.css`：界面样式。
- `app.js`：相机、姿势识别和建议逻辑。
- `manifest.webmanifest`：PWA 配置。
- `sw.js`：离线缓存本地应用壳。
- `PRD.md`：产品需求文档。

## 使用方式

实时相机在 iPhone Safari 中需要 HTTPS。旅行前建议把整个 `travelpose-coach` 文件夹部署到任意静态网站服务，例如 GitHub Pages、Netlify、Vercel 或 Cloudflare Pages，然后用 iPhone Safari 打开 HTTPS 链接并添加到主屏幕。

桌面本地预览可以在这个目录中启动一个本地服务，然后打开 `http://localhost:4173`。桌面预览能检查界面和相机权限，但 iPhone 访问电脑局域网 HTTP 地址时通常不能使用实时相机。

## GitHub Pages 发布

推荐把 `travelpose-coach` 文件夹作为一个独立 GitHub 仓库发布。仓库创建后，把 Pages source 设置为 `Deploy from a branch`，branch 选择 `main`，folder 选择 `/root`。

发布成功后，访问地址通常是：

`https://<你的 GitHub 用户名>.github.io/travelpose-coach/`

## 隐私

实时视频帧和截图只在浏览器中处理，不上传到服务器。当前版本没有账号、后端或云存储。
