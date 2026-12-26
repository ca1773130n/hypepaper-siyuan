// One dialog: paste an arXiv link, get a document about the paper.
const { Plugin, Dialog, showMessage, openTab, openMobileFileById, getFrontend, fetchSyncPost } = require('siyuan');

const TEXT = {
  en: {
    command: 'Add an arXiv paper', field: 'arXiv link or number', notebook: 'Notebook', add: 'Add note',
    sent: 'Only the arXiv number and your language are sent to HypePaper.',
    by: 'Authors', ideas: 'Key ideas', abstract: 'Abstract', read: 'Read the full analysis', code: 'Code',
    bad: 'This is not an arXiv link or number.', none: 'HypePaper does not have this paper yet.',
    busy: 'The note was not made. Try again in a little while.', closed: 'Open a notebook first.',
  },
  ko: {
    command: 'arXiv 논문 추가', field: 'arXiv 링크나 번호', notebook: '노트북', add: '노트 만들기',
    sent: 'arXiv 번호와 사용 언어만 HypePaper로 보내요.',
    by: '저자', ideas: '핵심 아이디어', abstract: '초록', read: '전체 분석 읽기', code: '코드',
    bad: 'arXiv 링크나 번호가 아니에요.', none: '이 논문은 아직 HypePaper에 없어요.',
    busy: '노트를 만들지 못했어요. 잠시 뒤 다시 해 주세요.', closed: '먼저 노트북을 열어 주세요.',
  },
  ja: {
    command: 'arXiv 論文を追加', field: 'arXiv のリンクまたは番号', notebook: 'ノートブック', add: 'ノートを作成',
    sent: 'HypePaper に送信するのは arXiv 番号と表示言語だけです。',
    by: '著者', ideas: '主なアイデア', abstract: '概要', read: '分析の全文を読む', code: 'コード',
    bad: 'arXiv のリンクまたは番号ではありません。', none: 'この論文はまだ HypePaper にありません。',
    busy: 'ノートを作成できませんでした。しばらくしてからお試しください。', closed: '先にノートブックを開いてください。',
  },
  zh: {
    command: '添加 arXiv 论文', field: 'arXiv 链接或编号', notebook: '笔记本', add: '创建笔记',
    sent: '只会向 HypePaper 发送 arXiv 编号和界面语言。',
    by: '作者', ideas: '核心思路', abstract: '摘要', read: '阅读完整分析', code: '代码',
    bad: '这不是 arXiv 链接或编号。', none: 'HypePaper 暂未收录这篇论文。',
    busy: '笔记创建失败，请稍后重试。', closed: '请先打开一个笔记本。',
  },
};
// How to tell that a text is already written in the reader's language.
const SCRIPT = { ko: /[가-힣]/, ja: /[ぁ-んァ-ヶ]/, 'zh-Hans': /[一-鿿]/ };

function arxivId(text) {
  return text.trim().match(/^(?:arxiv:\s*|(?:https?:\/\/)?(?:www\.|export\.)?arxiv\.org\/(?:abs|pdf|html)\/)?(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?(?:[?#].*)?$/i)?.[1] ?? null;
}

// The one-sentence summary can still be English. Then the start of the translated analysis is shown instead:
// whole sentences only, before any formula and within 400 characters.
function summary(paper, code) {
  const short = paper.quick_summary ?? '';
  if (!SCRIPT[code] || SCRIPT[code].test(short) || paper.analysis_language !== code) return short;
  const first = (paper.analysis_preview ?? '').split(/\n\s*\n/).map((p) => p.trim())
    .find((p) => p && !/^(#|[-*+|>]\s|\d+[.)]\s|\||!\[|<!--|\*[^*])/.test(p)) ?? '';
  const text = first.replace(/[*`]/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/\s*\n\s*/g, ' ');
  return text.split('$')[0].slice(0, 400).match(/^.*(?:[。！？]|[.!?](?=\s|$))/)?.[0] ?? short;
}

// Titles and abstracts are strangers' text: a "<" that could open an HTML tag gets a space after it, which leaves formulas intact.
const plain = (v) => (typeof v === 'string' ? v.replace(/<(?=[a-z/!?])/gi, '< ') : Array.isArray(v) ? v.map(plain) : v);

function note(raw, id, code, t) {
  const paper = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, plain(v)]));
  const mine = (s) => !SCRIPT[code] || SCRIPT[code].test(s);
  const ideas = (paper.key_ideas ?? []).filter(Boolean);
  const github = /^https:\/\/github\.com\/[\w./-]+$/.test(paper.github_url ?? '') ? paper.github_url : null;
  const links = [`[arXiv ${id}](https://arxiv.org/abs/${id})`, ...(github ? [`[${t.code}](${github})`] : [])];
  const out = [[paper.published_date, ...links].filter(Boolean).join(' · '), ''];
  if (paper.authors?.length) out.push(`${t.by}: ${paper.authors.join(', ')}`, '');
  const lead = summary(paper, code);
  if (lead) out.push(lead, '');
  if (ideas.length && ideas.every(mine)) out.push(`## ${t.ideas}`, '', ...ideas.map((s) => `- ${s.replace(/\s*\n\s*/g, ' ')}`), '');
  if (paper.analysis_languages?.length) {
    const path = code !== 'en' && paper.analysis_languages.includes(code) ? `/${code}` : '';
    out.push(`[${t.read}](https://hypepaper.app/analyses/${encodeURIComponent(paper.id)}${path}?utm_source=siyuan&utm_medium=plugin&utm_campaign=siyuan-plugin)`, '');
  }
  if (paper.abstract) out.push(`## ${t.abstract}`, '', paper.abstract, '');
  return out.join('\n');
}

async function kernel(url, data) {
  const r = await fetchSyncPost(url, data);
  if (r.code !== 0) throw new Error(`${url}: ${r.msg}`);
  return r.data;
}

module.exports = class HypePaper extends Plugin {
  onload() {
    const lang = (window.siyuan.config.appearance.lang ?? 'en').slice(0, 2);
    this.code = lang === 'zh' ? 'zh-Hans' : lang;
    this.t = TEXT[lang] ?? TEXT.en;
    this.addCommand({ langKey: 'add-paper', langText: this.t.command, hotkey: '', callback: () => this.ask() });
  }

  onLayoutReady() {
    this.addTopBar({ icon: 'iconFile', title: `HypePaper: ${this.t.command}`, position: 'right', callback: () => this.ask() });
  }

  onunload() { this.dialog?.destroy(); }

  async ask() {
    const books = (await kernel('/api/notebook/lsNotebooks', {})).notebooks.filter((b) => !b.closed);
    if (!books.length) return void showMessage(this.t.closed, 6000, 'error');
    const last = await this.loadData('notebook');
    this.dialog?.destroy();
    const dialog = this.dialog = new Dialog({
      title: this.t.command, width: 'min(480px, 92vw)',
      content: `<form class="b3-dialog__content">
<input class="b3-text-field fn__block" placeholder="1706.03762" autocomplete="off"><div class="fn__hr"></div>
<select class="b3-select fn__block"></select><div class="fn__hr"></div>
<div class="b3-label__text"></div><div class="fn__hr--b"></div>
<button type="submit" class="b3-button fn__block"></button></form>`,
    });
    const form = dialog.element.querySelector('form');
    const [input, select, button] = ['input', 'select', 'button'].map((n) => form.querySelector(n));
    // Every text goes in as text, a notebook's name included: never as HTML.
    input.setAttribute('aria-label', this.t.field);
    select.setAttribute('aria-label', this.t.notebook);
    form.querySelector('.b3-label__text').textContent = this.t.sent;
    button.textContent = this.t.add;
    for (const b of books) select.add(new Option(b.name, b.id, false, b.id === last));
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (button.disabled || !input.value.trim()) return;
      button.disabled = true;
      if (await this.add(input.value, select.value)) dialog.destroy();
      button.disabled = false;
    });
    input.focus();
  }

  /** True once the document is open; a message says why not. */
  async add(text, notebook) {
    const fail = (m) => { showMessage(m, 6000, 'error'); return false; };
    const id = arxivId(text);
    if (!id) return fail(this.t.bad);
    try {
      const query = SCRIPT[this.code] ? `?language=${this.code}` : '';
      // Through SiYuan's own kernel: a page on 127.0.0.1 may not read another site's answer.
      const r = await kernel('/api/network/forwardProxy', {
        url: `https://api.hypepaper.app/api/v1/papers/public/${id}${query}`, method: 'GET', timeout: 20000,
        headers: [{ 'User-Agent': 'hypepaper-siyuan/1.0.0' }],
      });
      if (r.status === 404) return fail(this.t.none);
      if (r.status !== 200) throw new Error(`HypePaper answered ${r.status}`);
      const paper = JSON.parse(r.body);
      const name = paper.title.replace(/[\\/:*?"<>|#^[\]]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120).trim() || id;
      // An existing document is opened, never written over.
      const [old] = await kernel('/api/filetree/getIDsByHPath', { notebook, path: `/${name}` }) ?? [];
      const doc = old ?? await kernel('/api/filetree/createDocWithMd', { notebook, path: `/${name}`, markdown: note(paper, id, this.code, this.t) });
      await this.saveData('notebook', notebook);
      if (getFrontend().endsWith('mobile')) openMobileFileById(this.app, doc);
      else openTab({ app: this.app, doc: { id: doc } });
      return true;
    } catch (e) {
      console.error(e);
      return fail(this.t.busy);
    }
  }
};
