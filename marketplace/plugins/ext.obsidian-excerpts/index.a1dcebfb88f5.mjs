// @batpdf-manifest {"id":"ext.obsidian-excerpts","name":"Obsidian回链摘录导出","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"将划词选中文本或全篇批注转换为附带batpdf页码深度回链的Obsidian笔记，提供3套模板并支持一键唤起或写入仓库。","capabilities":["划词菜单一键摘录回链并生成深度定位链接","标准精读、康奈尔与精简行内3套模板","一键复制、唤起Obsidian新建或保存至仓库目录"],"inject":["document","slots","annotations","host"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.BookCopy, n = e.Check, r = e.Copy, i = e.ExternalLink, a = e.FileCode2, o = e.FolderOpen, s = globalThis.__BATPDF_SDK__.React, c = s.useEffect, l = s.useMemo, u = s.useState, d = s.useSyncExternalStore, f = globalThis.__BATPDF_SDK__.jsxRuntime, p = f.jsx, m = f.jsxs, h = "ext.obsidian-excerpts", g = "ext.obsidian-excerpts.modal", _ = "ext.obsidian-excerpts.panel", v = "batpdf.obsidian.vaultDir.v1", y = {
	academic: "学术精读卡片",
	cornell: "康奈尔读书笔记",
	inline: "精简行内回链"
}, b = class {
	listeners = /* @__PURE__ */ new Set();
	latestClip = null;
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getClip() {
		return this.latestClip;
	}
	setClip(e) {
		this.latestClip = e;
		for (let e of this.listeners) e();
	}
};
function x(e, t, n) {
	return `batpdf://open?path=${encodeURIComponent(e || t || "document.pdf")}&page=${n}`;
}
function S() {
	let e = /* @__PURE__ */ new Date(), t = (e) => String(e).padStart(2, "0");
	return `${e.getFullYear()}-${t(e.getMonth() + 1)}-${t(e.getDate())}`;
}
function C(e) {
	return [...e].sort((e, t) => e.pageNumber === t.pageNumber ? (e.kind === "note" ? e.y : e.rects[0]?.y ?? 0) - (t.kind === "note" ? t.y : t.rects[0]?.y ?? 0) : e.pageNumber - t.pageNumber).map((e) => {
		if (e.kind === "note") return {
			pageNumber: e.pageNumber,
			text: (e.quote || e.content || "批注记录").replace(/\s+/g, " ").trim(),
			note: e.quote ? e.content.trim() : void 0,
			kindLabel: "批注"
		};
		let t = e.kind === "highlight" ? "高亮" : e.kind === "underline" ? "下划线" : "删除线";
		return {
			pageNumber: e.pageNumber,
			text: (e.text || "已标记片段").replace(/\s+/g, " ").trim(),
			kindLabel: t
		};
	});
}
function w(e) {
	let { preset: t, noteTitle: n, filePath: r, fileName: i, tags: a, includeFrontmatter: o, excerpts: s } = e, c = (e) => e.replace(/\\/g, "\\\\").replace(/"/g, "\\\""), l = c(n || i.replace(/\.pdf$/i, "") || "阅读摘录"), u = c(r || i || ""), d = a.split(/[,，\s]+/).map((e) => e.replace(/^#/, "").trim()).filter(Boolean), f = [];
	if (o && (f.push("---"), f.push(`title: "${l}"`), f.push(`source: "${u}"`), f.push(`exported: "${S()}"`), d.length > 0 && f.push(`tags: [${d.join(", ")}]`), f.push("---", "")), f.push(`# ${n || i.replace(/\.pdf$/i, "") || "阅读摘录"}`, ""), s.length === 0) return f.push("当前暂无可选摘录片段，请在文档中划词点击摘录回链或添加高亮批注。", ""), f.join("\n").trim() + "\n";
	if (t === "academic") for (let e of s) {
		let t = x(r, i, e.pageNumber);
		f.push(`> [!quote] 第${e.pageNumber}页摘录`), f.push(`> ${e.text}`), f.push(`> [跳转至原页第${e.pageNumber}页](${t})`), e.note && (f.push(""), f.push("> [!note] 批注思考"), f.push(`> ${e.note}`)), f.push("");
	}
	else if (t === "cornell") {
		f.push("## 核心线索", ""), s.forEach((e, t) => {
			let n = x(r, i, e.pageNumber), a = e.note || e.text.slice(0, 42) + (e.text.length > 42 ? "..." : "");
			f.push(`${t + 1}. ${a}（[第${e.pageNumber}页](${n})）`);
		}), f.push("", "## 原文摘录与回链", "");
		for (let e of s) {
			let t = x(r, i, e.pageNumber);
			f.push(`> [!quote] 第${e.pageNumber}页摘录`), f.push(`> ${e.text}`), f.push(`> [定位PDF第${e.pageNumber}页](${t})`), e.note && f.push(`> 批注 ${e.note}`), f.push("");
		}
		f.push("## 总结归纳", "", "- 在此处补充本篇阅读的核心结论", "");
	} else {
		for (let e of s) {
			let t = x(r, i, e.pageNumber);
			f.push(`- [${e.kindLabel}] ${e.text}（[第${e.pageNumber}页](${t})）`), e.note && f.push(`  - 批注 ${e.note}`);
		}
		f.push("");
	}
	return f.join("\n").trim() + "\n";
}
function T({ ctx: e, clipBus: t, compact: a = !1, onClose: s }) {
	let f = d((t) => e.document.subscribe(t), () => e.document.getSnapshot()), h = d((t) => e.annotations.subscribe(t), () => e.annotations.getAll()), g = d((e) => t.subscribe(e), () => t.getClip()), [_, b] = u("academic"), [x, S] = u(g ? "clip" : "all"), [T, E] = u(""), [D, O] = u("pdf-reading, literature"), [k, A] = u(!0), [j, M] = u(() => e.host.readStorage(v) || ""), [N, P] = u(!1), [F, I] = u("");
	c(() => {
		E(f.fileName ? f.fileName.replace(/\.pdf$/i, "") : "阅读摘录");
	}, [f.fingerprint, f.fileName]), c(() => {
		g && S("clip");
	}, [g]);
	let L = l(() => x === "clip" && g ? [g] : C(h), [
		x,
		g,
		h
	]), R = l(() => w({
		preset: _,
		noteTitle: T,
		filePath: f.filePath,
		fileName: f.fileName,
		tags: D,
		includeFrontmatter: k,
		excerpts: L
	}), [
		_,
		T,
		f.filePath,
		f.fileName,
		D,
		k,
		L
	]), z = async () => {
		try {
			await navigator.clipboard.writeText(R), P(!0), I("Obsidian回链摘录已复制到剪贴板"), window.setTimeout(() => P(!1), 1600);
		} catch {
			I("剪贴板写入受限，请直接手动选中复制");
		}
	}, B = async () => {
		let t = (T || "阅读摘录").trim(), n = `obsidian://new?name=${encodeURIComponent(t)}&content=${encodeURIComponent(R)}`;
		if (n.length > 16e3) {
			I("当前摘录较长，建议直接点击保存到仓库导出完整Markdown文件");
			return;
		}
		let r = await e.host.openExternalUrl(n);
		I(r ? "已唤起Obsidian新建笔记" : "未检测到Obsidian协议响应，请使用导出文件保存");
	}, V = async () => {
		let t = `${(T || f.fileName.replace(/\.pdf$/i, "") || "excerpt").replace(/[\\/:*?"<>|]/g, "_").trim()}.md`, n = e.host, r = n.exportToObsidianVault?.bind(e.host) ?? n.bridge?.exportToObsidianVault?.bind(n.bridge) ?? (typeof window < "u" ? window.batpdfHost?.exportToObsidianVault : void 0);
		if (typeof r == "function") try {
			let n = await r({
				defaultFileName: t,
				markdown: R,
				vaultDir: j.trim() || null
			});
			if (n?.ok) {
				n.vaultDir && (M(n.vaultDir), e.host.writeStorage(v, n.vaultDir)), I(n.path ? `已导出至 ${n.path}` : `已导出 ${t}`);
				return;
			}
			if (n?.error) {
				I(n.error);
				return;
			}
		} catch (e) {
			I(e instanceof Error ? e.message : "写入Obsidian仓库失败");
			return;
		}
		let i = new TextEncoder().encode(R);
		await e.host.saveBinaryFile(t, i, [{
			name: "Markdown",
			extensions: ["md"]
		}]) && I(`已导出 ${t}`);
	};
	return /* @__PURE__ */ m("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: a ? 10 : 14
		},
		children: [
			/* @__PURE__ */ p("div", {
				style: {
					display: "flex",
					gap: 6,
					flexWrap: "wrap"
				},
				children: [
					"academic",
					"cornell",
					"inline"
				].map((e) => /* @__PURE__ */ p("button", {
					type: "button",
					className: _ === e ? "btn-primary-sm" : "btn-secondary-sm",
					onClick: () => b(e),
					children: y[e]
				}, e))
			}),
			/* @__PURE__ */ m("div", {
				className: "segmented-toggle",
				role: "group",
				"aria-label": "摘录导出范围",
				children: [/* @__PURE__ */ m("button", {
					type: "button",
					className: `segmented-btn${x === "all" ? " is-active" : ""}`,
					onClick: () => S("all"),
					children: [
						"全部高亮批注（共",
						h.length,
						"条）"
					]
				}), /* @__PURE__ */ p("button", {
					type: "button",
					className: `segmented-btn${x === "clip" ? " is-active" : ""}`,
					disabled: !g,
					onClick: () => S("clip"),
					children: "当前划词摘录"
				})]
			}),
			/* @__PURE__ */ m("div", {
				style: {
					display: "grid",
					gridTemplateColumns: a ? "1fr" : "repeat(2, minmax(0, 1fr))",
					gap: 8
				},
				children: [/* @__PURE__ */ m("label", {
					className: "form-group",
					children: [/* @__PURE__ */ p("span", {
						className: "form-label",
						children: "笔记标题"
					}), /* @__PURE__ */ p("input", {
						type: "text",
						className: "form-input",
						value: T,
						onChange: (e) => E(e.target.value)
					})]
				}), /* @__PURE__ */ m("label", {
					className: "form-group",
					children: [/* @__PURE__ */ p("span", {
						className: "form-label",
						children: "笔记标签"
					}), /* @__PURE__ */ p("input", {
						type: "text",
						className: "form-input",
						placeholder: "pdf-reading, literature",
						value: D,
						onChange: (e) => O(e.target.value)
					})]
				})]
			}),
			/* @__PURE__ */ m("label", {
				className: "tool-checkbox-row",
				style: {
					display: "flex",
					alignItems: "center",
					gap: 6,
					fontSize: 12.5
				},
				children: [/* @__PURE__ */ p("input", {
					type: "checkbox",
					checked: k,
					onChange: (e) => A(e.target.checked)
				}), /* @__PURE__ */ p("span", { children: "包含YAML属性头与batpdf深度回链" })]
			}),
			/* @__PURE__ */ m("div", {
				className: "form-group",
				children: [/* @__PURE__ */ p("span", {
					className: "form-label",
					children: "Obsidian Markdown预览"
				}), /* @__PURE__ */ p("textarea", {
					readOnly: !0,
					className: "form-input",
					rows: a ? 6 : 8,
					style: {
						fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
						fontSize: 12,
						lineHeight: 1.5
					},
					value: R
				})]
			}),
			F ? /* @__PURE__ */ p("p", {
				style: {
					margin: 0,
					fontSize: 12.5,
					color: "var(--text-secondary)"
				},
				children: F
			}) : null,
			/* @__PURE__ */ m("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [
					s ? /* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: s,
						children: "关闭"
					}) : null,
					/* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void B(),
						children: [/* @__PURE__ */ p(i, { size: 13 }), /* @__PURE__ */ p("span", { children: "在Obsidian新建" })]
					}),
					/* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void V(),
						children: [/* @__PURE__ */ p(o, { size: 13 }), /* @__PURE__ */ p("span", { children: "保存到仓库" })]
					}),
					/* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-primary-sm",
						onClick: () => void z(),
						children: [p(N ? n : r, { size: 13 }), /* @__PURE__ */ p("span", { children: N ? "已复制" : "复制Markdown" })]
					})
				]
			})
		]
	});
}
function E({ ctx: e, clipBus: n, selection: r, clearSelection: i }) {
	return /* @__PURE__ */ m("button", {
		type: "button",
		className: "selection-text-btn",
		title: "生成带batpdf页码回链的Obsidian摘录卡片并复制",
		onMouseDown: (e) => e.preventDefault(),
		onClick: () => {
			let t = e.document.getSnapshot(), a = {
				pageNumber: r.pageNumber,
				text: r.text.replace(/\s+/g, " ").trim(),
				kindLabel: "划词摘录"
			};
			n.setClip(a);
			let o = w({
				preset: "academic",
				noteTitle: t.fileName.replace(/\.pdf$/i, "") || "阅读摘录",
				filePath: t.filePath,
				fileName: t.fileName,
				tags: "pdf-reading",
				includeFrontmatter: !1,
				excerpts: [a]
			});
			navigator.clipboard?.writeText(o).catch(() => {}), e.slots.setActiveSidebarPanel(_), i();
		},
		children: [/* @__PURE__ */ p(t, { size: 14 }), /* @__PURE__ */ p("span", { children: "摘录回链" })]
	});
}
function D({ ctx: e }) {
	let t = d((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = d((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = t === g || t === `${h}:${g}`;
	return /* @__PURE__ */ m("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		disabled: !n.isOpen,
		title: "导出带batpdf回链的Obsidian阅读摘录",
		onClick: () => e.slots.openToolModal(r ? null : g),
		children: [/* @__PURE__ */ p(a, { size: 15 }), /* @__PURE__ */ p("span", { children: "Obsidian摘录" })]
	});
}
var O = {
	name: h,
	inject: [
		"document",
		"slots",
		"annotations",
		"host"
	],
	apply(e) {
		let t = new b();
		e.effect(() => () => {
			t.setClip(null);
		}), e.slots.registerSidebarPanel(e, {
			id: _,
			pluginId: h,
			order: 47,
			title: "Obsidian摘录",
			icon: /* @__PURE__ */ p(a, { size: 15 }),
			render: () => /* @__PURE__ */ p(T, {
				ctx: e,
				clipBus: t,
				compact: !0
			})
		}), e.slots.registerSelectionAction(e, {
			id: "ext.obsidian-excerpts.selection",
			pluginId: h,
			order: 25,
			render: (n, r) => /* @__PURE__ */ p(E, {
				ctx: e,
				clipBus: t,
				selection: n,
				clearSelection: r
			})
		}), e.slots.registerToolModal(e, {
			id: g,
			pluginId: h,
			order: 47,
			title: "Obsidian回链摘录导出",
			summary: "将选中文本或全篇高亮批注格式化为带batpdf页码深度回链的Obsidian笔记，支持3种模板与一键导入仓库。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ p(a, { size: 16 }),
			render: (n) => /* @__PURE__ */ p(T, {
				ctx: e,
				clipBus: t,
				onClose: n
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.obsidian-excerpts.btn",
			pluginId: h,
			order: 47,
			placement: "ribbon",
			label: "Obsidian摘录",
			render: () => /* @__PURE__ */ p(D, { ctx: e })
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.obsidian-excerpts.menu.clip",
			pluginId: h,
			group: "plugin",
			order: 30,
			scopes: ["selection"],
			label: "复制Obsidian回链摘录",
			visible: (e) => e.selectedText.trim().length > 0,
			onSelect: (n) => {
				let r = e.document.getSnapshot(), i = {
					pageNumber: n.pageNumber,
					text: n.selectedText.replace(/\s+/g, " ").trim(),
					kindLabel: "划词摘录"
				};
				t.setClip(i);
				let a = w({
					preset: "academic",
					noteTitle: r.fileName.replace(/\.pdf$/i, "") || "阅读摘录",
					filePath: r.filePath,
					fileName: r.fileName,
					tags: "pdf-reading",
					includeFrontmatter: !1,
					excerpts: [i]
				});
				navigator.clipboard?.writeText(a).catch(() => {}), e.slots.setActiveSidebarPanel(_), n.clearSelection?.();
			}
		});
	}
}, k = O, A = {
	id: "ext.obsidian-excerpts",
	name: "Obsidian回链摘录导出",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "将划词选中文本或全篇批注转换为附带batpdf页码深度回链的Obsidian笔记，提供3套模板并支持一键唤起或写入仓库。",
	capabilities: [
		"划词菜单一键摘录回链并生成深度定位链接",
		"标准精读、康奈尔与精简行内3套模板",
		"一键复制、唤起Obsidian新建或保存至仓库目录"
	],
	inject: [
		"document",
		"slots",
		"annotations",
		"host"
	],
	source: "marketplace",
	plugin: O
};
export { A as default, A as manifest, k as plugin };
