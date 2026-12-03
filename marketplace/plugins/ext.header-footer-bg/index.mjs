// @batpdf-manifest {"id":"ext.header-footer-bg","name":"页眉页脚、背景与超链接","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"支持6格页眉页脚排版与动态页码日期变量插入、纯色与图片纸底背景铺排，以及文档超链接浏览与增删管理。","capabilities":["6格页眉页脚与页码日期动态变量","纯色护眼纸底与本地图片背景设置","全书超链接查看、框选新增与删除"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ChevronLeft, n = e.ChevronRight, r = e.ExternalLink, i = e.FileText, a = e.Image, o = e.Link2, s = e.Paintbrush, c = e.Plus, l = e.RefreshCw, u = e.Trash2, d = globalThis.__BATPDF_SDK__.React, f = d.useEffect, p = d.useRef, m = d.useState, h = d.useSyncExternalStore;
// src/kernel/utils/platform.ts
function g(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function _(e) {
	let t = g(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function v(e) {
	return _(e) === "platform-darwin";
}
function y(e, t) {
	return e ? v(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var b = globalThis.__BATPDF_SDK__.jsxRuntime, ee = b.Fragment, x = b.jsx, S = b.jsxs, C = "ext.header-footer-bg", w = "ext.header-footer-bg.modal", te = [
	{
		label: "米白宣纸",
		hex: "#FAF6EE"
	},
	{
		label: "护眼淡绿",
		hex: "#EBF4EC"
	},
	{
		label: "柔和淡蓝",
		hex: "#EDF4FC"
	},
	{
		label: "暖黄旧纸",
		hex: "#F5EBD6"
	},
	{
		label: "浅灰纸底",
		hex: "#F2F3F5"
	}
], ne = [
	{
		key: "headerLeft",
		label: "页眉左侧",
		placeholder: "文档标题或章节"
	},
	{
		key: "headerCenter",
		label: "页眉居中",
		placeholder: "居中页眉内容"
	},
	{
		key: "headerRight",
		label: "页眉右侧",
		placeholder: "{date}"
	},
	{
		key: "footerLeft",
		label: "页脚左侧",
		placeholder: "部门或说明文字"
	},
	{
		key: "footerCenter",
		label: "页脚居中",
		placeholder: "第{page}页 共{total}页"
	},
	{
		key: "footerRight",
		label: "页脚右侧",
		placeholder: "{page}/{total}"
	}
];
async function T(e, t, n, r) {
	return e.host.runPythonPdfTool({
		action: t,
		inputBytes: n,
		options: r
	});
}
function re(e) {
	let t = 32768, n = "";
	for (let r = 0; r < e.length; r += t) {
		let i = e.subarray(r, Math.min(r + t, e.length));
		n += String.fromCharCode(...i);
	}
	return btoa(n);
}
function ie(e) {
	let t = e.toLowerCase();
	return t.endsWith(".jpg") || t.endsWith(".jpeg") ? "image/jpeg" : t.endsWith(".webp") ? "image/webp" : "image/png";
}
function ae(e, t) {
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
function oe({ ctx: e, fingerprint: r, pageNumber: i, pageCount: a, rect: o, existingLinks: s, onChangePage: c, onChangeRect: l }) {
	let u = p(null), d = p(null), [h, g] = m(null), [_, v] = m(!1);
	f(() => {
		let t = e.document.getPdfProxy(), n = u.current;
		if (!t || !n) return;
		let r = !1, a = null;
		return v(!0), (async () => {
			try {
				let e = await t.getPage(i);
				if (r) return;
				let o = e.getViewport({ scale: 1 }), s = 230 / Math.max(1, o.width), c = e.getViewport({ scale: s }), l = Math.min(window.devicePixelRatio || 1, 2);
				n.width = Math.max(1, Math.round(c.width * l)), n.height = Math.max(1, Math.round(c.height * l)), n.style.width = `${Math.round(c.width)}px`, n.style.height = `${Math.round(c.height)}px`;
				let u = n.getContext("2d");
				if (!u) return;
				a = e.render({
					canvasContext: u,
					canvas: n,
					viewport: c,
					transform: l === 1 ? void 0 : [
						l,
						0,
						0,
						l,
						0,
						0
					]
				}), await a.promise;
			} catch {} finally {
				r || v(!1);
			}
		})(), () => {
			r = !0;
			try {
				a?.cancel?.();
			} catch {}
		};
	}, [
		e,
		r,
		i
	]);
	let y = (e) => {
		let t = e.currentTarget.getBoundingClientRect();
		return {
			x: Math.max(0, Math.min(1, (e.clientX - t.left) / Math.max(1, t.width))),
			y: Math.max(0, Math.min(1, (e.clientY - t.top) / Math.max(1, t.height)))
		};
	}, b = h ?? o, ee = s.filter((e) => e.pageNumber === i);
	return /* @__PURE__ */ S("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 8,
			alignItems: "center"
		},
		children: [
			/* @__PURE__ */ S("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 6
				},
				children: [
					/* @__PURE__ */ x("button", {
						type: "button",
						className: "icon-btn-sm",
						disabled: i <= 1,
						title: "上一页",
						onClick: () => c(Math.max(1, i - 1)),
						children: /* @__PURE__ */ x(t, { size: 14 })
					}),
					/* @__PURE__ */ S("span", {
						style: {
							fontSize: 12,
							color: "var(--text-secondary)"
						},
						children: [
							"第",
							i,
							"页共",
							a,
							"页"
						]
					}),
					/* @__PURE__ */ x("button", {
						type: "button",
						className: "icon-btn-sm",
						disabled: i >= a,
						title: "下一页",
						onClick: () => c(Math.min(a, i + 1)),
						children: /* @__PURE__ */ x(n, { size: 14 })
					})
				]
			}),
			/* @__PURE__ */ S("div", {
				style: {
					position: "relative",
					display: "inline-block",
					cursor: "crosshair",
					userSelect: "none",
					touchAction: "none",
					borderRadius: 4,
					overflow: "hidden",
					boxShadow: "var(--page-shadow)",
					border: "1px solid var(--border-subtle)",
					backgroundColor: "#ffffff"
				},
				onPointerDown: (e) => {
					if (e.button !== 0) return;
					e.currentTarget.setPointerCapture(e.pointerId);
					let t = y(e);
					d.current = t, g({
						x: t.x,
						y: t.y,
						width: 0,
						height: 0
					});
				},
				onPointerMove: (e) => {
					let t = d.current;
					if (!t) return;
					let n = y(e);
					g({
						x: Math.min(t.x, n.x),
						y: Math.min(t.y, n.y),
						width: Math.abs(n.x - t.x),
						height: Math.abs(n.y - t.y)
					});
				},
				onPointerUp: () => {
					if (!d.current) return;
					let e = h;
					d.current = null, g(null), e && e.width >= .015 && e.height >= .01 && l({
						x: Number(e.x.toFixed(4)),
						y: Number(e.y.toFixed(4)),
						width: Number(e.width.toFixed(4)),
						height: Number(e.height.toFixed(4))
					});
				},
				onPointerCancel: () => {
					d.current = null, g(null);
				},
				children: [
					/* @__PURE__ */ x("canvas", {
						ref: u,
						style: {
							display: "block",
							opacity: _ ? .65 : 1
						}
					}),
					ee.map((e) => /* @__PURE__ */ x("div", { style: {
						position: "absolute",
						left: `${e.rect.x * 100}%`,
						top: `${e.rect.y * 100}%`,
						width: `${e.rect.width * 100}%`,
						height: `${e.rect.height * 100}%`,
						border: "1px solid rgba(5, 150, 105, 0.75)",
						backgroundColor: "rgba(16, 185, 129, 0.14)",
						pointerEvents: "none",
						boxSizing: "border-box"
					} }, `${e.pageNumber}-${e.index}`)),
					b.width > .004 && b.height > .004 ? /* @__PURE__ */ x("div", { style: {
						position: "absolute",
						left: `${b.x * 100}%`,
						top: `${b.y * 100}%`,
						width: `${b.width * 100}%`,
						height: `${b.height * 100}%`,
						border: "2px dashed #2563eb",
						backgroundColor: "rgba(37, 99, 235, 0.16)",
						pointerEvents: "none",
						boxSizing: "border-box"
					} }) : null
				]
			}),
			/* @__PURE__ */ x("span", {
				style: {
					fontSize: 11.5,
					color: "var(--text-muted)"
				},
				children: "在缩略页上拖拽框选新建链接热区"
			})
		]
	});
}
function E({ ctx: e }) {
	let t = h((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId());
	if (!h((t) => e.document.subscribe(t), () => e.document.getSnapshot()).isOpen) return null;
	let n = t === w;
	return /* @__PURE__ */ S("button", {
		type: "button",
		className: `toolbar-plugin-btn${n ? " is-active" : ""}`,
		title: "配置PDF页眉页脚、页面纯色或图片背景以及管理文档超链接",
		onClick: () => e.slots.openToolModal(n ? null : w),
		children: [/* @__PURE__ */ x(s, { size: 15 }), /* @__PURE__ */ x("span", { children: "页眉背景" })]
	});
}
function se({ ctx: e, onClose: t }) {
	let n = h((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [d, p] = m("header-footer"), [g, _] = m({
		headerLeft: "",
		headerCenter: "",
		headerRight: "",
		footerLeft: "",
		footerCenter: "第{page}页 共{total}页",
		footerRight: ""
	}), [v, b] = m("footerCenter"), [C, w] = m("10"), [E, se] = m("24"), [D, O] = m("1"), [k, ce] = m("#4B5563"), [A, j] = m("all"), [le, ue] = m("1-5"), [M, de] = m("color"), [N, P] = m("#FAF6EE"), [F, fe] = m(""), [pe, me] = m(""), [I, he] = m(""), [L, ge] = m(.45), [R, _e] = m("cover"), [z, B] = m("all"), [ve, ye] = m("1-5"), [V, be] = m([]), [H, xe] = m(!1), [U, W] = m(n.currentPage || 1), [G, Se] = m("uri"), [Ce, we] = m("https://"), [Te, Ee] = m("1"), [K, De] = m({
		x: .12,
		y: .12,
		width: .36,
		height: .06
	}), [q, J] = m(!1), [Y, X] = m(null), [Oe, Z] = m(null);
	f(() => {
		W(n.currentPage || 1);
	}, [n.fingerprint, n.currentPage]);
	let ke = async () => {
		let t = e.document.getRawBytes();
		if (t) {
			xe(!0), X(null);
			try {
				let n = await T(e, "header-footer-bg-links", t, { mode: "list-links" });
				if (!n?.ok) {
					X(n?.error || "读取文档超链接失败");
					return;
				}
				let r = n.data ?? n.meta;
				be(Array.isArray(r?.links) ? r.links : []);
			} catch (e) {
				X(e instanceof Error ? e.message : "读取文档超链接失败");
			} finally {
				xe(!1);
			}
		}
	};
	if (f(() => {
		d === "links" && n.isOpen && ke();
	}, [
		d,
		n.fingerprint,
		n.revision
	]), !n.isOpen) return /* @__PURE__ */ x("p", {
		className: "sidebar-empty",
		children: "请先打开一个PDF文档后再设置页眉页脚、背景或超链接。"
	});
	let Q = (e) => {
		_((t) => ({
			...t,
			[v]: `${t[v]}${e}`
		}));
	}, Ae = (e, t) => {
		if (e === "all") return;
		if (e === "current") return [n.currentPage];
		let r = ae(t, n.pageCount);
		return r.length === 0 ? (X(`请输入有效页码范围（共${n.pageCount}页，如1-3, 5）`), null) : r;
	}, je = async () => {
		X(null);
		let t = (await e.host.pickMultipleFiles({
			title: "选择背景图片",
			accept: ".png,.jpg,.jpeg,.webp",
			extensions: [
				"png",
				"jpg",
				"jpeg",
				"webp"
			],
			filters: [{
				name: "图片文件",
				extensions: [
					"png",
					"jpg",
					"jpeg",
					"webp"
				]
			}]
		}))[0];
		if (!t || t.bytes.byteLength === 0) return;
		if (t.bytes.byteLength > 16777216) {
			X("背景图片体积超过16MB，请选用更小尺寸的图片");
			return;
		}
		let n = re(t.bytes);
		fe(t.name), me(n), he(`data:${ie(t.name)};base64,${n}`);
	}, Me = async (t) => {
		if (q) return;
		X(null), Z(null);
		let r = {}, i = "添加页眉页脚", a = "hf";
		if (d === "header-footer") {
			if (!Object.values(g).some((e) => e.trim().length > 0)) {
				X("请至少填写一格页眉或页脚文字");
				return;
			}
			let e = Ae(A, le);
			if (e === null) return;
			r.mode = "header-footer", r.headerLeft = g.headerLeft, r.headerCenter = g.headerCenter, r.headerRight = g.headerRight, r.footerLeft = g.footerLeft, r.footerCenter = g.footerCenter, r.footerRight = g.footerRight, r.fontSize = Math.max(6, Math.min(36, Number(C) || 10)), r.marginPt = Math.max(8, Math.min(120, Number(E) || 24)), r.startNumber = Math.max(1, Math.floor(Number(D) || 1)), r.colorHex = k, e && (r.pages = e);
		} else {
			let e = Ae(z, ve);
			if (e === null) return;
			if (M === "image" && !pe) {
				X("请先选择一张本地背景图片");
				return;
			}
			r.mode = "background", r.bgType = M, r.opacity = Math.max(.05, Math.min(1, L)), M === "color" ? r.colorHex = N : (r.imageBase64 = pe, r.scaleMode = R), e && (r.pages = e), i = M === "color" ? "设置纯色文档背景" : "设置图片文档背景", a = "bg";
		}
		let o = t ? null : e.document.acquireHandle(), s = o ? e.document.getRawBytesFor(o) : e.document.getRawBytes();
		if (s) {
			J(!0);
			try {
				let c = await T(e, "header-footer-bg-links", s, r);
				if (!c?.ok || !c.outputBytes) {
					X(c?.error || "应用排版设置失败");
					return;
				}
				let l = c.data ?? c.meta, u = typeof l?.appliedPages == "number" ? `共${l.appliedPages}页` : "";
				if (t) {
					let t = n.fileName.replace(/\.pdf$/i, "") || "document";
					await e.host.savePdfBytes(`${t}_${a}.pdf`, c.outputBytes) && Z(`已另存为新PDF${u ? `，处理${u}` : ""}`);
				} else await e.document.commitToHandle(o, c.outputBytes, void 0, { label: i }), Z(`已完成${i}${u ? `（${u}）` : ""}，可按${y("Command+Z", e.host.platform)}撤销`);
			} catch (e) {
				X(e instanceof Error ? e.message : "应用排版设置失败");
			} finally {
				J(!1);
			}
		}
	}, Ne = async () => {
		if (q) return;
		X(null), Z(null);
		let t = {
			mode: "add-link",
			pageNumber: Math.max(1, Math.min(n.pageCount, U)),
			rect: K,
			linkType: G
		};
		if (G === "uri") {
			let e = Ce.trim();
			if (!/^https?:\/\/\S+/i.test(e)) {
				X("请输入以http://或https://开头的有效网址");
				return;
			}
			t.uri = e;
		} else {
			let e = Math.floor(Number(Te));
			if (!Number.isFinite(e) || e < 1 || e > n.pageCount) {
				X(`目标页码需在1至${n.pageCount}之间`);
				return;
			}
			t.destPage = e;
		}
		let r = e.document.acquireHandle(), i = r ? e.document.getRawBytesFor(r) : e.document.getRawBytes();
		if (i) {
			J(!0);
			try {
				let n = await T(e, "header-footer-bg-links", i, t);
				if (!n?.ok || !n.outputBytes) {
					X(n?.error || "新增超链接失败");
					return;
				}
				await e.document.commitToHandle(r, n.outputBytes, void 0, { label: "新增PDF超链接" }), Z(`已在第${U}页新增超链接，可按${y("Command+Z", e.host.platform)}撤销`);
			} catch (e) {
				X(e instanceof Error ? e.message : "新增超链接失败");
			} finally {
				J(!1);
			}
		}
	}, Pe = async (t) => {
		if (q) return;
		X(null), Z(null);
		let n = e.document.acquireHandle(), r = n ? e.document.getRawBytesFor(n) : e.document.getRawBytes();
		if (r) {
			J(!0);
			try {
				let i = await T(e, "header-footer-bg-links", r, {
					mode: "delete-link",
					pageNumber: t.pageNumber,
					index: t.index
				});
				if (!i?.ok || !i.outputBytes) {
					X(i?.error || "删除超链接失败");
					return;
				}
				await e.document.commitToHandle(n, i.outputBytes, void 0, { label: "删除PDF超链接" }), Z(`已删除第${t.pageNumber}页超链接，可按${y("Command+Z", e.host.platform)}撤销`);
			} catch (e) {
				X(e instanceof Error ? e.message : "删除超链接失败");
			} finally {
				J(!1);
			}
		}
	}, $ = (e, t) => {
		let n = Math.max(0, Math.min(100, Number(t) || 0)) / 100;
		De((t) => ({
			...t,
			[e]: Number(n.toFixed(4))
		}));
	};
	return /* @__PURE__ */ S("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ S("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ S("div", {
					className: "tool-seg-group",
					children: [
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `tool-seg-btn${d === "header-footer" ? " is-active" : ""}`,
							onClick: () => {
								p("header-footer"), X(null);
							},
							children: "页眉页脚"
						}),
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `tool-seg-btn${d === "background" ? " is-active" : ""}`,
							onClick: () => {
								p("background"), X(null);
							},
							children: "文档背景"
						}),
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `tool-seg-btn${d === "links" ? " is-active" : ""}`,
							onClick: () => {
								p("links"), X(null);
							},
							children: "超链接管理"
						})
					]
				}), d === "links" ? /* @__PURE__ */ S("button", {
					type: "button",
					className: "hub-btn",
					style: {
						height: 30,
						fontSize: 12.5
					},
					disabled: H || q,
					onClick: () => void ke(),
					children: [/* @__PURE__ */ x(l, { size: 13 }), /* @__PURE__ */ x("span", { children: H ? "正在读取" : "刷新链接" })]
				}) : null]
			}),
			d === "header-footer" ? /* @__PURE__ */ S("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ S("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 6,
							flexWrap: "wrap"
						},
						children: [
							/* @__PURE__ */ x("span", {
								style: {
									fontSize: 12,
									color: "var(--text-muted)"
								},
								children: "快捷插入变量"
							}),
							/* @__PURE__ */ S("button", {
								type: "button",
								className: "hub-btn",
								style: {
									height: 26,
									fontSize: 12,
									padding: "0 9px"
								},
								onClick: () => Q("{page}"),
								children: ["插入当前页 ", "{page}"]
							}),
							/* @__PURE__ */ S("button", {
								type: "button",
								className: "hub-btn",
								style: {
									height: 26,
									fontSize: 12,
									padding: "0 9px"
								},
								onClick: () => Q("{total}"),
								children: ["插入总页数 ", "{total}"]
							}),
							/* @__PURE__ */ S("button", {
								type: "button",
								className: "hub-btn",
								style: {
									height: 26,
									fontSize: 12,
									padding: "0 9px"
								},
								onClick: () => Q("{date}"),
								children: ["插入日期 ", "{date}"]
							}),
							/* @__PURE__ */ x("button", {
								type: "button",
								className: "hub-btn",
								style: {
									height: 26,
									fontSize: 12,
									padding: "0 9px",
									marginLeft: "auto"
								},
								onClick: () => _({
									headerLeft: "",
									headerCenter: "",
									headerRight: "",
									footerLeft: "",
									footerCenter: "",
									footerRight: ""
								}),
								children: "清空6格"
							})
						]
					}),
					/* @__PURE__ */ x("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "repeat(3, minmax(0, 1fr))",
							gap: 10
						},
						children: ne.map((e) => /* @__PURE__ */ S("label", {
							className: "tool-field",
							style: { minWidth: 0 },
							children: [/* @__PURE__ */ x("span", { children: e.label }), /* @__PURE__ */ x("input", {
								type: "text",
								className: "tool-input",
								placeholder: e.placeholder,
								value: g[e.key],
								onFocus: () => b(e.key),
								onChange: (t) => _((n) => ({
									...n,
									[e.key]: t.target.value
								}))
							})]
						}, e.key))
					}),
					/* @__PURE__ */ S("div", {
						className: "tool-form-row",
						children: [
							/* @__PURE__ */ S("label", {
								className: "tool-field",
								style: { maxWidth: 115 },
								children: [/* @__PURE__ */ x("span", { children: "字号（磅）" }), /* @__PURE__ */ x("input", {
									type: "number",
									className: "tool-input",
									min: 6,
									max: 36,
									value: C,
									onChange: (e) => w(e.target.value)
								})]
							}),
							/* @__PURE__ */ S("label", {
								className: "tool-field",
								style: { maxWidth: 115 },
								children: [/* @__PURE__ */ x("span", { children: "页边距（磅）" }), /* @__PURE__ */ x("input", {
									type: "number",
									className: "tool-input",
									min: 8,
									max: 120,
									value: E,
									onChange: (e) => se(e.target.value)
								})]
							}),
							/* @__PURE__ */ S("label", {
								className: "tool-field",
								style: { maxWidth: 115 },
								children: [/* @__PURE__ */ x("span", { children: "起始页码" }), /* @__PURE__ */ x("input", {
									type: "number",
									className: "tool-input",
									min: 1,
									value: D,
									onChange: (e) => O(e.target.value)
								})]
							}),
							/* @__PURE__ */ S("label", {
								className: "tool-field",
								style: { maxWidth: 140 },
								children: [/* @__PURE__ */ x("span", { children: "文字颜色" }), /* @__PURE__ */ S("div", {
									style: {
										display: "flex",
										alignItems: "center",
										gap: 6
									},
									children: [/* @__PURE__ */ x("input", {
										type: "color",
										value: k,
										onChange: (e) => ce(e.target.value.toUpperCase()),
										style: {
											width: 34,
											height: 34,
											padding: 2,
											borderRadius: 6,
											border: "1px solid var(--border-strong)",
											backgroundColor: "var(--bg-chrome)",
											cursor: "pointer"
										}
									}), /* @__PURE__ */ x("input", {
										type: "text",
										className: "tool-input",
										value: k,
										onChange: (e) => ce(e.target.value)
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ S("div", {
						className: "tool-form-row",
						style: { alignItems: "flex-end" },
						children: [/* @__PURE__ */ S("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ x("span", { children: "应用页面" }), /* @__PURE__ */ S("div", {
								className: "tool-seg-group",
								children: [
									/* @__PURE__ */ x("button", {
										type: "button",
										className: `tool-seg-btn${A === "all" ? " is-active" : ""}`,
										onClick: () => j("all"),
										children: "全部页面"
									}),
									/* @__PURE__ */ S("button", {
										type: "button",
										className: `tool-seg-btn${A === "current" ? " is-active" : ""}`,
										onClick: () => j("current"),
										children: [
											"仅第",
											n.currentPage,
											"页"
										]
									}),
									/* @__PURE__ */ x("button", {
										type: "button",
										className: `tool-seg-btn${A === "range" ? " is-active" : ""}`,
										onClick: () => j("range"),
										children: "指定页码"
									})
								]
							})]
						}), A === "range" ? /* @__PURE__ */ S("label", {
							className: "tool-field",
							style: { maxWidth: 180 },
							children: [/* @__PURE__ */ S("span", { children: [
								"页码范围（共",
								n.pageCount,
								"页）"
							] }), /* @__PURE__ */ x("input", {
								type: "text",
								className: "tool-input",
								placeholder: "1-5, 8",
								value: le,
								onChange: (e) => ue(e.target.value)
							})]
						}) : null]
					})
				]
			}) : d === "background" ? /* @__PURE__ */ S("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [
					/* @__PURE__ */ S("div", {
						className: "tool-seg-group",
						children: [/* @__PURE__ */ x("button", {
							type: "button",
							className: `tool-seg-btn${M === "color" ? " is-active" : ""}`,
							onClick: () => de("color"),
							children: "纯色纸底背景"
						}), /* @__PURE__ */ x("button", {
							type: "button",
							className: `tool-seg-btn${M === "image" ? " is-active" : ""}`,
							onClick: () => de("image"),
							children: "本地图片背景"
						})]
					}),
					M === "color" ? /* @__PURE__ */ S("div", {
						className: "tool-modal-stack",
						style: { gap: 10 },
						children: [/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								flexWrap: "wrap",
								gap: 8
							},
							children: te.map((e) => /* @__PURE__ */ S("button", {
								type: "button",
								className: `tool-option-card${N.toUpperCase() === e.hex ? " is-selected" : ""}`,
								style: {
									padding: "6px 10px",
									display: "inline-flex",
									alignItems: "center",
									gap: 7,
									cursor: "pointer"
								},
								onClick: () => P(e.hex),
								children: [/* @__PURE__ */ x("span", { style: {
									width: 16,
									height: 16,
									borderRadius: 4,
									backgroundColor: e.hex,
									border: "1px solid var(--border-strong)"
								} }), /* @__PURE__ */ x("span", {
									style: { fontSize: 12.5 },
									children: e.label
								})]
							}, e.hex))
						}), /* @__PURE__ */ S("label", {
							className: "tool-field",
							style: { maxWidth: 200 },
							children: [/* @__PURE__ */ x("span", { children: "自定义底色" }), /* @__PURE__ */ S("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 8
								},
								children: [/* @__PURE__ */ x("input", {
									type: "color",
									value: N,
									onChange: (e) => P(e.target.value.toUpperCase()),
									style: {
										width: 38,
										height: 34,
										padding: 2,
										borderRadius: 6,
										border: "1px solid var(--border-strong)",
										backgroundColor: "var(--bg-chrome)",
										cursor: "pointer"
									}
								}), /* @__PURE__ */ x("input", {
									type: "text",
									className: "tool-input",
									value: N,
									onChange: (e) => P(e.target.value)
								})]
							})]
						})]
					}) : /* @__PURE__ */ S("div", {
						style: {
							padding: 12,
							borderRadius: 10,
							backgroundColor: "var(--bg-chrome)",
							border: "1px solid var(--border-subtle)",
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 12,
							flexWrap: "wrap"
						},
						children: [/* @__PURE__ */ S("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 10,
								minWidth: 0
							},
							children: [I ? /* @__PURE__ */ x("img", {
								src: I,
								alt: "背景图片预览",
								style: {
									width: 52,
									height: 52,
									objectFit: "cover",
									borderRadius: 6,
									border: "1px solid var(--border-strong)"
								}
							}) : /* @__PURE__ */ x("div", {
								style: {
									width: 52,
									height: 52,
									borderRadius: 6,
									border: "1px dashed var(--border-strong)",
									display: "flex",
									alignItems: "center",
									justifyContent: "center",
									color: "var(--text-muted)"
								},
								children: /* @__PURE__ */ x(a, { size: 20 })
							}), /* @__PURE__ */ S("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 3
								},
								children: [/* @__PURE__ */ x("span", {
									style: {
										fontSize: 13,
										fontWeight: 500,
										color: "var(--text-primary)"
									},
									children: F || "尚未选择背景图片"
								}), /* @__PURE__ */ x("span", {
									style: {
										fontSize: 11.5,
										color: "var(--text-muted)"
									},
									children: "支持PNG、JPG与WEBP格式，渲染于正文底层"
								})]
							})]
						}), /* @__PURE__ */ S("div", {
							style: {
								display: "inline-flex",
								gap: 6
							},
							children: [/* @__PURE__ */ S("button", {
								type: "button",
								className: "hub-btn",
								onClick: () => void je(),
								children: [/* @__PURE__ */ x(a, { size: 14 }), /* @__PURE__ */ x("span", { children: F ? "更换图片" : "选择本地图片" })]
							}), F ? /* @__PURE__ */ x("button", {
								type: "button",
								className: "hub-btn",
								onClick: () => {
									fe(""), me(""), he("");
								},
								children: "清除"
							}) : null]
						})]
					}),
					/* @__PURE__ */ S("div", {
						className: "tool-form-row",
						style: { alignItems: "center" },
						children: [/* @__PURE__ */ S("label", {
							className: "tool-field",
							children: [/* @__PURE__ */ S("span", { children: [
								"背景不透明度（",
								Math.round(L * 100),
								"%）"
							] }), /* @__PURE__ */ x("input", {
								type: "range",
								min: 5,
								max: 100,
								step: 5,
								value: Math.round(L * 100),
								onChange: (e) => ge(Number(e.target.value) / 100)
							})]
						}), M === "image" ? /* @__PURE__ */ S("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ x("span", { children: "缩放铺排方式" }), /* @__PURE__ */ S("div", {
								className: "tool-seg-group",
								children: [/* @__PURE__ */ x("button", {
									type: "button",
									className: `tool-seg-btn${R === "cover" ? " is-active" : ""}`,
									onClick: () => _e("cover"),
									children: "铺满页面"
								}), /* @__PURE__ */ x("button", {
									type: "button",
									className: `tool-seg-btn${R === "contain" ? " is-active" : ""}`,
									onClick: () => _e("contain"),
									children: "完整适应"
								})]
							})]
						}) : null]
					}),
					/* @__PURE__ */ S("div", {
						className: "tool-form-row",
						style: { alignItems: "flex-end" },
						children: [/* @__PURE__ */ S("div", {
							className: "tool-field",
							children: [/* @__PURE__ */ x("span", { children: "应用页面" }), /* @__PURE__ */ S("div", {
								className: "tool-seg-group",
								children: [
									/* @__PURE__ */ x("button", {
										type: "button",
										className: `tool-seg-btn${z === "all" ? " is-active" : ""}`,
										onClick: () => B("all"),
										children: "全部页面"
									}),
									/* @__PURE__ */ S("button", {
										type: "button",
										className: `tool-seg-btn${z === "current" ? " is-active" : ""}`,
										onClick: () => B("current"),
										children: [
											"仅第",
											n.currentPage,
											"页"
										]
									}),
									/* @__PURE__ */ x("button", {
										type: "button",
										className: `tool-seg-btn${z === "range" ? " is-active" : ""}`,
										onClick: () => B("range"),
										children: "指定页码"
									})
								]
							})]
						}), z === "range" ? /* @__PURE__ */ S("label", {
							className: "tool-field",
							style: { maxWidth: 180 },
							children: [/* @__PURE__ */ S("span", { children: [
								"页码范围（共",
								n.pageCount,
								"页）"
							] }), /* @__PURE__ */ x("input", {
								type: "text",
								className: "tool-input",
								placeholder: "1-5, 8",
								value: ve,
								onChange: (e) => ye(e.target.value)
							})]
						}) : null]
					})
				]
			}) : /* @__PURE__ */ x("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: /* @__PURE__ */ S("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "minmax(240px, 260px) minmax(0, 1fr)",
						gap: 14,
						alignItems: "start"
					},
					children: [/* @__PURE__ */ x("div", {
						style: {
							padding: 10,
							borderRadius: 10,
							backgroundColor: "var(--bg-desk)",
							border: "1px solid var(--border-subtle)"
						},
						children: /* @__PURE__ */ x(oe, {
							ctx: e,
							fingerprint: n.fingerprint,
							pageNumber: U,
							pageCount: n.pageCount,
							rect: K,
							existingLinks: V,
							onChangePage: W,
							onChangeRect: De
						})
					}), /* @__PURE__ */ S("div", {
						className: "tool-modal-stack",
						style: { gap: 10 },
						children: [/* @__PURE__ */ S("div", {
							style: {
								padding: 12,
								borderRadius: 10,
								backgroundColor: "var(--bg-chrome)",
								border: "1px solid var(--border-subtle)",
								display: "flex",
								flexDirection: "column",
								gap: 10
							},
							children: [
								/* @__PURE__ */ S("div", {
									style: {
										fontSize: 13,
										fontWeight: 600,
										color: "var(--text-primary)"
									},
									children: [
										"在第",
										U,
										"页新增超链接"
									]
								}),
								/* @__PURE__ */ S("div", {
									className: "tool-seg-group",
									children: [/* @__PURE__ */ x("button", {
										type: "button",
										className: `tool-seg-btn${G === "uri" ? " is-active" : ""}`,
										onClick: () => Se("uri"),
										children: "外部网址"
									}), /* @__PURE__ */ x("button", {
										type: "button",
										className: `tool-seg-btn${G === "goto" ? " is-active" : ""}`,
										onClick: () => Se("goto"),
										children: "页内跳转"
									})]
								}),
								G === "uri" ? /* @__PURE__ */ S("label", {
									className: "tool-field",
									children: [/* @__PURE__ */ x("span", { children: "目标网址（仅支持http或https）" }), /* @__PURE__ */ x("input", {
										type: "url",
										className: "tool-input",
										placeholder: "https://example.com",
										value: Ce,
										onChange: (e) => we(e.target.value)
									})]
								}) : /* @__PURE__ */ S("label", {
									className: "tool-field",
									style: { maxWidth: 160 },
									children: [/* @__PURE__ */ S("span", { children: [
										"跳转至页码（1至",
										n.pageCount,
										"）"
									] }), /* @__PURE__ */ x("input", {
										type: "number",
										className: "tool-input",
										min: 1,
										max: n.pageCount,
										value: Te,
										onChange: (e) => Ee(e.target.value)
									})]
								}),
								/* @__PURE__ */ S("div", {
									style: {
										display: "grid",
										gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
										gap: 6
									},
									children: [
										/* @__PURE__ */ S("label", {
											className: "tool-field",
											style: { minWidth: 0 },
											children: [/* @__PURE__ */ x("span", { children: "左%" }), /* @__PURE__ */ x("input", {
												type: "number",
												className: "tool-input",
												min: 0,
												max: 99,
												value: Math.round(K.x * 100),
												onChange: (e) => $("x", e.target.value)
											})]
										}),
										/* @__PURE__ */ S("label", {
											className: "tool-field",
											style: { minWidth: 0 },
											children: [/* @__PURE__ */ x("span", { children: "上%" }), /* @__PURE__ */ x("input", {
												type: "number",
												className: "tool-input",
												min: 0,
												max: 99,
												value: Math.round(K.y * 100),
												onChange: (e) => $("y", e.target.value)
											})]
										}),
										/* @__PURE__ */ S("label", {
											className: "tool-field",
											style: { minWidth: 0 },
											children: [/* @__PURE__ */ x("span", { children: "宽%" }), /* @__PURE__ */ x("input", {
												type: "number",
												className: "tool-input",
												min: 1,
												max: 100,
												value: Math.round(K.width * 100),
												onChange: (e) => $("width", e.target.value)
											})]
										}),
										/* @__PURE__ */ S("label", {
											className: "tool-field",
											style: { minWidth: 0 },
											children: [/* @__PURE__ */ x("span", { children: "高%" }), /* @__PURE__ */ x("input", {
												type: "number",
												className: "tool-input",
												min: 1,
												max: 100,
												value: Math.round(K.height * 100),
												onChange: (e) => $("height", e.target.value)
											})]
										})
									]
								}),
								/* @__PURE__ */ x("div", { children: /* @__PURE__ */ S("button", {
									type: "button",
									className: "hub-btn hub-btn-primary",
									disabled: q,
									onClick: () => void Ne(),
									children: [/* @__PURE__ */ x(c, { size: 14 }), /* @__PURE__ */ x("span", { children: q ? "正在写入" : "添加到当前文档" })]
								}) })
							]
						}), /* @__PURE__ */ S("div", {
							style: {
								display: "flex",
								flexDirection: "column",
								gap: 6
							},
							children: [/* @__PURE__ */ S("div", {
								style: {
									fontSize: 12.5,
									fontWeight: 500,
									color: "var(--text-secondary)"
								},
								children: [
									"文档已有超链接（共",
									V.length,
									"条）"
								]
							}), H ? /* @__PURE__ */ x("div", {
								style: {
									fontSize: 12.5,
									color: "var(--text-muted)",
									padding: "12px 0"
								},
								children: "正在扫描全书超链接对象"
							}) : V.length === 0 ? /* @__PURE__ */ x("div", {
								style: {
									padding: 14,
									borderRadius: 8,
									backgroundColor: "var(--bg-chrome)",
									border: "1px solid var(--border-subtle)",
									fontSize: 12.5,
									color: "var(--text-muted)"
								},
								children: "当前文档暂未检测到超链接。"
							}) : /* @__PURE__ */ x("div", {
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6,
									maxHeight: 200,
									overflowY: "auto"
								},
								children: V.map((t) => /* @__PURE__ */ S("div", {
									className: "tool-option-card",
									style: {
										padding: "8px 10px",
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 8
									},
									children: [/* @__PURE__ */ S("div", {
										style: {
											minWidth: 0,
											flex: 1,
											display: "flex",
											flexDirection: "column",
											gap: 2
										},
										children: [/* @__PURE__ */ S("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 6,
												fontSize: 12
											},
											children: [/* @__PURE__ */ S("span", {
												style: {
													fontWeight: 600,
													color: "var(--text-primary)"
												},
												children: [
													"第",
													t.pageNumber,
													"页"
												]
											}), /* @__PURE__ */ x("span", {
												style: {
													fontSize: 11,
													padding: "1px 6px",
													borderRadius: 999,
													backgroundColor: "var(--accent-tint)",
													color: "var(--text-secondary)"
												},
												children: t.kind === "uri" ? "外部网址" : t.kind === "goto" ? "页内跳转" : "交互链接"
											})]
										}), /* @__PURE__ */ x("div", {
											style: {
												fontSize: 12,
												color: "var(--text-secondary)",
												whiteSpace: "nowrap",
												overflow: "hidden",
												textOverflow: "ellipsis"
											},
											title: t.uri || (t.destPage ? `跳转至第${t.destPage}页` : ""),
											children: t.uri ? t.uri : t.destPage ? `跳转至第${t.destPage}页` : "文档动作链接"
										})]
									}), /* @__PURE__ */ S("div", {
										style: {
											display: "inline-flex",
											gap: 4
										},
										children: [/* @__PURE__ */ x("button", {
											type: "button",
											className: "icon-btn-sm",
											title: `定位第${t.pageNumber}页`,
											onClick: () => {
												W(t.pageNumber), e.document.goToPage(t.pageNumber);
											},
											children: /* @__PURE__ */ x(r, { size: 13 })
										}), /* @__PURE__ */ x("button", {
											type: "button",
											className: "icon-btn-sm",
											disabled: q,
											title: "删除该超链接",
											onClick: () => void Pe(t),
											children: /* @__PURE__ */ x(u, { size: 13 })
										})]
									})]
								}, `${t.pageNumber}-${t.index}`))
							})]
						})]
					})]
				})
			}),
			Y ? /* @__PURE__ */ x("div", {
				className: "tool-error-banner",
				children: Y
			}) : null,
			Oe ? /* @__PURE__ */ x("div", {
				className: "tool-success-banner",
				children: Oe
			}) : null,
			/* @__PURE__ */ S("div", {
				className: "tool-modal-actions",
				children: [/* @__PURE__ */ x("button", {
					type: "button",
					className: "hub-btn",
					onClick: t,
					children: "关闭"
				}), d === "links" ? /* @__PURE__ */ S("button", {
					type: "button",
					className: "hub-btn",
					onClick: () => e.document.goToPage(U),
					children: [/* @__PURE__ */ x(o, { size: 14 }), /* @__PURE__ */ S("span", { children: [
						"跳转到第",
						U,
						"页"
					] })]
				}) : /* @__PURE__ */ S(ee, { children: [/* @__PURE__ */ x("button", {
					type: "button",
					className: "hub-btn",
					disabled: q,
					onClick: () => void Me(!0),
					children: "另存为新PDF"
				}), /* @__PURE__ */ S("button", {
					type: "button",
					className: "hub-btn hub-btn-primary",
					disabled: q,
					onClick: () => void Me(!1),
					children: [x(d === "header-footer" ? i : s, { size: 14 }), /* @__PURE__ */ x("span", { children: q ? "正在应用" : d === "header-footer" ? "应用页眉页脚" : "应用文档背景" })]
				})] })]
			})
		]
	});
}
var D = {
	name: C,
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: `${C}.btn`,
			pluginId: C,
			order: 67,
			label: "页眉背景",
			placement: "ribbon",
			render: () => /* @__PURE__ */ x(E, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: w,
			pluginId: C,
			order: 67,
			title: "页眉页脚、背景与超链接",
			summary: "支持6格页眉页脚与动态变量插入、纯色与图片纸底背景以及超链接增删管理",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ x(s, { size: 16 }),
			render: (t) => /* @__PURE__ */ x(se, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerContextMenuItem(e, {
			id: `${C}.ctx-open`,
			pluginId: C,
			group: "insert",
			order: 46,
			scopes: ["page"],
			label: "设置页眉页脚、背景与超链接",
			onSelect: () => {
				e.slots.openToolModal(w);
			}
		});
	}
}, O = D, k = {
	id: "ext.header-footer-bg",
	name: "页眉页脚、背景与超链接",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "支持6格页眉页脚排版与动态页码日期变量插入、纯色与图片纸底背景铺排，以及文档超链接浏览与增删管理。",
	capabilities: [
		"6格页眉页脚与页码日期动态变量",
		"纯色护眼纸底与本地图片背景设置",
		"全书超链接查看、框选新增与删除"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: D
};
export { k as default, k as manifest, O as plugin };
