// @batpdf-manifest {"id":"ext.ai-translate","name":"AI划词与整页翻译","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"支持8语种与三种译文风格，提供双语对照、可编辑原文翻译、术语解释、识图译页与历史记录导出。","capabilities":["8语种与三种译文风格切换","划词术语解释与整页识图翻译","本篇翻译历史记录与Markdown导出"],"inject":["document","slots","annotations","ai","host"],"requirements":["需要配置本程序基座AI"],"requiredDeps":["base-ai"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.BookMarked, n = e.BookmarkPlus, r = e.Check, i = e.Copy, a = e.Download, o = e.FileText, s = e.History, c = e.Image, l = e.Languages, u = e.Settings2, d = e.Square, f = e.Trash2, p = globalThis.__BATPDF_SDK__.React, m = p.Fragment, h = p.useState, g = p.useSyncExternalStore, _ = globalThis.__BATPDF_SDK__.jsxRuntime, v = _.Fragment, y = _.jsx, b = _.jsxs;
// src/plugins/updf-ai/aiSharedUi.tsx
function x(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function S(e) {
	if (!e) return "";
	let t = e.replace(/\r\n?/g, "\n").replace(/\u00a0/g, " ").replace(/\ufb01/g, "fi").replace(/\ufb02/g, "fl").replace(/\ufb00/g, "ff").replace(/\ufb03/g, "ffi").replace(/\ufb04/g, "ffl");
	t = t.replace(/([A-Za-z]{2,})-\s*\n\s*([a-z]{2,})/g, "$1$2");
	let n = t.split("\n").map((e) => e.replace(/[ \t]+/g, " ").trim()).filter((e) => !e || !(/^Downloaded from https?:\/\//i.test(e) || /^This content downloaded from /i.test(e) || /^All use subject to https?:\/\//i.test(e))), r = [];
	for (let e of n) {
		if (!e) {
			r.length > 0 && r[r.length - 1] !== "" && r.push("");
			continue;
		}
		let t = r[r.length - 1], n = /^(?:#{1,6}\s|[-*•]\s|\d+[.)]\s|>\s|Table\s+\d+|Figure\s+\d+|表\s*\d+|图\s*\d+)/i.test(e);
		if (!t || t === "" || n) {
			r.push(e);
			continue;
		}
		let i = /[.!?。！？；;:：”")）\]]$/.test(t), a = t.length < 48 && /^[A-Z0-9一二三四五六七八九十#]/.test(t);
		if (!i && !a) {
			let n = /[A-Za-z0-9,;]$/.test(t) && /^[A-Za-z0-9(]/.test(e);
			r[r.length - 1] = n ? `${t} ${e}` : `${t}${e}`;
		} else r.push(e);
	}
	return r.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}
var C = /（第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页）|\(第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页\)|\[第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页\]|第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页|\(\s*pp?\.?\s*(\d+)(?:\s*[-–~,]\s*(\d+))*\s*\)|\[\s*pp?\.?\s*(\d+)(?:\s*[-–~,]\s*(\d+))*\s*\]|\b(?:pp?\.\s*|p(?=\d))(\d+)(?:\s*[-–~,]\s*\d+)*\b/gi;
function w(e, t, n, r = "txt") {
	if (!e) return [];
	let i = [], a = 0, o = new RegExp(C.source, C.flags), s, c = 0;
	for (; (s = o.exec(e)) !== null;) {
		let o = s.index, l = s[0];
		o > a && i.push(/* @__PURE__ */ y(m, { children: e.slice(a, o) }, `${r}-t-${c++}`));
		let u = l.match(/(\d+)/), d = u ? Number.parseInt(u[1], 10) : NaN;
		if (!(n && Number.isFinite(d) && d >= 1 && (t <= 0 || d <= t))) i.push(/* @__PURE__ */ y(m, { children: l }, `${r}-r-${c++}`));
		else {
			let e = l.match(/(\d+)\s*[-–~至]\s*(\d+)/), t = e ? `第${e[1]}-${e[2]}页` : `第${d}页`;
			i.push(/* @__PURE__ */ y("button", {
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
	return a < e.length && i.push(/* @__PURE__ */ y(m, { children: e.slice(a) }, `${r}-e-${c}`)), i;
}
function T(e, t, n, r = "inl") {
	let i = /(`[^`\n]+`|\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^*\n]+?\*)/g, a = [], o = 0, s, c = 0;
	for (; (s = i.exec(e)) !== null;) {
		s.index > o && a.push(...w(e.slice(o, s.index), t, n, `${r}-p-${c++}`));
		let i = s[0];
		i.startsWith("`") && i.endsWith("`") ? a.push(/* @__PURE__ */ y("code", {
			style: {
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
				fontSize: "0.9em",
				padding: "1px 4px",
				borderRadius: 4,
				backgroundColor: "var(--bg-chrome)",
				border: "1px solid var(--border-subtle)"
			},
			children: i.slice(1, -1)
		}, `${r}-c-${c++}`)) : i.startsWith("**") && i.endsWith("**") || i.startsWith("__") && i.endsWith("__") ? a.push(/* @__PURE__ */ y("strong", {
			style: { fontWeight: 600 },
			children: w(i.slice(2, -2), t, n, `${r}-bi-${c}`)
		}, `${r}-b-${c++}`)) : i.startsWith("*") && i.endsWith("*") && a.push(/* @__PURE__ */ y("em", { children: w(i.slice(1, -1), t, n, `${r}-ii-${c}`) }, `${r}-i-${c++}`)), o = s.index + i.length;
	}
	return o < e.length && a.push(...w(e.slice(o), t, n, `${r}-end`)), a;
}
function E({ text: e, maxPage: t = 0, onJumpPage: n }) {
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
			a < r.length && a++, i.push(/* @__PURE__ */ y("pre", {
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
			i.push(/* @__PURE__ */ y("hr", { style: {
				border: "none",
				borderTop: "1px solid var(--border-subtle)",
				margin: "2px 0"
			} }, `blk-${o++}`)), a++;
			continue;
		}
		let s = e.match(/^(#{1,4})\s+(.+)$/);
		if (s) {
			let e = s[1].length, r = s[2].trim();
			i.push(/* @__PURE__ */ y(e <= 2 ? "h3" : "h4", {
				style: {
					margin: i.length > 0 ? "6px 0 1px" : "0 0 1px",
					fontSize: e <= 2 ? "13.5px" : "13px",
					fontWeight: 600,
					lineHeight: 1.4,
					color: "var(--text-primary)"
				},
				children: T(r, t, n, `hd-${o}`)
			}, `blk-${o++}`)), a++;
			continue;
		}
		let c = e.match(/^\*\*([^*]+)\*\*$/);
		if (c) {
			i.push(/* @__PURE__ */ y("h4", {
				style: {
					margin: i.length > 0 ? "6px 0 1px" : "0 0 1px",
					fontSize: "13px",
					fontWeight: 600,
					lineHeight: 1.4,
					color: "var(--text-primary)"
				},
				children: w(c[1], t, n, `shd-${o}`)
			}, `blk-${o++}`)), a++;
			continue;
		}
		if (e.startsWith(">")) {
			let e = [];
			for (; a < r.length && r[a].trim().startsWith(">");) e.push(r[a].trim().replace(/^>\s?/, "")), a++;
			i.push(/* @__PURE__ */ y("blockquote", {
				style: {
					margin: 0,
					padding: "4px 9px",
					borderLeft: "2px solid var(--border-strong)",
					backgroundColor: "var(--bg-chrome)",
					color: "var(--text-secondary)",
					fontSize: "0.96em",
					lineHeight: 1.5
				},
				children: e.map((e, r) => /* @__PURE__ */ y("div", { children: T(e, t, n, `bq-${o}-${r}`) }, r))
			}, `blk-${o++}`));
			continue;
		}
		if (/^[-*•]\s+/.test(e)) {
			let e = [];
			for (; a < r.length && /^[-*•]\s+/.test(r[a].trim());) e.push(r[a].trim().replace(/^[-*•]\s+/, "")), a++;
			i.push(/* @__PURE__ */ y("ul", {
				style: {
					margin: 0,
					paddingLeft: 18,
					display: "flex",
					flexDirection: "column",
					gap: 3
				},
				children: e.map((e, r) => /* @__PURE__ */ y("li", {
					style: { lineHeight: 1.55 },
					children: T(e, t, n, `ul-${o}-${r}`)
				}, r))
			}, `blk-${o++}`));
			continue;
		}
		if (/^\d+[.)]\s+/.test(e)) {
			let e = [];
			for (; a < r.length && /^\d+[.)]\s+/.test(r[a].trim());) e.push(r[a].trim().replace(/^\d+[.)]\s+/, "")), a++;
			i.push(/* @__PURE__ */ y("ol", {
				style: {
					margin: 0,
					paddingLeft: 18,
					display: "flex",
					flexDirection: "column",
					gap: 3
				},
				children: e.map((e, r) => /* @__PURE__ */ y("li", {
					style: { lineHeight: 1.55 },
					children: T(e, t, n, `ol-${o}-${r}`)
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
		i.push(/* @__PURE__ */ y("p", {
			style: {
				margin: 0,
				lineHeight: 1.6
			},
			children: l.map((e, r) => /* @__PURE__ */ b(m, { children: [r > 0 ? "\n" : null, T(e, t, n, `p-${o}-${r}`)] }, r))
		}, `blk-${o++}`));
	}
	return /* @__PURE__ */ y("div", {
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
function D({ ctx: e, role: t, selectedProfileId: n, onSelectProfileId: r }) {
	let i = g((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	if (i.profiles.length === 0) return null;
	let a = e.ai.resolveProfile(t, n || void 0);
	return /* @__PURE__ */ b("div", {
		"data-ai-model-bar": "true",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexShrink: 0
		},
		children: [/* @__PURE__ */ b("select", {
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
			children: [/* @__PURE__ */ y("option", {
				value: "",
				children: a ? `默认路由 (${a.model})` : "默认路由"
			}), i.profiles.map((e) => /* @__PURE__ */ b("option", {
				value: e.id,
				children: [
					e.name,
					" (",
					e.model,
					")"
				]
			}, e.id))]
		}), /* @__PURE__ */ y("button", {
			type: "button",
			className: "icon-btn-sm",
			title: "配置或测速模型接口",
			"aria-label": "配置或测速模型接口",
			onClick: () => e.ai.openConfigPanel(),
			children: /* @__PURE__ */ y(u, { size: 13 })
		})]
	});
}
// src/plugins/updf-ai/aiTranslatePlugin.tsx
var O = [
	"简体中文",
	"繁體中文",
	"English",
	"日本語",
	"한국어",
	"Français",
	"Deutsch",
	"Español"
], k = [
	"学术严谨",
	"自然流畅",
	"双语逐段对照"
], A = "batpdf.aiTranslate.history.", j = 20;
function M(e, t = 12e3) {
	let n = e.trim();
	return n.length <= t ? n : `${n.slice(0, t)}\n\n本页文字较长，后续内容已截断。`;
}
function N(e) {
	let t = new Date(e);
	return `${t.getFullYear()}年${String(t.getMonth() + 1).padStart(2, "0")}月${String(t.getDate()).padStart(2, "0")}日 ${String(t.getHours()).padStart(2, "0")}时${String(t.getMinutes()).padStart(2, "0")}分`;
}
function P(e, t, n) {
	let r = n ? "PDF整页文献" : "学术与技术文献选段";
	return t === "双语逐段对照" ? `你是专业的${r}双语翻译助手。请采用双语逐段对照格式将原文译为${e}。按自然段落或句子切分，每一段先原样保留原文段落，下一行输出对应的${e}译文，段与段之间保留空行。严禁添加多余编号或寒暄，若译文为中文严禁使用任何冒号或破折号。` : `你是专业的${r}翻译助手。请将用户给出的原文准确译为${e}。${t === "学术严谨" ? "风格要求学术严谨、概念准确、句式克制规范，忠实保留论证逻辑。" : "风格要求自然流畅、通顺易懂，贴合目标语言表达习惯。"}直接输出译文内容，不要附带额外寒暄，若译文为中文严禁使用任何冒号或破折号。`;
}
var F = class {
	state = {
		selectedProfileId: "",
		targetLang: "简体中文",
		styleMode: "学术严谨",
		activeMode: "translate",
		quote: "",
		quotePageNumber: null,
		quoteRects: void 0,
		quoteResult: "",
		quoteLoading: !1,
		quoteError: null,
		pageResult: "",
		pageResultNumber: null,
		pageLoading: !1,
		pageError: null
	};
	historyCache = /* @__PURE__ */ new Map();
	historyVersion = 0;
	quoteController = null;
	pageController = null;
	listeners = /* @__PURE__ */ new Set();
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getSnapshot() {
		return this.state;
	}
	getHistoryVersion() {
		return this.historyVersion;
	}
	notify() {
		for (let e of this.listeners) e();
	}
	setState(e) {
		this.state = {
			...this.state,
			...e
		}, this.notify();
	}
	abortQuote() {
		this.quoteController &&= (this.quoteController.abort(), null);
	}
	abortPage() {
		this.pageController &&= (this.pageController.abort(), null);
	}
	dispose() {
		this.abortQuote(), this.abortPage(), this.historyCache.clear(), this.listeners.clear();
	}
	getHistory(e, t) {
		let n = t || "default", r = this.historyCache.get(n);
		if (r) return r;
		try {
			let t = e.host.readStorage(`${A}${n}`);
			if (t) {
				let e = JSON.parse(t);
				if (Array.isArray(e)) {
					let t = e.filter((e) => e && typeof e == "object" && typeof e.id == "string" && typeof e.quote == "string" && typeof e.result == "string");
					return this.historyCache.set(n, t), t;
				}
			}
		} catch {}
		return this.historyCache.set(n, []), [];
	}
	saveHistory(e, t, n) {
		let r = t || "default", i = n.slice(0, j);
		this.historyCache.set(r, i), this.historyVersion += 1;
		try {
			e.host.writeStorage(`${A}${r}`, JSON.stringify(i));
		} catch {}
		this.notify();
	}
	appendHistoryEntry(e, t, n) {
		let r = this.getHistory(e, t).filter((e) => e.quote !== n.quote || e.mode !== n.mode || e.targetLang !== n.targetLang || e.style !== n.style), i = {
			...n,
			id: `tr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			createdAt: Date.now()
		};
		this.saveHistory(e, t, [i, ...r]);
	}
	removeHistoryEntry(e, t, n) {
		let r = this.getHistory(e, t);
		this.saveHistory(e, t, r.filter((e) => e.id !== n));
	}
	clearHistory(e, t) {
		this.saveHistory(e, t, []);
	}
	restoreHistoryEntry(e) {
		this.abortQuote(), this.setState({
			activeMode: e.mode,
			targetLang: e.targetLang,
			styleMode: e.style,
			quote: e.quote,
			quotePageNumber: e.pageNumber,
			quoteRects: void 0,
			quoteResult: e.result,
			quoteLoading: !1,
			quoteError: null
		});
	}
	setSelectedProfileId(e) {
		this.setState({ selectedProfileId: e });
	}
	setQuoteDraft(e) {
		this.setState({
			quote: e,
			quoteError: null
		});
	}
	clearQuoteBox() {
		this.abortQuote(), this.setState({
			quote: "",
			quotePageNumber: null,
			quoteRects: void 0,
			quoteResult: "",
			quoteLoading: !1,
			quoteError: null
		});
	}
	setTargetLang(e, t) {
		this.state.targetLang !== t && (this.setState({ targetLang: t }), this.state.quote && this.state.activeMode === "translate" && e.ai.isConfigured() && this.runQuoteTask(e, {
			text: this.state.quote,
			pageNumber: this.state.quotePageNumber,
			rects: this.state.quoteRects,
			mode: "translate"
		}));
	}
	setStyleMode(e, t) {
		this.state.styleMode !== t && (this.setState({ styleMode: t }), this.state.quote && this.state.activeMode === "translate" && e.ai.isConfigured() && this.runQuoteTask(e, {
			text: this.state.quote,
			pageNumber: this.state.quotePageNumber,
			rects: this.state.quoteRects,
			mode: "translate"
		}));
	}
	triggerFromSelection(e, t, n) {
		this.setState({
			activeMode: n,
			quote: t.text,
			quotePageNumber: t.pageNumber,
			quoteRects: t.rects,
			quoteResult: "",
			quoteError: null
		}), e.slots.setActiveSidebarPanel("ext.ai-translate.panel"), e.ai.isConfigured() && this.runQuoteTask(e, {
			text: t.text,
			pageNumber: t.pageNumber,
			rects: t.rects,
			mode: n
		});
	}
	async runQuoteTask(e, t) {
		let n = t ? t.text : this.state.quote, r = t ? t.mode : this.state.activeMode, i = t ? t.pageNumber : this.state.quotePageNumber, a = t ? t.rects : this.state.quoteRects, o = this.state.targetLang, s = this.state.styleMode;
		if (!n.trim() || !e.ai.isConfigured()) return;
		this.abortQuote();
		let c = new AbortController();
		this.quoteController = c, this.setState({
			activeMode: r,
			quote: n,
			quotePageNumber: i,
			quoteRects: a,
			quoteLoading: !0,
			quoteError: null
		});
		try {
			let t = S(n), a = r === "translate" ? [{
				role: "system",
				content: P(o, s, !1)
			}, {
				role: "user",
				content: M(t || n, 8e3)
			}] : [{
				role: "system",
				content: "你是严谨的跨学科文献阅读助手。请用平实清晰的简体中文解释用户选中的术语或概念，说明其核心定义、在当前语境下的含义与常见用法。严禁在中文输出中使用任何冒号或破折号。"
			}, {
				role: "user",
				content: `请解释以下文献选段中的核心术语或表述。\n\n${M(t || n, 4e3)}`
			}];
			this.setState({ quoteResult: "" });
			let l = await e.ai.stream({
				role: "translate",
				profileId: this.state.selectedProfileId || void 0,
				maxTokens: 6144,
				preferFastNoThink: !0,
				expectChinese: o === "简体中文" || o === "繁體中文" || r === "explain",
				signal: c.signal,
				messages: a
			}, (e) => {
				c.signal.aborted || e.text && this.setState({ quoteResult: e.text });
			});
			if (c.signal.aborted) return;
			let u = l.text.trim() || "模型返回为空，请重试。";
			this.setState({
				quoteLoading: !1,
				quoteResult: u
			});
			let d = e.document.getSnapshot();
			d.isOpen && l.text.trim() && this.appendHistoryEntry(e, d.fingerprint, {
				mode: r,
				style: s,
				targetLang: o,
				pageNumber: i ?? d.currentPage,
				quote: n,
				result: u
			});
		} catch (e) {
			if (c.signal.aborted) {
				this.setState({ quoteLoading: !1 });
				return;
			}
			this.setState({
				quoteLoading: !1,
				quoteError: e instanceof Error ? e.message : "翻译请求失败"
			});
		} finally {
			this.quoteController === c && (this.quoteController = null);
		}
	}
	async translateCurrentPage(e) {
		let t = e.document.getSnapshot();
		if (!t.isOpen || !e.ai.isConfigured()) return;
		let n = t.currentPage, r = this.state.targetLang, i = this.state.styleMode;
		this.abortPage();
		let a = new AbortController();
		this.pageController = a, this.setState({
			pageLoading: !0,
			pageError: null,
			pageResultNumber: n
		});
		try {
			let t = await e.document.extractPageText(n);
			if (a.signal.aborted) return;
			let o = S(t);
			if (!o.trim()) {
				this.setState({ pageLoading: !1 }), await this.translateCurrentPageVisual(e);
				return;
			}
			this.setState({ pageResult: "" });
			let s = await e.ai.stream({
				role: "translate",
				profileId: this.state.selectedProfileId || void 0,
				maxTokens: 6144,
				preferFastNoThink: !0,
				expectChinese: r === "简体中文" || r === "繁體中文",
				signal: a.signal,
				messages: [{
					role: "system",
					content: P(r, i, !0)
				}, {
					role: "user",
					content: M(o, 14e3)
				}]
			}, (e) => {
				a.signal.aborted || e.text && this.setState({ pageResult: e.text });
			});
			if (a.signal.aborted) return;
			this.setState({
				pageLoading: !1,
				pageResult: s.text.trim() || "模型返回为空，请重试。",
				pageResultNumber: n
			});
		} catch (e) {
			if (a.signal.aborted) {
				this.setState({ pageLoading: !1 });
				return;
			}
			this.setState({
				pageLoading: !1,
				pageError: e instanceof Error ? e.message : "整页翻译失败"
			});
		} finally {
			this.pageController === a && (this.pageController = null);
		}
	}
	async translateCurrentPageVisual(e) {
		let t = e.document.getSnapshot();
		if (!t.isOpen || !e.ai.isConfigured()) return;
		let n = t.currentPage, r = this.state.targetLang, i = this.state.styleMode, a = this.state.selectedProfileId || void 0, o = e.ai.resolveProfile("vision", a);
		if (o && !o.supportsVision) {
			this.setState({
				pageLoading: !1,
				pageError: `当前模型 ${o.name} 未勾选支持图像识别，请在右上角模型配置中选用支持视觉的模型。`
			});
			return;
		}
		this.abortPage();
		let s = new AbortController();
		this.pageController = s, this.setState({
			pageLoading: !0,
			pageError: null,
			pageResultNumber: n,
			pageResult: ""
		});
		try {
			let t = await e.document.renderPageToPngBytes(n, 1.8);
			if (s.signal.aborted) return;
			if (!t) {
				this.setState({
					pageLoading: !1,
					pageError: `第${n}页图像渲染失败`
				});
				return;
			}
			let o = await e.ai.stream({
				role: "vision",
				profileId: a,
				maxTokens: 6144,
				preferFastNoThink: !0,
				expectChinese: r === "简体中文" || r === "繁體中文",
				signal: s.signal,
				messages: [{
					role: "system",
					content: P(r, i, !0)
				}, {
					role: "user",
					content: [{
						type: "text",
						text: `请识别并按要求完整翻译以下第${n}页PDF页面图像中的所有文字内容（含图表标注与公式说明）。`
					}, {
						type: "image",
						mimeType: "image/png",
						base64Data: x(t)
					}]
				}]
			}, (e) => {
				s.signal.aborted || e.text && this.setState({ pageResult: e.text });
			});
			if (s.signal.aborted) return;
			this.setState({
				pageLoading: !1,
				pageResult: o.text.trim() || "模型返回为空，请重试。",
				pageResultNumber: n
			});
		} catch (e) {
			if (s.signal.aborted) {
				this.setState({ pageLoading: !1 });
				return;
			}
			this.setState({
				pageLoading: !1,
				pageError: e instanceof Error ? e.message : "视觉识图翻译失败"
			});
		} finally {
			this.pageController === s && (this.pageController = null);
		}
	}
};
function I({ ctx: e, store: n, selection: r, clearSelection: i }) {
	return /* @__PURE__ */ b("div", {
		className: "selection-action-group",
		children: [/* @__PURE__ */ b("button", {
			type: "button",
			className: "selection-text-btn",
			title: "使用AI翻译选中内容",
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => {
				n.triggerFromSelection(e, r, "translate"), i();
			},
			children: [/* @__PURE__ */ y(l, { size: 14 }), /* @__PURE__ */ y("span", { children: "AI翻译" })]
		}), /* @__PURE__ */ b("button", {
			type: "button",
			className: "selection-text-btn",
			title: "解释选中术语或概念",
			onMouseDown: (e) => e.preventDefault(),
			onClick: () => {
				n.triggerFromSelection(e, r, "explain"), i();
			},
			children: [/* @__PURE__ */ y(t, { size: 14 }), /* @__PURE__ */ y("span", { children: "术语解释" })]
		})]
	});
}
function L({ ctx: e, store: p }) {
	let m = g((t) => e.document.subscribe(t), () => e.document.getSnapshot()), _ = g((t) => e.ai.subscribe(t), () => e.ai.getSnapshot()), x = g((e) => p.subscribe(e), () => p.getSnapshot());
	g((e) => p.subscribe(e), () => p.getHistoryVersion());
	let [S, C] = h(!1), [w, T] = h(!1), [A, j] = h(!1), [M, P] = h(!1), [F, I] = h(!1), L = m.isOpen ? p.getHistory(e, m.fingerprint) : [], R = async (e, t) => {
		try {
			await navigator.clipboard.writeText(e), t === "quote" ? (C(!0), window.setTimeout(() => C(!1), 1500)) : (j(!0), window.setTimeout(() => j(!1), 1500));
		} catch {}
	}, z = () => {
		if (!x.quoteResult.trim()) return;
		let t = x.quotePageNumber ?? m.currentPage, n = x.quoteRects?.[0], r = n ? Math.min(.92, n.x + n.width + .01) : .85;
		e.annotations.addNote({
			pageNumber: t,
			x: r,
			y: n ? n.y : .16,
			content: x.quoteResult,
			quote: x.quote,
			rects: x.quoteRects
		}), T(!0), window.setTimeout(() => T(!1), 1800);
	}, B = () => {
		if (!x.pageResult.trim()) return;
		let t = x.pageResultNumber ?? m.currentPage;
		e.annotations.addNote({
			pageNumber: t,
			x: .85,
			y: .12,
			content: x.pageResult,
			quote: `第${t}页整页译文`
		}), P(!0), window.setTimeout(() => P(!1), 1800);
	}, V = async () => {
		if (L.length === 0) return;
		let t = (m.fileName || "文档").replace(/\.pdf$/i, ""), n = [`# ${t} 双语翻译笔记`, `导出时间 ${N(Date.now())}，共${L.length}条记录`], r = L.map((e, t) => {
			let n = e.mode === "translate" ? "AI翻译" : "术语解释", r = e.mode === "translate" ? `${n} ${e.style} 目标语言${e.targetLang}` : n;
			return [
				`## ${t + 1}. 第${e.pageNumber}页 ${r}`,
				`> ${e.quote.replace(/\n+/g, "\n> ")}`,
				e.result
			].join("\n\n");
		}), i = `${n.join("\n\n")}\n\n${r.join("\n\n")}\n`, a = new TextEncoder().encode(i);
		await e.host.saveBinaryFile(`${t}翻译笔记.md`, a, [{
			name: "Markdown 文档",
			extensions: ["md"]
		}]) && (I(!0), window.setTimeout(() => I(!1), 1800));
	};
	return /* @__PURE__ */ b("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 10
		},
		children: [
			_.isConfigured ? null : /* @__PURE__ */ b("div", {
				style: {
					padding: 14,
					borderRadius: 6,
					backgroundColor: "var(--bg-surface)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 6,
							fontWeight: 600
						},
						children: [/* @__PURE__ */ y(u, {
							size: 15,
							style: { color: "var(--accent)" }
						}), /* @__PURE__ */ y("span", { children: "尚未配置AI模型" })]
					}),
					/* @__PURE__ */ y("p", {
						style: {
							margin: 0,
							fontSize: "var(--text-sm)",
							lineHeight: 1.55,
							color: "var(--text-secondary)"
						},
						children: "请先添加统一模型接口，即可使用划词AI翻译、术语解释与整页翻译功能。"
					}),
					/* @__PURE__ */ y("button", {
						type: "button",
						className: "btn-primary",
						style: {
							height: 32,
							fontSize: "var(--text-sm)",
							width: "100%"
						},
						onClick: () => e.ai.openConfigPanel(),
						children: "前往配置AI模型"
					})
				]
			}),
			/* @__PURE__ */ y(D, {
				ctx: e,
				role: "translate",
				selectedProfileId: x.selectedProfileId,
				onSelectProfileId: (e) => p.setSelectedProfileId(e)
			}),
			/* @__PURE__ */ b("div", {
				style: {
					padding: "10px",
					borderRadius: 6,
					backgroundColor: "var(--bg-surface)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [
					/* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8
						},
						children: [/* @__PURE__ */ y("label", {
							htmlFor: "ai-translate-lang-select",
							style: {
								fontSize: "var(--text-sm)",
								fontWeight: 600,
								color: "var(--text-secondary)",
								whiteSpace: "nowrap"
							},
							children: "目标语言"
						}), /* @__PURE__ */ y("select", {
							id: "ai-translate-lang-select",
							className: "ai-select",
							style: {
								height: 30,
								flex: 1
							},
							value: x.targetLang,
							onChange: (t) => p.setTargetLang(e, t.target.value),
							children: O.map((e) => /* @__PURE__ */ y("option", {
								value: e,
								children: e
							}, e))
						})]
					}),
					/* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 4
						},
						children: [/* @__PURE__ */ y("span", {
							style: {
								fontSize: "var(--text-sm)",
								fontWeight: 600,
								color: "var(--text-secondary)"
							},
							children: "译文风格"
						}), /* @__PURE__ */ y("div", {
							className: "segmented-toggle",
							role: "group",
							"aria-label": "译文风格",
							style: {
								width: "100%",
								display: "grid",
								gridTemplateColumns: "repeat(3, minmax(0, 1fr))"
							},
							children: k.map((t) => /* @__PURE__ */ y("button", {
								type: "button",
								className: `segmented-btn${x.styleMode === t ? " is-active" : ""}`,
								style: {
									justifyContent: "center",
									fontSize: "var(--text-sm)",
									padding: "0 4px"
								},
								onClick: () => p.setStyleMode(e, t),
								children: t
							}, t))
						})]
					}),
					/* @__PURE__ */ b("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "1fr auto",
							gap: 6
						},
						children: [/* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								width: "100%",
								justifyContent: "center"
							},
							disabled: !m.isOpen || !_.isConfigured || x.pageLoading,
							onClick: () => void p.translateCurrentPage(e),
							children: [/* @__PURE__ */ y(o, { size: 14 }), /* @__PURE__ */ y("span", { children: x.pageLoading ? `正在翻译第${m.currentPage}页` : m.isOpen ? `翻译当前整页 第${m.currentPage}页` : "翻译当前整页" })]
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: { padding: "0 8px" },
							title: "截取当前页图像并调用视觉大模型识图翻译（适合扫描件与图表）",
							disabled: !m.isOpen || !_.isConfigured || x.pageLoading,
							onClick: () => void p.translateCurrentPageVisual(e),
							children: [/* @__PURE__ */ y(c, { size: 14 }), /* @__PURE__ */ y("span", { children: "识图译页" })]
						})]
					})
				]
			}),
			/* @__PURE__ */ b("section", {
				"aria-label": "划词或自由文本翻译卡片",
				style: {
					padding: "10px",
					borderRadius: 6,
					backgroundColor: "var(--bg-surface)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [
					/* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 6
						},
						children: [/* @__PURE__ */ b("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ y("span", {
								style: {
									fontSize: "var(--text-sm)",
									fontWeight: 600,
									color: "var(--text-primary)",
									backgroundColor: "var(--bg-hover)",
									border: "1px solid var(--border-subtle)",
									padding: "1px 7px",
									borderRadius: 4
								},
								children: x.activeMode === "translate" ? "AI翻译" : "术语解释"
							}), x.quotePageNumber ? /* @__PURE__ */ b("button", {
								type: "button",
								className: "btn-ghost-sm tabular-nums",
								style: {
									height: 22,
									padding: "0 5px",
									fontSize: "var(--text-sm)"
								},
								onClick: () => e.document.goToPage(x.quotePageNumber, void 0, { instant: !0 }),
								children: [
									"第",
									x.quotePageNumber,
									"页"
								]
							}) : null]
						}), /* @__PURE__ */ b("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 4
							},
							children: [_.isConfigured && x.quoteLoading ? /* @__PURE__ */ b("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 22,
									padding: "0 6px",
									fontSize: "var(--text-sm)",
									color: "var(--danger)"
								},
								onClick: () => p.abortQuote(),
								children: [/* @__PURE__ */ y(d, { size: 12 }), /* @__PURE__ */ y("span", { children: "停止" })]
							}) : null, x.quote ? /* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 22,
									padding: "0 6px",
									fontSize: "var(--text-sm)"
								},
								onClick: () => p.clearQuoteBox(),
								children: "清空"
							}) : null]
						})]
					}),
					/* @__PURE__ */ y("textarea", {
						className: "note-popover-textarea",
						rows: 3,
						"aria-label": "待翻译或解释的原文",
						placeholder: "划选PDF正文自动填入，或直接在此粘贴、编辑任意外文或术语",
						value: x.quote,
						onChange: (e) => p.setQuoteDraft(e.target.value)
					}),
					_.isConfigured ? /* @__PURE__ */ b("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "1fr 1fr",
							gap: 6
						},
						children: [/* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-primary-sm",
							style: {
								justifyContent: "center",
								height: 28
							},
							disabled: !x.quote.trim() || x.quoteLoading,
							onClick: () => void p.runQuoteTask(e, {
								text: x.quote,
								pageNumber: x.quotePageNumber,
								rects: x.quoteRects,
								mode: "translate"
							}),
							children: [/* @__PURE__ */ y(l, { size: 13 }), /* @__PURE__ */ y("span", { children: x.quoteResult ? "重新翻译" : "立即翻译" })]
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								justifyContent: "center",
								height: 28
							},
							disabled: !x.quote.trim() || x.quoteLoading,
							onClick: () => void p.runQuoteTask(e, {
								text: x.quote,
								pageNumber: x.quotePageNumber,
								rects: x.quoteRects,
								mode: "explain"
							}),
							children: [/* @__PURE__ */ y(t, { size: 13 }), /* @__PURE__ */ y("span", { children: "术语解释" })]
						})]
					}) : null,
					x.quoteLoading ? /* @__PURE__ */ y("div", {
						style: {
							fontSize: "var(--text-sm)",
							color: "var(--text-muted)"
						},
						children: x.activeMode === "translate" ? "正在翻译内容" : "正在解析术语含义"
					}) : null,
					x.quoteError ? /* @__PURE__ */ y("p", {
						className: "form-error-text",
						children: x.quoteError
					}) : null,
					x.quoteResult ? /* @__PURE__ */ b(v, { children: [/* @__PURE__ */ y("div", {
						style: { lineHeight: 1.6 },
						children: /* @__PURE__ */ y(E, {
							text: x.quoteResult,
							maxPage: m.pageCount,
							onJumpPage: (t) => e.document.goToPage(t, void 0, { instant: !0 })
						})
					}), /* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							gap: 6,
							paddingTop: 4,
							borderTop: "1px solid var(--border-subtle)"
						},
						children: [/* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 26,
								padding: "0 8px",
								fontSize: "var(--text-sm)"
							},
							onClick: () => void R(x.quoteResult, "quote"),
							children: [y(S ? r : i, { size: 13 }), /* @__PURE__ */ y("span", { children: S ? "已复制" : "复制" })]
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 9px",
								fontSize: "var(--text-sm)"
							},
							disabled: !m.isOpen,
							onClick: z,
							children: [y(w ? r : n, { size: 13 }), /* @__PURE__ */ y("span", { children: w ? "已保存" : "保存为批注" })]
						})]
					})] }) : null
				]
			}),
			x.pageError || x.pageResult || x.pageLoading ? /* @__PURE__ */ b("section", {
				"aria-label": "整页翻译结果",
				style: {
					padding: "10px",
					borderRadius: 6,
					backgroundColor: "var(--bg-surface)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [
					/* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 6
						},
						children: [/* @__PURE__ */ y("span", {
							style: {
								fontSize: "var(--text-sm)",
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: x.pageResultNumber ? `第${x.pageResultNumber}页整页翻译` : "整页翻译"
						}), x.pageLoading ? /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 22,
								padding: "0 6px",
								fontSize: "var(--text-sm)",
								color: "var(--danger)"
							},
							onClick: () => p.abortPage(),
							children: [/* @__PURE__ */ y(d, { size: 12 }), /* @__PURE__ */ y("span", { children: "停止" })]
						}) : null]
					}),
					x.pageLoading ? /* @__PURE__ */ b("div", {
						style: {
							fontSize: "var(--text-sm)",
							color: "var(--text-muted)"
						},
						children: [
							"正在提取并翻译第",
							x.pageResultNumber ?? m.currentPage,
							"页正文"
						]
					}) : null,
					x.pageError ? /* @__PURE__ */ y("p", {
						className: "form-error-text",
						children: x.pageError
					}) : null,
					x.pageResult ? /* @__PURE__ */ b(v, { children: [/* @__PURE__ */ y("div", {
						style: {
							lineHeight: 1.6,
							maxHeight: 320,
							overflowY: "auto"
						},
						children: /* @__PURE__ */ y(E, {
							text: x.pageResult,
							maxPage: m.pageCount,
							onJumpPage: (t) => e.document.goToPage(t, void 0, { instant: !0 })
						})
					}), /* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-end",
							gap: 6,
							paddingTop: 4,
							borderTop: "1px solid var(--border-subtle)"
						},
						children: [/* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 26,
								padding: "0 8px",
								fontSize: "var(--text-sm)"
							},
							onClick: () => void R(x.pageResult, "page"),
							children: [y(A ? r : i, { size: 13 }), /* @__PURE__ */ y("span", { children: A ? "已复制" : "复制" })]
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								height: 26,
								padding: "0 9px",
								fontSize: "var(--text-sm)"
							},
							disabled: !m.isOpen,
							onClick: B,
							children: [y(M ? r : n, { size: 13 }), /* @__PURE__ */ y("span", { children: M ? "已保存" : "保存为批注" })]
						})]
					})] }) : null
				]
			}) : null,
			m.isOpen ? /* @__PURE__ */ b("section", {
				"aria-label": "本篇划词翻译历史记录",
				style: {
					padding: "10px",
					borderRadius: 6,
					backgroundColor: "var(--bg-surface)",
					border: "1px solid var(--border-subtle)",
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [/* @__PURE__ */ b("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 6
					},
					children: [/* @__PURE__ */ b("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 5
						},
						children: [
							/* @__PURE__ */ y(s, {
								size: 14,
								style: { color: "var(--text-secondary)" }
							}),
							/* @__PURE__ */ y("span", {
								style: {
									fontSize: "var(--text-sm)",
									fontWeight: 600
								},
								children: "本篇划词翻译历史记录"
							}),
							L.length > 0 ? /* @__PURE__ */ b("span", {
								className: "toolbar-count tabular-nums",
								style: { fontSize: "var(--text-sm)" },
								children: [
									"共",
									L.length,
									"条"
								]
							}) : null
						]
					}), L.length > 0 ? /* @__PURE__ */ b("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 2
						},
						children: [/* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 22,
								padding: "0 5px",
								fontSize: "var(--text-sm)"
							},
							title: "导出本篇双语翻译笔记Markdown",
							onClick: () => void V(),
							children: [y(F ? r : a, { size: 12 }), /* @__PURE__ */ y("span", { children: F ? "已导出" : "导出笔记" })]
						}), /* @__PURE__ */ y("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "清空历史记录",
							"aria-label": "清空历史记录",
							onClick: () => p.clearHistory(e, m.fingerprint),
							children: /* @__PURE__ */ y(f, { size: 13 })
						})]
					}) : null]
				}), L.length === 0 ? /* @__PURE__ */ y("p", {
					className: "plugin-meta-line",
					style: {
						margin: 0,
						fontSize: "var(--text-sm)"
					},
					children: "本篇暂无划词翻译记录，最多保留20条。"
				}) : /* @__PURE__ */ y("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 6
					},
					children: L.map((t) => /* @__PURE__ */ b("div", {
						style: {
							padding: "7px 8px",
							borderRadius: 6,
							backgroundColor: "var(--bg-chrome)",
							border: "1px solid var(--border-subtle)",
							display: "flex",
							flexDirection: "column",
							gap: 4
						},
						children: [/* @__PURE__ */ b("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 4
							},
							children: [/* @__PURE__ */ b("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 4,
									minWidth: 0
								},
								children: [/* @__PURE__ */ b("button", {
									type: "button",
									className: "btn-ghost-sm tabular-nums",
									style: {
										height: 20,
										padding: "0 5px",
										fontSize: "var(--text-sm)",
										backgroundColor: "var(--accent-tint)"
									},
									title: `跳转至第${t.pageNumber}页`,
									onClick: () => e.document.goToPage(t.pageNumber, void 0, { instant: !0 }),
									children: [
										"第",
										t.pageNumber,
										"页"
									]
								}), /* @__PURE__ */ y("span", {
									style: {
										fontSize: "var(--text-sm)",
										color: "var(--text-muted)",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									children: t.mode === "translate" ? `${t.style} ${t.targetLang}` : "术语解释"
								})]
							}), /* @__PURE__ */ y("button", {
								type: "button",
								className: "icon-btn-sm annotation-delete-btn",
								title: "删除此条记录",
								"aria-label": "删除此条记录",
								onClick: () => p.removeHistoryEntry(e, m.fingerprint, t.id),
								children: /* @__PURE__ */ y(f, { size: 12 })
							})]
						}), /* @__PURE__ */ b("button", {
							type: "button",
							style: {
								border: "none",
								background: "transparent",
								padding: 0,
								textAlign: "left",
								cursor: "pointer",
								display: "flex",
								flexDirection: "column",
								gap: 3
							},
							title: "点击回看完整译文",
							onClick: () => p.restoreHistoryEntry(t),
							children: [/* @__PURE__ */ y("span", {
								style: {
									fontSize: "var(--text-sm)",
									color: "var(--text-secondary)",
									overflow: "hidden",
									display: "-webkit-box",
									WebkitLineClamp: 2,
									WebkitBoxOrient: "vertical",
									wordBreak: "break-word"
								},
								children: t.quote
							}), /* @__PURE__ */ y("span", {
								style: {
									fontSize: "var(--text-sm)",
									color: "var(--text-primary)",
									lineHeight: 1.45,
									overflow: "hidden",
									display: "-webkit-box",
									WebkitLineClamp: 3,
									WebkitBoxOrient: "vertical",
									wordBreak: "break-word"
								},
								children: t.result
							})]
						})]
					}, t.id))
				})]
			}) : null
		]
	});
}
var R = {
	name: "ext.ai-translate",
	inject: [
		"document",
		"slots",
		"annotations",
		"ai",
		"host"
	],
	apply(e) {
		let t = new F();
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerSelectionAction(e, {
			id: "ext.ai-translate.actions",
			pluginId: "ext.ai-translate",
			order: 30,
			render: (n, r) => /* @__PURE__ */ y(I, {
				ctx: e,
				store: t,
				selection: n,
				clearSelection: r
			})
		}), e.slots.registerSidebarPanel(e, {
			id: "ext.ai-translate.panel",
			pluginId: "ext.ai-translate",
			order: 60,
			title: "翻译",
			icon: /* @__PURE__ */ y(l, { size: 15 }),
			render: () => /* @__PURE__ */ y(L, {
				ctx: e,
				store: t
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.ai-translate.menu.selection",
			pluginId: "ext.ai-translate",
			group: "ai",
			order: 20,
			scopes: ["selection"],
			label: "AI翻译所选文本",
			visible: (e) => e.selectedText.trim().length > 0,
			onSelect: (n) => {
				t.triggerFromSelection(e, {
					pageNumber: n.pageNumber,
					text: n.selectedText,
					rects: n.selectionRects ?? [],
					anchorClientRect: {
						left: 0,
						top: 0,
						right: 0,
						bottom: 0
					}
				}, "translate"), n.clearSelection?.();
			}
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.ai-translate.menu.page",
			pluginId: "ext.ai-translate",
			group: "ai",
			order: 21,
			scopes: ["page"],
			label: "AI翻译整页内容",
			onSelect: (n) => {
				e.document.goToPage(n.pageNumber), e.slots.setActiveSidebarPanel("ext.ai-translate.panel"), e.ai.isConfigured() && t.translateCurrentPage(e);
			}
		});
	}
}, z = R, B = {
	id: "ext.ai-translate",
	name: "AI划词与整页翻译",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持8语种与三种译文风格，提供双语对照、可编辑原文翻译、术语解释、识图译页与历史记录导出。",
	capabilities: [
		"8语种与三种译文风格切换",
		"划词术语解释与整页识图翻译",
		"本篇翻译历史记录与Markdown导出"
	],
	inject: [
		"document",
		"slots",
		"annotations",
		"ai",
		"host"
	],
	requirements: ["需要配置本程序基座AI"],
	requiredDeps: ["base-ai"],
	source: "marketplace",
	plugin: R
};
export { B as default, B as manifest, z as plugin };
