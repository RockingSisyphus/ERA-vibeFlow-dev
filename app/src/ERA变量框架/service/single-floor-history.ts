/**
 * 单层模式的前文列表。只在展开时读取原生聊天，旧楼以纯文本展示。
 * 分支使用记录位置与当前候选核对后交给酒馆创建。
 */
import { stripEraTechnicalBlocks } from './technical-block-syntax';
import { currentTavernContext } from './tavern-browser-host';

const pageSize = 30;

/** 按需读取当前聊天；旧楼只呈现纯文本，分支交给酒馆的原生命令。 */
export class SingleFloorHistory {
  readonly element: HTMLDetailsElement;
  private readonly list: HTMLElement;
  private readonly status: HTMLElement;
  private readonly earlier: HTMLButtonElement;
  private limit = pageSize;
  private busy = false;
  private visibleId = -1;

  /** 创建折叠与翻页控件，只在展开时读取历史，避免打开长聊天就渲染旧楼。 */
  constructor(private readonly document: Document) {
    this.element = document.createElement('details');
    this.element.className = 'era-single-floor-history';
    const summary = document.createElement('summary');
    summary.textContent = '回看前文';
    this.list = document.createElement('div');
    this.list.className = 'era-history-messages';
    this.status = document.createElement('div');
    this.status.setAttribute('role', 'status');
    this.earlier = this.button('查看更早的消息');
    this.earlier.onclick = () => {
      this.limit += pageSize;
      this.render();
    };
    this.element.append(summary, this.earlier, this.list, this.status);
    this.element.ontoggle = () => {
      if (this.element.open) this.render();
      else {
        this.limit = pageSize;
        this.list.replaceChildren();
        this.status.textContent = '';
      }
    };
  }

  private button(label: string) {
    const button = this.document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    return button;
  }

  reset() {
    this.element.open = false;
    this.limit = pageSize;
    this.list.replaceChildren();
    this.status.textContent = '';
  }

  /** 将控件挂在聊天区之前，避免回看入口挤占末楼在原生滚动区内的位置。 */
  update(chat: Element, visibleId: number, refresh: boolean) {
    const changed = visibleId !== this.visibleId;
    this.visibleId = visibleId;
    if (chat.previousElementSibling !== this.element) chat.before(this.element);
    this.element.hidden = currentTavernContext().chat.length <= (visibleId < 0 ? 0 : 1);
    if (this.element.open && (changed || refresh)) this.render();
  }

  /** 显示当前页的剧情纯文本，分支前核对原消息，避免切换聊天后引用同号旧楼。 */
  private render() {
    const chatId = SillyTavern.getCurrentChatId();
    const messages = currentTavernContext().chat;
    const start = Math.max(0, messages.length - this.limit);
    const fragment = this.document.createDocumentFragment();
    this.earlier.hidden = start === 0;
    this.earlier.disabled = this.busy;
    for (let id = start; id < messages.length; id++) {
      const message = messages[id];
      if (id === this.visibleId || message.is_system) continue;
      const row = this.document.createElement('article');
      const heading = this.document.createElement('header');
      const label = this.document.createElement('strong');
      label.textContent = `#${id} · ${message.name}`;
      const branch = this.button('从这里分支');
      branch.title = `创建并打开保留到 #${id} 的新聊天`;
      branch.disabled = this.busy;
      const swipe = message.swipe_id;
      const source = message.mes;
      branch.onclick = async () => {
        if (this.busy) return;
        const target = currentTavernContext().chat[id];
        if (
          SillyTavern.getCurrentChatId() !== chatId ||
          target !== message ||
          target.swipe_id !== swipe ||
          target.mes !== source
        ) {
          this.render();
          this.status.textContent = '消息已经变化，请核对后再分支。';
          return;
        }
        this.busy = true;
        this.status.textContent = '正在创建分支…';
        this.render();
        try {
          const name = await triggerSlash(`/branch-create ${id}`);
          if (!name) throw new Error('酒馆未返回新分支名称。');
          this.reset();
        } catch (error) {
          if (this.element.isConnected && SillyTavern.getCurrentChatId() === chatId) {
            this.status.textContent = `创建分支失败：${error instanceof Error ? error.message : String(error)}`;
          }
        } finally {
          this.busy = false;
          if (this.element.isConnected && this.element.open) this.render();
        }
      };
      const story = this.document.createElement('div');
      story.textContent = stripEraTechnicalBlocks(message.mes).trim();
      heading.append(label, branch);
      row.append(heading, story);
      fragment.append(row);
    }
    if (!fragment.childElementCount) fragment.append('这段历史里没有可显示的前文。');
    this.list.replaceChildren(fragment);
  }
}
