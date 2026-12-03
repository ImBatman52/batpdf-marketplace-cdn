// @batpdf-manifest {"id":"ext.contract-mindmap-ai","name":"合同审核助手与AI思维导图生图","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"基于本程序基座AI逐页审核合同条款并分级标注风险与页码跳转，同时将长文档提炼为可缩放交互的矢量思维导图并导出高清PNG与SVG。","capabilities":["合同风险按高中低分级提示并点击页码回跳原文","一键导出结构化Markdown合同审核报告","横向矢量思维导图在线缩放并导出高清PNG与SVG"],"inject":["document","slots","ai","host"],"requirements":["需要配置本程序基座AI"],"requiredDeps":["base-ai"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.AlertCircle, n = e.Check, r = e.Copy, i = e.Download, a = e.FileCheck2, o = e.Image, s = e.Network, c = e.RefreshCw, l = e.Settings2, u = e.ShieldAlert, d = e.Square, f = e.ZoomIn, p = e.ZoomOut, m = globalThis.__BATPDF_SDK__.React, h = m.useMemo, g = m.useRef, _ = m.useState, v = m.useSyncExternalStore, y = globalThis.__BATPDF_SDK__.jsxRuntime, b = y.Fragment, x = y.jsx, S = y.jsxs, C = "ext.contract-mindmap-ai", w = "ext.contract-mindmap-ai.modal", T = [
	{
		id: "blue",
		label: "商务蓝",
		bg: "#FFFFFF",
		rootFill: "#1D4ED8",
		rootText: "#FFFFFF",
		branchColors: [
			"#2563EB",
			"#0284C7",
			"#4F46E5",
			"#0D9488",
			"#7C3AED",
			"#0369A1"
		],
		leafBg: "#F8FAFC",
		leafBorder: "#CBD5E1",
		leafText: "#1E293B",
		pageTagBg: "#EFF6FF",
		pageTagText: "#1D4ED8"
	},
	{
		id: "slate",
		label: "墨韵灰",
		bg: "#FFFFFF",
		rootFill: "#18181B",
		rootText: "#FFFFFF",
		branchColors: [
			"#3F3F46",
			"#52525B",
			"#334155",
			"#475569",
			"#27272A",
			"#64748B"
		],
		leafBg: "#FAFAFA",
		leafBorder: "#D4D4D8",
		leafText: "#18181B",
		pageTagBg: "#F4F4F5",
		pageTagText: "#3F3F46"
	},
	{
		id: "emerald",
		label: "森林绿",
		bg: "#FFFFFF",
		rootFill: "#047857",
		rootText: "#FFFFFF",
		branchColors: [
			"#059669",
			"#0D9488",
			"#15803D",
			"#0F766E",
			"#16A34A",
			"#047857"
		],
		leafBg: "#F7FEF9",
		leafBorder: "#BBF7D0",
		leafText: "#14532D",
		pageTagBg: "#ECFDF5",
		pageTagText: "#047857"
	},
	{
		id: "amber",
		label: "暖琥珀",
		bg: "#FFFFFF",
		rootFill: "#B45309",
		rootText: "#FFFFFF",
		branchColors: [
			"#D97706",
			"#EA580C",
			"#CA8A04",
			"#C2410C",
			"#B45309",
			"#A16207"
		],
		leafBg: "#FFFBEB",
		leafBorder: "#FDE68A",
		leafText: "#451A03",
		pageTagBg: "#FEF3C7",
		pageTagText: "#B45309"
	}
], E = class {
	sessions = /* @__PURE__ */ new Map();
	listeners = /* @__PURE__ */ new Set();
	version = 0;
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getVersion() {
		return this.version;
	}
	notify() {
		this.version += 1;
		for (let e of this.listeners) e();
	}
	getSession(e) {
		let t = e || "default", n = this.sessions.get(t);
		return n || (n = {
			auditReport: null,
			mindmapTree: null,
			mindmapModelLabel: ""
		}, this.sessions.set(t, n)), n;
	}
	setAuditReport(e, t) {
		let n = e || "default", r = this.getSession(n);
		this.sessions.set(n, {
			...r,
			auditReport: t
		}), this.notify();
	}
	setMindmap(e, t, n = "") {
		let r = e || "default", i = this.getSession(r);
		this.sessions.set(r, {
			...i,
			mindmapTree: t,
			mindmapModelLabel: n
		}), this.notify();
	}
	dispose() {
		this.sessions.clear(), this.listeners.clear();
	}
};
function D(e, t) {
	let n = Math.max(1, t), r = /* @__PURE__ */ new Set();
	for (let t of e.split(/[,，、;；\s]+/)) {
		let e = t.trim();
		if (!e) continue;
		let i = e.match(/^(\d+)\s*[-–~至]\s*(\d+)$/);
		if (i) {
			let e = Math.max(1, Math.min(n, Number.parseInt(i[1], 10))), t = Math.max(1, Math.min(n, Number.parseInt(i[2], 10)));
			for (let n = Math.min(e, t); n <= Math.max(e, t); n++) r.add(n);
			continue;
		}
		let a = Number.parseInt(e, 10);
		Number.isFinite(a) && a >= 1 && a <= n && r.add(a);
	}
	return Array.from(r).sort((e, t) => e - t);
}
function O(e, t) {
	if (e <= t) return Array.from({ length: e }, (e, t) => t + 1);
	let n = Math.max(1, Math.floor(t * .45)), r = Math.max(1, Math.floor(t * .25)), i = Math.max(0, t - n - r), a = /* @__PURE__ */ new Set();
	for (let t = 1; t <= Math.min(n, e); t++) a.add(t);
	for (let t = Math.max(1, e - r + 1); t <= e; t++) a.add(t);
	let o = n + 1, s = Math.max(o, e - r), c = s - o + 1;
	if (i > 0 && c > 0) {
		let e = c / i;
		for (let t = 0; t < i; t++) a.add(Math.min(s, Math.round(o + t * e)));
	}
	return Array.from(a).sort((e, t) => e - t);
}
async function ee(e, t, n, r = 65e3) {
	let i = e.document.getSnapshot(), a = Math.max(1, i.pageCount || 1), o;
	if (t === "current") o = [Math.max(1, Math.min(a, i.currentPage))];
	else if (t === "range") {
		let e = D(n, a);
		o = e.length > 0 ? e : [i.currentPage];
	} else o = O(a, 60);
	let s = [], c = [], l = 0;
	for (let t of o) {
		let n = (await e.document.extractPageText(t)).replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
		if (!n) continue;
		let i = `[第${t}页]\n${n}`;
		if (l + i.length > r && s.length > 0) {
			let e = r - l;
			e > 400 && (s.push(i.slice(0, e)), c.push(t));
			break;
		}
		s.push(i), c.push(t), l += i.length + 2;
	}
	return {
		text: s.join("\n\n"),
		coveredPages: c,
		totalPages: a
	};
}
function k(e) {
	let t = e.replace(/<think\s*>[\s\S]*?<\/think\s*>/gi, "").replace(/<thinking\s*>[\s\S]*?<\/thinking\s*>/gi, "").replace(/<thought\s*>[\s\S]*?<\/thought\s*>/gi, "").replace(/<reasoning\s*>[\s\S]*?<\/reasoning\s*>/gi, "").replace(/<\|begin_of_thought\|>[\s\S]*?<\|end_of_thought\|>/g, ""), n = t.search(/<\/(?:think|thinking|thought|reasoning)\s*>|<\|end_of_thought\|>/i);
	return n !== -1 && (t = t.slice(n).replace(/^[^>\n]*>/, "")), t.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/i, "").trim();
}
function A(e) {
	let t = k(e), n = (e) => {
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
	if (r && typeof r == "object") return r;
	for (let e = 0; e < t.length; e++) {
		let r = t[e];
		if (r !== "{" && r !== "[") continue;
		let i = r === "{" ? "}" : "]", a = 0, o = !1, s = !1;
		for (let c = e; c < t.length; c++) {
			let l = t[c];
			if (o) s ? s = !1 : l === "\\" ? s = !0 : l === "\"" && (o = !1);
			else if (l === "\"") o = !0;
			else if (l === r) a++;
			else if (l === i && (a--, a === 0)) {
				let r = n(t.slice(e, c + 1));
				if (r && typeof r == "object") return r;
				break;
			}
		}
	}
	return null;
}
function te(e) {
	let t = String(e || "").toLowerCase().trim();
	return t === "high" || t.includes("高") ? "high" : t === "low" || t.includes("低") ? "low" : "medium";
}
function j(e, t) {
	let n = /* @__PURE__ */ new Set(), r = (e) => {
		Number.isFinite(e) && e >= 1 && (t <= 0 || e <= t) && n.add(Math.floor(e));
	};
	if (typeof e == "number") r(e);
	else if (Array.isArray(e)) {
		for (let t of e) if (typeof t == "number") r(t);
		else if (typeof t == "string") {
			let e = t.match(/\d+/g);
			e && e.forEach((e) => r(Number.parseInt(e, 10)));
		}
	} else if (typeof e == "string") {
		let t = e.match(/\d+/g);
		t && t.forEach((e) => r(Number.parseInt(e, 10)));
	}
	return Array.from(n).sort((e, t) => e - t);
}
function ne(e, t, n) {
	let r = A(e);
	if (!r || typeof r != "object") return null;
	let i = Array.isArray(r) ? { risks: r } : r, a = Array.isArray(i.risks) ? i.risks : Array.isArray(i.items) ? i.items : [], o = [];
	a.forEach((e, n) => {
		if (!e || typeof e != "object") return;
		let r = e, i = String(r.issue ?? r.description ?? r.problem ?? "").trim(), a = String(r.suggestion ?? r.advice ?? r.fix ?? "").trim(), s = String(r.category ?? r.clause ?? r.type ?? "其他条款").trim();
		if (!i && !a) return;
		let c = j(r.pages ?? r.page ?? r.pageNumber, t);
		o.push({
			id: `risk_${n}_${Date.now()}`,
			level: te(r.level ?? r.severity ?? r.riskLevel),
			category: s,
			pages: c,
			issue: i || "存在潜在履约或权责不对等风险",
			suggestion: a || "建议补充明确约定并核对各方权责边界"
		});
	});
	let s = {
		high: 0,
		medium: 1,
		low: 2
	};
	return o.sort((e, t) => s[e.level] - s[t.level]), {
		contractType: String(i.contractType ?? i.type ?? "合同文档").trim() || "合同文档",
		overview: String(i.overview ?? i.summary ?? "").trim(),
		risks: o,
		generatedAt: Date.now(),
		modelLabel: n
	};
}
function M(e, t, n = 0) {
	if (!e || typeof e != "object" || n > 5) return null;
	let r = e, i = (typeof r.title == "string" ? r.title.trim() : typeof r.label == "string" ? r.label.trim() : typeof r.name == "string" ? r.name.trim() : "") || t, a;
	if (typeof r.page == "number" && Number.isFinite(r.page) && r.page >= 1) a = Math.floor(r.page);
	else if (typeof r.page == "string") {
		let e = r.page.match(/\d+/);
		if (e) {
			let t = Number.parseInt(e[0], 10);
			t >= 1 && (a = t);
		}
	}
	let o = Array.isArray(r.children) ? r.children : Array.isArray(r.items) ? r.items : [], s = [];
	for (let e of o.slice(0, 14)) {
		let t = M(e, "要点", n + 1);
		t && s.push(t);
	}
	return {
		title: i,
		page: a,
		children: s
	};
}
function re(e, t) {
	let n = A(e);
	if (!n) return null;
	if (Array.isArray(n)) {
		let e = n.map((e) => M(e, "核心分支", 1)).filter((e) => !!e);
		return e.length === 0 ? null : {
			title: t || "文档思维导图",
			children: e
		};
	}
	return M(n, t || "文档思维导图", 0);
}
function ie(e, t) {
	let n = {
		high: "高风险",
		medium: "中风险",
		low: "低风险"
	}, r = t.risks.filter((e) => e.level === "high").length, i = t.risks.filter((e) => e.level === "medium").length, a = t.risks.filter((e) => e.level === "low").length, o = [
		`# 合同审核报告 ${e}`,
		"",
		`合同类型 ${t.contractType}`,
		`审核汇总 共发现${t.risks.length}项风险提示，其中高风险${r}项、中风险${i}项、低风险${a}项。`,
		""
	];
	return t.overview && o.push("## 总体审阅意见", "", t.overview, ""), o.push("## 风险条款明细", ""), t.risks.forEach((e, t) => {
		let r = e.pages.length > 0 ? e.pages.map((e) => `第${e}页`).join("、") : "未标明页码";
		o.push(`### ${t + 1}. [${n[e.level]}] ${e.category}（${r}）`), o.push(""), o.push(`问题说明 ${e.issue}`), o.push(""), o.push(`修改建议 ${e.suggestion}`), o.push("");
	}), o.join("\n");
}
function N(e) {
	let t = 0;
	for (let n of e) t += n.charCodeAt(0) > 255 ? 1.85 : 1;
	return t;
}
function P(e, t, n = 3) {
	let r = e.replace(/\s+/g, " ").trim();
	if (!r) return [""];
	let i = Array.from(r), a = [], o = "", s = 0;
	for (let e = 0; e < i.length; e++) {
		let r = i[e], c = r.charCodeAt(0) > 255 ? 1.85 : 1;
		if (s + c > t && o.length > 0) {
			if (a.push(o.trim()), a.length >= n - 1) {
				let n = i.slice(e).join("").trim();
				if (n) {
					let e = "", r = 0;
					for (let i of Array.from(n)) {
						let n = i.charCodeAt(0) > 255 ? 1.85 : 1;
						if (r + n > t - 1.5) {
							e += "…";
							break;
						}
						e += i, r += n;
					}
					a.push(e.trim());
				}
				return a;
			}
			o = r, s = c;
		} else o += r, s += c;
	}
	return o.trim() && a.push(o.trim()), a;
}
function ae(e) {
	let t = 0, n = (e, r, i) => {
		let a = r === 0 ? 22 : r === 1 ? 26 : 34, o = r === 0 ? 15 : r === 1 ? 13 : 12, s = r === 0 ? 21 : r === 1 ? 18 : 17, c = P(e.title, a, r === 0 ? 3 : 2), l = Math.max(...c.map(N), 6), u = e.page ? 38 : 0, d = r === 0 ? 20 : 14, f = r === 0 ? 12 : 8, p = Math.round(Math.max(92, o * .56 * l + d * 2 + u)), m = Math.round(c.length * s + f * 2), h = e.children.map((e, t) => n(e, r + 1, r === 0 ? t : i));
		return {
			id: `mm_${t++}`,
			title: e.title,
			lines: c,
			page: e.page,
			depth: r,
			branchIndex: i,
			x: 0,
			y: 0,
			width: p,
			height: m,
			children: h
		};
	}, r = n(e, 0, 0), i = /* @__PURE__ */ new Map(), a = (e) => {
		if (e.children.length === 0) return i.set(e.id, e.height), e.height;
		let t = e.children.reduce((e, t) => e + a(t), 0) + 14 * (e.children.length - 1), n = Math.max(e.height, t);
		return i.set(e.id, n), n;
	}, o = a(r), s = 0, c = (e, t, n) => {
		let r = i.get(e.id) ?? e.height;
		if (e.x = t, e.y = Math.round(n + (r - e.height) / 2), s = Math.max(s, e.x + e.width), e.children.length > 0) {
			let a = n + (r - (e.children.reduce((e, t) => e + (i.get(t.id) ?? t.height), 0) + 14 * (e.children.length - 1))) / 2, o = t + e.width + 54;
			for (let t of e.children) {
				let e = i.get(t.id) ?? t.height;
				c(t, o, a), a += e + 14;
			}
		}
	};
	return c(r, 36, 32), {
		rootNode: r,
		svgWidth: Math.max(640, s + 36),
		svgHeight: Math.max(320, Math.round(o + 64))
	};
}
function F(e) {
	return e.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function I(e, t) {
	let { rootNode: n, svgWidth: r, svgHeight: i } = e, a = "-apple-system, BlinkMacSystemFont, \"PingFang SC\", \"Microsoft YaHei\", \"Noto Sans CJK SC\", sans-serif", o = [], s = [], c = (e) => {
		let n = t.branchColors[e.branchIndex % t.branchColors.length], r = e.x + e.width, i = e.y + e.height / 2;
		for (let n of e.children) {
			let a = t.branchColors[n.branchIndex % t.branchColors.length], s = n.x, l = n.y + n.height / 2, u = Math.round((r + s) / 2);
			o.push(`<path d="M ${r} ${i} C ${u} ${i}, ${u} ${l}, ${s} ${l}" fill="none" stroke="${a}" stroke-opacity="0.7" stroke-width="${e.depth === 0 ? 2.4 : 1.7}" stroke-linecap="round"/>`), c(n);
		}
		let l = e.depth === 0, u = e.depth === 1, d = l ? t.rootFill : u ? "#FFFFFF" : t.leafBg, f = l ? t.rootFill : u ? n : t.leafBorder, p = l ? 0 : u ? 2 : 1.2, m = l ? t.rootText : t.leafText, h = l ? 15 : u ? 13 : 12, g = l ? 700 : u ? 600 : 400, _ = l ? 21 : u ? 18 : 17, v = l ? 20 : 14, y = l ? 10 : u ? 8 : 6, b = e.lines.length * _, x = e.y + (e.height - b) / 2 + h * .85, S = e.lines.map((t, n) => `<text x="${e.x + v}" y="${(x + n * _).toFixed(1)}" fill="${m}" font-family='${a}' font-size="${h}" font-weight="${g}">${F(t)}</text>`).join(""), C = "";
		if (e.page && !l) {
			let n = e.x + e.width - 36, r = e.y + (e.height - 18) / 2;
			C = `<rect x="${n}" y="${r}" width="28" height="18" rx="4" fill="${t.pageTagBg}"/><text x="${n + 14}" y="${r + 12.5}" text-anchor="middle" fill="${t.pageTagText}" font-family='${a}' font-size="10.5" font-weight="600">P${e.page}</text>`;
		}
		let w = u ? `<rect x="${e.x}" y="${e.y}" width="5" height="${e.height}" rx="2.5" fill="${n}"/>` : "";
		s.push(`<g><rect x="${e.x}" y="${e.y}" width="${e.width}" height="${e.height}" rx="${y}" fill="${d}" stroke="${f}" stroke-width="${p}"/>${w}${S}${C}</g>`);
	};
	return c(n), [
		"<?xml version=\"1.0\" encoding=\"UTF-8\"?>",
		`<svg xmlns="http://www.w3.org/2000/svg" width="${r}" height="${i}" viewBox="0 0 ${r} ${i}">`,
		`<rect width="100%" height="100%" fill="${t.bg}"/>`,
		...o,
		...s,
		"</svg>"
	].join("\n");
}
async function oe(e, t, n, r = 2) {
	let i = Math.min(r, 4096 / Math.max(1, t, n)), a = Math.max(1, Math.round(t * i)), o = Math.max(1, Math.round(n * i)), s = new Image(), c = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(e)}`;
	await new Promise((e, t) => {
		s.onload = () => e(), s.onerror = () => t(/* @__PURE__ */ Error("渲染思维导图图片失败")), s.src = c;
	});
	let l = document.createElement("canvas");
	l.width = a, l.height = o;
	let u = l.getContext("2d");
	if (!u) throw Error("浏览器画布不可用");
	u.fillStyle = "#FFFFFF", u.fillRect(0, 0, a, o), u.drawImage(s, 0, 0, a, o);
	let d = await new Promise((e) => l.toBlob((t) => e(t), "image/png"));
	if (!d) throw Error("生成PNG图片失败");
	return new Uint8Array(await d.arrayBuffer());
}
function se({ layout: e, palette: t, zoom: n, onJumpPage: r }) {
	let { rootNode: i, svgWidth: a, svgHeight: o } = e, s = [], c = [], l = (e) => {
		c.push(e);
		let n = e.x + e.width, r = e.y + e.height / 2;
		for (let i of e.children) {
			let a = t.branchColors[i.branchIndex % t.branchColors.length], o = i.x, c = i.y + i.height / 2, u = Math.round((n + o) / 2);
			s.push({
				key: `${e.id}_${i.id}`,
				d: `M ${n} ${r} C ${u} ${r}, ${u} ${c}, ${o} ${c}`,
				color: a,
				width: e.depth === 0 ? 2.4 : 1.7
			}), l(i);
		}
	};
	return l(i), /* @__PURE__ */ S("svg", {
		width: Math.round(a * n),
		height: Math.round(o * n),
		viewBox: `0 0 ${a} ${o}`,
		style: {
			display: "block",
			background: t.bg
		},
		children: [
			/* @__PURE__ */ x("rect", {
				width: "100%",
				height: "100%",
				fill: t.bg
			}),
			s.map((e) => /* @__PURE__ */ x("path", {
				d: e.d,
				fill: "none",
				stroke: e.color,
				strokeOpacity: .72,
				strokeWidth: e.width,
				strokeLinecap: "round"
			}, e.key)),
			c.map((e) => {
				let n = e.depth === 0, i = e.depth === 1, a = t.branchColors[e.branchIndex % t.branchColors.length], o = n ? t.rootFill : i ? "#FFFFFF" : t.leafBg, s = n ? t.rootFill : i ? a : t.leafBorder, c = n ? t.rootText : t.leafText, l = n ? 15 : i ? 13 : 12, u = n ? 700 : i ? 600 : 400, d = n ? 21 : i ? 18 : 17, f = n ? 20 : 14, p = n ? 10 : i ? 8 : 6, m = e.lines.length * d, h = e.y + (e.height - m) / 2 + l * .85, g = typeof e.page == "number" && e.page >= 1;
				return /* @__PURE__ */ S("g", {
					style: { cursor: g ? "pointer" : "default" },
					onClick: () => {
						g && e.page && r(e.page);
					},
					children: [
						/* @__PURE__ */ x("title", { children: g ? `${e.title}（点击跳转第${e.page}页）` : e.title }),
						/* @__PURE__ */ x("rect", {
							x: e.x,
							y: e.y,
							width: e.width,
							height: e.height,
							rx: p,
							fill: o,
							stroke: s,
							strokeWidth: n ? 0 : i ? 2 : 1.2
						}),
						i ? /* @__PURE__ */ x("rect", {
							x: e.x,
							y: e.y,
							width: 5,
							height: e.height,
							rx: 2.5,
							fill: a
						}) : null,
						e.lines.map((t, n) => /* @__PURE__ */ x("text", {
							x: e.x + f,
							y: h + n * d,
							fill: c,
							fontSize: l,
							fontWeight: u,
							children: t
						}, n)),
						e.page && !n ? /* @__PURE__ */ S(b, { children: [/* @__PURE__ */ x("rect", {
							x: e.x + e.width - 36,
							y: e.y + (e.height - 18) / 2,
							width: 28,
							height: 18,
							rx: 4,
							fill: t.pageTagBg
						}), /* @__PURE__ */ S("text", {
							x: e.x + e.width - 22,
							y: e.y + (e.height - 18) / 2 + 12.5,
							textAnchor: "middle",
							fill: t.pageTagText,
							fontSize: 10.5,
							fontWeight: 600,
							children: ["P", e.page]
						})] }) : null
					]
				}, e.id);
			})
		]
	});
}
function ce({ ctx: e }) {
	return /* @__PURE__ */ S("div", {
		style: {
			border: "1px solid var(--border-subtle)",
			borderRadius: 10,
			padding: "22px 18px",
			backgroundColor: "var(--bg-chrome)",
			display: "flex",
			flexDirection: "column",
			alignItems: "center",
			textAlign: "center",
			gap: 10
		},
		children: [
			/* @__PURE__ */ x(l, {
				size: 24,
				style: { color: "var(--accent)" }
			}),
			/* @__PURE__ */ x("div", {
				style: {
					fontSize: 14,
					fontWeight: 600,
					color: "var(--text-primary)"
				},
				children: "请先配置本程序基座AI"
			}),
			/* @__PURE__ */ x("p", {
				style: {
					margin: 0,
					fontSize: 12.5,
					color: "var(--text-secondary)",
					maxWidth: 420,
					lineHeight: 1.6
				},
				children: "合同条款风险审核与AI思维导图生图统一调用本程序基座AI模型。配置完成后即可直接分析当前PDF文档。"
			}),
			/* @__PURE__ */ S("button", {
				type: "button",
				className: "btn-primary-sm",
				onClick: () => e.ai.openConfigPanel(),
				children: [/* @__PURE__ */ x(l, { size: 13 }), /* @__PURE__ */ x("span", { children: "去配置基座AI" })]
			})
		]
	});
}
function L({ ctx: e, store: a, onClose: u }) {
	let m = v((t) => e.document.subscribe(t), () => e.document.getSnapshot()), y = v((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	v((e) => a.subscribe(e), () => a.getVersion());
	let C = a.getSession(m.fingerprint), w = e.ai.resolveProfile("general"), [E, D] = _("contract"), [O, k] = _("all"), [A, te] = _("1-10"), [j, M] = _("neutral"), [N, P] = _("all"), [F, L] = _("compact"), [R, z] = _("blue"), [B, V] = _(1), [H, U] = _(null), [le, W] = _(null), [G, K] = _(null), [ue, q] = _(!1), J = g(null), Y = h(() => T.find((e) => e.id === R) ?? T[0], [R]), X = h(() => C.mindmapTree ? ae(C.mindmapTree) : null, [C.mindmapTree]), Z = () => {
		J.current &&= (J.current.abort(), null), U(null);
	}, de = async () => {
		if (!y.isConfigured || !m.isOpen || H) return;
		Z();
		let t = new AbortController();
		J.current = t, U("contract"), W(null), K(null);
		try {
			let n = await ee(e, O, A, 62e3);
			if (!n.text.trim()) {
				W("当前文档未提取到可选中文本，若为纯扫描件请先执行OCR识别。");
				return;
			}
			let r = await e.ai.complete({
				role: "general",
				expectJson: !0,
				expectChinese: !0,
				maxTokens: 4096,
				signal: t.signal,
				messages: [{
					role: "system",
					content: "你是专业商事合同审核律师。请逐条审阅用户提供的合同正文，按JSON格式输出风险审核结果。严格仅输出一个合法JSON对象，包含字段 contractType（合同类型字符串）、overview（2到3句平实中文总评，不使用冒号与破折号）、risks（数组，每项包含 level 取值 high/medium/low、category 条款类别如付款条件/违约责任/知识产权/保密义务/争议解决/解除终止、pages 涉及页码整数数组、issue 具体风险说明、suggestion 可执行的修改建议）。请重点找出权利义务失衡、模糊表述、违约金异常、自动续约、管辖不利与责任豁免等实质条款。"
				}, {
					role: "user",
					content: `文档名称为《${m.fileName}》（共${n.totalPages}页），审查立场采用${j === "partyA" ? "偏向甲方（付款方或发包方）保护视角" : j === "partyB" ? "偏向乙方（履约方或服务提供方）保护视角" : "中立客观的双方权责平衡视角"}。请依据以下带页码标记的原文完成审核并返回JSON。\n\n${n.text}`
				}]
			}), i = ne(r.text, n.totalPages, `${r.providerName} ${r.model}`);
			if (!i) {
				W("基座AI返回的内容无法解析为结构化风险清单，请重试。");
				return;
			}
			a.setAuditReport(m.fingerprint, i), P("all"), K(`合同审核已完成，共识别${i.risks.length}项风险提示。`);
		} catch (e) {
			e?.name !== "AbortError" && W(e instanceof Error ? e.message : "合同审核请求失败");
		} finally {
			J.current = null, U(null);
		}
	}, fe = async () => {
		if (!y.isConfigured || !m.isOpen || H) return;
		Z();
		let t = new AbortController();
		J.current = t, U("mindmap"), W(null), K(null);
		try {
			let n = await ee(e, O, A, 56e3);
			if (!n.text.trim()) {
				W("当前文档未提取到文本内容，请先执行OCR识别或切换含文字的PDF。");
				return;
			}
			let r = await e.ai.complete({
				role: "summary",
				expectJson: !0,
				expectChinese: !0,
				maxTokens: 4096,
				signal: t.signal,
				messages: [{
					role: "system",
					content: "你是文档知识结构提炼专家。请把输入的PDF正文归纳为一棵清晰的思维导图JSON树。严格仅输出一个合法JSON对象，节点格式为 {\"title\":\"简洁中文短语\",\"page\":1,\"children\":[...]}。每个节点标题控制在6至18个字之间，平实具体，不使用冒号和破折号；叶子节点 children 为空数组 []；尽量为关键分支标注对应的原文整数页码 page。"
				}, {
					role: "user",
					content: `文档名称为《${m.fileName}》（共${n.totalPages}页）。请${F === "detailed" ? "生成3至4层结构，一级分支4至6个，每个一级分支下2至4个二级分支，必要时补充三级细节点" : "生成3层精简结构，一级分支4至5个，每个一级分支下2至3个简明子要点"}，输出完整JSON树。\n\n${n.text}`
				}]
			}), i = m.fileName.replace(/\.pdf$/i, "") || "文档思维导图", o = re(r.text, i);
			if (!o) {
				W("基座AI未能返回有效的思维导图JSON结构，请重试。");
				return;
			}
			a.setMindmap(m.fingerprint, o, `${r.providerName} ${r.model}`), V(1), K("思维导图已生成，点击带页码节点可直接跳转原文。");
		} catch (e) {
			e?.name !== "AbortError" && W(e instanceof Error ? e.message : "生成思维导图失败");
		} finally {
			J.current = null, U(null);
		}
	}, Q = m.fileName.replace(/\.pdf$/i, "") || "document", pe = async () => {
		if (!C.auditReport) return;
		let t = ie(m.fileName, C.auditReport), n = new TextEncoder().encode(t);
		await e.host.saveBinaryFile(`${Q}_合同审核报告.md`, n, [{
			name: "Markdown文档",
			extensions: ["md"]
		}]) && K(`已导出 ${Q}_合同审核报告.md`);
	}, me = async () => {
		if (!C.auditReport) return;
		let t = ie(m.fileName, C.auditReport);
		await e.host.writeRichClipboard({ text: t }) && (q(!0), K("审核报告已复制到剪贴板"), window.setTimeout(() => q(!1), 1600));
	}, he = async () => {
		if (!X) return;
		let t = I(X, Y), n = new TextEncoder().encode(t);
		await e.host.saveBinaryFile(`${Q}_思维导图.svg`, n, [{
			name: "SVG矢量图",
			extensions: ["svg"]
		}]) && K(`已导出矢量图 ${Q}_思维导图.svg`);
	}, ge = async () => {
		if (X) {
			W(null);
			try {
				let t = await oe(I(X, Y), X.svgWidth, X.svgHeight, 2);
				await e.host.saveBinaryFile(`${Q}_思维导图.png`, t, [{
					name: "PNG高清图",
					extensions: ["png"]
				}]) && K(`已导出高清图片 ${Q}_思维导图.png`);
			} catch (e) {
				W(e instanceof Error ? e.message : "导出高清PNG失败");
			}
		}
	}, _e = async () => {
		if (X) {
			W(null);
			try {
				let t = await oe(I(X, Y), X.svgWidth, X.svgHeight, 2);
				await e.host.copyImageToClipboard(t) ? K("高清思维导图已复制到剪贴板") : W("当前环境不支持直接复制图片，请点击导出高清PNG");
			} catch (e) {
				W(e instanceof Error ? e.message : "复制思维导图失败");
			}
		}
	}, ve = (t) => {
		e.document.goToPage(t), u();
	}, $ = C.auditReport, ye = h(() => $ ? N === "all" ? $.risks : $.risks.filter((e) => e.level === N) : [], [$, N]), be = $ ? $.risks.filter((e) => e.level === "high").length : 0, xe = $ ? $.risks.filter((e) => e.level === "medium").length : 0, Se = $ ? $.risks.filter((e) => e.level === "low").length : 0;
	return /* @__PURE__ */ S("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ S("div", {
				style: {
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ S("div", {
					className: "tool-seg-group",
					children: [/* @__PURE__ */ x("button", {
						type: "button",
						className: `tool-seg-btn${E === "contract" ? " is-active" : ""}`,
						onClick: () => D("contract"),
						children: "合同条款审核"
					}), /* @__PURE__ */ x("button", {
						type: "button",
						className: `tool-seg-btn${E === "mindmap" ? " is-active" : ""}`,
						onClick: () => D("mindmap"),
						children: "AI总结生图（思维导图）"
					})]
				}), /* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						fontSize: 12,
						color: "var(--text-secondary)"
					},
					children: y.isConfigured && w ? /* @__PURE__ */ S(b, { children: [/* @__PURE__ */ S("span", { children: [
						"当前基座AI ",
						w.name,
						"（",
						w.model,
						"）"
					] }), /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-ghost-sm",
						onClick: () => e.ai.openConfigPanel(),
						children: [/* @__PURE__ */ x(l, { size: 12 }), /* @__PURE__ */ x("span", { children: "切换基座" })]
					})] }) : /* @__PURE__ */ S("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => e.ai.openConfigPanel(),
						children: [/* @__PURE__ */ x(l, { size: 12 }), /* @__PURE__ */ x("span", { children: "去配置基座AI" })]
					})
				})]
			}),
			y.isConfigured ? /* @__PURE__ */ S(b, { children: [
				/* @__PURE__ */ S("div", {
					style: {
						display: "flex",
						gap: 10,
						flexWrap: "wrap",
						alignItems: "center"
					},
					children: [
						/* @__PURE__ */ S("div", {
							className: "tool-seg-group",
							children: [
								/* @__PURE__ */ S("button", {
									type: "button",
									className: `tool-seg-btn${O === "all" ? " is-active" : ""}`,
									onClick: () => k("all"),
									children: [
										"全文（共",
										m.pageCount,
										"页）"
									]
								}),
								/* @__PURE__ */ S("button", {
									type: "button",
									className: `tool-seg-btn${O === "current" ? " is-active" : ""}`,
									onClick: () => k("current"),
									children: [
										"当前第",
										m.currentPage,
										"页"
									]
								}),
								/* @__PURE__ */ x("button", {
									type: "button",
									className: `tool-seg-btn${O === "range" ? " is-active" : ""}`,
									onClick: () => k("range"),
									children: "指定页码"
								})
							]
						}),
						O === "range" ? /* @__PURE__ */ x("input", {
							type: "text",
							className: "tool-input",
							style: { width: 130 },
							value: A,
							placeholder: "1-8, 12",
							onChange: (e) => te(e.target.value)
						}) : null,
						E === "contract" ? /* @__PURE__ */ S("select", {
							className: "tool-input",
							style: { width: 148 },
							value: j,
							"aria-label": "合同审核立场",
							onChange: (e) => M(e.target.value),
							children: [
								/* @__PURE__ */ x("option", {
									value: "neutral",
									children: "中立平衡视角"
								}),
								/* @__PURE__ */ x("option", {
									value: "partyA",
									children: "甲方保护视角"
								}),
								/* @__PURE__ */ x("option", {
									value: "partyB",
									children: "乙方保护视角"
								})
							]
						}) : /* @__PURE__ */ S(b, { children: [/* @__PURE__ */ S("select", {
							className: "tool-input",
							style: { width: 122 },
							value: F,
							"aria-label": "导图层级粒度",
							onChange: (e) => L(e.target.value),
							children: [/* @__PURE__ */ x("option", {
								value: "compact",
								children: "精简3层"
							}), /* @__PURE__ */ x("option", {
								value: "detailed",
								children: "详细4层"
							})]
						}), /* @__PURE__ */ x("select", {
							className: "tool-input",
							style: { width: 108 },
							value: R,
							"aria-label": "导图配色方案",
							onChange: (e) => z(e.target.value),
							children: T.map((e) => /* @__PURE__ */ x("option", {
								value: e.id,
								children: e.label
							}, e.id))
						})] }),
						/* @__PURE__ */ x("div", {
							style: {
								marginLeft: "auto",
								display: "flex",
								gap: 6
							},
							children: H ? /* @__PURE__ */ S("button", {
								type: "button",
								className: "btn-secondary-sm",
								onClick: Z,
								children: [/* @__PURE__ */ x(d, { size: 12 }), /* @__PURE__ */ x("span", { children: "停止生成" })]
							}) : /* @__PURE__ */ S("button", {
								type: "button",
								className: "btn-primary-sm",
								disabled: !m.isOpen,
								onClick: () => void (E === "contract" ? de() : fe()),
								children: [/* @__PURE__ */ x(c, { size: 13 }), /* @__PURE__ */ x("span", { children: E === "contract" ? $ ? "重新审核合同" : "开始合同审核" : C.mindmapTree ? "重新生成导图" : "生成思维导图" })]
							})
						})
					]
				}),
				H ? /* @__PURE__ */ x("div", {
					style: {
						padding: "18px 14px",
						borderRadius: 8,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)",
						fontSize: 13,
						color: "var(--text-secondary)",
						textAlign: "center"
					},
					children: H === "contract" ? "正在调用本程序基座AI逐页审阅合同条款与风险点，请稍候…" : "正在调用本程序基座AI提炼文档脉络并绘制矢量思维导图，请稍候…"
				}) : null,
				E === "contract" && $ && !H ? /* @__PURE__ */ S("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [/* @__PURE__ */ S("div", {
						style: {
							padding: "10px 12px",
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							flexDirection: "column",
							gap: 6
						},
						children: [/* @__PURE__ */ S("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center",
								flexWrap: "wrap",
								gap: 8
							},
							children: [/* @__PURE__ */ x("span", {
								style: {
									fontWeight: 600,
									fontSize: 13.5,
									color: "var(--text-primary)"
								},
								children: $.contractType
							}), /* @__PURE__ */ x("div", {
								style: {
									display: "flex",
									gap: 6,
									flexWrap: "wrap"
								},
								children: [
									{
										id: "all",
										label: `全部 ${$.risks.length}`
									},
									{
										id: "high",
										label: `高风险 ${be}`
									},
									{
										id: "medium",
										label: `中风险 ${xe}`
									},
									{
										id: "low",
										label: `低风险 ${Se}`
									}
								].map((e) => /* @__PURE__ */ x("button", {
									type: "button",
									className: N === e.id ? "btn-primary-sm" : "btn-secondary-sm",
									style: {
										height: 24,
										padding: "0 8px",
										fontSize: 11.5
									},
									onClick: () => P(e.id),
									children: e.label
								}, e.id))
							})]
						}), $.overview ? /* @__PURE__ */ x("p", {
							style: {
								margin: 0,
								fontSize: 12.5,
								color: "var(--text-secondary)",
								lineHeight: 1.55
							},
							children: $.overview
						}) : null]
					}), /* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 8,
							maxHeight: 330,
							overflowY: "auto",
							paddingRight: 2
						},
						children: ye.length === 0 ? /* @__PURE__ */ x("div", {
							style: {
								textAlign: "center",
								padding: 20,
								fontSize: 12.5,
								color: "var(--text-muted)"
							},
							children: "当前筛选条件下无对应风险条目"
						}) : ye.map((e) => {
							let t = e.level === "high" ? {
								bg: "rgba(220,38,38,0.12)",
								fg: "#DC2626",
								text: "高风险"
							} : e.level === "medium" ? {
								bg: "rgba(217,119,6,0.12)",
								fg: "#D97706",
								text: "中风险"
							} : {
								bg: "rgba(37,99,235,0.1)",
								fg: "#2563EB",
								text: "低风险"
							};
							return /* @__PURE__ */ S("div", {
								style: {
									border: "1px solid var(--border-subtle)",
									borderLeft: `3px solid ${t.fg}`,
									borderRadius: 8,
									padding: "10px 12px",
									backgroundColor: "var(--bg-surface)",
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [
									/* @__PURE__ */ S("div", {
										style: {
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											gap: 8,
											flexWrap: "wrap"
										},
										children: [/* @__PURE__ */ S("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 6
											},
											children: [/* @__PURE__ */ x("span", {
												style: {
													fontSize: 11,
													fontWeight: 600,
													padding: "2px 7px",
													borderRadius: 4,
													backgroundColor: t.bg,
													color: t.fg
												},
												children: t.text
											}), /* @__PURE__ */ x("span", {
												style: {
													fontWeight: 600,
													fontSize: 13,
													color: "var(--text-primary)"
												},
												children: e.category
											})]
										}), e.pages.length > 0 ? /* @__PURE__ */ x("div", {
											style: {
												display: "flex",
												gap: 4,
												flexWrap: "wrap"
											},
											children: e.pages.map((e) => /* @__PURE__ */ S("button", {
												type: "button",
												className: "btn-ghost-sm tabular-nums",
												style: {
													height: 22,
													padding: "0 7px",
													fontSize: 11.5,
													backgroundColor: "var(--accent-tint)",
													color: "var(--accent)"
												},
												title: `跳转至第${e}页核对原文`,
												onClick: () => ve(e),
												children: [
													"第",
													e,
													"页"
												]
											}, e))
										}) : null]
									}),
									/* @__PURE__ */ x("div", {
										style: {
											fontSize: 12.5,
											color: "var(--text-primary)",
											lineHeight: 1.55
										},
										children: e.issue
									}),
									/* @__PURE__ */ S("div", {
										style: {
											fontSize: 12,
											color: "var(--text-secondary)",
											backgroundColor: "var(--bg-chrome)",
											borderRadius: 6,
											padding: "6px 9px",
											lineHeight: 1.5
										},
										children: [/* @__PURE__ */ x("strong", {
											style: {
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: "修改建议 "
										}), e.suggestion]
									})
								]
							}, e.id);
						})
					})]
				}) : null,
				E === "mindmap" && X && !H ? /* @__PURE__ */ S("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 8
					},
					children: [/* @__PURE__ */ S("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ x("span", {
							style: {
								fontSize: 12,
								color: "var(--text-muted)"
							},
							children: "点击带页码标记的分支节点可直接跳转原文对应页面"
						}), /* @__PURE__ */ S("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 4
							},
							children: [
								/* @__PURE__ */ x("button", {
									type: "button",
									className: "btn-secondary-sm",
									style: {
										height: 24,
										padding: "0 7px"
									},
									"aria-label": "缩小导图",
									onClick: () => V((e) => Math.max(.45, Number((e - .15).toFixed(2)))),
									children: /* @__PURE__ */ x(p, { size: 13 })
								}),
								/* @__PURE__ */ S("span", {
									className: "tabular-nums",
									style: {
										fontSize: 12,
										minWidth: 42,
										textAlign: "center",
										color: "var(--text-secondary)"
									},
									children: [Math.round(B * 100), "%"]
								}),
								/* @__PURE__ */ x("button", {
									type: "button",
									className: "btn-secondary-sm",
									style: {
										height: 24,
										padding: "0 7px"
									},
									"aria-label": "放大导图",
									onClick: () => V((e) => Math.min(2, Number((e + .15).toFixed(2)))),
									children: /* @__PURE__ */ x(f, { size: 13 })
								}),
								/* @__PURE__ */ x("button", {
									type: "button",
									className: "btn-ghost-sm",
									style: {
										height: 24,
										padding: "0 7px",
										fontSize: 11.5
									},
									onClick: () => V(1),
									children: "重置"
								})
							]
						})]
					}), /* @__PURE__ */ x("div", {
						style: {
							border: "1px solid var(--border-subtle)",
							borderRadius: 10,
							overflow: "auto",
							maxHeight: 370,
							backgroundColor: Y.bg
						},
						children: /* @__PURE__ */ x(se, {
							layout: X,
							palette: Y,
							zoom: B,
							onJumpPage: ve
						})
					})]
				}) : null,
				!H && E === "contract" && !$ ? /* @__PURE__ */ x("div", {
					style: {
						padding: "24px 16px",
						borderRadius: 8,
						border: "1px dashed var(--border-strong)",
						textAlign: "center",
						color: "var(--text-muted)",
						fontSize: 12.5
					},
					children: "选择审查立场与页面范围后点击“开始合同审核”，即可生成按高、中、低风险分级的条款审阅意见并支持页码回跳。"
				}) : null,
				!H && E === "mindmap" && !X ? /* @__PURE__ */ x("div", {
					style: {
						padding: "24px 16px",
						borderRadius: 8,
						border: "1px dashed var(--border-strong)",
						textAlign: "center",
						color: "var(--text-muted)",
						fontSize: 12.5
					},
					children: "点击“生成思维导图”将当前PDF核心逻辑整理为可交互横向结构图，支持导出高清PNG与矢量SVG。"
				}) : null
			] }) : /* @__PURE__ */ x(ce, { ctx: e }),
			le ? /* @__PURE__ */ S("div", {
				className: "tool-error-banner",
				style: {
					display: "flex",
					alignItems: "center",
					gap: 6
				},
				children: [/* @__PURE__ */ x(t, {
					size: 14,
					style: { flexShrink: 0 }
				}), /* @__PURE__ */ x("span", { children: le })]
			}) : null,
			G ? /* @__PURE__ */ x("div", {
				className: "tool-success-banner",
				children: G
			}) : null,
			/* @__PURE__ */ S("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ x("button", {
						type: "button",
						className: "hub-btn",
						onClick: u,
						children: "关闭"
					}),
					E === "contract" && $ ? /* @__PURE__ */ S(b, { children: [/* @__PURE__ */ S("button", {
						type: "button",
						className: "hub-btn",
						onClick: () => void me(),
						children: [x(ue ? n : r, { size: 13 }), /* @__PURE__ */ x("span", { children: ue ? "已复制" : "复制报告" })]
					}), /* @__PURE__ */ S("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						onClick: () => void pe(),
						children: [/* @__PURE__ */ x(i, { size: 13 }), /* @__PURE__ */ x("span", { children: "导出审核报告 (.md)" })]
					})] }) : null,
					E === "mindmap" && X ? /* @__PURE__ */ S(b, { children: [
						/* @__PURE__ */ S("button", {
							type: "button",
							className: "hub-btn",
							onClick: () => void _e(),
							children: [/* @__PURE__ */ x(r, { size: 13 }), /* @__PURE__ */ x("span", { children: "复制高清图" })]
						}),
						/* @__PURE__ */ S("button", {
							type: "button",
							className: "hub-btn",
							onClick: () => void he(),
							children: [/* @__PURE__ */ x(s, { size: 13 }), /* @__PURE__ */ x("span", { children: "导出矢量SVG" })]
						}),
						/* @__PURE__ */ S("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							onClick: () => void ge(),
							children: [/* @__PURE__ */ x(o, { size: 13 }), /* @__PURE__ */ x("span", { children: "导出高清PNG" })]
						})
					] }) : null
				]
			})
		]
	});
}
function R({ ctx: e }) {
	let t = v((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = v((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = t === w;
	return n.isOpen ? /* @__PURE__ */ S("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		title: "使用本程序基座AI审核合同风险条款并生成高清思维导图",
		onClick: () => e.slots.openToolModal(r ? null : w),
		children: [/* @__PURE__ */ x(a, { size: 15 }), /* @__PURE__ */ x("span", { children: "合同与导图" })]
	}) : null;
}
var z = {
	name: C,
	inject: [
		"document",
		"slots",
		"ai",
		"host"
	],
	apply(e) {
		let t = new E();
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: `${C}.btn`,
			pluginId: C,
			order: 85,
			placement: "ribbon",
			label: "合同与导图",
			render: () => /* @__PURE__ */ x(R, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: w,
			pluginId: C,
			order: 85,
			title: "合同审核与AI思维导图",
			summary: "调用本程序基座AI逐页审核合同风险条款，或将长文档提炼为可导出高清PNG与SVG的思维导图",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ x(u, { size: 16 }),
			render: (n) => /* @__PURE__ */ x(L, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: `${C}.menu.open`,
			pluginId: C,
			group: "ai",
			order: 28,
			scopes: ["page"],
			label: "AI合同审核与思维导图",
			onSelect: () => {
				e.slots.openToolModal(w);
			}
		});
	}
}, B = z, V = {
	id: "ext.contract-mindmap-ai",
	name: "合同审核助手与AI思维导图生图",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "基于本程序基座AI逐页审核合同条款并分级标注风险与页码跳转，同时将长文档提炼为可缩放交互的矢量思维导图并导出高清PNG与SVG。",
	capabilities: [
		"合同风险按高中低分级提示并点击页码回跳原文",
		"一键导出结构化Markdown合同审核报告",
		"横向矢量思维导图在线缩放并导出高清PNG与SVG"
	],
	inject: [
		"document",
		"slots",
		"ai",
		"host"
	],
	requirements: ["需要配置本程序基座AI"],
	requiredDeps: ["base-ai"],
	source: "marketplace",
	plugin: z
};
export { V as default, V as manifest, B as plugin };
