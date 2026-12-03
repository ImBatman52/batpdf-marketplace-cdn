// @batpdf-manifest {"id":"ext.stamp-signature","name":"印章与手写签名","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"创建并本地复用手写签名、透明图片签名、预设印章与自定义文字章，支持旋转角度与透明度调节。","capabilities":["手写画板与本地签名库复用","自定义文字章与预设印章","旋转透明度调节与落章写入"],"inject":["document","slots","host"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Check, n = e.Eraser, r = e.MousePointerClick, i = e.PenLine, a = e.Stamp, o = e.Trash2, s = e.Type, c = e.Upload, l = e.X, u = globalThis.__BATPDF_SDK__.pdfLib, d = u.PDFDocument, f = u.degrees, p = globalThis.__BATPDF_SDK__.React, m = p.useEffect, h = p.useRef, g = p.useState, _ = p.useSyncExternalStore, v = globalThis.__BATPDF_SDK__.utils.colorPalette.ColorPalettePicker, y = globalThis.__BATPDF_SDK__.jsxRuntime, b = y.jsx, x = y.jsxs, S = "batpdf.savedStamps.v1", C = 12, ee = "#111827", w = [
	{
		id: "reviewed",
		text: "已审阅",
		color: "#059669"
	},
	{
		id: "approved",
		text: "批准通过",
		color: "#1D4ED8"
	},
	{
		id: "confidential",
		text: "机密文件",
		color: "#DC2626"
	},
	{
		id: "draft",
		text: "修订草稿",
		color: "#D97706"
	},
	{
		id: "reference",
		text: "仅供参考",
		color: "#4B5563"
	}
], T = {
	double: "双线方章",
	rounded: "圆角章",
	single: "单线章"
};
function E(e) {
	try {
		let t = e.indexOf(",");
		if (t === -1) return null;
		let n = e.slice(t + 1), r = atob(n), i = new Uint8Array(r.length);
		for (let e = 0; e < r.length; e++) i[e] = r.charCodeAt(e);
		return i;
	} catch {
		return null;
	}
}
function D() {
	try {
		if (typeof localStorage > "u") return [];
		let e = localStorage.getItem(S);
		if (!e) return [];
		let t = JSON.parse(e);
		if (!Array.isArray(t)) return [];
		let n = [];
		for (let e of t) {
			if (!e || typeof e != "object" || typeof e.id != "string" || typeof e.label != "string" || typeof e.previewUrl != "string" || typeof e.aspectRatio != "number") continue;
			let t = E(e.previewUrl);
			t && n.push({
				id: e.id,
				label: e.label,
				previewUrl: e.previewUrl,
				aspectRatio: e.aspectRatio,
				pngBytes: t
			});
		}
		return n.slice(0, C);
	} catch {
		return [];
	}
}
function O(e) {
	try {
		if (typeof localStorage > "u") return;
		let t = e.slice(0, C).map((e) => ({
			id: e.id,
			label: e.label,
			previewUrl: e.previewUrl,
			aspectRatio: e.aspectRatio
		}));
		localStorage.setItem(S, JSON.stringify(t));
	} catch {}
}
var k = class {
	listeners = /* @__PURE__ */ new Set();
	state = {
		selectedAsset: null,
		savedAssets: D(),
		placementMode: !1,
		targetPage: 1,
		centerX: .5,
		centerY: .5,
		widthRatio: .26,
		rotationDeg: 0,
		opacity: 1,
		busy: !1,
		error: null
	};
	subscribe(e) {
		return this.listeners.add(e), () => {
			this.listeners.delete(e);
		};
	}
	getSnapshot() {
		return this.state;
	}
	setState(e) {
		this.state = {
			...this.state,
			...e
		};
		for (let e of this.listeners) e();
	}
	saveAndSelectCustomAsset(e) {
		let t = [e, ...this.state.savedAssets.filter((t) => t.id !== e.id)].slice(0, C);
		O(t), this.setState({
			selectedAsset: e,
			savedAssets: t,
			error: null
		});
	}
	deleteSavedAsset(e) {
		let t = this.state.savedAssets.filter((t) => t.id !== e);
		O(t), this.setState({
			savedAssets: t,
			selectedAsset: this.state.selectedAsset?.id === e ? null : this.state.selectedAsset
		});
	}
	resetTransient() {
		this.setState({
			placementMode: !1,
			targetPage: 1,
			centerX: .5,
			centerY: .5,
			widthRatio: .26,
			rotationDeg: 0,
			opacity: 1,
			busy: !1,
			error: null
		});
	}
};
function A(e) {
	return new Promise((t, n) => {
		e.toBlob((e) => {
			e ? e.arrayBuffer().then((e) => t(new Uint8Array(e))) : n(/* @__PURE__ */ Error("无法生成PNG图像"));
		}, "image/png");
	});
}
function j(e) {
	return new Promise((t, n) => {
		let r = new Uint8Array(e.byteLength);
		r.set(e);
		let i = new Blob([r.buffer], { type: "image/png" }), a = new FileReader();
		a.onload = () => t(String(a.result)), a.onerror = () => n(/* @__PURE__ */ Error("图像读取失败")), a.readAsDataURL(i);
	});
}
function M(e) {
	let t = e.getContext("2d");
	if (!t) return null;
	let { width: n, height: r } = e, { data: i } = t.getImageData(0, 0, n, r), a = n, o = r, s = -1, c = -1;
	for (let e = 0; e < r; e++) for (let t = 0; t < n; t++) i[(e * n + t) * 4 + 3] > 8 && (t < a && (a = t), t > s && (s = t), e < o && (o = e), e > c && (c = e));
	if (s < a || c < o) return null;
	let l = Math.max(0, a - 18), u = Math.max(0, o - 18), d = Math.min(n - l, s - a + 1 + 36), f = Math.min(r - u, c - o + 1 + 36), p = document.createElement("canvas");
	p.width = Math.max(40, d), p.height = Math.max(24, f);
	let m = p.getContext("2d");
	return m ? (m.drawImage(e, l, u, d, f, 0, 0, d, f), p) : null;
}
function N(e, t, n, r, i, a) {
	e.beginPath(), e.moveTo(t + a, n), e.lineTo(t + r - a, n), e.quadraticCurveTo(t + r, n, t + r, n + a), e.lineTo(t + r, n + i - a), e.quadraticCurveTo(t + r, n + i, t + r - a, n + i), e.lineTo(t + a, n + i), e.quadraticCurveTo(t, n + i, t, n + i - a), e.lineTo(t, n + a), e.quadraticCurveTo(t, n, t + a, n), e.closePath();
}
async function P(e) {
	let t = e.text.trim() || "自定义印章", n = document.createElement("canvas");
	n.width = 480, n.height = e.showDate ? 184 : 148;
	let r = n.getContext("2d");
	if (!r) throw Error("无法初始化印章画布");
	r.clearRect(0, 0, n.width, n.height), r.strokeStyle = e.color, r.fillStyle = e.color, e.borderStyle === "double" ? (r.lineWidth = 7, N(r, 10, 10, n.width - 20, n.height - 20, 10), r.stroke(), r.lineWidth = 2.5, N(r, 21, 21, n.width - 42, n.height - 42, 6), r.stroke()) : e.borderStyle === "rounded" ? (r.lineWidth = 6, N(r, 12, 12, n.width - 24, n.height - 24, 34), r.stroke()) : (r.lineWidth = 5, N(r, 12, 12, n.width - 24, n.height - 24, 8), r.stroke()), r.textAlign = "center", r.textBaseline = "middle";
	let i = 52;
	for (r.font = `700 ${i}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif`; r.measureText(t).width > n.width - 68 && i > 26;) i -= 2, r.font = `700 ${i}px -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif`;
	if (e.showDate) {
		r.fillText(t, n.width / 2, 70), r.beginPath(), r.moveTo(46, 114), r.lineTo(n.width - 46, 114), r.lineWidth = 2, r.stroke();
		let e = /* @__PURE__ */ new Date(), i = `${e.getFullYear()}.${String(e.getMonth() + 1).padStart(2, "0")}.${String(e.getDate()).padStart(2, "0")}`;
		r.font = "600 24px -apple-system, BlinkMacSystemFont, \"SF Pro Text\", sans-serif", r.fillText(i, n.width / 2, 142);
	} else r.fillText(t, n.width / 2, n.height / 2);
	let a = await A(n), o = await j(a);
	return {
		id: e.id,
		label: t,
		pngBytes: a,
		previewUrl: o,
		aspectRatio: n.width / n.height
	};
}
async function F(e, t, n) {
	return P({
		id: `preset_${e}`,
		text: t,
		color: n,
		borderStyle: "rounded",
		showDate: !0
	});
}
async function I(e) {
	let t = URL.createObjectURL(e);
	try {
		let n = await new Promise((e, n) => {
			let r = new Image();
			r.onload = () => e(r), r.onerror = () => n(/* @__PURE__ */ Error("无法解码所选图片")), r.src = t;
		}), r = Math.max(1, n.naturalWidth || 320), i = Math.max(1, n.naturalHeight || 160), a = document.createElement("canvas");
		a.width = r, a.height = i;
		let o = a.getContext("2d");
		if (!o) throw Error("画布初始化失败");
		o.drawImage(n, 0, 0, r, i);
		let s = await A(a), c = await j(s);
		return {
			id: `upload_${Date.now()}`,
			label: e.name,
			pngBytes: s,
			previewUrl: c,
			aspectRatio: r / i
		};
	} finally {
		URL.revokeObjectURL(t);
	}
}
async function L(e, t, n) {
	let r = t.getSnapshot();
	if (!r.selectedAsset || r.busy) return;
	let i = e.document.acquireHandle?.(), a = i ? e.document.getRawBytesFor?.(i) ?? e.document.getRawBytes() : e.document.getRawBytes();
	if (!a) t.setState({ error: "未能获取当前PDF原始字节数据。" });
	else {
		t.setState({
			busy: !0,
			error: null
		});
		try {
			let o = await d.load(a), s = o.getPages()[r.targetPage - 1];
			if (!s) throw Error(`未找到第${r.targetPage}页`);
			let { width: c, height: l } = s.getSize(), u = await o.embedPng(r.selectedAsset.pngBytes), p = Math.max(24, c * r.widthRatio), m = p / Math.max(.15, r.selectedAsset.aspectRatio), h = Math.max(p * .25, Math.min(c - p * .25, r.centerX * c)), g = Math.max(m * .25, Math.min(l - m * .25, l - r.centerY * l)), _ = -r.rotationDeg, v = _ * Math.PI / 180, y = p / 2 * Math.cos(v) - m / 2 * Math.sin(v), b = p / 2 * Math.sin(v) + m / 2 * Math.cos(v);
			s.drawImage(u, {
				x: h - y,
				y: g - b,
				width: p,
				height: m,
				rotate: f(_),
				opacity: Math.max(.3, Math.min(1, r.opacity))
			});
			let x = await o.save();
			e.document.commitToHandle && i ? await e.document.commitToHandle(i, x, void 0, { label: "写入图像签章" }) : await e.document.replaceDocumentBytes(x), t.setState({
				busy: !1,
				placementMode: !1,
				error: null
			}), n?.();
		} catch (e) {
			t.setState({
				busy: !1,
				error: e instanceof Error ? e.message : "写入签名印章失败。"
			});
		}
	}
}
function R(e) {
	return e === 0 ? "0度" : e < 0 ? `左偏${Math.abs(e)}度` : `右偏${e}度`;
}
function z({ ctx: e, store: l, onClose: u }) {
	let d = _((t) => e.document.subscribe(t), () => e.document.getSnapshot()), f = _((e) => l.subscribe(e), () => l.getSnapshot()), [p, y] = g("draw"), [S, C] = g(ee), [E, D] = g(!1), [O, k] = g([]), [N, z] = g(null), [B, V] = g("内部审定"), [H, U] = g("double"), [W, G] = g("#DC2626"), [K, te] = g(!0), [q, ne] = g(null), J = h(null), Y = h({
		active: !1,
		lastX: 0,
		lastY: 0
	}), X = h(null), Z = h(null);
	if (m(() => {
		d.isOpen && (f.targetPage < 1 || f.targetPage > d.pageCount) && l.setState({ targetPage: d.currentPage || 1 });
	}, [
		e,
		d.isOpen,
		d.pageCount,
		d.currentPage,
		f.targetPage,
		l
	]), m(() => {
		let e = !0;
		return Promise.all(w.map((e) => F(e.id, e.text, e.color))).then((t) => {
			e && k(t);
		}), () => {
			e = !1;
		};
	}, [e]), m(() => {
		let e = !0;
		return P({
			id: "custom_preview",
			text: B,
			color: W,
			borderStyle: H,
			showDate: K
		}).then((t) => {
			e && ne(t);
		}), () => {
			e = !1;
		};
	}, [
		e,
		B,
		W,
		H,
		K
	]), m(() => {
		if (!d.isOpen) {
			z(null);
			return;
		}
		let t = !1, n = null;
		async function r() {
			try {
				let r = await e.document.renderPageToPngBytes(f.targetPage, .72);
				if (t || !r) {
					t || z(null);
					return;
				}
				let i = new Uint8Array(r.byteLength);
				i.set(r);
				let a = new Blob([i.buffer], { type: "image/png" });
				n = URL.createObjectURL(a), z(n);
			} catch {
				t || z(null);
			}
		}
		return r(), () => {
			t = !0, n && URL.revokeObjectURL(n);
		};
	}, [
		e,
		d.isOpen,
		d.fingerprint,
		f.targetPage
	]), !d.isOpen) return /* @__PURE__ */ b("p", {
		className: "sidebar-empty",
		children: "请先打开PDF文档后再使用签名印章功能。"
	});
	let re = () => {
		let e = J.current;
		e && (e.getContext("2d")?.clearRect(0, 0, e.width, e.height), D(!1));
	}, Q = (e) => {
		let t = e.currentTarget, n = t.getBoundingClientRect();
		return {
			x: (e.clientX - n.left) / n.width * t.width,
			y: (e.clientY - n.top) / n.height * t.height
		};
	}, ie = (e) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		let t = Q(e);
		Y.current = {
			active: !0,
			lastX: t.x,
			lastY: t.y
		};
		let n = e.currentTarget.getContext("2d");
		n && (n.fillStyle = S, n.beginPath(), n.arc(t.x, t.y, 2.5, 0, Math.PI * 2), n.fill()), D(!0);
	}, ae = (e) => {
		if (!Y.current.active) return;
		let t = e.currentTarget.getContext("2d");
		if (!t) return;
		let n = Q(e);
		t.strokeStyle = S, t.lineWidth = 5, t.lineCap = "round", t.lineJoin = "round", t.beginPath(), t.moveTo(Y.current.lastX, Y.current.lastY), t.lineTo(n.x, n.y), t.stroke(), Y.current.lastX = n.x, Y.current.lastY = n.y;
	}, $ = () => {
		Y.current.active = !1;
	}, oe = async () => {
		let e = J.current;
		if (!e) return;
		let t = M(e);
		if (!t) l.setState({ error: "请先在画板上书写签名后再确认。" });
		else try {
			let e = await A(t), n = await j(e);
			l.saveAndSelectCustomAsset({
				id: `sig_${Date.now()}`,
				label: "手写签名",
				pngBytes: e,
				previewUrl: n,
				aspectRatio: t.width / t.height
			});
		} catch (e) {
			l.setState({ error: e instanceof Error ? e.message : "生成签名图像失败。" });
		}
	}, se = async (e) => {
		let t = e.target.files?.[0];
		if (e.target.value = "", t) try {
			let e = await I(t);
			l.saveAndSelectCustomAsset(e);
		} catch (e) {
			l.setState({ error: e instanceof Error ? e.message : "图片加载失败。" });
		}
	}, ce = async () => {
		try {
			let e = await P({
				id: `custom_${Date.now()}`,
				text: B,
				color: W,
				borderStyle: H,
				showDate: K
			});
			l.saveAndSelectCustomAsset(e);
		} catch (e) {
			l.setState({ error: e instanceof Error ? e.message : "生成文字印章失败。" });
		}
	};
	return /* @__PURE__ */ x("div", {
		style: {
			display: "grid",
			gridTemplateColumns: "minmax(0, 1.08fr) minmax(0, 0.92fr)",
			gap: 20,
			alignItems: "start"
		},
		children: [/* @__PURE__ */ x("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 12
			},
			children: [
				/* @__PURE__ */ x("div", {
					className: "segmented-toggle",
					style: {
						width: "fit-content",
						flexWrap: "wrap"
					},
					children: [
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `segmented-btn${p === "draw" ? " is-active" : ""}`,
							onClick: () => y("draw"),
							children: [/* @__PURE__ */ b(i, { size: 13 }), /* @__PURE__ */ b("span", { children: "手写签名" })]
						}),
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `segmented-btn${p === "upload" ? " is-active" : ""}`,
							onClick: () => y("upload"),
							children: [/* @__PURE__ */ b(c, { size: 13 }), /* @__PURE__ */ b("span", { children: "上传透明PNG" })]
						}),
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `segmented-btn${p === "preset" ? " is-active" : ""}`,
							onClick: () => y("preset"),
							children: [/* @__PURE__ */ b(a, { size: 13 }), /* @__PURE__ */ b("span", { children: "预设印章" })]
						}),
						/* @__PURE__ */ x("button", {
							type: "button",
							className: `segmented-btn${p === "custom" ? " is-active" : ""}`,
							onClick: () => y("custom"),
							children: [/* @__PURE__ */ b(s, { size: 13 }), /* @__PURE__ */ b("span", { children: "自定义文字章" })]
						})
					]
				}),
				p === "draw" ? /* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between"
							},
							children: [/* @__PURE__ */ x("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 8,
									flexWrap: "wrap"
								},
								children: [/* @__PURE__ */ b("span", {
									className: "form-label",
									style: { margin: 0 },
									children: "墨水颜色"
								}), /* @__PURE__ */ b(v, {
									value: S,
									ariaLabelPrefix: "签名颜色",
									onChange: (e) => C(e)
								})]
							}), /* @__PURE__ */ x("button", {
								type: "button",
								className: "btn-secondary-sm",
								disabled: !E,
								onClick: re,
								children: [/* @__PURE__ */ b(n, { size: 13 }), /* @__PURE__ */ b("span", { children: "清空画板" })]
							})]
						}),
						/* @__PURE__ */ b("canvas", {
							ref: J,
							width: 840,
							height: 300,
							onPointerDown: ie,
							onPointerMove: ae,
							onPointerUp: $,
							onPointerCancel: $,
							style: {
								width: "100%",
								height: 156,
								borderRadius: 8,
								border: "1px dashed var(--border-strong)",
								backgroundColor: "#FFFFFF",
								cursor: "crosshair",
								touchAction: "none"
							}
						}),
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								justifyContent: "space-between",
								alignItems: "center"
							},
							children: [/* @__PURE__ */ b("span", {
								className: "form-hint",
								children: "确认后的签名会自动保存以便下次复用"
							}), /* @__PURE__ */ x("button", {
								type: "button",
								className: "btn-secondary-sm",
								disabled: !E,
								onClick: () => void oe(),
								children: [/* @__PURE__ */ b(t, { size: 14 }), /* @__PURE__ */ b("span", { children: "确认使用签名" })]
							})]
						})
					]
				}) : null,
				p === "upload" ? /* @__PURE__ */ x("div", {
					style: {
						padding: 20,
						borderRadius: 8,
						border: "1px dashed var(--border-strong)",
						backgroundColor: "var(--bg-chrome)",
						display: "flex",
						flexDirection: "column",
						alignItems: "center",
						gap: 10,
						textAlign: "center"
					},
					children: [
						/* @__PURE__ */ b("input", {
							ref: X,
							type: "file",
							accept: "image/png,image/jpeg,image/webp",
							style: { display: "none" },
							onChange: (e) => void se(e)
						}),
						/* @__PURE__ */ b(c, {
							size: 24,
							color: "var(--accent)"
						}),
						/* @__PURE__ */ b("p", {
							className: "form-hint",
							style: { maxWidth: 320 },
							children: "支持选择本地透明底PNG签名图片或电子印章，上传后会自动存入签名库。"
						}),
						/* @__PURE__ */ b("button", {
							type: "button",
							className: "btn-secondary-sm",
							onClick: () => X.current?.click(),
							children: /* @__PURE__ */ b("span", { children: "选择本地图片文件" })
						})
					]
				}) : null,
				p === "preset" ? /* @__PURE__ */ b("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
						gap: 10
					},
					children: O.map((e) => {
						let t = f.selectedAsset?.id === e.id;
						return /* @__PURE__ */ b("button", {
							type: "button",
							onClick: () => l.setState({
								selectedAsset: e,
								error: null
							}),
							style: {
								padding: 10,
								borderRadius: 8,
								border: t ? "2px solid var(--accent)" : "1px solid var(--border-subtle)",
								backgroundColor: t ? "var(--accent-tint)" : "#FFFFFF",
								cursor: "pointer",
								display: "flex",
								alignItems: "center",
								justifyContent: "center",
								minHeight: 70
							},
							children: /* @__PURE__ */ b("img", {
								src: e.previewUrl,
								alt: e.label,
								style: {
									maxWidth: "100%",
									maxHeight: 50,
									objectFit: "contain"
								}
							})
						}, e.id);
					})
				}) : null,
				p === "custom" ? /* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 10
					},
					children: [
						/* @__PURE__ */ x("div", {
							className: "form-row-2",
							children: [/* @__PURE__ */ x("div", {
								className: "form-field",
								children: [/* @__PURE__ */ b("label", {
									className: "form-label",
									htmlFor: "custom-stamp-text",
									children: "印章文字内容"
								}), /* @__PURE__ */ b("input", {
									id: "custom-stamp-text",
									type: "text",
									className: "form-input",
									maxLength: 14,
									value: B,
									onChange: (e) => V(e.target.value)
								})]
							}), /* @__PURE__ */ x("div", {
								className: "form-field",
								children: [/* @__PURE__ */ b("span", {
									className: "form-label",
									children: "边框样式"
								}), /* @__PURE__ */ b("div", {
									className: "segmented-toggle",
									style: { width: "100%" },
									children: [
										"double",
										"rounded",
										"single"
									].map((e) => /* @__PURE__ */ b("button", {
										type: "button",
										className: `segmented-btn${H === e ? " is-active" : ""}`,
										style: {
											flex: 1,
											justifyContent: "center"
										},
										onClick: () => U(e),
										children: T[e]
									}, e))
								})]
							})]
						}),
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10
							},
							children: [/* @__PURE__ */ x("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 6
								},
								children: [
									/* @__PURE__ */ b("span", {
										className: "form-label",
										children: "印章配色"
									}),
									[
										"#DC2626",
										"#1D4ED8",
										"#059669",
										"#D97706",
										"#111827"
									].map((e) => /* @__PURE__ */ b("button", {
										type: "button",
										className: "selection-color-btn",
										style: {
											width: 24,
											height: 24,
											borderColor: W === e ? "var(--accent)" : "transparent"
										},
										onClick: () => G(e),
										children: /* @__PURE__ */ b("span", {
											className: "color-swatch",
											style: { backgroundColor: e }
										})
									}, e)),
									/* @__PURE__ */ b("input", {
										type: "color",
										"aria-label": "自定义印章颜色",
										value: W,
										onChange: (e) => G(e.target.value),
										style: {
											width: 26,
											height: 24,
											padding: 0,
											border: "none",
											background: "transparent"
										}
									})
								]
							}), /* @__PURE__ */ x("label", {
								className: "checkbox-row",
								style: { alignItems: "center" },
								children: [/* @__PURE__ */ b("input", {
									type: "checkbox",
									checked: K,
									onChange: (e) => te(e.target.checked)
								}), /* @__PURE__ */ b("span", { children: "附带日期行" })]
							})]
						}),
						/* @__PURE__ */ x("div", {
							style: {
								padding: 10,
								borderRadius: 8,
								backgroundColor: "#FFFFFF",
								border: "1px solid var(--border-subtle)",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 12
							},
							children: [q ? /* @__PURE__ */ b("img", {
								src: q.previewUrl,
								alt: "自定义文字章预览",
								style: {
									maxHeight: 54,
									maxWidth: "65%",
									objectFit: "contain"
								}
							}) : /* @__PURE__ */ b("span", {
								className: "form-hint",
								children: "生成预览中"
							}), /* @__PURE__ */ x("button", {
								type: "button",
								className: "btn-secondary-sm",
								onClick: () => void ce(),
								children: [/* @__PURE__ */ b(t, { size: 14 }), /* @__PURE__ */ b("span", { children: "使用此文字章" })]
							})]
						})
					]
				}) : null,
				f.savedAssets.length > 0 ? /* @__PURE__ */ x("div", {
					style: {
						padding: 10,
						borderRadius: 8,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)",
						display: "flex",
						flexDirection: "column",
						gap: 6
					},
					children: [/* @__PURE__ */ b("div", {
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between"
						},
						children: /* @__PURE__ */ x("span", {
							className: "form-label tabular-nums",
							children: [
								"已保存签名与印章 共",
								f.savedAssets.length,
								"项"
							]
						})
					}), /* @__PURE__ */ b("div", {
						style: {
							display: "grid",
							gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
							gap: 6,
							maxHeight: 112,
							overflowY: "auto"
						},
						children: f.savedAssets.map((e) => /* @__PURE__ */ x("div", {
							style: {
								position: "relative",
								borderRadius: 6,
								border: f.selectedAsset?.id === e.id ? "2px solid var(--accent)" : "1px solid var(--border-subtle)",
								backgroundColor: "#FFFFFF",
								padding: 4,
								height: 48,
								display: "flex",
								alignItems: "center",
								justifyContent: "center"
							},
							children: [/* @__PURE__ */ b("button", {
								type: "button",
								title: e.label,
								onClick: () => l.setState({
									selectedAsset: e,
									error: null
								}),
								style: {
									width: "100%",
									height: "100%",
									border: "none",
									background: "transparent",
									padding: 0,
									cursor: "pointer",
									display: "flex",
									alignItems: "center",
									justifyContent: "center"
								},
								children: /* @__PURE__ */ b("img", {
									src: e.previewUrl,
									alt: e.label,
									style: {
										maxWidth: "100%",
										maxHeight: "100%",
										objectFit: "contain"
									}
								})
							}), /* @__PURE__ */ b("button", {
								type: "button",
								title: "删除已保存印章",
								"aria-label": "删除已保存印章",
								onClick: () => l.deleteSavedAsset(e.id),
								style: {
									position: "absolute",
									top: 2,
									right: 2,
									width: 16,
									height: 16,
									borderRadius: 999,
									border: "none",
									backgroundColor: "rgba(15, 23, 42, 0.58)",
									color: "#FFFFFF",
									display: "inline-flex",
									alignItems: "center",
									justifyContent: "center",
									cursor: "pointer",
									padding: 0
								},
								children: /* @__PURE__ */ b(o, { size: 10 })
							})]
						}, e.id))
					})]
				}) : null,
				f.selectedAsset ? /* @__PURE__ */ x("div", {
					style: {
						padding: 8,
						borderRadius: 8,
						border: "1px solid var(--border-subtle)",
						backgroundColor: "var(--bg-chrome)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 10
					},
					children: [/* @__PURE__ */ x("div", {
						style: {
							display: "flex",
							alignItems: "center",
							gap: 8,
							minWidth: 0
						},
						children: [/* @__PURE__ */ b("img", {
							src: f.selectedAsset.previewUrl,
							alt: f.selectedAsset.label,
							style: {
								height: 32,
								maxWidth: 96,
								objectFit: "contain",
								backgroundColor: "#FFFFFF",
								borderRadius: 4,
								padding: 2,
								border: "1px solid var(--border-subtle)"
							}
						}), /* @__PURE__ */ x("span", {
							className: "form-hint",
							style: {
								overflow: "hidden",
								textOverflow: "ellipsis"
							},
							children: ["已选 ", f.selectedAsset.label]
						})]
					}), /* @__PURE__ */ x("button", {
						type: "button",
						className: "btn-secondary-sm",
						onClick: () => {
							l.setState({
								placementMode: !0,
								error: null
							}), u();
						},
						children: [/* @__PURE__ */ b(r, { size: 14 }), /* @__PURE__ */ b("span", { children: "去正文页点选位置" })]
					})]
				}) : null
			]
		}), /* @__PURE__ */ x("div", {
			style: {
				display: "flex",
				flexDirection: "column",
				gap: 10
			},
			children: [
				/* @__PURE__ */ x("div", {
					style: {
						display: "grid",
						gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
						gap: 8,
						alignItems: "center"
					},
					children: [
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ b("label", {
								className: "form-label",
								htmlFor: "stamp-target-page",
								children: "目标页面"
							}), /* @__PURE__ */ b("select", {
								id: "stamp-target-page",
								className: "ai-select",
								style: {
									flex: 1,
									height: 28
								},
								value: f.targetPage,
								onChange: (e) => l.setState({ targetPage: Number(e.target.value) }),
								children: Array.from({ length: d.pageCount }, (e, t) => t + 1).map((e) => /* @__PURE__ */ x("option", {
									value: e,
									children: [
										"第",
										e,
										"页"
									]
								}, e))
							})]
						}),
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ x("span", {
								className: "form-label tabular-nums",
								style: { whiteSpace: "nowrap" },
								children: [
									"宽度",
									Math.round(f.widthRatio * 100),
									"%"
								]
							}), /* @__PURE__ */ b("input", {
								type: "range",
								style: { width: "100%" },
								min: 12,
								max: 55,
								value: Math.round(f.widthRatio * 100),
								onChange: (e) => l.setState({ widthRatio: Number(e.target.value) / 100 })
							})]
						}),
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ x("span", {
								className: "form-label tabular-nums",
								style: { whiteSpace: "nowrap" },
								children: ["角度", R(f.rotationDeg)]
							}), /* @__PURE__ */ b("input", {
								type: "range",
								style: { width: "100%" },
								min: -45,
								max: 45,
								value: f.rotationDeg,
								onChange: (e) => l.setState({ rotationDeg: Number(e.target.value) })
							})]
						}),
						/* @__PURE__ */ x("div", {
							style: {
								display: "flex",
								alignItems: "center",
								gap: 6
							},
							children: [/* @__PURE__ */ x("span", {
								className: "form-label tabular-nums",
								style: { whiteSpace: "nowrap" },
								children: [
									"不透明度",
									Math.round(f.opacity * 100),
									"%"
								]
							}), /* @__PURE__ */ b("input", {
								type: "range",
								style: { width: "100%" },
								min: 30,
								max: 100,
								value: Math.round(f.opacity * 100),
								onChange: (e) => l.setState({ opacity: Number(e.target.value) / 100 })
							})]
						})
					]
				}),
				/* @__PURE__ */ x("div", {
					ref: Z,
					onClick: (e) => {
						let t = Z.current;
						if (!t || !f.selectedAsset) return;
						let n = t.getBoundingClientRect(), r = Math.max(.05, Math.min(.95, (e.clientX - n.left) / n.width)), i = Math.max(.05, Math.min(.95, (e.clientY - n.top) / n.height));
						l.setState({
							centerX: r,
							centerY: i
						});
					},
					style: {
						position: "relative",
						width: "100%",
						aspectRatio: `${d.basePageWidth || 595} / ${d.basePageHeight || 842}`,
						maxHeight: 330,
						margin: "0 auto",
						backgroundColor: "#FFFFFF",
						border: "1px solid var(--border-strong)",
						borderRadius: 6,
						overflow: "hidden",
						cursor: f.selectedAsset ? "crosshair" : "default",
						userSelect: "none"
					},
					children: [N ? /* @__PURE__ */ b("img", {
						src: N,
						alt: `第${f.targetPage}页预览`,
						draggable: !1,
						style: {
							width: "100%",
							height: "100%",
							objectFit: "contain",
							display: "block"
						}
					}) : null, f.selectedAsset ? /* @__PURE__ */ b("img", {
						src: f.selectedAsset.previewUrl,
						alt: "印章位置预览",
						draggable: !1,
						style: {
							position: "absolute",
							left: `${f.centerX * 100}%`,
							top: `${f.centerY * 100}%`,
							width: `${f.widthRatio * 100}%`,
							opacity: f.opacity,
							transform: `translate(-50%, -50%) rotate(${f.rotationDeg}deg)`,
							pointerEvents: "none",
							outline: "1.5px dashed var(--accent)",
							outlineOffset: 2
						}
					}) : null]
				}),
				/* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 10
					},
					children: [/* @__PURE__ */ b("span", {
						className: "form-hint",
						children: f.selectedAsset ? "点击预览图任意位置即可调整落点坐标" : "请先在左侧生成手写签名、上传图片或选择预设印章"
					}), /* @__PURE__ */ b("button", {
						type: "button",
						className: "btn-primary",
						style: {
							height: 34,
							padding: "0 16px",
							fontSize: 13
						},
						disabled: !f.selectedAsset || f.busy,
						onClick: () => void L(e, l, u),
						children: f.busy ? "正在写入" : "写入PDF生效"
					})]
				}),
				/* @__PURE__ */ b("p", {
					className: "form-hint",
					style: { margin: 0 },
					children: "此处写入图像印章，不具备数字证书加密签名效力。若原文件带有数字签名，写入操作会使其失效，建议先另存副本。"
				}),
				f.error ? /* @__PURE__ */ b("p", {
					className: "form-error-text",
					children: f.error
				}) : null
			]
		})]
	});
}
function B({ ctx: e, store: t, info: n }) {
	let r = _((e) => t.subscribe(e), () => t.getSnapshot());
	return !r.placementMode || !r.selectedAsset ? null : /* @__PURE__ */ b("div", {
		style: {
			position: "absolute",
			inset: 0,
			zIndex: 8,
			cursor: "crosshair",
			pointerEvents: "auto"
		},
		onClick: (e) => {
			e.stopPropagation();
			let r = e.currentTarget.getBoundingClientRect(), i = Math.max(.05, Math.min(.95, (e.clientX - r.left) / r.width)), a = Math.max(.05, Math.min(.95, (e.clientY - r.top) / r.height));
			t.setState({
				targetPage: n.pageNumber,
				centerX: i,
				centerY: a
			});
		},
		children: r.targetPage === n.pageNumber ? /* @__PURE__ */ x("div", {
			style: {
				position: "absolute",
				left: `${r.centerX * 100}%`,
				top: `${r.centerY * 100}%`,
				width: `${r.widthRatio * 100}%`,
				transform: "translate(-50%, -50%)"
			},
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ b("img", {
				src: r.selectedAsset.previewUrl,
				alt: r.selectedAsset.label,
				draggable: !1,
				style: {
					width: "100%",
					display: "block",
					opacity: r.opacity,
					transform: `rotate(${r.rotationDeg}deg)`,
					outline: "2px dashed var(--accent)",
					outlineOffset: 3,
					backgroundColor: "rgba(255,255,255,0.2)"
				}
			}), /* @__PURE__ */ x("div", {
				style: {
					position: "absolute",
					top: "100%",
					left: "50%",
					transform: "translate(-50%, 8px)",
					display: "inline-flex",
					alignItems: "center",
					gap: 6,
					padding: "5px 8px",
					borderRadius: 8,
					backgroundColor: "var(--bg-surface)",
					border: "1px solid var(--border-strong)",
					boxShadow: "var(--popover-shadow)",
					whiteSpace: "nowrap"
				},
				children: [/* @__PURE__ */ b("button", {
					type: "button",
					className: "btn-primary",
					style: {
						height: 26,
						padding: "0 10px",
						fontSize: 12
					},
					disabled: r.busy,
					onClick: () => void L(e, t),
					children: r.busy ? "写入中" : "写入PDF生效"
				}), /* @__PURE__ */ x("button", {
					type: "button",
					className: "btn-secondary-sm",
					style: {
						height: 26,
						padding: "0 8px",
						fontSize: 12
					},
					onClick: () => t.setState({ placementMode: !1 }),
					children: [/* @__PURE__ */ b(l, { size: 12 }), /* @__PURE__ */ b("span", { children: "取消" })]
				})]
			})]
		}) : null
	});
}
function V({ ctx: e, store: t }) {
	let n = _((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = _((e) => t.subscribe(e), () => t.getSnapshot());
	return /* @__PURE__ */ x("button", {
		type: "button",
		className: `toolbar-plugin-btn${r.placementMode ? " is-active" : ""}`,
		disabled: !n.isOpen,
		title: r.placementMode ? "点击正文页面放置印章或再次打开面板" : "手写签名、自定义印章与预设图章",
		onClick: () => e.slots.openToolModal("ext.stamp-signature.modal"),
		children: [/* @__PURE__ */ b(a, { size: 15 }), /* @__PURE__ */ b("span", { children: r.placementMode ? "正在放置印章" : "签名印章" })]
	});
}
function H(e) {
	return e.activeTabId || e.fingerprint || "default";
}
var U = {
	name: "ext.stamp-signature",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		let t = new k(), n = H(e.document.getSnapshot()), r = e.document.subscribe(() => {
			let r = H(e.document.getSnapshot());
			r !== n && (n = r, t.getSnapshot().placementMode && t.setState({ placementMode: !1 }));
		}), i = (e) => {
			if (e.key !== "Delete" && e.key !== "Backspace" && e.key !== "Escape") return;
			let n = e.target;
			(!n || n.tagName !== "TEXTAREA" && n.tagName !== "INPUT" && !n.isContentEditable) && t.getSnapshot().placementMode && (e.preventDefault(), t.setState({ placementMode: !1 }));
		};
		typeof window < "u" && window.addEventListener("keydown", i), e.effect(() => () => {
			r(), typeof window < "u" && window.removeEventListener("keydown", i), t.resetTransient();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.stamp-signature.toolbar",
			pluginId: "ext.stamp-signature",
			order: 44,
			label: "签名印章",
			render: () => /* @__PURE__ */ b(V, {
				ctx: e,
				store: t
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.stamp-signature.overlay",
			pluginId: "ext.stamp-signature",
			order: 35,
			render: (n) => /* @__PURE__ */ b(B, {
				ctx: e,
				store: t,
				info: n
			})
		}), e.slots.registerToolModal(e, {
			id: "ext.stamp-signature.modal",
			pluginId: "ext.stamp-signature",
			order: 24,
			title: "签名与电子印章",
			summary: "支持手写签名板、本地透明PNG、5种预设印章与自定义文字章，可调节角度和透明度",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ b(a, { size: 16 }),
			render: (n) => /* @__PURE__ */ b(z, {
				ctx: e,
				store: t,
				onClose: n
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.stamp-signature.menu.place",
			pluginId: "ext.stamp-signature",
			group: "insert",
			order: 35,
			scopes: ["page"],
			label: "在本页盖章或签名",
			onSelect: (t) => {
				e.document.goToPage(t.pageNumber), e.slots.openToolModal("ext.stamp-signature.modal");
			}
		});
	}
}, W = U, G = {
	id: "ext.stamp-signature",
	name: "印章与手写签名",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "创建并本地复用手写签名、透明图片签名、预设印章与自定义文字章，支持旋转角度与透明度调节。",
	capabilities: [
		"手写画板与本地签名库复用",
		"自定义文字章与预设印章",
		"旋转透明度调节与落章写入"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	source: "marketplace",
	plugin: U
};
export { G as default, G as manifest, W as plugin };
