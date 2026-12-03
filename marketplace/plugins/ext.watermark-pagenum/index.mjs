// @batpdf-manifest {"id":"ext.watermark-pagenum","name":"水印与页码编排","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"提供实时画布预览，支持单枚与密集平铺水印、6种页码定位与奇偶页对称编排，可应用或另存。","capabilities":["实时缩略预览与密集平铺水印","6种定位与奇偶对称页码","自定义页码范围与另存导出"],"inject":["document","slots","host"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Hash, n = e.Stamp, r = globalThis.__BATPDF_SDK__.pdfLib, i = r.PDFDocument, a = r.StandardFonts, o = r.degrees, s = r.rgb, c = globalThis.__BATPDF_SDK__.React, l = c.useEffect, u = c.useRef, d = c.useState, f = c.useSyncExternalStore, p = globalThis.__BATPDF_SDK__.utils.colorPalette.ColorPalettePicker, m = globalThis.__BATPDF_SDK__.jsxRuntime, h = m.jsx, g = m.jsxs;
// src/plugins/ilovepdf/watermarkPageNumPlugin.tsx
function _(e) {
	return /^[\x20-\x7E]+$/.test(e);
}
function v(e) {
	let t = e.replace("#", ""), n = Number.parseInt(t.length === 6 ? t : "64748B", 16);
	return s((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255);
}
var y = "ext.watermark-pagenum.modal";
function b(e, t) {
	let n = e.replace(/[，、\s]+/g, ",").replace(/^,+|,+$/g, "");
	if (!n) throw Error("请输入页码范围，如1-5,8");
	let r = /* @__PURE__ */ new Set(), i = n.split(",").filter(Boolean);
	for (let e of i) if (e.includes("-")) {
		let n = e.split("-");
		if (n.length !== 2 || !n[0] || !n[1]) throw Error(`页码区间格式无效(${e})`);
		let i = Number.parseInt(n[0], 10), a = Number.parseInt(n[1], 10);
		if (!Number.isInteger(i) || !Number.isInteger(a) || i < 1 || a < 1 || i > t || a > t) throw Error(`页码超出1至${t}范围(${e})`);
		let o = Math.min(i, a), s = Math.max(i, a);
		for (let e = o; e <= s; e++) r.add(e);
	} else {
		let n = Number.parseInt(e, 10);
		if (!Number.isInteger(n) || n < 1 || n > t) throw Error(`页码超出1至${t}范围(${e})`);
		r.add(n);
	}
	if (r.size === 0) throw Error("未解析出有效页码");
	return r;
}
function x(e, t, n) {
	switch (e) {
		case "chinese-full": return `第${t}页共${n}页`;
		case "numeric-slash": return `${t} / ${n}`;
		case "chinese-short": return `第${t}页`;
		case "english-of": return `Page ${t} of ${n}`;
	}
}
async function S(e) {
	let t = await new Promise((t, n) => {
		e.toBlob((e) => {
			e ? t(e) : n(/* @__PURE__ */ Error("无法生成PNG图像数据"));
		}, "image/png");
	});
	return new Uint8Array(await t.arrayBuffer());
}
async function C(e) {
	let t = `600 ${e.fontSize * 3}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, n = document.createElement("canvas").getContext("2d");
	if (!n) throw Error("当前环境不支持HTML5画布渲染");
	n.font = t;
	let r = n.measureText(e.text), i = Math.max(60, r.width), a = e.fontSize * 1.45 * 3, o = e.angle * Math.PI / 180, s = Math.abs(Math.cos(o)), c = Math.abs(Math.sin(o)), l = Math.ceil(i * s + a * c + 96), u = Math.ceil(i * c + a * s + 96), d = document.createElement("canvas");
	d.width = l, d.height = u;
	let f = d.getContext("2d");
	if (!f) throw Error("当前环境不支持HTML5画布渲染");
	return f.clearRect(0, 0, l, u), f.save(), f.translate(l / 2, u / 2), f.rotate(o), f.font = t, f.fillStyle = e.color, f.textAlign = "center", f.textBaseline = "middle", f.fillText(e.text, 0, 0), f.restore(), {
		pngBytes: await S(d),
		width: l / 3,
		height: u / 3
	};
}
async function w(e) {
	let t = `500 ${e.fontSize * 3}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif`, n = document.createElement("canvas").getContext("2d");
	if (!n) throw Error("当前环境不支持HTML5画布渲染");
	n.font = t;
	let r = n.measureText(e.text), i = Math.ceil(r.width + 36), a = Math.ceil(e.fontSize * 1.45 * 3 + 24), o = document.createElement("canvas");
	o.width = i, o.height = a;
	let s = o.getContext("2d");
	if (!s) throw Error("当前环境不支持HTML5画布渲染");
	return s.clearRect(0, 0, i, a), s.font = t, s.fillStyle = e.color, s.textAlign = "center", s.textBaseline = "middle", s.fillText(e.text, i / 2, a / 2), {
		pngBytes: await S(o),
		width: i / 3,
		height: a / 3
	};
}
function T({ mode: e, wmText: t, wmFontSize: n, wmOpacity: r, wmAngle: i, wmColor: a, wmLayout: o, pnPosition: s, pnFormat: c, pnStartNum: d, pnFontSize: f, pageParity: p }) {
	let m = u(null);
	return l(() => {
		let l = m.current;
		if (!l) return;
		let u = window.devicePixelRatio || 2;
		l.width = Math.round(148 * u), l.height = Math.round(204 * u);
		let h = l.getContext("2d");
		if (h) {
			if (h.save(), h.scale(u, u), h.fillStyle = "#FFFFFF", h.fillRect(0, 0, 148, 204), h.fillStyle = "#E5E7EB", h.fillRect(16, 20, 68, 6), [
				114,
				108,
				116,
				94,
				114,
				112,
				82,
				114,
				104,
				116,
				88
			].forEach((e, t) => {
				let n = 36 + t * 12;
				h.fillRect(16, n, e, 4);
			}), e === "watermark") {
				let e = t.trim() || "水印预览", s = i * Math.PI / 180;
				h.save(), h.globalAlpha = r, h.fillStyle = a, h.textAlign = "center", h.textBaseline = "middle";
				let c = o === "center" ? [[.5, .5]] : o === "tiled" ? [
					[.28, .2],
					[.72, .2],
					[.28, .5],
					[.72, .5],
					[.28, .8],
					[.72, .8]
				] : [
					[.2, .16],
					[.5, .16],
					[.8, .16],
					[.2, .39],
					[.5, .39],
					[.8, .39],
					[.2, .61],
					[.5, .61],
					[.8, .61],
					[.2, .84],
					[.5, .84],
					[.8, .84]
				], l = o === "dense" ? .68 : o === "tiled" ? .82 : 1;
				h.font = `600 ${Math.max(7, n * .24873949579831933 * l * 1.15)}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`;
				for (let [t, n] of c) h.save(), h.translate(148 * t, 204 * n), h.rotate(s), h.fillText(e, 0, 0), h.restore();
				h.restore();
			}
			if (e === "pagenum") {
				let e = d + (p - 1), t = x(c, e, Math.max(e + 11, 12));
				h.font = `500 ${Math.max(6.5, f * .58)}px -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`, h.fillStyle = "#1D4ED8";
				let n = s;
				s === "outer-mirror" && (n = p % 2 == 1 ? "bottom-right" : "bottom-left"), n === "bottom-center" ? (h.textAlign = "center", h.textBaseline = "bottom", h.fillText(t, 74, 194)) : n === "bottom-right" ? (h.textAlign = "right", h.textBaseline = "bottom", h.fillText(t, 136, 194)) : n === "bottom-left" ? (h.textAlign = "left", h.textBaseline = "bottom", h.fillText(t, 12, 194)) : n === "top-center" ? (h.textAlign = "center", h.textBaseline = "top", h.fillText(t, 74, 10)) : n === "top-right" && (h.textAlign = "right", h.textBaseline = "top", h.fillText(t, 136, 10));
			}
			h.restore();
		}
	}, [
		e,
		t,
		n,
		r,
		i,
		a,
		o,
		s,
		c,
		d,
		f,
		p
	]), /* @__PURE__ */ h("canvas", {
		ref: m,
		style: {
			width: 148,
			height: 204,
			borderRadius: 4,
			border: "1px solid var(--border-strong)",
			boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
			display: "block"
		}
	});
}
function E({ ctx: e }) {
	let t = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = f((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()) === y;
	return /* @__PURE__ */ g("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		disabled: !t.isOpen,
		title: t.isOpen ? "批量添加文字水印或页码" : "请先打开PDF文档",
		onClick: () => e.slots.openToolModal(r ? null : y),
		children: [/* @__PURE__ */ h(n, { size: 15 }), /* @__PURE__ */ h("span", { children: "水印页码" })]
	});
}
function D({ ctx: e, onClose: r }) {
	let s = f((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [c, l] = d("watermark"), [u, m] = d("all"), [y, S] = d("1-5"), [E, D] = d("内部资料 请勿外传"), [O, k] = d(36), [A, ee] = d(.22), [j, M] = d(-35), [N, P] = d("#64748B"), [F, I] = d("tiled"), [L, R] = d("bottom-center"), [z, B] = d("chinese-full"), [V, H] = d(1), [U, te] = d(11), [W, ne] = d(!1), [G, K] = d(!1), [q, J] = d(null), [Y, X] = d(null);
	if (!s.isOpen) return /* @__PURE__ */ h("p", {
		className: "sidebar-empty",
		children: "请先打开一份PDF文档后再添加水印或页码。"
	});
	let Z = (e) => {
		if (u === "all") {
			let t = /* @__PURE__ */ new Set();
			for (let n = 1; n <= e; n++) t.add(n);
			return t;
		}
		return b(y, e);
	}, re = async (e) => {
		let t = E.trim();
		if (!t) throw Error("请输入水印文字内容");
		let n = await i.load(e), r = n.getPages(), s = Z(r.length);
		if (_(t)) {
			let e = await n.embedFont(a.HelveticaBold), i = v(N), c = -j * Math.PI / 180;
			for (let n = 0; n < r.length; n++) {
				if (!s.has(n + 1)) continue;
				let a = r[n], { width: l, height: u } = a.getSize(), d = (n, r, s) => {
					let l = e.widthOfTextAtSize(t, s), u = s * .72, d = l / 2 * Math.cos(c) - u / 2 * Math.sin(c), f = l / 2 * Math.sin(c) + u / 2 * Math.cos(c);
					a.drawText(t, {
						x: n - d,
						y: r - f,
						size: s,
						font: e,
						color: i,
						opacity: A,
						rotate: o(-j)
					});
				};
				if (F === "center") {
					let n = l * .85, r = e.widthOfTextAtSize(t, O), i = r > n ? O * n / r : O;
					d(l / 2, u / 2, i);
				} else {
					let n = F === "dense", r = n ? [
						.2,
						.5,
						.8
					] : [.28, .72], i = n ? [
						.16,
						.39,
						.61,
						.84
					] : [
						.2,
						.5,
						.8
					], a = n ? .68 : .85, o = l * (n ? .28 : .42), s = O * a, c = e.widthOfTextAtSize(t, s), f = c > o ? s * o / c : s;
					for (let e of r) for (let t of i) d(l * e, u * t, f);
				}
			}
			return n.save();
		}
		let c = await C({
			text: t,
			fontSize: O,
			angle: j,
			color: N
		}), l = await n.embedPng(c.pngBytes);
		for (let e = 0; e < r.length; e++) {
			if (!s.has(e + 1)) continue;
			let t = r[e], { width: n, height: i } = t.getSize();
			if (F === "center") {
				let e = n * .88, r = c.width > e ? e / c.width : 1, a = c.width * r, o = c.height * r;
				t.drawImage(l, {
					x: (n - a) / 2,
					y: (i - o) / 2,
					width: a,
					height: o,
					opacity: A
				});
			} else {
				let e = F === "dense", r = e ? [
					.2,
					.5,
					.8
				] : [.28, .72], a = e ? [
					.16,
					.39,
					.61,
					.84
				] : [
					.2,
					.5,
					.8
				], o = n * (e ? .28 : .42), s = c.width > o ? o / c.width : e ? .68 : .85, u = c.width * s, d = c.height * s;
				for (let e of r) for (let r of a) t.drawImage(l, {
					x: n * e - u / 2,
					y: i * r - d / 2,
					width: u,
					height: d,
					opacity: A
				});
			}
		}
		return n.save();
	}, ie = async (e) => {
		let t = await i.load(e), n = t.getPages(), r = n.length, o = Z(r), s = Math.max(1, Math.floor(V) || 1), c = r + s - 1, l = z === "numeric-slash" || z === "english-of" ? await t.embedFont(a.Helvetica) : null, u = v("#374151"), d = /* @__PURE__ */ new Map();
		for (let e = 0; e < n.length; e++) {
			let r = e + 1;
			if (!o.has(r) || W && e === 0) continue;
			let i = n[e], { width: a, height: f } = i.getSize(), p = s + e, m = x(z, p, c), h = L === "outer-mirror" ? r % 2 == 1 ? "bottom-right" : "bottom-left" : L;
			if (l && _(m)) {
				let e = l.widthOfTextAtSize(m, U), t = U, n = (a - e) / 2, r = 20;
				h === "bottom-right" ? n = Math.max(28, a - e - 28) : h === "bottom-left" ? n = 28 : h === "top-center" ? r = Math.max(20, f - t - 20) : h === "top-right" && (n = Math.max(28, a - e - 28), r = Math.max(20, f - t - 20)), i.drawText(m, {
					x: n,
					y: r,
					size: U,
					font: l,
					color: u
				});
				continue;
			}
			let g = await w({
				text: m,
				fontSize: U,
				color: "#374151"
			}), v = d.get(m);
			v || (v = await t.embedPng(g.pngBytes), d.set(m, v));
			let y = (a - g.width) / 2, b = 20;
			h === "bottom-right" ? (y = Math.max(28, a - g.width - 28), b = 20) : h === "bottom-left" ? (y = 28, b = 20) : h === "top-center" ? (y = (a - g.width) / 2, b = Math.max(20, f - g.height - 20)) : h === "top-right" && (y = Math.max(28, a - g.width - 28), b = Math.max(20, f - g.height - 20)), i.drawImage(v, {
				x: y,
				y: b,
				width: g.width,
				height: g.height
			});
		}
		return t.save();
	}, Q = async (t) => {
		J(null), X(null);
		let n = t === "apply" ? e.document.acquireHandle?.() : null, i = n ? e.document.getRawBytesFor?.(n) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!i) J("无法读取当前文档原始数据");
		else {
			K(!0);
			try {
				let a = c === "watermark" ? await re(i) : await ie(i);
				if (t === "apply") e.document.commitToHandle && n ? await e.document.commitToHandle(n, a, void 0, { label: c === "watermark" ? "嵌入水印" : "添加页码" }) : await e.document.replaceDocumentBytes(a), r();
				else {
					let t = `${(s.fileName || "文档").replace(/\.pdf$/i, "") || "文档"}_${c === "watermark" ? "水印版" : "页码版"}.pdf`;
					await e.host.saveBinaryFile(t, a, [{
						name: "PDF文件",
						extensions: ["pdf"]
					}]) && X(`已保存${t}`);
				}
			} catch (e) {
				J(e instanceof Error ? e.message : "写入PDF失败");
			} finally {
				K(!1);
			}
		}
	}, $ = () => /* @__PURE__ */ g("div", {
		className: "form-field",
		children: [/* @__PURE__ */ g("div", {
			className: "section-header-row",
			children: [/* @__PURE__ */ h("span", {
				className: "form-label",
				children: "应用页面范围"
			}), /* @__PURE__ */ g("div", {
				className: "segmented-toggle",
				children: [/* @__PURE__ */ h("button", {
					type: "button",
					className: `segmented-btn${u === "all" ? " is-active" : ""}`,
					onClick: () => m("all"),
					children: "全部页面"
				}), /* @__PURE__ */ h("button", {
					type: "button",
					className: `segmented-btn${u === "custom" ? " is-active" : ""}`,
					onClick: () => m("custom"),
					children: "自定义页码范围"
				})]
			})]
		}), u === "custom" ? /* @__PURE__ */ h("input", {
			type: "text",
			className: "form-input tabular-nums",
			value: y,
			onChange: (e) => S(e.target.value),
			placeholder: "1-5,8"
		}) : null]
	});
	return /* @__PURE__ */ g("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 14
		},
		children: [
			/* @__PURE__ */ g("div", {
				className: "segmented-toggle",
				style: { alignSelf: "flex-start" },
				children: [/* @__PURE__ */ g("button", {
					type: "button",
					className: `segmented-btn${c === "watermark" ? " is-active" : ""}`,
					onClick: () => {
						l("watermark"), J(null), X(null);
					},
					children: [/* @__PURE__ */ h(n, { size: 14 }), /* @__PURE__ */ h("span", { children: "批量文字水印" })]
				}), /* @__PURE__ */ g("button", {
					type: "button",
					className: `segmented-btn${c === "pagenum" ? " is-active" : ""}`,
					onClick: () => {
						l("pagenum"), J(null), X(null);
					},
					children: [/* @__PURE__ */ h(t, { size: 14 }), /* @__PURE__ */ h("span", { children: "批量添加页码" })]
				})]
			}),
			c === "watermark" ? /* @__PURE__ */ g("div", {
				style: {
					display: "flex",
					gap: 16,
					alignItems: "flex-start",
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ g("div", {
					style: {
						flex: "1 1 280px",
						display: "flex",
						flexDirection: "column",
						gap: 12
					},
					children: [
						/* @__PURE__ */ g("div", {
							className: "form-field",
							children: [/* @__PURE__ */ h("label", {
								className: "form-label",
								htmlFor: "wm-text-input",
								children: "水印文字"
							}), /* @__PURE__ */ h("input", {
								id: "wm-text-input",
								type: "text",
								className: "form-input",
								value: E,
								onChange: (e) => D(e.target.value),
								placeholder: "输入中英文水印内容"
							})]
						}),
						/* @__PURE__ */ g("div", {
							className: "form-row-2",
							children: [/* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ g("label", {
									className: "form-label",
									htmlFor: "wm-fontsize",
									children: [
										"字号",
										O,
										"px"
									]
								}), /* @__PURE__ */ h("input", {
									id: "wm-fontsize",
									type: "range",
									min: 16,
									max: 84,
									step: 2,
									value: O,
									onChange: (e) => k(Number(e.target.value))
								})]
							}), /* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ g("label", {
									className: "form-label",
									htmlFor: "wm-opacity",
									children: [
										"不透明度",
										Math.round(A * 100),
										"%"
									]
								}), /* @__PURE__ */ h("input", {
									id: "wm-opacity",
									type: "range",
									min: .05,
									max: .8,
									step: .05,
									value: A,
									onChange: (e) => ee(Number(e.target.value))
								})]
							})]
						}),
						/* @__PURE__ */ g("div", {
							className: "form-row-2",
							children: [/* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ g("label", {
									className: "form-label",
									htmlFor: "wm-angle",
									children: [
										"旋转角度",
										j,
										"度"
									]
								}), /* @__PURE__ */ h("input", {
									id: "wm-angle",
									type: "range",
									min: -60,
									max: 60,
									step: 5,
									value: j,
									onChange: (e) => M(Number(e.target.value))
								})]
							}), /* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ h("span", {
									className: "form-label",
									children: "排布方式"
								}), /* @__PURE__ */ g("div", {
									className: "segmented-toggle",
									children: [
										/* @__PURE__ */ h("button", {
											type: "button",
											className: `segmented-btn${F === "center" ? " is-active" : ""}`,
											style: {
												flex: 1,
												justifyContent: "center"
											},
											onClick: () => I("center"),
											children: "居中单枚"
										}),
										/* @__PURE__ */ h("button", {
											type: "button",
											className: `segmented-btn${F === "tiled" ? " is-active" : ""}`,
											style: {
												flex: 1,
												justifyContent: "center"
											},
											onClick: () => I("tiled"),
											children: "2x3平铺"
										}),
										/* @__PURE__ */ h("button", {
											type: "button",
											className: `segmented-btn${F === "dense" ? " is-active" : ""}`,
											style: {
												flex: 1,
												justifyContent: "center"
											},
											onClick: () => I("dense"),
											children: "3x4密集"
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ g("div", {
							className: "form-field",
							children: [/* @__PURE__ */ h("span", {
								className: "form-label",
								children: "水印颜色"
							}), /* @__PURE__ */ h(p, {
								value: N,
								ariaLabelPrefix: "水印颜色",
								onChange: (e) => P(e)
							})]
						}),
						$()
					]
				}), /* @__PURE__ */ g("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 6,
						padding: 10,
						borderRadius: 8,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)"
					},
					children: [/* @__PURE__ */ h("span", {
						className: "form-hint",
						children: "页面实时预览"
					}), /* @__PURE__ */ h(T, {
						mode: "watermark",
						wmText: E,
						wmFontSize: O,
						wmOpacity: A,
						wmAngle: j,
						wmColor: N,
						wmLayout: F,
						pnPosition: L,
						pnFormat: z,
						pnStartNum: V,
						pnFontSize: U,
						pageParity: 1
					})]
				})]
			}) : /* @__PURE__ */ g("div", {
				style: {
					display: "flex",
					gap: 16,
					alignItems: "flex-start",
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ g("div", {
					style: {
						flex: "1 1 280px",
						display: "flex",
						flexDirection: "column",
						gap: 12
					},
					children: [
						/* @__PURE__ */ g("div", {
							className: "form-row-2",
							children: [/* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ h("label", {
									className: "form-label",
									htmlFor: "pn-position",
									children: "页码位置"
								}), /* @__PURE__ */ g("select", {
									id: "pn-position",
									className: "ai-select",
									value: L,
									onChange: (e) => R(e.target.value),
									children: [
										/* @__PURE__ */ h("option", {
											value: "bottom-center",
											children: "底部居中"
										}),
										/* @__PURE__ */ h("option", {
											value: "bottom-right",
											children: "底部居右"
										}),
										/* @__PURE__ */ h("option", {
											value: "bottom-left",
											children: "底部居左"
										}),
										/* @__PURE__ */ h("option", {
											value: "top-center",
											children: "顶部居中"
										}),
										/* @__PURE__ */ h("option", {
											value: "top-right",
											children: "顶部居右"
										}),
										/* @__PURE__ */ h("option", {
											value: "outer-mirror",
											children: "奇偶页外侧对称"
										})
									]
								})]
							}), /* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ h("label", {
									className: "form-label",
									htmlFor: "pn-format",
									children: "显示格式"
								}), /* @__PURE__ */ g("select", {
									id: "pn-format",
									className: "ai-select",
									value: z,
									onChange: (e) => B(e.target.value),
									children: [
										/* @__PURE__ */ h("option", {
											value: "chinese-full",
											children: "第1页共18页"
										}),
										/* @__PURE__ */ h("option", {
											value: "numeric-slash",
											children: "1 / 18"
										}),
										/* @__PURE__ */ h("option", {
											value: "chinese-short",
											children: "第1页"
										}),
										/* @__PURE__ */ h("option", {
											value: "english-of",
											children: "Page 1 of 18"
										})
									]
								})]
							})]
						}),
						/* @__PURE__ */ g("div", {
							className: "form-row-2",
							children: [/* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ h("label", {
									className: "form-label",
									htmlFor: "pn-start",
									children: "起始页码"
								}), /* @__PURE__ */ h("input", {
									id: "pn-start",
									type: "number",
									min: 1,
									className: "form-input tabular-nums",
									value: V,
									onChange: (e) => H(Math.max(1, Number.parseInt(e.target.value, 10) || 1))
								})]
							}), /* @__PURE__ */ g("div", {
								className: "form-field",
								children: [/* @__PURE__ */ g("label", {
									className: "form-label",
									htmlFor: "pn-fontsize",
									children: [
										"字号",
										U,
										"pt"
									]
								}), /* @__PURE__ */ h("input", {
									id: "pn-fontsize",
									type: "range",
									min: 9,
									max: 18,
									step: 1,
									value: U,
									onChange: (e) => te(Number(e.target.value))
								})]
							})]
						}),
						/* @__PURE__ */ g("label", {
							className: "checkbox-row",
							children: [/* @__PURE__ */ h("input", {
								type: "checkbox",
								checked: W,
								onChange: (e) => ne(e.target.checked)
							}), /* @__PURE__ */ h("span", { children: "跳过第1页封面（从第2页开始绘制页码）" })]
						}),
						$()
					]
				}), /* @__PURE__ */ g("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 6,
						padding: 10,
						borderRadius: 8,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)"
					},
					children: [/* @__PURE__ */ h("span", {
						className: "form-hint",
						children: L === "outer-mirror" ? "奇偶页双页预览" : "页码位置预览"
					}), /* @__PURE__ */ g("div", {
						style: {
							display: "flex",
							gap: 8
						},
						children: [/* @__PURE__ */ h(T, {
							mode: "pagenum",
							wmText: E,
							wmFontSize: O,
							wmOpacity: A,
							wmAngle: j,
							wmColor: N,
							wmLayout: F,
							pnPosition: L,
							pnFormat: z,
							pnStartNum: V,
							pnFontSize: U,
							pageParity: 1
						}), L === "outer-mirror" ? /* @__PURE__ */ h(T, {
							mode: "pagenum",
							wmText: E,
							wmFontSize: O,
							wmOpacity: A,
							wmAngle: j,
							wmColor: N,
							wmLayout: F,
							pnPosition: L,
							pnFormat: z,
							pnStartNum: V,
							pnFontSize: U,
							pageParity: 2
						}) : null]
					})]
				})]
			}),
			q ? /* @__PURE__ */ h("div", {
				className: "ai-test-banner is-err",
				children: q
			}) : null,
			Y ? /* @__PURE__ */ h("div", {
				className: "ai-test-banner is-ok",
				children: Y
			}) : null,
			/* @__PURE__ */ g("div", {
				style: {
					display: "flex",
					justifyContent: "flex-end",
					gap: 8,
					flexWrap: "wrap"
				},
				children: [
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: r,
						children: "取消"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-secondary-sm",
						disabled: G,
						onClick: () => void Q("save"),
						children: G ? "正在处理" : "另存为新文件"
					}),
					/* @__PURE__ */ h("button", {
						type: "button",
						className: "btn-primary",
						disabled: G,
						onClick: () => void Q("apply"),
						children: G ? "正在写入" : "应用到当前文档"
					})
				]
			})
		]
	});
}
var O = {
	name: "ext.watermark-pagenum",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolModal(e, {
			id: y,
			pluginId: "ext.watermark-pagenum",
			order: 30,
			title: "水印与页码",
			summary: "批量嵌入中英文防伪水印与多格式页码编号",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ h(n, { size: 16 }),
			render: (t) => /* @__PURE__ */ h(D, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.watermark-pagenum.toolbar",
			pluginId: "ext.watermark-pagenum",
			order: 44,
			label: "水印页码",
			render: () => /* @__PURE__ */ h(E, { ctx: e })
		});
	}
}, k = O, A = {
	id: "ext.watermark-pagenum",
	name: "水印与页码编排",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "提供实时画布预览，支持单枚与密集平铺水印、6种页码定位与奇偶页对称编排，可应用或另存。",
	capabilities: [
		"实时缩略预览与密集平铺水印",
		"6种定位与奇偶对称页码",
		"自定义页码范围与另存导出"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	source: "marketplace",
	plugin: O
};
export { A as default, A as manifest, k as plugin };
