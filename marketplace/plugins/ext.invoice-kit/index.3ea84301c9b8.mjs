// @batpdf-manifest {"id":"ext.invoice-kit","name":"发票归档汇总与A4拼版打印","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"批量导入多张电子发票PDF解析号码、日期、销售方与价税合计并导出Excel或CSV台账，同时支持A4二合一或四合一报销拼版打印。","capabilities":["支持欢迎主页直接批量选择最多60张电子发票","交互式核对报销汇总表并一键导出Excel与CSV","A4一页2张或4张带裁剪线拼版并在新标签页直接打印"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Download, n = e.FilePlus2, r = e.FileSpreadsheet, i = e.FolderPlus, a = e.LayoutGrid, o = e.Printer, s = e.Receipt, c = e.Trash2, ee = e.X, l = globalThis.__BATPDF_SDK__.React, te = l.useMemo, u = l.useState, d = l.useSyncExternalStore;
// src/kernel/utils/platform.ts
function f(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function p(e) {
	let t = f(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function m(e) {
	return p(e) === "platform-darwin";
}
function h(e, t) {
	return e ? m(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var g = globalThis.__BATPDF_SDK__.jsxRuntime, _ = g.Fragment, v = g.jsx, y = g.jsxs, b = "ext.invoice-kit", x = "ext.invoice-kit.modal", S = 60;
function C(e) {
	let t = "", n = 32768;
	for (let r = 0; r < e.length; r += n) t += String.fromCharCode(...e.subarray(r, r + n));
	return btoa(t);
}
function w(e) {
	let t = atob(e), n = new Uint8Array(t.length);
	for (let e = 0; e < t.length; e++) n[e] = t.charCodeAt(e);
	return n;
}
function ne(e) {
	return !Number.isFinite(e) || e <= 0 ? "0 B" : e < 1024 ? `${e} B` : e < 1048576 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1048576).toFixed(2)} MB`;
}
function T(e) {
	if (typeof e == "number") return Number.isFinite(e) ? e : 0;
	if (typeof e != "string") return 0;
	let t = e.replace(/[¥￥,\s元]/g, "").trim(), n = Number.parseFloat(t);
	return Number.isFinite(n) ? n : 0;
}
function E(e) {
	return T(e).toFixed(2);
}
function D(e) {
	let t = (e) => {
		let t = String(e ?? "").replace(/\r?\n/g, " ");
		return /[",\n]/.test(t) ? `"${t.replace(/"/g, "\"\"")}"` : t;
	}, n = [[
		"文件名",
		"发票号码",
		"发票代码",
		"开票日期",
		"购买方",
		"销售方",
		"项目名称",
		"不含税金额",
		"税额",
		"价税合计"
	].map(t).join(",")], r = 0, i = 0, a = 0;
	for (let o of e) r += T(o.amountExTax), i += T(o.taxAmount), a += T(o.totalAmount), n.push([
		o.fileName,
		o.invoiceNo,
		o.invoiceCode,
		o.date,
		o.buyer,
		o.seller,
		o.itemName,
		E(o.amountExTax),
		E(o.taxAmount),
		E(o.totalAmount)
	].map(t).join(","));
	return n.push([
		"合计",
		`共${e.length}张`,
		"",
		"",
		"",
		"",
		"",
		r.toFixed(2),
		i.toFixed(2),
		a.toFixed(2)
	].map(t).join(",")), new TextEncoder().encode(`\uFEFF${n.join("\r\n")}\r\n`);
}
function O({ ctx: e, onClose: l }) {
	let f = d((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [p, m] = u("parse"), [g, b] = u([]), [x, E] = u([]), [O, k] = u(!1), [A, j] = u(null), [M, N] = u(""), [P, F] = u(2), [I, L] = u(!0), [R, z] = u(null), [B, V] = u(null), [H, U] = u(null), W = te(() => {
		let e = 0, t = 0, n = 0;
		for (let r of x) e += T(r.totalAmount), t += T(r.taxAmount), n += T(r.amountExTax);
		return {
			totalSum: e,
			totalTax: t,
			totalExTax: n
		};
	}, [x]), G = async () => {
		V(null);
		let t = await e.host.pickMultipleFiles({
			title: "批量选择电子发票PDF",
			accept: ".pdf,application/pdf",
			extensions: ["pdf"],
			filters: [{
				name: "PDF电子发票",
				extensions: ["pdf"]
			}]
		});
		t && t.length !== 0 && (b((e) => {
			let n = [...e];
			for (let e of t) {
				if (n.length >= S) break;
				n.some((t) => t.name === e.name && t.bytes.byteLength === e.bytes.byteLength) || n.push({
					id: `inv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
					name: e.name,
					bytes: e.bytes
				});
			}
			return n;
		}), U(`已加入${t.length}份发票文件`));
	}, K = () => {
		if (!f.isOpen) return;
		let t = e.document.getRawBytes();
		if (!t) return;
		let n = f.fileName || "当前发票.pdf";
		b((e) => e.length >= S || e.some((e) => e.name === n && e.bytes.byteLength === t.byteLength) ? e : [...e, {
			id: `inv_cur_${Date.now()}`,
			name: n,
			bytes: t
		}]), U(`已将当前打开文档“${n}”加入发票列表`);
	}, q = (e) => {
		b((t) => t.filter((t) => t.id !== e));
	}, J = () => {
		if (g.length > 0) return g.slice(0, S).map((e) => ({
			name: e.name,
			bytesBase64: C(e.bytes)
		}));
		if (f.isOpen) {
			let t = e.document.getRawBytes();
			if (t && t.byteLength > 0) return [{
				name: f.fileName || "invoice.pdf",
				bytesBase64: C(t)
			}];
		}
		return null;
	}, Y = async () => {
		if (R) return;
		if (!e.host.isElectron) {
			V("发票解析与A4拼版需要桌面端本地Python PDF处理引擎支持");
			return;
		}
		let t = J();
		if (!t || t.length === 0) V("请先点击“批量选择发票PDF”或加入当前打开的发票文档");
		else {
			z("parse"), V(null), U(null);
			try {
				let n = await e.host.runPythonPdfTool({
					action: "invoice-parse-impose",
					options: {
						mode: "parse",
						files: t
					}
				});
				if (!n?.ok) {
					V(n?.error || "识别汇总电子发票失败");
					return;
				}
				let r = n.data ?? n.meta ?? {}, i = Array.isArray(r.rows) ? r.rows.map((e) => ({
					fileName: String(e.fileName ?? ""),
					invoiceNo: String(e.invoiceNo ?? ""),
					invoiceCode: String(e.invoiceCode ?? ""),
					date: String(e.date ?? ""),
					buyer: String(e.buyer ?? ""),
					seller: String(e.seller ?? ""),
					itemName: String(e.itemName ?? ""),
					amountExTax: e.amountExTax ?? "",
					taxAmount: e.taxAmount ?? "",
					totalAmount: e.totalAmount ?? ""
				})) : [];
				E(i), k(!1), j(n.outputBytes ?? null), N(typeof r.csvBase64 == "string" ? r.csvBase64 : ""), U(`已完成${i.length}张电子发票解析，可直接核对明细并导出Excel或CSV`);
			} catch (e) {
				V(e instanceof Error ? e.message : "识别汇总电子发票失败");
			} finally {
				z(null);
			}
		}
	}, X = async () => {
		A ? await e.host.saveBinaryFile("发票报销汇总台账.xlsx", A, [{
			name: "Excel工作簿",
			extensions: ["xlsx"]
		}]) && U("已导出 发票报销汇总台账.xlsx") : V("请先执行“识别汇总发票”生成Excel台账");
	}, re = async () => {
		if (x.length === 0) {
			V("暂无可导出的发票汇总记录");
			return;
		}
		let t = !O && M ? w(M) : D(x);
		await e.host.saveBinaryFile("发票报销汇总台账.csv", t, [{
			name: "CSV表格文件",
			extensions: ["csv"]
		}]) && U("已导出 发票报销汇总台账.csv");
	}, Z = async (t) => {
		if (R) return;
		if (!e.host.isElectron) {
			V("发票A4拼版打印需要桌面端本地Python PDF处理引擎支持");
			return;
		}
		let n = J();
		if (!n || n.length === 0) V("请先选择需要拼版打印的电子发票PDF");
		else {
			z("impose"), V(null), U(null);
			try {
				let r = await e.host.runPythonPdfTool({
					action: "invoice-parse-impose",
					options: {
						mode: "impose",
						files: n,
						perSheet: P,
						cutLines: I
					}
				});
				if (!r?.ok || !r?.outputBytes) {
					V(r?.error || "生成A4报销拼版PDF失败");
					return;
				}
				let i = r.data ?? r.meta ?? {}, a = `发票A4拼版_${P}合1_${n.length}张.pdf`;
				t ? (e.slots.setActiveView("reader"), await e.document.openFromBytes(r.outputBytes, a, null), l()) : await e.host.savePdfBytes(a, r.outputBytes) && U(`已保存 ${a}（共${i.invoiceCount ?? n.length}张发票，排布为${i.sheetCount ?? 1}页A4）`);
			} catch (e) {
				V(e instanceof Error ? e.message : "生成A4报销拼版PDF失败");
			} finally {
				z(null);
			}
		}
	}, Q = (e, t, n) => {
		k(!0), E((r) => r.map((r, i) => i === e ? {
			...r,
			[t]: n
		} : r));
	}, $ = g.length > 0 ? g.length : +!!f.isOpen;
	return /* @__PURE__ */ y("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ y("div", {
				style: {
					border: "1px solid var(--border-subtle)",
					borderRadius: 8,
					padding: "10px 12px",
					backgroundColor: "var(--bg-chrome)",
					display: "flex",
					flexDirection: "column",
					gap: 8
				},
				children: [/* @__PURE__ */ y("div", {
					style: {
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: 8,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8,
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-primary-sm",
								onClick: () => void G(),
								children: [/* @__PURE__ */ v(i, { size: 13 }), /* @__PURE__ */ v("span", { children: "批量选择发票PDF" })]
							}),
							f.isOpen ? /* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-secondary-sm",
								onClick: K,
								children: [/* @__PURE__ */ v(n, { size: 13 }), /* @__PURE__ */ v("span", { children: "加入当前打开PDF" })]
							}) : null,
							g.length > 0 ? /* @__PURE__ */ y("button", {
								type: "button",
								className: "btn-ghost-sm",
								onClick: () => {
									b([]), E([]), j(null), N("");
								},
								children: [/* @__PURE__ */ v(c, { size: 12 }), /* @__PURE__ */ v("span", { children: "清空列表" })]
							}) : null
						]
					}), /* @__PURE__ */ v("span", {
						className: "tabular-nums",
						style: {
							fontSize: 12,
							color: "var(--text-secondary)"
						},
						children: g.length > 0 ? `已选${g.length}份发票（单批上限${S}份）` : f.isOpen ? `未另选文件时将直接处理当前文档（${f.fileName}）` : "支持从欢迎主页直接批量选择多份电子发票PDF"
					})]
				}), g.length > 0 ? /* @__PURE__ */ v("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 6,
						maxHeight: 96,
						overflowY: "auto",
						paddingTop: 2
					},
					children: g.map((e) => /* @__PURE__ */ y("span", {
						style: {
							display: "inline-flex",
							alignItems: "center",
							gap: 5,
							padding: "3px 8px",
							borderRadius: 6,
							border: "1px solid var(--border-subtle)",
							backgroundColor: "var(--bg-surface)",
							fontSize: 11.5,
							color: "var(--text-primary)",
							maxWidth: 240
						},
						children: [
							/* @__PURE__ */ v("span", {
								style: {
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap"
								},
								children: e.name
							}),
							/* @__PURE__ */ v("span", {
								className: "tabular-nums",
								style: {
									color: "var(--text-muted)",
									flexShrink: 0
								},
								children: ne(e.bytes.byteLength)
							}),
							/* @__PURE__ */ v("button", {
								type: "button",
								"aria-label": `移除 ${e.name}`,
								onClick: () => q(e.id),
								style: {
									border: "none",
									background: "transparent",
									padding: 0,
									display: "inline-flex",
									cursor: "pointer",
									color: "var(--text-muted)"
								},
								children: /* @__PURE__ */ v(ee, { size: 11 })
							})
						]
					}, e.id))
				}) : null]
			}),
			/* @__PURE__ */ y("div", {
				className: "tool-seg-group",
				style: { alignSelf: "flex-start" },
				children: [/* @__PURE__ */ v("button", {
					type: "button",
					className: `tool-seg-btn${p === "parse" ? " is-active" : ""}`,
					onClick: () => m("parse"),
					children: "发票归档汇总台账"
				}), /* @__PURE__ */ v("button", {
					type: "button",
					className: `tool-seg-btn${p === "impose" ? " is-active" : ""}`,
					onClick: () => m("impose"),
					children: "A4拼版报销打印"
				})]
			}),
			p === "parse" ? /* @__PURE__ */ y("div", {
				className: "tool-modal-stack",
				style: { gap: 10 },
				children: [/* @__PURE__ */ y("div", {
					style: {
						display: "flex",
						justifyContent: "space-between",
						alignItems: "center",
						gap: 10,
						flexWrap: "wrap"
					},
					children: [/* @__PURE__ */ y("button", {
						type: "button",
						className: "btn-primary-sm",
						disabled: !!R || $ === 0,
						onClick: () => void Y(),
						children: [/* @__PURE__ */ v(s, { size: 13 }), /* @__PURE__ */ v("span", { children: R === "parse" ? "正在解析发票字段" : `识别汇总${$ > 0 ? `（${$}份）` : ""}` })]
					}), x.length > 0 ? /* @__PURE__ */ y("div", {
						style: {
							display: "flex",
							gap: 12,
							flexWrap: "wrap",
							fontSize: 12.5
						},
						children: [
							/* @__PURE__ */ y("span", {
								className: "tabular-nums",
								style: { color: "var(--text-secondary)" },
								children: [
									"共",
									x.length,
									"张"
								]
							}),
							/* @__PURE__ */ y("span", {
								className: "tabular-nums",
								style: { color: "var(--text-secondary)" },
								children: ["税额合计 ¥", W.totalTax.toFixed(2)]
							}),
							/* @__PURE__ */ y("span", {
								className: "tabular-nums",
								style: {
									fontWeight: 700,
									color: "var(--accent)"
								},
								children: ["价税合计总金额 ¥", W.totalSum.toFixed(2)]
							})
						]
					}) : null]
				}), x.length > 0 ? /* @__PURE__ */ v("div", {
					style: {
						border: "1px solid var(--border-subtle)",
						borderRadius: 8,
						overflow: "auto",
						maxHeight: 270,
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
								textAlign: "left"
							},
							children: [
								/* @__PURE__ */ v("th", {
									style: {
										padding: "7px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										whiteSpace: "nowrap"
									},
									children: "发票号码"
								}),
								/* @__PURE__ */ v("th", {
									style: {
										padding: "7px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										whiteSpace: "nowrap"
									},
									children: "开票日期"
								}),
								/* @__PURE__ */ v("th", {
									style: {
										padding: "7px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										whiteSpace: "nowrap"
									},
									children: "销售方"
								}),
								/* @__PURE__ */ v("th", {
									style: {
										padding: "7px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										whiteSpace: "nowrap"
									},
									children: "项目名称"
								}),
								/* @__PURE__ */ v("th", {
									style: {
										padding: "7px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										whiteSpace: "nowrap",
										textAlign: "right"
									},
									children: "税额"
								}),
								/* @__PURE__ */ v("th", {
									style: {
										padding: "7px 8px",
										borderBottom: "1px solid var(--border-subtle)",
										whiteSpace: "nowrap",
										textAlign: "right"
									},
									children: "价税合计"
								})
							]
						}) }), /* @__PURE__ */ v("tbody", { children: x.map((e, t) => /* @__PURE__ */ y("tr", {
							style: { borderBottom: "1px solid var(--border-subtle)" },
							children: [
								/* @__PURE__ */ v("td", {
									style: {
										padding: 2,
										minWidth: 110
									},
									children: /* @__PURE__ */ v("input", {
										type: "text",
										value: e.invoiceNo,
										"aria-label": `第${t + 1}行发票号码`,
										onChange: (e) => Q(t, "invoiceNo", e.target.value),
										style: {
											width: "100%",
											border: "none",
											background: "transparent",
											padding: "5px 6px",
											fontSize: 12,
											color: "var(--text-primary)"
										}
									})
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: 2,
										minWidth: 96
									},
									children: /* @__PURE__ */ v("input", {
										type: "text",
										value: e.date,
										"aria-label": `第${t + 1}行开票日期`,
										onChange: (e) => Q(t, "date", e.target.value),
										style: {
											width: "100%",
											border: "none",
											background: "transparent",
											padding: "5px 6px",
											fontSize: 12,
											color: "var(--text-primary)"
										}
									})
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: 2,
										minWidth: 135
									},
									children: /* @__PURE__ */ v("input", {
										type: "text",
										value: e.seller,
										"aria-label": `第${t + 1}行销售方`,
										onChange: (e) => Q(t, "seller", e.target.value),
										style: {
											width: "100%",
											border: "none",
											background: "transparent",
											padding: "5px 6px",
											fontSize: 12,
											color: "var(--text-primary)"
										}
									})
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: 2,
										minWidth: 125
									},
									children: /* @__PURE__ */ v("input", {
										type: "text",
										value: e.itemName,
										"aria-label": `第${t + 1}行项目名称`,
										onChange: (e) => Q(t, "itemName", e.target.value),
										style: {
											width: "100%",
											border: "none",
											background: "transparent",
											padding: "5px 6px",
											fontSize: 12,
											color: "var(--text-primary)"
										}
									})
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: 2,
										minWidth: 74
									},
									children: /* @__PURE__ */ v("input", {
										type: "text",
										className: "tabular-nums",
										value: String(e.taxAmount),
										"aria-label": `第${t + 1}行税额`,
										onChange: (e) => Q(t, "taxAmount", e.target.value),
										style: {
											width: "100%",
											border: "none",
											background: "transparent",
											padding: "5px 6px",
											fontSize: 12,
											textAlign: "right",
											color: "var(--text-primary)"
										}
									})
								}),
								/* @__PURE__ */ v("td", {
									style: {
										padding: 2,
										minWidth: 84
									},
									children: /* @__PURE__ */ v("input", {
										type: "text",
										className: "tabular-nums",
										value: String(e.totalAmount),
										"aria-label": `第${t + 1}行价税合计`,
										onChange: (e) => Q(t, "totalAmount", e.target.value),
										style: {
											width: "100%",
											border: "none",
											background: "transparent",
											padding: "5px 6px",
											fontSize: 12,
											fontWeight: 600,
											textAlign: "right",
											color: "var(--text-primary)"
										}
									})
								})
							]
						}, `${e.fileName}_${t}`)) })]
					})
				}) : /* @__PURE__ */ v("div", {
					style: {
						padding: "22px 14px",
						borderRadius: 8,
						border: "1px dashed var(--border-strong)",
						textAlign: "center",
						color: "var(--text-muted)",
						fontSize: 12.5
					},
					children: "自动提取电子发票中的号码、开票日期、销售方、项目名称、税额与价税合计并计算报销总金额，支持一键导出Excel与CSV。"
				})]
			}) : /* @__PURE__ */ y("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ y("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ v("span", { children: "每张A4纸排布发票数" }), /* @__PURE__ */ y("div", {
							style: {
								display: "grid",
								gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
								gap: 10
							},
							children: [/* @__PURE__ */ y("button", {
								type: "button",
								className: `tool-option-card${P === 2 ? " is-selected" : ""}`,
								style: {
									padding: "12px 14px",
									textAlign: "left",
									cursor: "pointer"
								},
								onClick: () => F(2),
								children: [/* @__PURE__ */ y("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6,
										fontWeight: 600,
										fontSize: 13
									},
									children: [/* @__PURE__ */ v(a, { size: 14 }), /* @__PURE__ */ v("span", { children: "A4一页2张（上下排布）" })]
								}), /* @__PURE__ */ v("div", {
									style: {
										fontSize: 11.5,
										color: "var(--text-muted)",
										marginTop: 4
									},
									children: "适配常见横版电子发票，字体与二维码清晰易扫描，适合财务粘贴报销。"
								})]
							}), /* @__PURE__ */ y("button", {
								type: "button",
								className: `tool-option-card${P === 4 ? " is-selected" : ""}`,
								style: {
									padding: "12px 14px",
									textAlign: "left",
									cursor: "pointer"
								},
								onClick: () => F(4),
								children: [/* @__PURE__ */ y("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6,
										fontWeight: 600,
										fontSize: 13
									},
									children: [/* @__PURE__ */ v(a, { size: 14 }), /* @__PURE__ */ v("span", { children: "A4一页4张（四宫格省纸）" })]
								}), /* @__PURE__ */ v("div", {
									style: {
										fontSize: 11.5,
										color: "var(--text-muted)",
										marginTop: 4
									},
									children: "适合批量归档或大量滴滴、餐饮小额发票紧凑拼版打印。"
								})]
							})]
						})]
					}),
					/* @__PURE__ */ y("label", {
						className: "tool-checkbox-row",
						children: [/* @__PURE__ */ v("input", {
							type: "checkbox",
							checked: I,
							onChange: (e) => L(e.target.checked)
						}), /* @__PURE__ */ v("span", { children: "在拼版页上绘制虚线裁剪辅助线（便于打印后沿线裁切）" })]
					}),
					/* @__PURE__ */ y("p", {
						style: {
							margin: 0,
							fontSize: 12,
							color: "var(--text-secondary)",
							lineHeight: 1.55
						},
						children: [
							"点击下方“生成并打开新标签页”后，可直接按 ",
							h("Command+P"),
							" 调用系统打印或保存归档。"
						]
					})
				]
			}),
			B ? /* @__PURE__ */ v("div", {
				className: "tool-error-banner",
				children: B
			}) : null,
			H ? /* @__PURE__ */ v("div", {
				className: "tool-success-banner",
				children: H
			}) : null,
			/* @__PURE__ */ y("div", {
				className: "tool-modal-actions",
				children: [/* @__PURE__ */ v("button", {
					type: "button",
					className: "hub-btn",
					onClick: l,
					children: "关闭"
				}), p === "parse" ? /* @__PURE__ */ y(_, { children: [/* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn",
					disabled: x.length === 0 || !!R,
					onClick: () => void re(),
					children: [/* @__PURE__ */ v(t, { size: 13 }), /* @__PURE__ */ v("span", { children: "导出CSV (.csv)" })]
				}), /* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: !A || !!R,
					onClick: () => void X(),
					children: [/* @__PURE__ */ v(r, { size: 13 }), /* @__PURE__ */ v("span", { children: "导出Excel (.xlsx)" })]
				})] }) : /* @__PURE__ */ y(_, { children: [/* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn",
					disabled: !!R || $ === 0,
					onClick: () => void Z(!1),
					children: [/* @__PURE__ */ v(t, { size: 13 }), /* @__PURE__ */ v("span", { children: "另存为A4拼版PDF" })]
				}), /* @__PURE__ */ y("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: !!R || $ === 0,
					onClick: () => void Z(!0),
					children: [/* @__PURE__ */ v(o, { size: 13 }), /* @__PURE__ */ v("span", { children: R === "impose" ? "正在拼版生成" : "生成并打开新标签页" })]
				})] })]
			})
		]
	});
}
function k({ ctx: e }) {
	let t = d((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === x;
	return /* @__PURE__ */ y("button", {
		type: "button",
		className: `toolbar-plugin-btn${t ? " is-active" : ""}`,
		title: "批量提取电子发票生成Excel报销台账，并一键A4拼版打印",
		onClick: () => e.slots.openToolModal(t ? null : x),
		children: [/* @__PURE__ */ v(s, { size: 15 }), /* @__PURE__ */ v("span", { children: "发票助手" })]
	});
}
var A = {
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
			order: 84,
			placement: "ribbon",
			label: "发票助手",
			render: () => /* @__PURE__ */ v(k, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: x,
			pluginId: b,
			order: 84,
			title: "发票归档汇总与A4拼版打印",
			summary: "批量解析多张电子发票生成Excel与CSV报销汇总表，并支持A4二合一或四合一拼版打印",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ v(s, { size: 16 }),
			render: (t) => /* @__PURE__ */ v(O, {
				ctx: e,
				onClose: t
			})
		});
	}
}, j = A, M = {
	id: "ext.invoice-kit",
	name: "发票归档汇总与A4拼版打印",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "批量导入多张电子发票PDF解析号码、日期、销售方与价税合计并导出Excel或CSV台账，同时支持A4二合一或四合一报销拼版打印。",
	capabilities: [
		"支持欢迎主页直接批量选择最多60张电子发票",
		"交互式核对报销汇总表并一键导出Excel与CSV",
		"A4一页2张或4张带裁剪线拼版并在新标签页直接打印"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: A
};
export { M as default, M as manifest, j as plugin };
