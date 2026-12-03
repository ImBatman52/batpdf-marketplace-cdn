// @batpdf-manifest {"id":"ext.pdf-notes","name":"文档批注","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"在页面添加可拖拽定位的批注图钉与划词引用批注，支持快捷标签、检索跳转与Markdown导出。","capabilities":["可拖拽批注图钉与快捷标签","划词引用批注","侧栏检索与Markdown导出"],"inject":["document","slots","annotations","commands","host"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Copy, n = e.Download, r = e.MessageSquarePlus, i = e.Save, a = e.Search, o = e.StickyNote, s = e.Trash2, c = e.Upload, l = globalThis.__BATPDF_SDK__.React, u = l.useEffect, d = l.useMemo, f = l.useRef, p = l.useState, m = l.useSyncExternalStore, h = globalThis.__BATPDF_SDK__.utils.colorPalette.resolveColorHex, g = globalThis.__BATPDF_SDK__.jsxRuntime, _ = g.Fragment, v = g.jsx, y = g.jsxs, b = [
	"重点",
	"疑问",
	"方法",
	"数据"
];
function x(e, t) {
	let n = e ? e.replace(/\.pdf$/i, "") : "未命名文档", r = [...t].sort((e, t) => e.pageNumber === t.pageNumber ? e.y - t.y : e.pageNumber - t.pageNumber), i = [`# ${n} 阅读批注`, ""];
	return r.forEach((e, t) => {
		i.push(`## 第${e.pageNumber}页 批注${t + 1}`), e.quote && (i.push(""), i.push(`> ${e.quote.replace(/\s+/g, " ").trim()}`)), i.push(""), i.push(e.content.trim() || "空白批注"), i.push("");
	}), i.join("\n").trim() + "\n";
}
function S(e, t) {
	if (typeof document > "u") return;
	let n = new Blob([t], { type: "text/markdown;charset=utf-8" }), r = URL.createObjectURL(n), i = document.createElement("a");
	i.href = r, i.download = e, document.body.appendChild(i), i.click(), i.remove(), setTimeout(() => URL.revokeObjectURL(r), 1e3);
}
function C({ note: e, indexNumber: t, onSave: n, onDelete: r, onClose: i }) {
	let [a, o] = p(e.content), c = f(null);
	u(() => {
		o(e.content);
	}, [e.id, e.content]), u(() => {
		c.current?.focus();
	}, [e.id]);
	let l = e.x > .62, d = (e) => {
		let t = `【${e}】`, r = a;
		r = r.startsWith(t) ? r.slice(t.length).trimStart() : `${t}${r ? ` ${r}` : ""}`, o(r), n(r), c.current?.focus();
	};
	return /* @__PURE__ */ y("div", {
		className: `note-popover${l ? " is-left" : ""}`,
		onMouseDown: (e) => e.stopPropagation(),
		onPointerDown: (e) => e.stopPropagation(),
		onClick: (e) => e.stopPropagation(),
		children: [
			/* @__PURE__ */ y("div", {
				className: "note-popover-header",
				children: [/* @__PURE__ */ y("span", {
					className: "note-popover-title tabular-nums",
					children: ["批注", t]
				}), /* @__PURE__ */ v("button", {
					type: "button",
					className: "icon-btn-sm",
					title: "删除批注",
					"aria-label": "删除批注",
					onClick: r,
					children: /* @__PURE__ */ v(s, { size: 14 })
				})]
			}),
			e.quote ? /* @__PURE__ */ v("p", {
				className: "note-popover-quote",
				children: e.quote
			}) : null,
			/* @__PURE__ */ v("div", {
				style: {
					display: "flex",
					alignItems: "center",
					gap: 4,
					flexWrap: "wrap",
					marginBottom: 6
				},
				children: b.map((e) => {
					let t = a.startsWith(`【${e}】`);
					return /* @__PURE__ */ v("button", {
						type: "button",
						className: `segmented-btn${t ? " is-active" : ""}`,
						style: {
							height: 24,
							padding: "0 6px",
							fontSize: "var(--text-sm)",
							border: "1px solid var(--border-subtle)",
							backgroundColor: t ? "var(--accent-tint)" : "var(--bg-chrome)",
							color: t ? "var(--accent)" : "var(--text-secondary)"
						},
						onClick: () => d(e),
						children: e
					}, e);
				})
			}),
			/* @__PURE__ */ v("textarea", {
				ref: c,
				className: "note-popover-textarea",
				rows: 3,
				placeholder: "输入批注内容",
				value: a,
				onChange: (e) => {
					let t = e.target.value;
					o(t), n(t);
				},
				onKeyDown: (e) => {
					e.key === "Escape" && i();
				}
			}),
			/* @__PURE__ */ v("div", {
				className: "note-popover-footer",
				children: /* @__PURE__ */ v("button", {
					type: "button",
					className: "btn-secondary-sm",
					onClick: i,
					children: "完成"
				})
			})
		]
	});
}
function w({ ctx: e, info: t }) {
	let n = m((t) => e.annotations.subscribe(t), () => e.annotations.getAll()), r = m((t) => e.annotations.subscribe(t), () => e.annotations.getToolMode()), i = m((t) => e.annotations.subscribe(t), () => e.annotations.getActiveNoteId()), a = f(null), o = f(null), [s, c] = p(null), l = n.filter((e) => e.kind === "note"), u = l.filter((e) => e.pageNumber === t.pageNumber), d = (e, t) => {
		let n = a.current;
		if (!n) return null;
		let r = n.getBoundingClientRect();
		return r.width <= 0 || r.height <= 0 ? null : {
			x: Math.max(.02, Math.min(.96, (e - r.left) / r.width)),
			y: Math.max(.02, Math.min(.96, (t - r.top) / r.height))
		};
	};
	return /* @__PURE__ */ v("div", {
		ref: a,
		className: `notes-overlay-layer${r === "note-place" ? " is-placing" : ""}`,
		onClick: (n) => {
			if (r !== "note-place") return;
			n.stopPropagation();
			let i = n.currentTarget.getBoundingClientRect(), a = (n.clientX - i.left) / i.width, o = (n.clientY - i.top) / i.height;
			e.annotations.addNote({
				pageNumber: t.pageNumber,
				x: a,
				y: o,
				content: ""
			});
		},
		children: u.map((t) => {
			let n = l.findIndex((e) => e.id === t.id) + 1, r = i === t.id, a = s?.id === t.id ? s.x : t.x, u = s?.id === t.id ? s.y : t.y;
			return /* @__PURE__ */ y("div", {
				className: "note-anchor",
				style: {
					left: `${a * 100}%`,
					top: `${u * 100}%`
				},
				children: [/* @__PURE__ */ v("button", {
					type: "button",
					className: `note-pin${r ? " is-active" : ""}`,
					title: t.content || `批注${n}`,
					style: { cursor: s?.id === t.id ? "grabbing" : "grab" },
					onPointerDown: (e) => {
						e.button === 0 && (e.stopPropagation(), e.currentTarget.setPointerCapture(e.pointerId), o.current = {
							note: t,
							startClientX: e.clientX,
							startClientY: e.clientY,
							moved: !1,
							wasActive: r
						});
					},
					onPointerMove: (e) => {
						let n = o.current;
						if (!n || n.note.id !== t.id || (Math.hypot(e.clientX - n.startClientX, e.clientY - n.startClientY) > 4 && (n.moved = !0), !n.moved)) return;
						let r = d(e.clientX, e.clientY);
						r && c({
							id: t.id,
							x: r.x,
							y: r.y
						});
					},
					onPointerUp: (n) => {
						let r = o.current;
						if (r && r.note.id === t.id) {
							if (o.current = null, n.stopPropagation(), r.moved) {
								let t = d(n.clientX, n.clientY);
								if (c(null), t) {
									e.annotations.removeAnnotation(r.note.id);
									let n = e.annotations.addNote({
										pageNumber: r.note.pageNumber,
										x: t.x,
										y: t.y,
										content: r.note.content,
										quote: r.note.quote,
										rects: r.note.rects
									});
									e.annotations.setActiveNoteId(r.wasActive ? n.id : null);
								}
							} else c(null), e.annotations.setActiveNoteId(r.wasActive ? null : t.id);
						}
					},
					onPointerCancel: () => {
						o.current = null, c(null);
					},
					onClick: (e) => {
						e.stopPropagation();
					},
					children: /* @__PURE__ */ v("span", {
						className: "tabular-nums",
						children: n
					})
				}), r ? /* @__PURE__ */ v(C, {
					note: t,
					indexNumber: n,
					onSave: (n) => e.annotations.updateNoteContent(t.id, n),
					onDelete: () => e.annotations.removeAnnotation(t.id),
					onClose: () => e.annotations.setActiveNoteId(null)
				}) : null]
			}, t.id);
		})
	});
}
function T({ ctx: e }) {
	let t = m((t) => e.annotations.subscribe(t), () => e.annotations.getToolMode()), n = m((t) => e.annotations.subscribe(t), () => e.annotations.getAll()).filter((e) => e.kind === "note").length, i = t === "note-place";
	return /* @__PURE__ */ y("button", {
		type: "button",
		className: `toolbar-plugin-btn${i ? " is-active" : ""}`,
		title: i ? "点击页面空白处放置批注，按Esc取消" : "在页面上添加批注",
		onClick: () => e.annotations.setToolMode(i ? "read" : "note-place"),
		children: [
			/* @__PURE__ */ v(r, { size: 15 }),
			/* @__PURE__ */ v("span", { children: i ? "点选位置" : "添加批注" }),
			n > 0 ? /* @__PURE__ */ v("span", {
				className: "toolbar-count tabular-nums",
				children: n
			}) : null
		]
	});
}
function E({ ctx: e }) {
	let r = m((t) => e.annotations.subscribe(t), () => e.annotations.getAll()), o = m((t) => e.annotations.subscribe(t), () => e.annotations.getActiveNoteId()), l = m((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [u, f] = p(""), [g, b] = p(!1), [C, w] = p(!1), [T, E] = p(null), [D, O] = p(null), k = e.host ?? e.root?.host, A = d(() => r.filter((e) => e.kind === "note"), [r]), j = d(() => {
		let e = u.trim().toLowerCase();
		return e ? A.filter((t) => t.content.toLowerCase().includes(e) || (t.quote?.toLowerCase().includes(e) ?? !1)) : A;
	}, [A, u]), M = async () => {
		if (!k?.runPythonPdfTool) {
			O("当前运行环境暂不支持读取原生PDF批注");
			return;
		}
		let t = e.document.getRawBytes();
		if (!t) O("当前文档字节流尚未就绪");
		else {
			w(!0), O(null), E(null);
			try {
				let n = await k.runPythonPdfTool({
					action: "read-pdf-annots",
					inputBytes: t
				});
				if (!n.ok) {
					O(n.error || "读取原生PDF批注失败");
					return;
				}
				let r = Array.isArray(n.data?.annotations) ? n.data.annotations : [], i = 0;
				for (let t of r) {
					if (t?.kind !== "note") continue;
					let n = Number(t.pageNumber) || 1, r = Math.max(.02, Math.min(.96, Number(t.x ?? .5))), a = Math.max(.02, Math.min(.96, Number(t.y ?? .2))), o = String(t.content || "").trim();
					A.some((e) => e.pageNumber === n && Math.abs(e.x - r) < .02 && Math.abs(e.y - a) < .02 && e.content.trim() === o) || (e.annotations.addNote({
						pageNumber: n,
						x: r,
						y: a,
						content: o || "原生PDF便签批注"
					}), i += 1);
				}
				E(i > 0 ? `已导入${i}条原生PDF便签批注` : "未发现新的原生PDF便签批注");
			} catch (e) {
				O(e instanceof Error ? e.message : "导入原生PDF批注失败");
			} finally {
				w(!1);
			}
		}
	}, N = async () => {
		if (!k?.runPythonPdfTool) {
			O("当前运行环境暂不支持写入标准PDF批注");
			return;
		}
		let t = e.document, n = await t.acquireHandle?.(), i = n ? await t.getRawBytesFor?.(n) ?? e.document.getRawBytes() : e.document.getRawBytes();
		if (!i) O("当前文档字节流尚未就绪");
		else {
			w(!0), O(null), E(null);
			try {
				let a = r.map((e) => e.kind === "highlight" || e.kind === "underline" || e.kind === "strikethrough" ? {
					...e,
					color: h(e.color)
				} : { ...e }), o = await k.runPythonPdfTool({
					action: "write-pdf-annots",
					inputBytes: i,
					options: {
						annotations: a,
						replaceManaged: !0
					}
				});
				if (!o.ok || !o.outputBytes) {
					O(o.error || "写入标准PDF批注失败");
					return;
				}
				n && t.commitToHandle ? await t.commitToHandle(n, o.outputBytes) : await e.document.replaceDocumentBytes(o.outputBytes);
				let s = Number(o.data?.writtenCount ?? r.length);
				E(`已将${s}条批注写入标准PDF批注层${o.data?.hasSignatures ? "（检测到文档含数字签名，保存前请留意签名状态）" : ""}`);
			} catch (e) {
				O(e instanceof Error ? e.message : "写入标准PDF批注失败");
			} finally {
				w(!1);
			}
		}
	};
	return A.length === 0 ? /* @__PURE__ */ y("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 10
		},
		children: [
			/* @__PURE__ */ v("p", {
				className: "sidebar-empty",
				children: "点击工具栏中的添加批注按钮，或选中正文文字后点击添加批注，即可记录页面笔记。"
			}),
			l.isOpen && k?.isElectron ? /* @__PURE__ */ v("div", {
				style: {
					display: "flex",
					justifyContent: "center"
				},
				children: /* @__PURE__ */ y("button", {
					type: "button",
					className: "btn-ghost-sm",
					disabled: C,
					onClick: () => void M(),
					children: [/* @__PURE__ */ v(c, { size: 13 }), /* @__PURE__ */ v("span", { children: C ? "正在读取" : "导入原生PDF批注" })]
				})
			}) : null,
			T ? /* @__PURE__ */ v("div", {
				className: "tool-success-banner",
				children: T
			}) : null,
			D ? /* @__PURE__ */ v("div", {
				className: "tool-error-banner",
				children: D
			}) : null
		]
	}) : /* @__PURE__ */ y("div", {
		style: {
			display: "flex",
			flexDirection: "column",
			gap: 8
		},
		children: [
			/* @__PURE__ */ y("div", {
				style: {
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
					gap: 6,
					flexWrap: "wrap"
				},
				children: [/* @__PURE__ */ y("button", {
					type: "button",
					className: "btn-ghost-sm",
					style: {
						height: 26,
						padding: "0 6px",
						fontSize: "var(--text-sm)"
					},
					onClick: () => {
						let e = x(l.fileName, j.length > 0 ? j : A);
						navigator.clipboard?.writeText(e).then(() => {
							b(!0), window.setTimeout(() => b(!1), 1600);
						});
					},
					children: [/* @__PURE__ */ v(t, { size: 13 }), /* @__PURE__ */ v("span", { children: g ? "已复制" : "复制全部批注Markdown" })]
				}), /* @__PURE__ */ y("div", {
					style: {
						display: "inline-flex",
						alignItems: "center",
						gap: 4
					},
					children: [l.isOpen && k?.isElectron ? /* @__PURE__ */ y(_, { children: [/* @__PURE__ */ v("button", {
						type: "button",
						className: "icon-btn-sm",
						title: "从PDF读取原生便签批注",
						"aria-label": "从PDF读取原生便签批注",
						disabled: C,
						onClick: () => void M(),
						children: /* @__PURE__ */ v(c, { size: 13 })
					}), /* @__PURE__ */ v("button", {
						type: "button",
						className: "icon-btn-sm",
						title: "写入标准PDF批注（兼容预览/Acrobat/Zotero）",
						"aria-label": "写入标准PDF批注",
						disabled: C,
						onClick: () => void N(),
						children: /* @__PURE__ */ v(i, { size: 13 })
					})] }) : null, /* @__PURE__ */ y("button", {
						type: "button",
						className: "btn-ghost-sm",
						style: {
							height: 26,
							padding: "0 6px",
							fontSize: "var(--text-sm)"
						},
						onClick: () => {
							let e = x(l.fileName, j.length > 0 ? j : A);
							S(`${l.fileName ? l.fileName.replace(/\.pdf$/i, "") : "document"}_notes.md`, e);
						},
						children: [/* @__PURE__ */ v(n, { size: 13 }), /* @__PURE__ */ v("span", { children: "导出批注文件" })]
					})]
				})]
			}),
			T ? /* @__PURE__ */ v("div", {
				className: "tool-success-banner",
				children: T
			}) : null,
			D ? /* @__PURE__ */ v("div", {
				className: "tool-error-banner",
				children: D
			}) : null,
			/* @__PURE__ */ y("div", {
				className: "toolbar-search-box",
				style: {
					width: "100%",
					height: 30,
					padding: "0 8px",
					backgroundColor: "var(--bg-surface)",
					borderColor: "var(--border-subtle)"
				},
				children: [/* @__PURE__ */ v(a, {
					size: 13,
					className: "search-box-icon"
				}), /* @__PURE__ */ v("input", {
					type: "text",
					className: "search-box-input",
					style: { width: "100%" },
					placeholder: "搜索批注或引文",
					value: u,
					onChange: (e) => f(e.target.value)
				})]
			}),
			j.length === 0 ? /* @__PURE__ */ v("p", {
				className: "sidebar-empty",
				children: "暂无匹配的批注记录。"
			}) : /* @__PURE__ */ v("div", {
				className: "annotation-list",
				children: j.map((t) => {
					let n = A.findIndex((e) => e.id === t.id) + 1;
					return /* @__PURE__ */ y("div", {
						className: `annotation-list-row${o === t.id ? " is-active" : ""}`,
						children: [/* @__PURE__ */ y("button", {
							type: "button",
							className: "annotation-list-main",
							onClick: () => {
								e.annotations.setActiveNoteId(t.id), e.document.goToPage(t.pageNumber, t.y, { instant: !0 });
							},
							children: [
								/* @__PURE__ */ y("div", {
									className: "annotation-row-meta",
									children: [/* @__PURE__ */ v("span", {
										className: "note-badge-num tabular-nums",
										children: n
									}), /* @__PURE__ */ y("span", {
										className: "tabular-nums",
										children: [
											"第",
											t.pageNumber,
											"页"
										]
									})]
								}),
								t.quote ? /* @__PURE__ */ v("p", {
									className: "annotation-row-quote",
									children: t.quote
								}) : null,
								/* @__PURE__ */ v("p", {
									className: "annotation-row-excerpt",
									children: t.content || "空白批注，点击继续编辑"
								})
							]
						}), /* @__PURE__ */ v("button", {
							type: "button",
							className: "icon-btn-sm annotation-delete-btn",
							title: "删除批注",
							"aria-label": "删除批注",
							onClick: () => e.annotations.removeAnnotation(t.id),
							children: /* @__PURE__ */ v(s, { size: 14 })
						})]
					}, t.id);
				})
			})
		]
	});
}
function D({ ctx: e, selection: t, clearSelection: n }) {
	let i = t.rects[0], a = i ? Math.min(.92, i.x + i.width + .01) : .5, o = i ? i.y : .2;
	return /* @__PURE__ */ y("button", {
		type: "button",
		className: "selection-text-btn",
		title: "针对选中内容添加批注",
		onMouseDown: (e) => e.preventDefault(),
		onClick: () => {
			e.annotations.addNote({
				pageNumber: t.pageNumber,
				x: a,
				y: o,
				content: "",
				quote: t.text,
				rects: t.rects
			}), e.slots.setActiveSidebarPanel("ext.pdf-notes.panel"), n();
		},
		children: [/* @__PURE__ */ v(r, { size: 14 }), /* @__PURE__ */ v("span", { children: "批注" })]
	});
}
var O = {
	name: "ext.pdf-notes",
	inject: [
		"document",
		"slots",
		"annotations",
		"commands",
		"host"
	],
	apply(e) {
		let t = (t) => {
			if (t.key !== "Delete" && t.key !== "Backspace") return;
			let n = t.target;
			if (n && (n.tagName === "TEXTAREA" || n.tagName === "INPUT" || n.isContentEditable)) return;
			let r = e.annotations.getActiveNoteId();
			r && e.annotations.getNotes().some((e) => e.id === r) && (t.preventDefault(), e.annotations.removeAnnotation(r));
		};
		typeof window < "u" && window.addEventListener("keydown", t), e.effect(() => () => {
			typeof window < "u" && window.removeEventListener("keydown", t), e.annotations.setToolMode("read"), e.annotations.setActiveNoteId(null);
		}), e.slots.registerToolbarItem(e, {
			id: "ext.pdf-notes.toolbar",
			pluginId: "ext.pdf-notes",
			order: 30,
			label: "添加批注",
			render: () => /* @__PURE__ */ v(T, { ctx: e })
		}), e.slots.registerSelectionAction(e, {
			id: "ext.pdf-notes.selection",
			pluginId: "ext.pdf-notes",
			order: 20,
			render: (t, n) => /* @__PURE__ */ v(D, {
				ctx: e,
				selection: t,
				clearSelection: n
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.pdf-notes.overlay",
			pluginId: "ext.pdf-notes",
			order: 30,
			render: (t) => /* @__PURE__ */ v(w, {
				ctx: e,
				info: t
			})
		}), e.slots.registerSidebarPanel(e, {
			id: "ext.pdf-notes.panel",
			pluginId: "ext.pdf-notes",
			order: 40,
			title: "批注",
			icon: /* @__PURE__ */ v(o, { size: 15 }),
			render: () => /* @__PURE__ */ v(E, { ctx: e })
		}), e.commands.register(e, {
			id: "ext.pdf-notes.cancel-mode",
			pluginId: "ext.pdf-notes",
			key: "Escape",
			description: "退出批注放置模式",
			handler: () => {
				e.annotations.setToolMode("read"), e.annotations.setActiveNoteId(null);
			}
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.pdf-notes.menu.pin",
			pluginId: "ext.pdf-notes",
			group: "insert",
			order: 20,
			scopes: ["page"],
			label: "在此处添加批注图钉",
			onSelect: (t) => {
				let n = t.pdfPointNormalized ?? {
					x: .5,
					y: .2
				};
				e.annotations.addNote({
					pageNumber: t.pageNumber,
					x: Math.max(.03, Math.min(.95, n.x)),
					y: Math.max(.03, Math.min(.95, n.y)),
					content: ""
				}), e.slots.setActiveSidebarPanel("ext.pdf-notes.panel");
			}
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.pdf-notes.menu.selection",
			pluginId: "ext.pdf-notes",
			group: "edit",
			order: 21,
			scopes: ["selection"],
			label: "为所选文本添加批注",
			visible: (e) => e.selectedText.trim().length > 0,
			onSelect: (t) => {
				let n = t.selectionRects ?? [], r = n[0], i = r ? Math.min(.92, r.x + r.width + .01) : t.pdfPointNormalized?.x ?? .5;
				e.annotations.addNote({
					pageNumber: t.pageNumber,
					x: i,
					y: r ? r.y : t.pdfPointNormalized?.y ?? .2,
					content: "",
					quote: t.selectedText,
					rects: n
				}), e.slots.setActiveSidebarPanel("ext.pdf-notes.panel"), t.clearSelection?.();
			}
		});
	}
}, k = O, A = {
	id: "ext.pdf-notes",
	name: "文档批注",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "在页面添加可拖拽定位的批注图钉与划词引用批注，支持快捷标签、检索跳转与Markdown导出。",
	capabilities: [
		"可拖拽批注图钉与快捷标签",
		"划词引用批注",
		"侧栏检索与Markdown导出"
	],
	inject: [
		"document",
		"slots",
		"annotations",
		"commands",
		"host"
	],
	source: "marketplace",
	plugin: O
};
export { A as default, A as manifest, k as plugin };
