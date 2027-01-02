# HypePaper

[中文说明](README.zh-CN.md)

Paste an arXiv link and get a document that says what the paper does: a short summary, the key ideas, the abstract, and links to the code and to the full analysis on [HypePaper](https://hypepaper.app/?utm_source=siyuan&utm_medium=readme&utm_campaign=siyuan-plugin), your first academic research assistant.

## Use

1. Select the HypePaper button (a page icon) in the top bar, or run **Add an arXiv paper** from the command panel.
2. Paste an arXiv link or number, such as `1706.03762`, and choose a notebook.
3. Select **Add note**.

If the notebook already has a document with the paper's title at its top level, that document is opened and never overwritten.

## What is in the document

- The publication date, the arXiv link, the authors, and the GitHub link when HypePaper knows one.
- The summary and key ideas, when HypePaper has them. With SiYuan in Chinese, Japanese or Korean, they are in your language when a translation exists. Otherwise the summary is in English and the key ideas are left out.
- The abstract, as written by the authors.
- A link to the full analysis, when there is one.

Papers that HypePaper does not have yet, and old arXiv numbers such as `hep-th/9901001`, are not supported.

## Network use

The plugin contacts one service, `api.hypepaper.app`, and only when you select **Add note**. It sends the arXiv number, plus your SiYuan language when that is Chinese, Japanese or Korean. Your documents, notebook names and workspace are never sent. There is no telemetry in the plugin. Like any web server, HypePaper sees the request itself, including its IP address: see the [privacy policy](https://hypepaper.app/privacy).

## Price and account

The plugin is free and needs no account. The full analysis opens on the HypePaper website, where reading it to the end needs a free account.

Tested on SiYuan 3.9.1 for macOS, in the browser. It has not been tried on a phone yet.

Questions: support@hypepaper.app, or open an issue. The source is under the [MIT license](LICENSE).
