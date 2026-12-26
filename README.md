# 六级日课

适合手机、平板和电脑的六级英语练习册。可在微信内置浏览器中直接打开，免注册。

[打开练习册](https://zhaozhengxing206-a11y.github.io/cet6-daily/)

## 使用

- 90 天计划每天安排 60 分钟。测评、小课和起步词卡已内置，历年真题需自行准备。
- 点击英文单词可查词并收藏，点击句末喇叭朗读。点击选项字母提交答案。
- 学习记录仅写入当前浏览器的本地存储。换设备、切换浏览器或清理缓存前，在「备份」里复制进度码或导出文件。进度码未加密，请勿对外分享。
- 网页没有进度服务器和统计脚本。站点和音频由 GitHub Pages 提供，首次打开和加载录音需要网络。

## 维护

源文件在 `src/`。使用 Node.js 22 和 npm，在仓库目录执行 `npm install` 后运行 `npm run build`。构建脚本把文本、题库、词典、样式和用于内置浏览器的兼容代码编译到 `docs/index.html`。GitHub Pages 从 `main` 分支的 `/docs` 发布，提交改动时包含构建结果，保留 `docs/.nojekyll`。

- `workbook.html`、`account.html` 和 CSS 文件负责界面及移动端排版。
- `planner.js` 管理学习日和词卡复习，`library.js` 存放测试与课程数据，`lessons.js` 负责作答和解析。
- `dictionary.js`、`words.js` 与 `docs/audio/` 负责查词、例句和录音。媒体路径相对当前页面，适合仓库子目录。
- `backup.js`、`merge.js`、`validate.ts` 分别负责本地保存、合并、备份格式校验。请保持原有题序、记录键和已有备份的兼容性。

词典数据来自 [ECDICT](https://github.com/skywind3000/ECDICT) 和 [CMUdict](https://github.com/cmusphinx/cmudict)，许可文本在练习册页尾。音频为英语合成语音，教学材料用于练习，不是官方试题或官方估分。
