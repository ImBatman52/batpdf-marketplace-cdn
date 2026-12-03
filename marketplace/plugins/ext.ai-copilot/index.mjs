// @batpdf-manifest {"id":"ext.ai-copilot","name":"AI文档研读助手","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"提供划词问AI、全文总结、本页精读、识图解页、要点提炼与结构导图，并支持回复页码跳转与导出。","capabilities":["支持全文、当前页与页码范围提问","可交互内容结构导图与节点追问","扫描页自动识图与研读记录导出"],"inject":["document","slots","annotations","ai","host"],"requirements":["需要配置本程序基座AI"],"requiredDeps":["base-ai"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.BookOpenText, n = e.BookmarkPlus, r = e.Check, i = e.ChevronDown, a = e.ChevronRight, o = e.Copy, s = e.Download, c = e.FileSearch, l = e.FileText, u = e.FlaskConical, d = e.Image, f = e.Maximize2, p = e.Minimize2, m = e.Network, h = e.RefreshCw, g = e.Send, _ = e.Settings2, v = e.Sparkles, y = e.Square, b = e.Trash2, x = e.X, S = globalThis.__BATPDF_SDK__.React, C = S.Fragment, w = S.useEffect, ee = S.useRef, T = S.useState, E = S.useSyncExternalStore, D = globalThis.__BATPDF_SDK__.jsxRuntime, te = D.Fragment, O = D.jsx, k = D.jsxs;
// src/plugins/updf-ai/aiSharedUi.tsx
function A(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function j(e, t) {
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
function M(e) {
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
function N(e, t = 0, n = []) {
	for (let r of e) {
		if (n.length >= 40) break;
		let e = "  ".repeat(t), i = r.pageNumber ? ` (第${r.pageNumber}页)` : "";
		n.push(`${e}- ${r.title}${i}`), r.items && r.items.length > 0 && t < 2 && N(r.items, t + 1, n);
	}
	return n;
}
function P(e, t, n) {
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
function F(e) {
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
async function I(e, t) {
	let n = t?.maxChars ?? 9e4, r = e.document.getSnapshot(), i = Math.max(1, r.pageCount || 1), a = (t?.pageNumbers && t.pageNumbers.length > 0 ? Array.from(new Set(t.pageNumbers.filter((e) => e >= 1 && e <= i))).sort((e, t) => e - t) : null) ?? P(i, 80, t?.focusPage), o = [];
	for (let t of a) {
		let n = M(await e.document.extractPageText(t));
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
	let s = F(o), c = r.outline && r.outline.length > 0 ? ["文档书签大纲", ...N(r.outline)].join("\n") : "", l = /* @__PURE__ */ new Map();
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
var L = /（第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页）|\(第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页\)|\[第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页\]|第(\d+)(?:\s*[-–~至、,]\s*(\d+))*\s*页|\(\s*pp?\.?\s*(\d+)(?:\s*[-–~,]\s*(\d+))*\s*\)|\[\s*pp?\.?\s*(\d+)(?:\s*[-–~,]\s*(\d+))*\s*\]|\b(?:pp?\.\s*|p(?=\d))(\d+)(?:\s*[-–~,]\s*\d+)*\b/gi;
function R(e, t, n, r = "txt") {
	if (!e) return [];
	let i = [], a = 0, o = new RegExp(L.source, L.flags), s, c = 0;
	for (; (s = o.exec(e)) !== null;) {
		let o = s.index, l = s[0];
		o > a && i.push(/* @__PURE__ */ O(C, { children: e.slice(a, o) }, `${r}-t-${c++}`));
		let u = l.match(/(\d+)/), d = u ? Number.parseInt(u[1], 10) : NaN;
		if (!(n && Number.isFinite(d) && d >= 1 && (t <= 0 || d <= t))) i.push(/* @__PURE__ */ O(C, { children: l }, `${r}-r-${c++}`));
		else {
			let e = l.match(/(\d+)\s*[-–~至]\s*(\d+)/), t = e ? `第${e[1]}-${e[2]}页` : `第${d}页`;
			i.push(/* @__PURE__ */ O("button", {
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
	return a < e.length && i.push(/* @__PURE__ */ O(C, { children: e.slice(a) }, `${r}-e-${c}`)), i;
}
function z(e, t, n, r = "inl") {
	let i = /(`[^`\n]+`|\*\*[^*\n]+?\*\*|__[^_\n]+?__|\*[^*\n]+?\*)/g, a = [], o = 0, s, c = 0;
	for (; (s = i.exec(e)) !== null;) {
		s.index > o && a.push(...R(e.slice(o, s.index), t, n, `${r}-p-${c++}`));
		let i = s[0];
		i.startsWith("`") && i.endsWith("`") ? a.push(/* @__PURE__ */ O("code", {
			style: {
				fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
				fontSize: "0.9em",
				padding: "1px 4px",
				borderRadius: 4,
				backgroundColor: "var(--bg-chrome)",
				border: "1px solid var(--border-subtle)"
			},
			children: i.slice(1, -1)
		}, `${r}-c-${c++}`)) : i.startsWith("**") && i.endsWith("**") || i.startsWith("__") && i.endsWith("__") ? a.push(/* @__PURE__ */ O("strong", {
			style: { fontWeight: 600 },
			children: R(i.slice(2, -2), t, n, `${r}-bi-${c}`)
		}, `${r}-b-${c++}`)) : i.startsWith("*") && i.endsWith("*") && a.push(/* @__PURE__ */ O("em", { children: R(i.slice(1, -1), t, n, `${r}-ii-${c}`) }, `${r}-i-${c++}`)), o = s.index + i.length;
	}
	return o < e.length && a.push(...R(e.slice(o), t, n, `${r}-end`)), a;
}
function ne({ text: e, maxPage: t = 0, onJumpPage: n }) {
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
			a < r.length && a++, i.push(/* @__PURE__ */ O("pre", {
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
			i.push(/* @__PURE__ */ O("hr", { style: {
				border: "none",
				borderTop: "1px solid var(--border-subtle)",
				margin: "2px 0"
			} }, `blk-${o++}`)), a++;
			continue;
		}
		let s = e.match(/^(#{1,4})\s+(.+)$/);
		if (s) {
			let e = s[1].length, r = s[2].trim();
			i.push(/* @__PURE__ */ O(e <= 2 ? "h3" : "h4", {
				style: {
					margin: i.length > 0 ? "6px 0 1px" : "0 0 1px",
					fontSize: e <= 2 ? "13.5px" : "13px",
					fontWeight: 600,
					lineHeight: 1.4,
					color: "var(--text-primary)"
				},
				children: z(r, t, n, `hd-${o}`)
			}, `blk-${o++}`)), a++;
			continue;
		}
		let c = e.match(/^\*\*([^*]+)\*\*$/);
		if (c) {
			i.push(/* @__PURE__ */ O("h4", {
				style: {
					margin: i.length > 0 ? "6px 0 1px" : "0 0 1px",
					fontSize: "13px",
					fontWeight: 600,
					lineHeight: 1.4,
					color: "var(--text-primary)"
				},
				children: R(c[1], t, n, `shd-${o}`)
			}, `blk-${o++}`)), a++;
			continue;
		}
		if (e.startsWith(">")) {
			let e = [];
			for (; a < r.length && r[a].trim().startsWith(">");) e.push(r[a].trim().replace(/^>\s?/, "")), a++;
			i.push(/* @__PURE__ */ O("blockquote", {
				style: {
					margin: 0,
					padding: "4px 9px",
					borderLeft: "2px solid var(--border-strong)",
					backgroundColor: "var(--bg-chrome)",
					color: "var(--text-secondary)",
					fontSize: "0.96em",
					lineHeight: 1.5
				},
				children: e.map((e, r) => /* @__PURE__ */ O("div", { children: z(e, t, n, `bq-${o}-${r}`) }, r))
			}, `blk-${o++}`));
			continue;
		}
		if (/^[-*•]\s+/.test(e)) {
			let e = [];
			for (; a < r.length && /^[-*•]\s+/.test(r[a].trim());) e.push(r[a].trim().replace(/^[-*•]\s+/, "")), a++;
			i.push(/* @__PURE__ */ O("ul", {
				style: {
					margin: 0,
					paddingLeft: 18,
					display: "flex",
					flexDirection: "column",
					gap: 3
				},
				children: e.map((e, r) => /* @__PURE__ */ O("li", {
					style: { lineHeight: 1.55 },
					children: z(e, t, n, `ul-${o}-${r}`)
				}, r))
			}, `blk-${o++}`));
			continue;
		}
		if (/^\d+[.)]\s+/.test(e)) {
			let e = [];
			for (; a < r.length && /^\d+[.)]\s+/.test(r[a].trim());) e.push(r[a].trim().replace(/^\d+[.)]\s+/, "")), a++;
			i.push(/* @__PURE__ */ O("ol", {
				style: {
					margin: 0,
					paddingLeft: 18,
					display: "flex",
					flexDirection: "column",
					gap: 3
				},
				children: e.map((e, r) => /* @__PURE__ */ O("li", {
					style: { lineHeight: 1.55 },
					children: z(e, t, n, `ol-${o}-${r}`)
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
		i.push(/* @__PURE__ */ O("p", {
			style: {
				margin: 0,
				lineHeight: 1.6
			},
			children: l.map((e, r) => /* @__PURE__ */ k(C, { children: [r > 0 ? "\n" : null, z(e, t, n, `p-${o}-${r}`)] }, r))
		}, `blk-${o++}`));
	}
	return /* @__PURE__ */ O("div", {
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
function re({ reasoning: e, isThinking: t, hasAnswer: n }) {
	let [r, o] = T(!1), [s, c] = T(0);
	w(() => {
		if (!t) {
			c(0);
			return;
		}
		let e = Date.now(), n = window.setInterval(() => {
			c(Math.max(1, Math.floor((Date.now() - e) / 1e3)));
		}, 500);
		return () => window.clearInterval(n);
	}, [t]);
	let l = e?.trim() || "";
	return !t && !l ? null : /* @__PURE__ */ k("div", {
		"data-ai-thinking-box": "true",
		style: {
			borderRadius: 5,
			backgroundColor: "var(--bg-chrome)",
			border: "1px solid var(--border-subtle)",
			padding: "4px 8px",
			display: "flex",
			flexDirection: "column",
			gap: 4
		},
		children: [/* @__PURE__ */ O("div", {
			style: {
				display: "flex",
				alignItems: "center",
				justifyContent: "space-between",
				gap: 6
			},
			children: t && !n ? /* @__PURE__ */ k("span", {
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 5,
					fontSize: "11.5px",
					color: "var(--text-secondary)"
				},
				children: [/* @__PURE__ */ O(v, {
					size: 12,
					style: { color: "var(--accent)" }
				}), /* @__PURE__ */ O("span", {
					className: "tabular-nums",
					children: s > 0 ? `正在组织分析与结论（已思考${s}秒）` : "正在组织分析与结论"
				})]
			}) : /* @__PURE__ */ k("button", {
				type: "button",
				"data-ai-thinking-toggle": "true",
				"aria-expanded": r,
				style: {
					border: "none",
					background: "transparent",
					padding: 0,
					display: "inline-flex",
					alignItems: "center",
					gap: 4,
					fontSize: "11.5px",
					color: "var(--text-muted)",
					cursor: "pointer"
				},
				onClick: () => o((e) => !e),
				children: [O(r ? i : a, { size: 12 }), /* @__PURE__ */ O("span", { children: r ? "收起推理过程" : "查看推理过程" })]
			})
		}), r && l ? /* @__PURE__ */ O("div", {
			"data-ai-thinking-content": "true",
			style: {
				maxHeight: 160,
				overflowY: "auto",
				fontSize: "11.5px",
				lineHeight: 1.5,
				color: "var(--text-muted)",
				whiteSpace: "pre-wrap",
				wordBreak: "break-word",
				paddingTop: 3,
				borderTop: "1px dashed var(--border-subtle)"
			},
			children: l
		}) : null]
	});
}
function ie({ ctx: e, role: t, selectedProfileId: n, onSelectProfileId: r }) {
	let i = E((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	if (i.profiles.length === 0) return null;
	let a = e.ai.resolveProfile(t, n || void 0);
	return /* @__PURE__ */ k("div", {
		"data-ai-model-bar": "true",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexShrink: 0
		},
		children: [/* @__PURE__ */ k("select", {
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
			children: [/* @__PURE__ */ O("option", {
				value: "",
				children: a ? `默认路由 (${a.model})` : "默认路由"
			}), i.profiles.map((e) => /* @__PURE__ */ k("option", {
				value: e.id,
				children: [
					e.name,
					" (",
					e.model,
					")"
				]
			}, e.id))]
		}), /* @__PURE__ */ O("button", {
			type: "button",
			className: "icon-btn-sm",
			title: "配置或测速模型接口",
			"aria-label": "配置或测速模型接口",
			onClick: () => e.ai.openConfigPanel(),
			children: /* @__PURE__ */ O(_, { size: 13 })
		})]
	});
}
// src/plugins/updf-ai/aiCopilotPlugin.tsx
function B() {
	return {
		messages: [],
		mindmap: null,
		collapsedIds: /* @__PURE__ */ new Set(),
		mindmapOpen: !0,
		mindmapExpanded: !1,
		mindmapError: null,
		activeQuote: null,
		busyKind: "idle",
		errorMessage: null,
		cachedDocContext: null
	};
}
function V(e) {
	let t = e instanceof Error ? e.message : String(e || "");
	return /context_length|maximum context|too long|token.*limit|413|exceed/i.test(t);
}
function H(e) {
	let t = e;
	t = t.replace(/<think\s*>[\s\S]*?<\/think\s*>/gi, "").replace(/<thinking\s*>[\s\S]*?<\/thinking\s*>/gi, "").replace(/<thought\s*>[\s\S]*?<\/thought\s*>/gi, "").replace(/<reasoning\s*>[\s\S]*?<\/reasoning\s*>/gi, "").replace(/<\|begin_of_thought\|>[\s\S]*?<\|end_of_thought\|>/g, "").replace(/◁think▷[\s\S]*?◁\/think▷/g, "");
	let n = t.search(/<\/(?:think|thinking|thought|reasoning)\s*>|<\|end_of_thought\|>|◁\/think▷/i);
	return n !== -1 && (t = t.slice(n).replace(/^[^>\n▷]*[>▷]/, "")), t.trim();
}
function U(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		if (r !== "{" && r !== "[") continue;
		let i = r === "{" ? "}" : "]", a = 0, o = !1, s = !1;
		for (let c = n; c < e.length; c++) {
			let l = e[c];
			if (o) s ? s = !1 : l === "\\" ? s = !0 : l === "\"" && (o = !1);
			else if (l === "\"") o = !0;
			else if (l === r) a++;
			else if (l === i && (a--, a === 0)) {
				t.push(e.slice(n, c + 1));
				break;
			}
		}
	}
	return t;
}
function ae(e) {
	let t = new Date(e);
	return `${t.getFullYear()}年${String(t.getMonth() + 1).padStart(2, "0")}月${String(t.getDate()).padStart(2, "0")}日 ${String(t.getHours()).padStart(2, "0")}时${String(t.getMinutes()).padStart(2, "0")}分`;
}
function W(e, t) {
	if (!e || typeof e != "object") return null;
	let n = e, r = (typeof n.title == "string" ? n.title.trim() : typeof n.label == "string" ? n.label.trim() : typeof n.name == "string" ? n.name.trim() : "") || t, i;
	if (typeof n.page == "number" && Number.isFinite(n.page) && n.page >= 1) i = Math.floor(n.page);
	else if (typeof n.page == "string") {
		let e = n.page.match(/\d+/);
		if (e) {
			let t = Number.parseInt(e[0], 10);
			t >= 1 && (i = t);
		}
	}
	let a = Array.isArray(n.children) ? n.children : Array.isArray(n.items) ? n.items : [], o = [];
	for (let e of a) {
		let t = W(e, "要点");
		t && o.push(t);
	}
	return {
		title: r,
		page: i,
		children: o
	};
}
function G(e, t) {
	let n = H(e).replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim(), r = (e) => {
		try {
			return JSON.parse(e);
		} catch {
			try {
				return JSON.parse(e.replace(/,\s*([}\]])/g, "$1"));
			} catch {
				return null;
			}
		}
	}, i = r(n);
	if (!i) {
		let e = U(n), t = null;
		for (let n of e) {
			let e = r(n);
			if (!e || typeof e != "object") continue;
			if (Array.isArray(e)) {
				e.length > 0 && !t && (t = e);
				continue;
			}
			let i = e;
			if (typeof i.title == "string" || typeof i.label == "string" || Array.isArray(i.children) || Array.isArray(i.items)) {
				t = e;
				break;
			}
			t ||= e;
		}
		i = t;
	}
	if (!i) return null;
	if (Array.isArray(i)) {
		let e = i.map((e) => W(e, "论点")).filter((e) => !!e);
		return e.length === 0 ? null : {
			title: t || "论证结构导图",
			children: e
		};
	}
	return W(i, t || "论证结构导图");
}
function K(e, t = 0) {
	let n = "  ".repeat(t), r = e.page ? ` 第${e.page}页` : "", i = `${n}* ${e.title}${r}`;
	return e.children.length === 0 ? i : [i, ...e.children.map((e) => K(e, t + 1))].join("\n");
}
function q(e, t = "0", n = /* @__PURE__ */ new Set()) {
	return e.children.length > 0 && (n.add(t), e.children.forEach((e, r) => {
		q(e, `${t}.${r}`, n);
	})), n;
}
function J(e, t) {
	if (!e || t <= 0) return e;
	let n = /* @__PURE__ */ new Set(), r = e.replace(/\[第\s*(\d+)\s*页\]/g, (e, r) => {
		let i = Number.parseInt(r, 10);
		return !Number.isFinite(i) || i < 1 || i > t ? (Number.isFinite(i) && n.add(i), `[第${r}页（超出1至${t}页范围）]`) : e;
	});
	return n.size === 0 ? r : `${r}\n\n注 检测到引用页码 ${Array.from(n).join("、")} 超出文档实际总页数（${t}页），阅读时请以原文页码为准。`;
}
function Y(e) {
	let t = /* @__PURE__ */ new Set(), n = e.toLowerCase().match(/[a-z0-9_-]{2,}/g) || [];
	for (let e of n) t.add(e);
	let r = e.match(/[\u4e00-\u9fff]{2,}/g) || [];
	for (let e of r) {
		e.length <= 6 && t.add(e);
		for (let n = 0; n <= e.length - 2; n++) t.add(e.slice(n, n + 2));
	}
	return Array.from(t).slice(0, 32);
}
function X(e, t = []) {
	for (let n of e) n.pageNumber && n.title && t.push({
		title: n.title.toLowerCase(),
		pageNumber: n.pageNumber
	}), n.items && n.items.length > 0 && X(n.items, t);
	return t;
}
var oe = class {
	sessions = /* @__PURE__ */ new Map();
	pageTextCache = /* @__PURE__ */ new Map();
	activeController = null;
	listeners = /* @__PURE__ */ new Set();
	version = 0;
	selectedProfileId = "";
	scopeMode = "all";
	rangeInput = "";
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getVersion() {
		return this.version;
	}
	getSelectedProfileId() {
		return this.selectedProfileId;
	}
	setSelectedProfileId(e) {
		this.selectedProfileId = e, this.notify();
	}
	getScopeMode() {
		return this.scopeMode;
	}
	setScopeMode(e) {
		this.scopeMode = e, this.notify();
	}
	getRangeInput() {
		return this.rangeInput;
	}
	setRangeInput(e) {
		this.rangeInput = e, this.notify();
	}
	notify() {
		this.version += 1;
		for (let e of this.listeners) e();
	}
	getSession(e) {
		let t = e || "default", n = this.sessions.get(t);
		return n || (n = B(), this.sessions.set(t, n)), n;
	}
	updateSession(e, t) {
		let n = e || "default", r = this.getSession(n);
		this.sessions.set(n, t(r)), this.notify();
	}
	abortActive() {
		this.activeController &&= (this.activeController.abort(), null);
	}
	dispose() {
		this.abortActive(), this.sessions.clear(), this.listeners.clear();
	}
	pinQuoteFromSelection(e, t) {
		let n = e.document.getSnapshot().fingerprint;
		this.updateSession(n, (e) => ({
			...e,
			activeQuote: {
				text: t.text,
				pageNumber: t.pageNumber
			},
			errorMessage: null
		})), e.slots.setActiveSidebarPanel("ext.ai-copilot.panel");
	}
	clearPinnedQuote(e) {
		this.updateSession(e, (e) => ({
			...e,
			activeQuote: null
		}));
	}
	clearMessages(e) {
		this.updateSession(e, (e) => ({
			...e,
			messages: [],
			errorMessage: null
		}));
	}
	removeMessage(e, t) {
		this.updateSession(e, (e) => ({
			...e,
			messages: e.messages.filter((e) => e.id !== t)
		}));
	}
	clearMindmap(e) {
		this.updateSession(e, (e) => ({
			...e,
			mindmap: null,
			mindmapError: null,
			collapsedIds: /* @__PURE__ */ new Set()
		}));
	}
	toggleMindmapOpen(e) {
		this.updateSession(e, (e) => ({
			...e,
			mindmapOpen: !e.mindmapOpen
		}));
	}
	toggleMindmapExpanded(e) {
		this.updateSession(e, (e) => ({
			...e,
			mindmapExpanded: !e.mindmapExpanded,
			mindmapOpen: !0
		}));
	}
	toggleNodeCollapse(e, t) {
		this.updateSession(e, (e) => {
			let n = new Set(e.collapsedIds);
			return n.has(t) ? n.delete(t) : n.add(t), {
				...e,
				collapsedIds: n
			};
		});
	}
	expandAllNodes(e) {
		this.updateSession(e, (e) => ({
			...e,
			collapsedIds: /* @__PURE__ */ new Set()
		}));
	}
	collapseBranchNodes(e) {
		this.updateSession(e, (e) => {
			if (!e.mindmap) return e;
			let t = q(e.mindmap);
			return t.delete("0"), {
				...e,
				collapsedIds: t
			};
		});
	}
	resolveScopePages(e) {
		let t = e.document.getSnapshot(), n = Math.max(1, t.pageCount || 1);
		if (this.scopeMode === "page") return [t.currentPage];
		if (this.scopeMode === "range" && this.rangeInput.trim()) {
			let e = j(this.rangeInput, n);
			return e.length > 0 ? e : void 0;
		}
	}
	async ensureDocumentContext(e, t, n = 9e4, r, i) {
		if (n === 9e4 && !r && !i) {
			let e = this.getSession(t).cachedDocContext;
			if (e) return e;
		}
		let a = await I(e, {
			maxChars: n,
			focusPage: r,
			pageNumbers: i
		});
		return n === 9e4 && !r && !i && this.updateSession(t, (e) => ({
			...e,
			cachedDocContext: a
		})), a;
	}
	async getCachedPageTexts(e, t, n) {
		let r = this.pageTextCache.get(t);
		r || (r = /* @__PURE__ */ new Map(), this.pageTextCache.set(t, r));
		let i = n.filter((e) => !r.has(e));
		for (let t = 0; t < i.length; t += 6) {
			let n = i.slice(t, t + 6);
			await Promise.all(n.map(async (t) => {
				let n = await e.document.extractPageText(t);
				r.set(t, M(n));
			}));
		}
		return r;
	}
	async buildRetrievedChatContext(e, t, n, r, i, a, o) {
		let s = e.document.getSnapshot(), c = Math.max(1, s.pageCount || 1), l = a && a.length > 0 ? a : c <= 160 ? Array.from({ length: c }, (e, t) => t + 1) : Array.from(/* @__PURE__ */ new Set([
			1,
			2,
			3,
			i,
			...Array.from({ length: 120 }, (e, t) => Math.max(1, Math.min(c, Math.round(1 + t * (c - 1) / 119))))
		])).sort((e, t) => e - t), u = await this.getCachedPageTexts(e, t, l), d = Y(`${n} ${r || ""}`), f = X(s.outline || e.document.getOutline?.() || []), p = l.map((e) => {
			let t = u.get(e) || "", n = t.toLowerCase(), r = 0;
			for (let e of d) {
				let t = 0, i = n.indexOf(e);
				for (; i !== -1 && t < 8;) t += 1, i = n.indexOf(e, i + e.length);
				t > 0 && (r += t * 2.2 / (t + 1.2));
			}
			for (let t of f) if (Math.abs(t.pageNumber - e) <= 1) for (let e of d) t.title.includes(e) && (r += 3.5);
			return e === i ? r += 6 : Math.abs(e - i) <= 1 && (r += 2), e <= 2 && (r += 1.2), {
				pageNumber: e,
				text: t,
				score: r
			};
		});
		p.sort((e, t) => t.score === e.score ? e.pageNumber - t.pageNumber : t.score - e.score);
		let m = [], h = 0;
		for (let e of p) {
			if (!e.text.trim()) continue;
			let t = e.text.length > 6e3 ? `${e.text.slice(0, 6e3)}…` : e.text, n = t.length + 24;
			if (!(h + n > o && m.length > 0) && (m.push({
				pageNumber: e.pageNumber,
				text: t
			}), h += n, h >= o)) break;
		}
		return m.sort((e, t) => e.pageNumber - t.pageNumber), {
			contextText: (f.length > 0 ? `目录导航（共${f.length}节）\n${f.slice(0, 25).map((e) => `* ${e.title} [第${e.pageNumber}页]`).join("\n")}\n\n` : "") + m.map((e) => `--- 第${e.pageNumber}页 ---\n${e.text}`).join("\n\n"),
			coveredPages: m.map((e) => e.pageNumber),
			totalPages: c,
			isSampled: m.length < c
		};
	}
	async buildChunkedMapReduceContext(e, t, n, r, i, a) {
		let o = e.document.getSnapshot(), s = Math.max(1, o.pageCount || 1), c = n && n.length > 0 ? n : s <= 80 ? Array.from({ length: s }, (e, t) => t + 1) : Array.from({ length: 80 }, (e, t) => Math.max(1, Math.min(s, Math.round(1 + t * (s - 1) / 79)))), l = await this.getCachedPageTexts(e, t, c), u = [], d = [], f = [], p = 0;
		for (let e of c) {
			let t = (l.get(e) || "").trim();
			if (!t) continue;
			let n = `--- 第${e}页 ---\n${t.slice(0, 5e3)}`;
			p + n.length > 15e3 && f.length > 0 && (u.push({
				pages: d,
				text: f.join("\n\n")
			}), d = [], f = [], p = 0), d.push(e), f.push(n), p += n.length;
		}
		f.length > 0 && u.push({
			pages: d,
			text: f.join("\n\n")
		});
		let m = [];
		for (let t = 0; t < u.length && !i.aborted; t++) {
			let n = u[t], o = n.pages.length === 1 ? `第${n.pages[0]}页` : `第${n.pages[0]}至${n.pages[n.pages.length - 1]}页`, s = await e.ai.complete({
				role: "summary",
				profileId: r,
				maxTokens: 1600,
				preferFastNoThink: !0,
				expectChinese: !0,
				signal: i,
				messages: [{
					role: "system",
					content: "请对输入的PDF分段正文做高密度要点提炼，保留核心论点、方法细节、实证数据与结论，每条要点后保留对应页码标记 [第N页]，使用平实简体中文分条陈述。"
				}, {
					role: "user",
					content: `任务目标为 ${a}。以下为${o}正文内容。\n\n${n.text}`
				}]
			});
			s.text.trim() && m.push(`=== 分段提炼（${o}） ===\n${s.text.trim()}`);
		}
		return {
			contextText: m.join("\n\n"),
			coveredPages: c,
			totalPages: s,
			isSampled: s > c.length
		};
	}
	finalizeAbortedOrEmptyAssistant(e, t, n) {
		this.updateSession(e, (e) => ({
			...e,
			busyKind: "idle",
			errorMessage: n === void 0 ? e.errorMessage : n,
			messages: e.messages.map((e) => e.id === t ? {
				...e,
				isThinking: !1
			} : e).filter((e) => !(e.id === t && !e.content.trim()))
		}));
	}
	async runDocumentAnalysis(e, t) {
		let n = e.document.getSnapshot();
		if (!n.isOpen || !e.ai.isConfigured()) return;
		let r = n.fingerprint, i = Math.max(1, n.pageCount || 1), a = this.resolveScopePages(e), o = this.selectedProfileId || void 0, s = a ? a.length === 1 ? `第${a[0]}页` : `第${a[0]}至${a[a.length - 1]}页（共${a.length}页）` : `全书（共${i}页）`;
		this.abortActive();
		let c = new AbortController();
		this.activeController = c, this.updateSession(r, (e) => ({
			...e,
			busyKind: t,
			errorMessage: null
		}));
		let l = {
			summary: {
				role: "summary",
				label: "全文核心总结",
				userText: `提炼${s}的核心论点、证据与结论`,
				systemPrompt: "你是资深学术文献与研究报告研读助手。请通读用户提供的文档正文，用准确克制的简体中文输出结构化总结。开头直接点明核心研究问题与结论，随后按逻辑分节展开，覆盖研究动因、理论框架、关键实证或制度证据与主要结论。每条核心论断后用 [第N页] 标明对应页码，具体陈述主语与机制。",
				buildUserPrompt: (e) => `文档名称为《${n.fileName}》，全书共${e.totalPages}页，本次分析范围为${s}` + (e.isSampled && !a ? `（已按前中后代表页提取共${e.coveredPages.length}页）` : "") + `。请使用 ### 小标题分段总结并在结论后标注 [第N页]。\n### 核心问题与主要结论\n### 理论逻辑与分析框架\n### 关键证据与制度材料\n### 结论与延伸启示\n\n${e.contextText}`,
				quotePrefix: `${n.fileName} ${s}核心总结`,
				failText: "生成核心总结失败"
			},
			method: {
				role: "summary",
				label: "方法与贡献",
				userText: `提炼${s}的研究设计与边际贡献`,
				systemPrompt: "你是专业学术审稿研读助手。请提炼文献的研究设计、数据或样本来源、实证模型或制度分析路径，以及相对于既有文献的具体边际推进，并在要点后标注 [第N页]。使用平实克制的简体中文 Markdown 小标题分段输出。",
				buildUserPrompt: (e) => `文档《${n.fileName}》分析范围 ${s}。请按 ### 小标题组织输出。\n### 研究设计与识别路径\n### 数据样本或分析材料\n### 相对既有文献的推进\n\n${e.contextText}`,
				quotePrefix: `${n.fileName} 方法与边际贡献`,
				failText: "提炼方法与贡献失败"
			},
			critique: {
				role: "general",
				label: "审稿局限评析",
				userText: `审视${s}的前提假设与局限边界`,
				systemPrompt: "你是客观克制的同行评审专家。请依据文献正文分析其核心识别假设、样本覆盖与测量局限、结论外推边界以及可进一步检验的问题，并在具体论点后标注 [第N页]。使用直白精准的简体中文分段陈述。",
				buildUserPrompt: (e) => `文档《${n.fileName}》分析范围 ${s}。请按以下 ### 小标题组织审稿评析。\n### 核心前提与识别假设\n### 数据测量与外推边界\n### 可进一步检验的方向\n\n${e.contextText}`,
				quotePrefix: `${n.fileName} 审稿局限评析`,
				failText: "生成审稿局限评析失败"
			}
		}[t], u = Date.now(), d = {
			id: `msg_${u}_u`,
			role: "user",
			content: l.userText,
			actionLabel: l.label,
			pageNumber: a?.[0] ?? n.currentPage,
			createdAt: u
		}, f = `msg_${u}_a`, p = {
			id: f,
			role: "assistant",
			content: "",
			reasoning: "",
			isThinking: !0,
			actionLabel: l.label,
			pageNumber: a?.[0] ?? n.currentPage,
			quote: l.quotePrefix,
			retryAction: () => this.runDocumentAnalysis(e, t),
			createdAt: u + 1
		};
		try {
			let t = await this.ensureDocumentContext(e, r, 9e4, void 0, a);
			if (c.signal.aborted) return;
			if (!t.contextText.trim()) {
				if (a && a.length === 1) {
					this.updateSession(r, (e) => ({
						...e,
						busyKind: "idle"
					})), await this.runVisualPageAnalysis(e);
					return;
				}
				this.updateSession(r, (e) => ({
					...e,
					busyKind: "idle",
					errorMessage: "当前范围未能提取到正文文字，若为扫描版PDF，可使用“识图解页”或OCR工具。"
				}));
				return;
			}
			this.updateSession(r, (e) => ({
				...e,
				messages: [
					...e.messages,
					d,
					p
				]
			}));
			let n = (t) => e.ai.stream({
				role: l.role,
				profileId: o,
				maxTokens: 8192,
				expectChinese: !0,
				signal: c.signal,
				messages: [{
					role: "system",
					content: l.systemPrompt
				}, {
					role: "user",
					content: l.buildUserPrompt(t)
				}]
			}, (e) => {
				c.signal.aborted || this.updateSession(r, (t) => ({
					...t,
					messages: t.messages.map((t) => t.id === f ? {
						...t,
						content: e.text,
						reasoning: e.reasoning,
						isThinking: e.isThinking
					} : t)
				}));
			}), s;
			try {
				s = await n(t);
			} catch (i) {
				if (!c.signal.aborted && V(i)) {
					let i = await this.buildChunkedMapReduceContext(e, r, a, o, c.signal, l.label);
					s = await n(i.contextText.trim() ? i : t);
				} else throw i;
			}
			if (c.signal.aborted) return;
			let u = s.text.trim() ? J(s.text.trim(), i) : "模型返回为空，请重试。";
			this.updateSession(r, (e) => ({
				...e,
				busyKind: "idle",
				messages: e.messages.map((e) => e.id === f ? {
					...e,
					content: u,
					reasoning: s.reasoning || e.reasoning,
					isThinking: !1
				} : e)
			}));
		} catch (e) {
			if (c.signal.aborted) {
				this.finalizeAbortedOrEmptyAssistant(r, f, null);
				return;
			}
			this.finalizeAbortedOrEmptyAssistant(r, f, e instanceof Error ? e.message : l.failText);
		} finally {
			this.activeController === c && (this.activeController = null);
		}
	}
	async runPageAnalysis(e) {
		let t = e.document.getSnapshot();
		if (!t.isOpen || !e.ai.isConfigured()) return;
		let n = t.fingerprint, r = t.currentPage, i = this.selectedProfileId || void 0;
		this.abortActive();
		let a = new AbortController();
		this.activeController = a, this.updateSession(n, (e) => ({
			...e,
			busyKind: "page",
			errorMessage: null
		}));
		let o = Date.now(), s = `msg_${o}_a`;
		try {
			let c = M(await e.document.extractPageText(r));
			if (a.signal.aborted) return;
			if (!c.trim()) {
				this.updateSession(n, (e) => ({
					...e,
					busyKind: "idle"
				})), await this.runVisualPageAnalysis(e);
				return;
			}
			let l = c.length > 16e3 ? `${c.slice(0, 16e3)}` : c, u = {
				id: `msg_${o}_u`,
				role: "user",
				content: `精读解析第${r}页内容`,
				actionLabel: `第${r}页精读`,
				pageNumber: r,
				createdAt: o
			}, d = {
				id: s,
				role: "assistant",
				content: "",
				reasoning: "",
				isThinking: !0,
				actionLabel: `第${r}页精读`,
				pageNumber: r,
				quote: `第${r}页精读解析`,
				retryAction: () => this.runPageAnalysis(e),
				createdAt: o + 1
			};
			this.updateSession(n, (e) => ({
				...e,
				messages: [
					...e.messages,
					u,
					d
				]
			}));
			let f = await e.ai.stream({
				role: "general",
				profileId: i,
				maxTokens: 8192,
				expectChinese: !0,
				signal: a.signal,
				messages: [{
					role: "system",
					content: "你是专业的PDF精读助手。请结合所在文档主题对单页正文进行精准拆解，使用简体中文 Markdown ### 小标题（如 ### 本页核心命题、### 论证推进与关键细节、### 概念或数据要点）直接呈现要点，语言平实克制。"
				}, {
					role: "user",
					content: `文档《${t.fileName}》（共${t.pageCount}页），以下为第${r}页正文，请精读解析。\n\n${l}`
				}]
			}, (e) => {
				a.signal.aborted || this.updateSession(n, (t) => ({
					...t,
					messages: t.messages.map((t) => t.id === s ? {
						...t,
						content: e.text,
						reasoning: e.reasoning,
						isThinking: e.isThinking
					} : t)
				}));
			});
			if (a.signal.aborted) return;
			this.updateSession(n, (e) => ({
				...e,
				busyKind: "idle",
				messages: e.messages.map((e) => e.id === s ? {
					...e,
					content: f.text.trim() || "模型返回为空，请重试。",
					reasoning: f.reasoning || e.reasoning,
					isThinking: !1
				} : e)
			}));
		} catch (e) {
			if (a.signal.aborted) {
				this.finalizeAbortedOrEmptyAssistant(n, s, null);
				return;
			}
			this.finalizeAbortedOrEmptyAssistant(n, s, e instanceof Error ? e.message : "本页精读解析失败");
		} finally {
			this.activeController === a && (this.activeController = null);
		}
	}
	async runVisualPageAnalysis(e) {
		let t = e.document.getSnapshot();
		if (!t.isOpen || !e.ai.isConfigured()) return;
		let n = t.fingerprint, r = t.currentPage, i = this.selectedProfileId || void 0, a = e.ai.resolveProfile("vision", i);
		if (a && !a.supportsVision) {
			this.updateSession(n, (e) => ({
				...e,
				errorMessage: `当前模型 ${a.name} 未勾选支持多模态图像输入，请在右上角模型配置中选用支持视觉的模型（如 GPT-4o、Claude、Gemini 或 Qwen-VL）。`
			}));
			return;
		}
		this.abortActive();
		let o = new AbortController();
		this.activeController = o, this.updateSession(n, (e) => ({
			...e,
			busyKind: "vision",
			errorMessage: null
		}));
		let s = Date.now(), c = `msg_${s}_a`;
		try {
			let [t, a] = await Promise.all([e.document.renderPageToPngBytes(r, 1.8), e.document.extractPageText(r)]);
			if (o.signal.aborted) return;
			if (!t) {
				this.updateSession(n, (e) => ({
					...e,
					busyKind: "idle",
					errorMessage: `第${r}页图像渲染失败`
				}));
				return;
			}
			let l = A(t), u = M(a).slice(0, 4e3), d = {
				id: `msg_${s}_u`,
				role: "user",
				content: `识图解读第${r}页中的图表、公式或扫描正文`,
				actionLabel: `第${r}页识图解读`,
				pageNumber: r,
				createdAt: s
			}, f = {
				id: c,
				role: "assistant",
				content: "",
				reasoning: "",
				isThinking: !0,
				actionLabel: `第${r}页识图解读`,
				pageNumber: r,
				quote: `第${r}页图表与页面视觉解读`,
				retryAction: () => this.runVisualPageAnalysis(e),
				createdAt: s + 1
			};
			this.updateSession(n, (e) => ({
				...e,
				messages: [
					...e.messages,
					d,
					f
				]
			}));
			let p = await e.ai.stream({
				role: "vision",
				profileId: i,
				maxTokens: 8192,
				expectChinese: !0,
				signal: o.signal,
				messages: [{
					role: "system",
					content: "你是学术PDF多模态研读助手。请仔细查看页面截图中的图表趋势、数据表数值、数学公式推导或扫描版文字，使用简体中文 Markdown ### 小标题（如 ### 页面核心信息、### 图表与数据发现、### 公式或细节解读）条理清晰地解答。"
				}, {
					role: "user",
					content: [{
						type: "text",
						text: `请结合第${r}页整页图像（以及可选辅助文本）解读本页重点。\n${u ? `辅助文字线索\n${u}` : ""}`
					}, {
						type: "image",
						mimeType: "image/png",
						base64Data: l
					}]
				}]
			}, (e) => {
				o.signal.aborted || this.updateSession(n, (t) => ({
					...t,
					messages: t.messages.map((t) => t.id === c ? {
						...t,
						content: e.text,
						reasoning: e.reasoning,
						isThinking: e.isThinking
					} : t)
				}));
			});
			if (o.signal.aborted) return;
			this.updateSession(n, (e) => ({
				...e,
				busyKind: "idle",
				messages: e.messages.map((e) => e.id === c ? {
					...e,
					content: p.text.trim() || "模型返回为空，请重试。",
					reasoning: p.reasoning || e.reasoning,
					isThinking: !1
				} : e)
			}));
		} catch (e) {
			if (o.signal.aborted) {
				this.finalizeAbortedOrEmptyAssistant(n, c, null);
				return;
			}
			this.finalizeAbortedOrEmptyAssistant(n, c, e instanceof Error ? e.message : "本页识图解读失败");
		} finally {
			this.activeController === o && (this.activeController = null);
		}
	}
	async runMindmap(e) {
		let t = e.document.getSnapshot();
		if (!t.isOpen || !e.ai.isConfigured()) return;
		let n = t.fingerprint, r = this.selectedProfileId || void 0, i = this.resolveScopePages(e);
		this.abortActive();
		let a = new AbortController();
		this.activeController = a, this.updateSession(n, (e) => ({
			...e,
			busyKind: "mindmap",
			mindmapError: null,
			errorMessage: null,
			mindmapOpen: !0
		}));
		try {
			let o = await this.ensureDocumentContext(e, n, 9e4, void 0, i);
			if (a.signal.aborted) return;
			if (!o.contextText.trim()) {
				this.updateSession(n, (e) => ({
					...e,
					busyKind: "idle",
					mindmapError: "当前文档未能提取到正文文字，无法生成论证结构导图。"
				}));
				return;
			}
			let s = async (t) => e.ai.complete({
				role: "summary",
				profileId: r,
				maxTokens: 8192,
				preferFastNoThink: !0,
				expectJson: !0,
				signal: a.signal,
				messages: [{
					role: "system",
					content: "Extract a structured argument mindmap from the PDF text. Output ONLY raw valid JSON matching {\"title\": string, \"page\"?: number, \"children\"?: [...]}. Keep titles concise in Simplified Chinese (6 to 24 characters), 2 to 4 levels deep, covering intro, method, evidence, and conclusion with integer \"page\" numbers."
				}, {
					role: "user",
					content: `请根据下面文档正文生成论证结构导图JSON树。\n\n${t.contextText}`
				}]
			}), c;
			try {
				c = await s(o);
			} catch (t) {
				if (!a.signal.aborted && V(t)) {
					let t = await this.buildChunkedMapReduceContext(e, n, i, r, a.signal, "生成全书论证结构导图");
					c = await s(t.contextText.trim() ? t : o);
				} else throw t;
			}
			if (a.signal.aborted) return;
			let l = G(c.text, t.fileName.replace(/\.pdf$/i, ""));
			if (!l) {
				this.updateSession(n, (e) => ({
					...e,
					busyKind: "idle",
					mindmapError: "模型返回的结构未能解析为导图JSON，请点击重新生成。"
				}));
				return;
			}
			this.updateSession(n, (e) => ({
				...e,
				busyKind: "idle",
				mindmap: l,
				mindmapOpen: !0,
				mindmapError: null,
				collapsedIds: /* @__PURE__ */ new Set()
			}));
		} catch (e) {
			if (a.signal.aborted) {
				this.updateSession(n, (e) => ({
					...e,
					busyKind: "idle"
				}));
				return;
			}
			this.updateSession(n, (t) => ({
				...t,
				busyKind: "idle",
				mindmapError: e instanceof Error ? e.message : "生成论证结构导图失败"
			}));
		} finally {
			this.activeController === a && (this.activeController = null);
		}
	}
	async runQuotePrompt(e, t) {
		let n = e.document.getSnapshot(), r = this.getSession(n.fingerprint);
		r.activeQuote && await this.sendChat(e, t, r.activeQuote);
	}
	async sendChat(e, t, n) {
		let r = t.trim(), i = e.document.getSnapshot();
		if (!r || !i.isOpen || !e.ai.isConfigured()) return;
		let a = i.fingerprint, o = this.getSession(a), s = n === void 0 ? o.activeQuote : n, c = this.selectedProfileId || void 0, l = this.resolveScopePages(e), u = /[\u4e00-\u9fff]/.test(r);
		this.abortActive();
		let d = new AbortController();
		this.activeController = d;
		let f = Date.now(), p = s ? s.pageNumber : l?.[0] ?? i.currentPage, m = {
			id: `msg_${f}_u`,
			role: "user",
			content: s ? `${r}\n摘录自第${s.pageNumber}页 ${s.text.slice(0, 120)}${s.text.length > 120 ? "…" : ""}` : r,
			actionLabel: s ? `第${s.pageNumber}页摘录问答` : void 0,
			pageNumber: p,
			createdAt: f
		}, h = `msg_${f}_a`, g = {
			id: h,
			role: "assistant",
			content: "",
			reasoning: "",
			isThinking: !0,
			pageNumber: p,
			quote: s ? s.text : r,
			retryAction: () => this.sendChat(e, t, n),
			createdAt: f + 1
		}, _ = o.messages.filter((e) => e.content.trim().length > 0).slice(-6);
		this.updateSession(a, (e) => ({
			...e,
			busyKind: "chat",
			errorMessage: null,
			messages: [
				...e.messages,
				m,
				g
			]
		}));
		try {
			let [t, n] = await Promise.all([this.buildRetrievedChatContext(e, a, r, s?.text, p, l, 75e3), e.document.extractPageText(p)]);
			if (d.signal.aborted) return;
			let o = M(n), f = _.map((e) => ({
				role: e.role,
				content: e.content
			})), m = (e) => {
				let t = [];
				e.contextText.trim() && t.push(`全书参考正文（共${e.totalPages}页）\n${e.contextText}`), o.trim() && !e.coveredPages.includes(p) && t.push(`当前重点关注第${p}页正文\n${o.slice(0, 8e3)}`);
				let n = t.join("\n\n"), a = s ? `请结合第${s.pageNumber}页的以下选中内容回答问题。\n选中内容为 ${s.text}\n用户提问为 ${r}` : r;
				return [
					{
						role: "system",
						content: "你是嵌入PDF阅读器的AI问答助手。请严格依据提供的文档正文回答问题，在关键依据后标明 [第N页]；若文档未提及请直接说明未见相关内容。使用自然平实的简体中文 Markdown 组织答案。"
					},
					...n ? [{
						role: "user",
						content: `以下为文档《${i.fileName}》的正文参考内容，当前聚焦第${p}页。\n\n${n}`
					}, {
						role: "assistant",
						content: "已读取文档正文内容，请提出具体问题。"
					}] : [],
					...f,
					{
						role: "user",
						content: a
					}
				];
			}, g = (t) => e.ai.stream({
				role: "general",
				profileId: c,
				maxTokens: 8192,
				expectChinese: u,
				signal: d.signal,
				messages: m(t)
			}, (e) => {
				d.signal.aborted || this.updateSession(a, (t) => ({
					...t,
					messages: t.messages.map((t) => t.id === h ? {
						...t,
						content: e.text,
						reasoning: e.reasoning,
						isThinking: e.isThinking
					} : t)
				}));
			}), v;
			try {
				v = await g(t);
			} catch (t) {
				if (!d.signal.aborted && V(t)) v = await g(await this.buildRetrievedChatContext(e, a, r, s?.text, p, l, 22e3));
				else throw t;
			}
			if (d.signal.aborted) return;
			let y = Math.max(1, i.pageCount || 1), b = v.text.trim() ? J(v.text.trim(), y) : "模型返回为空，请重试。";
			this.updateSession(a, (e) => ({
				...e,
				busyKind: "idle",
				messages: e.messages.map((e) => e.id === h ? {
					...e,
					content: b,
					reasoning: v.reasoning || e.reasoning,
					isThinking: !1
				} : e)
			}));
		} catch (e) {
			if (d.signal.aborted) {
				this.finalizeAbortedOrEmptyAssistant(a, h, null);
				return;
			}
			this.finalizeAbortedOrEmptyAssistant(a, h, e instanceof Error ? e.message : "问答请求失败");
		} finally {
			this.activeController === d && (this.activeController = null);
		}
	}
};
function Z({ node: e, nodePath: t, depth: n, collapsedIds: r, disabled: o, onToggleCollapse: s, onJumpPage: c, onAskNode: l }) {
	let u = e.children.length > 0, d = r.has(t), f = n === 0;
	return /* @__PURE__ */ k("div", {
		style: {
			marginLeft: n === 0 ? 0 : 10,
			paddingLeft: n === 0 ? 0 : 8,
			borderLeft: n === 0 ? "none" : "1px solid var(--border-subtle)",
			marginTop: n === 0 ? 0 : 4
		},
		children: [/* @__PURE__ */ k("div", {
			style: {
				display: "flex",
				alignItems: "flex-start",
				gap: 5,
				padding: f ? "6px 8px" : "4px 6px",
				borderRadius: 6,
				backgroundColor: f ? "var(--accent-tint)" : "transparent",
				border: f ? "1px solid var(--border-subtle)" : "none"
			},
			children: [
				u ? /* @__PURE__ */ O("button", {
					type: "button",
					className: "icon-btn-sm",
					style: {
						width: 18,
						height: 18,
						marginTop: 1,
						flexShrink: 0
					},
					"aria-label": d ? "展开节点" : "折叠节点",
					onClick: () => s(t),
					children: O(d ? a : i, { size: 13 })
				}) : /* @__PURE__ */ O("span", {
					"aria-hidden": "true",
					style: {
						width: 6,
						height: 6,
						borderRadius: "999px",
						backgroundColor: "var(--accent)",
						marginTop: 7,
						marginLeft: 6,
						marginRight: 6,
						flexShrink: 0
					}
				}),
				/* @__PURE__ */ O("span", {
					style: {
						flex: 1,
						minWidth: 0,
						fontSize: "var(--text-sm)",
						lineHeight: 1.45,
						fontWeight: f ? 600 : n === 1 ? 500 : 400,
						color: f ? "var(--accent)" : "var(--text-primary)",
						wordBreak: "break-word"
					},
					children: e.title
				}),
				f ? null : /* @__PURE__ */ O("button", {
					type: "button",
					className: "btn-ghost-sm",
					style: {
						height: 20,
						padding: "0 5px",
						fontSize: "11.5px",
						flexShrink: 0
					},
					disabled: o,
					title: `针对「${e.title}」追问细节`,
					onClick: () => l(e),
					children: "追问"
				}),
				e.page ? /* @__PURE__ */ k("button", {
					type: "button",
					className: "btn-ghost-sm tabular-nums",
					style: {
						height: 20,
						padding: "0 6px",
						fontSize: "var(--text-sm)",
						backgroundColor: "var(--accent-tint)",
						borderRadius: 4,
						flexShrink: 0
					},
					title: `跳转至第${e.page}页`,
					onClick: () => c(e.page),
					children: [
						"第",
						e.page,
						"页"
					]
				}) : null
			]
		}), u && !d ? /* @__PURE__ */ O("div", { children: e.children.map((e, i) => /* @__PURE__ */ O(Z, {
			node: e,
			nodePath: `${t}.${i}`,
			depth: n + 1,
			collapsedIds: r,
			disabled: o,
			onToggleCollapse: s,
			onJumpPage: c,
			onAskNode: l
		}, `${t}.${i}`)) }) : null]
	});
}
function se({ ctx: e, store: n, selection: r, clearSelection: i }) {
	return /* @__PURE__ */ k("button", {
		type: "button",
		className: "selection-text-btn",
		title: "发送选中文本或公式到AI助手",
		onMouseDown: (e) => e.preventDefault(),
		onClick: () => {
			n.pinQuoteFromSelection(e, r), i();
		},
		children: [/* @__PURE__ */ O(t, { size: 15 }), /* @__PURE__ */ O("span", { children: "问AI" })]
	});
}
function ce({ ctx: e }) {
	let n = E((t) => e.slots.subscribe(t), () => e.slots.getActiveSidebarPanelId());
	return /* @__PURE__ */ k("button", {
		type: "button",
		className: `toolbar-plugin-btn${E((t) => e.slots.subscribe(t), () => e.slots.isSidebarOpen()) && n === "ext.ai-copilot.panel" ? " is-active" : ""}`,
		title: "打开AI助手侧栏",
		onClick: () => e.slots.setActiveSidebarPanel("ext.ai-copilot.panel"),
		children: [/* @__PURE__ */ O(t, { size: 15 }), /* @__PURE__ */ O("span", { children: "AI助手" })]
	});
}
function le({ ctx: e, description: t }) {
	return /* @__PURE__ */ k("div", {
		style: {
			margin: "8px 4px",
			padding: 14,
			borderRadius: 6,
			backgroundColor: "var(--bg-surface)",
			border: "1px solid var(--border-subtle)",
			display: "flex",
			flexDirection: "column",
			gap: 10
		},
		children: [
			/* @__PURE__ */ k("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 6,
					fontWeight: 600
				},
				children: [/* @__PURE__ */ O(_, {
					size: 15,
					style: { color: "var(--accent)" }
				}), /* @__PURE__ */ O("span", { children: "尚未配置AI模型" })]
			}),
			/* @__PURE__ */ O("p", {
				style: {
					margin: 0,
					fontSize: "var(--text-sm)",
					lineHeight: 1.55,
					color: "var(--text-secondary)"
				},
				children: t
			}),
			/* @__PURE__ */ O("button", {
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
	});
}
function ue({ ctx: e, store: _ }) {
	let v = E((t) => e.document.subscribe(t), () => e.document.getSnapshot()), S = E((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	E((e) => _.subscribe(e), () => _.getVersion());
	let [C, D] = T(""), [A, j] = T(null), [M, N] = T(null), [P, F] = T(!1), [I, L] = T(!1), R = ee(null), z = _.getSession(v.fingerprint), B = z.busyKind !== "idle", V = z.messages[z.messages.length - 1], H = _.getScopeMode(), U = _.getRangeInput();
	if (w(() => {
		R.current?.scrollIntoView({
			behavior: "smooth",
			block: "end"
		});
	}, [
		z.messages.length,
		z.busyKind,
		V?.content.length
	]), !S.isConfigured) return /* @__PURE__ */ O(le, {
		ctx: e,
		description: "统一配置模型接口后，即可使用全文核心总结、本页精读、识图解读图表、方法贡献提炼、审稿评析、论证导图与文档问答。"
	});
	if (!v.isOpen) return /* @__PURE__ */ O("p", {
		className: "sidebar-empty",
		children: "打开PDF文档后，即可在此使用全文总结、本页精读、图表公式解读、方法贡献、审稿评析、论证结构导图与文档问答。"
	});
	let W = (t) => {
		t.content.trim() && (e.annotations.addNote({
			pageNumber: t.pageNumber ?? v.currentPage,
			x: .85,
			y: .14,
			content: t.content,
			quote: t.quote
		}), j(t.id), window.setTimeout(() => {
			j((e) => e === t.id ? null : e);
		}, 1800));
	}, G = async (e, t) => {
		if (t.trim()) try {
			await navigator.clipboard.writeText(t), N(e), window.setTimeout(() => {
				N((t) => t === e ? null : t);
			}, 1500);
		} catch {}
	}, q = async () => {
		if (z.mindmap) try {
			await navigator.clipboard.writeText(K(z.mindmap)), F(!0), window.setTimeout(() => F(!1), 1500);
		} catch {}
	}, J = async () => {
		let t = (v.fileName || "文档").replace(/\.pdf$/i, ""), n = [`# ${t} 研读记录`, `导出时间 ${ae(Date.now())}`];
		z.mindmap && n.push(`## 论证结构导图\n\n${K(z.mindmap)}`);
		let r = z.messages.filter((e) => e.content.trim().length > 0);
		if (r.length > 0) {
			let e = r.map((e) => `${e.role === "user" ? `### ${e.actionLabel || "提问"}${e.pageNumber ? ` 第${e.pageNumber}页` : ""}` : `### ${e.actionLabel || "AI助手回复"}${e.pageNumber ? ` 第${e.pageNumber}页` : ""}`}\n\n${e.content}`);
			n.push(`## 研读对话记录\n\n${e.join("\n\n")}`);
		}
		let i = `${n.join("\n\n")}\n`, a = new TextEncoder().encode(i);
		await e.host.saveBinaryFile(`${t}研读记录.md`, a, [{
			name: "Markdown 文档",
			extensions: ["md"]
		}]) && (L(!0), window.setTimeout(() => L(!1), 1800));
	}, Y = () => {
		if (!C.trim() || B) return;
		let t = C;
		D(""), document.activeElement instanceof HTMLElement && document.activeElement.blur(), _.sendChat(e, t);
	}, X = z.messages.some((e) => e.content.trim().length > 0) || z.mindmap !== null;
	return /* @__PURE__ */ k("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			height: "100%",
			minHeight: 0,
			gap: 8
		},
		children: [
			/* @__PURE__ */ O(ie, {
				ctx: e,
				role: "general",
				selectedProfileId: _.getSelectedProfileId(),
				onSelectProfileId: (e) => _.setSelectedProfileId(e)
			}),
			/* @__PURE__ */ k("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 5,
					flexShrink: 0
				},
				children: [/* @__PURE__ */ O("div", {
					className: "segmented-toggle",
					role: "group",
					"aria-label": "分析范围",
					style: {
						flex: 1,
						display: "grid",
						gridTemplateColumns: "repeat(3, minmax(0, 1fr))"
					},
					children: [
						["all", "全书"],
						["page", `第${v.currentPage}页`],
						["range", "指定页段"]
					].map(([e, t]) => /* @__PURE__ */ O("button", {
						type: "button",
						className: `segmented-btn${H === e ? " is-active" : ""}`,
						style: {
							justifyContent: "center",
							height: 22,
							fontSize: "12px",
							padding: "0 4px"
						},
						onClick: () => _.setScopeMode(e),
						children: t
					}, e))
				}), H === "range" ? /* @__PURE__ */ O("input", {
					type: "text",
					className: "form-input tabular-nums",
					"aria-label": "自定义页码范围",
					placeholder: "1-5, 10",
					style: {
						width: 92,
						height: 26,
						fontSize: "12px",
						padding: "0 6px"
					},
					value: U,
					onChange: (e) => _.setRangeInput(e.target.value)
				}) : null]
			}),
			/* @__PURE__ */ k("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 5,
					flexShrink: 0
				},
				children: [/* @__PURE__ */ k("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
						gap: 5
					},
					children: [
						/* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								width: "100%",
								justifyContent: "center",
								padding: "0 6px"
							},
							disabled: B,
							onClick: () => void _.runDocumentAnalysis(e, "summary"),
							children: [/* @__PURE__ */ O(l, { size: 14 }), /* @__PURE__ */ O("span", { children: z.busyKind === "summary" ? "总结中" : "全文核心总结" })]
						}),
						/* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								width: "100%",
								justifyContent: "center",
								padding: "0 6px"
							},
							disabled: B,
							onClick: () => void _.runPageAnalysis(e),
							children: [/* @__PURE__ */ O(t, { size: 14 }), /* @__PURE__ */ O("span", { children: z.busyKind === "page" ? "解析中" : "本页精读解析" })]
						}),
						/* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								width: "100%",
								justifyContent: "center",
								padding: "0 6px"
							},
							disabled: B,
							title: "提炼研究设计与边际贡献",
							onClick: () => void _.runDocumentAnalysis(e, "method"),
							children: [/* @__PURE__ */ O(u, { size: 14 }), /* @__PURE__ */ O("span", { children: z.busyKind === "method" ? "提炼中" : "方法与贡献" })]
						}),
						/* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-secondary-sm",
							style: {
								width: "100%",
								justifyContent: "center",
								padding: "0 6px"
							},
							disabled: B,
							title: "方法假设与潜在局限审视",
							onClick: () => void _.runDocumentAnalysis(e, "critique"),
							children: [/* @__PURE__ */ O(c, { size: 14 }), /* @__PURE__ */ O("span", { children: z.busyKind === "critique" ? "评析中" : "审稿局限评析" })]
						})
					]
				}), /* @__PURE__ */ k("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "1fr 1fr",
						gap: 5
					},
					children: [/* @__PURE__ */ k("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: {
							width: "100%",
							justifyContent: "center",
							padding: "0 6px"
						},
						disabled: B,
						title: "用视觉大模型解读当前页的图表、公式与扫描文字",
						onClick: () => void _.runVisualPageAnalysis(e),
						children: [/* @__PURE__ */ O(d, { size: 14 }), /* @__PURE__ */ O("span", { children: z.busyKind === "vision" ? "识图中" : "识图解页" })]
					}), /* @__PURE__ */ k("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: {
							width: "100%",
							justifyContent: "center",
							padding: "0 6px"
						},
						disabled: B,
						onClick: () => void _.runMindmap(e),
						children: [/* @__PURE__ */ O(m, { size: 14 }), /* @__PURE__ */ O("span", { children: z.busyKind === "mindmap" ? "生成中" : "生成论证结构导图" })]
					})]
				})]
			}),
			z.activeQuote ? /* @__PURE__ */ k("section", {
				"aria-label": "已选中摘录",
				style: {
					borderRadius: 6,
					border: "1px solid var(--border-subtle)",
					borderLeft: "2px solid var(--accent)",
					backgroundColor: "var(--bg-surface)",
					padding: "8px 10px",
					flexShrink: 0,
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [
					/* @__PURE__ */ k("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 6
						},
						children: [/* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-ghost-sm tabular-nums",
							style: {
								height: 22,
								padding: "0 6px",
								fontSize: "var(--text-sm)",
								backgroundColor: "var(--bg-hover)",
								color: "var(--text-primary)"
							},
							onClick: () => e.document.goToPage(z.activeQuote.pageNumber, void 0, { instant: !0 }),
							children: [
								"第",
								z.activeQuote.pageNumber,
								"页摘录"
							]
						}), /* @__PURE__ */ O("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "清除摘录",
							"aria-label": "清除摘录",
							onClick: () => _.clearPinnedQuote(v.fingerprint),
							children: /* @__PURE__ */ O(x, { size: 13 })
						})]
					}),
					/* @__PURE__ */ O("blockquote", {
						style: {
							margin: 0,
							padding: "5px 8px",
							borderLeft: "2px solid var(--border-strong)",
							backgroundColor: "var(--bg-chrome)",
							fontSize: "var(--text-sm)",
							lineHeight: 1.45,
							color: "var(--text-secondary)",
							maxHeight: 68,
							overflowY: "auto",
							whiteSpace: "pre-wrap",
							wordBreak: "break-word"
						},
						children: z.activeQuote.text
					}),
					/* @__PURE__ */ k("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 4
						},
						children: [
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 24,
									padding: "0 7px",
									fontSize: "var(--text-sm)",
									border: "1px solid var(--border-subtle)"
								},
								disabled: B,
								onClick: () => void _.runQuotePrompt(e, "解析这段逻辑"),
								children: "解析这段逻辑"
							}),
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 24,
									padding: "0 7px",
									fontSize: "var(--text-sm)",
									border: "1px solid var(--border-subtle)"
								},
								disabled: B,
								onClick: () => void _.runQuotePrompt(e, "解释公式变量"),
								children: "解释公式变量"
							}),
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 24,
									padding: "0 7px",
									fontSize: "var(--text-sm)",
									border: "1px solid var(--border-subtle)"
								},
								disabled: B,
								onClick: () => void _.runQuotePrompt(e, "提炼核心论点"),
								children: "提炼核心论点"
							})
						]
					})
				]
			}) : null,
			z.mindmap || z.mindmapError ? /* @__PURE__ */ k("section", {
				"aria-label": "论证结构导图",
				style: {
					borderRadius: 6,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-surface)",
					padding: "8px 10px",
					flexShrink: 0,
					maxHeight: z.mindmapOpen ? z.mindmapExpanded ? 460 : 240 : "none",
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [/* @__PURE__ */ k("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 6
					},
					children: [/* @__PURE__ */ k("button", {
						type: "button",
						style: {
							border: "none",
							background: "transparent",
							padding: 0,
							display: "inline-flex",
							alignItems: "center",
							gap: 4,
							fontSize: "var(--text-sm)",
							fontWeight: 600,
							cursor: "pointer",
							color: "var(--text-primary)"
						},
						onClick: () => _.toggleMindmapOpen(v.fingerprint),
						children: [O(z.mindmapOpen ? i : a, { size: 14 }), /* @__PURE__ */ O("span", { children: "论证结构导图" })]
					}), /* @__PURE__ */ k("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 2
						},
						children: [z.mindmap && z.mindmapOpen ? /* @__PURE__ */ k(te, { children: [
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 22,
									padding: "0 5px",
									fontSize: "var(--text-sm)"
								},
								onClick: () => _.expandAllNodes(v.fingerprint),
								children: "展开"
							}),
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "btn-ghost-sm",
								style: {
									height: 22,
									padding: "0 5px",
									fontSize: "var(--text-sm)"
								},
								onClick: () => _.collapseBranchNodes(v.fingerprint),
								children: "折叠"
							}),
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "icon-btn-sm",
								title: z.mindmapExpanded ? "缩小导图框" : "放大展开导图",
								"aria-label": z.mindmapExpanded ? "缩小导图框" : "放大展开导图",
								onClick: () => _.toggleMindmapExpanded(v.fingerprint),
								children: O(z.mindmapExpanded ? p : f, { size: 12 })
							}),
							/* @__PURE__ */ O("button", {
								type: "button",
								className: "icon-btn-sm",
								title: "复制导图大纲",
								"aria-label": "复制导图大纲",
								onClick: () => void q(),
								children: O(P ? r : o, { size: 13 })
							})
						] }) : null, /* @__PURE__ */ O("button", {
							type: "button",
							className: "icon-btn-sm",
							title: "关闭导图",
							"aria-label": "关闭导图",
							onClick: () => _.clearMindmap(v.fingerprint),
							children: /* @__PURE__ */ O(b, { size: 13 })
						})]
					})]
				}), z.mindmapError ? /* @__PURE__ */ O("p", {
					className: "form-error-text",
					children: z.mindmapError
				}) : z.mindmap && z.mindmapOpen ? /* @__PURE__ */ O("div", {
					style: {
						overflowY: "auto",
						paddingRight: 2
					},
					children: /* @__PURE__ */ O(Z, {
						node: z.mindmap,
						nodePath: "0",
						depth: 0,
						collapsedIds: z.collapsedIds,
						disabled: B,
						onToggleCollapse: (e) => _.toggleNodeCollapse(v.fingerprint, e),
						onJumpPage: (t) => e.document.goToPage(t, void 0, { instant: !0 }),
						onAskNode: (t) => {
							t.page && e.document.goToPage(t.page, void 0, { instant: !0 }), _.sendChat(e, `请深入解析文档中关于「${t.title}」的具体论证逻辑、证据与关键细节${t.page ? `（重点查看第${t.page}页）` : ""}`);
						}
					})
				}) : null]
			}) : null,
			/* @__PURE__ */ k("div", {
				style: {
					flex: 1,
					minHeight: 120,
					overflowY: "auto",
					display: "flex",
					flexDirection: "column",
					gap: 8,
					paddingRight: 2
				},
				children: [
					z.messages.length === 0 && !B && !z.errorMessage ? /* @__PURE__ */ k("p", {
						className: "sidebar-empty",
						style: { margin: "8px 4px" },
						children: [
							"可切换顶部模型与页码范围，点击快捷按钮提炼全文、精读或识图解读第",
							v.currentPage,
							"页，也可划选正文点击问AI。"
						]
					}) : null,
					z.messages.map((t) => {
						let i = t.role === "user", a = A === t.id, s = M === t.id, c = t.content.trim().length > 0;
						return /* @__PURE__ */ k("div", {
							"data-ai-message-role": t.role,
							style: {
								padding: "9px 10px",
								borderRadius: 6,
								backgroundColor: i ? "var(--bg-hover)" : "var(--bg-surface)",
								border: "1px solid var(--border-subtle)",
								borderLeft: i ? "2px solid var(--accent)" : "1px solid var(--border-subtle)",
								display: "flex",
								flexDirection: "column",
								gap: 6
							},
							children: [
								/* @__PURE__ */ k("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 6,
										fontSize: "var(--text-sm)",
										color: "var(--text-muted)"
									},
									children: [/* @__PURE__ */ O("span", {
										style: {
											fontWeight: 600,
											color: i ? "var(--text-primary)" : "var(--text-secondary)"
										},
										children: i ? t.actionLabel || "提问" : t.actionLabel || "AI助手回复"
									}), /* @__PURE__ */ k("div", {
										style: {
											display: "inline-flex",
											alignItems: "center",
											gap: 2
										},
										children: [t.pageNumber ? /* @__PURE__ */ k("button", {
											type: "button",
											className: "btn-ghost-sm tabular-nums",
											style: {
												height: 20,
												padding: "0 4px",
												fontSize: "var(--text-sm)"
											},
											onClick: () => e.document.goToPage(t.pageNumber, void 0, { instant: !0 }),
											children: [
												"第",
												t.pageNumber,
												"页"
											]
										}) : null, B ? null : /* @__PURE__ */ O("button", {
											type: "button",
											className: "icon-btn-sm",
											title: "删除此条消息",
											"aria-label": "删除此条消息",
											onClick: () => _.removeMessage(v.fingerprint, t.id),
											children: /* @__PURE__ */ O(b, { size: 11 })
										})]
									})]
								}),
								i ? null : /* @__PURE__ */ O(re, {
									reasoning: t.reasoning,
									isThinking: t.isThinking,
									hasAnswer: c
								}),
								i ? /* @__PURE__ */ O("div", {
									style: {
										fontSize: "var(--text-sm)",
										lineHeight: 1.55,
										color: "var(--text-primary)",
										whiteSpace: "pre-wrap",
										wordBreak: "break-word"
									},
									children: t.content
								}) : c ? /* @__PURE__ */ O(ne, {
									text: t.content,
									maxPage: v.pageCount,
									onJumpPage: (t) => e.document.goToPage(t, void 0, { instant: !0 })
								}) : null,
								!i && c ? /* @__PURE__ */ k("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "flex-end",
										gap: 4,
										paddingTop: 2
									},
									children: [
										t.retryAction && !B ? /* @__PURE__ */ k("button", {
											type: "button",
											className: "btn-ghost-sm",
											style: {
												height: 24,
												padding: "0 6px",
												fontSize: "var(--text-sm)"
											},
											onClick: () => void t.retryAction?.(),
											children: [/* @__PURE__ */ O(h, { size: 12 }), /* @__PURE__ */ O("span", { children: "重试" })]
										}) : null,
										/* @__PURE__ */ k("button", {
											type: "button",
											className: "btn-ghost-sm",
											style: {
												height: 24,
												padding: "0 6px",
												fontSize: "var(--text-sm)"
											},
											onClick: () => void G(t.id, t.content),
											children: [O(s ? r : o, { size: 12 }), /* @__PURE__ */ O("span", { children: s ? "已复制" : "复制" })]
										}),
										/* @__PURE__ */ k("button", {
											type: "button",
											className: "btn-ghost-sm",
											style: {
												height: 24,
												padding: "0 6px",
												fontSize: "var(--text-sm)"
											},
											onClick: () => W(t),
											children: [O(a ? r : n, { size: 12 }), /* @__PURE__ */ O("span", { children: a ? `已存第${t.pageNumber ?? v.currentPage}页` : "存为本页批注" })]
										})
									]
								}) : null
							]
						}, t.id);
					}),
					B ? /* @__PURE__ */ k("div", {
						style: {
							padding: "7px 10px",
							borderRadius: 6,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-surface)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							fontSize: "var(--text-sm)",
							color: "var(--text-secondary)"
						},
						children: [/* @__PURE__ */ O("span", { children: "正在处理请求" }), /* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								height: 24,
								padding: "0 6px",
								color: "var(--danger)"
							},
							onClick: () => _.abortActive(),
							children: [/* @__PURE__ */ O(y, { size: 12 }), /* @__PURE__ */ O("span", { children: "停止" })]
						})]
					}) : null,
					z.errorMessage ? /* @__PURE__ */ O("p", {
						className: "form-error-text",
						children: z.errorMessage
					}) : null,
					/* @__PURE__ */ O("div", { ref: R })
				]
			}),
			/* @__PURE__ */ k("div", {
				style: {
					flexShrink: 0,
					borderTop: "1px solid var(--border-subtle)",
					paddingTop: 8,
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [/* @__PURE__ */ O("textarea", {
					className: "note-popover-textarea",
					rows: 2,
					style: { minHeight: 54 },
					placeholder: z.activeQuote ? "针对上方选中摘录提问，按Enter发送" : "基于当前文档提问，按Enter发送",
					value: C,
					onChange: (e) => D(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && !e.shiftKey && (e.preventDefault(), Y());
					}
				}), /* @__PURE__ */ k("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 4
					},
					children: [/* @__PURE__ */ k("div", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 2
						},
						children: [X ? /* @__PURE__ */ k("button", {
							type: "button",
							className: "btn-ghost-sm",
							style: {
								padding: "0 6px",
								fontSize: "var(--text-sm)"
							},
							title: "导出研读记录Markdown",
							onClick: () => void J(),
							children: [O(I ? r : s, { size: 13 }), /* @__PURE__ */ O("span", { children: I ? "已导出" : "导出Markdown" })]
						}) : /* @__PURE__ */ k("span", {
							className: "plugin-meta-line tabular-nums",
							style: { fontSize: "var(--text-sm)" },
							children: [
								"第",
								v.currentPage,
								"页"
							]
						}), z.messages.length > 0 ? /* @__PURE__ */ O("button", {
							type: "button",
							className: "icon-btn-sm",
							style: { color: "var(--text-muted)" },
							title: "清空对话",
							"aria-label": "清空对话",
							disabled: B,
							onClick: () => _.clearMessages(v.fingerprint),
							children: /* @__PURE__ */ O(b, { size: 13 })
						}) : null]
					}), /* @__PURE__ */ k("button", {
						type: "button",
						className: "btn-primary",
						style: {
							height: 30,
							padding: "0 12px",
							fontSize: "var(--text-sm)",
							display: "inline-flex",
							alignItems: "center",
							gap: 5
						},
						disabled: !C.trim() || B,
						onClick: Y,
						children: [/* @__PURE__ */ O(g, { size: 13 }), /* @__PURE__ */ O("span", { children: "发送" })]
					})]
				})]
			})
		]
	});
}
var Q = {
	name: "ext.ai-copilot",
	inject: [
		"document",
		"slots",
		"annotations",
		"ai",
		"host"
	],
	apply(e) {
		let n = new oe();
		e.effect(() => () => {
			n.dispose();
		}), e.slots.registerSelectionAction(e, {
			id: "ext.ai-copilot.selection",
			pluginId: "ext.ai-copilot",
			order: 25,
			render: (t, r) => /* @__PURE__ */ O(se, {
				ctx: e,
				store: n,
				selection: t,
				clearSelection: r
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.ai-copilot.toolbar",
			pluginId: "ext.ai-copilot",
			order: 40,
			label: "AI助手",
			render: () => /* @__PURE__ */ O(ce, { ctx: e })
		}), e.slots.registerSidebarPanel(e, {
			id: "ext.ai-copilot.panel",
			pluginId: "ext.ai-copilot",
			order: 50,
			title: "AI助手",
			icon: /* @__PURE__ */ O(t, { size: 15 }),
			render: () => /* @__PURE__ */ O(ue, {
				ctx: e,
				store: n
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.ai-copilot.menu.selection",
			pluginId: "ext.ai-copilot",
			group: "ai",
			order: 10,
			scopes: ["selection"],
			label: "AI解读所选内容",
			visible: (e) => e.selectedText.trim().length > 0,
			onSelect: (t) => {
				n.pinQuoteFromSelection(e, {
					pageNumber: t.pageNumber,
					text: t.selectedText,
					rects: t.selectionRects ?? [],
					anchorClientRect: {
						left: 0,
						top: 0,
						right: 0,
						bottom: 0
					}
				}), t.clearSelection?.();
			}
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.ai-copilot.menu.page",
			pluginId: "ext.ai-copilot",
			group: "ai",
			order: 11,
			scopes: ["page", "thumbnail"],
			label: "AI总结本页要点",
			onSelect: (t) => {
				e.document.goToPage(t.pageNumber), e.slots.setActiveSidebarPanel("ext.ai-copilot.panel"), e.ai.isConfigured() && n.runPageAnalysis(e);
			}
		});
	}
}, de = Q, $ = {
	id: "ext.ai-copilot",
	name: "AI文档研读助手",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "提供划词问AI、全文总结、本页精读、识图解页、要点提炼与结构导图，并支持回复页码跳转与导出。",
	capabilities: [
		"支持全文、当前页与页码范围提问",
		"可交互内容结构导图与节点追问",
		"扫描页自动识图与研读记录导出"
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
	plugin: Q
};
export { $ as default, $ as manifest, de as plugin };
