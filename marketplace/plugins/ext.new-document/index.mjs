// @batpdf-manifest {"id":"ext.new-document","name":"新建文档与笔记纸模板","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"快速创建纯白空白文档、横线信笺、方格纸、点阵纸、康奈尔笔记页与双栏排版草稿纸，并可直接追加到当前文档末尾。","capabilities":["纯白空白文档一键创建","横线方格点阵康奈尔纸模板","支持新建标签页或追加到当前PDF"],"inject":["document","slots","host"]}
var e = globalThis.__BATPDF_SDK__.lucideReact.FilePlus2, t = globalThis.__BATPDF_SDK__.pdfLib, n = t.PDFDocument, r = t.rgb, i = globalThis.__BATPDF_SDK__.React, a = i.useState, o = i.useSyncExternalStore, s = globalThis.__BATPDF_SDK__.jsxRuntime, c = s.jsx, l = s.jsxs, u = "ext.new-document.modal", d = {
	a4: {
		label: "A4竖版",
		width: 595.28,
		height: 841.89
	},
	letter: {
		label: "Letter信纸",
		width: 612,
		height: 792
	},
	a5: {
		label: "A5便携笔记",
		width: 419.53,
		height: 595.28
	},
	slide169: {
		label: "16比9宽屏讲稿",
		width: 960,
		height: 540
	}
}, f = [
	{
		value: "blank",
		label: "纯白空白页",
		desc: "无边框纯白纸张，适合自由书写与排版"
	},
	{
		value: "lined",
		label: "横线信笺纸",
		desc: "等距浅灰横线，适合课堂笔记与摘抄"
	},
	{
		value: "grid",
		label: "方格坐标纸",
		desc: "均分方格网，适合草图绘制与公式推导"
	},
	{
		value: "dot",
		label: "点阵手账纸",
		desc: "柔和点阵定位，兼顾工整排版与视觉整洁"
	},
	{
		value: "cornell",
		label: "康奈尔笔记页",
		desc: "左侧线索栏、右侧正文区与底部总结区"
	},
	{
		value: "twocolumn",
		label: "双栏论文草稿纸",
		desc: "左右双栏辅助边界，便于学术结构草拟"
	}
];
function p(e, t, n, i) {
	e.drawRectangle({
		x: 0,
		y: 0,
		width: n,
		height: i,
		color: r(1, 1, 1)
	});
	let a = r(.84, .85, .87), o = r(.72, .75, .82);
	if (t === "lined") for (let t = i - 56; t >= 48; t -= 24) e.drawLine({
		start: {
			x: 48,
			y: t
		},
		end: {
			x: n - 48,
			y: t
		},
		thickness: .6,
		color: a
	});
	else if (t === "grid") {
		for (let t = 40; t <= n - 40; t += 20) e.drawLine({
			start: {
				x: t,
				y: 40
			},
			end: {
				x: t,
				y: i - 40
			},
			thickness: .45,
			color: a
		});
		for (let t = 40; t <= i - 40; t += 20) e.drawLine({
			start: {
				x: 40,
				y: t
			},
			end: {
				x: n - 40,
				y: t
			},
			thickness: .45,
			color: a
		});
	} else if (t === "dot") for (let t = 42; t <= n - 42; t += 18) for (let n = 42; n <= i - 42; n += 18) e.drawCircle({
		x: t,
		y: n,
		size: .85,
		color: o
	});
	else if (t === "cornell") {
		let t = Math.round(n * .28), r = Math.round(i * .16), s = i - 56;
		e.drawLine({
			start: {
				x: 36,
				y: s
			},
			end: {
				x: n - 36,
				y: s
			},
			thickness: 1,
			color: o
		}), e.drawLine({
			start: {
				x: 36,
				y: r
			},
			end: {
				x: n - 36,
				y: r
			},
			thickness: 1,
			color: o
		}), e.drawLine({
			start: {
				x: t,
				y: r
			},
			end: {
				x: t,
				y: s
			},
			thickness: 1,
			color: o
		});
		for (let i = s - 24; i > r + 12; i -= 22) e.drawLine({
			start: {
				x: t + 12,
				y: i
			},
			end: {
				x: n - 36,
				y: i
			},
			thickness: .5,
			color: a
		});
	} else if (t === "twocolumn") {
		let t = (n - 88 - 20) / 2;
		e.drawRectangle({
			x: 44,
			y: 48,
			width: t,
			height: i - 96,
			borderColor: a,
			borderWidth: .6
		}), e.drawRectangle({
			x: 44 + t + 20,
			y: 48,
			width: t,
			height: i - 96,
			borderColor: a,
			borderWidth: .6
		});
	}
}
async function m(e = {}) {
	let t = Math.max(1, Math.min(50, Math.round(e.pageCount ?? 1))), r = e.template ?? "blank", i = d[e.sizeKey ?? "a4"], a = await n.create();
	for (let e = 0; e < t; e++) p(a.addPage([i.width, i.height]), r, i.width, i.height);
	return new Uint8Array(await a.save());
}
function h({ ctx: t }) {
	let n = o((e) => t.slots.subscribe(e), () => t.slots.getActiveToolModalId()) === u;
	return /* @__PURE__ */ l("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		title: "新建空白PDF文档或模板纸张",
		onClick: () => t.slots.openToolModal(n ? null : u),
		children: [/* @__PURE__ */ c(e, { size: 15 }), /* @__PURE__ */ c("span", { children: "新建文档" })]
	});
}
function g({ ctx: e, onClose: t }) {
	let r = o((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [i, s] = a("未命名文档"), [u, h] = a("blank"), [g, _] = a("a4"), [v, y] = a(1), [b, x] = a("new-tab"), [S, C] = a(!1), [w, T] = a(null), E = async () => {
		C(!0), T(null);
		try {
			if (b === "append-current" && r.isOpen) {
				if (r.isEncrypted) throw Error("当前文档受密码保护，请先在文档安全工具中解密后再追加空白页");
				let i = e.document, a = await i.acquireHandle?.(), o = a ? await i.getRawBytesFor?.(a) ?? e.document.getRawBytes() : e.document.getRawBytes();
				if (!o) throw Error("当前文档字节流暂不可用");
				let s;
				try {
					s = await n.load(o);
				} catch {
					throw Error("无法直接解析当前PDF（可能存在加密保护），请先解密后再追加页面");
				}
				let c = d[g];
				for (let e = 0; e < Math.max(1, Math.min(30, v)); e++) p(s.addPage([c.width, c.height]), u, c.width, c.height);
				let l = new Uint8Array(await s.save());
				a && i.commitToHandle ? await i.commitToHandle(a, l) : await e.document.replaceDocumentBytes(l), t();
				return;
			}
			let a = await m({
				pageCount: v,
				template: u,
				sizeKey: g
			}), o = i.trim().replace(/\.pdf$/i, "") || "未命名文档";
			await e.document.openFromBytes(a, `${o}.pdf`, null), t();
		} catch (e) {
			T(e instanceof Error ? e.message : "新建空白文档失败");
		} finally {
			C(!1);
		}
	};
	return /* @__PURE__ */ l("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ l("div", {
				className: "tool-form-row",
				children: [
					/* @__PURE__ */ l("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ c("span", { children: "文档名称" }), /* @__PURE__ */ c("input", {
							className: "tool-input",
							type: "text",
							value: i,
							onChange: (e) => s(e.target.value),
							placeholder: "论文草稿",
							disabled: b === "append-current"
						})]
					}),
					/* @__PURE__ */ l("label", {
						className: "tool-field",
						children: [/* @__PURE__ */ c("span", { children: "纸张规格" }), /* @__PURE__ */ c("select", {
							className: "tool-input",
							value: g,
							onChange: (e) => _(e.target.value),
							children: Object.keys(d).map((e) => /* @__PURE__ */ c("option", {
								value: e,
								children: d[e].label
							}, e))
						})]
					}),
					/* @__PURE__ */ l("label", {
						className: "tool-field",
						style: { maxWidth: 110 },
						children: [/* @__PURE__ */ c("span", { children: "初始页数" }), /* @__PURE__ */ c("input", {
							className: "tool-input",
							type: "number",
							min: 1,
							max: 30,
							value: v,
							onChange: (e) => y(Math.max(1, Math.min(30, Number(e.target.value) || 1)))
						})]
					})
				]
			}),
			/* @__PURE__ */ l("div", {
				className: "tool-field",
				children: [/* @__PURE__ */ c("span", { children: "纸张模板" }), /* @__PURE__ */ c("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
						gap: 8
					},
					children: f.map((e) => /* @__PURE__ */ l("button", {
						type: "button",
						className: `tool-option-card${u === e.value ? " is-selected" : ""}`,
						style: {
							textAlign: "left",
							padding: "10px 12px",
							cursor: "pointer"
						},
						onClick: () => h(e.value),
						children: [/* @__PURE__ */ c("div", {
							style: {
								fontWeight: 600,
								fontSize: 13
							},
							children: e.label
						}), /* @__PURE__ */ c("div", {
							style: {
								fontSize: 11.5,
								color: "var(--text-muted)",
								marginTop: 2
							},
							children: e.desc
						})]
					}, e.value))
				})]
			}),
			r.isOpen ? /* @__PURE__ */ l("div", {
				className: "tool-seg-group",
				children: [/* @__PURE__ */ c("button", {
					type: "button",
					className: `tool-seg-btn${b === "new-tab" ? " is-active" : ""}`,
					onClick: () => x("new-tab"),
					children: "作为新标签页打开"
				}), /* @__PURE__ */ c("button", {
					type: "button",
					className: `tool-seg-btn${b === "append-current" ? " is-active" : ""}`,
					onClick: () => x("append-current"),
					children: "追加到当前文档末尾"
				})]
			}) : null,
			w ? /* @__PURE__ */ c("div", {
				className: "tool-error-banner",
				children: w
			}) : null,
			/* @__PURE__ */ l("div", {
				className: "tool-modal-actions",
				children: [/* @__PURE__ */ c("button", {
					type: "button",
					className: "hub-btn",
					onClick: t,
					children: "取消"
				}), /* @__PURE__ */ c("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: S,
					onClick: () => void E(),
					children: S ? "正在生成" : "立即创建"
				})]
			})
		]
	});
}
var _ = {
	name: "ext.new-document",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(t) {
		t.slots.registerToolbarItem(t, {
			id: "ext.new-document.btn",
			pluginId: "ext.new-document",
			order: 6,
			label: "新建文档",
			placement: "ribbon",
			render: () => /* @__PURE__ */ c(h, { ctx: t })
		}), t.slots.registerToolModal(t, {
			id: u,
			pluginId: "ext.new-document",
			order: 6,
			title: "新建文档",
			summary: "创建纯白空白文档、横线纸、方格纸或康奈尔笔记页，直接进入阅读和编辑",
			requiresOpenDocument: !1,
			icon: /* @__PURE__ */ c(e, { size: 16 }),
			render: (e) => /* @__PURE__ */ c(g, {
				ctx: t,
				onClose: e
			})
		});
	}
}, v = _, y = {
	id: "ext.new-document",
	name: "新建文档与笔记纸模板",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "快速创建纯白空白文档、横线信笺、方格纸、点阵纸、康奈尔笔记页与双栏排版草稿纸，并可直接追加到当前文档末尾。",
	capabilities: [
		"纯白空白文档一键创建",
		"横线方格点阵康奈尔纸模板",
		"支持新建标签页或追加到当前PDF"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	source: "marketplace",
	plugin: _
};
export { y as default, y as manifest, v as plugin };
