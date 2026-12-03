// @batpdf-manifest {"id":"ext.pdfa-compliance","name":"PDF/A长期归档转换与无障碍校验","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"逐项检验PDF/A长期归档与PDF/UA无障碍规范并给出综合评分，支持一键转换为PDF/A-2b或PDF/A-3b归档版本并自动复检。","capabilities":["按PDF/A归档与PDF/UA无障碍分组校验并评分","一键转换为PDF/A-2b与PDF/A-3b归档文件","支持写入标题作者语言元数据与转换后复检"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该插件的PDF/A归档转换与PDF/UA无障碍合规校验思路参考开源项目 iRedPaul/pdftopdfa 与 veraPDF/veraPDF-library 实现。","originUrl":"https://github.com/iRedPaul/pdftopdfa"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.AlertTriangle, n = e.Archive, r = e.CheckCircle2, i = e.ExternalLink, a = e.FileCheck2, o = e.RefreshCw, s = e.Save, c = e.XCircle, l = globalThis.__BATPDF_SDK__.React, u = l.useCallback, d = l.useEffect, f = l.useRef, p = l.useState, m = l.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.jsxRuntime, g = h.Fragment, _ = h.jsx, v = h.jsxs, y = "ext.pdfa-compliance", b = "ext.pdfa-compliance.modal";
function x(e) {
	return !Number.isFinite(e) || e < 0 ? "0B" : e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function S(e) {
	return e.replace(/\.pdf$/i, "") || "文档";
}
function C(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function w(e, t) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "string" && t.trim()) return t.trim();
	}
	return null;
}
function T(e, t) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "number" && Number.isFinite(t)) return t;
	}
	return null;
}
function E(e, t) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "boolean") return t;
	}
	return null;
}
function D(e, t = "warn") {
	if (typeof e == "boolean") return e ? "pass" : "fail";
	if (typeof e != "string") return t;
	let n = e.trim().toLowerCase();
	return n === "pass" || n === "ok" || n === "passed" || n === "true" || n === "compliant" ? "pass" : n === "fail" || n === "failed" || n === "error" || n === "false" || n === "missing" ? "fail" : n === "warn" || n === "warning" || n === "partial" || n === "caution" ? "warn" : t;
}
function O(e, t) {
	for (let n of e) {
		let e = C(n), r = String(e.id ?? e.key ?? e.code ?? e.name ?? e.title ?? "").toLowerCase();
		if (t.some((e) => r.includes(e))) return e;
	}
	return null;
}
function k(e, t) {
	let n = C(e), r = C(n.pdfa ?? n.pdfA ?? n.archival), i = C(n.pdfua ?? n.pdfUA ?? n.accessibility ?? n.ua), a = C(n.metadata ?? n.meta), o = [
		...Array.isArray(n.checks) ? n.checks : [],
		...Array.isArray(n.pdfaChecks) ? n.pdfaChecks : [],
		...Array.isArray(n.pdfuaChecks) ? n.pdfuaChecks : [],
		...Array.isArray(r.checks) ? r.checks : [],
		...Array.isArray(i.checks) ? i.checks : []
	], s = O(o, [
		"pdfa",
		"pdf/a",
		"conformance",
		"identifier",
		"标识"
	]), c = w(n, [
		"pdfaLevel",
		"pdfaConformance",
		"pdfaVersion",
		"pdfaId"
	]) || w(r, [
		"level",
		"conformance",
		"version",
		"declared"
	]) || null, l = E(n, [
		"hasPdfaId",
		"isPdfa",
		"isPdfA"
	]) ?? E(r, [
		"hasIdentifier",
		"isPdfa",
		"declared"
	]) ?? !!c, u = s ? D(s.status ?? s.ok ?? s.passed, l ? "pass" : "fail") : l ? "pass" : "fail", d = s && w(s, [
		"detail",
		"message",
		"description"
	]) || (c ? `已声明归档版本 ${c}` : l ? "已写入XMP归档元数据标识" : "未检测到XMP中的PDF/A版本与合规等级标识"), f = O(o, ["font", "字体"]), p = T(n, ["totalFonts", "fontCount"]) ?? T(r, ["totalFonts", "fontCount"]), m = T(n, ["unembeddedFonts", "unembeddedFontCount"]) ?? T(r, ["unembeddedFonts", "unembeddedFontCount"]), h = E(n, ["allFontsEmbedded", "fontsEmbedded"]) ?? E(r, ["allFontsEmbedded", "fontsEmbedded"]) ?? (m === null ? null : m === 0), g = f ? D(f.status ?? f.ok ?? f.passed, "warn") : h === !0 ? "pass" : h === !1 ? "fail" : "warn", _ = f && w(f, [
		"detail",
		"message",
		"description"
	]) || (p !== null && m !== null ? m === 0 ? `共检测到${p}种字体，已全部嵌入文档` : `共${p}种字体中有${m}种未嵌入，长期归档建议嵌入全部字形` : g === "pass" ? "文档字体均已嵌入" : "存在未嵌入字体或未能确认全部字体嵌入状态"), v = O(o, [
		"outputintent",
		"output_intent",
		"color",
		"icc",
		"色彩"
	]), y = E(n, ["hasOutputIntent", "outputIntent"]) ?? E(r, ["hasOutputIntent", "outputIntent"]), b = v ? D(v.status ?? v.ok ?? v.passed, "warn") : y === !0 ? "pass" : y === !1 ? "fail" : "warn", x = v && w(v, [
		"detail",
		"message",
		"description"
	]) || (b === "pass" ? "已配置ICC色彩输出意图配置文件" : "缺少OutputIntent色彩输出意图声明，转换归档版时将自动补写sRGB配置"), S = O(o, ["encrypt", "加密"]), k = E(n, ["isEncrypted", "encrypted"]) ?? E(r, ["isEncrypted", "encrypted"]) ?? !1, A = S ? D(S.status ?? S.ok ?? S.passed, k ? "fail" : "pass") : k ? "fail" : "pass", j = S && w(S, [
		"detail",
		"message",
		"description"
	]) || (A === "pass" ? "文档未设置加密字典，满足PDF/A长期可读要求" : "文档处于加密状态，PDF/A规范要求归档文件保持未加密"), M = O(o, [
		"struct",
		"tagged",
		"tag",
		"标签"
	]), N = E(n, [
		"isTagged",
		"hasStructTree",
		"tagged"
	]) ?? E(i, [
		"isTagged",
		"hasStructTree",
		"tagged"
	]), P = M ? D(M.status ?? M.ok ?? M.passed, "fail") : N === !0 ? "pass" : "fail", F = M && w(M, [
		"detail",
		"message",
		"description"
	]) || (P === "pass" ? "已包含StructTreeRoot逻辑标签结构树，便于屏幕阅读器解析阅读顺序" : "缺少逻辑标签结构树（Tagged PDF），无障碍辅具难以按语义朗读"), I = O(o, [
		"lang",
		"language",
		"语言"
	]), L = w(n, ["language", "lang"]) || w(i, ["language", "lang"]) || w(a, ["language", "lang"]) || "", R = E(n, ["hasLanguage", "hasLang"]) ?? E(i, ["hasLanguage", "hasLang"]) ?? !!L, z = I ? D(I.status ?? I.ok ?? I.passed, R ? "pass" : "warn") : R ? "pass" : "fail", B = I && w(I, [
		"detail",
		"message",
		"description"
	]) || (L ? `文档根字典已声明主要语言 ${L}` : "未在文档目录中声明自然语言标签（/Lang）"), V = O(o, [
		"title",
		"displaydoctitle",
		"标题"
	]), H = w(n, ["title", "docTitle"]) || w(i, ["title"]) || w(a, ["title"]) || "", U = E(n, ["displayDocTitle"]) ?? E(i, ["displayDocTitle"]), W = V ? D(V.status ?? V.ok ?? V.passed, "warn") : H && U !== !1 ? "pass" : H ? "warn" : "fail", G = V && w(V, [
		"detail",
		"message",
		"description"
	]) || (W === "pass" ? `已设置文档标题“${H}”并开启窗口标题展示` : H ? `已填写文档标题“${H}”，但未启用DisplayDocTitle展示偏好` : "未填写文档标题或未开启DisplayDocTitle展示标记"), K = O(o, [
		"coverage",
		"textlayer",
		"text_layer",
		"ocr",
		"文本层",
		"扫描"
	]), q = T(n, ["pageCount", "pages"]) ?? t, J = T(n, ["textPages", "pagesWithText"]) ?? T(i, ["textPages", "pagesWithText"]), Y = T(n, [
		"textLayerCoverage",
		"textCoveragePct",
		"textCoverage"
	]) ?? T(i, [
		"textLayerCoverage",
		"textCoveragePct",
		"textCoverage"
	]), X = Y === null ? q && q > 0 && J !== null ? Math.round(J / q * 100) : null : Math.round(Y <= 1 && Y > 0 ? Y * 100 : Y), Z = K ? D(K.status ?? K.ok ?? K.passed, "warn") : X === null ? "warn" : X >= 95 ? "pass" : X >= 50 ? "warn" : "fail", Q = K && w(K, [
		"detail",
		"message",
		"description"
	]) || (X === null ? "未能统计逐页文本层覆盖情况" : J !== null && q !== null ? `共${q}页中有${J}页包含可提取文本层，覆盖率${X}%` : `可检索文本层覆盖率为${X}%`), ee = [
		{
			id: "pdfa-id",
			group: "pdfa",
			title: "PDF/A标识",
			status: u,
			detail: d
		},
		{
			id: "pdfa-fonts",
			group: "pdfa",
			title: "字体全嵌入",
			status: g,
			detail: _
		},
		{
			id: "pdfa-color",
			group: "pdfa",
			title: "色彩输出意图",
			status: b,
			detail: x
		},
		{
			id: "pdfa-encrypt",
			group: "pdfa",
			title: "未加密要求",
			status: A,
			detail: j
		}
	], te = [
		{
			id: "ua-struct",
			group: "pdfua",
			title: "标签结构树",
			status: P,
			detail: F
		},
		{
			id: "ua-lang",
			group: "pdfua",
			title: "文档语言声明",
			status: z,
			detail: B
		},
		{
			id: "ua-title",
			group: "pdfua",
			title: "标题展示设置",
			status: W,
			detail: G
		},
		{
			id: "ua-text",
			group: "pdfua",
			title: "扫描页文本层覆盖率",
			status: Z,
			detail: Q
		}
	], $ = [...ee, ...te], ne = $.filter((e) => e.status === "pass").length, re = $.filter((e) => e.status === "warn").length, ie = $.filter((e) => e.status === "fail").length, ae = T(n, [
		"score",
		"complianceScore",
		"overallScore"
	]), oe = Math.round((ne + re * .5) / Math.max(1, $.length) * 100);
	return {
		score: ae === null ? oe : Math.max(0, Math.min(100, Math.round(ae))),
		pdfaDeclared: c,
		pageCount: q,
		textCoveragePct: X,
		pdfaChecks: ee,
		pdfuaChecks: te,
		passCount: ne,
		warnCount: re,
		failCount: ie,
		detectedTitle: H,
		detectedAuthor: w(n, ["author"]) || w(a, ["author"]) || "",
		detectedLang: L
	};
}
async function A(e, t, n) {
	return e.host.runPythonPdfTool({
		action: "pdfa-compliance",
		inputBytes: t,
		options: n
	});
}
function j({ status: e }) {
	return e === "pass" ? /* @__PURE__ */ v("span", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4,
			fontSize: 11.5,
			fontWeight: 600,
			padding: "2px 8px",
			borderRadius: 999,
			backgroundColor: "rgba(5, 150, 105, 0.12)",
			color: "var(--success)",
			whiteSpace: "nowrap"
		},
		children: [/* @__PURE__ */ _(r, { size: 12 }), /* @__PURE__ */ _("span", { children: "通过" })]
	}) : e === "warn" ? /* @__PURE__ */ v("span", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4,
			fontSize: 11.5,
			fontWeight: 600,
			padding: "2px 8px",
			borderRadius: 999,
			backgroundColor: "rgba(217, 119, 6, 0.14)",
			color: "#b45309",
			whiteSpace: "nowrap"
		},
		children: [/* @__PURE__ */ _(t, { size: 12 }), /* @__PURE__ */ _("span", { children: "需关注" })]
	}) : /* @__PURE__ */ v("span", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4,
			fontSize: 11.5,
			fontWeight: 600,
			padding: "2px 8px",
			borderRadius: 999,
			backgroundColor: "rgba(220, 38, 38, 0.12)",
			color: "var(--danger)",
			whiteSpace: "nowrap"
		},
		children: [/* @__PURE__ */ _(c, { size: 12 }), /* @__PURE__ */ _("span", { children: "未通过" })]
	});
}
function M({ heading: e, items: t, compact: n = !1 }) {
	return /* @__PURE__ */ v("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 7
		},
		children: [/* @__PURE__ */ _("div", {
			style: {
				fontSize: 12.5,
				fontWeight: 600,
				color: "var(--text-primary)"
			},
			children: e
		}), /* @__PURE__ */ _("div", {
			style: {
				display: "grid",
				gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
				gap: 8
			},
			children: t.map((e) => /* @__PURE__ */ v("div", {
				className: "tool-option-card",
				style: {
					padding: n ? "8px 10px" : "10px 12px",
					display: "flex",
					flexDirection: "column",
					gap: 5,
					borderColor: e.status === "fail" ? "rgba(220, 38, 38, 0.28)" : e.status === "warn" ? "rgba(217, 119, 6, 0.28)" : "var(--border-subtle)"
				},
				children: [/* @__PURE__ */ v("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 6
					},
					children: [/* @__PURE__ */ _("span", {
						style: {
							fontSize: 12.5,
							fontWeight: 600,
							color: "var(--text-primary)"
						},
						children: e.title
					}), /* @__PURE__ */ _(j, { status: e.status })]
				}), /* @__PURE__ */ _("div", {
					style: {
						fontSize: 11.5,
						lineHeight: 1.45,
						color: "var(--text-secondary)"
					},
					children: e.detail
				})]
			}, e.id))
		})]
	});
}
function N({ ctx: e }) {
	let t = m((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = t === b;
	return n.isOpen ? /* @__PURE__ */ v("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		title: "检查PDF/A长期归档与PDF/UA无障碍规范，一键转换为归档PDF",
		onClick: () => e.slots.openToolModal(r ? null : b),
		children: [/* @__PURE__ */ _(a, { size: 15 }), /* @__PURE__ */ _("span", { children: "PDF/A归档" })]
	}) : null;
}
function P({ ctx: e, onClose: t }) {
	let a = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [c, l] = p("audit"), [h, y] = p(!1), [b, T] = p(null), [E, D] = p(null), [O, j] = p("PDF/A-2b"), [N, P] = p(() => S(a.fileName || "")), [F, I] = p(""), [L, R] = p("zh-CN"), [z, B] = p(!1), [V, H] = p(null), [U, W] = p(null), [G, K] = p(null), q = f(""), J = u(async () => {
		let t = e.document.getRawBytes();
		if (!t) T("请先打开一份PDF文档后再执行合规体检");
		else if (!e.host.isElectron) T("PDF/A与PDF/UA校验依赖本机Python 3.10+引擎，请在桌面客户端中使用。");
		else {
			y(!0), T(null), K(null);
			try {
				let n = await A(e, t, { mode: "audit-ua" });
				if (!n.ok) {
					T(n.error || "合规与无障碍校验失败");
					return;
				}
				let r = k(n.data, a.pageCount);
				D(r), r.detectedTitle && P((e) => e || r.detectedTitle), r.detectedAuthor && I((e) => e || r.detectedAuthor), r.detectedLang && R(r.detectedLang);
			} catch (e) {
				T(e instanceof Error ? e.message : "执行合规校验出现异常");
			} finally {
				y(!1);
			}
		}
	}, [e, a.pageCount]);
	d(() => {
		a.isOpen && q.current !== a.fingerprint && (q.current = a.fingerprint, P(S(a.fileName || "")), W(null), J());
	}, [
		a.isOpen,
		a.fingerprint,
		a.fileName,
		J
	]);
	let Y = async () => {
		let t = e.document.getRawBytes();
		if (!t) H("请先打开一份PDF文档后再转换为归档版");
		else if (!e.host.isElectron) H("PDF/A归档转换依赖本机Python 3.10+引擎，请在桌面客户端中使用。");
		else {
			B(!0), H(null), W(null), K(null);
			try {
				let n = L.trim() || "zh-CN", r = await A(e, t, {
					mode: "convert-pdfa",
					target: O,
					level: O === "PDF/A-3b" ? "3b" : "2b",
					title: N.trim(),
					author: F.trim(),
					language: n,
					lang: n
				});
				if (!r.ok || !r.outputBytes) {
					H(r.error || "转换为PDF/A归档版失败");
					return;
				}
				let i = C(r.data), o = w(i, [
					"engine",
					"converter",
					"backend"
				]) || "PyMuPDF", s = /ghostscript|\bgs\b/i.test(o) ? "Ghostscript" : /pymupdf|fitz/i.test(o) ? "PyMuPDF" : o, c = null, l = i.postChecks ?? i.recheck ?? i.audit ?? i.verification;
				if (l && typeof l == "object") c = k(l, a.pageCount);
				else {
					let t = await A(e, r.outputBytes, { mode: "audit-ua" });
					t.ok && (c = k(t.data, a.pageCount));
				}
				let u = i.warnings ?? i.notes, d = Array.isArray(u) ? u.map((e) => String(e || "").trim()).filter(Boolean) : [], f = O === "PDF/A-3b" ? "PDFA3b" : "PDFA2b", p = `${S(a.fileName || "文档")}_${f}.pdf`;
				W({
					bytes: r.outputBytes,
					fileName: p,
					target: O,
					engine: s,
					originalSize: t.byteLength,
					outputSize: r.outputBytes.byteLength,
					recheck: c,
					warnings: d
				});
			} catch (e) {
				H(e instanceof Error ? e.message : "归档转换过程出现异常");
			} finally {
				B(!1);
			}
		}
	}, X = async () => {
		U && await e.host.savePdfBytes(U.fileName, U.bytes) && K(`已另存归档文件 ${U.fileName}`);
	}, Z = async () => {
		U && (await e.document.openFromBytes(U.bytes, U.fileName, null, {
			activate: !0,
			recordRecent: !1,
			markDirty: !0
		}), t());
	}, Q = E ? E.score >= 85 ? "var(--success)" : E.score >= 55 ? "#d97706" : "var(--danger)" : "var(--text-secondary)";
	return /* @__PURE__ */ v("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ v("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ v("div", {
					className: "tool-seg-group",
					children: [/* @__PURE__ */ _("button", {
						type: "button",
						className: `tool-seg-btn${c === "audit" ? " is-active" : ""}`,
						onClick: () => {
							l("audit"), K(null);
						},
						children: "合规与无障碍体检"
					}), /* @__PURE__ */ _("button", {
						type: "button",
						className: `tool-seg-btn${c === "convert" ? " is-active" : ""}`,
						onClick: () => {
							l("convert"), K(null);
						},
						children: "一键转换为PDF/A归档版"
					})]
				}), c === "audit" ? /* @__PURE__ */ v("button", {
					type: "button",
					className: "hub-btn",
					style: {
						height: 30,
						fontSize: 12.5
					},
					disabled: h || !a.isOpen,
					onClick: () => void J(),
					children: [/* @__PURE__ */ _(o, { size: 13 }), /* @__PURE__ */ _("span", { children: h ? "正在校验" : "重新校验" })]
				}) : null]
			}),
			a.isOpen ? c === "audit" ? /* @__PURE__ */ v("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [b ? /* @__PURE__ */ _("div", {
					className: "tool-error-banner",
					children: b
				}) : null, h ? /* @__PURE__ */ _("div", {
					className: "tool-option-card",
					style: {
						padding: "26px 16px",
						textAlign: "center",
						fontSize: 13,
						color: "var(--text-secondary)"
					},
					children: "正在检验XMP归档元数据、字体嵌入、色彩配置与无障碍标签树"
				}) : E ? /* @__PURE__ */ v(g, { children: [
					/* @__PURE__ */ v("div", {
						className: "tool-option-card",
						style: {
							padding: "12px 14px",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 14,
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									alignItems: "baseline",
									gap: 10
								},
								children: [/* @__PURE__ */ _("span", {
									style: {
										fontSize: 28,
										fontWeight: 700,
										color: Q,
										lineHeight: 1
									},
									children: E.score
								}), /* @__PURE__ */ _("span", {
									style: {
										fontSize: 12,
										color: "var(--text-muted)"
									},
									children: "合规综合评分（满分100）"
								})]
							}),
							/* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 10,
									flexWrap: "wrap",
									fontSize: 12
								},
								children: [
									/* @__PURE__ */ v("span", {
										style: {
											color: "var(--success)",
											fontWeight: 600
										},
										children: [
											"通过",
											E.passCount,
											"项"
										]
									}),
									/* @__PURE__ */ v("span", {
										style: {
											color: "#b45309",
											fontWeight: 600
										},
										children: [
											"需关注",
											E.warnCount,
											"项"
										]
									}),
									/* @__PURE__ */ v("span", {
										style: {
											color: "var(--danger)",
											fontWeight: 600
										},
										children: [
											"未通过",
											E.failCount,
											"项"
										]
									}),
									E.pdfaDeclared ? /* @__PURE__ */ _("span", {
										style: {
											padding: "2px 8px",
											borderRadius: 999,
											backgroundColor: "rgba(5, 150, 105, 0.12)",
											color: "var(--success)",
											fontWeight: 600
										},
										children: E.pdfaDeclared
									}) : null
								]
							}),
							/* @__PURE__ */ _("div", {
								style: {
									width: "100%",
									height: 6,
									borderRadius: 999,
									backgroundColor: "var(--bg-surface)",
									overflow: "hidden"
								},
								children: /* @__PURE__ */ _("div", { style: {
									width: `${E.score}%`,
									height: "100%",
									backgroundColor: Q,
									borderRadius: 999,
									transition: "width 200ms ease"
								} })
							})
						]
					}),
					/* @__PURE__ */ v("div", {
						style: {
							display: "flex",
							flexDirection: "column",
							gap: 12,
							maxHeight: 340,
							overflowY: "auto",
							paddingRight: 2
						},
						children: [/* @__PURE__ */ _(M, {
							heading: "PDF/A 归档标准",
							items: E.pdfaChecks
						}), /* @__PURE__ */ _(M, {
							heading: "PDF/UA 无障碍规范",
							items: E.pdfuaChecks
						})]
					}),
					E.failCount > 0 || E.warnCount > 0 ? /* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							justifyContent: "flex-end"
						},
						children: /* @__PURE__ */ v("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							onClick: () => l("convert"),
							children: [/* @__PURE__ */ _(n, { size: 14 }), /* @__PURE__ */ _("span", { children: "前往转换为PDF/A归档版" })]
						})
					}) : null
				] }) : /* @__PURE__ */ _("div", {
					className: "tool-option-card",
					style: {
						padding: "24px 16px",
						textAlign: "center",
						fontSize: 13,
						color: "var(--text-muted)"
					},
					children: "点击右上角“重新校验”检查当前文档的PDF/A归档与PDF/UA无障碍合规状态。"
				})]
			}) : /* @__PURE__ */ v("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ v("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ _("span", { children: "目标归档标准" }), /* @__PURE__ */ v("div", {
							className: "tool-seg-group",
							children: [/* @__PURE__ */ _("button", {
								type: "button",
								className: `tool-seg-btn${O === "PDF/A-2b" ? " is-active" : ""}`,
								onClick: () => j("PDF/A-2b"),
								children: "PDF/A-2b（通用长期归档）"
							}), /* @__PURE__ */ _("button", {
								type: "button",
								className: `tool-seg-btn${O === "PDF/A-3b" ? " is-active" : ""}`,
								onClick: () => j("PDF/A-3b"),
								children: "PDF/A-3b（支持保留嵌入附件）"
							})]
						})]
					}),
					/* @__PURE__ */ v("div", {
						className: "tool-form-row",
						children: [/* @__PURE__ */ v("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ _("span", { children: "文档标题（可选）" }), /* @__PURE__ */ _("input", {
								type: "text",
								className: "tool-input",
								placeholder: "留空则沿用原文档标题或文件名",
								value: N,
								onChange: (e) => P(e.target.value)
							})]
						}), /* @__PURE__ */ v("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ _("span", { children: "作者（可选）" }), /* @__PURE__ */ _("input", {
								type: "text",
								className: "tool-input",
								placeholder: "输入文档作者或归档单位",
								value: F,
								onChange: (e) => I(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ v("div", {
						className: "tool-form-row",
						style: { alignItems: "flex-end" },
						children: [/* @__PURE__ */ v("label", {
							className: "tool-field",
							style: { maxWidth: 220 },
							children: [/* @__PURE__ */ _("span", { children: "文档主语言代码" }), /* @__PURE__ */ _("input", {
								type: "text",
								className: "tool-input",
								placeholder: "zh-CN",
								value: L,
								onChange: (e) => R(e.target.value)
							})]
						}), /* @__PURE__ */ _("div", {
							style: {
								display: "flex",
								gap: 6,
								flexWrap: "wrap",
								paddingBottom: 3
							},
							children: ["zh-CN", "en-US"].map((e) => /* @__PURE__ */ _("button", {
								type: "button",
								className: `hub-btn${L === e ? " hub-btn-primary" : ""}`,
								style: {
									height: 30,
									fontSize: 12,
									padding: "0 10px"
								},
								onClick: () => R(e),
								children: e === "zh-CN" ? "简体中文（zh-CN）" : "英文（en-US）"
							}, e))
						})]
					}),
					/* @__PURE__ */ _("div", {
						style: {
							display: "flex",
							gap: 8
						},
						children: /* @__PURE__ */ v("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: z,
							onClick: () => void Y(),
							children: [/* @__PURE__ */ _(n, { size: 14 }), /* @__PURE__ */ _("span", { children: z ? "正在生成归档版" : `一键转换为${O}` })]
						})
					}),
					V ? /* @__PURE__ */ _("div", {
						className: "tool-error-banner",
						children: V
					}) : null,
					U ? /* @__PURE__ */ v("div", {
						className: "tool-option-card",
						style: {
							padding: "12px 14px",
							display: "flex",
							flexDirection: "column",
							gap: 10,
							borderColor: "rgba(5, 150, 105, 0.35)"
						},
						children: [
							/* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ v("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6,
										color: "var(--success)",
										fontWeight: 600,
										fontSize: 13.5
									},
									children: [/* @__PURE__ */ _(r, { size: 16 }), /* @__PURE__ */ v("span", { children: [
										"已生成",
										U.target,
										"归档文件"
									] })]
								}), /* @__PURE__ */ v("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 8,
										fontSize: 12
									},
									children: [/* @__PURE__ */ v("span", {
										style: {
											padding: "2px 8px",
											borderRadius: 999,
											backgroundColor: "var(--accent-tint)",
											color: "var(--accent)",
											fontWeight: 600
										},
										children: ["转换引擎 ", U.engine]
									}), /* @__PURE__ */ v("span", {
										style: { color: "var(--text-muted)" },
										children: [
											x(U.originalSize),
											" 至 ",
											x(U.outputSize)
										]
									})]
								})]
							}),
							U.warnings.length > 0 ? /* @__PURE__ */ _("div", {
								style: {
									fontSize: 12,
									color: "#b45309",
									lineHeight: 1.5
								},
								children: U.warnings.join("；")
							}) : null,
							U.recheck ? /* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 8
								},
								children: [/* @__PURE__ */ v("div", {
									style: {
										fontSize: 12,
										fontWeight: 600,
										color: "var(--text-secondary)"
									},
									children: [
										"转换后复检结果（综合评分",
										U.recheck.score,
										"，通过",
										U.recheck.passCount,
										"项）"
									]
								}), /* @__PURE__ */ _(M, {
									heading: "PDF/A 归档复检",
									items: U.recheck.pdfaChecks,
									compact: !0
								})]
							}) : null,
							/* @__PURE__ */ v("div", {
								style: {
									display: "flex",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ v("button", {
									type: "button",
									className: "hub-btn hub-btn-primary",
									onClick: () => void X(),
									children: [/* @__PURE__ */ _(s, { size: 14 }), /* @__PURE__ */ _("span", { children: "另存为归档PDF" })]
								}), /* @__PURE__ */ v("button", {
									type: "button",
									className: "hub-btn",
									onClick: () => void Z(),
									children: [/* @__PURE__ */ _(i, { size: 14 }), /* @__PURE__ */ _("span", { children: "在新标签页打开" })]
								})]
							})
						]
					}) : null
				]
			}) : /* @__PURE__ */ _("div", {
				className: "tool-error-banner",
				children: "请先打开一份PDF文档后再进行归档合规体检与PDF/A转换。"
			}),
			G ? /* @__PURE__ */ _("div", {
				className: "tool-success-banner",
				children: G
			}) : null,
			/* @__PURE__ */ _("div", {
				className: "tool-modal-actions",
				children: /* @__PURE__ */ _("button", {
					type: "button",
					className: "hub-btn",
					onClick: t,
					children: "关闭"
				})
			})
		]
	});
}
var F = {
	name: y,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: `${y}.btn`,
			pluginId: y,
			order: 73,
			label: "PDF/A归档",
			placement: "ribbon",
			render: () => /* @__PURE__ */ _(N, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: b,
			pluginId: y,
			order: 73,
			title: "PDF/A长期归档转换与无障碍校验",
			summary: "校验PDF/A归档与PDF/UA无障碍规范，一键转换为标准PDF/A长期归档文件",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ _(a, { size: 16 }),
			render: (t) => /* @__PURE__ */ _(P, {
				ctx: e,
				onClose: t
			})
		});
	}
}, I = F, L = {
	id: "ext.pdfa-compliance",
	name: "PDF/A长期归档转换与无障碍校验",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "逐项检验PDF/A长期归档与PDF/UA无障碍规范并给出综合评分，支持一键转换为PDF/A-2b或PDF/A-3b归档版本并自动复检。",
	capabilities: [
		"按PDF/A归档与PDF/UA无障碍分组校验并评分",
		"一键转换为PDF/A-2b与PDF/A-3b归档文件",
		"支持写入标题作者语言元数据与转换后复检"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该插件的PDF/A归档转换与PDF/UA无障碍合规校验思路参考开源项目 iRedPaul/pdftopdfa 与 veraPDF/veraPDF-library 实现。",
	originUrl: "https://github.com/iRedPaul/pdftopdfa",
	source: "marketplace",
	plugin: F
};
export { L as default, L as manifest, I as plugin };
