// @batpdf-manifest {"id":"ext.podcast-briefing","name":"PDF转双人播客音频简报","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"调用基座AI将全书核心或指定页码编排为可编辑的中英文双人对话播客讲稿，支持本地语音合成导出WAV音频及浏览器即时双人朗读试听。","capabilities":["全书、当前页与选页生成3至10分钟中英双人讲稿","可视化对话脚本编辑器与Markdown讲稿导出","本地WAV音频合成试听保存及浏览器双人朗读回退"],"inject":["document","slots","host","ai"],"requirements":["需要配置本程序基座AI","离线音频导出需要本机 Python 3.10+"],"requiredDeps":["base-ai","python-pdf"],"originNote":"该插件的双人对话讲稿生成与多声线音频播客简报工作流参考开源项目 souzatharsis/podcastfy 实现。","originUrl":"https://github.com/souzatharsis/podcastfy"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowDown, n = e.ArrowUp, r = e.Check, i = e.Copy, a = e.Download, o = e.Headphones, s = e.Mic, c = e.Pause, l = e.Play, u = e.Plus, d = e.Settings2, f = e.Sparkles, p = e.Square, m = e.Trash2, h = e.Volume2, g = globalThis.__BATPDF_SDK__.React, _ = g.useEffect, v = g.useMemo, y = g.useRef, b = g.useState, x = g.useSyncExternalStore, S = globalThis.__BATPDF_SDK__.jsxRuntime, C = S.jsx, w = S.jsxs;
// src/plugins/updf-ai/aiSharedUi.tsx
function ee(e, t) {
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
function te(e) {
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
function T(e, t = 0, n = []) {
	for (let r of e) {
		if (n.length >= 40) break;
		let e = "  ".repeat(t), i = r.pageNumber ? ` (第${r.pageNumber}页)` : "";
		n.push(`${e}- ${r.title}${i}`), r.items && r.items.length > 0 && t < 2 && T(r.items, t + 1, n);
	}
	return n;
}
function E(e, t, n) {
	if (e <= t) return Array.from({ length: e }, (e, t) => t + 1);
	let r = Math.max(1, Math.floor(t * .4)), i = Math.max(1, Math.floor(t * .25)), a = Math.max(0, t - r - i), o = /* @__PURE__ */ new Set();
	for (let t = 1; t <= Math.min(r, e); t++) o.add(t);
	for (let t = Math.max(1, e - i + 1); t <= e; t++) o.add(t);
	n && n >= 1 && n <= e && o.add(n);
	let s = r + 1, c = Math.max(s, e - i), l = c - s + 1;
	if (a > 0 && l > 0) {
		let e = l / a;
		for (let t = 0; t < a; t++) {
			let n = Math.min(c, Math.round(s + t * e));
			o.add(n);
		}
	}
	return Array.from(o).sort((e, t) => e - t);
}
function D(e) {
	if (e.length < 4) return e;
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = (e) => e.replace(/\d+/g, "#").trim();
	for (let i of e) {
		let e = i.text.split("\n").map((e) => e.trim()).filter(Boolean);
		if (e.length < 3) continue;
		let a = r(e[0]), o = r(e[e.length - 1]);
		a.length >= 4 && a.length <= 90 && t.set(a, (t.get(a) || 0) + 1), o.length >= 4 && o.length <= 90 && n.set(o, (n.get(o) || 0) + 1);
	}
	return e.map((e) => {
		let i = e.text.split("\n");
		if (i.length >= 3) {
			let e = r(i[0].trim());
			(t.get(e) || 0) >= 3 && i.shift();
		}
		if (i.length >= 3) {
			let e = r(i[i.length - 1].trim());
			(n.get(e) || 0) >= 3 && i.pop();
		}
		return {
			pageNumber: e.pageNumber,
			text: i.join("\n").trim()
		};
	});
}
async function ne(e, t) {
	let n = t?.maxChars ?? 9e4, r = e.document.getSnapshot(), i = Math.max(1, r.pageCount || 1), a = (t?.pageNumbers && t.pageNumbers.length > 0 ? Array.from(new Set(t.pageNumbers.filter((e) => e >= 1 && e <= i))).sort((e, t) => e - t) : null) ?? E(i, 80, t?.focusPage), o = [];
	for (let t of a) {
		let n = te(await e.document.extractPageText(t));
		n && o.push({
			pageNumber: t,
			text: n
		});
	}
	if (o.length === 0) return {
		contextText: "",
		coveredPages: [],
		totalPages: i,
		isSampled: !1
	};
	let s = D(o), c = r.outline && r.outline.length > 0 ? ["文档书签大纲", ...T(r.outline)].join("\n") : "", l = /* @__PURE__ */ new Map();
	for (let e of s) l.set(e.pageNumber, `[第${e.pageNumber}页]\n${e.text}`);
	let u = s.map((e) => l.get(e.pageNumber)), d = c ? c.length + 2 : 0;
	if (d + u.reduce((e, t) => e + t.length + 2, 0) <= n) return {
		contextText: [c, ...u].filter(Boolean).join("\n\n"),
		coveredPages: s.map((e) => e.pageNumber),
		totalPages: i,
		isSampled: a.length < i
	};
	let f = Math.max(4e3, n - d), p = /* @__PURE__ */ new Set(), m = (e, t) => {
		if (p.has(e)) return !0;
		let n = l.get(e);
		return !n || n.length + 2 <= t.remaining && (p.add(e), t.remaining -= n.length + 2, !0);
	}, h = f;
	if (t?.focusPage && l.has(t.focusPage)) {
		let e = l.get(t.focusPage);
		e.length < f * .45 && (p.add(t.focusPage), h -= e.length + 2);
	}
	let g = { remaining: Math.floor(h * .4) }, _ = { remaining: Math.floor(h * .25) }, v = { remaining: Math.max(0, h - g.remaining - _.remaining) }, y = s.map((e) => e.pageNumber);
	for (let e of y) if (!m(e, g)) break;
	for (let e = y.length - 1; e >= 0 && m(y[e], _); e--);
	v.remaining += g.remaining + _.remaining;
	let b = y.filter((e) => !p.has(e));
	if (b.length > 0 && v.remaining > 200) {
		let e = Math.max(1, Math.floor(b.length / Math.max(1, Math.min(b.length, 16))));
		for (let t = 0; t < b.length; t += e) m(b[t], v);
		for (let e of b) {
			if (v.remaining < 180) break;
			m(e, v);
		}
	}
	let x = Array.from(p).sort((e, t) => e - t);
	if (x.length === 0 && s[0]) {
		let e = s[0];
		return x.push(e.pageNumber), {
			contextText: [c, `[第${e.pageNumber}页]\n${e.text.slice(0, f)}`].filter(Boolean).join("\n\n"),
			coveredPages: x,
			totalPages: i,
			isSampled: !0
		};
	}
	return {
		contextText: [c, ...x.map((e) => l.get(e))].filter(Boolean).join("\n\n"),
		coveredPages: x,
		totalPages: i,
		isSampled: x.length < i
	};
}
function re({ ctx: e, role: t, selectedProfileId: n, onSelectProfileId: r }) {
	let i = x((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	if (i.profiles.length === 0) return null;
	let a = e.ai.resolveProfile(t, n || void 0);
	return /* @__PURE__ */ w("div", {
		"data-ai-model-bar": "true",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexShrink: 0
		},
		children: [/* @__PURE__ */ w("select", {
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
			children: [/* @__PURE__ */ C("option", {
				value: "",
				children: a ? `默认路由 (${a.model})` : "默认路由"
			}), i.profiles.map((e) => /* @__PURE__ */ w("option", {
				value: e.id,
				children: [
					e.name,
					" (",
					e.model,
					")"
				]
			}, e.id))]
		}), /* @__PURE__ */ C("button", {
			type: "button",
			className: "icon-btn-sm",
			title: "配置或测速模型接口",
			"aria-label": "配置或测速模型接口",
			onClick: () => e.ai.openConfigPanel(),
			children: /* @__PURE__ */ C(d, { size: 13 })
		})]
	});
}
// src/plugins/github-suite/podcastBriefingPlugin.tsx
var O = "ext.podcast-briefing", k = "ext.podcast-briefing.modal";
async function ie(e, t) {
	let n = e.ai;
	if (typeof n.complete == "function") return n.complete(t);
	if (typeof n.completeChat == "function") return n.completeChat(t);
	throw Error("当前环境未检测到基座AI调用接口");
}
async function ae(e, t, n) {
	return e.host.runPythonPdfTool({
		action: "podcast-synth-audio",
		inputBytes: t,
		options: n
	});
}
function oe(e) {
	let t = e.replace(/^data:[^;]+;base64,/, "").trim(), n = atob(t), r = new Uint8Array(n.length);
	for (let e = 0; e < n.length; e++) r[e] = n.charCodeAt(e);
	return r;
}
function se(e) {
	let t = e.replace(/<think\s*>[\s\S]*?<\/think\s*>/gi, "").replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim(), n = (e) => {
		try {
			return JSON.parse(e);
		} catch {
			try {
				return JSON.parse(e.replace(/,\s*([}\]])/g, "$1"));
			} catch {
				return null;
			}
		}
	}, r = n(t);
	if (!r) {
		let e = t.match(/\[[\s\S]*\]/);
		e && (r = n(e[0]));
	}
	if (!r) {
		let e = t.match(/\{[\s\S]*\}/);
		e && (r = n(e[0]));
	}
	let i = [];
	if (Array.isArray(r)) i = r;
	else if (r && typeof r == "object") {
		let e = r;
		Array.isArray(e.turns) ? i = e.turns : Array.isArray(e.dialogue) ? i = e.dialogue : Array.isArray(e.script) && (i = e.script);
	}
	let a = Date.now(), o = [];
	return i.forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e, r = String(n.speaker ?? n.role ?? "").trim().toUpperCase(), i = r === "B" || r.includes("B") || r.includes("嘉宾") ? "B" : r === "A" || r.includes("A") || r.includes("主播") || t % 2 == 0 ? "A" : "B", s = typeof n.text == "string" ? n.text.trim() : typeof n.content == "string" ? n.content.trim() : "";
		s && o.push({
			id: `turn_${a}_${t}_${Math.random().toString(36).slice(2, 5)}`,
			speaker: i,
			text: s
		});
	}), o.length > 0 || t.split(/\r?\n/).map((e) => e.trim()).filter(Boolean).forEach((e, t) => {
		let n = e.match(/^(?:(?:Host|Speaker|主播|嘉宾)\s*)?([AB])\s*[:：]\s*(.+)$/i);
		n && n[2].trim() && o.push({
			id: `turn_${a}_${t}`,
			speaker: n[1].toUpperCase() === "B" ? "B" : "A",
			text: n[2].trim()
		});
	}), o;
}
function ce(e, t) {
	if (e.length === 0) return 0;
	if (t === "zh") {
		let t = e.reduce((e, t) => e + t.text.replace(/\s+/g, "").length, 0);
		return Math.max(.5, Number((t / 230).toFixed(1)));
	}
	let n = e.reduce((e, t) => e + t.text.trim().split(/\s+/).filter(Boolean).length, 0);
	return Math.max(.5, Number((n / 145).toFixed(1)));
}
function le(e, t, n) {
	let r = (e || "PDF播客简报").replace(/\.pdf$/i, ""), i = n === "zh" ? "主播A" : "Host A", a = n === "zh" ? "嘉宾B" : "Host B", o = [`# ${r} 双人播客讲稿`, ""];
	return t.forEach((e) => {
		o.push(`**${e.speaker === "A" ? i : a}** ${e.text.trim()}`), o.push("");
	}), o.join("\n").trim() + "\n";
}
async function ue(e, t) {
	try {
		if (await e.host.writeRichClipboard({ text: t })) return !0;
	} catch {}
	try {
		if (typeof navigator < "u" && navigator.clipboard?.writeText) return await navigator.clipboard.writeText(t), !0;
	} catch {}
	return !1;
}
function de(e, t) {
	let n = t === "zh" ? "zh" : "en", r = e.filter((e) => e.lang.toLowerCase().startsWith(n)), i = r.length > 0 ? r : e;
	if (i.length === 0) return {
		voiceA: null,
		voiceB: null
	};
	if (i.length === 1) return {
		voiceA: i[0],
		voiceB: i[0]
	};
	let a = i[0];
	return {
		voiceA: a,
		voiceB: i.find((e) => e.name !== a.name && e.lang === a.lang) ?? i.find((e) => e.name !== a.name) ?? i[1]
	};
}
var A = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		selectedProfileId: "",
		sessions: {}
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
	setSelectedProfileId(e) {
		this.state = {
			...this.state,
			selectedProfileId: e
		}, this.notify();
	}
	getSession(e) {
		return this.state.sessions[e] ?? {
			turns: [],
			lang: "zh",
			audioBytes: null
		};
	}
	updateSession(e, t) {
		let n = this.getSession(e);
		this.state = {
			...this.state,
			sessions: {
				...this.state.sessions,
				[e]: {
					...n,
					...t
				}
			}
		}, this.notify();
	}
	dispose() {
		this.listeners.clear();
	}
};
function fe({ ctx: e, store: o, onClose: g }) {
	let S = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), T = x((t) => e.ai.subscribe(t), () => e.ai.getSnapshot()), E = x((e) => o.subscribe(e), () => o.getState()), D = o.getSession(S.fingerprint), [O, k] = b("all"), [A, fe] = b("1-6"), [j, M] = b(D.lang), [N, P] = b("deep"), [F, I] = b("standard"), [L, pe] = b(1), [R, z] = b(!1), [B, V] = b(!1), [H, me] = b(!1), [he, U] = b(null), [ge, W] = b(null), [_e, ve] = b(null), G = y(null), [ye, be] = b([]), [K, q] = b("idle"), [xe, J] = b(-1), Y = y(0), X = y(/* @__PURE__ */ new Map());
	_(() => {
		M(D.lang);
	}, [S.fingerprint, D.lang]), _(() => {
		if (G.current &&= (URL.revokeObjectURL(G.current), null), D.audioBytes && D.audioBytes.byteLength > 0) {
			let e = new Uint8Array(D.audioBytes.byteLength);
			e.set(D.audioBytes);
			let t = new Blob([e], { type: "audio/wav" }), n = URL.createObjectURL(t);
			G.current = n, ve(n);
		} else ve(null);
		return () => {
			G.current &&= (URL.revokeObjectURL(G.current), null);
		};
	}, [D.audioBytes]), _(() => {
		if (typeof window > "u" || !("speechSynthesis" in window)) return;
		let e = window.speechSynthesis, t = () => {
			be(e.getVoices());
		};
		return t(), e.addEventListener?.("voiceschanged", t), () => {
			Y.current++, e.cancel(), e.removeEventListener?.("voiceschanged", t);
		};
	}, []);
	let Z = () => {
		Y.current++, typeof window < "u" && "speechSynthesis" in window && window.speechSynthesis.cancel(), q("idle"), J(-1);
	}, Se = (e) => {
		if (typeof window > "u" || !("speechSynthesis" in window)) {
			U("当前运行环境不支持浏览器语音朗读接口");
			return;
		}
		let t = D.turns.filter((e) => e.text.trim().length > 0);
		if (t.length === 0) return;
		let n = window.speechSynthesis;
		n.cancel();
		let r = ++Y.current, { voiceA: i, voiceB: a } = de(ye.length > 0 ? ye : n.getVoices(), j);
		U(null), q("playing");
		let o = (e) => {
			if (Y.current !== r) return;
			if (e >= t.length) {
				q("idle"), J(-1);
				return;
			}
			let s = t[e];
			J(e), X.current.get(s.id)?.scrollIntoView({
				behavior: "smooth",
				block: "nearest"
			});
			let c = new SpeechSynthesisUtterance(s.text);
			c.lang = j === "zh" ? "zh-CN" : "en-US", c.rate = L, s.speaker === "A" ? (i && (c.voice = i), c.pitch = 1.03) : (a && (c.voice = a), c.pitch = .88), c.onend = () => {
				Y.current === r && o(e + 1);
			}, c.onerror = () => {
				Y.current === r && (q("idle"), J(-1));
			}, n.speak(c);
		};
		o(Math.max(0, Math.min(e, t.length - 1)));
	}, Ce = () => {
		if (typeof window > "u" || !("speechSynthesis" in window)) return;
		let e = window.speechSynthesis;
		K === "playing" ? (e.pause(), q("paused")) : K === "paused" && (e.resume(), q("playing"));
	}, we = async () => {
		if (!e.ai.isConfigured()) U("生成双人对话播客讲稿需要配置本程序基座AI");
		else {
			Z(), z(!0), U(null), W(null);
			try {
				let t = "";
				if (O === "all") t = (await ne(e, {
					maxChars: 52e3,
					focusPage: S.currentPage
				})).contextText;
				else if (O === "current") {
					let n = await e.document.extractPageText(S.currentPage);
					t = `[第${S.currentPage}页]\n${te(n)}`;
				} else {
					let n = ee(A, S.pageCount);
					if (n.length === 0) {
						U("页码范围无效，请输入例如1-6或2, 5, 9");
						return;
					}
					t = (await ne(e, {
						maxChars: 52e3,
						pageNumbers: n
					})).contextText;
				}
				if (t.trim().length < 30) {
					U("所选范围未能提取到足够正文，请更换页码或确认文档包含可提取文本");
					return;
				}
				let n = {
					deep: j === "zh" ? "深度精讲风格，逐步拆解研究问题、方法设计与核心证据，讲清楚来龙去脉。" : "Deep-dive style unpacking the core question, methodology, and empirical findings in clear detail.",
					overview: j === "zh" ? "快速概览风格，直奔主题梳理核心论点、主要数据与结论要点，节奏明快。" : "Concise executive briefing covering the main thesis, key data points, and practical takeaways.",
					critique: j === "zh" ? "批判探讨风格，在准确还原原文观点的基础上讨论方法局限、隐含前提与待检验问题。" : "Critical discussion examining arguments, methodology assumptions, limitations, and open questions."
				}, r = {
					short: j === "zh" ? "12至16轮对话，总字数约650至900字（约3分钟）" : "12 to 16 turns, around 420 to 520 words (~3 minutes)",
					standard: j === "zh" ? "22至28轮对话，总字数约1300至1700字（约6分钟）" : "22 to 28 turns, around 850 to 1050 words (~6 minutes)",
					long: j === "zh" ? "34至42轮对话，总字数约2100至2600字（约10分钟）" : "34 to 42 turns, around 1400 to 1700 words (~10 minutes)"
				}, i = j === "zh" ? `你是专业中文双人知识播客编剧。请根据提供的PDF文档内容，编写一段由主播A与嘉宾B轮流对话的播客讲稿。具体要求为${n[N]} 篇幅控制为${r[F]}。表达口语自然、克制平实，不使用浮夸感叹、舞台动作提示或括号音效，只讨论文档真实内容。仅输出严格JSON数组，格式为 [{"speaker":"A","text":"..."},{"speaker":"B","text":"..."}]。` : `You are a skilled two-host podcast scriptwriter. Based strictly on the provided PDF text, write a natural back-and-forth conversation between Host A and Host B. Style: ${n[N]} Target length: ${r[F]}. Keep speech clear, concrete, and free of stage directions or sound effect cues. Output strictly a JSON array: [{"speaker":"A","text":"..."},{"speaker":"B","text":"..."}].`, a = se((await ie(e, {
					role: "summary",
					profileId: E.selectedProfileId || void 0,
					temperature: .45,
					maxTokens: 8192,
					expectJson: !0,
					expectChinese: j === "zh",
					messages: [{
						role: "system",
						content: i
					}, {
						role: "user",
						content: `文档名称 ${S.fileName}\n\n正文内容\n${t}`
					}]
				})).text);
				if (a.length === 0) {
					U("基座AI未返回可解析的双人对话JSON，请重试或更换模型");
					return;
				}
				o.updateSession(S.fingerprint, {
					turns: a,
					lang: j,
					audioBytes: null
				}), W(`已生成${a.length}轮双人对话讲稿，可编辑微调后合成音频或即时试听`);
			} catch (e) {
				U(e instanceof Error ? e.message : "生成播客讲稿失败");
			} finally {
				z(!1);
			}
		}
	}, Te = async () => {
		let t = D.turns.map((e) => ({
			speaker: e.speaker,
			text: e.text.trim()
		})).filter((e) => e.text.length > 0);
		if (t.length === 0) U("请先生成或编写至少一段对话讲稿");
		else {
			Z(), V(!0), U(null), W(null);
			try {
				let n = await ae(e, e.document.getRawBytes() ?? new Uint8Array([
					37,
					80,
					68,
					70
				]), {
					mode: "synthesize-local",
					turns: t,
					lang: j,
					rate: L
				});
				if (!n.ok) {
					U(n.error || "离线音频合成失败，请确认本机已安装Python 3.10及以上环境，或改用浏览器即时双人朗读试听");
					return;
				}
				let r = n.outputBytes ?? null, i = n.data ?? {};
				if (!r && typeof i.audioBase64 == "string" && i.audioBase64 && (r = oe(i.audioBase64)), !r || r.byteLength === 0) {
					U("音频合成引擎未返回有效WAV数据，可先使用浏览器即时双人朗读试听");
					return;
				}
				o.updateSession(S.fingerprint, {
					audioBytes: r,
					engineLabel: i.engine || "本地语音合成"
				}), W(`已完成双人播客音频合成（约${Math.max(1, Math.round(r.byteLength / 1024))}KB），可直接试听或导出WAV文件`);
			} catch (e) {
				U(e instanceof Error ? e.message : "调用离线播客音频合成引擎失败");
			} finally {
				V(!1);
			}
		}
	}, Ee = async () => {
		if (!D.audioBytes || D.audioBytes.byteLength === 0) return;
		let t = (S.fileName || "podcast").replace(/\.pdf$/i, "");
		await e.host.saveBinaryFile(`${t}_podcast.wav`, D.audioBytes, [{
			name: "WAV Audio",
			extensions: ["wav"]
		}]) && W("已导出播客WAV音频文件");
	}, De = async () => {
		if (D.turns.length === 0) return;
		let t = (S.fileName || "podcast").replace(/\.pdf$/i, ""), n = le(S.fileName, D.turns, j), r = new TextEncoder().encode(n);
		await e.host.saveBinaryFile(`${t}_podcast_script.md`, r, [{
			name: "Markdown",
			extensions: ["md"]
		}]) && W("已导出播客讲稿Markdown文件");
	}, Q = (e) => {
		o.updateSession(S.fingerprint, { turns: e });
	}, Oe = (e, t) => {
		Q(D.turns.map((n) => n.id === e ? {
			...n,
			...t
		} : n));
	}, $ = (e, t) => {
		let n = e + t;
		if (n < 0 || n >= D.turns.length) return;
		let r = [...D.turns], i = r[e];
		r[e] = r[n], r[n] = i, Q(r);
	}, ke = (e) => {
		Q(D.turns.filter((t) => t.id !== e));
	}, Ae = () => {
		let e = D.turns[D.turns.length - 1]?.speaker === "A" ? "B" : "A";
		Q([...D.turns, {
			id: `turn_manual_${Date.now()}`,
			speaker: e,
			text: ""
		}]);
	}, je = v(() => ce(D.turns, j), [D.turns, j]);
	return /* @__PURE__ */ w("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ w("div", {
				style: {
					padding: 12,
					borderRadius: 8,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-chrome)",
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ w("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ C("span", {
							style: {
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: "第一步 配置参数并生成双人对话播客讲稿"
						}), /* @__PURE__ */ C("div", {
							style: {
								minWidth: 210,
								maxWidth: 300,
								flex: "0 1 260px"
							},
							children: T.isConfigured ? /* @__PURE__ */ C(re, {
								ctx: e,
								role: "summary",
								selectedProfileId: E.selectedProfileId,
								onSelectProfileId: (e) => o.setSelectedProfileId(e)
							}) : /* @__PURE__ */ w("button", {
								type: "button",
								className: "btn-primary-sm",
								style: {
									width: "100%",
									justifyContent: "center"
								},
								onClick: () => e.ai.openConfigPanel(),
								children: [/* @__PURE__ */ C(d, { size: 13 }), /* @__PURE__ */ C("span", { children: "去配置基座AI" })]
							})
						})]
					}),
					/* @__PURE__ */ w("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ w("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6
							},
							children: [
								/* @__PURE__ */ C("span", {
									className: "form-label",
									style: { margin: 0 },
									children: "范围"
								}),
								/* @__PURE__ */ w("div", {
									className: "segmented-toggle",
									children: [
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${O === "all" ? " is-active" : ""}`,
											onClick: () => k("all"),
											children: "全书核心"
										}),
										/* @__PURE__ */ w("button", {
											type: "button",
											className: `segmented-btn${O === "current" ? " is-active" : ""}`,
											onClick: () => k("current"),
											children: [
												"当前第",
												S.currentPage,
												"页"
											]
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${O === "range" ? " is-active" : ""}`,
											onClick: () => k("range"),
											children: "指定页码"
										})
									]
								}),
								O === "range" ? /* @__PURE__ */ C("input", {
									type: "text",
									className: "form-input",
									"aria-label": "播客取材页码范围",
									placeholder: "如1-6, 10",
									value: A,
									onChange: (e) => fe(e.target.value),
									style: {
										width: 100,
										height: 28,
										fontSize: 12
									}
								}) : null
							]
						}), /* @__PURE__ */ w("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ C("span", {
								className: "form-label",
								style: { margin: 0 },
								children: "语言"
							}), /* @__PURE__ */ w("div", {
								className: "segmented-toggle",
								children: [/* @__PURE__ */ C("button", {
									type: "button",
									className: `segmented-btn${j === "zh" ? " is-active" : ""}`,
									onClick: () => {
										M("zh"), o.updateSession(S.fingerprint, { lang: "zh" });
									},
									children: "中文双人对话"
								}), /* @__PURE__ */ C("button", {
									type: "button",
									className: `segmented-btn${j === "en" ? " is-active" : ""}`,
									onClick: () => {
										M("en"), o.updateSession(S.fingerprint, { lang: "en" });
									},
									children: "English Duo"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ w("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ w("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 10,
								flexWrap: "wrap"
							},
							children: [/* @__PURE__ */ w("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 6
								},
								children: [/* @__PURE__ */ C("span", {
									className: "form-label",
									style: { margin: 0 },
									children: "风格"
								}), /* @__PURE__ */ w("div", {
									className: "segmented-toggle",
									children: [
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${N === "deep" ? " is-active" : ""}`,
											onClick: () => P("deep"),
											children: "深度精讲"
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${N === "overview" ? " is-active" : ""}`,
											onClick: () => P("overview"),
											children: "快速概览"
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${N === "critique" ? " is-active" : ""}`,
											onClick: () => P("critique"),
											children: "批判探讨"
										})
									]
								})]
							}), /* @__PURE__ */ w("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 6
								},
								children: [/* @__PURE__ */ C("span", {
									className: "form-label",
									style: { margin: 0 },
									children: "时长"
								}), /* @__PURE__ */ w("div", {
									className: "segmented-toggle",
									children: [
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${F === "short" ? " is-active" : ""}`,
											onClick: () => I("short"),
											children: "短版3分钟"
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${F === "standard" ? " is-active" : ""}`,
											onClick: () => I("standard"),
											children: "标准6分钟"
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: `segmented-btn${F === "long" ? " is-active" : ""}`,
											onClick: () => I("long"),
											children: "深度10分钟"
										})
									]
								})]
							})]
						}), /* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-primary-sm",
							disabled: R,
							onClick: () => void we(),
							children: [/* @__PURE__ */ C(f, { size: 13 }), /* @__PURE__ */ C("span", { children: R ? "正在撰写双人讲稿" : "生成播客讲稿" })]
						})]
					})
				]
			}),
			T.isConfigured ? null : /* @__PURE__ */ w("div", {
				style: {
					padding: "9px 12px",
					borderRadius: 7,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-surface)",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 8
				},
				children: [/* @__PURE__ */ C("span", {
					style: {
						fontSize: 12.5,
						color: "var(--text-secondary)"
					},
					children: "生成双人播客讲稿需要配置本程序基座AI。"
				}), /* @__PURE__ */ w("button", {
					type: "button",
					className: "btn-primary-sm",
					onClick: () => e.ai.openConfigPanel(),
					children: [/* @__PURE__ */ C(d, { size: 13 }), /* @__PURE__ */ C("span", { children: "去配置基座AI" })]
				})]
			}),
			he ? /* @__PURE__ */ C("p", {
				className: "form-error-text",
				style: { margin: 0 },
				children: he
			}) : null,
			ge ? /* @__PURE__ */ C("p", {
				style: {
					margin: 0,
					fontSize: 12.5,
					color: "var(--success)"
				},
				children: ge
			}) : null,
			/* @__PURE__ */ w("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [/* @__PURE__ */ w("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ w("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 8
						},
						children: [/* @__PURE__ */ C("span", {
							className: "form-label",
							style: { margin: 0 },
							children: "双人对话讲稿编辑"
						}), D.turns.length > 0 ? /* @__PURE__ */ w("span", {
							className: "tabular-nums",
							style: {
								fontSize: 11.5,
								color: "var(--text-muted)"
							},
							children: [
								"共",
								D.turns.length,
								"轮对话 预计约",
								je,
								"分钟"
							]
						}) : null]
					}), /* @__PURE__ */ w("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 6
						},
						children: [
							/* @__PURE__ */ w("button", {
								type: "button",
								className: "btn-ghost-sm",
								onClick: Ae,
								children: [/* @__PURE__ */ C(u, { size: 12 }), /* @__PURE__ */ C("span", { children: "添加一段对话" })]
							}),
							/* @__PURE__ */ w("button", {
								type: "button",
								className: "btn-ghost-sm",
								disabled: D.turns.length === 0,
								onClick: async () => {
									await ue(e, le(S.fileName, D.turns, j)) && (me(!0), setTimeout(() => me(!1), 1600));
								},
								children: [C(H ? r : i, { size: 12 }), /* @__PURE__ */ C("span", { children: H ? "已复制讲稿" : "复制讲稿" })]
							}),
							/* @__PURE__ */ w("button", {
								type: "button",
								className: "btn-secondary-sm",
								disabled: D.turns.length === 0,
								onClick: () => void De(),
								children: [/* @__PURE__ */ C(a, { size: 12 }), /* @__PURE__ */ C("span", { children: "导出讲稿(.md)" })]
							})
						]
					})]
				}), /* @__PURE__ */ C("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 7,
						maxHeight: 270,
						overflowY: "auto",
						paddingRight: 2
					},
					children: D.turns.length === 0 ? /* @__PURE__ */ C("div", {
						style: {
							padding: 24,
							textAlign: "center",
							borderRadius: 8,
							border: "1px dashed var(--border-strong)",
							color: "var(--text-muted)",
							fontSize: 13
						},
						children: "尚无播客对话讲稿。点击上方生成播客讲稿，或点击添加一段对话手动编写脚本。"
					}) : D.turns.map((e, r) => {
						let i = xe === r && K !== "idle", a = e.speaker === "A";
						return /* @__PURE__ */ w("div", {
							ref: (t) => {
								t ? X.current.set(e.id, t) : X.current.delete(e.id);
							},
							style: {
								padding: "8px 10px",
								borderRadius: 7,
								border: i ? "1.5px solid var(--accent)" : "1px solid var(--border-subtle)",
								backgroundColor: i ? "var(--accent-tint)" : "var(--bg-surface)",
								display: "flex",
								alignItems: "flex-start",
								gap: 8
							},
							children: [
								/* @__PURE__ */ C("button", {
									type: "button",
									title: "点击切换发言角色 A 与 B",
									onClick: () => Oe(e.id, { speaker: a ? "B" : "A" }),
									style: {
										flexShrink: 0,
										marginTop: 2,
										minWidth: 56,
										height: 24,
										borderRadius: 999,
										border: "1px solid var(--border-strong)",
										backgroundColor: a ? "var(--accent)" : "var(--bg-chrome)",
										color: a ? "var(--accent-fg)" : "var(--text-primary)",
										fontSize: 11.5,
										fontWeight: 600,
										cursor: "pointer"
									},
									children: j === "zh" ? a ? "主播A" : "嘉宾B" : a ? "Host A" : "Host B"
								}),
								/* @__PURE__ */ C("textarea", {
									className: "form-input",
									rows: 2,
									"aria-label": `第${r + 1}段台词`,
									value: e.text,
									onChange: (t) => Oe(e.id, { text: t.target.value }),
									style: {
										flex: 1,
										fontSize: 12.5,
										lineHeight: 1.5,
										resize: "vertical"
									}
								}),
								/* @__PURE__ */ w("div", {
									style: {
										display: "inline-flex",
										flexDirection: "column",
										gap: 2,
										flexShrink: 0
									},
									children: [
										/* @__PURE__ */ C("button", {
											type: "button",
											className: "icon-btn-sm",
											title: "从此段开始浏览器朗读",
											onClick: () => Se(r),
											children: /* @__PURE__ */ C(l, { size: 11 })
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: "icon-btn-sm",
											title: "上移一段",
											disabled: r === 0,
											onClick: () => $(r, -1),
											children: /* @__PURE__ */ C(n, { size: 11 })
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: "icon-btn-sm",
											title: "下移一段",
											disabled: r === D.turns.length - 1,
											onClick: () => $(r, 1),
											children: /* @__PURE__ */ C(t, { size: 11 })
										}),
										/* @__PURE__ */ C("button", {
											type: "button",
											className: "icon-btn-sm",
											title: "删除此段",
											onClick: () => ke(e.id),
											children: /* @__PURE__ */ C(m, { size: 11 })
										})
									]
								})
							]
						}, e.id);
					})
				})]
			}),
			/* @__PURE__ */ w("div", {
				style: {
					padding: 12,
					borderRadius: 8,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-chrome)",
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ w("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ C("span", {
							style: {
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: "第二步 合成离线播客音频或浏览器即时双人朗读试听"
						}), /* @__PURE__ */ w("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ C("span", {
								className: "form-label",
								style: { margin: 0 },
								children: "语速"
							}), /* @__PURE__ */ w("select", {
								className: "ai-select",
								"aria-label": "播客朗读语速",
								value: String(L),
								onChange: (e) => pe(Number(e.target.value) || 1),
								style: {
									height: 26,
									fontSize: 12
								},
								children: [
									/* @__PURE__ */ C("option", {
										value: "0.85",
										children: "0.85x 舒缓"
									}),
									/* @__PURE__ */ C("option", {
										value: "1",
										children: "1.0x 标准"
									}),
									/* @__PURE__ */ C("option", {
										value: "1.15",
										children: "1.15x 轻快"
									}),
									/* @__PURE__ */ C("option", {
										value: "1.25",
										children: "1.25x 快速"
									})
								]
							})]
						})]
					}),
					/* @__PURE__ */ w("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-primary-sm",
							disabled: B || D.turns.length === 0,
							onClick: () => void Te(),
							children: [/* @__PURE__ */ C(s, { size: 13 }), /* @__PURE__ */ C("span", { children: B ? "正在合成WAV音频" : "合成播客音频并导出(.wav)" })]
						}), K === "idle" ? /* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-secondary-sm",
							disabled: D.turns.length === 0,
							onClick: () => Se(0),
							children: [/* @__PURE__ */ C(h, { size: 13 }), /* @__PURE__ */ C("span", { children: "浏览器即时双人朗读试听" })]
						}) : /* @__PURE__ */ w("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6
							},
							children: [
								/* @__PURE__ */ w("button", {
									type: "button",
									className: "btn-secondary-sm",
									onClick: Ce,
									children: [C(K === "playing" ? c : l, { size: 13 }), /* @__PURE__ */ C("span", { children: K === "playing" ? "暂停朗读" : "继续朗读" })]
								}),
								/* @__PURE__ */ w("button", {
									type: "button",
									className: "btn-ghost-sm",
									style: { color: "var(--danger)" },
									onClick: Z,
									children: [/* @__PURE__ */ C(p, { size: 12 }), /* @__PURE__ */ C("span", { children: "停止" })]
								}),
								/* @__PURE__ */ w("span", {
									className: "tabular-nums",
									style: {
										fontSize: 12,
										color: "var(--text-secondary)"
									},
									children: [
										"正在朗读第",
										xe + 1,
										"/",
										D.turns.length,
										"段"
									]
								})
							]
						})]
					}),
					_e ? /* @__PURE__ */ w("div", {
						style: {
							padding: 10,
							borderRadius: 7,
							border: "1px solid var(--border-strong)",
							backgroundColor: "var(--bg-surface)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 10,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ C("audio", {
							controls: !0,
							src: _e,
							style: {
								flex: "1 1 280px",
								height: 34,
								maxWidth: "100%"
							}
						}), /* @__PURE__ */ w("button", {
							type: "button",
							className: "btn-primary-sm",
							onClick: () => void Ee(),
							children: [/* @__PURE__ */ C(a, { size: 13 }), /* @__PURE__ */ C("span", { children: "保存音频文件(.wav)" })]
						})]
					}) : null
				]
			}),
			/* @__PURE__ */ C("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end"
				},
				children: /* @__PURE__ */ C("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: () => {
						Z(), g();
					},
					children: "关闭"
				})
			})
		]
	});
}
function j({ ctx: e }) {
	let t = x((t) => e.document.subscribe(t), () => e.document.getSnapshot()), n = x((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === k;
	return /* @__PURE__ */ w("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		disabled: !t.isOpen,
		title: "将PDF提炼为双人对话播客讲稿并合成离线音频或即时试听",
		onClick: () => e.slots.openToolModal(n ? null : k),
		children: [/* @__PURE__ */ C(o, { size: 15 }), /* @__PURE__ */ C("span", { children: "播客简报" })]
	});
}
var M = {
	name: O,
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	apply(e) {
		let t = new A();
		e.effect(() => () => {
			typeof window < "u" && "speechSynthesis" in window && window.speechSynthesis.cancel(), t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.podcast-briefing.ribbon",
			pluginId: O,
			order: 50,
			placement: "ribbon",
			label: "播客简报",
			render: () => /* @__PURE__ */ C(j, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: k,
			pluginId: O,
			order: 50,
			title: "PDF转双人播客音频简报",
			summary: "调用本程序基座AI将PDF内容编排为双人对话讲稿，支持本地语音合成导出WAV音频及浏览器双人即时朗读试听。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ C(o, { size: 16 }),
			render: (n) => /* @__PURE__ */ C(fe, {
				ctx: e,
				store: t,
				onClose: n
			})
		});
	}
}, N = M, P = {
	id: "ext.podcast-briefing",
	name: "PDF转双人播客音频简报",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "调用基座AI将全书核心或指定页码编排为可编辑的中英文双人对话播客讲稿，支持本地语音合成导出WAV音频及浏览器即时双人朗读试听。",
	capabilities: [
		"全书、当前页与选页生成3至10分钟中英双人讲稿",
		"可视化对话脚本编辑器与Markdown讲稿导出",
		"本地WAV音频合成试听保存及浏览器双人朗读回退"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	requirements: ["需要配置本程序基座AI", "离线音频导出需要本机 Python 3.10+"],
	requiredDeps: ["base-ai", "python-pdf"],
	originNote: "该插件的双人对话讲稿生成与多声线音频播客简报工作流参考开源项目 souzatharsis/podcastfy 实现。",
	originUrl: "https://github.com/souzatharsis/podcastfy",
	source: "marketplace",
	plugin: M
};
export { P as default, P as manifest, N as plugin };
