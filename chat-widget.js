/*
 * HQC · AI 分身 聊天挂件（单文件，无外部依赖 · marked.js 按需 CDN）
 *
 * 使用方式：
 * 1) 在 index.html <head> 加：
 *    <meta name="chat-endpoint" content="https://your-worker.your-account.workers.dev/chat">
 * 2) 在 </body> 之前加：
 *    <script src="./chat-widget.js" defer></script>
 *
 * 端点未配置时会以"演示模式"运行（返回固定占位回复），便于本地预览。
 */
(function () {
  'use strict';

  /* --------------------------- 配置 --------------------------- */
  const META = document.querySelector('meta[name="chat-endpoint"]');
  const ENDPOINT = META && META.content && META.content.trim() ? META.content.trim() : null;
  const STORAGE_KEY = 'hqc-chat-history-v1';
  const AVATAR_GRADIENT = 'linear-gradient(135deg,#00e5ff,#a855f7 55%,#ec4899)';

  const SUGGESTIONS = [
    '基于我的档案 V1，帮我起草 V2 的项目案例章节骨架',
    '综合体制约束，我下 90 天最应做的 3 件事排序',
    '把我的能力包装成一段可用于 LinkedIn 头像位的 About（中英各一版）',
    '起草一封给国内一线大厂 AI 架构师 leader 的破冰邮件',
    '我要接第一个副业单，帮我写一份 5000–15000 元预算的服务方案模板',
    '评估：我该现在跳槽，还是先把 IBM 平台再用 6-12 个月？',
  ];

  /* --------------------------- 样式 --------------------------- */
  const CSS = `
  .hqc-chat-btn {
    position: fixed;
    right: calc(24px + env(safe-area-inset-right));
    bottom: calc(24px + env(safe-area-inset-bottom));
    z-index: 95;
    width: 64px; height: 64px; border-radius: 999px; border: 0; cursor: pointer;
    background: ${AVATAR_GRADIENT};
    box-shadow: 0 10px 40px rgba(168,85,247,.45), 0 0 24px rgba(0,229,255,.35);
    display: flex; align-items: center; justify-content: center;
    color: white; transition: transform .25s ease, box-shadow .25s ease;
  }
  .hqc-chat-btn:hover { transform: translateY(-3px) scale(1.04); box-shadow: 0 14px 60px rgba(168,85,247,.6), 0 0 40px rgba(0,229,255,.55); }
  .hqc-chat-btn::before {
    content:''; position:absolute; inset:-4px; border-radius:999px; border:1.5px solid rgba(0,229,255,.65);
    animation: hqc-pulse 2s ease-out infinite; pointer-events:none;
  }
  @keyframes hqc-pulse { 0%{transform:scale(1);opacity:.65} 100%{transform:scale(1.4);opacity:0} }
  .hqc-chat-btn svg { width: 28px; height: 28px; }
  .hqc-chat-tip {
    position: absolute; right: 76px; top: 50%; transform: translateY(-50%);
    background: rgba(10,13,36,.9); color:#e9ecff; border:1px solid rgba(168,85,247,.4);
    padding: 6px 12px; border-radius: 999px; font-size: 12px; white-space: nowrap;
    opacity: 0; pointer-events: none; transition: opacity .2s ease;
    font-family: 'Inter', 'PingFang SC', sans-serif;
  }
  .hqc-chat-btn:hover .hqc-chat-tip { opacity: 1; }

  .hqc-chat-panel {
    position: fixed;
    right: calc(24px + env(safe-area-inset-right));
    bottom: calc(100px + env(safe-area-inset-bottom));
    z-index: 96;
    width: 420px; height: 640px;
    max-height: calc(100vh - 128px - env(safe-area-inset-top) - env(safe-area-inset-bottom));
    max-width: calc(100vw - 32px - env(safe-area-inset-left) - env(safe-area-inset-right));
    border-radius: 20px; overflow: hidden;
    background: linear-gradient(180deg, rgba(20,25,60,.85), rgba(10,13,36,.85));
    border: 1px solid rgba(168,85,247,.25);
    backdrop-filter: blur(18px) saturate(160%);
    -webkit-backdrop-filter: blur(18px) saturate(160%);
    box-shadow: 0 40px 100px -20px rgba(0,0,0,.7), 0 0 40px rgba(168,85,247,.2);
    display: none; flex-direction: column;
    color: #e9ecff; font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
    opacity: 0; transform: translateY(12px) scale(.98);
    transition: opacity .28s ease, transform .28s ease;
  }
  .hqc-chat-panel.open { display: flex; opacity: 1; transform: none; }
  @media (max-width: 520px) {
    .hqc-chat-panel { right: 8px; left: 8px; bottom: 92px; width: auto; height: calc(100vh - 108px); }
  }

  .hqc-chat-header {
    display:flex; align-items:center; gap:12px; padding: 14px 16px;
    border-bottom: 1px solid rgba(255,255,255,.06);
    background: linear-gradient(180deg, rgba(255,255,255,.04), transparent);
  }
  .hqc-chat-avatar {
    width: 36px; height: 36px; border-radius: 999px; background: ${AVATAR_GRADIENT};
    display:flex; align-items:center; justify-content:center; font-weight:700; color:#050614;
    box-shadow: 0 0 18px rgba(0,229,255,.4);
  }
  .hqc-chat-title { flex:1; }
  .hqc-chat-title .n { font-weight: 700; font-size: 14px; }
  .hqc-chat-title .s { font-size: 11px; color: #9aa4de; font-family: 'JetBrains Mono', monospace; letter-spacing:.05em; }
  .hqc-chat-actions { display:flex; gap: 8px; }
  .hqc-chat-icon-btn {
    background: transparent; border: 1px solid rgba(255,255,255,.08); color:#c8d0ff;
    width: 30px; height: 30px; border-radius: 8px; cursor: pointer; display:flex; align-items:center; justify-content:center;
    transition: all .2s;
  }
  .hqc-chat-icon-btn:hover { background: rgba(0,229,255,.1); border-color: rgba(0,229,255,.4); color:#fff; }
  .hqc-chat-icon-btn svg { width: 14px; height: 14px; }

  .hqc-chat-body {
    flex:1; overflow-y: auto; padding: 16px;
    scroll-behavior: smooth;
  }
  .hqc-chat-body::-webkit-scrollbar { width: 6px; }
  .hqc-chat-body::-webkit-scrollbar-thumb { background: rgba(168,85,247,.4); border-radius: 4px; }

  .hqc-msg { margin-bottom: 14px; display: flex; gap: 10px; animation: hqc-fade .35s ease; }
  @keyframes hqc-fade { from { opacity:0; transform: translateY(6px); } to { opacity:1; transform:none; } }
  .hqc-msg.user { flex-direction: row-reverse; }
  .hqc-msg-avatar {
    width: 28px; height: 28px; border-radius: 999px; flex-shrink: 0;
    display:flex; align-items:center; justify-content:center; font-size: 11px; font-weight: 700;
  }
  .hqc-msg.user .hqc-msg-avatar { background: linear-gradient(135deg,#00e5ff,#5b6bff); color: #050614; }
  .hqc-msg.assistant .hqc-msg-avatar { background: ${AVATAR_GRADIENT}; color: #050614; }
  .hqc-msg-content {
    padding: 10px 14px; border-radius: 14px; font-size: 14px; line-height: 1.6;
    max-width: 78%; word-wrap: break-word;
  }
  .hqc-msg.user .hqc-msg-content {
    background: linear-gradient(135deg, rgba(0,229,255,.22), rgba(91,107,255,.18));
    border: 1px solid rgba(0,229,255,.35);
    border-top-right-radius: 4px;
  }
  .hqc-msg.assistant .hqc-msg-content {
    background: rgba(255,255,255,.04);
    border: 1px solid rgba(168,85,247,.2);
    border-top-left-radius: 4px;
  }
  .hqc-msg-content p { margin: 0 0 8px; }
  .hqc-msg-content p:last-child { margin-bottom: 0; }
  .hqc-msg-content ul, .hqc-msg-content ol { margin: 6px 0 6px 20px; }
  .hqc-msg-content li { margin-bottom: 4px; }
  .hqc-msg-content code {
    background: rgba(0,0,0,.4); padding: 2px 6px; border-radius: 4px;
    font-family: 'JetBrains Mono', monospace; font-size: 12.5px; color: #ffd6e8;
  }
  .hqc-msg-content pre {
    background: rgba(0,0,0,.5); padding: 12px; border-radius: 8px;
    overflow-x: auto; margin: 8px 0; border: 1px solid rgba(255,255,255,.06);
  }
  .hqc-msg-content pre code { background: transparent; padding: 0; color: #cbe1ff; }
  .hqc-msg-content strong { color: #fff; font-weight: 700; }
  .hqc-msg-content a { color: #00e5ff; text-decoration: none; border-bottom: 1px dotted rgba(0,229,255,.4); }
  .hqc-msg-content h1, .hqc-msg-content h2, .hqc-msg-content h3 { margin: 8px 0 6px; color: #fff; }
  .hqc-msg-content h3 { font-size: 15px; }
  .hqc-msg-content h2 { font-size: 16px; }
  .hqc-msg-content blockquote {
    border-left: 3px solid rgba(168,85,247,.5); padding-left: 10px; color: #b8c0e8; margin: 8px 0;
  }
  .hqc-msg.assistant .hqc-msg-content .copy-btn {
    display: inline-flex; align-items: center; gap: 4px; margin-top: 6px;
    background: rgba(0,229,255,.08); border: 1px solid rgba(0,229,255,.3);
    color: #c8f7ff; padding: 3px 10px; border-radius: 999px;
    font-size: 11px; cursor: pointer; transition: all .2s;
  }
  .hqc-msg.assistant .hqc-msg-content .copy-btn:hover { background: rgba(0,229,255,.2); color: #fff; }

  .hqc-typing { display: inline-flex; gap: 4px; padding: 4px 0; }
  .hqc-typing span {
    width: 6px; height: 6px; border-radius: 999px; background: #a855f7;
    animation: hqc-dot 1.2s infinite ease-in-out both;
  }
  .hqc-typing span:nth-child(2) { animation-delay: .15s; }
  .hqc-typing span:nth-child(3) { animation-delay: .3s; }
  @keyframes hqc-dot { 0%,80%,100% { opacity: .2; transform: scale(.8); } 40% { opacity: 1; transform: scale(1); } }

  .hqc-suggest {
    padding: 6px 16px 12px; display: flex; flex-wrap: wrap; gap: 6px;
    border-top: 1px solid rgba(255,255,255,.05);
  }
  .hqc-suggest-chip {
    background: rgba(168,85,247,.1); border: 1px solid rgba(168,85,247,.25);
    color: #e6d6ff; padding: 6px 10px; border-radius: 999px;
    font-size: 12px; cursor: pointer; transition: all .2s;
    line-height: 1.3;
  }
  .hqc-suggest-chip:hover { background: rgba(0,229,255,.15); border-color: rgba(0,229,255,.4); color: #fff; }

  .hqc-chat-input-wrap {
    padding: 12px 14px; border-top: 1px solid rgba(255,255,255,.06);
    display: flex; align-items: flex-end; gap: 10px;
    background: rgba(10,13,36,.6);
  }
  .hqc-chat-input {
    flex: 1; resize: none; max-height: 120px; min-height: 40px;
    background: rgba(255,255,255,.04); border: 1px solid rgba(255,255,255,.1);
    border-radius: 12px; padding: 10px 14px; color: #e9ecff; font-size: 14px;
    font-family: inherit; line-height: 1.5; outline: none;
    transition: border-color .2s ease, box-shadow .2s ease;
  }
  .hqc-chat-input:focus { border-color: rgba(0,229,255,.5); box-shadow: 0 0 0 3px rgba(0,229,255,.1); }
  .hqc-chat-input::placeholder { color: #6b7399; }
  .hqc-chat-send {
    flex-shrink: 0; width: 40px; height: 40px; border-radius: 12px;
    background: ${AVATAR_GRADIENT}; border: 0; cursor: pointer;
    display:flex; align-items:center; justify-content:center; color:#050614;
    box-shadow: 0 6px 20px rgba(168,85,247,.35);
    transition: transform .2s;
  }
  .hqc-chat-send:hover:not(:disabled) { transform: translateY(-1px) scale(1.04); }
  .hqc-chat-send:disabled { opacity: .5; cursor: not-allowed; }
  .hqc-chat-send svg { width: 18px; height: 18px; }

  .hqc-chat-footer {
    padding: 6px 16px; border-top: 1px solid rgba(255,255,255,.04);
    font-size: 10px; color: #6b7399; text-align: center;
    font-family: 'JetBrains Mono', monospace; letter-spacing: .05em;
  }
  .hqc-chat-footer .status-dot {
    display: inline-block; width: 6px; height: 6px; border-radius: 999px;
    background: #84ff8f; margin-right: 4px; box-shadow: 0 0 6px #84ff8f;
    vertical-align: middle;
  }
  .hqc-chat-footer .status-dot.demo { background: #ec4899; box-shadow: 0 0 6px #ec4899; }

  /* Voice mode toggle in header */
  .hqc-voice-toggle {
    position: relative;
  }
  .hqc-voice-toggle.on {
    background: linear-gradient(135deg, rgba(0,229,255,.25), rgba(168,85,247,.2));
    border-color: rgba(0,229,255,.5) !important;
    color: #00e5ff !important;
    box-shadow: 0 0 12px rgba(0,229,255,.35);
  }

  /* Mic button */
  .hqc-mic-btn {
    flex-shrink: 0; width: 40px; height: 40px; border-radius: 12px;
    background: rgba(255,255,255,.05); border: 1px solid rgba(255,255,255,.1);
    cursor: pointer; color: #e9ecff;
    display:flex; align-items:center; justify-content:center;
    transition: transform .18s ease, background .2s ease, border-color .2s ease, box-shadow .2s ease;
    position: relative;
  }
  .hqc-mic-btn:hover:not(:disabled) { border-color: rgba(0,229,255,.4); background: rgba(0,229,255,.08); }
  .hqc-mic-btn svg { width: 18px; height: 18px; }
  .hqc-mic-btn.recording {
    background: linear-gradient(135deg, rgba(236,72,153,.4), rgba(168,85,247,.3));
    border-color: rgba(236,72,153,.65); color: #fff;
    box-shadow: 0 0 20px rgba(236,72,153,.55), 0 0 0 6px rgba(236,72,153,.12);
  }
  .hqc-mic-btn.recording::after {
    content: ''; position: absolute; inset: -6px; border-radius: 14px;
    border: 1.5px solid rgba(236,72,153,.7);
    animation: hqc-mic-pulse 1.4s ease-out infinite;
  }
  @keyframes hqc-mic-pulse { 0%{transform:scale(1);opacity:.9} 100%{transform:scale(1.35);opacity:0} }
  .hqc-mic-btn:disabled { opacity: .35; cursor: not-allowed; }

  /* Voice recording overlay + waveform */
  .hqc-voice-overlay {
    position: absolute; inset: 0; z-index: 5;
    background: radial-gradient(circle at 50% 55%, rgba(236,72,153,.22), transparent 60%),
                linear-gradient(180deg, rgba(10,13,36,.88), rgba(10,13,36,.95));
    backdrop-filter: blur(14px);
    display: none; flex-direction: column; align-items: center; justify-content: center;
    padding: 30px; text-align: center;
  }
  .hqc-voice-overlay.active { display: flex; animation: hqc-fade .28s ease; }
  .hqc-voice-title { font-size: 15px; font-weight: 600; color: #fff; margin-bottom: 6px; }
  .hqc-voice-sub { font-size: 12px; color: #9aa4de; font-family: 'JetBrains Mono', monospace; letter-spacing: .05em; margin-bottom: 22px; }
  .hqc-voice-transcript {
    min-height: 44px; max-height: 120px; overflow-y: auto;
    font-size: 15px; line-height: 1.5; color: #e9ecff;
    background: rgba(255,255,255,.04); border: 1px solid rgba(0,229,255,.25);
    border-radius: 14px; padding: 10px 14px; margin-bottom: 20px;
    width: 100%; max-width: 320px;
  }
  .hqc-voice-transcript:empty::before { content: '开始说话…'; color: #6b7399; }

  /* Waveform bars */
  .hqc-wave {
    display: flex; align-items: center; justify-content: center; gap: 4px;
    height: 60px; margin-bottom: 22px;
  }
  .hqc-wave .bar {
    width: 4px; height: 8px; border-radius: 999px;
    background: linear-gradient(180deg, #00e5ff, #a855f7);
    transition: height .08s ease-out;
    box-shadow: 0 0 8px rgba(0,229,255,.4);
  }

  .hqc-voice-controls { display: flex; gap: 10px; }
  .hqc-voice-btn {
    padding: 8px 18px; border-radius: 999px; font-size: 13px; font-weight: 600;
    cursor: pointer; border: 0; transition: transform .18s ease, box-shadow .2s ease;
    font-family: inherit;
  }
  .hqc-voice-btn.primary {
    background: ${AVATAR_GRADIENT}; color: #050614;
    box-shadow: 0 6px 18px rgba(0,229,255,.35);
  }
  .hqc-voice-btn.primary:hover { transform: translateY(-2px); }
  .hqc-voice-btn.ghost {
    background: rgba(255,255,255,.05); color: #c8d0ff; border: 1px solid rgba(255,255,255,.15);
  }
  .hqc-voice-btn.ghost:hover { background: rgba(255,255,255,.1); }

  /* AI speaking indicator on assistant message */
  .hqc-msg.speaking .hqc-msg-avatar {
    box-shadow: 0 0 0 3px rgba(0,229,255,.25), 0 0 18px rgba(0,229,255,.6);
    animation: hqc-speak 1.1s ease-in-out infinite;
  }
  @keyframes hqc-speak {
    0%,100% { transform: scale(1); }
    50% { transform: scale(1.08); }
  }
  `;

  /* --------------------------- 极简 markdown 渲染 --------------------------- */
  // 支持：**bold** / `code` / 三反引号代码块 / - / 1. / #标题 / >引用 / [text](url) / 段落
  function escapeHtml(s) {
    return s.replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
  }
  function renderMarkdown(md) {
    if (!md) return '';
    // Extract code blocks first (protect from other processing)
    const codeBlocks = [];
    md = md.replace(/```([\s\S]*?)```/g, (m, code) => {
      codeBlocks.push('<pre><code>' + escapeHtml(code.replace(/^\n/, '')) + '</code></pre>');
      return ' CODE' + (codeBlocks.length - 1) + ' ';
    });

    let html = escapeHtml(md);

    // Headings
    html = html.replace(/^### (.*)$/gm, '<h3>$1</h3>');
    html = html.replace(/^## (.*)$/gm, '<h2>$1</h2>');
    html = html.replace(/^# (.*)$/gm, '<h2>$1</h2>');

    // Blockquote
    html = html.replace(/^&gt; (.*)$/gm, '<blockquote>$1</blockquote>');

    // Bold and inline code
    html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    html = html.replace(/`([^`\n]+)`/g, '<code>$1</code>');

    // Links
    html = html.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>');

    // Lists — very lightweight: consecutive lines starting with - or *
    html = html.replace(/((?:^[-*] .+\n?)+)/gm, (block) => {
      const items = block.trim().split('\n').map(l => l.replace(/^[-*] /, '')).map(t => `<li>${t}</li>`).join('');
      return `<ul>${items}</ul>`;
    });
    html = html.replace(/((?:^\d+\. .+\n?)+)/gm, (block) => {
      const items = block.trim().split('\n').map(l => l.replace(/^\d+\. /, '')).map(t => `<li>${t}</li>`).join('');
      return `<ol>${items}</ol>`;
    });

    // Paragraphs — split by blank lines
    const parts = html.split(/\n{2,}/).map(p => {
      const trimmed = p.trim();
      if (!trimmed) return '';
      if (/^<(h[1-6]|ul|ol|pre|blockquote)/.test(trimmed)) return trimmed;
      return '<p>' + trimmed.replace(/\n/g, '<br>') + '</p>';
    });
    html = parts.join('');

    // Restore code blocks
    html = html.replace(/ CODE(\d+) /g, (m, i) => codeBlocks[+i]);

    return html;
  }

  /* --------------------------- DOM 构建 --------------------------- */
  function buildDOM() {
    const style = document.createElement('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    const btn = document.createElement('button');
    btn.className = 'hqc-chat-btn';
    btn.setAttribute('aria-label', '打开 AI 分身对话');
    btn.innerHTML = `
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        <circle cx="9" cy="10" r="1" fill="currentColor"/>
        <circle cx="15" cy="10" r="1" fill="currentColor"/>
      </svg>
      <span class="hqc-chat-tip">问 AI 分身</span>
    `;
    document.body.appendChild(btn);

    const panel = document.createElement('div');
    panel.className = 'hqc-chat-panel';
    panel.innerHTML = `
      <div class="hqc-chat-header">
        <div class="hqc-chat-avatar">HQ</div>
        <div class="hqc-chat-title">
          <div class="n">HQC · AI 分身</div>
          <div class="s">Backed by Claude · Live</div>
        </div>
        <div class="hqc-chat-actions">
          <button class="hqc-chat-icon-btn hqc-voice-toggle" data-action="voice-mode" title="语音播报开关（AI 说话）">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 5L6 9H2v6h4l5 4V5z"/>
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>
            </svg>
          </button>
          <button class="hqc-chat-icon-btn" data-action="clear" title="清空对话">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m3 0v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/></svg>
          </button>
          <button class="hqc-chat-icon-btn" data-action="close" title="关闭">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
      </div>
      <div class="hqc-chat-body" id="hqc-chat-body"></div>
      <div class="hqc-suggest" id="hqc-suggest"></div>
      <div class="hqc-chat-input-wrap">
        <button class="hqc-mic-btn" id="hqc-mic-btn" aria-label="按住/点击说话">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
            <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            <path d="M12 19v4"/>
            <path d="M8 23h8"/>
          </svg>
        </button>
        <textarea class="hqc-chat-input" id="hqc-chat-input" placeholder="问点什么…（Enter 发送 · 麦克风语音）" rows="1"></textarea>
        <button class="hqc-chat-send" id="hqc-chat-send" aria-label="发送">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
            <path d="M5 12h14M13 5l7 7-7 7"/>
          </svg>
        </button>
      </div>
      <div class="hqc-voice-overlay" id="hqc-voice-overlay">
        <div class="hqc-voice-title">正在聆听…</div>
        <div class="hqc-voice-sub">Speak · Chrome / Edge / Android best</div>
        <div class="hqc-wave" id="hqc-wave">
          ${Array.from({length: 20}).map(() => '<div class="bar"></div>').join('')}
        </div>
        <div class="hqc-voice-transcript" id="hqc-voice-transcript"></div>
        <div class="hqc-voice-controls">
          <button class="hqc-voice-btn primary" data-action="voice-send">发送</button>
          <button class="hqc-voice-btn ghost" data-action="voice-cancel">取消</button>
        </div>
      </div>
      <div class="hqc-chat-footer">
        <span class="status-dot ${ENDPOINT ? '' : 'demo'}"></span>
        ${ENDPOINT ? '已连接 · ' + new URL(ENDPOINT).hostname : '演示模式 · 未配置 endpoint'}
      </div>
    `;
    document.body.appendChild(panel);
    return { btn, panel };
  }

  /* --------------------------- 状态与持久化 --------------------------- */
  let history = [];
  let streaming = false;

  function loadHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) history = JSON.parse(raw);
    } catch (e) { history = []; }
  }
  function saveHistory() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(history.slice(-40))); } catch (e) {}
  }

  /* --------------------------- 渲染 --------------------------- */
  function renderAllMessages() {
    const body = document.getElementById('hqc-chat-body');
    body.innerHTML = '';
    if (history.length === 0) {
      body.innerHTML = `
        <div class="hqc-msg assistant">
          <div class="hqc-msg-avatar">HQ</div>
          <div class="hqc-msg-content">
            <p>你好，我是您档案的 <strong>AI 分身</strong>——我加载了您的 V1 主档案和《职业与独立化决策深度分析》的全文。</p>
            <p>您可以直接问我：</p>
            <ul>
              <li>档案里任何内容的解释</li>
              <li>基于档案的建议、评估、方案</li>
              <li>起草简历/邮件/方案/文章</li>
              <li>为下一版档案（V2、V3…）起草更新段落，我给内容您复制回主档案</li>
            </ul>
            <p>下方是几个建议起点 ↓</p>
          </div>
        </div>
      `;
    } else {
      history.forEach(m => appendMessageDOM(m.role, m.content, false));
    }
    renderSuggestions();
    scrollToBottom();
  }

  function renderSuggestions() {
    const wrap = document.getElementById('hqc-suggest');
    if (history.length > 2) { wrap.style.display = 'none'; return; }
    wrap.style.display = 'flex';
    wrap.innerHTML = '';
    SUGGESTIONS.forEach(text => {
      const chip = document.createElement('button');
      chip.className = 'hqc-suggest-chip';
      chip.textContent = text;
      chip.addEventListener('click', () => send(text));
      wrap.appendChild(chip);
    });
  }

  function appendMessageDOM(role, content, animate = true) {
    const body = document.getElementById('hqc-chat-body');
    const el = document.createElement('div');
    el.className = 'hqc-msg ' + role;
    const avatar = role === 'user' ? 'YOU' : 'HQ';
    const html = role === 'assistant' ? renderMarkdown(content) : escapeHtml(content).replace(/\n/g, '<br>');
    el.innerHTML = `
      <div class="hqc-msg-avatar">${avatar}</div>
      <div class="hqc-msg-content">${html}</div>
    `;
    if (!animate) el.style.animation = 'none';
    body.appendChild(el);
    scrollToBottom();
    return el;
  }

  function scrollToBottom() {
    const body = document.getElementById('hqc-chat-body');
    if (body) body.scrollTop = body.scrollHeight;
  }

  /* --------------------------- 网络：SSE 流式 --------------------------- */
  async function callBackend(messages, onDelta) {
    if (!ENDPOINT) {
      // Demo mode: canned response with delay to simulate streaming
      const canned = '（演示模式）您好，我看到您还没配置聊天后端。请参考 `website/worker/README.md` 部署一个 Cloudflare Worker，配好 `<meta name="chat-endpoint">` 后我就能真正接入您的档案回答问题了。\n\n**关于您刚问的**："' + messages[messages.length-1].content + '"——请先完成部署，我就能基于真实档案给答复。';
      for (const ch of canned) {
        await new Promise(r => setTimeout(r, 12));
        onDelta(ch);
      }
      return;
    }

    const resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages })
    });

    if (!resp.ok) {
      const text = await resp.text();
      throw new Error(`HTTP ${resp.status}: ${text.slice(0, 200)}`);
    }

    const reader = resp.body.getReader();
    const decoder = new TextDecoder('utf-8');
    let buffer = '';
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split('\n\n');
      buffer = events.pop() || '';
      for (const evt of events) {
        const lines = evt.split('\n');
        let dataLine = lines.find(l => l.startsWith('data: '));
        if (!dataLine) continue;
        const raw = dataLine.slice(6).trim();
        if (raw === '[DONE]') return;
        try {
          const parsed = JSON.parse(raw);
          // Anthropic SSE: content_block_delta / text_delta
          if (parsed.type === 'content_block_delta' && parsed.delta && parsed.delta.type === 'text_delta') {
            onDelta(parsed.delta.text);
          }
          // Simple worker fallback: { text: "..." } chunks
          else if (typeof parsed.text === 'string') {
            onDelta(parsed.text);
          }
          // Anthropic error event
          else if (parsed.type === 'error' && parsed.error) {
            throw new Error(parsed.error.message || 'Anthropic error');
          }
        } catch (e) {
          if (e.message && e.message.includes('Anthropic')) throw e;
          // ignore parse errors
        }
      }
    }
  }

  /* --------------------------- 语音：STT + TTS + 波形 --------------------------- */
  const SR_CTOR = window.SpeechRecognition || window.webkitSpeechRecognition;
  const TTS_AVAILABLE = 'speechSynthesis' in window;
  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;

  let voiceMode = false;                 // AI 是否自动朗读回复
  let recognition = null;                // 当前 SpeechRecognition 实例
  let recording = false;
  let liveTranscript = '';               // 用户当前说话的完整文本
  let audioCtx = null, analyser = null, micStream = null, waveRAF = null;
  let currentUtterance = null;           // 当前正在朗读的 TTS 对象
  let voiceModeLoaded = false;

  function loadVoiceMode() {
    try {
      voiceMode = localStorage.getItem('hqc-voice-mode') === '1';
    } catch (e) { voiceMode = false; }
    voiceModeLoaded = true;
    reflectVoiceMode();
  }
  function saveVoiceMode() {
    try { localStorage.setItem('hqc-voice-mode', voiceMode ? '1' : '0'); } catch (e) {}
  }
  function reflectVoiceMode() {
    const btn = document.querySelector('[data-action="voice-mode"]');
    if (btn) btn.classList.toggle('on', voiceMode);
  }

  /* 选择最合适的中文 TTS 音色 */
  function pickChineseVoice() {
    if (!TTS_AVAILABLE) return null;
    const voices = speechSynthesis.getVoices() || [];
    // Priority order: zh-CN > zh > any voice with "Chinese" in name
    const prefs = [
      v => v.lang === 'zh-CN' && /premium|enhanced|natural/i.test(v.name),
      v => v.lang === 'zh-CN',
      v => v.lang && v.lang.startsWith('zh-CN'),
      v => v.lang && v.lang.startsWith('zh'),
      v => /Chinese|Mandarin|Ting|Sinji|Yaoyao|Kangkang|Huihui/i.test(v.name),
    ];
    for (const p of prefs) {
      const found = voices.find(p);
      if (found) return found;
    }
    return voices[0] || null;
  }

  /* 朗读一段文字（Tier 1：浏览器 speechSynthesis） */
  function speak(text) {
    if (!TTS_AVAILABLE || !text) return;
    // Interrupt any ongoing speech
    stopSpeaking();

    // Strip markdown for cleaner speech
    const clean = text
      .replace(/```[\s\S]*?```/g, ' ')       // code blocks
      .replace(/`([^`]+)`/g, '$1')            // inline code
      .replace(/\*\*([^*]+)\*\*/g, '$1')     // bold
      .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // links keep text
      .replace(/^#+\s*/gm, '')               // heading markers
      .replace(/^[-*]\s+/gm, '')              // list markers
      .replace(/^\d+\.\s+/gm, '')             // ordered list markers
      .replace(/\n{2,}/g, '。')
      .replace(/\n/g, ' ')
      .trim();

    if (!clean) return;

    const u = new SpeechSynthesisUtterance(clean);
    const v = pickChineseVoice();
    if (v) u.voice = v;
    u.lang = (v && v.lang) || 'zh-CN';
    u.rate = 1.02;
    u.pitch = 1.0;
    u.volume = 1.0;

    currentUtterance = u;

    // Mark the latest assistant message as speaking
    const msgs = document.querySelectorAll('.hqc-msg.assistant');
    const last = msgs[msgs.length - 1];
    if (last) last.classList.add('speaking');

    u.onend = () => {
      currentUtterance = null;
      if (last) last.classList.remove('speaking');
    };
    u.onerror = () => {
      currentUtterance = null;
      if (last) last.classList.remove('speaking');
    };

    speechSynthesis.speak(u);
  }

  function stopSpeaking() {
    if (TTS_AVAILABLE && speechSynthesis.speaking) {
      speechSynthesis.cancel();
    }
    document.querySelectorAll('.hqc-msg.speaking').forEach(el => el.classList.remove('speaking'));
    currentUtterance = null;
  }

  /* 麦克风波形可视化（Web Audio API 实时电平） */
  async function startWaveform() {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return;
    try {
      micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (e) {
      return; // 用户拒绝麦克风也没关系，SR 用其自己的通道
    }
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const src = audioCtx.createMediaStreamSource(micStream);
    analyser = audioCtx.createAnalyser();
    analyser.fftSize = 128;
    src.connect(analyser);
    const buf = new Uint8Array(analyser.frequencyBinCount);
    const bars = document.querySelectorAll('#hqc-wave .bar');
    const barCount = bars.length;

    function tick() {
      if (!analyser) return;
      analyser.getByteFrequencyData(buf);
      const step = Math.floor(buf.length / barCount);
      for (let i = 0; i < barCount; i++) {
        const v = buf[i * step] || 0;
        const h = 6 + (v / 255) * 46;
        bars[i].style.height = h + 'px';
      }
      waveRAF = requestAnimationFrame(tick);
    }
    tick();
  }

  function stopWaveform() {
    if (waveRAF) { cancelAnimationFrame(waveRAF); waveRAF = null; }
    if (analyser) { analyser.disconnect(); analyser = null; }
    if (audioCtx) { audioCtx.close().catch(()=>{}); audioCtx = null; }
    if (micStream) { micStream.getTracks().forEach(t => t.stop()); micStream = null; }
    document.querySelectorAll('#hqc-wave .bar').forEach(b => b.style.height = '8px');
  }

  /* 开始录音（语音识别） */
  function startRecording() {
    if (recording) return;
    if (!SR_CTOR) {
      const iosNote = isIOS ? '\n\niOS Safari 支持有限，Tier 2 升级后将用云端 STT 兜底。' : '';
      alert('此浏览器不支持语音识别，建议使用 Chrome / Edge / Android Chrome。' + iosNote);
      return;
    }

    recognition = new SR_CTOR();
    recognition.lang = 'zh-CN';
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    liveTranscript = '';
    const transcriptEl = document.getElementById('hqc-voice-transcript');
    if (transcriptEl) transcriptEl.textContent = '';

    recognition.onresult = (e) => {
      let interim = '', final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const r = e.results[i];
        if (r.isFinal) final += r[0].transcript;
        else interim += r[0].transcript;
      }
      if (final) liveTranscript += final;
      if (transcriptEl) {
        transcriptEl.textContent = liveTranscript + (interim ? ' ' + interim : '');
        transcriptEl.scrollTop = transcriptEl.scrollHeight;
      }
    };

    recognition.onerror = (e) => {
      console.warn('SR error:', e.error);
      if (e.error === 'not-allowed' || e.error === 'service-not-allowed') {
        alert('麦克风权限被拒绝，请到浏览器地址栏左侧的锁图标中允许麦克风。');
        stopRecording(false);
      }
    };

    recognition.onend = () => {
      // Auto-restart if still in recording state (some browsers auto-stop after silence)
      if (recording) {
        try { recognition.start(); } catch (e) {}
      }
    };

    try {
      recognition.start();
    } catch (e) {
      console.warn(e);
    }

    recording = true;
    // Stop any AI speech when user starts talking (basic "barge-in")
    stopSpeaking();

    document.getElementById('hqc-mic-btn').classList.add('recording');
    document.getElementById('hqc-voice-overlay').classList.add('active');
    startWaveform();
  }

  /* 结束录音，返回识别结果 */
  function stopRecording(shouldSend) {
    if (!recording) return;
    recording = false;
    if (recognition) {
      try { recognition.stop(); } catch (e) {}
      recognition = null;
    }
    document.getElementById('hqc-mic-btn').classList.remove('recording');
    document.getElementById('hqc-voice-overlay').classList.remove('active');
    stopWaveform();

    const text = liveTranscript.trim();
    liveTranscript = '';

    if (shouldSend && text) {
      send(text);
    } else if (text) {
      // 把识别结果放回输入框，让用户可以编辑
      const input = document.getElementById('hqc-chat-input');
      input.value = (input.value ? input.value + ' ' : '') + text;
      input.dispatchEvent(new Event('input'));
      input.focus();
    }
  }

  function toggleRecording() {
    if (recording) stopRecording(true);
    else startRecording();
  }

  /* --------------------------- 发送 --------------------------- */
  async function send(text) {
    if (streaming) return;
    const trimmed = text.trim();
    if (!trimmed) return;

    // Push user message
    history.push({ role: 'user', content: trimmed });
    if (history.length === 1) document.getElementById('hqc-chat-body').innerHTML = '';
    appendMessageDOM('user', trimmed);
    saveHistory();
    renderSuggestions();

    // Placeholder for assistant
    streaming = true;
    document.getElementById('hqc-chat-send').disabled = true;
    const body = document.getElementById('hqc-chat-body');
    const el = document.createElement('div');
    el.className = 'hqc-msg assistant';
    el.innerHTML = `
      <div class="hqc-msg-avatar">HQ</div>
      <div class="hqc-msg-content"><div class="hqc-typing"><span></span><span></span><span></span></div></div>
    `;
    body.appendChild(el);
    scrollToBottom();
    const contentEl = el.querySelector('.hqc-msg-content');

    let full = '';
    let started = false;
    try {
      await callBackend(history.map(m => ({role: m.role, content: m.content})), (delta) => {
        if (!started) { contentEl.innerHTML = ''; started = true; }
        full += delta;
        contentEl.innerHTML = renderMarkdown(full);
        scrollToBottom();
      });
      if (!full) {
        contentEl.innerHTML = '<p>（未收到内容，请检查 Worker 日志。）</p>';
      }
      history.push({ role: 'assistant', content: full });
      saveHistory();

      // If voice mode is on, speak the reply
      if (voiceMode && full) speak(full);
    } catch (err) {
      contentEl.innerHTML = `<p style="color:#ff9aa8;"><strong>请求失败</strong>：${escapeHtml(err.message || String(err))}</p><p style="font-size:12px;color:#8b95d2;">请检查 Cloudflare Worker 日志、API key 配置、CORS 设置。</p>`;
    } finally {
      streaming = false;
      document.getElementById('hqc-chat-send').disabled = false;
      document.getElementById('hqc-chat-input').focus();
    }
  }

  /* --------------------------- 初始化 --------------------------- */
  function init() {
    const { btn, panel } = buildDOM();
    loadHistory();
    renderAllMessages();

    btn.addEventListener('click', () => {
      panel.classList.toggle('open');
      if (panel.classList.contains('open')) {
        setTimeout(() => document.getElementById('hqc-chat-input').focus(), 100);
      }
    });

    panel.addEventListener('click', e => {
      const action = e.target.closest('[data-action]');
      if (!action) return;
      const a = action.dataset.action;
      if (a === 'close') { panel.classList.remove('open'); stopSpeaking(); }
      else if (a === 'clear') {
        if (confirm('清空对话历史？')) {
          history = [];
          saveHistory();
          renderAllMessages();
        }
      }
      else if (a === 'voice-mode') {
        voiceMode = !voiceMode;
        saveVoiceMode();
        reflectVoiceMode();
        if (!voiceMode) stopSpeaking();
      }
      else if (a === 'voice-send') { stopRecording(true); }
      else if (a === 'voice-cancel') { stopRecording(false); }
    });

    // Load voice mode preference
    loadVoiceMode();
    // Some browsers need a tick to populate voices
    if (TTS_AVAILABLE && speechSynthesis.getVoices().length === 0) {
      speechSynthesis.addEventListener('voiceschanged', () => { /* voices ready */ }, { once: true });
    }

    // Mic button
    const micBtn = document.getElementById('hqc-mic-btn');
    if (micBtn) {
      if (!SR_CTOR) {
        micBtn.title = isIOS
          ? 'iOS Safari 语音识别支持有限 · Tier 2 升级云端 STT 后完全可用'
          : '此浏览器不支持语音识别，请用 Chrome/Edge';
      }
      micBtn.addEventListener('click', () => {
        if (!SR_CTOR) {
          alert(isIOS
            ? 'iOS Safari 的浏览器语音识别当前不稳定。Tier 2 升级后会用云端 STT 完全解决——现在您依然可以打字对话，AI 语音播报仍可用。'
            : '当前浏览器不支持语音识别。建议在 Chrome / Edge 中使用。');
          return;
        }
        toggleRecording();
      });
    }

    const input = document.getElementById('hqc-chat-input');
    const sendBtn = document.getElementById('hqc-chat-send');

    input.addEventListener('input', () => {
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 120) + 'px';
    });
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        const v = input.value;
        input.value = '';
        input.style.height = 'auto';
        send(v);
      }
    });
    sendBtn.addEventListener('click', () => {
      const v = input.value;
      input.value = '';
      input.style.height = 'auto';
      send(v);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
