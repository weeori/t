无妄塔罗 · 星夜选牌  |  第 6 版

本包包含完整的静态网页、78 张牌图、字体、Three.js 和许可文件，无需安装前端依赖或执行构建。

本地预览
解压文件，在 index.html 所在目录打开终端。如果已安装 Python 3，请运行
python3 -m http.server 8000 --bind 127.0.0.1
Windows 上也可以用 py -m http.server 8000 --bind 127.0.0.1
然后在浏览器打开 http://127.0.0.1:8000/ 。按 Ctrl+C 可停止预览。
直接双击 index.html 可能触发浏览器的本地模块限制，影响 Three.js 动画。

手机访问与部署
把解压后包含 index.html 和 cards 文件夹的全部内容放在静态网站的同一目录，保留目录结构。建议使用 HTTPS，便于使用复制功能。

记录与设置
抽牌记录和偏好保存在浏览器中。如需迁移记录，请先在原网页的「记录」中导出，再到新网页的「记录」中导入。本包不含个人记录。

牌面和牌意来源  https://yanabei1.github.io/tarot/
字体和 Three.js 许可见 serif-LICENSE.txt 和 three-LICENSE.txt。
