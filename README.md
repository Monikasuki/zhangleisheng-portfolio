# 张雷生｜系统玩法策划实习作品集

网站使用原生 HTML、CSS 和 JavaScript。仓库根目录的 index.html 是首页，assets/ 存放样式、脚本、截图和作品集 PDF。

## 本地预览

在仓库根目录运行下面的命令，再访问 http://127.0.0.1:8000/。

    python -m http.server 8000 --bind 127.0.0.1

## 更新内容

- 网页正文、图注和链接在 index.html。新增 WebP 截图放入 assets/img/，建议尺寸为 1600 × 900，优先保留原图比例。
- 补齐占位图时，参考同案例的图片按钮，设置图片路径、替代文字、图注和 data-gallery。
- 在 assets/ 中用同名文件替换作品集 PDF。若改名，同步调整 index.html 中的下载入口。
- 试玩链接或邮箱变化时，更新 index.html 中对应的链接。分享封面使用 assets/img/og-cover.webp，并在 og:image 中填写线上绝对地址。

## 发布

GitHub Pages 从 main 分支的仓库根目录发布。保留 .nojekyll 和 assets/ 的相对路径。修改后先本地预览，再提交并推送 main。部署完成后检查首页、移动端导航、图片灯箱和 PDF 下载。

[公开作品集](https://monikasuki.github.io/zhangleisheng-portfolio/)
