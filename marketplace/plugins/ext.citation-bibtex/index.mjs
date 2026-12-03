// @batpdf-manifest {"id":"ext.citation-bibtex","name":"学术引文与BibTeX生成","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"自动识别PDF标题、作者、年份、卷期与DOI，一键生成BibTeX、GB/T 7714、APA、MLA与RIS引文格式并导出文件。","capabilities":["自动识别标题作者与DOI并联网校验","五种主流引文格式实时切换","一键复制与导出bib引文文件"],"inject":["document","slots","host","ai"],"requirements":["需联网查询 Crossref / arXiv"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.BookOpen, n = e.Check, r = e.Copy, i = e.Download, a = e.RefreshCw, o = e.Sparkles, s = globalThis.__BATPDF_SDK__.React, c = s.useEffect, l = s.useMemo, u = s.useState, d = s.useSyncExternalStore, f = globalThis.__BATPDF_SDK__.jsxRuntime, p = f.jsx, m = f.jsxs, h = "ext.citation-bibtex.modal", g = "ext.citation-bibtex";
function _(e, t, n) {
	return `${(e.split(/[;,，、&\n]/)[0] || "author").trim().split(/\s+/).pop()?.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "paper"}${t.replace(/[^0-9]/g, "") || "2026"}${(n.match(/[a-zA-Z]{3,}/)?.[0] || "article").toLowerCase()}`;
}
function v(e) {
	return e.split(/[;；\n、]/).map((e) => e.trim()).filter(Boolean);
}
function y(e, t) {
	let n = t.title.trim() || "Untitled Document", r = t.authors.trim() || "Unknown Author", i = v(r), a = t.year.trim() || String((/* @__PURE__ */ new Date()).getFullYear()), o = t.venue.trim(), s = t.volume.trim(), c = t.issue.trim(), l = t.doi.trim(), u = t.pages.trim(), d = t.citeKey.trim() || _(r, a, n);
	if (e === "bibtex") {
		let e = [
			`@article{${d},`,
			`  title = {${n}},`,
			`  author = {${i.join(" and ")}},`,
			`  year = {${a}},`
		];
		return o && e.push(`  journal = {${o}},`), s && e.push(`  volume = {${s}},`), c && e.push(`  number = {${c}},`), u && e.push(`  pages = {${u}},`), l && e.push(`  doi = {${l}},`), e.push("}"), e.join("\n");
	}
	if (e === "gbt7714") return `${i.slice(0, 3).join(", ") + (i.length > 3 ? ", 等" : "")}. ${n}[J].${o ? ` ${o},` : ""} ${a}${s ? c ? `, ${s}(${c})` : `, ${s}` : c ? `, (${c})` : ""}${u ? `: ${u}` : ""}.${l ? ` DOI:${l}.` : ""}`;
	if (e === "apa") {
		let e = i.join(", & "), t = s ? `, ${s}${c ? `(${c})` : ""}` : "", r = u ? `, ${u}` : "";
		return `${e} (${a}). ${n}.${o ? ` ${o}${t}${r}.` : ""}${l ? ` https://doi.org/${l}` : ""}`;
	}
	if (e === "mla") return `${i.join(", ")}. "${n}."${o ? ` ${o},` : ""}${s ? ` vol. ${s},` : ""}${c ? ` no. ${c},` : ""} ${a}${u ? `, pp. ${u}` : ""}.`;
	let f = [
		"TY  - JOUR",
		`TI  - ${n}`,
		...i.map((e) => `AU  - ${e}`),
		`PY  - ${a}`
	];
	return o && f.push(`JO  - ${o}`), s && f.push(`VL  - ${s}`), c && f.push(`IS  - ${c}`), l && f.push(`DO  - ${l}`), u && f.push(`SP  - ${u}`), f.push("ER  -"), f.join("\n");
}
function b({ ctx: e, onClose: t }) {
	let s = d((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [f, h] = u({
		title: s.fileName.replace(/\.pdf$/i, ""),
		authors: "",
		year: String((/* @__PURE__ */ new Date()).getFullYear()),
		venue: "",
		volume: "",
		issue: "",
		doi: "",
		pages: s.pageCount > 0 ? `1-${s.pageCount}` : "",
		citeKey: ""
	}), [g, v] = u(!1), [b, x] = u("bibtex"), [S, C] = u(!1), [w, T] = u(""), E = async () => {
		let t = e.document.getPdfProxy();
		if (t) {
			v(!0), T("");
			try {
				let n = (await t.getMetadata().catch(() => null))?.info ?? {}, r = (await (await t.getPage(1)).getTextContent()).items.flatMap((e) => "str" in e && typeof e.str == "string" ? [{
					str: e.str.trim(),
					y: Math.round((e.transform?.[5] ?? 0) / 3) * 3,
					x: e.transform?.[4] ?? 0,
					h: e.height ?? 10
				}] : []).filter((e) => e.str.length > 0), i = /* @__PURE__ */ new Map();
				for (let e of r) {
					let t = i.get(e.y) ?? {
						items: [],
						maxH: 0
					};
					t.items.push(e), e.h > t.maxH && (t.maxH = e.h), i.set(e.y, t);
				}
				let a = Array.from(i.entries()).sort((e, t) => t[0] - e[0]).map(([, e]) => ({
					text: e.items.sort((e, t) => e.x - t.x).map((e) => e.str).join(" ").replace(/\s+/g, " ").trim(),
					maxH: e.maxH
				})).filter((e) => e.text.length > 2), o = a.map((e) => e.text).join("\n"), c = `${o}\n${t.numPages > 1 ? await e.document.extractPageText(2) : ""}`, l = c.match(/\b10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+\b/), u = c.match(/(?:arXiv\s*[: ]*|arxiv\.org\/abs\/)(\d{4}\.\d{4,5}(?:v\d+)?)/i), d = String(n.CreationDate || "").match(/(19|20)\d{2}/) || o.match(/\b(19|20)\d{2}\b/), f = typeof n.Title == "string" ? n.Title.trim() : "";
				if (!f || /^microsoft word|untitled/i.test(f)) {
					let e = a.slice(0, 8), t = e.reduce((e, t) => Math.max(e, t.maxH), 0);
					f = e.filter((e) => e.maxH >= t * .85 && e.text.length > 6).slice(0, 3).map((e) => e.text).join(" ") || s.fileName.replace(/\.pdf$/i, "");
				}
				let p = typeof n.Author == "string" ? n.Author.trim() : "";
				if (!p) {
					let e = a.find((e) => e.text !== f && e.text.length >= 4 && e.text.length <= 120 && (/[,&;]/.test(e.text) || /^[A-Z][a-z]+\s+[A-Z]/.test(e.text)));
					e && (p = e.text);
				}
				let m = l ? l[0].replace(/[.,;)\]]+$/, "") : "", g = u ? u[1] : "", v = f, y = p || "Unknown Author", b = d ? d[0] : String((/* @__PURE__ */ new Date()).getFullYear()), x = typeof n.Subject == "string" ? n.Subject.trim() : "", S = "", C = "", w = s.pageCount > 0 ? `1-${s.pageCount}` : "", E = m, D = "已从文档元数据与首页正文识别字段，可直接微调导出";
				try {
					let t = await e.host.lookupAcademicMetadata({
						doi: m || void 0,
						arxivId: g || void 0,
						title: !m && !g ? f : void 0
					});
					t.ok && t.title && (v = t.title || v, t.authors && t.authors.length > 0 && (y = t.authors.join("; ")), b = t.year || b, x = t.journal || x, S = t.volume || "", C = t.issue || "", w = t.pages || w, E = t.doi || E, D = `已通过${t.source || "Crossref/arXiv"}在线校验完整学术题录`);
				} catch {}
				h({
					title: v,
					authors: y,
					year: b,
					venue: x,
					volume: S,
					issue: C,
					doi: E,
					pages: w,
					citeKey: _(y, b, v)
				}), T(D);
			} catch {
				T("部分元数据不可用，请手动补充字段后生成");
			} finally {
				v(!1);
			}
		}
	}, D = async () => {
		if (s.isOpen) {
			if (!e.ai.isConfigured()) T("当前未配置AI模型接口，可先配置模型后再一键补全题录");
			else {
				v(!0), T("");
				try {
					let t = await e.document.extractPageText(1), n = s.pageCount > 1 ? await e.document.extractPageText(2) : "", r = (await e.ai.complete({
						role: "general",
						temperature: .1,
						maxTokens: 1024,
						preferFastNoThink: !0,
						expectJson: !0,
						messages: [{
							role: "system",
							content: "Extract structured bibliographic citation fields from the first pages of a scholarly PDF. Output strictly JSON: {\"title\":\"...\",\"authors\":\"Author A; Author B\",\"year\":\"YYYY\",\"venue\":\"Journal or Conference Name\",\"volume\":\"\",\"issue\":\"\",\"pages\":\"\",\"doi\":\"\"}"
						}, {
							role: "user",
							content: `Filename: ${s.fileName}\n\n${t.slice(0, 3600)}\n\n${n.slice(0, 1400)}`
						}]
					})).text.match(/\{[\s\S]*\}/);
					if (!r) {
						T("模型未返回有效JSON格式题录，请微调字段后使用");
						return;
					}
					let i = JSON.parse(r[0]);
					h((e) => {
						let t = (i.title || e.title).trim(), n = (i.authors || e.authors).trim(), r = (i.year || e.year).trim();
						return {
							title: t,
							authors: n,
							year: r,
							venue: (i.venue || e.venue).trim(),
							volume: (i.volume || e.volume).trim(),
							issue: (i.issue || e.issue).trim(),
							pages: (i.pages || e.pages).trim(),
							doi: (i.doi || e.doi).trim(),
							citeKey: e.citeKey.trim() || _(n, r, t)
						};
					}), T("已使用AI补全文献题录与卷期页码信息");
				} catch (e) {
					T(e instanceof Error ? e.message : "AI补全题录失败");
				} finally {
					v(!1);
				}
			}
		}
	};
	c(() => {
		E();
	}, [s.fingerprint]);
	let O = l(() => y(b, f), [b, f]), k = async () => {
		try {
			await navigator.clipboard.writeText(O), C(!0), T("引文内容已复制到剪贴板"), setTimeout(() => C(!1), 1600);
		} catch {
			T("剪贴板写入受限，请直接手动选中复制");
		}
	}, A = async () => {
		let t = b === "ris" ? "ris" : b === "bibtex" ? "bib" : "txt", n = f.citeKey.trim() || "citation", r = new TextEncoder().encode(O + "\n");
		await e.host.saveBinaryFile(`${n}.${t}`, r, [{
			name: "Citation File",
			extensions: [t]
		}]) && T(`已导出 ${n}.${t}`);
	};
	return /* @__PURE__ */ m("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ m("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10
				},
				children: [/* @__PURE__ */ p("div", {
					style: {
						display: "flex",
						gap: 6,
						flexWrap: "wrap"
					},
					children: [
						["bibtex", "BibTeX"],
						["gbt7714", "GB/T 7714"],
						["apa", "APA"],
						["mla", "MLA"],
						["ris", "RIS"]
					].map(([e, t]) => /* @__PURE__ */ p("button", {
						type: "button",
						className: b === e ? "btn-primary-sm" : "btn-secondary-sm",
						onClick: () => x(e),
						children: t
					}, e))
				}), /* @__PURE__ */ m("div", {
					style: {
						display: "flex",
						gap: 6
					},
					children: [/* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: g || !s.isOpen,
						onClick: () => void E(),
						children: [/* @__PURE__ */ p(a, { size: 14 }), /* @__PURE__ */ p("span", { children: g ? "识别中" : "重新识别" })]
					}), /* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: g || !s.isOpen,
						onClick: () => void D(),
						children: [/* @__PURE__ */ p(o, { size: 14 }), /* @__PURE__ */ p("span", { children: "AI补全题录" })]
					})]
				})]
			}),
			/* @__PURE__ */ m("div", {
				style: {
					display: "grid",
					gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
					gap: 10
				},
				children: [
					/* @__PURE__ */ m("label", {
						className: "form-group",
						style: { gridColumn: "1 / -1" },
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "文献标题"
						}), /* @__PURE__ */ p("input", {
							type: "text",
							className: "form-input",
							value: f.title,
							onChange: (e) => h((t) => ({
								...t,
								title: e.target.value
							}))
						})]
					}),
					/* @__PURE__ */ m("label", {
						className: "form-group",
						style: { gridColumn: "1 / -1" },
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "作者列表（分号分隔）"
						}), /* @__PURE__ */ p("input", {
							type: "text",
							className: "form-input",
							value: f.authors,
							onChange: (e) => h((t) => ({
								...t,
								authors: e.target.value
							}))
						})]
					}),
					/* @__PURE__ */ m("label", {
						className: "form-group",
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "发表年份"
						}), /* @__PURE__ */ p("input", {
							type: "text",
							className: "form-input tabular-nums",
							value: f.year,
							onChange: (e) => h((t) => ({
								...t,
								year: e.target.value
							}))
						})]
					}),
					/* @__PURE__ */ m("label", {
						className: "form-group",
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "DOI编号"
						}), /* @__PURE__ */ p("input", {
							type: "text",
							className: "form-input",
							placeholder: "10.1000/...",
							value: f.doi,
							onChange: (e) => h((t) => ({
								...t,
								doi: e.target.value
							}))
						})]
					}),
					/* @__PURE__ */ m("label", {
						className: "form-group",
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "期刊或会议名称"
						}), /* @__PURE__ */ p("input", {
							type: "text",
							className: "form-input",
							value: f.venue,
							onChange: (e) => h((t) => ({
								...t,
								venue: e.target.value
							}))
						})]
					}),
					/* @__PURE__ */ m("label", {
						className: "form-group",
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "卷号与期号"
						}), /* @__PURE__ */ m("div", {
							style: {
								display: "flex",
								gap: 6
							},
							children: [/* @__PURE__ */ p("input", {
								type: "text",
								className: "form-input tabular-nums",
								placeholder: "卷 Vol.",
								"aria-label": "卷号",
								value: f.volume,
								onChange: (e) => h((t) => ({
									...t,
									volume: e.target.value
								}))
							}), /* @__PURE__ */ p("input", {
								type: "text",
								className: "form-input tabular-nums",
								placeholder: "期 No.",
								"aria-label": "期号",
								value: f.issue,
								onChange: (e) => h((t) => ({
									...t,
									issue: e.target.value
								}))
							})]
						})]
					}),
					/* @__PURE__ */ m("label", {
						className: "form-group",
						children: [/* @__PURE__ */ p("span", {
							className: "form-label",
							children: "引用Key与页码范围"
						}), /* @__PURE__ */ m("div", {
							style: {
								display: "flex",
								gap: 6
							},
							children: [/* @__PURE__ */ p("input", {
								type: "text",
								className: "form-input",
								"aria-label": "引用标识",
								value: f.citeKey,
								onChange: (e) => h((t) => ({
									...t,
									citeKey: e.target.value
								}))
							}), /* @__PURE__ */ p("input", {
								type: "text",
								className: "form-input tabular-nums",
								style: { width: 88 },
								"aria-label": "页码范围",
								value: f.pages,
								onChange: (e) => h((t) => ({
									...t,
									pages: e.target.value
								}))
							})]
						})]
					})
				]
			}),
			/* @__PURE__ */ m("div", {
				className: "form-group",
				children: [/* @__PURE__ */ p("span", {
					className: "form-label",
					children: "格式化引文预览"
				}), /* @__PURE__ */ p("textarea", {
					readOnly: !0,
					className: "form-input",
					rows: 6,
					style: {
						fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
						lineHeight: 1.5
					},
					value: O
				})]
			}),
			w ? /* @__PURE__ */ p("p", {
				style: {
					margin: 0,
					fontSize: 13,
					color: "var(--text-secondary)"
				},
				children: w
			}) : null,
			/* @__PURE__ */ m("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8
				},
				children: [
					/* @__PURE__ */ p("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: t,
						children: "关闭"
					}),
					/* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => void A(),
						children: [/* @__PURE__ */ p(i, { size: 14 }), /* @__PURE__ */ p("span", { children: "导出引文文件" })]
					}),
					/* @__PURE__ */ m("button", {
						type: "button",
						className: "btn-primary-sm",
						onClick: () => void k(),
						children: [p(S ? n : r, { size: 14 }), /* @__PURE__ */ p("span", { children: S ? "已复制" : "复制引文" })]
					})
				]
			})
		]
	});
}
var x = {
	name: g,
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	apply(e) {
		e.slots.registerToolModal(e, {
			id: h,
			pluginId: g,
			order: 48,
			title: "学术引文与BibTeX生成",
			summary: "自动识别当前PDF文献标题、作者、年份与DOI，生成BibTeX、GB/T 7714、APA、MLA与RIS引文条目。",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ p(t, { size: 16 }),
			render: (t) => /* @__PURE__ */ p(b, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.citation-bibtex.btn",
			pluginId: g,
			order: 48,
			placement: "ribbon",
			label: "引文生成",
			render: () => /* @__PURE__ */ m("button", {
				type: "button",
				className: "toolbar-btn",
				disabled: !e.document.getSnapshot().isOpen,
				title: "从当前PDF生成BibTeX或国标引文",
				onClick: () => e.slots.openToolModal(h),
				children: [/* @__PURE__ */ p(t, { size: 14 }), /* @__PURE__ */ p("span", { children: "引文生成" })]
			})
		});
	}
}, S = x, C = {
	id: "ext.citation-bibtex",
	name: "学术引文与BibTeX生成",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "自动识别PDF标题、作者、年份、卷期与DOI，一键生成BibTeX、GB/T 7714、APA、MLA与RIS引文格式并导出文件。",
	capabilities: [
		"自动识别标题作者与DOI并联网校验",
		"五种主流引文格式实时切换",
		"一键复制与导出bib引文文件"
	],
	inject: [
		"document",
		"slots",
		"host",
		"ai"
	],
	requirements: ["需联网查询 Crossref / arXiv"],
	source: "marketplace",
	plugin: x
};
export { C as default, C as manifest, S as plugin };
