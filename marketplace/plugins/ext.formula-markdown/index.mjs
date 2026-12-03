// @batpdf-manifest {"id":"ext.formula-markdown","name":"公式与复杂版面转LaTeX与Markdown","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"支持在页面拖拽框选公式、化学式或复杂表格调用基座AI生成LaTeX代码，同时支持全文或指定页码高精度结构化转换为Markdown并二次精修排版。","capabilities":["区域高DPI框选公式与表格转LaTeX一键复制","全文或选页结构化解析Markdown与公式表格统计","基座AI公式与排版精修及Markdown导出"],"inject":["document","slots","host","ai","commands"],"requirements":["需要本机 Python 3.10+","需要配置本程序基座AI"],"requiredDeps":["python-pdf","base-ai"],"originNote":"该插件的区域公式识别与复杂版面结构化解析思路综合参考开源项目 opendatalab/MinerU、docling-project/docling 与 breezedeus/Pix2Text 实现。","originUrl":"https://github.com/opendatalab/MinerU"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.Code2, r = e.Copy, i = e.Crop, a = e.Download, o = e.Eye, s = e.FileCode2, c = e.RotateCcw, l = e.Settings2, u = e.Sigma, d = e.Sparkles, f = e.Trash2, p = e.X, m = globalThis.__BATPDF_SDK__.React, h = m.Fragment, g = m.useEffect, _ = m.useMemo, v = m.useRef, y = m.useState, b = m.useSyncExternalStore, x = globalThis.__BATPDF_SDK__.ReactDom.createPortal, S = globalThis.__BATPDF_SDK__.jsxRuntime, C = S.Fragment, w = S.jsx, T = S.jsxs;
// src/plugins/updf-ai/aiSharedUi.tsx
function E(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function D(e, t) {
	let n = Math.max(1, t), r = /* @__PURE__ */ new Set();
	for (let t of e.split(/[,，、;；\s]+/)) {
		let e = t.trim();
		if (!e) continue;
		let i = e.match(/^(\d+)\s*[-–~至]\s*(\d+)$/);
		if (i) {
			let e = Math.max(1, Math.min(n, Number.parseInt(i[1], 10))), t = Math.max(1, Math.min(n, Number.parseInt(i[2], 10))), a = Math.min(e, t), o = Math.max(e, t);
			for (let e = a; e <= o; e++) r.add(e);
			continue;
		}
		let a = Number.parseInt(e, 10);
		Number.isFinite(a) && a >= 1 && a <= n && r.add(a);
	}
	return Array.from(r).sort((e, t) => e - t);
}
var O = /（第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页）|\(第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页\)|\[第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页\]|第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页|\(\s*pp?\.?\s*(\d+)(?:\s*[-–~,]\s*(\d+))*\s*\)|\[\s*pp?\.?\s*(\d+)(?:\s*[-–~,]\s*(\d+))*\s*\]|\b(?:pp?\.\s*|p(?=\d))(\d+)(?:\s*[-–~,]\s*\d+)*\b/gi;
function k(e, t, n, r = "txt") {
	if (!e) return [];
	let i = [], a = 0, o = new RegExp(O.source, O.flags), s, c = 0;
	for (; (s = o.exec(e)) !== null;) {
		let o = s.index, l = s[0];
		o > a && i.push(/* @__PURE__ */ w(h, { children: e.slice(a, o) }, `${r}-t-${c++}`));
		let u = l.match(/(\d+)/), d = u ? Number.parseInt(u[1], 10) : NaN;
		if (!(n && Number.isFinite(d) && d >= 1 && (t <= 0 || d <= t))) i.push(/* @__PURE__ */ w(h, { children: l }, `${r}-r-${c++}`));
		else {
			let e = l.match(/(\d+)\s*[-–~至]\s*(\d+)/), t = e ? `第${e[1]}-${e[2]}页` : `第${d}页`;
			i.push(/* @__PURE__ */ w("button", {
				type: "button",
				className: "btn-ghost-sm tabular-nums",
				style: {
					display: "inline-flex",
					alignItems: "center",
					verticalAlign: "baseline",
					height: 19,
					padding: "0 6px",
					margin: "0 2px",
					fontSize: "0.88em",
					fontWeight: 500,
					backgroundColor: "var(--accent-tint)",
					color: "var(--accent)",
					borderRadius: 4
				},
				title: `跳转至第${d}页`,
				onClick: () => n(d),
				children: t
			}, `${r}-p-${c++}`));
		}
		a = o + l.length;
	}
	return a < e.length && i.push(/* @__PURE__ */ w(h, { children: e.slice(a) }, `${r}-e-${c}`)), i;
}
function A(e, t, n, r = "inl") {
	let i = /(`[^`\n]+`|\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^*\n]+?\*)/g, a = [], o = 0, s, c = 0;
	for (; (s = i.exec(e)) !== null;) {
		s.index > o && a.push(...k(e.slice(o, s.index), t, n, `${r}-p-${c++}`));
		let i = s[0];
		i.startsWith("`") && i.endsWith("`") ? a.push(/* @__PURE__ */ w("code", {
			style: {
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
				fontSize: "0.9em",
				padding: "1px 4px",
				borderRadius: 4,
				backgroundColor: "var(--bg-chrome)",
				border: "1px solid var(--border-subtle)"
			},
			children: i.slice(1, -1)
		}, `${r}-c-${c++}`)) : i.startsWith("**") && i.endsWith("**") || i.startsWith("__") && i.endsWith("__") ? a.push(/* @__PURE__ */ w("strong", {
			style: { fontWeight: 600 },
			children: k(i.slice(2, -2), t, n, `${r}-bi-${c}`)
		}, `${r}-b-${c++}`)) : i.startsWith("*") && i.endsWith("*") && a.push(/* @__PURE__ */ w("em", { children: k(i.slice(1, -1), t, n, `${r}-ii-${c}`) }, `${r}-i-${c++}`)), o = s.index + i.length;
	}
	return o < e.length && a.push(...k(e.slice(o), t, n, `${r}-end`)), a;
}
function j({ text: e, maxPage: t = 0, onJumpPage: n }) {
	let r = e.replace(/\r\n?/g, "\n").split("\n"), i = [], a = 0, o = 0;
	for (; a < r.length;) {
		let e = r[a].trim();
		if (!e) {
			a++;
			continue;
		}
		if (e.startsWith("```")) {
			let e = [];
			for (a++; a < r.length && !r[a].trim().startsWith("```");) e.push(r[a]), a++;
			a < r.length && a++, i.push(/* @__PURE__ */ w("pre", {
				style: {
					margin: 0,
					padding: "7px 9px",
					borderRadius: 6,
					backgroundColor: "var(--bg-chrome)",
					border: "1px solid var(--border-subtle)",
					fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
					fontSize: "0.88em",
					lineHeight: 1.45,
					overflowX: "auto",
					whiteSpace: "pre-wrap",
					wordBreak: "break-word"
				},
				children: e.join("\n")
			}, `blk-${o++}`));
			continue;
		}
		if (/^[-*_]{3,}$/.test(e)) {
			i.push(/* @__PURE__ */ w("hr", { style: {
				border: "none",
				borderTop: "1px solid var(--border-subtle)",
				margin: "2px 0"
			} }, `blk-${o++}`)), a++;
			continue;
		}
		let s = e.match(/^(#{1,4})\s+(.+)$/);
		if (s) {
			let e = s[1].length, r = s[2].trim();
			i.push(/* @__PURE__ */ w(e <= 2 ? "h3" : "h4", {
				style: {
					margin: i.length > 0 ? "6px 0 1px" : "0 0 1px",
					fontSize: e <= 2 ? "13.5px" : "13px",
					fontWeight: 600,
					lineHeight: 1.4,
					color: "var(--text-primary)"
				},
				children: A(r, t, n, `hd-${o}`)
			}, `blk-${o++}`)), a++;
			continue;
		}
		let c = e.match(/^\*\*([^*]+)\*\*$/);
		if (c) {
			i.push(/* @__PURE__ */ w("h4", {
				style: {
					margin: i.length > 0 ? "6px 0 1px" : "0 0 1px",
					fontSize: "13px",
					fontWeight: 600,
					lineHeight: 1.4,
					color: "var(--text-primary)"
				},
				children: k(c[1], t, n, `shd-${o}`)
			}, `blk-${o++}`)), a++;
			continue;
		}
		if (e.startsWith(">")) {
			let e = [];
			for (; a < r.length && r[a].trim().startsWith(">");) e.push(r[a].trim().replace(/^>\s?/, "")), a++;
			i.push(/* @__PURE__ */ w("blockquote", {
				style: {
					margin: 0,
					padding: "4px 9px",
					borderLeft: "2px solid var(--border-strong)",
					backgroundColor: "var(--bg-chrome)",
					color: "var(--text-secondary)",
					fontSize: "0.96em",
					lineHeight: 1.5
				},
				children: e.map((e, r) => /* @__PURE__ */ w("div", { children: A(e, t, n, `bq-${o}-${r}`) }, r))
			}, `blk-${o++}`));
			continue;
		}
		if (/^[-*•]\s+/.test(e)) {
			let e = [];
			for (; a < r.length && /^[-*•]\s+/.test(r[a].trim());) e.push(r[a].trim().replace(/^[-*•]\s+/, "")), a++;
			i.push(/* @__PURE__ */ w("ul", {
				style: {
					margin: 0,
					paddingLeft: 18,
					display: "flex",
					flexDirection: "column",
					gap: 3
				},
				children: e.map((e, r) => /* @__PURE__ */ w("li", {
					style: { lineHeight: 1.55 },
					children: A(e, t, n, `ul-${o}-${r}`)
				}, r))
			}, `blk-${o++}`));
			continue;
		}
		if (/^\d+[.)]\s+/.test(e)) {
			let e = [];
			for (; a < r.length && /^\d+[.)]\s+/.test(r[a].trim());) e.push(r[a].trim().replace(/^\d+[.)]\s+/, "")), a++;
			i.push(/* @__PURE__ */ w("ol", {
				style: {
					margin: 0,
					paddingLeft: 18,
					display: "flex",
					flexDirection: "column",
					gap: 3
				},
				children: e.map((e, r) => /* @__PURE__ */ w("li", {
					style: { lineHeight: 1.55 },
					children: A(e, t, n, `ol-${o}-${r}`)
				}, r))
			}, `blk-${o++}`));
			continue;
		}
		let l = [];
		for (; a < r.length;) {
			let e = r[a].trim();
			if (!e || e.startsWith("```") || /^[-*_]{3,}$/.test(e) || /^#{1,4}\s+/.test(e) || /^\*\*([^*]+)\*\*$/.test(e) || e.startsWith(">") || /^[-*•]\s+/.test(e) || /^\d+[.)]\s+/.test(e)) break;
			l.push(e), a++;
		}
		i.push(/* @__PURE__ */ w("p", {
			style: {
				margin: 0,
				lineHeight: 1.6
			},
			children: l.map((e, r) => /* @__PURE__ */ T(h, { children: [r > 0 ? "\n" : null, A(e, t, n, `p-${o}-${r}`)] }, r))
		}, `blk-${o++}`));
	}
	return /* @__PURE__ */ w("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 6,
			fontSize: "var(--text-sm)",
			color: "var(--text-primary)",
			wordBreak: "break-word"
		},
		children: i
	});
}
function M({ ctx: e, role: t, selectedProfileId: n, onSelectProfileId: r }) {
	let i = b((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	if (i.profiles.length === 0) return null;
	let a = e.ai.resolveProfile(t, n || void 0);
	return /* @__PURE__ */ T("div", {
		"data-ai-model-bar": "true",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexShrink: 0
		},
		children: [/* @__PURE__ */ T("select", {
			className: "ai-select",
			"aria-label": "当前使用模型",
			style: {
				height: 27,
				flex: 1,
				minWidth: 0,
				fontSize: "12px",
				padding: "0 6px"
			},
			value: n,
			onChange: (e) => r(e.target.value),
			children: [/* @__PURE__ */ w("option", {
				value: "",
				children: a ? `默认路由 (${a.model})` : "默认路由"
			}), i.profiles.map((e) => /* @__PURE__ */ T("option", {
				value: e.id,
				children: [
					e.name,
					" (",
					e.model,
					")"
				]
			}, e.id))]
		}), /* @__PURE__ */ w("button", {
			type: "button",
			className: "icon-btn-sm",
			title: "配置或测速模型接口",
			"aria-label": "配置或测速模型接口",
			onClick: () => e.ai.openConfigPanel(),
			children: /* @__PURE__ */ w(l, { size: 13 })
		})]
	});
}
// src/plugins/github-suite/formulaMarkdownPlugin.tsx
var N = "ext.formula-markdown", P = "ext.formula-markdown.modal";
async function F(e, t) {
	let n = e.ai;
	if (typeof n.complete == "function") return n.complete(t);
	if (typeof n.completeChat == "function") return n.completeChat(t);
	throw Error("当前环境未检测到基座AI调用接口");
}
async function I(e, t, n) {
	return e.host.runPythonPdfTool({
		action: "formula-markdown-parse",
		inputBytes: t,
		options: n
	});
}
function L(e, t, n) {
	return Math.max(t, Math.min(n, e));
}
function R(e) {
	let t = e.trim();
	return t = t.replace(/^```(?:latex|tex|math)?\s*/i, "").replace(/\s*```$/i, "").trim(), t.startsWith("$$") && t.endsWith("$$") && t.length > 4 || t.startsWith("\\[") && t.endsWith("\\]") && t.length > 4 ? t.slice(2, -2).trim() : t.startsWith("$") && t.endsWith("$") && t.length > 2 ? t.slice(1, -1).trim() : t.startsWith("\\(") && t.endsWith("\\)") && t.length > 4 ? t.slice(2, -2).trim() : t;
}
function z(e) {
	let t = e.replace(/<think\s*>[\s\S]*?<\/think\s*>/gi, "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim(), n = t.match(/\{[\s\S]*\}/);
	if (n) try {
		let e = JSON.parse(n[0]);
		if (typeof e.latex == "string" && e.latex.trim()) return {
			latex: R(e.latex),
			isDisplay: typeof e.isDisplay != "boolean" || e.isDisplay,
			explanation: typeof e.explanation == "string" ? e.explanation.trim() : ""
		};
	} catch {}
	let r = t.match(/\$\$([\s\S]+?)\$\$/);
	if (r) {
		let e = t.replace(r[0], "").trim();
		return {
			latex: r[1].trim(),
			isDisplay: !0,
			explanation: e.slice(0, 400)
		};
	}
	let i = t.match(/\$([^$\n]+)\$/);
	if (i) {
		let e = t.replace(i[0], "").trim();
		return {
			latex: i[1].trim(),
			isDisplay: !1,
			explanation: e.slice(0, 400)
		};
	}
	return {
		latex: R(t),
		isDisplay: !0,
		explanation: ""
	};
}
function B(e) {
	let t = e.match(/\$\$[\s\S]+?\$\$/g) ?? [], n = e.replace(/\$\$[\s\S]+?\$\$/g, "").match(/(?<!\\)\$[^$\n]{1,220}?(?<!\\)\$/g) ?? [], r = e.match(/^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*$/gm) ?? [];
	return {
		formulaCount: t.length + n.length,
		tableCount: r.length
	};
}
function V(e) {
	let t = String(e || "").toLowerCase();
	return t.includes("docling") ? "Docling" : t.includes("marker") ? "Marker" : t.includes("mineru") ? "MinerU" : t.includes("pix2text") ? "Pix2Text" : "PyMuPDF 结构化解析";
}
async function H(e, t, n) {
	let r = e.document.getPdfProxy();
	if (!r) throw Error("未检测到已打开的PDF文档");
	let i = e.document.getSnapshot(), a = await r.getPage(t);
	try {
		let e = (((a.rotate || 0) + i.pageRotationDelta) % 360 + 360) % 360, t = a.getViewport({
			scale: 1,
			rotation: e
		}), r = Math.min(3, 2800 / Math.max(t.width, t.height, 1)), o = a.getViewport({
			scale: r,
			rotation: e
		}), s = document.createElement("canvas");
		s.width = Math.max(1, Math.floor(o.width)), s.height = Math.max(1, Math.floor(o.height));
		let c = s.getContext("2d", { alpha: !1 });
		if (!c) throw Error("无法初始化离屏渲染画布");
		c.fillStyle = "#ffffff", c.fillRect(0, 0, s.width, s.height), await a.render({
			canvasContext: c,
			canvas: s,
			viewport: o,
			background: "rgb(255,255,255)"
		}).promise;
		let l = L(Math.floor(n.x * s.width), 0, s.width - 1), u = L(Math.floor(n.y * s.height), 0, s.height - 1), d = L(Math.ceil(n.width * s.width), 8, s.width - l), f = L(Math.ceil(n.height * s.height), 8, s.height - u), p = document.createElement("canvas");
		p.width = d + 24, p.height = f + 24;
		let m = p.getContext("2d", { alpha: !1 });
		if (!m) throw Error("无法初始化裁切输出画布");
		m.fillStyle = "#ffffff", m.fillRect(0, 0, p.width, p.height), m.drawImage(s, l, u, d, f, 12, 12, d, f);
		let h = await new Promise((e) => {
			p.toBlob((t) => e(t), "image/png");
		});
		if (s.width = 0, s.height = 0, p.width = 0, p.height = 0, !h) throw Error("公式区域PNG编码失败");
		let g = E(new Uint8Array(await h.arrayBuffer()));
		return {
			dataUrl: `data:image/png;base64,${g}`,
			base64Data: g
		};
	} finally {
		a.cleanup();
	}
}
async function U(e, t) {
	try {
		if (await e.host.writeRichClipboard({ text: t })) return !0;
	} catch {}
	try {
		if (typeof navigator < "u" && navigator.clipboard?.writeText) return await navigator.clipboard.writeText(t), !0;
	} catch {}
	return !1;
}
var W = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		snipArmed: !1,
		continuousSnip: !1,
		floatingCardOpen: !1,
		activeSnipId: null,
		snips: [],
		mdResult: null,
		selectedProfileId: "",
		activeModalTab: "snip"
	};
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	notify() {
		for (let e of this.listeners) e();
	}
	getState() {
		return this.state;
	}
	patch(e) {
		this.state = {
			...this.state,
			...e
		}, this.notify();
	}
	addSnip(e) {
		this.state = {
			...this.state,
			snips: [e, ...this.state.snips].slice(0, 30),
			activeSnipId: e.id,
			floatingCardOpen: !0
		}, this.notify();
	}
	updateSnip(e, t) {
		this.state = {
			...this.state,
			snips: this.state.snips.map((n) => n.id === e ? {
				...n,
				...t
			} : n)
		}, this.notify();
	}
	removeSnip(e) {
		let t = this.state.snips.filter((t) => t.id !== e), n = this.state.activeSnipId === e ? t[0]?.id ?? null : this.state.activeSnipId;
		this.state = {
			...this.state,
			snips: t,
			activeSnipId: n,
			floatingCardOpen: n ? this.state.floatingCardOpen : !1
		}, this.notify();
	}
	async recognizeSnipWithAi(e, t) {
		let n = this.state.snips.find((e) => e.id === t);
		if (n) {
			if (!e.ai.isConfigured()) this.updateSnip(t, {
				status: "unconfigured",
				errorMessage: "需要配置本程序基座AI才可识别框选公式图像"
			});
			else {
				this.updateSnip(t, {
					status: "loading",
					errorMessage: void 0
				});
				try {
					let r = z((await F(e, {
						role: "vision",
						profileId: this.state.selectedProfileId || void 0,
						temperature: .1,
						maxTokens: 2048,
						expectJson: !0,
						messages: [{
							role: "system",
							content: "你是数学公式、化学方程式与学术复杂表格OCR专家。请准确识别图片中的内容并输出严格JSON对象 {\"latex\":\"纯LaTeX代码（不要包含外层$或$$）\",\"isDisplay\":true,\"explanation\":\"用一到两句平实中文说明公式或表格的含义，不要使用冒号或破折号\"}。若图片为复杂表格，请在latex字段输出标准LaTeX表格或对齐环境代码。"
						}, {
							role: "user",
							content: [{
								type: "text",
								text: "请识别这张PDF裁切图像中的公式、化学式或复杂表格，返回干净的LaTeX代码与简明中文说明。"
							}, {
								type: "image",
								mimeType: "image/png",
								base64Data: n.base64Data
							}]
						}]
					})).text);
					this.updateSnip(t, {
						latex: r.latex,
						isDisplay: r.isDisplay,
						explanation: r.explanation,
						status: "ready",
						errorMessage: void 0
					});
				} catch (e) {
					this.updateSnip(t, {
						status: "error",
						errorMessage: e instanceof Error ? e.message : "基座AI识别公式失败，请确认当前模型支持视觉输入"
					});
				}
			}
		}
	}
	async captureAndRecognize(e, t, n) {
		let r = e.document.getSnapshot(), i = `snip_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
		this.state.continuousSnip || this.patch({ snipArmed: !1 });
		try {
			let { dataUrl: a, base64Data: o } = await H(e, t, n), s = e.ai.isConfigured();
			this.addSnip({
				id: i,
				fingerprint: r.fingerprint,
				pageNumber: t,
				rect: n,
				previewDataUrl: a,
				base64Data: o,
				latex: "",
				isDisplay: !0,
				explanation: "",
				status: s ? "loading" : "unconfigured",
				errorMessage: s ? void 0 : "需要配置本程序基座AI才可识别框选公式图像",
				createdAt: Date.now()
			}), s && await this.recognizeSnipWithAi(e, i);
		} catch (e) {
			this.addSnip({
				id: i,
				fingerprint: r.fingerprint,
				pageNumber: t,
				rect: n,
				previewDataUrl: "",
				base64Data: "",
				latex: "",
				isDisplay: !0,
				explanation: "",
				status: "error",
				errorMessage: e instanceof Error ? e.message : "裁切页面区域失败",
				createdAt: Date.now()
			});
		}
	}
	dispose() {
		this.listeners.clear();
	}
};
function G({ ctx: e, store: t, info: n }) {
	let r = b((e) => t.subscribe(e), () => t.getState()), i = v(null), a = v(null), [o, s] = y(null);
	if (!r.snipArmed) return null;
	let c = (e, t) => {
		let n = i.current;
		if (!n) return {
			x: 0,
			y: 0
		};
		let r = n.getBoundingClientRect();
		return {
			x: L((e - r.left) / (r.width || 1), 0, 1),
			y: L((t - r.top) / (r.height || 1), 0, 1)
		};
	};
	return /* @__PURE__ */ T("div", {
		ref: i,
		"data-formula-snip-overlay": "true",
		style: {
			position: "absolute",
			inset: 0,
			zIndex: 25,
			cursor: "crosshair",
			backgroundColor: "rgba(15, 23, 42, 0.04)",
			userSelect: "none"
		},
		onPointerDown: (e) => {
			if (e.button !== 0) return;
			e.preventDefault(), e.stopPropagation(), e.currentTarget.setPointerCapture(e.pointerId);
			let t = c(e.clientX, e.clientY);
			a.current = t, s({
				x: t.x,
				y: t.y,
				width: 0,
				height: 0
			});
		},
		onPointerMove: (e) => {
			let t = a.current;
			if (!t) return;
			e.preventDefault();
			let n = c(e.clientX, e.clientY);
			s({
				x: Math.min(t.x, n.x),
				y: Math.min(t.y, n.y),
				width: Math.abs(n.x - t.x),
				height: Math.abs(n.y - t.y)
			});
		},
		onPointerUp: (r) => {
			let i = a.current;
			if (!i) return;
			r.preventDefault(), r.stopPropagation();
			try {
				r.currentTarget.releasePointerCapture(r.pointerId);
			} catch {}
			let o = c(r.clientX, r.clientY), l = {
				x: Math.min(i.x, o.x),
				y: Math.min(i.y, o.y),
				width: Math.abs(o.x - i.x),
				height: Math.abs(o.y - i.y)
			};
			a.current = null, s(null), l.width * n.width >= 12 && l.height * n.height >= 12 && t.captureAndRecognize(e, n.pageNumber, l);
		},
		children: [n.pageNumber === e.document.getSnapshot().currentPage ? /* @__PURE__ */ w("div", {
			style: {
				position: "absolute",
				top: 10,
				left: "50%",
				transform: "translateX(-50%)",
				padding: "4px 12px",
				borderRadius: 999,
				backgroundColor: "var(--accent)",
				color: "var(--accent-fg)",
				fontSize: 12,
				fontWeight: 500,
				pointerEvents: "none",
				boxShadow: "var(--popover-shadow)"
			},
			children: "拖拽框选公式、化学式或复杂表格，按Esc退出框选"
		}) : null, o ? /* @__PURE__ */ w("div", { style: {
			position: "absolute",
			left: `${o.x * 100}%`,
			top: `${o.y * 100}%`,
			width: `${o.width * 100}%`,
			height: `${o.height * 100}%`,
			border: "2px solid #2563eb",
			backgroundColor: "rgba(37, 99, 235, 0.12)",
			borderRadius: 2,
			pointerEvents: "none",
			boxSizing: "border-box"
		} }) : null]
	});
}
function K({ ctx: e, latex: n, compact: i = !1 }) {
	let [a, o] = y(null), s = R(n), c = async (t) => {
		s && await U(e, t === "raw" ? s : t === "block" ? `$$\n${s}\n$$` : `$${s}$`) && (o(t), setTimeout(() => o((e) => e === t ? null : e), 1600));
	}, l = i ? {
		height: 26,
		padding: "0 8px",
		fontSize: 11.5
	} : {
		height: 28,
		padding: "0 10px",
		fontSize: 12
	};
	return /* @__PURE__ */ T("div", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 6,
			flexWrap: "wrap"
		},
		children: [
			/* @__PURE__ */ T("button", {
				type: "button",
				className: "btn-primary-sm",
				style: l,
				disabled: !s,
				onClick: () => void c("raw"),
				children: [w(a === "raw" ? t : r, { size: 12 }), /* @__PURE__ */ w("span", { children: a === "raw" ? "已复制" : "纯LaTeX" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: "btn-secondary-sm",
				style: l,
				disabled: !s,
				onClick: () => void c("block"),
				children: [w(a === "block" ? t : r, { size: 12 }), /* @__PURE__ */ w("span", { children: a === "block" ? "已复制" : "块级 $$...$$" })]
			}),
			/* @__PURE__ */ T("button", {
				type: "button",
				className: "btn-secondary-sm",
				style: l,
				disabled: !s,
				onClick: () => void c("inline"),
				children: [w(a === "inline" ? t : r, { size: 12 }), /* @__PURE__ */ w("span", { children: a === "inline" ? "已复制" : "行内 $...$" })]
			})
		]
	});
}
function q({ ctx: e, store: t }) {
	let n = b((e) => t.subscribe(e), () => t.getState()), r = b((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), a = n.snips.find((e) => e.id === n.activeSnipId) ?? null;
	return !n.floatingCardOpen || !a || r === P || typeof document > "u" ? null : x(/* @__PURE__ */ T("div", {
		"data-formula-result-card": "true",
		style: {
			position: "fixed",
			right: 22,
			bottom: 22,
			width: 440,
			maxWidth: "calc(100vw - 32px)",
			maxHeight: "78vh",
			zIndex: 1180,
			display: "flex",
			flexDirection: "column",
			backgroundColor: "var(--bg-surface)",
			border: "1px solid var(--border-strong)",
			borderRadius: 10,
			boxShadow: "var(--popover-shadow)",
			overflow: "hidden"
		},
		children: [/* @__PURE__ */ T("div", {
			style: {
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 8,
				padding: "8px 10px",
				backgroundColor: "var(--bg-chrome)",
				borderBottom: "1px solid var(--border-subtle)"
			},
			children: [/* @__PURE__ */ T("div", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					fontSize: 12.5,
					fontWeight: 600
				},
				children: [/* @__PURE__ */ w(u, { size: 14 }), /* @__PURE__ */ T("span", { children: [
					"公式识别结果 第",
					a.pageNumber,
					"页"
				] })]
			}), /* @__PURE__ */ T("div", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 4
				},
				children: [/* @__PURE__ */ w("button", {
					type: "button",
					className: "btn-ghost-sm",
					style: {
						height: 24,
						fontSize: 11.5,
						padding: "0 6px"
					},
					onClick: () => {
						t.patch({
							activeModalTab: "snip",
							floatingCardOpen: !1
						}), e.slots.openToolModal(P);
					},
					children: "打开工作台"
				}), /* @__PURE__ */ w("button", {
					type: "button",
					className: "icon-btn-sm",
					title: "关闭浮窗",
					"aria-label": "关闭浮窗",
					onClick: () => t.patch({ floatingCardOpen: !1 }),
					children: /* @__PURE__ */ w(p, { size: 13 })
				})]
			})]
		}), /* @__PURE__ */ T("div", {
			style: {
				padding: 12,
				display: "flex",
				flexDirection: "column",
				gap: 10,
				overflowY: "auto"
			},
			children: [
				a.previewDataUrl ? /* @__PURE__ */ w("div", {
					style: {
						padding: 8,
						borderRadius: 6,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "#ffffff",
						display: "flex",
						justifyContent: "center"
					},
					children: /* @__PURE__ */ w("img", {
						src: a.previewDataUrl,
						alt: "裁切公式预览",
						style: {
							maxWidth: "100%",
							maxHeight: 120,
							objectFit: "contain",
							display: "block"
						}
					})
				}) : null,
				a.status === "loading" ? /* @__PURE__ */ w("div", {
					style: {
						fontSize: 12.5,
						color: "var(--text-secondary)",
						padding: "6px 0"
					},
					children: "正在调用本程序基座AI识别LaTeX代码"
				}) : null,
				a.status === "unconfigured" ? /* @__PURE__ */ T("div", {
					style: {
						padding: 10,
						borderRadius: 6,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 10
					},
					children: [/* @__PURE__ */ w("span", {
						style: {
							fontSize: 12.5,
							color: "var(--text-secondary)"
						},
						children: "需要配置本程序基座AI才可识别框选公式"
					}), /* @__PURE__ */ T("button", {
						type: "button",
						className: "btn-primary-sm",
						onClick: () => e.ai.openConfigPanel(),
						children: [/* @__PURE__ */ w(l, { size: 13 }), /* @__PURE__ */ w("span", { children: "去配置基座AI" })]
					})]
				}) : null,
				a.status === "error" ? /* @__PURE__ */ T("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 8
					},
					children: [/* @__PURE__ */ w("p", {
						className: "form-error-text",
						style: { margin: 0 },
						children: a.errorMessage || "公式识别失败"
					}), /* @__PURE__ */ T("div", {
						style: {
							display: "flex",
							gap: 6
						},
						children: [/* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-secondary-sm",
							onClick: () => void t.recognizeSnipWithAi(e, a.id),
							children: [/* @__PURE__ */ w(c, { size: 12 }), /* @__PURE__ */ w("span", { children: "重新识别" })]
						}), /* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-ghost-sm",
							onClick: () => e.ai.openConfigPanel(),
							children: [/* @__PURE__ */ w(l, { size: 12 }), /* @__PURE__ */ w("span", { children: "检查基座AI配置" })]
						})]
					})]
				}) : null,
				a.status === "ready" ? /* @__PURE__ */ T(C, { children: [
					/* @__PURE__ */ w("textarea", {
						className: "form-input",
						rows: 3,
						"aria-label": "识别出的LaTeX源码",
						value: a.latex,
						onChange: (e) => t.updateSnip(a.id, { latex: e.target.value }),
						style: {
							fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
							fontSize: 12.5,
							lineHeight: 1.5,
							resize: "vertical"
						}
					}),
					a.explanation ? /* @__PURE__ */ w("p", {
						style: {
							margin: 0,
							fontSize: 12,
							lineHeight: 1.55,
							color: "var(--text-secondary)"
						},
						children: a.explanation
					}) : null,
					/* @__PURE__ */ T("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ w(K, {
							ctx: e,
							latex: a.latex,
							compact: !0
						}), /* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 26,
								fontSize: 11.5
							},
							onClick: () => t.patch({
								snipArmed: !0,
								floatingCardOpen: !1
							}),
							children: [/* @__PURE__ */ w(i, { size: 12 }), /* @__PURE__ */ w("span", { children: "继续框选" })]
						})]
					})
				] }) : null
			]
		})]
	}), document.body);
}
function J({ ctx: e, store: u, onClose: p }) {
	let m = b((t) => e.document.subscribe(t), () => e.document.getSnapshot()), h = b((t) => e.ai.subscribe(t), () => e.ai.getSnapshot()), g = b((e) => u.subscribe(e), () => u.getState()), [v, x] = y("current"), [S, C] = y("1-5"), [E, O] = y(!0), [k, A] = y(!1), [N, P] = y(!1), [L, z] = y("edit"), [H, W] = y(!1), [G, q] = y(null), [J, Y] = y(null), X = _(() => g.snips.filter((e) => e.fingerprint === m.fingerprint), [g.snips, m.fingerprint]), Z = X.find((e) => e.id === g.activeSnipId) ?? X[0] ?? null, Q = g.mdResult && g.mdResult.fingerprint === m.fingerprint ? g.mdResult : null, $ = async () => {
		let t = e.document.getRawBytes();
		if (!t) {
			q("未获取到当前PDF原始字节数据");
			return;
		}
		let n = "all", r = `全部${m.pageCount}页`;
		if (v === "current") n = [m.currentPage], r = `第${m.currentPage}页`;
		else if (v === "range") {
			let e = D(S, m.pageCount);
			if (e.length === 0) {
				q("页码范围格式无效，请输入例如1-5或1, 3, 7");
				return;
			}
			n = e, r = `选定${e.length}页`;
		}
		A(!0), q(null), Y(null);
		try {
			let i = await I(e, t, {
				mode: "extract-structured",
				pages: n,
				preferExternalCli: E
			});
			if (!i.ok) {
				q(i.error || "结构化解析失败，请确认本机已安装Python 3.10及以上环境");
				return;
			}
			let a = i.data ?? {}, o = typeof a.markdown == "string" ? a.markdown : "", s = B(o), c = typeof a.formulaCount == "number" ? a.formulaCount : s.formulaCount, l = typeof a.tableCount == "number" ? a.tableCount : s.tableCount;
			u.patch({ mdResult: {
				fingerprint: m.fingerprint,
				markdown: o,
				originalMarkdown: o,
				engineLabel: V(a.engine),
				formulaCount: c,
				tableCount: l,
				pagesLabel: r,
				refined: !1
			} }), Y(`已完成${r}结构化Markdown解析`);
		} catch (e) {
			q(e instanceof Error ? e.message : "调用本地Python解析服务失败");
		} finally {
			A(!1);
		}
	}, ee = async () => {
		if (Q && Q.markdown.trim()) {
			if (!e.ai.isConfigured()) q("精修公式与排版需要配置本程序基座AI");
			else {
				P(!0), q(null), Y(null);
				try {
					let t = Q.markdown.slice(0, 32e3), n = Q.markdown.length > 32e3, r = await F(e, {
						role: "general",
						profileId: g.selectedProfileId || void 0,
						temperature: .1,
						maxTokens: 8192,
						messages: [{
							role: "system",
							content: "你是学术Markdown与LaTeX排版校对专家。请忠实保留原文含义、标题层级、段落与表格数值，将残缺或乱码的数学符号修复为规范LaTeX语法（行内$...$，独立公式$$...$$），修复双栏换行断词，不要删减内容，不要添加额外说明，直接输出精修后的Markdown正文。"
						}, {
							role: "user",
							content: t
						}]
					}), i = n ? `${r.text.trim()}\n\n${Q.markdown.slice(32e3)}` : r.text.trim(), a = B(i);
					u.patch({ mdResult: {
						...Q,
						markdown: i,
						formulaCount: a.formulaCount,
						tableCount: a.tableCount,
						refined: !0
					} }), Y("已完成基座AI公式与排版精修");
				} catch (e) {
					q(e instanceof Error ? e.message : "基座AI精修排版失败");
				} finally {
					P(!1);
				}
			}
		}
	}, te = async () => {
		if (!Q || !Q.markdown.trim()) return;
		let t = (m.fileName || "document").replace(/\.pdf$/i, ""), n = new TextEncoder().encode(Q.markdown);
		await e.host.saveBinaryFile(`${t}_structured.md`, n, [{
			name: "Markdown",
			extensions: ["md"]
		}]) && Y("已导出Markdown文件");
	}, ne = (e, t) => {
		let n = R(e);
		if (!n) return;
		let r = t ? `\n\n$$\n${n}\n$$\n` : ` $${n}$ `, i = Q, a = i ? `${i.markdown}${r}` : r.trim(), o = B(a);
		u.patch({
			activeModalTab: "markdown",
			mdResult: i ? {
				...i,
				markdown: a,
				formulaCount: o.formulaCount,
				tableCount: o.tableCount
			} : {
				fingerprint: m.fingerprint,
				markdown: a,
				originalMarkdown: a,
				engineLabel: "框选公式汇集",
				formulaCount: o.formulaCount,
				tableCount: o.tableCount,
				pagesLabel: `第${m.currentPage}页`,
				refined: !1
			}
		});
	};
	return /* @__PURE__ */ T("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ T("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ T("div", {
					className: "segmented-toggle",
					children: [/* @__PURE__ */ T("button", {
						type: "button",
						className: `segmented-btn${g.activeModalTab === "snip" ? " is-active" : ""}`,
						onClick: () => u.patch({ activeModalTab: "snip" }),
						children: [/* @__PURE__ */ w(i, { size: 13 }), /* @__PURE__ */ w("span", { children: "区域框选公式转LaTeX" })]
					}), /* @__PURE__ */ T("button", {
						type: "button",
						className: `segmented-btn${g.activeModalTab === "markdown" ? " is-active" : ""}`,
						onClick: () => u.patch({ activeModalTab: "markdown" }),
						children: [/* @__PURE__ */ w(s, { size: 13 }), /* @__PURE__ */ w("span", { children: "全文与选页转Markdown" })]
					})]
				}), /* @__PURE__ */ w("div", {
					style: {
						minWidth: 220,
						maxWidth: 320,
						flex: "0 1 280px"
					},
					children: h.isConfigured ? /* @__PURE__ */ w(M, {
						ctx: e,
						role: g.activeModalTab === "snip" ? "vision" : "general",
						selectedProfileId: g.selectedProfileId,
						onSelectProfileId: (e) => u.patch({ selectedProfileId: e })
					}) : /* @__PURE__ */ T("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: {
							width: "100%",
							justifyContent: "center"
						},
						onClick: () => e.ai.openConfigPanel(),
						children: [/* @__PURE__ */ w(l, { size: 13 }), /* @__PURE__ */ w("span", { children: "去配置基座AI" })]
					})
				})]
			}),
			g.activeModalTab === "snip" ? /* @__PURE__ */ T("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ T("div", {
						style: {
							padding: 12,
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ T("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 4
							},
							children: [/* @__PURE__ */ w("span", {
								style: {
									fontSize: 13,
									fontWeight: 600,
									color: "var(--text-primary)"
								},
								children: "高DPI框选页面公式、化学式或复杂表格"
							}), /* @__PURE__ */ w("span", {
								style: {
									fontSize: 12,
									color: "var(--text-muted)"
								},
								children: "框选裁切后发送给本程序基座AI生成LaTeX源码，支持纯源码、块级与行内一键复制"
							})]
						}), /* @__PURE__ */ T("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 10
							},
							children: [/* @__PURE__ */ T("label", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 5,
									fontSize: 12,
									color: "var(--text-secondary)"
								},
								children: [/* @__PURE__ */ w("input", {
									type: "checkbox",
									checked: g.continuousSnip,
									onChange: (e) => u.patch({ continuousSnip: e.target.checked })
								}), /* @__PURE__ */ w("span", { children: "连续框选" })]
							}), /* @__PURE__ */ T("button", {
								type: "button",
								className: "btn-primary-sm",
								onClick: () => {
									u.patch({
										snipArmed: !0,
										floatingCardOpen: !1
									}), p();
								},
								children: [/* @__PURE__ */ w(i, { size: 14 }), /* @__PURE__ */ w("span", { children: "开始框选公式" })]
							})]
						})]
					}),
					h.isConfigured ? null : /* @__PURE__ */ T("div", {
						style: {
							padding: "10px 12px",
							borderRadius: 7,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-surface)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10
						},
						children: [/* @__PURE__ */ w("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: "当前尚未配置本程序基座AI，配置支持视觉理解的模型后即可识别框选公式。"
						}), /* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-primary-sm",
							onClick: () => e.ai.openConfigPanel(),
							children: [/* @__PURE__ */ w(l, { size: 13 }), /* @__PURE__ */ w("span", { children: "去配置基座AI" })]
						})]
					}),
					X.length === 0 ? /* @__PURE__ */ w("div", {
						style: {
							padding: 28,
							textAlign: "center",
							borderRadius: 8,
							border: "1px dashed var(--border-strong)",
							color: "var(--text-muted)",
							fontSize: 13
						},
						children: "尚无框选识别记录。点击上方开始框选公式，或按 Alt+Shift+F 在阅读页直接拖拽框选。"
					}) : /* @__PURE__ */ T("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "190px minmax(0, 1fr)",
							gap: 12,
							minHeight: 280
						},
						children: [/* @__PURE__ */ w("div", {
							style: {
								border: "1px solid var(--border-subtle)",
								borderRadius: 7,
								overflowY: "auto",
								maxHeight: 360,
								backgroundColor: "var(--bg-chrome)",
								padding: 6,
								display: "flex",
								flexDirection: "column",
								gap: 6
							},
							children: X.map((e, t) => /* @__PURE__ */ T("div", {
								role: "button",
								tabIndex: 0,
								onClick: () => u.patch({ activeSnipId: e.id }),
								onKeyDown: (t) => {
									(t.key === "Enter" || t.key === " ") && u.patch({ activeSnipId: e.id });
								},
								style: {
									padding: 6,
									borderRadius: 6,
									border: Z?.id === e.id ? "1.5px solid var(--accent)" : "1px solid var(--border-subtle)",
									backgroundColor: "var(--bg-surface)",
									cursor: "pointer",
									display: "flex",
									flexDirection: "column",
									gap: 4
								},
								children: [/* @__PURE__ */ T("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										fontSize: 11.5,
										color: "var(--text-secondary)"
									},
									children: [/* @__PURE__ */ T("span", {
										className: "tabular-nums",
										children: [
											"#",
											X.length - t,
											" 第",
											e.pageNumber,
											"页"
										]
									}), /* @__PURE__ */ w("button", {
										type: "button",
										className: "icon-btn-sm",
										title: "删除此条记录",
										onClick: (t) => {
											t.stopPropagation(), u.removeSnip(e.id);
										},
										children: /* @__PURE__ */ w(f, { size: 11 })
									})]
								}), e.previewDataUrl ? /* @__PURE__ */ w("img", {
									src: e.previewDataUrl,
									alt: "公式缩略图",
									style: {
										width: "100%",
										height: 44,
										objectFit: "contain",
										backgroundColor: "#ffffff",
										borderRadius: 3
									}
								}) : null]
							}, e.id))
						}), Z ? /* @__PURE__ */ T("div", {
							style: {
								border: "1px solid var(--border-subtle)",
								borderRadius: 7,
								padding: 12,
								backgroundColor: "var(--bg-surface)",
								display: "flex",
								flexDirection: "column",
								gap: 10
							},
							children: [
								Z.previewDataUrl ? /* @__PURE__ */ w("div", {
									style: {
										padding: 8,
										borderRadius: 6,
										backgroundColor: "#ffffff",
										border: "1px solid var(--border-subtle)",
										display: "flex",
										justifyContent: "center"
									},
									children: /* @__PURE__ */ w("img", {
										src: Z.previewDataUrl,
										alt: "当前公式裁切图",
										style: {
											maxWidth: "100%",
											maxHeight: 130,
											objectFit: "contain"
										}
									})
								}) : null,
								Z.status === "loading" ? /* @__PURE__ */ w("p", {
									style: {
										margin: 0,
										fontSize: 12.5,
										color: "var(--text-secondary)"
									},
									children: "正在调用本程序基座AI识别公式"
								}) : null,
								Z.errorMessage ? /* @__PURE__ */ T("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 8
									},
									children: [/* @__PURE__ */ w("span", {
										className: "form-error-text",
										children: Z.errorMessage
									}), /* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-secondary-sm",
										onClick: () => void u.recognizeSnipWithAi(e, Z.id),
										children: [/* @__PURE__ */ w(c, { size: 12 }), /* @__PURE__ */ w("span", { children: "重试识别" })]
									})]
								}) : null,
								/* @__PURE__ */ T("div", {
									className: "form-group",
									style: { margin: 0 },
									children: [/* @__PURE__ */ w("span", {
										className: "form-label",
										children: "LaTeX 源码（可直接微调）"
									}), /* @__PURE__ */ w("textarea", {
										className: "form-input",
										rows: 4,
										value: Z.latex,
										onChange: (e) => u.updateSnip(Z.id, { latex: e.target.value }),
										style: {
											fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
											fontSize: 12.5,
											lineHeight: 1.55
										}
									})]
								}),
								Z.explanation ? /* @__PURE__ */ w("div", {
									style: {
										padding: "8px 10px",
										borderRadius: 6,
										backgroundColor: "var(--bg-chrome)",
										fontSize: 12.5,
										lineHeight: 1.55,
										color: "var(--text-secondary)"
									},
									children: Z.explanation
								}) : null,
								/* @__PURE__ */ T("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 8,
										flexWrap: "wrap"
									},
									children: [/* @__PURE__ */ w(K, {
										ctx: e,
										latex: Z.latex
									}), /* @__PURE__ */ T("div", {
										style: {
											display: "inline-flex",
											gap: 6
										},
										children: [/* @__PURE__ */ w("button", {
											type: "button",
											className: "btn-secondary-sm",
											disabled: !Z.latex.trim(),
											onClick: () => ne(Z.latex, Z.isDisplay),
											children: "追加到Markdown"
										}), /* @__PURE__ */ T("button", {
											type: "button",
											className: "btn-ghost-sm",
											onClick: () => void u.recognizeSnipWithAi(e, Z.id),
											children: [/* @__PURE__ */ w(c, { size: 12 }), /* @__PURE__ */ w("span", { children: "重新识别" })]
										})]
									})]
								})
							]
						}) : null]
					})
				]
			}) : null,
			g.activeModalTab === "markdown" ? /* @__PURE__ */ T("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ T("div", {
						style: {
							padding: 12,
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [/* @__PURE__ */ T("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10,
								flexWrap: "wrap"
							},
							children: [/* @__PURE__ */ T("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [
									/* @__PURE__ */ w("span", {
										className: "form-label",
										style: { margin: 0 },
										children: "解析范围"
									}),
									/* @__PURE__ */ T("div", {
										className: "segmented-toggle",
										children: [
											/* @__PURE__ */ T("button", {
												type: "button",
												className: `segmented-btn${v === "current" ? " is-active" : ""}`,
												onClick: () => x("current"),
												children: [
													"当前第",
													m.currentPage,
													"页"
												]
											}),
											/* @__PURE__ */ w("button", {
												type: "button",
												className: `segmented-btn${v === "range" ? " is-active" : ""}`,
												onClick: () => x("range"),
												children: "指定页码"
											}),
											/* @__PURE__ */ T("button", {
												type: "button",
												className: `segmented-btn${v === "all" ? " is-active" : ""}`,
												onClick: () => x("all"),
												children: [
													"全书",
													m.pageCount,
													"页"
												]
											})
										]
									}),
									v === "range" ? /* @__PURE__ */ w("input", {
										type: "text",
										className: "form-input",
										"aria-label": "指定页码范围",
										placeholder: "如1-5, 8",
										value: S,
										onChange: (e) => C(e.target.value),
										style: {
											width: 120,
											height: 28,
											fontSize: 12
										}
									}) : null
								]
							}), /* @__PURE__ */ T("button", {
								type: "button",
								className: "btn-primary-sm",
								disabled: k,
								onClick: () => void $(),
								children: [/* @__PURE__ */ w(s, { size: 14 }), /* @__PURE__ */ w("span", { children: k ? "正在解析版面与公式" : "解析为Markdown" })]
							})]
						}), /* @__PURE__ */ T("label", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6,
								fontSize: 12,
								color: "var(--text-secondary)",
								cursor: "pointer"
							},
							children: [/* @__PURE__ */ w("input", {
								type: "checkbox",
								checked: E,
								onChange: (e) => O(e.target.checked)
							}), /* @__PURE__ */ w("span", { children: "本机存在 Docling 或 Marker 命令行工具时优先调用，未安装时自动回退至 PyMuPDF 结构化解析" })]
						})]
					}),
					G ? /* @__PURE__ */ T("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ w("span", {
							className: "form-error-text",
							children: G
						}), !h.isConfigured && G.includes("基座AI") ? /* @__PURE__ */ T("button", {
							type: "button",
							className: "btn-primary-sm",
							onClick: () => e.ai.openConfigPanel(),
							children: [/* @__PURE__ */ w(l, { size: 13 }), /* @__PURE__ */ w("span", { children: "去配置基座AI" })]
						}) : null]
					}) : null,
					J ? /* @__PURE__ */ w("p", {
						style: {
							margin: 0,
							fontSize: 12.5,
							color: "var(--success)"
						},
						children: J
					}) : null,
					Q ? /* @__PURE__ */ T("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [
							/* @__PURE__ */ T("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ T("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6,
										flexWrap: "wrap"
									},
									children: [
										/* @__PURE__ */ T("span", {
											style: {
												padding: "2px 8px",
												borderRadius: 999,
												backgroundColor: "var(--accent-tint)",
												border: "1px solid var(--border-strong)",
												fontSize: 11.5,
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: ["引擎 ", Q.engineLabel]
										}),
										/* @__PURE__ */ T("span", {
											className: "tabular-nums",
											style: {
												padding: "2px 8px",
												borderRadius: 999,
												backgroundColor: "var(--bg-chrome)",
												border: "1px solid var(--border-subtle)",
												fontSize: 11.5,
												color: "var(--text-secondary)"
											},
											children: [
												"公式",
												Q.formulaCount,
												"处"
											]
										}),
										/* @__PURE__ */ T("span", {
											className: "tabular-nums",
											style: {
												padding: "2px 8px",
												borderRadius: 999,
												backgroundColor: "var(--bg-chrome)",
												border: "1px solid var(--border-subtle)",
												fontSize: 11.5,
												color: "var(--text-secondary)"
											},
											children: [
												"表格",
												Q.tableCount,
												"张"
											]
										}),
										/* @__PURE__ */ T("span", {
											className: "tabular-nums",
											style: {
												fontSize: 11.5,
												color: "var(--text-muted)"
											},
											children: [
												Q.pagesLabel,
												" 共",
												Q.markdown.length,
												"字符"
											]
										})
									]
								}), /* @__PURE__ */ w("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6
									},
									children: /* @__PURE__ */ T("div", {
										className: "segmented-toggle",
										children: [/* @__PURE__ */ T("button", {
											type: "button",
											className: `segmented-btn${L === "edit" ? " is-active" : ""}`,
											onClick: () => z("edit"),
											children: [/* @__PURE__ */ w(n, { size: 12 }), /* @__PURE__ */ w("span", { children: "编辑源码" })]
										}), /* @__PURE__ */ T("button", {
											type: "button",
											className: `segmented-btn${L === "preview" ? " is-active" : ""}`,
											onClick: () => z("preview"),
											children: [/* @__PURE__ */ w(o, { size: 12 }), /* @__PURE__ */ w("span", { children: "排版预览" })]
										})]
									})
								})]
							}),
							L === "edit" ? /* @__PURE__ */ w("textarea", {
								className: "form-input",
								rows: 14,
								"aria-label": "结构化Markdown输出",
								value: Q.markdown,
								onChange: (e) => {
									let t = e.target.value, n = B(t);
									u.patch({ mdResult: {
										...Q,
										markdown: t,
										formulaCount: n.formulaCount,
										tableCount: n.tableCount
									} });
								},
								style: {
									fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
									fontSize: 12.5,
									lineHeight: 1.55,
									minHeight: 280,
									resize: "vertical"
								}
							}) : /* @__PURE__ */ w("div", {
								style: {
									border: "1px solid var(--border-subtle)",
									borderRadius: 7,
									padding: 14,
									backgroundColor: "var(--bg-surface)",
									maxHeight: 340,
									overflowY: "auto"
								},
								children: /* @__PURE__ */ w(j, {
									text: Q.markdown,
									maxPage: m.pageCount,
									onJumpPage: (t) => e.document.goToPage(t, void 0, { instant: !0 })
								})
							}),
							/* @__PURE__ */ T("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ T("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6,
										flexWrap: "wrap"
									},
									children: [/* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-secondary-sm",
										disabled: N || !Q.markdown.trim(),
										onClick: () => void ee(),
										children: [/* @__PURE__ */ w(d, { size: 13 }), /* @__PURE__ */ w("span", { children: N ? "正在用基座AI精修" : "用基座AI精修公式与排版" })]
									}), Q.refined ? /* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-ghost-sm",
										onClick: () => {
											let e = B(Q.originalMarkdown);
											u.patch({ mdResult: {
												...Q,
												markdown: Q.originalMarkdown,
												formulaCount: e.formulaCount,
												tableCount: e.tableCount,
												refined: !1
											} }), Y("已恢复为解析原稿");
										},
										children: [/* @__PURE__ */ w(c, { size: 12 }), /* @__PURE__ */ w("span", { children: "恢复原稿" })]
									}) : null]
								}), /* @__PURE__ */ T("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-secondary-sm",
										disabled: !Q.markdown.trim(),
										onClick: async () => {
											await U(e, Q.markdown) && (W(!0), setTimeout(() => W(!1), 1600));
										},
										children: [w(H ? t : r, { size: 13 }), /* @__PURE__ */ w("span", { children: H ? "已复制Markdown" : "复制Markdown" })]
									}), /* @__PURE__ */ T("button", {
										type: "button",
										className: "btn-primary-sm",
										disabled: !Q.markdown.trim(),
										onClick: () => void te(),
										children: [/* @__PURE__ */ w(a, { size: 13 }), /* @__PURE__ */ w("span", { children: "保存为.md" })]
									})]
								})]
							})
						]
					}) : /* @__PURE__ */ w("div", {
						style: {
							padding: 28,
							textAlign: "center",
							borderRadius: 8,
							border: "1px dashed var(--border-strong)",
							color: "var(--text-muted)",
							fontSize: 13
						},
						children: "选择页面范围后点击解析为Markdown，可提取标题层级、表格与LaTeX公式，再按需用基座AI二次精修。"
					})
				]
			}) : null,
			/* @__PURE__ */ w("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end"
				},
				children: /* @__PURE__ */ w("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: p,
					children: "关闭"
				})
			})
		]
	});
}
function Y({ ctx: e, store: t }) {
	let n = b((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = b((e) => t.subscribe(e), () => t.getState()), a = b((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId());
	return g(() => {
		if (!r.snipArmed) return;
		let e = (e) => {
			e.key === "Escape" && t.patch({ snipArmed: !1 });
		};
		return window.addEventListener("keydown", e), () => window.removeEventListener("keydown", e);
	}, [r.snipArmed, t]), /* @__PURE__ */ T(C, { children: [/* @__PURE__ */ T("div", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4
		},
		children: [/* @__PURE__ */ T("button", {
			type: "button",
			className: `toolbar-plugin-btn${r.snipArmed ? " is-active" : ""}`,
			disabled: !n.isOpen,
			title: "在页面上框选公式、化学式或复杂表格转LaTeX（快捷键 Alt+Shift+F）",
			onClick: () => t.patch({ snipArmed: !r.snipArmed }),
			children: [/* @__PURE__ */ w(i, { size: 15 }), /* @__PURE__ */ w("span", { children: r.snipArmed ? "退出框选" : "框选公式" })]
		}), /* @__PURE__ */ T("button", {
			type: "button",
			className: `toolbar-plugin-btn${a === P ? " is-active" : ""}`,
			disabled: !n.isOpen,
			title: "打开公式转LaTeX与复杂版面转Markdown工作台",
			onClick: () => e.slots.openToolModal(a === P ? null : P),
			children: [/* @__PURE__ */ w(u, { size: 15 }), /* @__PURE__ */ w("span", { children: "公式转MD" })]
		})]
	}), /* @__PURE__ */ w(q, {
		ctx: e,
		store: t
	})] });
}
var X = {
	name: N,
	inject: [
		"document",
		"slots",
		"host",
		"ai",
		"commands"
	],
	apply(e) {
		let t = new W();
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.formula-markdown.ribbon",
			pluginId: N,
			order: 48,
			placement: "ribbon",
			label: "公式与Markdown",
			render: () => /* @__PURE__ */ w(Y, {
				ctx: e,
				store: t
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.formula-markdown.overlay",
			pluginId: N,
			order: 24,
			render: (n) => /* @__PURE__ */ w(G, {
				ctx: e,
				store: t,
				info: n
			})
		}), e.slots.registerToolModal(e, {
			id: P,
			pluginId: N,
			order: 48,
			title: "公式与复杂版面转LaTeX与Markdown",
			summary: "支持区域框选公式与复杂表格转LaTeX，以及全文或指定页码高精度结构化提取Markdown并用基座AI精修排版。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ w(u, { size: 16 }),
			render: (n) => /* @__PURE__ */ w(J, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem(e, {
			id: "ext.formula-markdown.menu.snip",
			pluginId: N,
			group: "ai",
			order: 22,
			scopes: ["page"],
			label: "框选本页公式转LaTeX",
			onSelect: () => {
				t.patch({
					snipArmed: !0,
					floatingCardOpen: !1
				});
			}
		}), e.commands.register(e, {
			id: "ext.formula-markdown.toggle-snip",
			pluginId: N,
			key: "f",
			alt: !0,
			shift: !0,
			description: "开启或退出框选公式转LaTeX模式",
			handler: () => {
				e.document.getSnapshot().isOpen && t.patch({ snipArmed: !t.getState().snipArmed });
			}
		});
	}
}, Z = X, Q = {
	id: "ext.formula-markdown",
	name: "公式与复杂版面转LaTeX与Markdown",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持在页面拖拽框选公式、化学式或复杂表格调用基座AI生成LaTeX代码，同时支持全文或指定页码高精度结构化转换为Markdown并二次精修排版。",
	capabilities: [
		"区域高DPI框选公式与表格转LaTeX一键复制",
		"全文或选页结构化解析Markdown与公式表格统计",
		"基座AI公式与排版精修及Markdown导出"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai",
		"commands"
	],
	requirements: ["需要本机 Python 3.10+", "需要配置本程序基座AI"],
	requiredDeps: ["python-pdf", "base-ai"],
	originNote: "该插件的区域公式识别与复杂版面结构化解析思路综合参考开源项目 opendatalab/MinerU、docling-project/docling 与 breezedeus/Pix2Text 实现。",
	originUrl: "https://github.com/opendatalab/MinerU",
	source: "marketplace",
	plugin: X
};
export { Q as default, Q as manifest, Z as plugin };
