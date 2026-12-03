// @batpdf-manifest {"id":"ext.pdf-renamer","name":"文献自动重命名","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"自动识别论文前两页DOI与arXiv编号并查询Crossref题录，按作者年份标题规则重命名单篇或整批PDF。","capabilities":["自动提取DOI与arXiv在线校验题录","当前打开文献原地磁盘重命名","批量解析多篇PDF内容统一命名"],"inject":["document","slots","host","ai"],"requirements":["需联网查询 Crossref / arXiv"],"originNote":"该插件的工作流与题录命名规范参考开源项目 MicheleCotrufo/pdf-renamer 改编实现。","originUrl":"https://github.com/MicheleCotrufo/pdf-renamer"}
// \0rolldown/runtime.js
var e = Object.defineProperty, t = (e, t, n) => () => {
	if (n) throw n[0];
	try {
		return e && (t = e(e = 0)), t;
	} catch (e) {
		throw n = [e], e;
	}
}, n = (t, n) => {
	let r = Object.setPrototypeOf({}, null);
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n & 1 || e(r, Symbol.toStringTag, { value: "Module" }), n & 2 ? r : Object.preventExtensions(r);
}, r = globalThis.__BATPDF_SDK__.lucideReact, i = r.FileEdit, a = r.FolderOpen, o = r.RefreshCw, s = r.Sparkles, c = globalThis.__BATPDF_SDK__.pdfjsLib, l = c.GlobalWorkerOptions, u = c.getDocument, d = globalThis.__BATPDF_SDK__.React, f = d.useEffect, p = d.useState, m = d.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.jsx, _ = h.jsxs, v = /* @__PURE__ */ n({ default: () => y }), y, b = t((() => {
	y = globalThis.__BATPDF_SDK__?.pdfWorkerUrl || "./pdf.worker.min.mjs";
})), x = "ext.pdf-renamer.modal";
async function S() {
	typeof window > "u" || l.workerSrc || (l.workerSrc = (await Promise.resolve().then(() => (b(), v))).default);
}
async function C(e, t = 2) {
	await S();
	let n = typeof window < "u" ? window.location.href : "", r = (e) => n ? new URL(e, n).href : void 0, i = u({
		data: e.slice(),
		cMapUrl: r("./pdfjs/cmaps/"),
		cMapPacked: !0,
		standardFontDataUrl: r("./pdfjs/standard_fonts/"),
		wasmUrl: r("./pdfjs/wasm/"),
		iccUrl: r("./pdfjs/iccs/")
	}), a = await i.promise;
	try {
		let e = (await a.getMetadata().catch(() => null))?.info ?? {}, n = [], r = Math.min(a.numPages, Math.max(1, t));
		for (let e = 1; e <= r; e++) {
			let t = await (await a.getPage(e)).getTextContent(), r = [], i = null, o = [];
			for (let e of t.items) {
				if (!("str" in e) || !e.str) continue;
				let t = Math.round((e.transform?.[5] ?? 0) / 4) * 4;
				i !== null && Math.abs(t - i) > 6 && o.length > 0 && (r.push(o.join(" ").replace(/\s+/g, " ").trim()), o = []), o.push(e.str.trim()), i = t;
			}
			o.length > 0 && r.push(o.join(" ").replace(/\s+/g, " ").trim()), n.push(r.filter(Boolean).join("\n"));
		}
		return {
			pageText: n.join("\n"),
			infoTitle: typeof e.Title == "string" ? e.Title.trim() : "",
			infoAuthor: typeof e.Author == "string" ? e.Author.trim() : ""
		};
	} finally {
		await i.destroy().catch(() => {});
	}
}
function w(e, t, n = "Paper") {
	let r = t === "_" ? "_" : " ";
	return e.replace(/[\\/:*?"<>|]/g, " ").replace(/\s+/g, r).replace(/^[_\s-]+|[_\s-]+$/g, "").slice(0, 80) || n;
}
function T(e, t, n = "_") {
	let r = w(e.firstAuthor, n, "Unknown"), i = (e.year || String((/* @__PURE__ */ new Date()).getFullYear())).replace(/[^0-9]/g, "").slice(0, 4) || "2026", a = w(e.title.split(/\s+/).slice(0, 7).join(" "), n, "Document"), o = w(e.venue, n, "Article");
	return t === "year_author_title" ? `${i}${n}${r}${n}${a}.pdf` : t === "venue_year_title" ? `${o}${n}${i}${n}${a}.pdf` : `${r}${n}${i}${n}${a}.pdf`;
}
function E(e, t) {
	let n = e.match(/\b(10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+)\b/), r = e.match(/(?:arXiv\s*[: ]*|arxiv\.org\/abs\/)(\d{4}\.\d{4,5}(?:v\d+)?)/i), i = e.split(/[\r\n]+/).map((e) => e.trim()).filter((e) => e.length > 8 && !/^https?:\/\//i.test(e) && !/arxiv/i.test(e));
	return {
		doi: n ? n[1].replace(/[.,;)]+$/, "") : "",
		arxivId: r ? r[1] : "",
		titleGuess: i[0]?.slice(0, 140) || t.replace(/\.pdf$/i, "")
	};
}
function D({ ctx: e }) {
	let t = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === x;
	return /* @__PURE__ */ _("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "自动识别DOI或arXiv编号并按学术规范重命名PDF",
		onClick: () => e.slots.openToolModal(t ? null : x),
		children: [/* @__PURE__ */ g(i, { size: 15 }), /* @__PURE__ */ g("span", { children: "文献重命名" })]
	});
}
function O({ ctx: e }) {
	let t = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [n, r] = p(t.isOpen ? "active" : "batch"), [i, c] = p("author_year_title"), [l, u] = p("_"), [d, h] = p({
		title: t.fileName.replace(/\.pdf$/i, ""),
		firstAuthor: "",
		year: String((/* @__PURE__ */ new Date()).getFullYear()),
		venue: "",
		doi: "",
		arxivId: ""
	}), [v, y] = p(t.fileName), [b, x] = p(""), [S, w] = p(!1), [D, O] = p(null), [k, A] = p(null), [j, M] = p([]);
	f(() => {
		y(T(d, i, l));
	}, [
		d,
		i,
		l
	]), f(() => {
		M((e) => e.map((e) => e.status === "renamed" ? e : {
			...e,
			suggestedName: T(e.meta, i, l)
		}));
	}, [i, l]);
	let N = async () => {
		if (t.isOpen) {
			w(!0), A(null), O(null);
			try {
				let n = E(`${await e.document.extractPageText(1)}\n${t.pageCount > 1 ? await e.document.extractPageText(2) : ""}`, t.fileName), r = await e.host.lookupAcademicMetadata({
					doi: n.doi || void 0,
					arxivId: n.arxivId || void 0,
					title: !n.doi && !n.arxivId ? n.titleGuess : void 0
				});
				r.ok && r.title ? (h({
					title: r.title,
					firstAuthor: r.firstAuthorLastName || r.authors?.[0] || "Author",
					year: r.year || String((/* @__PURE__ */ new Date()).getFullYear()),
					venue: r.journal || "",
					doi: r.doi || n.doi,
					arxivId: r.arxivId || n.arxivId
				}), x(`已通过${r.source || "文献库"}匹配完整题录`)) : (h((e) => ({
					...e,
					title: n.titleGuess,
					doi: n.doi,
					arxivId: n.arxivId
				})), x("已提取首页线索，可使用AI识别或直接编辑下方字段"));
			} catch (e) {
				A(e instanceof Error ? e.message : "提取首页文献信息失败");
			} finally {
				w(!1);
			}
		}
	}, P = async () => {
		if (t.isOpen) {
			if (!e.ai.isConfigured()) A("请先在模型配置中添加可用大模型，或手动编辑下方字段");
			else {
				w(!0), A(null), O(null);
				try {
					let n = await e.document.extractPageText(1), r = t.pageCount > 1 ? await e.document.extractPageText(2) : "", i = (await e.ai.complete({
						role: "general",
						temperature: .1,
						maxTokens: 1024,
						preferFastNoThink: !0,
						expectJson: !0,
						messages: [{
							role: "system",
							content: "Extract bibliographic metadata from the given first pages of a PDF and return strictly JSON: {\"title\":\"...\",\"firstAuthor\":\"First author surname\",\"year\":\"YYYY\",\"venue\":\"journal or conference short name\",\"doi\":\"...\",\"arxivId\":\"...\"}"
						}, {
							role: "user",
							content: `File: ${t.fileName}\n\n${n.slice(0, 3500)}\n\n${r.slice(0, 1500)}`
						}]
					})).text.match(/\{[\s\S]*\}/);
					if (!i) {
						A("模型未返回有效JSON题录，请手动编辑下方字段");
						return;
					}
					let a = JSON.parse(i[0]);
					h((e) => ({
						title: (a.title || e.title).trim(),
						firstAuthor: (a.firstAuthor || e.firstAuthor).trim(),
						year: (a.year || e.year).trim(),
						venue: (a.venue || e.venue).trim(),
						doi: (a.doi || e.doi).trim(),
						arxivId: (a.arxivId || e.arxivId).trim()
					})), x("已完成AI题录识别与字段填充");
				} catch (e) {
					A(e instanceof Error ? e.message : "AI识别题录失败");
				} finally {
					w(!1);
				}
			}
		}
	};
	f(() => {
		t.isOpen && n === "active" && N();
	}, [t.fingerprint]);
	let F = async () => {
		let n = v.trim().endsWith(".pdf") ? v.trim() : `${v.trim()}.pdf`;
		w(!0), A(null), O(null);
		try {
			if (t.filePath) {
				let r = await e.host.renamePdfFile(t.filePath, n);
				if (!r.ok || !r.newName || !r.newPath) {
					A(r.error || "本地文件重命名失败");
					return;
				}
				e.document.renameActiveTabFile(r.newName, r.newPath), O(`已重命名原文件为 ${r.newName}`);
			} else e.document.renameActiveTabFile(n, null), O(`已更新当前标签名称为 ${n}`);
		} catch (e) {
			A(e instanceof Error ? e.message : "重命名失败");
		} finally {
			w(!1);
		}
	}, I = async () => {
		let t = await e.host.openPdfsFromPicker();
		if (t.length !== 0) {
			w(!0), A(null);
			try {
				let n = [];
				for (let r of t) {
					let t = "", a = "", o = "";
					try {
						let e = await C(r.bytes, 2);
						t = e.pageText, a = e.infoTitle, o = e.infoAuthor;
					} catch {
						t = "";
					}
					let s = E(t, r.name), c = r.name.match(/10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/)?.[0] || "", u = r.name.match(/(\d{4}\.\d{4,5}(?:v\d+)?)/)?.[1] || "", d = s.doi || c, f = s.arxivId || u, p = a && !/^microsoft word|untitled/i.test(a) ? a : s.titleGuess, m = await e.host.lookupAcademicMetadata({
						doi: d || void 0,
						arxivId: f || void 0,
						title: !d && !f ? p.replace(/[_-]+/g, " ") : void 0
					}), h = {
						title: m.title || p || r.name.replace(/\.pdf$/i, ""),
						firstAuthor: m.firstAuthorLastName || m.authors?.[0] || o.split(/[;,\s]+/)[0] || "Paper",
						year: m.year || String((/* @__PURE__ */ new Date()).getFullYear()),
						venue: m.journal || "",
						doi: m.doi || d,
						arxivId: m.arxivId || f
					};
					n.push({
						fileName: r.name,
						filePath: r.path,
						bytes: r.bytes,
						meta: h,
						suggestedName: T(h, i, l),
						status: "ready"
					});
				}
				M(n);
			} catch (e) {
				A(e instanceof Error ? e.message : "读取批量文献失败");
			} finally {
				w(!1);
			}
		}
	}, L = async () => {
		w(!0);
		let t = [];
		for (let n of j) if (n.filePath) {
			let r = await e.host.renamePdfFile(n.filePath, n.suggestedName);
			t.push(r.ok && r.newName ? {
				...n,
				filePath: r.newPath || n.filePath,
				fileName: r.newName,
				status: "renamed",
				message: "已原地重命名"
			} : {
				...n,
				status: "error",
				message: r.error || "重命名失败"
			});
		} else {
			let r = await e.host.savePdfBytes(n.suggestedName, n.bytes);
			t.push({
				...n,
				status: r ? "renamed" : "error",
				message: r ? "已按新名称保存" : "未保存"
			});
		}
		M(t), w(!1);
	};
	return /* @__PURE__ */ _("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ _("div", {
				className: "tool-seg-group",
				children: [t.isOpen ? /* @__PURE__ */ g("button", {
					type: "button",
					className: `tool-seg-btn${n === "active" ? " is-active" : ""}`,
					onClick: () => r("active"),
					children: "当前打开文献"
				}) : null, /* @__PURE__ */ g("button", {
					type: "button",
					className: `tool-seg-btn${n === "batch" ? " is-active" : ""}`,
					onClick: () => r("batch"),
					children: "多篇论文批量重命名"
				})]
			}),
			/* @__PURE__ */ _("div", {
				className: "tool-form-row",
				children: [/* @__PURE__ */ _("label", {
					className: "tool-field",
					children: [/* @__PURE__ */ g("span", { children: "命名规范模板" }), /* @__PURE__ */ _("select", {
						className: "tool-input",
						value: i,
						onChange: (e) => c(e.target.value),
						children: [
							/* @__PURE__ */ g("option", {
								value: "author_year_title",
								children: "第一作者 年份 简短标题.pdf"
							}),
							/* @__PURE__ */ g("option", {
								value: "year_author_title",
								children: "年份 第一作者 简短标题.pdf"
							}),
							/* @__PURE__ */ g("option", {
								value: "venue_year_title",
								children: "期刊会议 年份 简短标题.pdf"
							})
						]
					})]
				}), /* @__PURE__ */ _("label", {
					className: "tool-field",
					style: { maxWidth: 160 },
					children: [/* @__PURE__ */ g("span", { children: "字段分隔符" }), /* @__PURE__ */ _("select", {
						className: "tool-input",
						value: l,
						onChange: (e) => u(e.target.value),
						children: [
							/* @__PURE__ */ g("option", {
								value: "_",
								children: "下划线 (_)"
							}),
							/* @__PURE__ */ g("option", {
								value: " - ",
								children: "短横线 ( - )"
							}),
							/* @__PURE__ */ g("option", {
								value: " ",
								children: "空格 ( )"
							})
						]
					})]
				})]
			}),
			n === "active" ? /* @__PURE__ */ _("div", {
				className: "tool-modal-stack",
				children: [
					/* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ g("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: b || "自动扫描首页DOI与arXiv编号匹配规范题目作者"
						}), /* @__PURE__ */ _("div", {
							style: {
								display: "flex",
								gap: 6
							},
							children: [/* @__PURE__ */ _("button", {
								type: "button",
								className: "hub-btn",
								disabled: S,
								onClick: () => void N(),
								children: [/* @__PURE__ */ g(o, { size: 13 }), " 重新识别文献题录"]
							}), /* @__PURE__ */ _("button", {
								type: "button",
								className: "hub-btn",
								disabled: S,
								onClick: () => void P(),
								children: [/* @__PURE__ */ g(s, { size: 13 }), " AI识别题录"]
							})]
						})]
					}),
					/* @__PURE__ */ _("div", {
						className: "tool-form-row",
						children: [
							/* @__PURE__ */ _("label", {
								className: "tool-field",
								children: [/* @__PURE__ */ g("span", { children: "第一作者姓氏" }), /* @__PURE__ */ g("input", {
									className: "tool-input",
									value: d.firstAuthor,
									onChange: (e) => h({
										...d,
										firstAuthor: e.target.value
									})
								})]
							}),
							/* @__PURE__ */ _("label", {
								className: "tool-field",
								style: { maxWidth: 110 },
								children: [/* @__PURE__ */ g("span", { children: "发表年份" }), /* @__PURE__ */ g("input", {
									className: "tool-input",
									value: d.year,
									onChange: (e) => h({
										...d,
										year: e.target.value
									})
								})]
							}),
							/* @__PURE__ */ _("label", {
								className: "tool-field",
								children: [/* @__PURE__ */ g("span", { children: "期刊或会议简称" }), /* @__PURE__ */ g("input", {
									className: "tool-input",
									value: d.venue,
									onChange: (e) => h({
										...d,
										venue: e.target.value
									})
								})]
							})
						]
					}),
					/* @__PURE__ */ _("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ g("span", { children: "论文标题" }), /* @__PURE__ */ g("input", {
							className: "tool-input",
							value: d.title,
							onChange: (e) => h({
								...d,
								title: e.target.value
							})
						})]
					}),
					/* @__PURE__ */ _("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ g("span", { children: "目标文件名（可微调）" }), /* @__PURE__ */ g("input", {
							className: "tool-input",
							value: v,
							onChange: (e) => y(e.target.value)
						})]
					}),
					/* @__PURE__ */ _("div", {
						className: "tool-modal-actions",
						children: [/* @__PURE__ */ g("button", {
							type: "button",
							className: "hub-btn",
							onClick: () => {
								let t = e.document.getRawBytes();
								t && e.host.savePdfBytes(v, t);
							},
							children: "另存为新副本"
						}), /* @__PURE__ */ g("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: S,
							onClick: () => void F(),
							children: t.filePath ? "立即重命名磁盘原文件" : "应用新文件名到标签页"
						})]
					})
				]
			}) : /* @__PURE__ */ _("div", {
				className: "tool-modal-stack",
				children: [
					/* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							justifyContent: "space-between",
							alignItems: "center"
						},
						children: [/* @__PURE__ */ g("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: "选择多篇PDF论文，统一按模板格式化文件名"
						}), /* @__PURE__ */ _("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: S,
							onClick: () => void I(),
							children: [/* @__PURE__ */ g(a, { size: 14 }), " 添加多篇PDF论文"]
						})]
					}),
					/* @__PURE__ */ g("div", {
						style: {
							maxHeight: 260,
							overflowY: "auto",
							border: "1px solid var(--border-subtle)",
							borderRadius: 8,
							padding: 8
						},
						children: j.length === 0 ? /* @__PURE__ */ g("div", {
							style: {
								padding: 20,
								textAlign: "center",
								fontSize: 13,
								color: "var(--text-muted)"
							},
							children: "暂未添加文献，请点击上方按钮选择一组PDF文件。"
						}) : j.map((e, t) => /* @__PURE__ */ _("div", {
							style: {
								display: "grid",
								gridTemplateColumns: "1fr 1.2fr 90px",
								gap: 8,
								alignItems: "center",
								marginBottom: 6
							},
							children: [
								/* @__PURE__ */ g("span", {
									style: {
										fontSize: 12,
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap"
									},
									title: e.fileName,
									children: e.fileName
								}),
								/* @__PURE__ */ g("input", {
									className: "tool-input",
									value: e.suggestedName,
									onChange: (e) => {
										let n = e.target.value;
										M((e) => e.map((e, r) => r === t ? {
											...e,
											suggestedName: n
										} : e));
									}
								}),
								/* @__PURE__ */ g("span", {
									style: {
										fontSize: 11.5,
										color: e.status === "renamed" ? "#047857" : "var(--text-muted)"
									},
									children: e.message || "待处理"
								})
							]
						}, t))
					}),
					j.length > 0 ? /* @__PURE__ */ g("div", {
						className: "tool-modal-actions",
						children: /* @__PURE__ */ g("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: S,
							onClick: () => void L(),
							children: S ? "批量重命名中" : `执行全部${j.length}份重命名`
						})
					}) : null
				]
			}),
			k ? /* @__PURE__ */ g("div", {
				className: "tool-error-banner",
				children: k
			}) : null,
			D ? /* @__PURE__ */ g("div", {
				className: "tool-success-banner",
				children: D
			}) : null
		]
	});
}
var k = {
	name: "ext.pdf-renamer",
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.pdf-renamer.btn",
			pluginId: "ext.pdf-renamer",
			order: 68,
			label: "文献重命名",
			placement: "ribbon",
			render: () => /* @__PURE__ */ g(D, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: x,
			pluginId: "ext.pdf-renamer",
			order: 68,
			title: "文献自动重命名",
			summary: "参考pdf-renamer设计，自动抓取DOI与arXiv题录并按作者年份标题规则原地重命名PDF文献",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ g(i, { size: 16 }),
			render: (t) => /* @__PURE__ */ g(O, {
				ctx: e,
				onClose: t
			})
		});
	}
}, A = k, j = {
	id: "ext.pdf-renamer",
	name: "文献自动重命名",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "自动识别论文前两页DOI与arXiv编号并查询Crossref题录，按作者年份标题规则重命名单篇或整批PDF。",
	capabilities: [
		"自动提取DOI与arXiv在线校验题录",
		"当前打开文献原地磁盘重命名",
		"批量解析多篇PDF内容统一命名"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	requirements: ["需联网查询 Crossref / arXiv"],
	originNote: "该插件的工作流与题录命名规范参考开源项目 MicheleCotrufo/pdf-renamer 改编实现。",
	originUrl: "https://github.com/MicheleCotrufo/pdf-renamer",
	source: "marketplace",
	plugin: k
};
export { j as default, j as manifest, A as plugin };
