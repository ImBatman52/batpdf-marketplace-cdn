// @batpdf-manifest {"id":"ext.watermark-remover","name":"水印一键识别与清除","version":"1.0.0","author":"官方扩展","category":"ilovepdf","summary":"自动识别页边下载印记、跨页重复页眉页脚与斜向文字水印，按正文重叠情况无损剥离或自动贴合纸张底色清除。","capabilities":["自动识别下载来源印记与斜向文字水印","保留重叠正文图文仅剥离水印图层","支持关键词匹配与框选区域跨页批量清除"],"inject":["document","slots","host"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.ChevronLeft, n = e.ChevronRight, r = e.Crosshair, i = e.DropletOff, a = e.RefreshCw, o = e.ScanSearch, s = e.Sparkles, c = e.Trash2, l = globalThis.__BATPDF_SDK__.React, u = l.useEffect, d = l.useRef, f = l.useState, p = l.useSyncExternalStore;
// src/kernel/utils/platform.ts
function m(e) {
	if (typeof e == "string" && e.trim()) return e.trim();
	if (typeof window < "u" && window.batpdfHost?.platform) return window.batpdfHost.platform;
	if (typeof navigator < "u") {
		let e = navigator.platform || navigator.userAgent || "";
		if (e) return e;
	}
	return typeof process < "u" && typeof process.platform == "string" ? process.platform : "linux";
}
function h(e) {
	let t = m(e);
	return /darwin|mac/i.test(t) ? "platform-darwin" : /win/i.test(t) ? "platform-win32" : "platform-linux";
}
function g(e) {
	return h(e) === "platform-darwin";
}
function _(e, t) {
	return e ? g(t) ? e : e.replaceAll("⌘", "Ctrl+").replaceAll("⌃", "Ctrl+").replaceAll("⌥", "Alt+").replaceAll("⇧", "Shift+").replaceAll("⌫", "Del").replace(/\b(?:Command|Cmd)\+/g, "Ctrl+").replace(/\+\+/g, "+") : "";
}
// \0batpdf-sdk:react/jsx-runtime
var v = globalThis.__BATPDF_SDK__.jsxRuntime, y = v.Fragment, b = v.jsx, x = v.jsxs, S = "ext.watermark-remover.modal", C = {
	"download-stamp": {
		label: "下载来源印记",
		bg: "rgba(37, 99, 235, 0.12)",
		fg: "#1d4ed8"
	},
	"diagonal-watermark": {
		label: "斜向背景水印",
		bg: "rgba(217, 119, 6, 0.14)",
		fg: "#b45309"
	},
	"repeated-margin": {
		label: "跨页重复水印",
		bg: "rgba(5, 150, 105, 0.12)",
		fg: "#047857"
	},
	"raster-margin-stamp": {
		label: "跨页重复水印",
		bg: "rgba(5, 150, 105, 0.12)",
		fg: "#047857"
	},
	"image-watermark": {
		label: "跨页重复水印",
		bg: "rgba(124, 58, 237, 0.12)",
		fg: "#6d28d9"
	},
	"annotation-stamp": {
		label: "跨页重复水印",
		bg: "rgba(124, 58, 237, 0.12)",
		fg: "#6d28d9"
	},
	"ocg-watermark": {
		label: "斜向背景水印",
		bg: "rgba(217, 119, 6, 0.14)",
		fg: "#b45309"
	},
	"page-number": {
		label: "页码编号",
		bg: "rgba(100, 116, 139, 0.14)",
		fg: "#475569"
	}
}, w = [
	"This content downloaded from",
	"All use subject to",
	"仅供参考",
	"内部资料",
	"请勿外传",
	"机密"
];
function T(e, t) {
	return e.length === 0 ? "0页" : e.length === t && t > 1 ? `全部${t}页` : e.length === 1 ? `第${e[0]}页` : `共${e.length}页`;
}
function E({ ctx: e }) {
	let t = p((t) => e.slots.subscribe(t), () => e.slots.getActiveToolModalId()), n = p((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = t === S;
	return n.isOpen ? /* @__PURE__ */ x("button", {
		type: "button",
		className: `toolbar-plugin-btn${r ? " is-active" : ""}`,
		title: "一键识别并清除下载来源印记、重复水印与斜向文字水印",
		onClick: () => e.slots.openToolModal(r ? null : S),
		children: [/* @__PURE__ */ b(i, { size: 15 }), /* @__PURE__ */ b("span", { children: "去水印" })]
	}) : null;
}
function D({ ctx: e, fingerprint: r, pageNumber: i, pageCount: a, region: o, onChangePage: s, onChangeRegion: l }) {
	let p = d(null), m = d(null), [h, g] = f(null), [_, v] = f(!1);
	u(() => {
		let t = e.document.getPdfProxy(), n = p.current;
		if (!t || !n) return;
		let r = !1, a = null;
		return v(!0), (async () => {
			try {
				let e = await t.getPage(i);
				if (r) return;
				let o = e.getViewport({ scale: 1 }), s = 340 / Math.max(1, o.width), c = e.getViewport({ scale: s }), l = Math.min(window.devicePixelRatio || 1, 2);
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
	}, S = h ?? o;
	return /* @__PURE__ */ x("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 10,
			alignItems: "center"
		},
		children: [
			/* @__PURE__ */ x("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					width: "100%",
					gap: 8
				},
				children: [/* @__PURE__ */ x("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 6
					},
					children: [
						/* @__PURE__ */ b("button", {
							type: "button",
							className: "icon-btn-sm",
							disabled: i <= 1,
							title: "上一页",
							onClick: () => s(Math.max(1, i - 1)),
							children: /* @__PURE__ */ b(t, { size: 14 })
						}),
						/* @__PURE__ */ x("span", {
							style: {
								fontSize: 12.5,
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
						/* @__PURE__ */ b("button", {
							type: "button",
							className: "icon-btn-sm",
							disabled: i >= a,
							title: "下一页",
							onClick: () => s(Math.min(a, i + 1)),
							children: /* @__PURE__ */ b(n, { size: 14 })
						})
					]
				}), o ? /* @__PURE__ */ x("button", {
					type: "button",
					className: "hub-btn",
					style: {
						height: 26,
						fontSize: 12,
						padding: "0 9px"
					},
					onClick: () => l(null),
					children: [/* @__PURE__ */ b(c, { size: 12 }), /* @__PURE__ */ b("span", { children: "重选区域" })]
				}) : /* @__PURE__ */ b("span", {
					style: {
						fontSize: 12,
						color: "var(--text-muted)"
					},
					children: "在下方页面上拖拽框选水印区域"
				})]
			}),
			/* @__PURE__ */ b("div", {
				style: {
					width: "100%",
					display: "flex",
					justifyContent: "center",
					padding: 12,
					borderRadius: 10,
					backgroundColor: "var(--bg-desk)",
					border: "1px solid var(--border-subtle)"
				},
				children: /* @__PURE__ */ x("div", {
					style: {
						position: "relative",
						display: "inline-block",
						cursor: "crosshair",
						userSelect: "none",
						touchAction: "none",
						boxShadow: "var(--page-shadow)",
						borderRadius: 4,
						overflow: "hidden",
						backgroundColor: "#ffffff"
					},
					onPointerDown: (e) => {
						if (e.button !== 0) return;
						e.currentTarget.setPointerCapture(e.pointerId);
						let t = y(e);
						m.current = t, g({
							x: t.x,
							y: t.y,
							width: 0,
							height: 0
						});
					},
					onPointerMove: (e) => {
						let t = m.current;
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
						if (!m.current) return;
						let e = h;
						m.current = null, g(null), e && e.width >= .015 && e.height >= .01 && l(e);
					},
					onPointerCancel: () => {
						m.current = null, g(null);
					},
					children: [/* @__PURE__ */ b("canvas", {
						ref: p,
						style: {
							display: "block",
							opacity: _ ? .65 : 1
						}
					}), S && S.width > .002 && S.height > .002 ? /* @__PURE__ */ b("div", { style: {
						position: "absolute",
						left: `${S.x * 100}%`,
						top: `${S.y * 100}%`,
						width: `${S.width * 100}%`,
						height: `${S.height * 100}%`,
						border: "2px dashed #0284c7",
						backgroundColor: "rgba(14, 165, 233, 0.16)",
						boxSizing: "border-box",
						pointerEvents: "none"
					} }) : null]
				})
			}),
			o ? /* @__PURE__ */ x("div", {
				style: {
					fontSize: 12,
					color: "var(--text-secondary)"
				},
				children: [
					"已选区域左",
					Math.round(o.x * 100),
					"%上",
					Math.round(o.y * 100),
					"%宽",
					Math.round(o.width * 100),
					"%高",
					Math.round(o.height * 100),
					"%"
				]
			}) : null
		]
	});
}
function O({ ctx: e, onClose: t }) {
	let n = p((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [i, c] = f("auto"), [l, d] = f(!1), [m, h] = f(!1), [g, v] = f([]), [S, E] = f({}), [O, k] = f(""), [A, j] = f(n.currentPage || 1), [M, N] = f(null), [P, F] = f("all"), [I, L] = f("1-3"), [R, z] = f(null), [B, V] = f(null), H = async () => {
		let t = e.document.getRawBytes();
		if (t) {
			d(!0), z(null);
			try {
				let r = await e.host.runPythonPdfTool({
					action: "detect-watermarks",
					inputBytes: t
				});
				if (!r?.ok) {
					z(r?.error || "识别PDF水印特征失败");
					return;
				}
				let i = r.data || {
					pageCount: n.pageCount,
					candidates: []
				}, a = Array.isArray(i.candidates) ? i.candidates : [];
				v(a);
				let o = {};
				for (let e of a) o[e.id] = !!e.defaultChecked;
				E(o);
			} catch (e) {
				z(e instanceof Error ? e.message : "识别PDF水印特征失败");
			} finally {
				d(!1);
			}
		}
	};
	u(() => {
		j(n.currentPage || 1);
	}, [n.fingerprint, n.currentPage]), u(() => {
		H();
	}, [n.fingerprint]);
	let U = g.filter((e) => !!S[e.id]), W = (e) => {
		E((t) => ({
			...t,
			[e]: !t[e]
		}));
	}, G = (e) => {
		let t = O.split(/[\n,，]+/).map((e) => e.trim()).filter(Boolean);
		t.includes(e) || k(t.length > 0 ? `${O.trim()}\n${e}` : e);
	}, K = async (r) => {
		let a = {};
		if (i === "auto") {
			if (U.length === 0) {
				z("请先勾选至少一组待清除的水印");
				return;
			}
			a.candidateIds = U.map((e) => e.id), a.occurrences = U.flatMap((e) => e.occurrences);
		} else if (i === "keywords") {
			let e = O.split(/[\n,，]+/).map((e) => e.trim()).filter(Boolean);
			if (e.length === 0) {
				z("请输入至少一个水印关键词或短语");
				return;
			}
			a.keywords = e;
		} else {
			if (!M) {
				z("请先在页面预览图中拖拽框选需要清除的区域");
				return;
			}
			let e = P === "range" ? I.trim() : P;
			if (!e) {
				z("请输入有效页码范围");
				return;
			}
			a.customRegion = {
				bbox: M,
				pageScope: e,
				currentPage: A
			};
		}
		let o = r ? null : e.document.acquireHandle?.(), s = o ? e.document.getRawBytesFor?.(o) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (s) {
			h(!0), z(null), V(null);
			try {
				let c = await e.host.runPythonPdfTool({
					action: "remove-watermarks",
					inputBytes: s,
					options: a
				});
				if (!c?.ok || !c?.outputBytes) {
					z(c?.error || "清除水印失败");
					return;
				}
				let l = Number(c.data?.removedCount || 0);
				if (r) {
					let t = n.fileName.replace(/\.pdf$/i, "") || "document";
					await e.host.savePdfBytes(`${t}_clean.pdf`, c.outputBytes) && V(`已导出无水印副本，共清理${l}处水印对象`);
				} else e.document.commitToHandle && o ? await e.document.commitToHandle(o, c.outputBytes, void 0, { label: "一键去水印" }) : await e.document.replaceDocumentBytes(c.outputBytes), i === "auto" ? (V(`已完成清理共${l}处水印，可按${_("Command+Z", e.host.platform)}撤销`), H()) : t();
			} catch (e) {
				z(e instanceof Error ? e.message : "清除水印失败");
			} finally {
				h(!1);
			}
		}
	};
	return /* @__PURE__ */ x("div", {
		className: "tool-modal-stack",
		children: [
			/* @__PURE__ */ x("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 10,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ x("div", {
					className: "tool-seg-group",
					children: [
						/* @__PURE__ */ b("button", {
							type: "button",
							className: `tool-seg-btn${i === "auto" ? " is-active" : ""}`,
							onClick: () => {
								c("auto"), z(null);
							},
							children: "智能识别清除"
						}),
						/* @__PURE__ */ b("button", {
							type: "button",
							className: `tool-seg-btn${i === "keywords" ? " is-active" : ""}`,
							onClick: () => {
								c("keywords"), z(null);
							},
							children: "按关键词清除"
						}),
						/* @__PURE__ */ b("button", {
							type: "button",
							className: `tool-seg-btn${i === "region" ? " is-active" : ""}`,
							onClick: () => {
								c("region"), z(null);
							},
							children: "框选区域全书清除"
						})
					]
				}), i === "auto" ? /* @__PURE__ */ x("button", {
					type: "button",
					className: "hub-btn",
					style: {
						height: 30,
						fontSize: 12.5
					},
					disabled: l || m,
					onClick: () => void H(),
					children: [/* @__PURE__ */ b(a, { size: 13 }), /* @__PURE__ */ b("span", { children: l ? "正在扫描" : "重新扫描" })]
				}) : null]
			}),
			i === "auto" ? /* @__PURE__ */ b("div", {
				className: "tool-modal-stack",
				style: { gap: 10 },
				children: l ? /* @__PURE__ */ x("div", {
					style: {
						padding: "26px 16px",
						borderRadius: 10,
						backgroundColor: "var(--bg-chrome)",
						border: "1px solid var(--border-subtle)",
						textAlign: "center",
						color: "var(--text-secondary)",
						fontSize: 13
					},
					children: [/* @__PURE__ */ b(o, {
						size: 20,
						style: {
							marginBottom: 6,
							opacity: .7
						}
					}), /* @__PURE__ */ b("div", { children: "正在全书扫描页边下载印记、跨页重复文字与斜向水印" })]
				}) : g.length === 0 ? /* @__PURE__ */ b("div", {
					style: {
						padding: "24px 16px",
						borderRadius: 10,
						backgroundColor: "var(--bg-chrome)",
						border: "1px solid var(--border-subtle)",
						textAlign: "center",
						color: "var(--text-secondary)",
						fontSize: 13
					},
					children: "未自动检测到典型水印或下载印记，可切换至“按关键词清除”或“框选区域全书清除”。"
				}) : /* @__PURE__ */ x(y, { children: [/* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						gap: 8,
						fontSize: 12.5,
						color: "var(--text-secondary)"
					},
					children: [/* @__PURE__ */ x("span", { children: [
						"共检测到",
						g.length,
						"组特征，已选中",
						U.length,
						"组"
					] }), /* @__PURE__ */ x("div", {
						style: {
							display: "inline-flex",
							gap: 6
						},
						children: [/* @__PURE__ */ b("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 26,
								fontSize: 12,
								padding: "0 9px"
							},
							onClick: () => {
								let e = {};
								for (let t of g) e[t.id] = !0;
								E(e);
							},
							children: "全选"
						}), /* @__PURE__ */ b("button", {
							type: "button",
							className: "hub-btn",
							style: {
								height: 26,
								fontSize: 12,
								padding: "0 9px"
							},
							onClick: () => {
								let e = {};
								for (let t of g) e[t.id] = !1;
								E(e);
							},
							children: "清空"
						})]
					})]
				}), /* @__PURE__ */ b("div", {
					style: {
						display: "flex",
						flexDirection: "column",
						gap: 8,
						maxHeight: 320,
						overflowY: "auto",
						paddingRight: 2
					},
					children: g.map((t) => {
						let r = C[t.kind] || C["repeated-margin"], i = !!S[t.id], a = t.pageNumbers[0] ?? 1;
						return /* @__PURE__ */ x("div", {
							className: `tool-option-card${i ? " is-selected" : ""}`,
							style: {
								padding: "10px 12px",
								display: "flex",
								alignItems: "flex-start",
								gap: 10,
								cursor: "pointer"
							},
							onClick: () => W(t.id),
							children: [
								/* @__PURE__ */ b("input", {
									type: "checkbox",
									checked: i,
									onChange: () => W(t.id),
									onClick: (e) => e.stopPropagation(),
									style: {
										marginTop: 3,
										cursor: "pointer"
									}
								}),
								/* @__PURE__ */ x("div", {
									style: {
										flex: 1,
										minWidth: 0,
										display: "flex",
										flexDirection: "column",
										gap: 4
									},
									children: [
										/* @__PURE__ */ x("div", {
											style: {
												display: "flex",
												alignItems: "center",
												gap: 6,
												flexWrap: "wrap"
											},
											children: [
												/* @__PURE__ */ b("span", {
													style: {
														fontSize: 11,
														fontWeight: 600,
														padding: "2px 7px",
														borderRadius: 999,
														backgroundColor: r.bg,
														color: r.fg
													},
													children: r.label
												}),
												/* @__PURE__ */ b("span", {
													style: {
														fontSize: 13.5,
														fontWeight: 600,
														color: "var(--text-primary)"
													},
													children: t.title
												}),
												/* @__PURE__ */ b("span", {
													style: {
														fontSize: 12,
														color: "var(--text-muted)"
													},
													children: T(t.pageNumbers, n.pageCount)
												}),
												t.overlapsBody ? /* @__PURE__ */ b("span", {
													style: {
														fontSize: 11,
														padding: "1px 6px",
														borderRadius: 4,
														backgroundColor: "rgba(5, 150, 105, 0.1)",
														color: "var(--success)"
													},
													children: "无损剥离正文"
												}) : null
											]
										}),
										/* @__PURE__ */ b("div", {
											style: {
												fontSize: 12,
												color: "var(--text-secondary)",
												whiteSpace: "nowrap",
												overflow: "hidden",
												textOverflow: "ellipsis"
											},
											title: t.sampleText,
											children: t.sampleText
										}),
										/* @__PURE__ */ x("div", {
											style: {
												fontSize: 11.5,
												color: "var(--text-muted)"
											},
											children: ["位置分布为", t.positionLabel]
										})
									]
								}),
								/* @__PURE__ */ x("button", {
									type: "button",
									className: "hub-btn",
									style: {
										height: 26,
										fontSize: 12,
										padding: "0 9px"
									},
									onClick: (t) => {
										t.stopPropagation(), e.document.goToPage(a);
									},
									children: [
										"定位第",
										a,
										"页"
									]
								})
							]
						}, t.id);
					})
				})] })
			}) : i === "keywords" ? /* @__PURE__ */ x("div", {
				className: "tool-modal-stack",
				style: { gap: 10 },
				children: [/* @__PURE__ */ x("label", {
					className: "tool-field",
					children: [/* @__PURE__ */ b("span", { children: "输入待清除的水印关键词或固定语句（每行或逗号分隔）" }), /* @__PURE__ */ b("textarea", {
						className: "tool-input",
						rows: 3,
						placeholder: "输入待清除的水印关键词或页边印记文字",
						value: O,
						onChange: (e) => k(e.target.value)
					})]
				}), /* @__PURE__ */ x("div", {
					style: {
						display: "flex",
						flexWrap: "wrap",
						gap: 6,
						alignItems: "center"
					},
					children: [/* @__PURE__ */ b("span", {
						style: {
							fontSize: 12,
							color: "var(--text-muted)"
						},
						children: "常用词条"
					}), w.map((e) => /* @__PURE__ */ b("button", {
						type: "button",
						className: "hub-btn",
						style: {
							height: 25,
							fontSize: 11.5,
							padding: "0 9px"
						},
						onClick: () => G(e),
						children: e
					}, e))]
				})]
			}) : /* @__PURE__ */ x("div", {
				className: "tool-modal-stack",
				style: { gap: 12 },
				children: [/* @__PURE__ */ b(D, {
					ctx: e,
					fingerprint: n.fingerprint,
					pageNumber: A,
					pageCount: n.pageCount,
					region: M,
					onChangePage: j,
					onChangeRegion: N
				}), /* @__PURE__ */ x("div", {
					className: "tool-form-row",
					style: { alignItems: "flex-end" },
					children: [/* @__PURE__ */ x("div", {
						className: "tool-field",
						children: [/* @__PURE__ */ b("span", { children: "应用页面范围" }), /* @__PURE__ */ x("div", {
							className: "tool-seg-group",
							children: [
								/* @__PURE__ */ b("button", {
									type: "button",
									className: `tool-seg-btn${P === "all" ? " is-active" : ""}`,
									onClick: () => F("all"),
									children: "全部页面"
								}),
								/* @__PURE__ */ x("button", {
									type: "button",
									className: `tool-seg-btn${P === "current" ? " is-active" : ""}`,
									onClick: () => F("current"),
									children: [
										"仅第",
										A,
										"页"
									]
								}),
								/* @__PURE__ */ b("button", {
									type: "button",
									className: `tool-seg-btn${P === "odd" ? " is-active" : ""}`,
									onClick: () => F("odd"),
									children: "奇数页"
								}),
								/* @__PURE__ */ b("button", {
									type: "button",
									className: `tool-seg-btn${P === "even" ? " is-active" : ""}`,
									onClick: () => F("even"),
									children: "偶数页"
								}),
								/* @__PURE__ */ b("button", {
									type: "button",
									className: `tool-seg-btn${P === "range" ? " is-active" : ""}`,
									onClick: () => F("range"),
									children: "指定页码"
								})
							]
						})]
					}), P === "range" ? /* @__PURE__ */ x("label", {
						className: "tool-field",
						style: { maxWidth: 180 },
						children: [/* @__PURE__ */ x("span", { children: [
							"页码范围（共",
							n.pageCount,
							"页）"
						] }), /* @__PURE__ */ b("input", {
							className: "tool-input",
							value: I,
							placeholder: "1-5, 8",
							onChange: (e) => L(e.target.value)
						})]
					}) : null]
				})]
			}),
			R ? /* @__PURE__ */ b("div", {
				className: "tool-error-banner",
				children: R
			}) : null,
			B ? /* @__PURE__ */ b("div", {
				className: "tool-success-banner",
				children: B
			}) : null,
			/* @__PURE__ */ x("div", {
				className: "tool-modal-actions",
				children: [
					/* @__PURE__ */ b("button", {
						type: "button",
						className: "hub-btn",
						onClick: t,
						children: "关闭"
					}),
					/* @__PURE__ */ b("button", {
						type: "button",
						className: "hub-btn",
						disabled: m || l,
						onClick: () => void K(!0),
						children: "另存为无水印PDF"
					}),
					/* @__PURE__ */ x("button", {
						type: "button",
						className: "hub-btn hub-btn-primary",
						disabled: m || l,
						onClick: () => void K(!1),
						children: [b(i === "auto" ? s : r, { size: 14 }), /* @__PURE__ */ b("span", { children: m ? "正在清除" : i === "auto" ? "一键清除所选水印" : i === "keywords" ? "清除匹配关键词" : "批量清除框选区域" })]
					})
				]
			})
		]
	});
}
var k = {
	name: "ext.watermark-remover",
	inject: [
		"document",
		"slots",
		"host"
	],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.watermark-remover.btn",
			pluginId: "ext.watermark-remover",
			order: 63,
			label: "去水印",
			placement: "ribbon",
			render: () => /* @__PURE__ */ b(E, { ctx: e })
		}), e.slots.registerToolModal(e, {
			id: S,
			pluginId: "ext.watermark-remover",
			order: 63,
			title: "水印一键识别与清除",
			summary: "自动识别页边下载印记、跨页重复水印与斜向文字水印并无损清除",
			requiresOpenDocument: !0,
			icon: /* @__PURE__ */ b(i, { size: 16 }),
			render: (t) => /* @__PURE__ */ b(O, {
				ctx: e,
				onClose: t
			})
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.watermark-remover.ctx-open",
			pluginId: "ext.watermark-remover",
			group: "plugin",
			order: 42,
			scopes: ["page", "thumbnail"],
			label: "一键识别并清除水印",
			onSelect: () => {
				e.slots.openToolModal(S);
			}
		});
	}
}, A = k, j = {
	id: "ext.watermark-remover",
	name: "水印一键识别与清除",
	version: "1.0.0",
	author: "官方扩展",
	category: "ilovepdf",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "自动识别页边下载印记、跨页重复页眉页脚与斜向文字水印，按正文重叠情况无损剥离或自动贴合纸张底色清除。",
	capabilities: [
		"自动识别下载来源印记与斜向文字水印",
		"保留重叠正文图文仅剥离水印图层",
		"支持关键词匹配与框选区域跨页批量清除"
	],
	inject: [
		"document",
		"slots",
		"host"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: k
};
export { j as default, j as manifest, A as plugin };
