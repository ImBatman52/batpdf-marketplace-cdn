// @batpdf-manifest {"id":"ext.citation-anki","name":"前向引文追踪与Anki制卡","version":"1.0.0","author":"官方扩展","category":"updf-ai","summary":"自动提取论文前2页DOI与标题查询后续引用本文的前向引文与高关联文献，并调用基座AI将高亮批注或指定页码生成Anki问答卡与填空卡。","capabilities":["自动识别DOI与标题追踪前向引文及关联文献","按批注、当前页、选页或划词生成Anki问答与填空卡","支持AnkiConnect一键推送与UTF8制表符或CSV导出"],"inject":["document","slots","annotations","host","ai"],"requirements":["需联网查询 OpenAlex / Semantic Scholar","需要配置本程序基座AI"],"requiredDeps":["base-ai"],"originNote":"该插件的学术引文关联追踪与文献制卡工作流参考开源项目 allenai/scholarphi 与 shimo4228/pdf2anki 实现。","originUrl":"https://github.com/allenai/scholarphi"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowUpRight, n = e.BookOpenCheck, r = e.Check, i = e.Copy, a = e.Download, o = e.ExternalLink, s = e.Layers, c = e.Plus, l = e.RefreshCw, u = e.Search, d = e.Send, f = e.Settings2, ee = e.Sparkles, te = e.Trash2, p = globalThis.__BATPDF_SDK__.React, m = p.useEffect, ne = p.useMemo, h = p.useState, g = p.useSyncExternalStore, _ = globalThis.__BATPDF_SDK__.jsxRuntime, v = _.jsx, y = _.jsxs;
// src/plugins/updf-ai/aiSharedUi.tsx
function re(e, t) {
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
function ie(e) {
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
function ae({ ctx: e, role: t, selectedProfileId: n, onSelectProfileId: r }) {
	let i = g((t) => e.ai.subscribe(t), () => e.ai.getSnapshot());
	if (i.profiles.length === 0) return null;
	let a = e.ai.resolveProfile(t, n || void 0);
	return /* @__PURE__ */ y("div", {
		"data-ai-model-bar": "true",
		style: {
			display: "flex",
			alignItems: "center",
			gap: 6,
			flexShrink: 0
		},
		children: [/* @__PURE__ */ y("select", {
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
			children: [/* @__PURE__ */ v("option", {
				value: "",
				children: a ? `默认路由 (${a.model})` : "默认路由"
			}), i.profiles.map((e) => /* @__PURE__ */ y("option", {
				value: e.id,
				children: [
					e.name,
					" (",
					e.model,
					")"
				]
			}, e.id))]
		}), /* @__PURE__ */ v("button", {
			type: "button",
			className: "icon-btn-sm",
			title: "配置或测速模型接口",
			"aria-label": "配置或测速模型接口",
			onClick: () => e.ai.openConfigPanel(),
			children: /* @__PURE__ */ v(f, { size: 13 })
		})]
	});
}
// src/plugins/github-suite/citationAnkiPlugin.tsx
var b = "ext.citation-anki", x = "ext.citation-anki.modal";
async function oe(e, t) {
	let n = e.ai;
	if (typeof n.complete == "function") return n.complete(t);
	if (typeof n.completeChat == "function") return n.completeChat(t);
	throw Error("当前环境未检测到基座AI调用接口");
}
function se(e) {
	let t = e.host;
	if (typeof t.lookupCitationGraph == "function") return t.lookupCitationGraph.bind(e.host);
	if (typeof t.bridge?.lookupCitationGraph == "function") return t.bridge.lookupCitationGraph.bind(t.bridge);
	if (typeof window < "u") {
		let e = window.batpdfHost;
		if (typeof e?.lookupCitationGraph == "function") return e.lookupCitationGraph.bind(e);
	}
}
function ce(e) {
	let t = e.host;
	if (typeof t.ankiConnectPush == "function") return t.ankiConnectPush.bind(e.host);
	if (typeof t.bridge?.ankiConnectPush == "function") return t.bridge.ankiConnectPush.bind(t.bridge);
	if (typeof window < "u") {
		let e = window.batpdfHost;
		if (typeof e?.ankiConnectPush == "function") return e.ankiConnectPush.bind(e);
	}
}
function S(e, t) {
	let n = typeof e.id == "string" ? e.id : `oa_${t}`, r = typeof e.display_name == "string" && e.display_name.trim() ? e.display_name.trim() : typeof e.title == "string" && e.title.trim() ? e.title.trim() : "Untitled Work", i = (Array.isArray(e.authorships) ? e.authorships : []).map((e) => {
		if (!e || typeof e != "object") return "";
		let t = e.author;
		return typeof t?.display_name == "string" ? t.display_name.trim() : "";
	}).filter(Boolean), a = typeof e.publication_year == "number" && Number.isFinite(e.publication_year) ? e.publication_year : null, o = e.primary_location, s = o?.source, c = typeof s?.display_name == "string" ? s.display_name.trim() : "", l = typeof e.cited_by_count == "number" && Number.isFinite(e.cited_by_count) ? e.cited_by_count : 0, u = typeof e.doi == "string" ? e.doi.replace(/^https?:\/\/doi\.org\//i, "").trim() : "", d = typeof o?.landing_page_url == "string" && o.landing_page_url ? o.landing_page_url : u ? `https://doi.org/${u}` : typeof e.id == "string" && e.id.startsWith("http") ? e.id : void 0;
	return {
		id: n,
		title: r,
		authors: i,
		year: a,
		venue: c,
		citationCount: l,
		doi: u || void 0,
		url: d
	};
}
function C(e, t) {
	if (!e || typeof e != "object") return null;
	let n = e;
	if ("display_name" in n || "authorships" in n || "primary_location" in n) return S(n, t);
	let r = typeof n.title == "string" ? n.title.trim() : "";
	if (!r) return null;
	let i = Array.isArray(n.authors) ? n.authors.map((e) => typeof e == "string" ? e.trim() : e && typeof e == "object" && typeof e.name == "string" ? e.name.trim() : "").filter(Boolean) : [], a = n.year, o = typeof a == "number" && Number.isFinite(a) ? a : typeof a == "string" && /^\d{4}$/.test(a.trim()) ? Number.parseInt(a.trim(), 10) : null, s = typeof n.venue == "string" ? n.venue.trim() : typeof n.journal == "string" ? n.journal.trim() : "", c = typeof n.citationCount == "number" ? n.citationCount : typeof n.citedByCount == "number" ? n.citedByCount : 0, l = typeof n.doi == "string" ? n.doi.replace(/^https?:\/\/doi\.org\//i, "").trim() : "", u = typeof n.url == "string" && n.url.trim() ? n.url.trim() : typeof n.openAccessUrl == "string" && n.openAccessUrl.trim() ? n.openAccessUrl.trim() : l ? `https://doi.org/${l}` : void 0;
	return {
		id: typeof n.id == "string" ? n.id : `paper_${t}_${r.slice(0, 12)}`,
		title: r,
		authors: i,
		year: o,
		venue: s,
		citationCount: c,
		doi: l || void 0,
		url: u
	};
}
async function le(e) {
	let t = (e.doi || "").replace(/^https?:\/\/doi\.org\//i, "").trim(), n = (e.title || "").trim();
	if (!t && !n) return {
		ok: !1,
		error: "请至少填写DOI或论文标题后再查询"
	};
	let r = null;
	if (t) {
		let e = await fetch(`https://api.openalex.org/works/https://doi.org/${t.split("/").map(encodeURIComponent).join("/")}`);
		e.ok && (r = await e.json());
	}
	if (!r && n) {
		let e = await fetch(`https://api.openalex.org/works?search=${encodeURIComponent(n)}&per-page=1`);
		if (e.ok) {
			let t = await e.json();
			Array.isArray(t.results) && t.results.length > 0 && (r = t.results[0]);
		}
	}
	if (!r || typeof r.id != "string") return {
		ok: !1,
		error: "未在OpenAlex中匹配到该文献，请检查DOI或尝试缩短标题关键词"
	};
	let i = r.id.replace(/^https?:\/\/openalex\.org\//i, "").trim(), a = S(r, 0), o = fetch(`https://api.openalex.org/works?filter=cites:${encodeURIComponent(i)}&sort=cited_by_count:desc&per-page=25`).then(async (e) => e.ok ? await e.json() : null).catch(() => null), s = Array.isArray(r.related_works) ? r.related_works.filter((e) => typeof e == "string").map((e) => e.replace(/^https?:\/\/openalex\.org\//i, "").trim()).filter((e) => /^W\d+$/i.test(e)).slice(0, 15) : [], c = s.length > 0 ? `https://api.openalex.org/works?filter=openalex:${s.join("|")}&sort=cited_by_count:desc&per-page=15` : `https://api.openalex.org/works?filter=related_to:${encodeURIComponent(i)}&sort=cited_by_count:desc&per-page=15`, l = fetch(c).then(async (e) => e.ok ? await e.json() : null).catch(() => null), [u, d] = await Promise.all([o, l]);
	return {
		ok: !0,
		source: "OpenAlex",
		paper: a,
		citingPapers: (u?.results ?? []).map((e, t) => S(e, t + 1)),
		relatedPapers: (d?.results ?? []).map((e, t) => S(e, t + 100))
	};
}
async function ue(e) {
	let t = e.document.getSnapshot(), n = e.document.getPdfProxy(), r = (t.fileName || "").replace(/\.pdf$/i, "").trim();
	if (!n) return {
		doi: "",
		title: r
	};
	try {
		let t = (await n.getMetadata().catch(() => null))?.info ?? {}, i = await n.getPage(1), a = [];
		try {
			let e = await i.getTextContent(), t = /* @__PURE__ */ new Map();
			for (let n of e.items) {
				if (!("str" in n) || typeof n.str != "string") continue;
				let e = n.str.trim();
				if (!e) continue;
				let r = Math.round((n.transform?.[5] ?? 0) / 3) * 3, i = n.transform?.[4] ?? 0, a = n.height ?? 10, o = t.get(r) ?? {
					items: [],
					maxH: 0
				};
				o.items.push({
					x: i,
					str: e
				}), a > o.maxH && (o.maxH = a), t.set(r, o);
			}
			a = Array.from(t.entries()).sort((e, t) => t[0] - e[0]).map(([, e]) => ({
				text: e.items.sort((e, t) => e.x - t.x).map((e) => e.str).join(" ").replace(/\s+/g, " ").trim(),
				maxH: e.maxH
			})).filter((e) => e.text.length > 2);
		} finally {
			i.cleanup();
		}
		let o = `${a.map((e) => e.text).join("\n")}\n${n.numPages >= 2 ? await e.document.extractPageText(2) : ""}`.match(/\b10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+\b/), s = o ? o[0].replace(/[.,;)\]]+$/, "") : "", c = typeof t.Title == "string" ? t.Title.trim() : "";
		if (!c || /^(?:microsoft word|untitled|arxiv|doi|paper)/i.test(c) || c.length < 6) {
			let e = a.slice(0, 10), t = e.reduce((e, t) => Math.max(e, t.maxH), 0);
			c = e.filter((e) => e.maxH >= t * .84 && e.text.length >= 6 && !/^https?:\/\//i.test(e.text)).slice(0, 3).map((e) => e.text).join(" ").trim() || r;
		}
		return {
			doi: s,
			title: c
		};
	} catch {
		return {
			doi: "",
			title: r
		};
	}
}
function de(e) {
	let t = e.authors.length > 0 ? e.authors.slice(0, 3).join(", ") + (e.authors.length > 3 ? " et al." : "") : "Unknown Author", n = e.year ? ` (${e.year})` : "", r = e.venue ? ` ${e.venue}.` : "", i = e.doi ? ` https://doi.org/${e.doi}` : "";
	return `${t}${n}. ${e.title}.${r}${i}`.trim();
}
function fe(e) {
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
		Array.isArray(e.cards) ? i = e.cards : Array.isArray(e.notes) ? i = e.notes : Array.isArray(e.items) && (i = e.items);
	}
	let a = Date.now(), o = [];
	return i.forEach((e, t) => {
		if (!e || typeof e != "object") return;
		let n = e, r = typeof n.front == "string" ? n.front.trim() : "", i = typeof n.back == "string" ? n.back.trim() : "";
		if (!r) return;
		let s = Array.isArray(n.tags) ? n.tags.map((e) => String(e).trim().replace(/\s+/g, "_")).filter(Boolean) : typeof n.tags == "string" ? n.tags.split(/[,，\s]+/).map((e) => e.trim()).filter(Boolean) : [];
		o.push({
			id: `anki_${a}_${t}_${Math.random().toString(36).slice(2, 5)}`,
			front: r,
			back: i,
			tags: s
		});
	}), o;
}
function pe(e) {
	let t = (e) => e.replace(/\t/g, " ").replace(/\r?\n/g, "<br>").trim(), n = [
		"#separator:tab",
		"#html:true",
		"#tags column:3",
		...e.map((e) => `${t(e.front)}\t${t(e.back)}\t${e.tags.map((e) => e.replace(/\s+/g, "_")).join(" ")}`)
	];
	return new TextEncoder().encode(n.join("\n") + "\n");
}
function me(e) {
	let t = (e) => {
		let t = e.replace(/\r?\n/g, " ").trim();
		return /[",\n]/.test(t) ? `"${t.replace(/"/g, "\"\"")}"` : t;
	}, n = ["Front,Back,Tags", ...e.map((e) => `${t(e.front)},${t(e.back)},${t(e.tags.map((e) => e.replace(/\s+/g, "_")).join(" "))}`)];
	return new TextEncoder().encode("﻿" + n.join("\r\n") + "\r\n");
}
async function he(e, t) {
	try {
		if (await e.host.writeRichClipboard({ text: t })) return !0;
	} catch {}
	try {
		if (typeof navigator < "u" && navigator.clipboard?.writeText) return await navigator.clipboard.writeText(t), !0;
	} catch {}
	return !1;
}
async function ge(e, t, n = "http://127.0.0.1:8765") {
	let r = async (e, t) => {
		let r = await fetch(n, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				action: e,
				version: 6,
				params: t
			})
		});
		if (!r.ok) throw Error(`AnkiConnect 返回状态码 ${r.status}`);
		let i = await r.json();
		if (i.error) throw Error(i.error);
		return i.result;
	};
	try {
		await r("createDeck", { deck: e });
		let n = await r("addNotes", { notes: t.map((t) => t.modelName === "Cloze" || /\{\{c\d+::/.test(t.front) ? {
			deckName: e,
			modelName: "Cloze",
			fields: {
				Text: t.front,
				"Back Extra": t.back
			},
			options: { allowDuplicate: !1 },
			tags: t.tags
		} : {
			deckName: e,
			modelName: "Basic",
			fields: {
				Front: t.front,
				Back: t.back
			},
			options: { allowDuplicate: !1 },
			tags: t.tags
		}) }), i = Array.isArray(n) ? n.filter((e) => typeof e == "number").length : 0;
		return {
			ok: !0,
			addedCount: i,
			failedCount: Math.max(0, t.length - i)
		};
	} catch (e) {
		return {
			ok: !1,
			error: e instanceof Error ? `连接本地AnkiConnect失败 (${e.message})，请先启动Anki桌面端并安装插件2055492159` : "无法连接本地AnkiConnect服务，请确认Anki桌面端正在运行"
		};
	}
}
var w = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		activeTab: "citations",
		selectedProfileId: "",
		customExcerpt: null,
		graph: null,
		cardsByDoc: {}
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
	setCardsForDoc(e, t) {
		this.state = {
			...this.state,
			cardsByDoc: {
				...this.state.cardsByDoc,
				[e]: t
			}
		}, this.notify();
	}
	dispose() {
		this.listeners.clear();
	}
};
function T({ ctx: e, store: n, onClose: p }) {
	let _ = g((t) => e.document.subscribe(t), () => e.document.getSnapshot()), b = g((t) => e.ai.subscribe(t), () => e.ai.getSnapshot()), x = g((t) => e.annotations.subscribe(t), () => e.annotations.getAll()), S = g((e) => n.subscribe(e), () => n.getState()), [w, T] = h(""), [E, D] = h(""), [O, k] = h(!1), [A, j] = h(!1), [M, N] = h(null), [P, F] = h("citing"), [I, _e] = h("citations"), [L, ve] = h(""), [ye, R] = h(null), [z, B] = h(S.customExcerpt ? "selection" : "annotations"), [V, be] = h("1-3"), [H, U] = h("basic"), [W, xe] = h(10), [G, K] = h(`BatPDF::${(_.fileName || "Reading").replace(/\.pdf$/i, "")}`), [q, Se] = h(!1), [Ce, we] = h(!1), [Te, J] = h(null), [Ee, Y] = h(null), X = S.cardsByDoc[_.fingerprint] ?? [], Z = S.graph && S.graph.fingerprint === _.fingerprint ? S.graph : null, De = async () => {
		k(!0);
		try {
			let t = await ue(e);
			T(t.doi), D(t.title);
		} finally {
			k(!1);
		}
	};
	m(() => {
		De(), K(`BatPDF::${(_.fileName || "Reading").replace(/\.pdf$/i, "")}`);
	}, [_.fingerprint]), m(() => {
		S.customExcerpt && B("selection");
	}, [S.customExcerpt]);
	let Oe = async () => {
		let t = w.trim(), r = E.trim();
		if (!t && !r) N("请填写DOI或论文标题后再查询");
		else {
			j(!0), N(null);
			try {
				let i = se(e), a;
				if (a = i ? await i({
					doi: t || void 0,
					title: r || void 0
				}) : await le({
					doi: t || void 0,
					title: r || void 0
				}), !a.ok) {
					N(a.error || "引文图谱查询失败");
					return;
				}
				let o = C(a.paper ?? a.sourcePaper, 0) ?? {
					id: "current_doc",
					title: r || _.fileName.replace(/\.pdf$/i, ""),
					authors: [],
					year: null,
					venue: "",
					citationCount: 0,
					doi: t || void 0
				}, s = a.citingPapers ?? a.citingWorks ?? a.forwardCitations ?? [], c = a.relatedPapers ?? a.relatedWorks ?? [], l = s.map((e, t) => C(e, t + 1)).filter((e) => !!e), u = c.map((e, t) => C(e, t + 100)).filter((e) => !!e);
				n.patch({ graph: {
					fingerprint: _.fingerprint,
					sourceLabel: a.source || "OpenAlex",
					paper: o,
					citingPapers: l,
					relatedPapers: u
				} });
			} catch (e) {
				N(e instanceof Error ? e.message : "引文查询请求失败，请检查网络连接");
			} finally {
				j(!1);
			}
		}
	}, ke = ne(() => {
		if (!Z) return [];
		let e = P === "citing" ? Z.citingPapers : Z.relatedPapers, t = L.trim().toLowerCase(), n = t ? e.filter((e) => e.title.toLowerCase().includes(t) || e.venue.toLowerCase().includes(t) || e.authors.some((e) => e.toLowerCase().includes(t))) : [...e];
		return n.sort((e, t) => I === "citations" ? t.citationCount - e.citationCount : I === "newest" ? (t.year ?? 0) - (e.year ?? 0) : (e.year ?? 9999) - (t.year ?? 9999)), n;
	}, [
		Z,
		P,
		L,
		I
	]), Ae = async () => {
		if (!e.ai.isConfigured()) J("生成Anki记忆卡片需要配置本程序基座AI");
		else {
			Se(!0), J(null), Y(null);
			try {
				let t = "";
				if (z === "selection" && S.customExcerpt?.text.trim()) t = `[第${S.customExcerpt.pageNumber}页摘录]\n${S.customExcerpt.text.trim()}`;
				else if (z === "annotations") {
					if (x.length === 0) {
						J("当前文档尚无高亮或批注，可切换为当前页或指定页码范围生成卡片");
						return;
					}
					t = [...x].sort((e, t) => e.pageNumber - t.pageNumber).map((e) => {
						if (e.kind === "note") {
							let t = e.quote ? `摘录 ${e.quote.trim()} ` : "";
							return `[第${e.pageNumber}页 批注] ${t}${e.content.trim()}`;
						}
						return `[第${e.pageNumber}页 划词标注] ${e.text.trim()}`;
					}).filter(Boolean).join("\n").slice(0, 28e3);
				} else if (z === "current") {
					let n = await e.document.extractPageText(_.currentPage);
					t = `[第${_.currentPage}页]\n${ie(n)}`.slice(0, 28e3);
				} else {
					let n = re(V, _.pageCount);
					if (n.length === 0) {
						J("页码范围无效，请输入例如1-5或2, 4, 6");
						return;
					}
					let r = [];
					for (let t of n.slice(0, 25)) {
						let n = ie(await e.document.extractPageText(t));
						n && r.push(`[第${t}页]\n${n}`);
					}
					t = r.join("\n\n").slice(0, 28e3);
				}
				if (t.trim().length < 20) {
					J("所选来源未能提取到足够正文内容，请更换页码范围或检查是否为扫描件");
					return;
				}
				let r = fe((await oe(e, {
					role: "summary",
					profileId: S.selectedProfileId || void 0,
					temperature: .25,
					maxTokens: 4096,
					expectJson: !0,
					messages: [{
						role: "system",
						content: `你是学术文献记忆卡片制作专家。请严格基于用户提供的文献摘录生成${W}张高质量Anki卡片。${H === "cloze" ? "每张卡片使用Anki填空卡格式，front字段用 {{c1::关键术语或结论}} 挖空核心知识点（每张1至2处挖空），back字段提供简明补充解释与来源页码。" : "每张卡片使用Anki问答卡格式，front字段提出具体明确的问题，back字段给出简洁准确的答案并注明来源页码。"}仅输出严格JSON数组，格式为 [{"front":"...","back":"...","tags":["主题标签"]}]。标签不使用空格，表述平实准确，不要杜撰原文未出现的数据。`
					}, {
						role: "user",
						content: `文档名称 ${_.fileName}\n\n文献素材\n${t}`
					}]
				})).text);
				if (r.length === 0) {
					J("基座AI未返回可解析的卡片JSON，请重试或减少生成数量");
					return;
				}
				n.setCardsForDoc(_.fingerprint, r), Y(`已生成${r.length}张${H === "cloze" ? "填空卡" : "问答卡"}，可逐条编辑后推送或导出`);
			} catch (e) {
				J(e instanceof Error ? e.message : "生成Anki卡片失败");
			} finally {
				Se(!1);
			}
		}
	}, je = async () => {
		if (X.length === 0) return;
		let t = G.trim() || "BatPDF";
		we(!0), J(null), Y(null);
		try {
			let n = X.map((e) => ({
				front: e.front,
				back: e.back,
				tags: e.tags,
				modelName: H === "cloze" || /\{\{c\d+::/.test(e.front) ? "Cloze" : "Basic"
			})), r = ce(e), i = r ? await r({
				deckName: t,
				notes: n
			}) : await ge(t, n);
			if (!i.ok) {
				J(i.error || "推送至本地Anki失败");
				return;
			}
			let a = i.addedCount ?? n.length, o = i.duplicateCount ?? i.failedCount ?? 0;
			Y(o > 0 ? `已向牌组 ${t} 写入${a}张卡片，另有${o}张重复或跳过` : `已向本地Anki牌组 ${t} 成功写入${a}张卡片`);
		} catch (e) {
			J(e instanceof Error ? e.message : "推送本地Anki时发生错误");
		} finally {
			we(!1);
		}
	}, Q = async (t) => {
		if (X.length === 0) return;
		let n = (_.fileName || "anki_cards").replace(/\.pdf$/i, ""), r = t === "txt" ? pe(X) : me(X);
		await e.host.saveBinaryFile(`${n}_anki.${t}`, r, t === "txt" ? [{
			name: "Anki TSV Text",
			extensions: ["txt"]
		}] : [{
			name: "CSV Spreadsheet",
			extensions: ["csv"]
		}]) && Y(`已导出Anki ${t.toUpperCase()} 导入文件`);
	}, $ = (e, t) => {
		n.setCardsForDoc(_.fingerprint, X.map((n) => n.id === e ? {
			...n,
			...t
		} : n));
	}, Me = (e) => {
		n.setCardsForDoc(_.fingerprint, X.filter((t) => t.id !== e));
	};
	return /* @__PURE__ */ y("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ y("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ y("div", {
					className: "segmented-toggle",
					children: [/* @__PURE__ */ y("button", {
						type: "button",
						className: `segmented-btn${S.activeTab === "citations" ? " is-active" : ""}`,
						onClick: () => n.patch({ activeTab: "citations" }),
						children: [/* @__PURE__ */ v(t, { size: 13 }), /* @__PURE__ */ v("span", { children: "前向引文与关联文献" })]
					}), /* @__PURE__ */ y("button", {
						type: "button",
						className: `segmented-btn${S.activeTab === "anki" ? " is-active" : ""}`,
						onClick: () => n.patch({ activeTab: "anki" }),
						children: [/* @__PURE__ */ v(s, { size: 13 }), /* @__PURE__ */ v("span", { children: "AI Anki 记忆卡片" })]
					})]
				}), S.activeTab === "anki" ? /* @__PURE__ */ v("div", {
					style: {
						minWidth: 210,
						maxWidth: 300,
						flex: "0 1 260px"
					},
					children: b.isConfigured ? /* @__PURE__ */ v(ae, {
						ctx: e,
						role: "summary",
						selectedProfileId: S.selectedProfileId,
						onSelectProfileId: (e) => n.patch({ selectedProfileId: e })
					}) : /* @__PURE__ */ y("button", {
						type: "button",
						className: "btn-secondary-sm",
						style: {
							width: "100%",
							justifyContent: "center"
						},
						onClick: () => e.ai.openConfigPanel(),
						children: [/* @__PURE__ */ v(f, { size: 13 }), /* @__PURE__ */ v("span", { children: "去配置基座AI" })]
					})
				}) : null]
			}),
			S.activeTab === "citations" ? /* @__PURE__ */ y("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ y("div", {
						style: {
							padding: 12,
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [/* @__PURE__ */ y("div", {
							style: {
								display: "grid",
								gridTemplateColumns: "1fr 1.6fr",
								gap: 8
							},
							children: [/* @__PURE__ */ y("div", {
								className: "form-group",
								style: { margin: 0 },
								children: [/* @__PURE__ */ v("span", {
									className: "form-label",
									children: "DOI 编号（自动从前2页提取，可手动修改）"
								}), /* @__PURE__ */ v("input", {
									type: "text",
									className: "form-input",
									placeholder: "例如10.1038/s41586-021-03819-2",
									value: w,
									onChange: (e) => T(e.target.value)
								})]
							}), /* @__PURE__ */ y("div", {
								className: "form-group",
								style: { margin: 0 },
								children: [/* @__PURE__ */ v("span", {
									className: "form-label",
									children: "论文标题（无DOI时按标题检索）"
								}), /* @__PURE__ */ v("input", {
									type: "text",
									className: "form-input",
									placeholder: "输入英文或中文论文标题",
									value: E,
									onChange: (e) => D(e.target.value),
									onKeyDown: (e) => {
										e.key === "Enter" && Oe();
									}
								})]
							})]
						}), /* @__PURE__ */ y("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 8
							},
							children: [/* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-ghost-sm",
								disabled: O,
								onClick: () => void De(),
								children: [/* @__PURE__ */ v(l, { size: 12 }), /* @__PURE__ */ v("span", { children: O ? "正在识别前2页" : "重新识别本文DOI与标题" })]
							}), /* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-primary-sm",
								disabled: A || !w.trim() && !E.trim(),
								onClick: () => void Oe(),
								children: [/* @__PURE__ */ v(u, { size: 13 }), /* @__PURE__ */ v("span", { children: A ? "正在查询引文图谱" : "查询前向引文与关联文献" })]
							})]
						})]
					}),
					M ? /* @__PURE__ */ v("p", {
						className: "form-error-text",
						style: { margin: 0 },
						children: M
					}) : null,
					Z ? /* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [
							/* @__PURE__ */ y("div", {
								style: {
									padding: 12,
									borderRadius: 8,
									border: "1px solid var(--border-strong)",
									backgroundColor: "var(--bg-surface)",
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [/* @__PURE__ */ y("div", {
									style: {
										display: "flex",
										alignItems: "flex-start",
										justifyContent: "space-between",
										gap: 10
									},
									children: [/* @__PURE__ */ v("div", {
										style: {
											fontSize: 13.5,
											fontWeight: 600,
											color: "var(--text-primary)",
											lineHeight: 1.45
										},
										children: Z.paper.title
									}), /* @__PURE__ */ y("span", {
										className: "tabular-nums",
										style: {
											flexShrink: 0,
											padding: "3px 9px",
											borderRadius: 999,
											backgroundColor: "var(--accent)",
											color: "var(--accent-fg)",
											fontSize: 12,
											fontWeight: 600
										},
										children: [
											"总被引",
											Z.paper.citationCount,
											"次"
										]
									})]
								}), /* @__PURE__ */ y("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 10,
										flexWrap: "wrap",
										fontSize: 12,
										color: "var(--text-muted)"
									},
									children: [
										Z.paper.year ? /* @__PURE__ */ y("span", { children: [Z.paper.year, "年"] }) : null,
										Z.paper.venue ? /* @__PURE__ */ v("span", { children: Z.paper.venue }) : null,
										Z.paper.doi ? /* @__PURE__ */ y("span", { children: ["DOI ", Z.paper.doi] }) : null,
										/* @__PURE__ */ y("span", { children: ["数据来源 ", Z.sourceLabel] })
									]
								})]
							}),
							/* @__PURE__ */ y("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ y("div", {
									className: "segmented-toggle",
									children: [/* @__PURE__ */ y("button", {
										type: "button",
										className: `segmented-btn${P === "citing" ? " is-active" : ""}`,
										onClick: () => F("citing"),
										children: [
											"谁引用了本文（前向引文",
											Z.citingPapers.length,
											"）"
										]
									}), /* @__PURE__ */ y("button", {
										type: "button",
										className: `segmented-btn${P === "related" ? " is-active" : ""}`,
										onClick: () => F("related"),
										children: [
											"高关联文献（",
											Z.relatedPapers.length,
											"）"
										]
									})]
								}), /* @__PURE__ */ y("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ v("input", {
										type: "text",
										className: "form-input",
										"aria-label": "筛选结果",
										placeholder: "筛选标题、作者或期刊",
										value: L,
										onChange: (e) => ve(e.target.value),
										style: {
											width: 160,
											height: 28,
											fontSize: 12
										}
									}), /* @__PURE__ */ y("select", {
										className: "ai-select",
										"aria-label": "引文排序方式",
										value: I,
										onChange: (e) => _e(e.target.value),
										style: {
											height: 28,
											fontSize: 12
										},
										children: [
											/* @__PURE__ */ v("option", {
												value: "citations",
												children: "按被引数降序"
											}),
											/* @__PURE__ */ v("option", {
												value: "newest",
												children: "按发表年份最新"
											}),
											/* @__PURE__ */ v("option", {
												value: "oldest",
												children: "按发表年份最早"
											})
										]
									})]
								})]
							}),
							/* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 8,
									maxHeight: 330,
									overflowY: "auto",
									paddingRight: 2
								},
								children: ke.length === 0 ? /* @__PURE__ */ v("div", {
									style: {
										padding: 20,
										textAlign: "center",
										fontSize: 12.5,
										color: "var(--text-muted)",
										border: "1px dashed var(--border-subtle)",
										borderRadius: 7
									},
									children: "当前筛选条件下暂无匹配文献"
								}) : ke.map((t) => {
									let n = ye === t.id, a = t.authors.length > 0 ? t.authors.slice(0, 4).join(", ") + (t.authors.length > 4 ? ` 等${t.authors.length}人` : "") : "未知作者";
									return /* @__PURE__ */ y("div", {
										style: {
											padding: "10px 12px",
											borderRadius: 7,
											border: "1px solid var(--border-subtle)",
											backgroundColor: "var(--bg-surface)",
											display: "flex",
											flexDirection: "column",
											gap: 6
										},
										children: [
											/* @__PURE__ */ y("div", {
												style: {
													display: "flex",
													alignItems: "flex-start",
													justifyContent: "space-between",
													gap: 10
												},
												children: [/* @__PURE__ */ v("div", {
													style: {
														fontSize: 13,
														fontWeight: 600,
														color: "var(--text-primary)",
														lineHeight: 1.45
													},
													children: t.title
												}), /* @__PURE__ */ y("span", {
													className: "tabular-nums",
													style: {
														flexShrink: 0,
														padding: "2px 7px",
														borderRadius: 999,
														backgroundColor: "var(--bg-chrome)",
														border: "1px solid var(--border-subtle)",
														fontSize: 11.5,
														color: "var(--text-secondary)"
													},
													children: [
														"被引",
														t.citationCount,
														"次"
													]
												})]
											}),
											/* @__PURE__ */ v("div", {
												style: {
													fontSize: 12,
													color: "var(--text-secondary)"
												},
												children: a
											}),
											/* @__PURE__ */ y("div", {
												style: {
													display: "flex",
													alignItems: "center",
													justifyContent: "space-between",
													gap: 8,
													flexWrap: "wrap"
												},
												children: [/* @__PURE__ */ y("div", {
													style: {
														display: "inline-flex",
														alignItems: "center",
														gap: 8,
														fontSize: 11.5,
														color: "var(--text-muted)"
													},
													children: [t.year ? /* @__PURE__ */ y("span", { children: [t.year, "年"] }) : null, t.venue ? /* @__PURE__ */ v("span", { children: t.venue }) : null]
												}), /* @__PURE__ */ y("div", {
													style: {
														display: "inline-flex",
														alignItems: "center",
														gap: 6
													},
													children: [/* @__PURE__ */ y("button", {
														type: "button",
														className: "btn-ghost-sm",
														style: {
															height: 24,
															fontSize: 11.5,
															padding: "0 6px"
														},
														onClick: async () => {
															await he(e, de(t)) && (R(t.id), setTimeout(() => R((e) => e === t.id ? null : e), 1600));
														},
														children: [v(n ? r : i, { size: 12 }), /* @__PURE__ */ v("span", { children: n ? "已复制引文" : "复制引文" })]
													}), t.url ? /* @__PURE__ */ y("button", {
														type: "button",
														className: "btn-secondary-sm",
														style: {
															height: 24,
															fontSize: 11.5,
															padding: "0 7px"
														},
														onClick: () => void e.host.openExternalUrl(t.url),
														children: [/* @__PURE__ */ v(o, { size: 12 }), /* @__PURE__ */ v("span", { children: "打开文献" })]
													}) : null]
												})]
											})
										]
									}, t.id);
								})
							})
						]
					}) : /* @__PURE__ */ v("div", {
						style: {
							padding: 28,
							textAlign: "center",
							borderRadius: 8,
							border: "1px dashed var(--border-strong)",
							color: "var(--text-muted)",
							fontSize: 13
						},
						children: "点击查询前向引文与关联文献，即可检索后续引用本文的研究进展与高相关论文列表。"
					})
				]
			}) : null,
			S.activeTab === "anki" ? /* @__PURE__ */ y("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 12
				},
				children: [
					/* @__PURE__ */ y("div", {
						style: {
							padding: 12,
							borderRadius: 8,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-chrome)",
							display: "flex",
							flexDirection: "column",
							gap: 10
						},
						children: [/* @__PURE__ */ y("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8,
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ v("span", {
									className: "form-label",
									style: { margin: 0 },
									children: "制卡来源"
								}),
								/* @__PURE__ */ y("div", {
									className: "segmented-toggle",
									children: [
										/* @__PURE__ */ y("button", {
											type: "button",
											className: `segmented-btn${z === "annotations" ? " is-active" : ""}`,
											onClick: () => B("annotations"),
											children: [
												"全部高亮与批注（",
												x.length,
												"）"
											]
										}),
										/* @__PURE__ */ y("button", {
											type: "button",
											className: `segmented-btn${z === "current" ? " is-active" : ""}`,
											onClick: () => B("current"),
											children: [
												"当前第",
												_.currentPage,
												"页"
											]
										}),
										/* @__PURE__ */ v("button", {
											type: "button",
											className: `segmented-btn${z === "range" ? " is-active" : ""}`,
											onClick: () => B("range"),
											children: "指定页码范围"
										}),
										S.customExcerpt ? /* @__PURE__ */ v("button", {
											type: "button",
											className: `segmented-btn${z === "selection" ? " is-active" : ""}`,
											onClick: () => B("selection"),
											children: "划词摘录"
										}) : null
									]
								}),
								z === "range" ? /* @__PURE__ */ v("input", {
									type: "text",
									className: "form-input",
									"aria-label": "制卡页码范围",
									placeholder: "如1-4, 7",
									value: V,
									onChange: (e) => be(e.target.value),
									style: {
										width: 110,
										height: 28,
										fontSize: 12
									}
								}) : null
							]
						}), /* @__PURE__ */ y("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10,
								flexWrap: "wrap"
							},
							children: [/* @__PURE__ */ y("div", {
								style: {
									display: "inline-flex",
									alignItems: "center",
									gap: 10,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ y("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ v("span", {
										className: "form-label",
										style: { margin: 0 },
										children: "卡片样式"
									}), /* @__PURE__ */ y("div", {
										className: "segmented-toggle",
										children: [/* @__PURE__ */ v("button", {
											type: "button",
											className: `segmented-btn${H === "basic" ? " is-active" : ""}`,
											onClick: () => U("basic"),
											children: "问答卡 Basic"
										}), /* @__PURE__ */ v("button", {
											type: "button",
											className: `segmented-btn${H === "cloze" ? " is-active" : ""}`,
											onClick: () => U("cloze"),
											children: "填空卡 Cloze"
										})]
									})]
								}), /* @__PURE__ */ y("div", {
									style: {
										display: "inline-flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ v("span", {
										className: "form-label",
										style: { margin: 0 },
										children: "数量"
									}), /* @__PURE__ */ v("div", {
										className: "segmented-toggle",
										children: [
											5,
											10,
											20
										].map((e) => /* @__PURE__ */ y("button", {
											type: "button",
											className: `segmented-btn${W === e ? " is-active" : ""}`,
											onClick: () => xe(e),
											children: [e, "张"]
										}, e))
									})]
								})]
							}), /* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-primary-sm",
								disabled: q,
								onClick: () => void Ae(),
								children: [/* @__PURE__ */ v(ee, { size: 13 }), /* @__PURE__ */ v("span", { children: q ? "正在用基座AI制卡" : "生成记忆卡片" })]
							})]
						})]
					}),
					b.isConfigured ? null : /* @__PURE__ */ y("div", {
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
						children: [/* @__PURE__ */ v("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: "生成Anki记忆卡片需要配置本程序基座AI。"
						}), /* @__PURE__ */ y("button", {
							type: "button",
							className: "btn-primary-sm",
							onClick: () => e.ai.openConfigPanel(),
							children: [/* @__PURE__ */ v(f, { size: 13 }), /* @__PURE__ */ v("span", { children: "去配置基座AI" })]
						})]
					}),
					Te ? /* @__PURE__ */ v("p", {
						className: "form-error-text",
						style: { margin: 0 },
						children: Te
					}) : null,
					Ee ? /* @__PURE__ */ v("p", {
						style: {
							margin: 0,
							fontSize: 12.5,
							color: "var(--success)"
						},
						children: Ee
					}) : null,
					/* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ y("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6,
								flex: "1 1 220px"
							},
							children: [/* @__PURE__ */ v("span", {
								className: "form-label",
								style: {
									margin: 0,
									flexShrink: 0
								},
								children: "目标牌组"
							}), /* @__PURE__ */ v("input", {
								type: "text",
								className: "form-input",
								"aria-label": "Anki目标牌组名称",
								value: G,
								onChange: (e) => K(e.target.value),
								style: {
									height: 28,
									fontSize: 12,
									flex: 1,
									minWidth: 140
								}
							})]
						}), /* @__PURE__ */ y("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6,
								flexWrap: "wrap"
							},
							children: [
								/* @__PURE__ */ y("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => {
										let e = {
											id: `anki_manual_${Date.now()}`,
											front: H === "cloze" ? "在此输入包含 {{c1::关键词}} 的句子" : "在此输入问题",
											back: `第${_.currentPage}页`,
											tags: ["BatPDF"]
										};
										n.setCardsForDoc(_.fingerprint, [e, ...X]);
									},
									children: [/* @__PURE__ */ v(c, { size: 12 }), /* @__PURE__ */ v("span", { children: "手动加卡" })]
								}),
								/* @__PURE__ */ y("button", {
									type: "button",
									className: "btn-secondary-sm",
									disabled: X.length === 0,
									onClick: () => void Q("txt"),
									children: [/* @__PURE__ */ v(a, { size: 12 }), /* @__PURE__ */ v("span", { children: "导出Anki文本(.txt)" })]
								}),
								/* @__PURE__ */ y("button", {
									type: "button",
									className: "btn-secondary-sm",
									disabled: X.length === 0,
									onClick: () => void Q("csv"),
									children: [/* @__PURE__ */ v(a, { size: 12 }), /* @__PURE__ */ v("span", { children: "导出CSV" })]
								}),
								/* @__PURE__ */ y("button", {
									type: "button",
									className: "btn-primary-sm",
									disabled: X.length === 0 || Ce,
									onClick: () => void je(),
									children: [/* @__PURE__ */ v(d, { size: 12 }), /* @__PURE__ */ v("span", { children: Ce ? "推送中" : "推送到本地Anki" })]
								})
							]
						})]
					}),
					/* @__PURE__ */ v("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 8,
							maxHeight: 320,
							overflowY: "auto",
							paddingRight: 2
						},
						children: X.length === 0 ? /* @__PURE__ */ v("div", {
							style: {
								padding: 24,
								textAlign: "center",
								borderRadius: 8,
								border: "1px dashed var(--border-strong)",
								color: "var(--text-muted)",
								fontSize: 13
							},
							children: "尚无待导出卡片。选择批注或页码范围后点击生成记忆卡片，也可点击手动加卡自行编写。"
						}) : X.map((e, t) => /* @__PURE__ */ y("div", {
							style: {
								padding: 10,
								borderRadius: 7,
								border: "1px solid var(--border-subtle)",
								backgroundColor: "var(--bg-surface)",
								display: "flex",
								flexDirection: "column",
								gap: 8
							},
							children: [
								/* @__PURE__ */ y("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 6
									},
									children: [/* @__PURE__ */ y("span", {
										className: "tabular-nums",
										style: {
											fontSize: 12,
											fontWeight: 600,
											color: "var(--text-secondary)"
										},
										children: ["卡片", t + 1]
									}), /* @__PURE__ */ v("button", {
										type: "button",
										className: "icon-btn-sm",
										title: "删除此张卡片",
										onClick: () => Me(e.id),
										children: /* @__PURE__ */ v(te, { size: 12 })
									})]
								}),
								/* @__PURE__ */ y("div", {
									style: {
										display: "grid",
										gridTemplateColumns: "1fr 1fr",
										gap: 8
									},
									children: [/* @__PURE__ */ y("div", {
										className: "form-group",
										style: { margin: 0 },
										children: [/* @__PURE__ */ v("span", {
											className: "form-label",
											children: "正面 Front"
										}), /* @__PURE__ */ v("textarea", {
											className: "form-input",
											rows: 2,
											value: e.front,
											onChange: (t) => $(e.id, { front: t.target.value }),
											style: {
												fontSize: 12.5,
												lineHeight: 1.5
											}
										})]
									}), /* @__PURE__ */ y("div", {
										className: "form-group",
										style: { margin: 0 },
										children: [/* @__PURE__ */ v("span", {
											className: "form-label",
											children: "背面 Back"
										}), /* @__PURE__ */ v("textarea", {
											className: "form-input",
											rows: 2,
											value: e.back,
											onChange: (t) => $(e.id, { back: t.target.value }),
											style: {
												fontSize: 12.5,
												lineHeight: 1.5
											}
										})]
									})]
								}),
								/* @__PURE__ */ y("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ v("span", {
										style: {
											fontSize: 11.5,
											color: "var(--text-muted)",
											flexShrink: 0
										},
										children: "标签"
									}), /* @__PURE__ */ v("input", {
										type: "text",
										className: "form-input",
										"aria-label": "卡片标签",
										placeholder: "多个标签用空格或逗号隔开",
										value: e.tags.join(" "),
										onChange: (t) => $(e.id, { tags: t.target.value.split(/[,，\s]+/).map((e) => e.trim()).filter(Boolean) }),
										style: {
											height: 26,
											fontSize: 12,
											flex: 1
										}
									})]
								})
							]
						}, e.id))
					})
				]
			}) : null,
			/* @__PURE__ */ v("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end"
				},
				children: /* @__PURE__ */ v("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: p,
					children: "关闭"
				})
			})
		]
	});
}
function E({ ctx: e }) {
	let t = g((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = g((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === x;
	return /* @__PURE__ */ y("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		disabled: !t.isOpen,
		title: "追踪前向引文与关联文献，并将批注或选页转为Anki记忆卡片",
		onClick: () => e.slots.openToolModal(r ? null : x),
		children: [/* @__PURE__ */ v(n, { size: 15 }), /* @__PURE__ */ v("span", { children: "引文与Anki" })]
	});
}
var D = {
	name: b,
	inject: [
		"document",
		"slots",
		"annotations",
		"host",
		"ai"
	],
	apply(e) {
		let t = new w();
		e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.citation-anki.ribbon",
			pluginId: b,
			order: 49,
			placement: "ribbon",
			label: "引文与Anki",
			render: () => /* @__PURE__ */ v(E, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: x,
			pluginId: b,
			order: 49,
			title: "前向引文追踪与Anki制卡",
			summary: "查询后续引用本文的前向引文与高关联文献，并调用本程序基座AI将高亮批注或指定页码生成Anki记忆卡片。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ v(n, { size: 16 }),
			render: (n) => /* @__PURE__ */ v(T, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem(e, {
			id: "ext.citation-anki.menu.selection-anki",
			pluginId: b,
			group: "ai",
			order: 24,
			scopes: ["selection"],
			label: "从所选内容生成Anki卡片",
			visible: (e) => e.selectedText.trim().length > 0,
			onSelect: (n) => {
				t.patch({
					activeTab: "anki",
					customExcerpt: {
						pageNumber: n.pageNumber,
						text: n.selectedText.trim()
					}
				}), e.slots.openToolModal(x), n.clearSelection?.();
			}
		});
	}
}, O = D, k = {
	id: "ext.citation-anki",
	name: "前向引文追踪与Anki制卡",
	version: "1.0.0",
	author: "官方扩展",
	category: "updf-ai",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "自动提取论文前2页DOI与标题查询后续引用本文的前向引文与高关联文献，并调用基座AI将高亮批注或指定页码生成Anki问答卡与填空卡。",
	capabilities: [
		"自动识别DOI与标题追踪前向引文及关联文献",
		"按批注、当前页、选页或划词生成Anki问答与填空卡",
		"支持AnkiConnect一键推送与UTF8制表符或CSV导出"
	],
	inject: [
		"document",
		"slots",
		"annotations",
		"host",
		"ai"
	],
	requirements: ["需联网查询 OpenAlex / Semantic Scholar", "需要配置本程序基座AI"],
	requiredDeps: ["base-ai"],
	originNote: "该插件的学术引文关联追踪与文献制卡工作流参考开源项目 allenai/scholarphi 与 shimo4228/pdf2anki 实现。",
	originUrl: "https://github.com/allenai/scholarphi",
	source: "marketplace",
	plugin: D
};
export { k as default, k as manifest, O as plugin };
