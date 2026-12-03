// @batpdf-manifest {"id":"ext.zotero-sync","name":"Zotero 7文献与批注联动","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"连接Zotero 7本地端口自动匹配当前PDF文献题录、标签与笔记，支持双向读写标准PDF批注并导出Markdown读书笔记。","capabilities":["自动识别DOI与标题匹配Zotero 7条目","展示作者刊物标签分类与父条目笔记","双向读写标准PDF注释层并导出读书笔记"],"inject":["document","slots","annotations","host"],"requirements":["需本机运行 Zotero 7"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.AlertCircle, n = e.Check, r = e.Copy, i = e.Download, a = e.FileText, o = e.Library, s = e.RefreshCw, c = e.Search, l = e.Upload, u = globalThis.__BATPDF_SDK__.React, d = u.useEffect, f = u.useMemo, p = u.useState, m = u.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.jsx, _ = h.jsxs, v = "ext.zotero-sync", y = "ext.zotero-sync.modal", b = "ext.zotero-sync.panel";
function x(e) {
	let t = e.host;
	if (typeof t.zoteroRequest == "function") return t.zoteroRequest.bind(e.host);
	if (typeof t.bridge?.zoteroRequest == "function") return t.bridge.zoteroRequest.bind(t.bridge);
	if (typeof window < "u") {
		let e = window.batpdfHost;
		if (typeof e?.zoteroRequest == "function") return e.zoteroRequest.bind(e);
	}
}
function S(e) {
	return e.replace(/<\/(p|div|li|h[1-6]|br)\s*>/gi, "\n").replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/\n{3,}/g, "\n\n").trim();
}
function C(e) {
	if (!e) return "";
	let t = e.match(/Citation\s*Key\s*:\s*([^\r\n]+)/i);
	return t ? t[1].trim() : "";
}
function w(e) {
	return e.name && e.name.trim() ? e.name.trim() : [e.firstName?.trim(), e.lastName?.trim()].filter(Boolean).join(" ");
}
function T(e) {
	let t = e.data ?? e, n = String(e.key || t.key || "").trim();
	if (!n) return null;
	let r = String(t.itemType || "document");
	if (r === "attachment" || r === "note" || r === "annotation") return null;
	let i = Array.isArray(t.creators) ? t.creators.map(w).filter(Boolean) : [], a = String(t.date || "").trim(), o = a.match(/(19|20)\d{2}/), s = o ? o[0] : a, c = String(t.publicationTitle || t.bookTitle || t.proceedingsTitle || t.publisher || "").trim(), l = String(t.citationKey || "").trim() || C(t.extra), u = Array.isArray(t.tags) ? t.tags.map((e) => String(e.tag || "").trim()).filter(Boolean) : [], d = Array.isArray(t.collections) ? t.collections.map((e) => String(e || "").trim()).filter(Boolean) : [];
	return {
		key: n,
		itemType: r,
		title: String(t.title || "未命名文献").trim(),
		creators: i,
		publication: c,
		year: s,
		doi: String(t.DOI || "").trim(),
		citationKey: l,
		tags: u,
		collectionKeys: d
	};
}
function E(e) {
	return e.replace(/\.pdf$/i, "").replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}
function D(e, t, n, r, i) {
	let a = [`# ${e?.title || E(i) || "未命名文献"}`, ""];
	e && (e.creators.length > 0 && a.push(`- 作者 ${e.creators.join("、")}`), e.publication && a.push(`- 刊物 ${e.publication}`), e.year && a.push(`- 年份 ${e.year}`), e.doi && a.push(`- DOI ${e.doi}`), e.citationKey && a.push(`- 引用标识 ${e.citationKey}`), t.length > 0 && a.push(`- 分类合集 ${t.join("、")}`), e.tags.length > 0 && a.push(`- 标签 ${e.tags.map((e) => `#${e}`).join(" ")}`), a.push("")), n.length > 0 && (a.push("## Zotero条目笔记", ""), n.forEach((e, t) => {
		a.push(`### 笔记${t + 1}`, "", e, "");
	}));
	let o = [...r].sort((e, t) => e.pageNumber === t.pageNumber ? (e.kind === "note" ? e.y : e.rects[0]?.y ?? 0) - (t.kind === "note" ? t.y : t.rects[0]?.y ?? 0) : e.pageNumber - t.pageNumber);
	if (o.length > 0) {
		a.push("## BatPDF批注与摘录", "");
		for (let e of o) e.kind === "note" ? (a.push(`- 第${e.pageNumber}页批注 ${e.content || "空白批注"}`), e.quote && a.push(`  > ${e.quote.replace(/\s+/g, " ").trim()}`)) : a.push(`- 第${e.pageNumber}页${e.kind === "highlight" ? "高亮" : e.kind === "underline" ? "下划线" : "删除线"} ${e.text.replace(/\s+/g, " ").trim()}`);
		a.push("");
	}
	return a.join("\n").trim() + "\n";
}
function O({ ctx: e, compact: o = !1, onClose: u }) {
	let h = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), v = m((t) => e.annotations.subscribe(t), () => e.annotations.getAll()), [y, b] = p("checking"), [C, w] = p(""), [O, k] = p(!1), [A, j] = p(!1), [M, N] = p([]), [P, F] = p(""), [I, L] = p([]), [R, z] = p({}), [B, V] = p(""), [H, U] = p(!1), W = f(() => M.find((e) => e.key === P) ?? M[0] ?? null, [M, P]), G = async (e) => {
		try {
			let t = await e({
				endpoint: "/api/users/0/collections?limit=200",
				method: "GET"
			});
			if (!t.ok || !Array.isArray(t.data)) return;
			let n = {};
			for (let e of t.data) {
				let t = e.key || e.data?.key, r = e.data?.name;
				t && r && (n[t] = r);
			}
			z(n);
		} catch {}
	}, K = async (t) => {
		let n = x(e);
		if (!n || !t) L([]);
		else try {
			let e = await n({
				endpoint: `/api/users/0/items/${encodeURIComponent(t)}/children`,
				method: "GET"
			});
			if (!e.ok || !Array.isArray(e.data)) {
				L([]);
				return;
			}
			let r = e.data.filter((e) => e.data?.itemType === "note" && typeof e.data.note == "string").map((e) => S(e.data?.note || "")).filter(Boolean);
			L(r);
		} catch {
			L([]);
		}
	}, q = async (t) => {
		let n = x(e);
		if (!n) b("offline"), V("当前环境未连接桌面本地通信桥接");
		else {
			k(!0), V("");
			try {
				let e = t.trim(), r = await n({
					endpoint: e ? `/api/users/0/items?q=${encodeURIComponent(e)}&limit=10` : "/api/users/0/items?limit=10",
					method: "GET"
				});
				if (!r.ok) {
					b("offline"), N([]);
					return;
				}
				b("connected"), G(n);
				let i = (Array.isArray(r.data) ? r.data : []).map(T).filter((e) => !!e);
				N(i), i.length > 0 ? (F(i[0].key), K(i[0].key)) : (F(""), L([]), V(e ? "未在Zotero 7文献库检索到匹配条目，可尝试简化关键词" : "文献库暂无可用条目"));
			} catch {
				b("offline"), N([]);
			} finally {
				k(!1);
			}
		}
	}, J = async () => {
		if (!x(e)) {
			b("offline");
			return;
		}
		b("checking");
		let t = E(h.fileName);
		if (h.isOpen) try {
			let n = e.document.getPdfProxy(), r = (n ? await n.getMetadata().catch(() => null) : null)?.info ?? {}, i = `${await e.document.extractPageText(1).catch(() => "")}\n${h.pageCount > 1 ? await e.document.extractPageText(2).catch(() => "") : ""}`.match(/\b10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+\b/);
			i ? t = i[0].replace(/[.,;)\]]+$/, "") : typeof r.Title == "string" && r.Title.trim().length > 4 && (t = r.Title.trim());
		} catch {}
		w(t), await q(t);
	};
	d(() => {
		J();
	}, [h.fingerprint]);
	let Y = (e) => {
		F(e), K(e);
	}, X = async () => {
		if (!h.isOpen) {
			V("请先打开一篇PDF文档后再写入标准批注");
			return;
		}
		if (v.length === 0) {
			V("当前文档暂无可写入的高亮或批注记录");
			return;
		}
		let t = e.document, n = t.acquireHandle?.(), r = e.document.getRawBytes();
		if (r) {
			j(!0), V("");
			try {
				let i = await e.host.runPythonPdfTool({
					action: "write-pdf-annots",
					inputBytes: r,
					options: {
						annotations: v,
						replaceManaged: !0
					}
				});
				if (!i.ok || !i.outputBytes) {
					V(i.error || "写入标准PDF批注失败");
					return;
				}
				t.commitToHandle && n ? await t.commitToHandle(n, i.outputBytes, h.fileName, {
					label: "写入标准PDF批注",
					markDirty: !0
				}) : await e.document.replaceDocumentBytes(i.outputBytes);
				let a = i.data ?? {};
				V(`已将${typeof a.writtenCount == "number" ? a.writtenCount : v.length}条批注写入标准PDF注释层，保存后Zotero 7与标准PDF阅读器可直接读取`);
			} catch (e) {
				V(e instanceof Error ? e.message : "写入标准PDF批注失败");
			} finally {
				j(!1);
			}
		}
	}, Z = async () => {
		if (!h.isOpen) {
			V("请先打开一篇PDF文档后再读取外部批注");
			return;
		}
		let t = e.document.getRawBytes();
		if (t) {
			j(!0), V("");
			try {
				let n = await e.host.runPythonPdfTool({
					action: "read-pdf-annots",
					inputBytes: t
				});
				if (!n.ok) {
					V(n.error || "读取外部PDF批注失败");
					return;
				}
				let r = n.data, i = Array.isArray(r) ? r : Array.isArray(r?.annotations) ? r.annotations : [];
				if (i.length === 0) {
					V("当前PDF注释层中未发现可导入的标准高亮或便笺批注");
					return;
				}
				let a = e.annotations.getAll(), o = new Set(a.map((e) => e.kind === "note" ? `note|${e.pageNumber}|${e.content}|${e.x.toFixed(2)}|${e.y.toFixed(2)}` : `${e.kind}|${e.pageNumber}|${e.text.trim()}`)), s = new Set(a.map((e) => e.id)), c = 0;
				for (let t of i) if (!(t.id && s.has(t.id))) {
					if (t.kind === "note") {
						let n = `note|${t.pageNumber}|${t.content}|${t.x.toFixed(2)}|${t.y.toFixed(2)}`;
						if (o.has(n)) continue;
						e.annotations.addNote({
							pageNumber: t.pageNumber,
							x: t.x,
							y: t.y,
							content: t.content,
							quote: t.quote,
							rects: t.rects
						}), o.add(n), c++;
					} else if (t.kind === "highlight" || t.kind === "underline" || t.kind === "strikethrough") {
						let n = `${t.kind}|${t.pageNumber}|${(t.text || "").trim()}`;
						if (o.has(n)) continue;
						e.annotations.addTextMarkup({
							kind: t.kind,
							pageNumber: t.pageNumber,
							rects: t.rects,
							color: t.color || "amber",
							text: t.text || "外部导入批注"
						}), o.add(n), c++;
					}
				}
				V(c > 0 ? `已从PDF标准注释层导入${c}条外部批注` : "文件内全部标准批注均已同步到当前视图");
			} catch (e) {
				V(e instanceof Error ? e.message : "读取外部PDF批注失败");
			} finally {
				j(!1);
			}
		}
	}, Q = f(() => W ? W.collectionKeys.map((e) => R[e] || e) : [], [W, R]), $ = f(() => D(W, Q, I, v, h.fileName), [
		W,
		Q,
		I,
		v,
		h.fileName
	]), ee = async () => {
		try {
			await navigator.clipboard.writeText($), U(!0), V("Zotero读书笔记Markdown已复制到剪贴板"), window.setTimeout(() => U(!1), 1600);
		} catch {
			V("剪贴板写入受限，请手动复制或导出文件");
		}
	}, te = async () => {
		let t = (W?.citationKey || E(h.fileName) || "zotero-notes").replace(/[^\w\u4e00-\u9fa5.-]+/g, "_"), n = new TextEncoder().encode($);
		await e.host.saveBinaryFile(`${t}_zotero.md`, n, [{
			name: "Markdown",
			extensions: ["md"]
		}]) && V(`已导出 ${t}_zotero.md`);
	};
	return /* @__PURE__ */ _("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: o ? 10 : 14
		},
		children: [
			/* @__PURE__ */ _("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 8,
					padding: "8px 10px",
					borderRadius: 8,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--bg-chrome)"
				},
				children: [/* @__PURE__ */ _("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						minWidth: 0
					},
					children: [/* @__PURE__ */ g("span", { style: {
						width: 8,
						height: 8,
						borderRadius: 999,
						flexShrink: 0,
						backgroundColor: y === "connected" ? "var(--success)" : y === "checking" ? "#f59e0b" : "var(--danger)"
					} }), /* @__PURE__ */ g("span", {
						style: {
							fontSize: 12.5,
							fontWeight: 500,
							color: "var(--text-primary)"
						},
						children: y === "connected" ? "已连接Zotero 7本地服务" : y === "checking" ? "正在检测Zotero 7本地服务" : "未检测到Zotero 7本地服务"
					})]
				}), /* @__PURE__ */ _("button", {
					type: "button",
					className: "btn-secondary-sm",
					disabled: O,
					onClick: () => void J(),
					children: [/* @__PURE__ */ g(s, { size: 13 }), /* @__PURE__ */ g("span", { children: "重新检测" })]
				})]
			}),
			y === "offline" ? /* @__PURE__ */ _("div", {
				style: {
					display: "flex",
					alignItems: "flex-start",
					gap: 8,
					padding: "10px 12px",
					borderRadius: 8,
					border: "1px solid var(--border-subtle)",
					backgroundColor: "var(--accent-tint)",
					fontSize: 12.5,
					lineHeight: 1.55,
					color: "var(--text-secondary)"
				},
				children: [/* @__PURE__ */ g(t, {
					size: 15,
					style: {
						flexShrink: 0,
						marginTop: 2,
						color: "var(--accent)"
					}
				}), /* @__PURE__ */ g("div", { children: "请在Zotero设置高级选项中开启允许其他应用通过本地端口通信，开启后点击右上角重新检测。" })]
			}) : null,
			/* @__PURE__ */ _("div", {
				style: {
					display: "flex",
					gap: 6
				},
				children: [/* @__PURE__ */ g("input", {
					type: "text",
					className: "form-input",
					style: { flex: 1 },
					placeholder: "输入DOI、文献标题或作者检索Zotero 7条目",
					value: C,
					onChange: (e) => w(e.target.value),
					onKeyDown: (e) => {
						e.key === "Enter" && q(C);
					}
				}), /* @__PURE__ */ _("button", {
					type: "button",
					className: "btn-primary-sm",
					disabled: O,
					onClick: () => void q(C),
					children: [/* @__PURE__ */ g(c, { size: 13 }), /* @__PURE__ */ g("span", { children: O ? "检索中" : "检索" })]
				})]
			}),
			M.length > 1 ? /* @__PURE__ */ _("label", {
				className: "form-group",
				children: [/* @__PURE__ */ _("span", {
					className: "form-label",
					children: [
						"匹配候选条目（共",
						M.length,
						"条）"
					]
				}), /* @__PURE__ */ g("select", {
					className: "form-input",
					value: W?.key || "",
					onChange: (e) => Y(e.target.value),
					children: M.map((e) => /* @__PURE__ */ _("option", {
						value: e.key,
						children: [e.year ? `[${e.year}] ` : "", e.title]
					}, e.key))
				})]
			}) : null,
			W ? /* @__PURE__ */ _("div", {
				style: {
					border: "1px solid var(--border-subtle)",
					borderRadius: 8,
					padding: 12,
					backgroundColor: "var(--bg-surface)",
					display: "flex",
					flexDirection: "column",
					gap: 6
				},
				children: [
					/* @__PURE__ */ g("div", {
						style: {
							fontSize: 13.5,
							fontWeight: 600,
							color: "var(--text-primary)",
							lineHeight: 1.45
						},
						children: W.title
					}),
					W.creators.length > 0 ? /* @__PURE__ */ _("div", {
						style: {
							fontSize: 12,
							color: "var(--text-secondary)"
						},
						children: ["作者 ", W.creators.join("、")]
					}) : null,
					/* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 10,
							fontSize: 12,
							color: "var(--text-muted)"
						},
						children: [
							W.publication ? /* @__PURE__ */ _("span", { children: ["刊物 ", W.publication] }) : null,
							W.year ? /* @__PURE__ */ _("span", { children: ["年份 ", W.year] }) : null,
							W.citationKey ? /* @__PURE__ */ _("span", { children: ["引用标识 ", W.citationKey] }) : null
						]
					}),
					Q.length > 0 ? /* @__PURE__ */ _("div", {
						style: {
							fontSize: 12,
							color: "var(--text-secondary)"
						},
						children: ["所属分类 ", Q.join("、")]
					}) : null,
					W.tags.length > 0 ? /* @__PURE__ */ g("div", {
						style: {
							display: "flex",
							flexWrap: "wrap",
							gap: 4,
							marginTop: 2
						},
						children: W.tags.map((e) => /* @__PURE__ */ _("span", {
							style: {
								fontSize: 11.5,
								padding: "2px 7px",
								borderRadius: 999,
								border: "1px solid var(--border-subtle)",
								backgroundColor: "var(--bg-chrome)",
								color: "var(--text-secondary)"
							},
							children: ["#", e]
						}, e))
					}) : null,
					I.length > 0 ? /* @__PURE__ */ _("div", {
						style: {
							marginTop: 6,
							paddingTop: 6,
							borderTop: "1px solid var(--border-subtle)",
							display: "flex",
							flexDirection: "column",
							gap: 4
						},
						children: [/* @__PURE__ */ _("span", {
							style: {
								fontSize: 12,
								fontWeight: 500,
								color: "var(--text-primary)"
							},
							children: [
								"Zotero父条目笔记（共",
								I.length,
								"条）"
							]
						}), I.slice(0, o ? 2 : 5).map((e, t) => /* @__PURE__ */ g("div", {
							style: {
								fontSize: 12,
								color: "var(--text-secondary)",
								backgroundColor: "var(--bg-chrome)",
								borderRadius: 6,
								padding: "6px 8px",
								whiteSpace: "pre-wrap",
								maxHeight: 110,
								overflowY: "auto"
							},
							children: e
						}, t))]
					}) : null
				]
			}) : null,
			/* @__PURE__ */ _("div", {
				style: {
					display: "grid",
					gridTemplateColumns: o ? "1fr" : "repeat(2, minmax(0, 1fr))",
					gap: 8
				},
				children: [/* @__PURE__ */ _("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: !h.isOpen || A,
					onClick: () => void X(),
					children: [/* @__PURE__ */ g(l, { size: 14 }), /* @__PURE__ */ g("span", { children: "写入标准PDF批注" })]
				}), /* @__PURE__ */ _("button", {
					type: "button",
					className: "hub-btn",
					disabled: !h.isOpen || A,
					onClick: () => void Z(),
					children: [/* @__PURE__ */ g(i, { size: 14 }), /* @__PURE__ */ g("span", { children: "读取外部PDF批注" })]
				})]
			}),
			/* @__PURE__ */ _("div", {
				className: "form-group",
				children: [/* @__PURE__ */ g("span", {
					className: "form-label",
					children: "结构化Zotero读书笔记预览"
				}), /* @__PURE__ */ g("textarea", {
					readOnly: !0,
					className: "form-input",
					rows: o ? 5 : 7,
					style: {
						fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
						fontSize: 12,
						lineHeight: 1.5
					},
					value: $
				})]
			}),
			B ? /* @__PURE__ */ g("p", {
				style: {
					margin: 0,
					fontSize: 12.5,
					color: "var(--text-secondary)"
				},
				children: B
			}) : null,
			/* @__PURE__ */ _("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [
					u ? /* @__PURE__ */ g("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: u,
						children: "关闭"
					}) : null,
					/* @__PURE__ */ _("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void te(),
						children: [/* @__PURE__ */ g(a, { size: 13 }), /* @__PURE__ */ g("span", { children: "导出笔记文件" })]
					}),
					/* @__PURE__ */ _("button", {
						type: "button",
						className: "btn-primary-sm",
						onClick: () => void ee(),
						children: [g(H ? n : r, { size: 13 }), /* @__PURE__ */ g("span", { children: H ? "已复制" : "复制读书笔记" })]
					})
				]
			})
		]
	});
}
function k({ ctx: e }) {
	let t = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = t === y || t === `${v}:${y}`;
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		title: "连接Zotero 7本地文献库并双向同步标准PDF批注",
		onClick: () => e.slots.openToolModal(n ? null : y),
		children: [/* @__PURE__ */ g(o, { size: 15 }), /* @__PURE__ */ g("span", { children: "Zotero 7" })]
	});
}
var A = {
	name: v,
	inject: [
		"document",
		"slots",
		"annotations",
		"host"
	],
	apply(e) {
		e.slots.registerSidebarPanel(e, {
			id: b,
			pluginId: v,
			order: 49,
			title: "Zotero 7",
			icon: /* @__PURE__ */ g(o, { size: 15 }),
			render: () => /* @__PURE__ */ g(O, {
				ctx: e,
				compact: !0
			})
		}), e.slots.registerToolModal(e, {
			id: y,
			pluginId: v,
			order: 49,
			title: "Zotero 7文献与批注联动",
			summary: "通过Zotero 7本地接口匹配当前PDF题录与笔记，双向读写标准PDF注释层并导出Markdown读书笔记。",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ g(o, { size: 16 }),
			render: (t) => /* @__PURE__ */ g(O, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.zotero-sync.btn",
			pluginId: v,
			order: 49,
			placement: "ribbon",
			label: "Zotero 7",
			render: () => /* @__PURE__ */ g(k, { ctx: e })
		});
	}
}, j = A, M = {
	id: "ext.zotero-sync",
	name: "Zotero 7文献与批注联动",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "连接Zotero 7本地端口自动匹配当前PDF文献题录、标签与笔记，支持双向读写标准PDF批注并导出Markdown读书笔记。",
	capabilities: [
		"自动识别DOI与标题匹配Zotero 7条目",
		"展示作者刊物标签分类与父条目笔记",
		"双向读写标准PDF注释层并导出读书笔记"
	],
	inject: [
		"document",
		"slots",
		"annotations",
		"host"
	],
	requirements: ["需本机运行 Zotero 7"],
	source: "marketplace",
	plugin: A
};
export { M as default, M as manifest, j as plugin };
