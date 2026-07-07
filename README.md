<div align="center">

# Richard Chen · Personal Site

**陳宏强 · Hong Qiang Chen · chenhongqiang**
Generative AI Global Solutions Architect

`Claude` `Three.js` `GSAP` `tsParticles` `Tailwind` `Cloudflare Workers`

---

**Live Site**: [https://chenhongqiang2025.github.io/chenhongqianggenaihub](https://chenhongqiang2025.github.io/chenhongqianggenaihub)

</div>

## About

个人品牌站与 AI 驱动的知识库门户。

- **Hero**：Three.js 3D 神经网络 · tsParticles 交互粒子 · GSAP 滚动动画
- **Skills**：3D 技能星图 · 能力矩阵 · 技术栈标签云
- **Constraints Diagnosis**：三层结构性约束的可视化诊断
- **AI 分身**：内置的对话挂件——右下角悬浮按钮，可**语音输入**、**语音播报**、打断插话（barge-in），基于个人档案回答问题
- **移动端 & iOS Safari**：全面适配 safe-area / 触摸目标 / 优雅降级

## Tech Stack

| Layer | Stack |
|---|---|
| Frontend | HTML5, Tailwind CSS (Play CDN), Vanilla JavaScript |
| 3D & Motion | Three.js r160, GSAP 3.12 + ScrollTrigger, tsParticles 2.12 |
| Fonts | Inter, JetBrains Mono (Google Fonts) |
| Voice | Web Speech API (SpeechRecognition + speechSynthesis) |
| Backend | Cloudflare Workers · Anthropic Claude (deployed separately, code not public) |
| Deployment | GitHub Pages |

## Structure

```
.
├── index.html          Main page
├── chat-widget.js      Floating AI chat + voice widget
├── favicon.svg         Site icon
├── robots.txt          Crawler policy
├── LICENSE             All Rights Reserved © 2026 Richard Chen
└── README.md           This file
```

## Local Preview

```bash
# Python 3
python -m http.server 8080
# then open http://localhost:8080

# or Node
npx serve .
```

## Copyright

**© 2026 Richard Chen (陳宏强 · Hong Qiang Chen · chenhongqiang). All Rights Reserved.**

This work is licensed under a proprietary "All Rights Reserved" license.
See [LICENSE](./LICENSE) for full terms.

Any references to third-party organizations (IBM, Huawei, etc.) are personal
professional references and do not constitute endorsement or affiliation.

## Contact

- GitHub: [@chenhongqiang2025](https://github.com/chenhongqiang2025)
- Site: [chenhongqiang2025.github.io](https://chenhongqiang2025.github.io/chenhongqianggenaihub)

---

<div align="center">

Built with care in Dalian, China · 大连 · 2026

</div>
