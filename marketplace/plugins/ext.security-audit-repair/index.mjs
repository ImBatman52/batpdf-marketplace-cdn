// @batpdf-manifest {"id":"ext.security-audit-repair","name":"PDF安全体检与损坏修复","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"检测PDF内嵌脚本、自动动作、外链附件与假涂黑漏字并一键定位页码，支持离线修复损坏结构及按纯像素重建安全PDF。","capabilities":["检测脚本外链附件与假涂黑漏字并定位页码","离线修复损坏PDF交叉引用表与对象结构","按150至300DPI栅格化重建纯像素安全副本"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该插件的安全特征扫描、损坏修复与纯像素安全重建思路参考开源项目 DidierStevens/DidierStevensSuite（pdfid）、Rasmus-Riis/PDFRecon、ericmaddox/pdf-repair 与 freedomofpress/dangerzone 实现。","originUrl":"https://github.com/freedomofpress/dangerzone"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.AlertTriangle, n = e.CheckCircle2, r = e.ChevronDown, i = e.ChevronUp, a = e.ExternalLink, o = e.FileWarning, s = e.FolderOpen, c = e.Layers, l = e.RefreshCw, u = e.Save, d = e.ShieldAlert, f = e.ShieldCheck, p = e.Wrench, m = globalThis.__BATPDF_SDK__.React, h = m.useCallback, g = m.useEffect, _ = m.useRef, v = m.useState, y = m.useSyncExternalStore, b = globalThis.__BATPDF_SDK__.jsxRuntime, x = b.Fragment, S = b.jsx, C = b.jsxs, w = "ext.security-audit-repair", T = "ext.security-audit-repair.modal";
function E(e) {
	return !Number.isFinite(e) || e < 0 ? "0B" : e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function D(e) {
	return e.replace(/\.pdf$/i, "") || "文档";
}
function O(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function k(e, t, n = 0) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "number" && Number.isFinite(t)) return t;
		if (typeof t == "boolean") return +!!t;
		if (Array.isArray(t)) return t.length;
	}
	return n;
}
function A(e, t) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "string" && t.trim()) return t.trim();
	}
	return null;
}
function j(e, t) {
	for (let n of t) {
		let t = e[n];
		if (Array.isArray(t)) return t.map((e) => typeof e == "string" ? e.trim() : "").filter(Boolean);
	}
	return [];
}
function M(e) {
	let t = O(e), n = typeof t.x == "number" ? t.x : typeof t.left == "number" ? t.left : null, r = typeof t.y == "number" ? t.y : typeof t.top == "number" ? t.top : null, i = typeof t.width == "number" ? t.width : typeof t.w == "number" ? t.w : null, a = typeof t.height == "number" ? t.height : typeof t.h == "number" ? t.h : null;
	if (n !== null && r !== null && i !== null && a !== null) return {
		x: Math.max(0, Math.min(1, n)),
		y: Math.max(0, Math.min(1, r)),
		width: Math.max(0, Math.min(1, i)),
		height: Math.max(0, Math.min(1, a))
	};
}
function N(e, t) {
	if (typeof e != "string") return t;
	let n = e.trim().toLowerCase();
	return n === "high" || n === "danger" || n === "critical" || n === "severe" ? "high" : n === "medium" || n === "warn" || n === "warning" || n === "caution" || n === "moderate" ? "warn" : n === "low" || n === "safe" || n === "clean" || n === "ok" || n === "pass" ? "safe" : t;
}
function P(e, t) {
	let n = O(e), r = O(n.counts ?? n.keywords ?? n.metrics ?? n.indicatorsMap), i = {};
	if (Array.isArray(n.indicators)) for (let e of n.indicators) {
		let t = O(e), n = String(t.key ?? t.id ?? t.name ?? "").trim();
		if (!n) continue;
		let r = t.count ?? t.value ?? t.hits ?? t.present;
		r !== void 0 && (i[n] = r);
	}
	let a = {
		...i,
		...r,
		...n
	}, o = k(a, [
		"jsCount",
		"javascriptCount",
		"javascript",
		"js",
		"/JS",
		"/JavaScript"
	]), s = k(a, [
		"openActionCount",
		"openAction",
		"autoActionCount",
		"aaCount",
		"/OpenAction",
		"/AA"
	]), c = k(a, [
		"launchCount",
		"launch",
		"externalLaunchCount",
		"/Launch"
	]), l = k(a, [
		"embeddedFileCount",
		"embeddedFilesCount",
		"embeddedFiles",
		"attachmentCount",
		"attachments",
		"/EmbeddedFile"
	]), u = j(a, [
		"uriSamples",
		"externalLinks",
		"uris",
		"urls",
		"links"
	]), d = Math.max(u.length, k(a, [
		"uriCount",
		"externalLinkCount",
		"externalLinksCount",
		"linkCount",
		"/URI"
	])), f = k(a, [
		"incrementalUpdates",
		"incrementalUpdateCount",
		"revisions",
		"revisionCount",
		"eofCount"
	]), p = O(n.fonts ?? n.fontStats ?? n.fontInfo), m = k(p, [
		"total",
		"totalFonts",
		"count"
	], k(a, ["totalFonts", "fontCount"], -1)), h = k(p, [
		"embedded",
		"embeddedCount",
		"embeddedFonts"
	], k(a, ["embeddedFonts", "embeddedFontCount"], -1)), g = k(p, [
		"unembedded",
		"unembeddedCount",
		"missingCount",
		"unembeddedFonts"
	], k(a, ["unembeddedFonts", "unembeddedFontCount"], m >= 0 && h >= 0 ? Math.max(0, m - h) : -1)), _ = typeof n.fontsEmbedded == "boolean" ? n.fontsEmbedded : typeof p.allEmbedded == "boolean" ? p.allEmbedded : g === 0, v = "未检测到字体记录", y = "文档可能为纯图像页或未声明字体对象", b = "ok";
	if (m > 0) {
		let e = h >= 0 ? h : Math.max(0, m - Math.max(0, g)), t = g >= 0 ? g : Math.max(0, m - e);
		v = t === 0 ? `全部嵌入（共${m}种）` : `未嵌入${t}种（共${m}种）`, y = t === 0 ? `已嵌入${e}种字体，跨设备打开不易出现乱码` : `已嵌入${e}种字体，其余${t}种依赖本机系统字体`, b = t > 0 ? "warn" : "ok";
	} else typeof n.fontsEmbedded == "boolean" && (v = _ ? "已全部嵌入" : "存在未嵌入字体", y = _ ? "字体子集已随文档保存" : "部分字体未嵌入文档", b = _ ? "ok" : "warn");
	let x = (Array.isArray(n.redactionLeaks) ? n.redactionLeaks : Array.isArray(n.fakeRedactions) ? n.fakeRedactions : Array.isArray(n.leakedRedactions) ? n.leakedRedactions : Array.isArray(n.leaks) ? n.leaks : []).map((e, t) => {
		let n = O(e), r = n.pageNumber ?? n.page ?? n.pageIndex, i = typeof r == "number" && Number.isFinite(r) ? Math.max(1, Math.round(r)) : 1, a = A(n, [
			"leakedText",
			"text",
			"snippet",
			"sampleText",
			"sample",
			"content"
		]) || "深色遮罩区域下仍存在可复制字符";
		return {
			id: String(n.id || `leak_${i}_${t}`),
			pageNumber: i,
			leakedText: a,
			rect: M(n.rect ?? n.bbox)
		};
	}).filter((e) => e.pageNumber >= 1), S = [
		{
			key: "javascript",
			label: "内嵌JavaScript",
			valueText: o > 0 ? `检出${o}处` : "未检出",
			detail: o > 0 ? "文档包含可执行脚本对象，建议来源不明时使用像素清洗重建" : "未发现脚本动作字典",
			severity: o > 0 ? "danger" : "ok"
		},
		{
			key: "openAction",
			label: "OpenAction自动动作",
			valueText: s > 0 ? `检出${s}处` : "未检出",
			detail: s > 0 ? "打开或翻页时声明了自动触发行为，请核对来源" : "未发现打开时自动触发动作",
			severity: s > 0 ? "warn" : "ok"
		},
		{
			key: "launch",
			label: "外部启动命令",
			valueText: c > 0 ? `检出${c}处` : "未检出",
			detail: c > 0 ? "文档含外部程序启动指令，存在较高执行风险" : "未发现外部命令调用指令",
			severity: c > 0 ? "danger" : "ok"
		},
		{
			key: "embeddedFiles",
			label: "内嵌附件",
			valueText: l > 0 ? `共${l}个` : "无附件",
			detail: l > 0 ? "文档内部封装了附件流，外发前请确认是否需要剥离" : "未检测到内嵌附件文件",
			severity: l > 0 ? "warn" : "ok"
		},
		{
			key: "uri",
			label: "外链URI",
			valueText: d > 0 ? `共${d}条` : "无外链",
			detail: d > 0 ? "文档包含外部网页或协议链接，点击前请确认域名可信" : "未发现外部URI跳转链接",
			severity: d > 0 ? "warn" : "ok",
			samples: u.slice(0, 12)
		},
		{
			key: "incremental",
			label: "增量修改次数",
			valueText: f > 1 ? `${f}次增量写入` : "单次完整写入",
			detail: f > 1 ? "多次增量保存可能在历史对象流中保留修改前的旧版本数据" : "未发现多次叠加的历史增量段",
			severity: f > 2 ? "warn" : "ok"
		},
		{
			key: "fonts",
			label: "字体嵌入情况",
			valueText: v,
			detail: y,
			severity: b
		}
	], C = "safe";
	o > 0 || c > 0 || x.length > 0 ? C = "high" : (s > 0 || l > 0 || d > 0 || b === "warn" || f > 2) && (C = "warn");
	let w = N(n.riskLevel ?? n.risk ?? n.level, C), T = n.pageCount ?? n.pages, E = typeof T == "number" && Number.isFinite(T) ? T : t, D = A(n, ["pdfVersion", "version"]), P = !!(n.encrypted ?? n.isEncrypted);
	return {
		riskLevel: w,
		summaryText: A(n, ["summary", "message"]) || (w === "high" ? "检测到脚本、外部启动命令或假涂黑漏字等高风险特征，建议先排查或执行像素清洗。" : w === "warn" ? "未检出高危执行脚本，但存在外链、附件、自动动作或未嵌入字体等需留意项。" : "未检出脚本、外部命令或假涂黑漏字，文档结构与安全指标正常。"),
		pageCount: E,
		pdfVersion: D,
		encrypted: P,
		indicators: S,
		redactionLeaks: x
	};
}
async function F(e, t, n) {
	return e.host.runPythonPdfTool({
		action: "audit-security-repair",
		inputBytes: t,
		options: n
	});
}
function ee({ level: e }) {
	return e === "high" ? /* @__PURE__ */ C("span", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 5,
			padding: "4px 10px",
			borderRadius: 999,
			fontSize: 12.5,
			fontWeight: 600,
			backgroundColor: "rgba(220, 38, 38, 0.12)",
			color: "var(--danger)"
		},
		children: [/* @__PURE__ */ S(d, { size: 14 }), /* @__PURE__ */ S("span", { children: "存在高危项" })]
	}) : e === "warn" ? /* @__PURE__ */ C("span", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 5,
			padding: "4px 10px",
			borderRadius: 999,
			fontSize: 12.5,
			fontWeight: 600,
			backgroundColor: "rgba(217, 119, 6, 0.14)",
			color: "#b45309"
		},
		children: [/* @__PURE__ */ S(t, { size: 14 }), /* @__PURE__ */ S("span", { children: "需留意" })]
	}) : /* @__PURE__ */ C("span", {
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 5,
			padding: "4px 10px",
			borderRadius: 999,
			fontSize: 12.5,
			fontWeight: 600,
			backgroundColor: "rgba(5, 150, 105, 0.12)",
			color: "var(--success)"
		},
		children: [/* @__PURE__ */ S(f, { size: 14 }), /* @__PURE__ */ S("span", { children: "安全" })]
	});
}
function te({ severity: e, text: t }) {
	let n = e === "danger" ? {
		bg: "rgba(220, 38, 38, 0.12)",
		fg: "var(--danger)"
	} : e === "warn" ? {
		bg: "rgba(217, 119, 6, 0.14)",
		fg: "#b45309"
	} : {
		bg: "rgba(5, 150, 105, 0.11)",
		fg: "var(--success)"
	};
	return /* @__PURE__ */ S("span", {
		style: {
			fontSize: 11.5,
			fontWeight: 600,
			padding: "2px 8px",
			borderRadius: 999,
			backgroundColor: n.bg,
			color: n.fg,
			whiteSpace: "nowrap"
		},
		children: t
	});
}
function I({ ctx: e }) {
	let t = y((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === T;
	return /* @__PURE__ */ C("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "检测PDF安全风险与假涂黑漏字，修复损坏文件并支持纯像素重建",
		onClick: () => e.slots.openToolModal(t ? null : T),
		children: [/* @__PURE__ */ S(f, { size: 15 }), /* @__PURE__ */ S("span", { children: "安全体检" })]
	});
}
function L({ ctx: e, onClose: t }) {
	let d = y((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [m, b] = v(d.isOpen ? "audit" : "repair"), [w, T] = v(d.isOpen ? "current" : "picked"), [k, j] = v(null), [M, N] = v(!1), [I, L] = v(null), [R, z] = v(null), [B, ne] = v(!1), [V, H] = v(!1), [U, W] = v(null), [G, K] = v(null), [q, re] = v(200), [ie, ae] = v(!1), [oe, J] = v(null), [Y, X] = v(null), [se, Z] = v(null), ce = _(""), le = _(""), Q = (() => {
		if (w === "current" && d.isOpen) {
			let t = e.document.getRawBytes();
			if (t) return {
				name: d.fileName || "当前文档.pdf",
				bytes: t,
				pageCount: d.pageCount,
				isCurrentDoc: !0
			};
		}
		return k ? {
			name: k.name,
			bytes: k.bytes,
			pageCount: null,
			isCurrentDoc: !1
		} : null;
	})(), ue = async () => {
		L(null), W(null), J(null), Z(null);
		let t = (await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择需要体检或修复的PDF文件"
		}))[0];
		t && (j({
			name: t.name,
			bytes: t.bytes
		}), T("picked"), z(null), K(null), X(null));
	}, $ = h(async () => {
		if (!Q) L("请先打开PDF文档或从本机选择文件");
		else if (!e.host.isElectron) L("安全体检与假涂黑复检依赖本机Python 3.10+引擎，请在桌面客户端中运行。");
		else {
			N(!0), L(null), Z(null);
			try {
				let t = await F(e, Q.bytes, { mode: "audit" });
				if (!t.ok) {
					L(t.error || "PDF安全体检执行失败");
					return;
				}
				z(P(t.data, Q.pageCount));
			} catch (e) {
				L(e instanceof Error ? e.message : "PDF安全体检发生异常");
			} finally {
				N(!1);
			}
		}
	}, [Q, e]);
	g(() => {
		if (w !== "current" || !d.isOpen) return;
		let e = `current:${d.fingerprint}`;
		ce.current !== e && (ce.current = e, z(null), K(null), X(null)), m === "audit" && le.current !== e && (le.current = e, $());
	}, [
		m,
		w,
		d.isOpen,
		d.fingerprint,
		$
	]);
	let de = async (n) => {
		Q?.isCurrentDoc ? (e.document.goToPage(n.pageNumber, n.rect?.y, { centerIfNeeded: !0 }), t()) : Q && (await e.document.openFromBytes(Q.bytes, Q.name, null, {
			preservePage: n.pageNumber,
			activate: !0,
			recordRecent: !1
		}), t());
	}, fe = async () => {
		if (!Q) W("请先选择待修复的PDF文件或切换到当前打开文档");
		else if (!e.host.isElectron) W("损坏PDF修复依赖本机Python 3.10+引擎，请在桌面客户端中运行。");
		else {
			H(!0), W(null), K(null), Z(null);
			try {
				let t = await F(e, Q.bytes, { mode: "repair" });
				if (!t.ok || !t.outputBytes) {
					W(t.error || "未能完成该PDF的结构修复");
					return;
				}
				let n = O(t.data), r = n.pageCount ?? n.pages, i = n.notes ?? n.actions ?? n.warnings, a = Array.isArray(i) ? i.map((e) => String(e || "").trim()).filter(Boolean) : [], o = typeof n.message == "string" ? n.message.trim() : "";
				o && !a.includes(o) && a.unshift(o);
				let s = `${D(Q.name)}_修复版.pdf`;
				K({
					bytes: t.outputBytes,
					fileName: s,
					originalSize: typeof n.originalSize == "number" ? n.originalSize : Q.bytes.byteLength,
					repairedSize: typeof n.repairedSize == "number" ? n.repairedSize : t.outputBytes.byteLength,
					pageCount: typeof r == "number" && Number.isFinite(r) ? r : null,
					engine: A(n, [
						"engine",
						"method",
						"tool"
					]),
					notes: a
				});
			} catch (e) {
				W(e instanceof Error ? e.message : "PDF修复过程出现异常");
			} finally {
				H(!1);
			}
		}
	}, pe = async () => {
		if (!Q) J("请先打开PDF文档或从本机选择文件");
		else if (!e.host.isElectron) J("像素清洗重建依赖本机Python 3.10+引擎，请在桌面客户端中运行。");
		else {
			ae(!0), J(null), X(null), Z(null);
			try {
				let t = await F(e, Q.bytes, {
					mode: "dangerzone-sanitize",
					dpi: q
				});
				if (!t.ok || !t.outputBytes) {
					J(t.error || "像素清洗重建失败");
					return;
				}
				let n = O(t.data), r = n.pageCount ?? n.pages, i = `${D(Q.name)}_像素安全版.pdf`;
				X({
					bytes: t.outputBytes,
					fileName: i,
					originalSize: Q.bytes.byteLength,
					outputSize: t.outputBytes.byteLength,
					pageCount: typeof r == "number" && Number.isFinite(r) ? r : Q.pageCount,
					dpi: q
				});
			} catch (e) {
				J(e instanceof Error ? e.message : "像素清洗重建出现异常");
			} finally {
				ae(!1);
			}
		}
	}, me = async (n, r) => {
		await e.document.openFromBytes(n, r, null, {
			activate: !0,
			recordRecent: !1,
			markDirty: !0
		}), t();
	}, he = async (t, n) => {
		await e.host.savePdfBytes(n, t) && Z(`已保存文件 ${n}`);
	};
	return /* @__PURE__ */ C("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ S("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: /* @__PURE__ */ C("div", {
					className: "tool-seg-group",
					children: [
						/* @__PURE__ */ S("button", {
							type: "button",
							className: `tool-seg-btn${m === "audit" ? " is-active" : ""}`,
							onClick: () => {
								b("audit"), Z(null);
							},
							children: "安全体检与涂黑漏字复检"
						}),
						/* @__PURE__ */ S("button", {
							type: "button",
							className: `tool-seg-btn${m === "repair" ? " is-active" : ""}`,
							onClick: () => {
								b("repair"), Z(null);
							},
							children: "损坏PDF修复"
						}),
						/* @__PURE__ */ S("button", {
							type: "button",
							className: `tool-seg-btn${m === "sanitize" ? " is-active" : ""}`,
							onClick: () => {
								b("sanitize"), Z(null);
							},
							children: "像素清洗（安全重建）"
						})
					]
				})
			}),
			/* @__PURE__ */ C("div", {
				className: "tool-option-card",
				style: {
					padding: "10px 12px",
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ C("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						minWidth: 0,
						flex: 1
					},
					children: [/* @__PURE__ */ S(o, {
						size: 16,
						style: {
							color: "var(--text-secondary)",
							flexShrink: 0
						}
					}), /* @__PURE__ */ C("div", {
						style: { minWidth: 0 },
						children: [/* @__PURE__ */ S("div", {
							style: {
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)",
								whiteSpace: "nowrap",
								overflow: "hidden",
								textOverflow: "ellipsis"
							},
							title: Q?.name || "尚未选择PDF文件",
							children: Q ? Q.name : "尚未选择PDF文件"
						}), /* @__PURE__ */ S("div", {
							style: {
								fontSize: 11.5,
								color: "var(--text-muted)"
							},
							children: Q ? `${Q.isCurrentDoc ? "当前打开文档" : "本机磁盘文件"}，体积${E(Q.bytes.byteLength)}${Q.pageCount ? `，共${Q.pageCount}页` : ""}` : "可直接选取无法正常打开的损坏PDF进行离线修复"
						})]
					})]
				}), /* @__PURE__ */ C("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 6,
						flexWrap: "wrap"
					},
					children: [d.isOpen ? /* @__PURE__ */ S("button", {
						type: "button",
						className: `hub-btn${w === "current" ? " hub-btn-primary" : ""}`,
						style: {
							height: 28,
							fontSize: 12,
							padding: "0 10px"
						},
						onClick: () => {
							T("current"), z(null), K(null), X(null);
						},
						children: "当前文档"
					}) : null, /* @__PURE__ */ C("button", {
						type: "button",
						className: "hub-btn",
						style: {
							height: 28,
							fontSize: 12,
							padding: "0 10px"
						},
						onClick: () => void ue(),
						children: [/* @__PURE__ */ S(s, { size: 13 }), /* @__PURE__ */ S("span", { children: "选择本地PDF" })]
					})]
				})]
			}),
			m === "audit" ? /* @__PURE__ */ C("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ C("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8
						},
						children: [/* @__PURE__ */ S("span", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)"
							},
							children: "检查脚本动作、外链附件、增量历史、字体嵌入以及假涂黑遮罩下的残留文本"
						}), /* @__PURE__ */ C("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							style: {
								height: 30,
								fontSize: 12.5
							},
							disabled: M || !Q,
							onClick: () => void $(),
							children: [/* @__PURE__ */ S(l, { size: 13 }), /* @__PURE__ */ S("span", { children: M ? "正在检测" : R ? "重新体检" : "开始体检" })]
						})]
					}),
					I ? /* @__PURE__ */ S("div", {
						className: "tool-error-banner",
						children: I
					}) : null,
					M ? /* @__PURE__ */ S("div", {
						className: "tool-option-card",
						style: {
							padding: "24px 16px",
							textAlign: "center",
							color: "var(--text-secondary)",
							fontSize: 13
						},
						children: "正在解析PDF交叉引用表、动作对象与深色色块底层文本"
					}) : R ? /* @__PURE__ */ C(x, { children: [
						/* @__PURE__ */ C("div", {
							className: "tool-option-card",
							style: {
								padding: "12px 14px",
								display: "flex",
								flexDirection: "column",
								gap: 8
							},
							children: [/* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ S(ee, { level: R.riskLevel }), /* @__PURE__ */ C("div", {
									style: {
										display: "flex",
										gap: 10,
										fontSize: 12,
										color: "var(--text-muted)"
									},
									children: [
										R.pdfVersion ? /* @__PURE__ */ C("span", { children: ["PDF ", R.pdfVersion] }) : null,
										R.pageCount === null ? null : /* @__PURE__ */ C("span", { children: [
											"共",
											R.pageCount,
											"页"
										] }),
										/* @__PURE__ */ S("span", { children: R.encrypted ? "已加密" : "未加密" })
									]
								})]
							}), /* @__PURE__ */ S("div", {
								style: {
									fontSize: 12.5,
									lineHeight: 1.55,
									color: "var(--text-secondary)"
								},
								children: R.summaryText
							})]
						}),
						/* @__PURE__ */ S("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 6,
								maxHeight: 240,
								overflowY: "auto",
								paddingRight: 2
							},
							children: R.indicators.map((e) => /* @__PURE__ */ C("div", {
								className: "tool-option-card",
								style: {
									padding: "9px 12px",
									display: "flex",
									flexDirection: "column",
									gap: 4
								},
								children: [
									/* @__PURE__ */ C("div", {
										style: {
											display: "flex",
											alignItems: "center",
											justifyContent: "space-between",
											gap: 8
										},
										children: [/* @__PURE__ */ S("span", {
											style: {
												fontSize: 13,
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: e.label
										}), /* @__PURE__ */ C("div", {
											style: {
												display: "inline-flex",
												alignItems: "center",
												gap: 6
											},
											children: [/* @__PURE__ */ S(te, {
												severity: e.severity,
												text: e.valueText
											}), e.samples && e.samples.length > 0 ? /* @__PURE__ */ S("button", {
												type: "button",
												className: "icon-btn-sm",
												title: B ? "收起外链列表" : "展开外链列表",
												onClick: () => ne((e) => !e),
												children: S(B ? i : r, { size: 13 })
											}) : null]
										})]
									}),
									/* @__PURE__ */ S("div", {
										style: {
											fontSize: 12,
											color: "var(--text-muted)",
											lineHeight: 1.45
										},
										children: e.detail
									}),
									e.samples && e.samples.length > 0 && B ? /* @__PURE__ */ S("div", {
										style: {
											marginTop: 4,
											padding: "6px 8px",
											borderRadius: 6,
											backgroundColor: "var(--bg-surface)",
											border: "1px solid var(--border-subtle)",
											display: "flex",
											flexDirection: "column",
											gap: 3,
											fontSize: 11.5,
											fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
											color: "var(--text-secondary)",
											wordBreak: "break-all"
										},
										children: e.samples.map((e, t) => /* @__PURE__ */ S("div", { children: e }, `${e}_${t}`))
									}) : null
								]
							}, e.key))
						}),
						/* @__PURE__ */ C("div", {
							className: "tool-option-card",
							style: {
								padding: "11px 12px",
								display: "flex",
								flexDirection: "column",
								gap: 8,
								borderColor: R.redactionLeaks.length > 0 ? "rgba(220, 38, 38, 0.35)" : "var(--border-subtle)"
							},
							children: [/* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 8
								},
								children: [/* @__PURE__ */ S("span", {
									style: {
										fontSize: 13,
										fontWeight: 600,
										color: "var(--text-primary)"
									},
									children: "假涂黑漏字排查"
								}), /* @__PURE__ */ S(te, {
									severity: R.redactionLeaks.length > 0 ? "danger" : "ok",
									text: R.redactionLeaks.length > 0 ? `发现${R.redactionLeaks.length}处疑似漏字` : "未发现漏字"
								})]
							}), R.redactionLeaks.length === 0 ? /* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									fontSize: 12,
									color: "var(--text-secondary)"
								},
								children: [/* @__PURE__ */ S(n, {
									size: 14,
									style: {
										color: "var(--success)",
										flexShrink: 0
									}
								}), /* @__PURE__ */ S("span", { children: "未检测到深色矩形遮罩下残留的可选中或可复制文字。" })]
							}) : /* @__PURE__ */ S("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6,
									maxHeight: 160,
									overflowY: "auto"
								},
								children: R.redactionLeaks.map((e) => /* @__PURE__ */ C("div", {
									style: {
										padding: "8px 10px",
										borderRadius: 6,
										backgroundColor: "var(--bg-surface)",
										border: "1px solid var(--border-subtle)",
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 10
									},
									children: [/* @__PURE__ */ C("div", {
										style: {
											minWidth: 0,
											flex: 1
										},
										children: [/* @__PURE__ */ C("div", {
											style: {
												fontSize: 11.5,
												fontWeight: 600,
												color: "var(--danger)"
											},
											children: [
												"第",
												e.pageNumber,
												"页"
											]
										}), /* @__PURE__ */ S("div", {
											style: {
												fontSize: 12,
												color: "var(--text-primary)",
												fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
												whiteSpace: "nowrap",
												overflow: "hidden",
												textOverflow: "ellipsis"
											},
											title: e.leakedText,
											children: e.leakedText
										})]
									}), /* @__PURE__ */ C("button", {
										type: "button",
										className: "hub-btn",
										style: {
											height: 26,
											fontSize: 11.5,
											padding: "0 9px",
											flexShrink: 0
										},
										onClick: () => void de(e),
										children: [/* @__PURE__ */ S(a, { size: 12 }), /* @__PURE__ */ C("span", { children: [
											"跳转第",
											e.pageNumber,
											"页"
										] })]
									})]
								}, e.id))
							})]
						})
					] }) : /* @__PURE__ */ S("div", {
						className: "tool-option-card",
						style: {
							padding: "24px 16px",
							textAlign: "center",
							color: "var(--text-muted)",
							fontSize: 13
						},
						children: "点击右上角“开始体检”检查当前文档的安全指标与假涂黑残留文本。"
					})
				]
			}) : m === "repair" ? /* @__PURE__ */ C("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ S("div", {
						style: {
							fontSize: 12.5,
							lineHeight: 1.55,
							color: "var(--text-secondary)"
						},
						children: "尝试重建受损的交叉引用表、对象流与文件尾标，可修复因传输中断或生成异常导致无法打开的PDF文件。"
					}),
					/* @__PURE__ */ C("div", {
						style: {
							display: "flex",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ C("button", {
							type: "button",
							className: "hub-btn",
							disabled: V,
							onClick: () => void ue(),
							children: [/* @__PURE__ */ S(s, { size: 14 }), /* @__PURE__ */ S("span", { children: "选择损坏的PDF文件" })]
						}), /* @__PURE__ */ C("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: V || !Q,
							onClick: () => void fe(),
							children: [/* @__PURE__ */ S(p, { size: 14 }), /* @__PURE__ */ S("span", { children: V ? "正在修复结构" : "开始结构修复" })]
						})]
					}),
					U ? /* @__PURE__ */ S("div", {
						className: "tool-error-banner",
						children: U
					}) : null,
					G ? /* @__PURE__ */ C("div", {
						className: "tool-option-card",
						style: {
							padding: "14px",
							display: "flex",
							flexDirection: "column",
							gap: 10,
							borderColor: "rgba(5, 150, 105, 0.35)"
						},
						children: [
							/* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									color: "var(--success)",
									fontWeight: 600,
									fontSize: 13.5
								},
								children: [/* @__PURE__ */ S(n, { size: 16 }), /* @__PURE__ */ S("span", { children: "PDF结构修复完成" })]
							}),
							/* @__PURE__ */ C("div", {
								style: {
									display: "grid",
									gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
									gap: 8
								},
								children: [
									/* @__PURE__ */ C("div", {
										style: {
											padding: "8px 10px",
											borderRadius: 6,
											backgroundColor: "var(--bg-surface)",
											border: "1px solid var(--border-subtle)"
										},
										children: [/* @__PURE__ */ S("div", {
											style: {
												fontSize: 11.5,
												color: "var(--text-muted)"
											},
											children: "原始体积"
										}), /* @__PURE__ */ S("div", {
											style: {
												fontSize: 14,
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: E(G.originalSize)
										})]
									}),
									/* @__PURE__ */ C("div", {
										style: {
											padding: "8px 10px",
											borderRadius: 6,
											backgroundColor: "var(--bg-surface)",
											border: "1px solid var(--border-subtle)"
										},
										children: [/* @__PURE__ */ S("div", {
											style: {
												fontSize: 11.5,
												color: "var(--text-muted)"
											},
											children: "修复后体积"
										}), /* @__PURE__ */ S("div", {
											style: {
												fontSize: 14,
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: E(G.repairedSize)
										})]
									}),
									/* @__PURE__ */ C("div", {
										style: {
											padding: "8px 10px",
											borderRadius: 6,
											backgroundColor: "var(--bg-surface)",
											border: "1px solid var(--border-subtle)"
										},
										children: [/* @__PURE__ */ S("div", {
											style: {
												fontSize: 11.5,
												color: "var(--text-muted)"
											},
											children: "可恢复页数"
										}), /* @__PURE__ */ S("div", {
											style: {
												fontSize: 14,
												fontWeight: 600,
												color: "var(--text-primary)"
											},
											children: G.pageCount === null ? "已恢复" : `共${G.pageCount}页`
										})]
									})
								]
							}),
							G.engine ? /* @__PURE__ */ C("div", {
								style: {
									fontSize: 12,
									color: "var(--text-muted)"
								},
								children: ["修复引擎为 ", G.engine]
							}) : null,
							G.notes.length > 0 ? /* @__PURE__ */ S("div", {
								style: {
									fontSize: 12,
									color: "var(--text-secondary)",
									lineHeight: 1.5
								},
								children: G.notes.join("；")
							}) : null,
							/* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ C("button", {
									type: "button",
									className: "hub-btn hub-btn-primary",
									onClick: () => void me(G.bytes, G.fileName),
									children: [/* @__PURE__ */ S(a, { size: 14 }), /* @__PURE__ */ S("span", { children: "在新标签页打开修复版" })]
								}), /* @__PURE__ */ C("button", {
									type: "button",
									className: "hub-btn",
									onClick: () => void he(G.bytes, G.fileName),
									children: [/* @__PURE__ */ S(u, { size: 14 }), /* @__PURE__ */ S("span", { children: "另存修复副本" })]
								})]
							})
						]
					}) : null
				]
			}) : /* @__PURE__ */ C("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ S("div", {
						style: {
							fontSize: 12.5,
							lineHeight: 1.55,
							color: "var(--text-secondary)"
						},
						children: "将每页栅格化为平面RGB像素后重新封装为干净PDF，移除内嵌脚本、宏、外链、附件与隐藏图层，适合处理来源不可信的外部文件。"
					}),
					/* @__PURE__ */ C("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ S("span", { children: "重建清晰度（DPI）" }), /* @__PURE__ */ S("div", {
							className: "tool-seg-group",
							children: [
								150,
								200,
								300
							].map((e) => /* @__PURE__ */ S("button", {
								type: "button",
								className: `tool-seg-btn${q === e ? " is-active" : ""}`,
								onClick: () => re(e),
								children: e === 150 ? "150DPI（体积轻巧）" : e === 200 ? "200DPI（清晰均衡）" : "300DPI（高清打印）"
							}, e))
						})]
					}),
					/* @__PURE__ */ S("div", {
						style: {
							display: "flex",
							gap: 8
						},
						children: /* @__PURE__ */ C("button", {
							type: "button",
							className: "hub-btn hub-btn-primary",
							disabled: ie || !Q,
							onClick: () => void pe(),
							children: [/* @__PURE__ */ S(c, { size: 14 }), /* @__PURE__ */ S("span", { children: ie ? "正在逐页像素重建" : "执行像素清洗重建" })]
						})
					}),
					oe ? /* @__PURE__ */ S("div", {
						className: "tool-error-banner",
						children: oe
					}) : null,
					Y ? /* @__PURE__ */ C("div", {
						className: "tool-option-card",
						style: {
							padding: "14px",
							display: "flex",
							flexDirection: "column",
							gap: 10,
							borderColor: "rgba(5, 150, 105, 0.35)"
						},
						children: [
							/* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									color: "var(--success)",
									fontWeight: 600,
									fontSize: 13.5
								},
								children: [/* @__PURE__ */ S(f, { size: 16 }), /* @__PURE__ */ S("span", { children: "纯像素安全PDF已生成" })]
							}),
							/* @__PURE__ */ C("div", {
								style: {
									fontSize: 12.5,
									color: "var(--text-secondary)"
								},
								children: [
									"输出清晰度为",
									Y.dpi,
									"DPI，体积从",
									E(Y.originalSize),
									"变为",
									E(Y.outputSize),
									Y.pageCount ? `，共${Y.pageCount}页` : "",
									"。"
								]
							}),
							/* @__PURE__ */ C("div", {
								style: {
									display: "flex",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ C("button", {
									type: "button",
									className: "hub-btn hub-btn-primary",
									onClick: () => void me(Y.bytes, Y.fileName),
									children: [/* @__PURE__ */ S(a, { size: 14 }), /* @__PURE__ */ S("span", { children: "在新标签页打开安全版" })]
								}), /* @__PURE__ */ C("button", {
									type: "button",
									className: "hub-btn",
									onClick: () => void he(Y.bytes, Y.fileName),
									children: [/* @__PURE__ */ S(u, { size: 14 }), /* @__PURE__ */ S("span", { children: "另存安全副本" })]
								})]
							})
						]
					}) : null
				]
			}),
			se ? /* @__PURE__ */ S("div", {
				className: "tool-success-banner",
				children: se
			}) : null,
			/* @__PURE__ */ S("div", {
				className: "tool-modal-actions",
				children: /* @__PURE__ */ S("button", {
					type: "button",
					className: "hub-btn",
					onClick: t,
					children: "关闭"
				})
			})
		]
	});
}
var R = {
	name: w,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: `${w}.btn`,
			pluginId: w,
			order: 72,
			label: "安全体检",
			placement: "ribbon",
			render: () => /* @__PURE__ */ S(I, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: T,
			pluginId: w,
			order: 72,
			title: "PDF安全体检与损坏修复",
			summary: "检测脚本外链与假涂黑漏字，修复损坏结构，并支持纯像素安全重建",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ S(f, { size: 16 }),
			render: (t) => /* @__PURE__ */ S(L, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: `${w}.ctx-open`,
			pluginId: w,
			group: "plugin",
			order: 72,
			scopes: ["page", "thumbnail"],
			label: "安全体检与涂黑漏字复检",
			onSelect: () => {
				e.slots.openToolModal(T);
			}
		});
	}
}, z = R, B = {
	id: "ext.security-audit-repair",
	name: "PDF安全体检与损坏修复",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "检测PDF内嵌脚本、自动动作、外链附件与假涂黑漏字并一键定位页码，支持离线修复损坏结构及按纯像素重建安全PDF。",
	capabilities: [
		"检测脚本外链附件与假涂黑漏字并定位页码",
		"离线修复损坏PDF交叉引用表与对象结构",
		"按150至300DPI栅格化重建纯像素安全副本"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该插件的安全特征扫描、损坏修复与纯像素安全重建思路参考开源项目 DidierStevens/DidierStevensSuite（pdfid）、Rasmus-Riis/PDFRecon、ericmaddox/pdf-repair 与 freedomofpress/dangerzone 实现。",
	originUrl: "https://github.com/freedomofpress/dangerzone",
	source: "marketplace",
	plugin: R
};
export { B as default, B as manifest, z as plugin };
