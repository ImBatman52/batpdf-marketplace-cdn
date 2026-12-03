// @batpdf-manifest {"id":"ext.page-impose-split","name":"智能拼版、分割与逆序","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"支持将多页按多合一或小册子方式拼版输出，并提供跨页扫描书拆分、多页无缝拼接与页面逆序重排。","capabilities":["多合一与小册子双面拼版排印","跨页扫描一分为二与2×2四分格拆页","多页纵横无缝拼接与一键页面逆序"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ArrowDownUp, n = e.BookOpen, r = e.Grid2x2, i = e.LayoutGrid, a = e.Scissors, o = e.StretchVertical, s = globalThis.__BATPDF_SDK__.React, c = s.useState, l = s.useSyncExternalStore;
// src/kernel/utils/platform.ts
function u(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function d(e) {
	let t = u(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function f(e) {
	return d(e) === "platform-darwin";
}
function p(e, t) {
	return e ? f(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var m = globalThis.__BATPDF_SDK__.jsxRuntime, h = m.jsx, g = m.jsxs, _ = "ext.page-impose-split", v = "ext.page-impose-split.modal";
async function y(e, t, n, r) {
	return e.host.runPythonPdfTool({
		action: t,
		inputBytes: n,
		options: r
	});
}
function b(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.split(/[,，\s]+/)) {
		let e = r.trim();
		if (!e) continue;
		let i = e.match(/^(\d+)\s*[-~到至]\s*(\d+)$/);
		if (i) {
			let e = Math.max(1, Math.min(t, Number(i[1]))), r = Math.max(1, Math.min(t, Number(i[2])));
			for (let t = Math.min(e, r); t <= Math.max(e, r); t++) n.add(t);
		} else if (/^\d+$/.test(e)) {
			let r = Number(e);
			r >= 1 && r <= t && n.add(r);
		}
	}
	return Array.from(n).sort((e, t) => e - t);
}
function x({ preset: e }) {
	let t = {
		borderRadius: 2,
		border: "1px solid currentColor",
		opacity: .72,
		backgroundColor: "var(--accent-tint)"
	};
	return e === "2" || e === "booklet" ? /* @__PURE__ */ g("div", {
		style: {
			width: 40,
			height: 28,
			display: "grid",
			gridTemplateColumns: "1fr 1fr",
			gap: 3,
			padding: 3,
			borderRadius: 4,
			border: "1px solid var(--border-strong)",
			boxSizing: "border-box"
		},
		children: [/* @__PURE__ */ h("div", { style: t }), /* @__PURE__ */ h("div", { style: t })]
	}) : e === "4" ? /* @__PURE__ */ g("div", {
		style: {
			width: 34,
			height: 40,
			display: "grid",
			gridTemplateColumns: "1fr 1fr",
			gridTemplateRows: "1fr 1fr",
			gap: 2,
			padding: 3,
			borderRadius: 4,
			border: "1px solid var(--border-strong)",
			boxSizing: "border-box"
		},
		children: [
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t })
		]
	}) : /* @__PURE__ */ g("div", {
		style: {
			width: 42,
			height: 30,
			display: "grid",
			gridTemplateColumns: "1fr 1fr 1fr",
			gridTemplateRows: "1fr 1fr",
			gap: 2,
			padding: 3,
			borderRadius: 4,
			border: "1px solid var(--border-strong)",
			boxSizing: "border-box"
		},
		children: [
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t }),
			/* @__PURE__ */ h("div", { style: t })
		]
	});
}
function S({ direction: e }) {
	return /* @__PURE__ */ g("div", {
		style: {
			position: "relative",
			width: 42,
			height: 30,
			borderRadius: 4,
			border: "1px solid var(--border-strong)",
			backgroundColor: "var(--bg-surface)",
			boxSizing: "border-box"
		},
		children: [e === "vertical" || e === "grid-2x2" ? /* @__PURE__ */ h("div", { style: {
			position: "absolute",
			left: "50%",
			top: 2,
			bottom: 2,
			borderLeft: "1.5px dashed #dc2626"
		} }) : null, e === "horizontal" || e === "grid-2x2" ? /* @__PURE__ */ h("div", { style: {
			position: "absolute",
			top: "50%",
			left: 2,
			right: 2,
			borderTop: "1.5px dashed #dc2626"
		} }) : null]
	});
}
function C({ ctx: e }) {
	let t = l((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId());
	if (!l((t) => e.document.subscribe(t), () => e.document.getSnapshot()).isOpen) return null;
	let n = t === v;
	return /* @__PURE__ */ g("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		title: "PDF智能拼版、跨页分割、长页拼接与页面逆序",
		onClick: () => e.slots.openToolModal(n ? null : v),
		children: [/* @__PURE__ */ h(i, { size: 15 }), /* @__PURE__ */ h("span", { children: "拼版分割" })]
	});
}
function w({ ctx: e, onClose: i }) {
	let s = l((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [u, d] = c("nup"), [f, m] = c("2"), [_, v] = c("auto"), [C, w] = c(!0), [T, E] = c("vertical"), [D, O] = c("vertical"), [k, A] = c("8"), [j, M] = c("all"), [N, P] = c("1-4"), [F, I] = c(!1), [L, R] = c(null), [z, B] = c(null);
	if (!s.isOpen) return /* @__PURE__ */ h("p", {
		className: "sidebar-empty",
		children: "请先打开一个PDF文档后再进行拼版或分割操作。"
	});
	let V = () => {
		if (j === "all") return;
		let e = b(N, s.pageCount);
		return e.length === 0 ? (R(`请输入有效页码范围（共${s.pageCount}页，如1-4, 6）`), null) : e;
	}, H = async (t) => {
		if (F) return;
		R(null), B(null);
		let n = V();
		if (n === null) return;
		let r = { mode: u }, i = "页面拼版与重组", a = "impose";
		if (u === "nup") {
			let e = f === "booklet";
			r.perSheet = e ? 2 : Number(f), r.booklet = e, r.orientation = _, r.drawBorder = C, n && (r.pages = n), i = e ? "小册子双面排印" : `${f}合1拼版`, a = e ? "booklet" : `${f}up`;
		} else if (u === "split") r.direction = T, n && (r.pages = n), i = T === "grid-2x2" ? "页面2×2四分格拆分" : T === "horizontal" ? "页面上下分割" : "页面左右分割", a = "split";
		else if (u === "stitch") {
			let e = Math.max(0, Math.min(120, Number(k) || 0));
			r.direction = D, r.gapPt = e, n && (r.pages = n), i = D === "horizontal" ? "页面横向拼接" : "页面纵向拼接", a = "stitched";
		} else n && (r.pages = n), i = "页面逆序排列", a = "reversed";
		let o = t ? null : e.document.acquireHandle(), c = o ? e.document.getRawBytesFor(o) : e.document.getRawBytes();
		if (!c) R("未能读取当前PDF文档数据");
		else {
			I(!0);
			try {
				let n = await y(e, "impose-split-reverse", c, r);
				if (!n?.ok || !n.outputBytes) {
					R(n?.error || "执行页面重组失败");
					return;
				}
				let l = (n.data ?? n.meta)?.outputPageCount, u = typeof l == "number" ? `，输出共${l}页` : "";
				if (t) {
					let t = s.fileName.replace(/\.pdf$/i, "") || "document";
					await e.host.savePdfBytes(`${t}_${a}.pdf`, n.outputBytes) && B(`已另存为新PDF${u}`);
				} else await e.document.commitToHandle(o, n.outputBytes, void 0, { label: i }), B(`已完成${i}${u}，可按${p("Command+Z", e.host.platform)}撤销`);
			} catch (e) {
				R(e instanceof Error ? e.message : "执行页面重组失败");
			} finally {
				I(!1);
			}
		}
	}, U = (e) => /* @__PURE__ */ g("div", {
		className: "tool-form-row",
		style: { alignItems: "flex-end" },
		children: [/* @__PURE__ */ g("div", {
			className: "tool-field",
			children: [/* @__PURE__ */ h("span", { children: "应用页面范围" }), /* @__PURE__ */ g("div", {
				className: "tool-seg-group",
				children: [/* @__PURE__ */ g("button", {
					type: "button",
					className: `tool-seg-btn${j === "all" ? " is-active" : ""}`,
					disabled: F,
					onClick: () => M("all"),
					children: [
						e,
						"（",
						s.pageCount,
						"页）"
					]
				}), /* @__PURE__ */ h("button", {
					type: "button",
					className: `tool-seg-btn${j === "range" ? " is-active" : ""}`,
					disabled: F,
					onClick: () => M("range"),
					children: "指定页码范围"
				})]
			})]
		}), j === "range" ? /* @__PURE__ */ g("label", {
			className: "tool-field",
			style: { maxWidth: 200 },
			children: [/* @__PURE__ */ g("span", { children: [
				"页码范围（共",
				s.pageCount,
				"页）"
			] }), /* @__PURE__ */ h("input", {
				type: "text",
				className: "tool-input",
				placeholder: "1-4, 6",
				value: N,
				onChange: (e) => P(e.target.value)
			})]
		}) : null]
	});
	return /* @__PURE__ */ g("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ g("div", {
				className: "tool-seg-group",
				children: [
					/* @__PURE__ */ h("button", {
						type: "button",
						className: `tool-seg-btn${u === "nup" ? " is-active" : ""}`,
						onClick: () => {
							d("nup"), R(null);
						},
						children: "智能拼版"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: `tool-seg-btn${u === "split" ? " is-active" : ""}`,
						onClick: () => {
							d("split"), R(null);
						},
						children: "分割页面"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: `tool-seg-btn${u === "stitch" ? " is-active" : ""}`,
						onClick: () => {
							d("stitch"), R(null);
						},
						children: "页面拼接"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: `tool-seg-btn${u === "reverse" ? " is-active" : ""}`,
						onClick: () => {
							d("reverse"), R(null);
						},
						children: "页面逆序"
					})
				]
			}),
			u === "nup" ? /* @__PURE__ */ g("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ h("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
							gap: 10
						},
						children: [
							{
								id: "2",
								title: "2合1拼版",
								desc: "每张A4纸合并排布2页内容，适合讲义打印"
							},
							{
								id: "4",
								title: "4合1拼版",
								desc: "每张A4纸按2×2网格排布4页，节省纸张"
							},
							{
								id: "6",
								title: "6合1拼版",
								desc: "每张A4纸按3×2网格排布6页，适合幻灯片缩印"
							},
							{
								id: "booklet",
								title: "小册子双面排印",
								desc: "按骑马钉对折顺序自动重排页序并双页并置"
							}
						].map((e) => /* @__PURE__ */ g("button", {
							type: "button",
							className: `tool-option-card${f === e.id ? " is-selected" : ""}`,
							style: {
								padding: "10px 12px",
								display: "flex",
								alignItems: "center",
								gap: 10,
								textAlign: "left",
								cursor: "pointer"
							},
							onClick: () => m(e.id),
							children: [/* @__PURE__ */ h(x, { preset: e.id }), /* @__PURE__ */ g("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 3,
									minWidth: 0
								},
								children: [/* @__PURE__ */ h("span", {
									style: {
										fontSize: 13,
										fontWeight: 600,
										color: "var(--text-primary)"
									},
									children: e.title
								}), /* @__PURE__ */ h("span", {
									style: {
										fontSize: 11.5,
										color: "var(--text-secondary)",
										lineHeight: 1.4
									},
									children: e.desc
								})]
							})]
						}, e.id))
					}),
					/* @__PURE__ */ g("div", {
						className: "tool-form-row",
						style: { alignItems: "center" },
						children: [/* @__PURE__ */ g("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ h("span", { children: "成纸方向" }), /* @__PURE__ */ h("div", {
								className: "tool-seg-group",
								children: [
									["auto", "自动适配"],
									["portrait", "纵向A4"],
									["landscape", "横向A4"]
								].map(([e, t]) => /* @__PURE__ */ h("button", {
									type: "button",
									className: `tool-seg-btn${_ === e ? " is-active" : ""}`,
									onClick: () => v(e),
									children: t
								}, e))
							})]
						}), /* @__PURE__ */ g("label", {
							className: "tool-checkbox-row",
							style: { marginTop: 20 },
							children: [/* @__PURE__ */ h("input", {
								type: "checkbox",
								checked: C,
								onChange: (e) => w(e.target.checked)
							}), /* @__PURE__ */ h("span", { children: "绘制页面边框与裁切线" })]
						})]
					}),
					U("全部页面")
				]
			}) : u === "split" ? /* @__PURE__ */ g("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [/* @__PURE__ */ h("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
						gap: 10
					},
					children: [
						{
							id: "vertical",
							title: "左右一分为二",
							desc: "沿垂直中线切开左右双页，适合跨页扫描书籍"
						},
						{
							id: "horizontal",
							title: "上下一分为二",
							desc: "沿水平中线切开上下半页，适合双栏或长幅页面"
						},
						{
							id: "grid-2x2",
							title: "2×2四分格",
							desc: "按左上、右上、左下、右下依次拆分为4张独立页"
						}
					].map((e) => /* @__PURE__ */ g("button", {
						type: "button",
						className: `tool-option-card${T === e.id ? " is-selected" : ""}`,
						style: {
							padding: 12,
							display: "flex",
							flexDirection: "column",
							alignItems: "flex-start",
							gap: 8,
							textAlign: "left",
							cursor: "pointer"
						},
						onClick: () => E(e.id),
						children: [
							/* @__PURE__ */ h(S, { direction: e.id }),
							/* @__PURE__ */ h("span", {
								style: {
									fontSize: 13,
									fontWeight: 600,
									color: "var(--text-primary)"
								},
								children: e.title
							}),
							/* @__PURE__ */ h("span", {
								style: {
									fontSize: 11.5,
									color: "var(--text-secondary)",
									lineHeight: 1.45
								},
								children: e.desc
							})
						]
					}, e.id))
				}), U("全部页面")]
			}) : u === "stitch" ? /* @__PURE__ */ g("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ g("div", {
						className: "tool-form-row",
						children: [/* @__PURE__ */ g("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ h("span", { children: "拼接方向" }), /* @__PURE__ */ g("div", {
								className: "tool-seg-group",
								children: [/* @__PURE__ */ h("button", {
									type: "button",
									className: `tool-seg-btn${D === "vertical" ? " is-active" : ""}`,
									onClick: () => O("vertical"),
									children: "纵向拼接为长页"
								}), /* @__PURE__ */ h("button", {
									type: "button",
									className: `tool-seg-btn${D === "horizontal" ? " is-active" : ""}`,
									onClick: () => O("horizontal"),
									children: "横向拼接为宽幅长卷"
								})]
							})]
						}), /* @__PURE__ */ g("label", {
							className: "tool-field",
							style: { maxWidth: 170 },
							children: [/* @__PURE__ */ h("span", { children: "页间留白间距（磅）" }), /* @__PURE__ */ h("input", {
								type: "number",
								className: "tool-input",
								min: 0,
								max: 120,
								value: k,
								onChange: (e) => A(e.target.value)
							})]
						})]
					}),
					U("合并全部页面"),
					/* @__PURE__ */ h("div", {
						style: {
							fontSize: 12,
							color: "var(--text-muted)",
							lineHeight: 1.55
						},
						children: "所选页面将保持矢量清晰度无缝拼接为单页PDF，适合长图浏览、长表格核对与整页归档。"
					})
				]
			}) : /* @__PURE__ */ h("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: /* @__PURE__ */ g("div", {
					style: {
						padding: 14,
						borderRadius: 10,
						backgroundColor: "var(--bg-chrome)",
						border: "1px solid var(--border-subtle)",
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [
						/* @__PURE__ */ g("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 8
							},
							children: [/* @__PURE__ */ h(t, {
								size: 16,
								color: "var(--accent)"
							}), /* @__PURE__ */ h("span", {
								style: {
									fontSize: 13.5,
									fontWeight: 600,
									color: "var(--text-primary)"
								},
								children: "反转页面排列顺序"
							})]
						}),
						/* @__PURE__ */ h("div", {
							style: {
								fontSize: 12.5,
								color: "var(--text-secondary)",
								lineHeight: 1.55
							},
							children: "适用于扫描仪倒序进纸、单面翻面补扫或反向装订文稿的快速纠偏，保持页面原始尺寸与书签内容不变。"
						}),
						U("反转全书页面")
					]
				})
			}),
			L ? /* @__PURE__ */ h("div", {
				className: "tool-error-banner",
				children: L
			}) : null,
			z ? /* @__PURE__ */ h("div", {
				className: "tool-success-banner",
				children: z
			}) : null,
			/* @__PURE__ */ g("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "hub-btn",
						onClick: i,
						children: "关闭"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "hub-btn",
						disabled: F,
						onClick: () => void H(!0),
						children: "另存为新PDF"
					}),
					/* @__PURE__ */ g("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: F,
						onClick: () => void H(!1),
						children: [h(u === "nup" ? f === "booklet" ? n : r : u === "split" ? a : u === "stitch" ? o : t, { size: 14 }), /* @__PURE__ */ h("span", { children: F ? "正在处理" : u === "nup" ? "应用智能拼版" : u === "split" ? "应用页面分割" : u === "stitch" ? "生成拼接长页" : "执行页面逆序" })]
					})
				]
			})
		]
	});
}
var T = {
	name: _,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: `${_}.btn`,
			pluginId: _,
			order: 66,
			label: "拼版分割",
			placement: "ribbon",
			render: () => /* @__PURE__ */ h(C, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: v,
			pluginId: _,
			order: 66,
			title: "智能拼版、分割与逆序",
			summary: "支持多合一与小册子拼版、跨页扫描拆分、多页无缝拼接以及页面逆序重排",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ h(i, { size: 16 }),
			render: (t) => /* @__PURE__ */ h(w, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerContextMenuItem(e, {
			id: `${_}.ctx-open`,
			pluginId: _,
			group: "organize",
			order: 45,
			scopes: ["page", "thumbnail"],
			label: "智能拼版、分割与逆序",
			onSelect: () => {
				e.slots.openToolModal(v);
			}
		});
	}
}, E = T, D = {
	id: "ext.page-impose-split",
	name: "智能拼版、分割与逆序",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持将多页按多合一或小册子方式拼版输出，并提供跨页扫描书拆分、多页无缝拼接与页面逆序重排。",
	capabilities: [
		"多合一与小册子双面拼版排印",
		"跨页扫描一分为二与2×2四分格拆页",
		"多页纵横无缝拼接与一键页面逆序"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: T
};
export { D as default, D as manifest, E as plugin };
