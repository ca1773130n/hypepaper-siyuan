# HypePaper 论文笔记

[English](README.md)

粘贴 arXiv 链接，就能生成一篇论文笔记：简短摘要、核心思路、原文摘要、代码链接，以及 [HypePaper](https://hypepaper.app/?utm_source=siyuan&utm_medium=readme&utm_campaign=siyuan-plugin) 上完整分析的链接。

## 使用方法

1. 点击顶栏的 HypePaper 按钮（文档图标），或在命令面板中运行「添加 arXiv 论文」。
2. 粘贴 arXiv 链接或编号，例如 `1706.03762`，并选择笔记本。
3. 点击「创建笔记」。

如果笔记本根目录下已有同名文档，插件只会打开它，不会覆盖。

## 笔记内容

- 发表日期、arXiv 链接、作者；如果 HypePaper 收录了 GitHub 链接，也会一并写入。
- 摘要和核心思路：界面语言为中文时，有中文翻译就显示中文；没有翻译时，摘要显示英文，不显示核心思路。
- 作者撰写的原文摘要。
- 完整分析的链接（如果有）。

暂不支持 HypePaper 尚未收录的论文，以及 `hep-th/9901001` 这类旧编号。

## 联网说明

只有点击「创建笔记」时才会联网，而且只访问 `api.hypepaper.app`，发送的内容只有 arXiv 编号和界面语言（中文、日文或韩文时）。不会发送文档内容、笔记本名称或工作空间中的其他内容，插件也不含任何统计代码。与其他网站一样，HypePaper 的服务器会看到请求的 IP 地址，详见[隐私政策](https://hypepaper.app/privacy)。

## 费用和账号

插件免费，无需注册。完整分析在 HypePaper 网站上打开，读完全文需要免费账号。

已在 macOS 上的思源笔记 3.9.1（浏览器端）测试，尚未在手机上测试。

有问题请发邮件至 support@hypepaper.app，或提交 issue。源代码采用 [MIT 许可证](LICENSE)。
