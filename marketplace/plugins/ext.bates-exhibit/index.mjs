// @batpdf-manifest {"id":"ext.bates-exhibit","name":"法务Bates连续编号与证据册汇编","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"按自定义顺序汇编多份PDF证据，连续加盖可配置格式的Bates编号，自动生成可点击跳转的证据目录总表、书签与CSV对照表。","capabilities":["多份PDF证据排序编目与Bates编号实时预览","支持5种盖印位置与字号边距颜色自定义","生成带跳转链接的首页目录总表与CSV对照表"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"],"originNote":"该插件的法务Bates连续编号与证据册汇编工作流参考开源项目 wikkiewikkie/Marisol 改编实现。","originUrl":"https://github.com/wikkiewikkie/Marisol"}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowDown, n = e.ArrowUp, r = e.CheckCircle2, i = e.Download, a = e.ExternalLink, o = e.FilePlus2, s = e.FolderOpen, c = e.Save, l = e.Scale, u = e.Stamp, d = e.Trash2, f = globalThis.__BATPDF_SDK__.pdfLib.PDFDocument, p = globalThis.__BATPDF_SDK__.React, m = p.useMemo, h = p.useState, g = p.useSyncExternalStore, _ = globalThis.__BATPDF_SDK__.jsxRuntime, v = _.jsx, y = _.jsxs, b = "ext.bates-exhibit", x = "ext.bates-exhibit.modal", S = [
	{
		value: "bottom-right",
		label: "右下角"
	},
	{
		value: "bottom-left",
		label: "左下角"
	},
	{
		value: "bottom-center",
		label: "底部居中"
	},
	{
		value: "top-right",
		label: "右上角"
	},
	{
		value: "top-left",
		label: "左上角"
	}
], C = [
	{
		hex: "#1D4ED8",
		label: "法务蓝"
	},
	{
		hex: "#B91C1C",
		label: "印章红"
	},
	{
		hex: "#111827",
		label: "纯黑"
	},
	{
		hex: "#475569",
		label: "炭灰"
	}
];
function w(e) {
	return !Number.isFinite(e) || e < 0 ? "0B" : e < 1024 ? `${e}B` : e < 1048576 ? `${(e / 1024).toFixed(1)}KB` : `${(e / 1048576).toFixed(2)}MB`;
}
function T(e) {
	return e.replace(/\.pdf$/i, "") || "证据文档";
}
function E(e, t, n, r) {
	return `${e}${String(Math.max(0, Math.round(t))).padStart(Math.max(1, Math.min(10, Math.round(n))), "0")}${r}`;
}
function ee(e) {
	let t = 32768, n = [];
	for (let r = 0; r < e.length; r += t) {
		let i = e.subarray(r, Math.min(r + t, e.length)), a = "";
		for (let e = 0; e < i.length; e++) a += String.fromCharCode(i[e]);
		n.push(a);
	}
	return btoa(n.join(""));
}
async function te(e) {
	try {
		return (await f.load(e, {
			ignoreEncryption: !0,
			updateMetadata: !1
		})).getPageCount();
	} catch {
		return null;
	}
}
function D(e) {
	return e && typeof e == "object" && !Array.isArray(e) ? e : {};
}
function O(e, t) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "string" && t.trim()) return t.trim();
	}
	return null;
}
function k(e, t) {
	for (let n of t) {
		let t = e[n];
		if (typeof t == "number" && Number.isFinite(t)) return t;
	}
	return null;
}
function A(e) {
	let t = String(e ?? "");
	return /[",\r\n]/.test(t) ? `"${t.replace(/"/g, "\"\"")}"` : t;
}
function ne(e) {
	let t = [[
		"序号",
		"证据标签",
		"原文件名",
		"起始Bates编号",
		"结束Bates编号",
		"页数",
		"总册起始页"
	].map(A).join(",")];
	for (let n of e) t.push([
		n.order,
		n.label,
		n.fileName,
		n.startBates,
		n.endBates,
		n.pageCount,
		n.bundleStartPage
	].map(A).join(","));
	return new TextEncoder().encode(`\uFEFF${t.join("\r\n")}\r\n`);
}
function re(e, t, n, r, i, a, o) {
	let s = D(e), c = Array.isArray(s.exhibits) ? s.exhibits : Array.isArray(s.index) ? s.index : Array.isArray(s.entries) ? s.entries : Array.isArray(s.items) ? s.items : [], l = k(s, [
		"indexPageCount",
		"indexPages",
		"tocPages"
	]) ?? +!!o;
	if (c.length > 0) {
		let e = r, o = l + 1, u = c.map((r, s) => {
			let c = D(r), l = t[s], u = k(c, [
				"pageCount",
				"pages",
				"numPages"
			]) ?? l?.pageCount ?? 1, d = k(c, ["startNumber", "batesStartNum"]) ?? e, f = k(c, ["endNumber", "batesEndNum"]) ?? Math.max(d, d + u - 1), p = O(c, [
				"startBates",
				"batesStart",
				"firstBates",
				"fromBates"
			]) || E(n, d, i, a), m = O(c, [
				"endBates",
				"batesEnd",
				"lastBates",
				"toBates"
			]) || E(n, f, i, a), h = k(c, [
				"bundleStartPage",
				"startPage",
				"pageInBundle",
				"targetPage"
			]) ?? o, g = O(c, [
				"label",
				"exhibitLabel",
				"title"
			]) || l?.label || `证据${s + 1}`, _ = O(c, [
				"fileName",
				"name",
				"sourceName"
			]) || l?.name || `文件${s + 1}.pdf`;
			return e = f + 1, o = h + u, {
				order: s + 1,
				label: g,
				fileName: _,
				startBates: p,
				endBates: m,
				pageCount: u,
				bundleStartPage: h
			};
		}), d = k(s, ["batesPages", "stampedPages"]) ?? u.reduce((e, t) => e + t.pageCount, 0);
		return {
			rows: u,
			totalPages: k(s, ["totalPages", "pageCount"]) ?? l + d,
			batesPages: d,
			indexPages: l
		};
	}
	let u = r, d = l + 1, f = t.map((e, t) => {
		let r = e.pageCount ?? 1, o = E(n, u, i, a), s = E(n, u + r - 1, i, a), c = d;
		return u += r, d += r, {
			order: t + 1,
			label: e.label.trim() || `证据${t + 1}`,
			fileName: e.name,
			startBates: o,
			endBates: s,
			pageCount: r,
			bundleStartPage: c
		};
	}), p = f.reduce((e, t) => e + t.pageCount, 0);
	return {
		rows: f,
		totalPages: l + p,
		batesPages: p,
		indexPages: l
	};
}
async function ie(e, t, n) {
	return e.host.runPythonPdfTool({
		action: "bates-exhibit",
		inputBytes: t,
		options: n
	});
}
function j({ ctx: e }) {
	let t = g((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === x;
	return /* @__PURE__ */ y("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "为多份法务PDF证据连续加盖Bates编号并汇编带跳转目录的证据册",
		onClick: () => e.slots.openToolModal(t ? null : x),
		children: [/* @__PURE__ */ v(l, { size: 15 }), /* @__PURE__ */ v("span", { children: "Bates证据册" })]
	});
}
function M({ ctx: e, onClose: l }) {
	let f = g((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [p, _] = h([]), [b, x] = h("EXH-"), [D, O] = h(1), [k, A] = h(5), [j, M] = h(""), [N, P] = h("bottom-right"), [F, I] = h(9), [L, ae] = h(24), [R, z] = h("#1D4ED8"), [B, oe] = h(!0), [V, se] = h(!0), [H, U] = h("诉讼证据册汇编"), [W, G] = h(!1), [K, q] = h(null), [J, Y] = h(null), [X, Z] = h(null), ce = m(() => E(b, D, k, j), [
		b,
		D,
		k,
		j
	]), le = m(() => {
		let e = Math.max(0, Math.round(D)), t = /* @__PURE__ */ new Map();
		for (let n of p) if (n.pageCount && n.pageCount > 0) {
			let r = E(b, e, k, j), i = E(b, e + n.pageCount - 1, k, j);
			t.set(n.id, n.pageCount === 1 ? r : `${r} 至 ${i}`), e += n.pageCount;
		} else t.set(n.id, "待解析页数");
		return t;
	}, [
		p,
		b,
		D,
		k,
		j
	]), Q = m(() => p.reduce((e, t) => e + (t.pageCount ?? 0), 0), [p]), ue = () => {
		if (q(null), Y(null), !f.isOpen) {
			q("当前尚未打开PDF文档");
			return;
		}
		let t = e.document.getRawBytes();
		t ? (_((e) => [...e, {
			id: `exh_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
			name: f.fileName || "当前文档.pdf",
			label: `证据${e.length + 1}`,
			bytes: t,
			pageCount: f.pageCount > 0 ? f.pageCount : null
		}]), Z(null)) : q("未能读取当前文档字节数据");
	}, de = async () => {
		q(null), Y(null);
		let t = await e.host.pickMultipleFiles({
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			title: "选择多份PDF证据文件"
		});
		if (t.length === 0) return;
		let n = await Promise.all(t.map((e) => te(e.bytes)));
		_((e) => {
			let r = e.length, i = t.map((e, t) => ({
				id: `exh_${Date.now()}_${t}_${Math.random().toString(36).slice(2, 6)}`,
				name: e.name,
				label: `证据${r + t + 1}`,
				bytes: e.bytes,
				pageCount: n[t]
			}));
			return [...e, ...i];
		}), Z(null);
	}, $ = (e, t) => {
		_((n) => {
			let r = e + t;
			if (r < 0 || r >= n.length) return n;
			let i = n.slice(), [a] = i.splice(e, 1);
			return i.splice(r, 0, a), i;
		}), Z(null);
	}, fe = (e) => {
		_((t) => t.filter((t) => t.id !== e)), Z(null);
	}, pe = (e, t) => {
		_((n) => n.map((n) => n.id === e ? {
			...n,
			label: t
		} : n));
	}, me = async () => {
		if (q(null), Y(null), p.length === 0) q("请先添加当前文档或选择至少1份PDF证据文件");
		else if (!e.host.isElectron) q("Bates连续编号与证据册汇编依赖本机Python 3.10+引擎，请在桌面客户端中运行。");
		else {
			G(!0);
			try {
				let t = Math.max(0, Math.round(D)), n = Math.max(1, Math.min(10, Math.round(k))), r = Math.max(6, Math.min(28, Math.round(F))), i = Math.max(8, Math.min(120, Math.round(L))), a = p.map((e, t) => ({
					name: e.name,
					label: e.label.trim() || `证据${t + 1}`,
					bytesBase64: ee(e.bytes)
				})), o = await ie(e, p[0].bytes, {
					mode: "stamp-and-bundle",
					files: a,
					prefix: b,
					startNumber: t,
					digits: n,
					suffix: j,
					position: N,
					fontSize: r,
					colorHex: R,
					marginPt: i,
					includeIndexPage: B,
					addBookmarks: V,
					bundleTitle: H.trim() || "诉讼证据册汇编"
				});
				if (!o.ok || !o.outputBytes) {
					q(o.error || "生成Bates证据册失败");
					return;
				}
				let s = re(o.data, p, b, t, n, j, B), c = (H.trim() || "证据册汇编").replace(/[\\/:*?"<>|]+/g, "_");
				Z({
					bytes: o.outputBytes,
					fileName: `${c}.pdf`,
					totalPages: s.totalPages,
					batesPages: s.batesPages,
					indexPages: s.indexPages,
					rows: s.rows
				});
			} catch (e) {
				q(e instanceof Error ? e.message : "汇编证据册过程发生异常");
			} finally {
				G(!1);
			}
		}
	}, he = async () => {
		X && (await e.document.openFromBytes(X.bytes, X.fileName, null, {
			activate: !0,
			recordRecent: !1,
			markDirty: !0
		}), l());
	}, ge = async () => {
		X && await e.host.savePdfBytes(X.fileName, X.bytes) && Y(`已保存证据总册 ${X.fileName}`);
	}, _e = async () => {
		if (!X) return;
		let t = `${T(X.fileName)}_编号对照表.csv`, n = ne(X.rows);
		await e.host.saveBinaryFile(t, n, [{
			name: "CSV表格",
			extensions: ["csv"]
		}]) && Y(`已导出证据编号对照表 ${t}`);
	};
	return /* @__PURE__ */ y("div", {
		className: "tool-modal-stack",
		children: [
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
						display: "flex",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ y("button", {
						type: "button",
						className: "hub-btn",
						disabled: !f.isOpen || W,
						onClick: ue,
						children: [/* @__PURE__ */ v(o, { size: 14 }), /* @__PURE__ */ v("span", { children: "添加当前文档" })]
					}), /* @__PURE__ */ y("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: W,
						onClick: () => void de(),
						children: [/* @__PURE__ */ v(s, { size: 14 }), /* @__PURE__ */ v("span", { children: "选择多份PDF证据" })]
					})]
				}), /* @__PURE__ */ y("div", {
					style: {
						display: "flex",
						alignItems: "center",
						gap: 8,
						fontSize: 12,
						color: "var(--text-muted)"
					},
					children: [/* @__PURE__ */ y("span", { children: [
						"已加入",
						p.length,
						"份证据",
						Q > 0 ? `，已知共${Q}页` : ""
					] }), p.length > 0 ? /* @__PURE__ */ v("button", {
						type: "button",
						className: "hub-btn",
						style: {
							height: 26,
							fontSize: 11.5,
							padding: "0 8px"
						},
						disabled: W,
						onClick: () => {
							_([]), Z(null);
						},
						children: "清空"
					}) : null]
				})]
			}),
			p.length === 0 ? /* @__PURE__ */ v("div", {
				className: "tool-option-card",
				style: {
					padding: "20px 14px",
					textAlign: "center",
					fontSize: 12.5,
					color: "var(--text-muted)"
				},
				children: "请添加当前打开文档或从本机选取多份PDF证据，按提交顺序排列后统一盖印Bates编号。"
			}) : /* @__PURE__ */ v("div", {
				style: {
					display: "flex",
					flexDirection: "column",
					gap: 6,
					maxHeight: 190,
					overflowY: "auto",
					paddingRight: 2
				},
				children: p.map((e, r) => /* @__PURE__ */ y("div", {
					className: "tool-option-card",
					style: {
						padding: "8px 10px",
						display: "flex",
						alignItems: "center",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [
						/* @__PURE__ */ v("span", {
							style: {
								minWidth: 24,
								height: 22,
								borderRadius: 6,
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								fontSize: 11.5,
								fontWeight: 600,
								backgroundColor: "var(--accent-tint)",
								color: "var(--accent)"
							},
							children: r + 1
						}),
						/* @__PURE__ */ v("input", {
							type: "text",
							className: "tool-input",
							style: {
								width: 126,
								minHeight: 28,
								height: 28,
								fontSize: 12.5,
								padding: "3px 8px"
							},
							value: e.label,
							placeholder: `证据${r + 1}`,
							"aria-label": "证据显示标签",
							onChange: (t) => pe(e.id, t.target.value)
						}),
						/* @__PURE__ */ y("div", {
							style: {
								flex: 1,
								minWidth: 150
							},
							children: [/* @__PURE__ */ v("div", {
								style: {
									fontSize: 12.5,
									fontWeight: 500,
									color: "var(--text-primary)",
									whiteSpace: "nowrap",
									overflow: "hidden",
									textOverflow: "ellipsis"
								},
								title: e.name,
								children: e.name
							}), /* @__PURE__ */ y("div", {
								style: {
									fontSize: 11.5,
									color: "var(--text-muted)"
								},
								children: [
									w(e.bytes.byteLength),
									e.pageCount ? `，共${e.pageCount}页` : "",
									` · 预计编号 ${le.get(e.id) || ""}`
								]
							})]
						}),
						/* @__PURE__ */ y("div", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 4
							},
							children: [
								/* @__PURE__ */ v("button", {
									type: "button",
									className: "icon-btn-sm",
									disabled: r === 0 || W,
									title: "上移",
									onClick: () => $(r, -1),
									children: /* @__PURE__ */ v(n, { size: 13 })
								}),
								/* @__PURE__ */ v("button", {
									type: "button",
									className: "icon-btn-sm",
									disabled: r === p.length - 1 || W,
									title: "下移",
									onClick: () => $(r, 1),
									children: /* @__PURE__ */ v(t, { size: 13 })
								}),
								/* @__PURE__ */ v("button", {
									type: "button",
									className: "icon-btn-sm",
									disabled: W,
									title: "移除此证据",
									onClick: () => fe(e.id),
									children: /* @__PURE__ */ v(d, { size: 13 })
								})
							]
						})
					]
				}, e.id))
			}),
			/* @__PURE__ */ y("div", {
				className: "tool-option-card",
				style: {
					padding: "12px",
					display: "flex",
					flexDirection: "column",
					gap: 10
				},
				children: [
					/* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ v("span", {
							style: {
								fontSize: 13,
								fontWeight: 600,
								color: "var(--text-primary)"
							},
							children: "Bates编号格式与盖印样式"
						}), /* @__PURE__ */ y("span", {
							style: {
								display: "inline-flex",
								alignItems: "center",
								gap: 6,
								padding: "3px 10px",
								borderRadius: 6,
								border: "1px solid var(--border-strong)",
								backgroundColor: "var(--bg-surface)",
								fontSize: 12.5,
								fontWeight: 700,
								fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
								color: R
							},
							title: "首页编号实时预览",
							children: [/* @__PURE__ */ v(u, { size: 13 }), /* @__PURE__ */ v("span", { children: ce })]
						})]
					}),
					/* @__PURE__ */ y("div", {
						className: "tool-form-row",
						children: [
							/* @__PURE__ */ y("label", {
								className: "tool-field",
								style: { minWidth: 110 },
								children: [/* @__PURE__ */ v("span", { children: "前缀" }), /* @__PURE__ */ v("input", {
									type: "text",
									className: "tool-input",
									value: b,
									placeholder: "EXH-",
									onChange: (e) => x(e.target.value)
								})]
							}),
							/* @__PURE__ */ y("label", {
								className: "tool-field",
								style: {
									minWidth: 96,
									maxWidth: 120
								},
								children: [/* @__PURE__ */ v("span", { children: "起始编号" }), /* @__PURE__ */ v("input", {
									type: "number",
									min: 0,
									className: "tool-input",
									value: D,
									onChange: (e) => O(Math.max(0, Number.parseInt(e.target.value, 10) || 0))
								})]
							}),
							/* @__PURE__ */ y("label", {
								className: "tool-field",
								style: {
									minWidth: 88,
									maxWidth: 110
								},
								children: [/* @__PURE__ */ v("span", { children: "数字位数" }), /* @__PURE__ */ v("input", {
									type: "number",
									min: 1,
									max: 10,
									className: "tool-input",
									value: k,
									onChange: (e) => A(Math.max(1, Math.min(10, Number.parseInt(e.target.value, 10) || 5)))
								})]
							}),
							/* @__PURE__ */ y("label", {
								className: "tool-field",
								style: { minWidth: 100 },
								children: [/* @__PURE__ */ v("span", { children: "后缀（可选）" }), /* @__PURE__ */ v("input", {
									type: "text",
									className: "tool-input",
									value: j,
									placeholder: "留空不加后缀",
									onChange: (e) => M(e.target.value)
								})]
							})
						]
					}),
					/* @__PURE__ */ y("div", {
						className: "tool-form-row",
						children: [
							/* @__PURE__ */ y("div", {
								className: "tool-field",
								style: {
									flex: 2,
									minWidth: 220
								},
								children: [/* @__PURE__ */ v("span", { children: "盖印位置" }), /* @__PURE__ */ v("div", {
									className: "tool-seg-group",
									children: S.map((e) => /* @__PURE__ */ v("button", {
										type: "button",
										className: `tool-seg-btn${N === e.value ? " is-active" : ""}`,
										onClick: () => P(e.value),
										children: e.label
									}, e.value))
								})]
							}),
							/* @__PURE__ */ y("label", {
								className: "tool-field",
								style: {
									minWidth: 78,
									maxWidth: 96
								},
								children: [/* @__PURE__ */ v("span", { children: "字号（pt）" }), /* @__PURE__ */ v("input", {
									type: "number",
									min: 6,
									max: 28,
									className: "tool-input",
									value: F,
									onChange: (e) => I(Math.max(6, Math.min(28, Number.parseInt(e.target.value, 10) || 9)))
								})]
							}),
							/* @__PURE__ */ y("label", {
								className: "tool-field",
								style: {
									minWidth: 78,
									maxWidth: 96
								},
								children: [/* @__PURE__ */ v("span", { children: "边距（pt）" }), /* @__PURE__ */ v("input", {
									type: "number",
									min: 8,
									max: 120,
									className: "tool-input",
									value: L,
									onChange: (e) => ae(Math.max(8, Math.min(120, Number.parseInt(e.target.value, 10) || 24)))
								})]
							})
						]
					}),
					/* @__PURE__ */ y("div", {
						className: "tool-form-row",
						style: { alignItems: "center" },
						children: [/* @__PURE__ */ y("div", {
							className: "tool-field",
							style: { minWidth: 190 },
							children: [/* @__PURE__ */ v("span", { children: "盖印颜色" }), /* @__PURE__ */ y("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ v("input", {
									type: "color",
									value: R,
									onChange: (e) => z(e.target.value),
									style: {
										width: 30,
										height: 28,
										padding: 2,
										borderRadius: 6,
										border: "1px solid var(--border-strong)",
										backgroundColor: "var(--bg-surface)",
										cursor: "pointer"
									}
								}), C.map((e) => /* @__PURE__ */ v("button", {
									type: "button",
									className: `hub-btn${R.toLowerCase() === e.hex.toLowerCase() ? " hub-btn-primary" : ""}`,
									style: {
										height: 26,
										fontSize: 11.5,
										padding: "0 8px"
									},
									onClick: () => z(e.hex),
									children: e.label
								}, e.hex))]
							})]
						}), /* @__PURE__ */ y("label", {
							className: "tool-field",
							style: { minWidth: 180 },
							children: [/* @__PURE__ */ v("span", { children: "证据册总表标题" }), /* @__PURE__ */ v("input", {
								type: "text",
								className: "tool-input",
								value: H,
								placeholder: "诉讼证据册汇编",
								onChange: (e) => U(e.target.value)
							})]
						})]
					}),
					/* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							gap: 16,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ y("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ v("input", {
								type: "checkbox",
								checked: B,
								onChange: (e) => oe(e.target.checked)
							}), /* @__PURE__ */ v("span", { children: "在首页生成带点击跳转的证据目录总表" })]
						}), /* @__PURE__ */ y("label", {
							className: "tool-checkbox-row",
							children: [/* @__PURE__ */ v("input", {
								type: "checkbox",
								checked: V,
								onChange: (e) => se(e.target.checked)
							}), /* @__PURE__ */ v("span", { children: "写入PDF书签大纲" })]
						})]
					})
				]
			}),
			K ? /* @__PURE__ */ v("div", {
				className: "tool-error-banner",
				children: K
			}) : null,
			X ? /* @__PURE__ */ y("div", {
				className: "tool-option-card",
				style: {
					padding: "12px",
					display: "flex",
					flexDirection: "column",
					gap: 10,
					borderColor: "rgba(5, 150, 105, 0.35)"
				},
				children: [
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
								display: "flex",
								alignItems: "center",
								gap: 6,
								color: "var(--success)",
								fontWeight: 600,
								fontSize: 13
							},
							children: [/* @__PURE__ */ v(r, { size: 15 }), /* @__PURE__ */ y("span", { children: [
								"证据总册已汇编完成（共",
								X.rows.length,
								"份证据，总计",
								X.totalPages,
								"页，其中目录",
								X.indexPages,
								"页）"
							] })]
						}), /* @__PURE__ */ y("span", {
							style: {
								fontSize: 12,
								color: "var(--text-muted)"
							},
							children: ["体积", w(X.bytes.byteLength)]
						})]
					}),
					/* @__PURE__ */ v("div", {
						style: {
							maxHeight: 165,
							overflowY: "auto",
							borderRadius: 6,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-surface)"
						},
						children: /* @__PURE__ */ y("table", {
							style: {
								width: "100%",
								borderCollapse: "collapse",
								fontSize: 12
							},
							children: [/* @__PURE__ */ v("thead", { children: /* @__PURE__ */ y("tr", {
								style: {
									backgroundColor: "var(--bg-chrome)",
									textAlign: "left",
									color: "var(--text-secondary)"
								},
								children: [
									/* @__PURE__ */ v("th", {
										style: {
											padding: "6px 8px",
											borderBottom: "1px solid var(--border-subtle)"
										},
										children: "证据标签"
									}),
									/* @__PURE__ */ v("th", {
										style: {
											padding: "6px 8px",
											borderBottom: "1px solid var(--border-subtle)"
										},
										children: "文件名"
									}),
									/* @__PURE__ */ v("th", {
										style: {
											padding: "6px 8px",
											borderBottom: "1px solid var(--border-subtle)"
										},
										children: "起止Bates编号"
									}),
									/* @__PURE__ */ v("th", {
										style: {
											padding: "6px 8px",
											borderBottom: "1px solid var(--border-subtle)",
											textAlign: "right"
										},
										children: "总册起始页"
									})
								]
							}) }), /* @__PURE__ */ v("tbody", { children: X.rows.map((e) => /* @__PURE__ */ y("tr", { children: [
								/* @__PURE__ */ v("td", {
									style: {
										padding: "6px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										fontWeight: 600,
										color: "var(--text-primary)"
									},
									children: e.label
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: "6px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										color: "var(--text-secondary)",
										maxWidth: 180,
										whiteSpace: "nowrap",
										overflow: "hidden",
										textOverflow: "ellipsis"
									},
									title: e.fileName,
									children: e.fileName
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: "6px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
										color: "var(--text-primary)",
										whiteSpace: "nowrap"
									},
									children: e.startBates === e.endBates ? e.startBates : `${e.startBates} 至 ${e.endBates}`
								}),
								/* @__PURE__ */ y("td", {
									style: {
										padding: "6px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										textAlign: "right",
										color: "var(--text-secondary)",
										whiteSpace: "nowrap"
									},
									children: [
										"第",
										e.bundleStartPage,
										"页（",
										e.pageCount,
										"页）"
									]
								})
							] }, `${e.order}_${e.fileName}`)) })]
						})
					}),
					/* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ y("button", {
								type: "button",
								className: "hub-btn hub-btn-primary",
								onClick: () => void he(),
								children: [/* @__PURE__ */ v(a, { size: 14 }), /* @__PURE__ */ v("span", { children: "打开汇编证据总册" })]
							}),
							/* @__PURE__ */ y("button", {
								type: "button",
								className: "hub-btn",
								onClick: () => void ge(),
								children: [/* @__PURE__ */ v(c, { size: 14 }), /* @__PURE__ */ v("span", { children: "保存总册PDF" })]
							}),
							/* @__PURE__ */ y("button", {
								type: "button",
								className: "hub-btn",
								onClick: () => void _e(),
								children: [/* @__PURE__ */ v(i, { size: 14 }), /* @__PURE__ */ v("span", { children: "导出证据编号对照表（.csv）" })]
							})
						]
					})
				]
			}) : null,
			J ? /* @__PURE__ */ v("div", {
				className: "tool-success-banner",
				children: J
			}) : null,
			/* @__PURE__ */ y("div", {
				className: "tool-modal-actions",
				children: [/* @__PURE__ */ v("button", {
					type: "button",
					className: "hub-btn",
					onClick: l,
					children: "关闭"
				}), /* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: W || p.length === 0,
					onClick: () => void me(),
					children: [/* @__PURE__ */ v(u, { size: 14 }), /* @__PURE__ */ v("span", { children: W ? "正在盖印并汇编证据册" : "生成Bates证据总册" })]
				})]
			})
		]
	});
}
var N = {
	name: b,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: `${b}.btn`,
			pluginId: b,
			order: 74,
			label: "Bates证据册",
			placement: "ribbon",
			render: () => /* @__PURE__ */ v(j, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: x,
			pluginId: b,
			order: 74,
			title: "法务Bates连续编号与证据册汇编",
			summary: "按顺序汇编多份PDF证据，连续加盖Bates编号并生成带跳转链接的证据目录总表",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ v(l, { size: 16 }),
			render: (t) => /* @__PURE__ */ v(M, {
				ctx: e,
				onClose: t
			})
		});
	}
}, P = N, F = {
	id: "ext.bates-exhibit",
	name: "法务Bates连续编号与证据册汇编",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "按自定义顺序汇编多份PDF证据，连续加盖可配置格式的Bates编号，自动生成可点击跳转的证据目录总表、书签与CSV对照表。",
	capabilities: [
		"多份PDF证据排序编目与Bates编号实时预览",
		"支持5种盖印位置与字号边距颜色自定义",
		"生成带跳转链接的首页目录总表与CSV对照表"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	originNote: "该插件的法务Bates连续编号与证据册汇编工作流参考开源项目 wikkiewikkie/Marisol 改编实现。",
	originUrl: "https://github.com/wikkiewikkie/Marisol",
	source: "marketplace",
	plugin: N
};
export { F as default, F as manifest, P as plugin };
