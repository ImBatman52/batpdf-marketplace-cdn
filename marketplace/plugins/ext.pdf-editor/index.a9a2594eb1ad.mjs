// @batpdf-manifest {"id":"ext.pdf-editor","name":"PDF内容直接编辑","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"直接在PDF页面上点击修改、新增、移动和删除文字，同时支持图片与矢量图表的拖拽定位、缩放、裁剪与批量导出。","capabilities":["页面文字直接改写排版与删除","图片图表拖拽缩放裁剪替换与插入","框选矢量图表与全书图片批量导出"],"inject":["document","slots","host","commands"],"requirements":["需要本机 Python 3.10+"],"requiredDeps":["python-pdf"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.AlignCenter, n = e.AlignLeft, r = e.AlignRight, i = e.Bold, a = e.Check, o = e.Copy, s = e.Crop, c = e.Download, l = e.Eraser, u = e.FilePenLine, d = e.FlipHorizontal, f = e.ImagePlus, p = e.Italic, m = e.ListFilter, h = e.MousePointerClick, g = e.Redo2, _ = e.RotateCcw, v = e.RotateCw, y = e.Save, b = e.Scissors, x = e.Trash2, S = e.Type, C = e.Underline, w = e.Undo2, T = e.Upload, E = e.X, D = e.ZoomIn, O = e.ZoomOut, k = globalThis.__BATPDF_SDK__.React, A = k.useEffect, j = k.useMemo, ee = k.useRef, M = k.useState, N = k.useSyncExternalStore, P = globalThis.__BATPDF_SDK__.utils.pdfContentEditEngine, F = P.extractEditablePageTextBlocks, I = P.sampleCanvasColorsForRect, L = P.commitAllPdfEdits, R = globalThis.__BATPDF_SDK__.utils.pdfImageEngine, z = R.DEFAULT_IMAGE_EDIT_PARAMS, te = R.packFilesIntoZip, ne = R.bytesToDataUrl, B = R.encodeRgbaToFormat, V = R.decodeImageFileToRgba, H = R.processRgbaImageEdits, re = R.renderPageRegionHighDpi, ie = R.scanPdfEmbeddedImages, U = globalThis.__BATPDF_SDK__.jsxRuntime, W = U.Fragment, G = U.jsx, K = U.jsxs, ae = [
	"#171719",
	"#1D4ED8",
	"#DC2626",
	"#059669",
	"#D97706",
	"#6B7280"
];
function q(e, t) {
	return !e || !t ? !1 : Math.abs(e.x - t.x) <= .002 && Math.abs(e.y - t.y) <= .002 && Math.abs(e.width - t.width) <= .002 && Math.abs(e.height - t.height) <= .002;
}
function J(e) {
	if (e.deleted || e.sourceKind !== "embedded" || e.replacedBytes || !q(e.origRect, e.rect) || e.opacity < .995) return !0;
	let t = e.edits;
	return t.rotation !== 0 || t.flipX || t.flipY || t.grayscale || t.invert || t.removeWhiteBg || t.brightness !== 0 || t.contrast !== 0 || t.saturation !== 0 || t.mosaicRects.length > 0 || !q(t.crop, z.crop);
}
function Y(e) {
	return e.deleted ? !e.isNew : e.isNew ? e.text.trim().length > 0 : e.text !== e.origText || !q(e.origRect, e.rect) || e.underline || e.bgHex !== null || e.opacity < .995;
}
function X(e) {
	let t = e.toLowerCase();
	return t.endsWith(".jpg") || t.endsWith(".jpeg") ? "image/jpeg" : t.endsWith(".webp") ? "image/webp" : "image/png";
}
function Z(e) {
	return {
		...e,
		crop: { ...e.crop },
		mosaicRects: e.mosaicRects.map((e) => ({ ...e }))
	};
}
function Q(e) {
	let t = {};
	for (let [n, r] of Object.entries(e.textBlocksByPage)) t[Number(n)] = r.map((e) => ({
		...e,
		origRect: { ...e.origRect },
		rect: { ...e.rect }
	}));
	return {
		textBlocksByPage: t,
		images: e.images.map((e) => ({
			...e,
			origRect: e.origRect ? { ...e.origRect } : null,
			rect: { ...e.rect },
			edits: Z(e.edits)
		})),
		whiteouts: e.whiteouts.map((e) => ({
			...e,
			rect: { ...e.rect }
		}))
	};
}
function $(e) {
	let t = e.whiteouts.length;
	for (let n of e.images) J(n) && t++;
	for (let n of Object.values(e.textBlocksByPage)) for (let e of n) Y(e) && t++;
	return t;
}
function oe(e) {
	let t = {
		editActive: !1,
		toolMode: "all",
		granularity: "line",
		selection: null,
		croppingImageId: null,
		imageListOpen: !1,
		exportFormat: "png",
		scanningImages: !1,
		textBlocksByPage: {},
		loadingPages: {},
		images: [],
		whiteouts: [],
		undoStack: [],
		redoStack: [],
		saving: !1,
		statusMessage: null,
		errorMessage: null
	}, n = null, r = 0, i = 1, a = /* @__PURE__ */ new Set(), o = () => {
		for (let e of a) e();
	}, s = (e) => {
		t = {
			...t,
			...e
		}, o();
	}, c = () => {
		let e = Q(t), n = [...t.undoStack.slice(-24), e];
		s({
			undoStack: n,
			redoStack: []
		});
	}, l = async () => {
		let t = e.document.getSnapshot(), n = e.document.getRawBytes(), i = e.document.getPdfProxy();
		if (!t.isOpen || t.isLoading || !n || !i) return;
		let a = ++r;
		s({
			scanningImages: !0,
			errorMessage: null
		});
		try {
			let e = await ie(n, i);
			if (a !== r) return;
			let t = e.map((e) => ({
				id: e.id,
				sourceKind: "embedded",
				pageNumber: e.pageNumber,
				label: `第${e.pageNumber}页 ${e.xObjectName}`,
				refKey: e.refKey,
				containerPath: [...e.containerPath],
				xObjectName: e.xObjectName,
				origRect: { ...e.rect },
				rect: { ...e.rect },
				baseWidthPx: e.widthPx,
				baseHeightPx: e.heightPx,
				baseRgba: e.rgba,
				rawJpegBytes: e.rawJpegBytes,
				edits: Z(z),
				previewDataUrl: e.previewDataUrl,
				processedWidthPx: e.widthPx,
				processedHeightPx: e.heightPx,
				opacity: 1,
				eraseBgHex: "#FFFFFF",
				isTinyArtifact: e.isTinyArtifact,
				replacedBytes: !1,
				deleted: !1
			}));
			s({
				scanningImages: !1,
				images: t
			});
		} catch (e) {
			if (a !== r) return;
			s({
				scanningImages: !1,
				errorMessage: e instanceof Error ? e.message : "扫描文档图片失败"
			});
		}
	}, u = async (n) => {
		if (!t.editActive || t.textBlocksByPage[n] || t.loadingPages[n]) return;
		let r = e.document.getPdfProxy();
		if (r) {
			s({ loadingPages: {
				...t.loadingPages,
				[n]: !0
			} });
			try {
				let e = await F(r, n, t.granularity), i = { ...t.loadingPages };
				delete i[n], s({
					loadingPages: i,
					textBlocksByPage: {
						...t.textBlocksByPage,
						[n]: e
					}
				});
			} catch {
				let e = { ...t.loadingPages };
				delete e[n], s({ loadingPages: e });
			}
		}
	}, d = (t = !0) => {
		r++, s({
			editActive: t,
			selection: null,
			croppingImageId: null,
			textBlocksByPage: {},
			loadingPages: {},
			images: [],
			whiteouts: [],
			undoStack: [],
			redoStack: [],
			statusMessage: null,
			errorMessage: null
		}), t && e.document.getSnapshot().isOpen && l();
	}, f = (n) => {
		let r = e.document.getSnapshot(), i = typeof n == "boolean" ? n : !t.editActive;
		i && !r.isOpen ? s({ errorMessage: "请先打开一个PDF文档后再进入直接编辑模式" }) : i !== t.editActive && (i ? (s({
			editActive: !0,
			toolMode: "all",
			selection: null,
			croppingImageId: null,
			statusMessage: "已开启页面直接编辑模式 点击文字或图表即可调整",
			errorMessage: null
		}), t.images.length === 0 && !t.scanningImages && l()) : s({
			editActive: !1,
			selection: null,
			croppingImageId: null,
			imageListOpen: !1,
			statusMessage: null,
			errorMessage: null
		}), e.slots.refresh());
	}, p = (e) => {
		if (e === t.granularity) return;
		let n = {};
		for (let [e, r] of Object.entries(t.textBlocksByPage)) {
			let t = r.filter((e) => e.isNew || Y(e));
			t.length > 0 && (n[Number(e)] = t);
		}
		s({
			granularity: e,
			selection: null,
			textBlocksByPage: n,
			loadingPages: {}
		});
	}, m = (e, n, r, i = !1) => {
		i && c();
		let a = (t.textBlocksByPage[e] ?? []).map((e) => e.id === n ? {
			...e,
			...r
		} : e);
		s({ textBlocksByPage: {
			...t.textBlocksByPage,
			[e]: a
		} });
	}, h = (e, n, r) => {
		c();
		let a = {
			x: Math.max(.02, Math.min(.68, n)),
			y: Math.max(.02, Math.min(.92, r)),
			width: .28,
			height: .045
		}, { inkHex: o } = I(e, a), l = `tb_new_${e}_${++i}`, u = {
			id: l,
			pageNumber: e,
			origRect: { ...a },
			rect: { ...a },
			origText: "",
			text: "在此输入文字",
			fontFamily: "sans",
			fontSizePt: 13,
			bold: !1,
			italic: !1,
			underline: !1,
			align: "left",
			colorHex: o || "#171719",
			bgHex: null,
			eraseOrigBgHex: "#FFFFFF",
			rotationDeg: 0,
			opacity: 1,
			isNew: !0,
			deleted: !1
		}, d = t.textBlocksByPage[e] ?? [];
		s({
			toolMode: "all",
			textBlocksByPage: {
				...t.textBlocksByPage,
				[e]: [...d, u]
			},
			selection: {
				kind: "text",
				id: l,
				pageNumber: e
			}
		});
	}, g = async (n, r, a, o) => {
		try {
			let l = await V(n, X(r)), u = e.document.getSnapshot(), d = u.basePageWidth / Math.max(1, u.basePageHeight), f = l.height / Math.max(1, l.width), p = .34, m = Math.max(.05, Math.min(.65, p * f * d)), h = o ? Math.max(.02, Math.min(.6599999999999999, o.x - p / 2)) : .32999999999999996, g = o ? Math.max(.02, Math.min(1 - m, o.y - m / 2)) : (1 - m) / 2;
			c();
			let _ = `img_added_${a}_${++i}`, v = {
				id: _,
				sourceKind: "added",
				pageNumber: a,
				label: r,
				refKey: "",
				containerPath: [],
				xObjectName: "",
				origRect: null,
				rect: {
					x: h,
					y: g,
					width: p,
					height: m
				},
				baseWidthPx: l.width,
				baseHeightPx: l.height,
				baseRgba: l.rgba,
				rawJpegBytes: null,
				edits: Z(z),
				previewDataUrl: l.previewDataUrl,
				processedWidthPx: l.width,
				processedHeightPx: l.height,
				opacity: 1,
				eraseBgHex: "#FFFFFF",
				isTinyArtifact: !1,
				replacedBytes: !1,
				deleted: !1
			};
			s({
				toolMode: "all",
				images: [...t.images, v],
				selection: {
					kind: "image",
					id: _,
					pageNumber: a
				},
				statusMessage: `已在第${a}页添加图片 ${r}`,
				errorMessage: null
			});
		} catch (e) {
			s({ errorMessage: e instanceof Error ? e.message : "读取图片失败" });
		}
	}, _ = async (t) => {
		let n = await e.host.pickMultipleFiles({
			title: "选择要添加到PDF的图片",
			extensions: [
				"png",
				"jpg",
				"jpeg",
				"webp"
			]
		});
		n.length !== 0 && await g(n[0].bytes, n[0].name, t);
	}, v = async (n, r) => {
		let a = e.document.getPdfProxy();
		if (a) try {
			let e = await re(a, n, r, 300, "png");
			if (!e) return;
			let o = await V(e.bytes, "image/png"), { paperHex: l } = I(n, r);
			c();
			let u = `fig_cap_${n}_${++i}`, d = {
				id: u,
				sourceKind: "captured-chart",
				pageNumber: n,
				label: `第${n}页框选图表`,
				refKey: "",
				containerPath: [],
				xObjectName: "",
				origRect: { ...r },
				rect: { ...r },
				baseWidthPx: o.width,
				baseHeightPx: o.height,
				baseRgba: o.rgba,
				rawJpegBytes: null,
				edits: Z(z),
				previewDataUrl: o.previewDataUrl,
				processedWidthPx: o.width,
				processedHeightPx: o.height,
				opacity: 1,
				eraseBgHex: l || "#FFFFFF",
				isTinyArtifact: !1,
				replacedBytes: !1,
				deleted: !1
			};
			s({
				toolMode: "all",
				images: [...t.images, d],
				selection: {
					kind: "image",
					id: u,
					pageNumber: n
				},
				statusMessage: `已截取第${n}页图表，可直接拖动位置、缩放大小或导出`,
				errorMessage: null
			});
		} catch (e) {
			s({ errorMessage: e instanceof Error ? e.message : "截取图表失败" });
		}
	}, y = async (n, r, i = !0) => {
		let a = t.images.find((e) => e.id === n);
		if (!a) return;
		i && c();
		let o = r(a), l = o.nextEdits ?? a.edits, u = H(o.baseRgba ?? a.baseRgba, o.baseWidthPx ?? a.baseWidthPx, o.baseHeightPx ?? a.baseHeightPx, l), d = ne(await B(u.rgba, u.width, u.height, "png"), "image/png"), f = o.rect ?? a.rect;
		if (o.nextEdits && o.nextEdits.rotation % 180 != a.edits.rotation % 180) {
			let t = e.document.getSnapshot(), n = t.basePageWidth / Math.max(1, t.basePageHeight), r = f.x + f.width / 2, i = f.y + f.height / 2, a = Math.max(.03, Math.min(.96, f.height / Math.max(.2, n))), o = Math.max(.03, Math.min(.96, f.width * n));
			f = {
				x: Math.max(0, Math.min(1 - a, r - a / 2)),
				y: Math.max(0, Math.min(1 - o, i - o / 2)),
				width: a,
				height: o
			};
		}
		let p = {
			...a,
			...o,
			edits: l,
			rect: f,
			previewDataUrl: d,
			processedWidthPx: u.width,
			processedHeightPx: u.height
		};
		s({ images: t.images.map((e) => e.id === n ? p : e) });
	}, b = (e, n) => {
		let r = t.images.find((t) => t.id === e);
		if (!r) return;
		c();
		let i = r.rect, a = i.x + i.width / 2, o = i.y + i.height / 2, l, u;
		if (n === "reset" && r.origRect) l = r.origRect.width, u = r.origRect.height;
		else {
			let e = n === "reset" ? 1 : n;
			l = Math.max(.04, Math.min(.98, i.width * e)), u = Math.max(.03, Math.min(.98, i.height * e));
		}
		let d = {
			x: Math.max(0, Math.min(1 - l, a - l / 2)),
			y: Math.max(0, Math.min(1 - u, o - u / 2)),
			width: l,
			height: u
		};
		s({ images: t.images.map((t) => t.id === e ? {
			...t,
			rect: d
		} : t) });
	}, x = async (t) => {
		let n = await e.host.pickMultipleFiles({
			title: "选择本地图片替换当前图片",
			extensions: [
				"png",
				"jpg",
				"jpeg",
				"webp"
			]
		});
		if (n.length === 0) return;
		let r = n[0], i = await V(r.bytes, X(r.name));
		await y(t, () => ({
			label: r.name,
			baseRgba: i.rgba,
			baseWidthPx: i.width,
			baseHeightPx: i.height,
			rawJpegBytes: null,
			replacedBytes: !0,
			nextEdits: Z(z)
		}));
	}, S = async () => {
		let e = t.selection;
		if (e) {
			if (e.kind === "text") {
				let n = t.textBlocksByPage[e.pageNumber] ?? [], r = n.find((t) => t.id === e.id);
				if (!r) return;
				c();
				let a = `tb_dup_${e.pageNumber}_${++i}`, o = {
					...r,
					id: a,
					isNew: !0,
					deleted: !1,
					rect: {
						...r.rect,
						x: Math.min(.92 - r.rect.width, r.rect.x + .025),
						y: Math.min(.92 - r.rect.height, r.rect.y + .025)
					}
				};
				s({
					textBlocksByPage: {
						...t.textBlocksByPage,
						[e.pageNumber]: [...n, o]
					},
					selection: {
						kind: "text",
						id: a,
						pageNumber: e.pageNumber
					}
				});
			} else if (e.kind === "image") {
				let n = t.images.find((t) => t.id === e.id);
				if (!n) return;
				c();
				let r = `img_dup_${n.pageNumber}_${++i}`, a = {
					...n,
					id: r,
					sourceKind: "added",
					origRect: null,
					refKey: "",
					containerPath: [],
					xObjectName: "",
					label: `${n.label} 副本`,
					rect: {
						...n.rect,
						x: Math.min(.95 - n.rect.width, n.rect.x + .03),
						y: Math.min(.95 - n.rect.height, n.rect.y + .03)
					},
					edits: Z(n.edits)
				};
				s({
					images: [...t.images, a],
					selection: {
						kind: "image",
						id: r,
						pageNumber: n.pageNumber
					}
				});
			}
		}
	}, C = () => {
		let e = t.selection;
		if (e) {
			if (c(), e.kind === "text") {
				let n = t.textBlocksByPage[e.pageNumber] ?? [], r = n.find((t) => t.id === e.id);
				if (!r) return;
				let i = r.isNew ? n.filter((t) => t.id !== e.id) : n.map((t) => t.id === e.id ? {
					...t,
					deleted: !0
				} : t);
				s({
					textBlocksByPage: {
						...t.textBlocksByPage,
						[e.pageNumber]: i
					},
					selection: null
				});
			} else if (e.kind === "image") {
				let n = t.images.find((t) => t.id === e.id);
				if (!n) return;
				let r = n.sourceKind === "added" ? t.images.filter((t) => t.id !== e.id) : t.images.map((t) => t.id === e.id ? {
					...t,
					deleted: !0
				} : t);
				s({
					images: r,
					croppingImageId: t.croppingImageId === e.id ? null : t.croppingImageId,
					selection: null
				});
			} else e.kind === "whiteout" && s({
				whiteouts: t.whiteouts.filter((t) => t.id !== e.id),
				selection: null
			});
		}
	}, w = async (n, r) => {
		let i = H(n.baseRgba, n.baseWidthPx, n.baseHeightPx, n.edits);
		if (r) {
			let t = await B(i.rgba, i.width, i.height, "png"), r = await e.host.copyImageToClipboard(t);
			s({
				statusMessage: r ? `已复制第${n.pageNumber}页图片到剪贴板` : null,
				errorMessage: r ? null : "当前环境不支持写入剪贴板，请使用导出保存"
			});
			return;
		}
		let a = t.exportFormat, o = a === "jpeg" ? "jpg" : a, c = a === "jpeg" && !J(n) && n.rawJpegBytes ? n.rawJpegBytes : await B(i.rgba, i.width, i.height, a), l = await e.host.saveBinaryFile(`page${String(n.pageNumber).padStart(2, "0")}_${i.width}x${i.height}.${o}`, c, [{
			name: "图片文件",
			extensions: [o]
		}]);
		s({ statusMessage: l ? "已导出图片文件" : "已取消导出" });
	}, T = async () => {
		let n = t.images.filter((e) => !e.deleted && !e.isTinyArtifact);
		if (n.length === 0) {
			s({ errorMessage: "当前文档中没有可导出的图片" });
			return;
		}
		let r = t.exportFormat, i = r === "jpeg" ? "jpg" : r, a = [];
		for (let e = 0; e < n.length; e++) {
			let t = n[e], o = H(t.baseRgba, t.baseWidthPx, t.baseHeightPx, t.edits), s = r === "jpeg" && !J(t) && t.rawJpegBytes ? t.rawJpegBytes : await B(o.rgba, o.width, o.height, r);
			a.push({
				name: `page${String(t.pageNumber).padStart(2, "0")}_${e + 1}_${o.width}x${o.height}.${i}`,
				bytes: s
			});
		}
		let o = te(a), c = (e.document.getSnapshot().fileName || "document").replace(/\.pdf$/i, ""), l = await e.host.saveBinaryFile(`${c}-images.zip`, o, [{
			name: "ZIP归档",
			extensions: ["zip"]
		}]);
		s({ statusMessage: l ? `已打包导出${a.length}张图片到ZIP` : "已取消ZIP打包" });
	}, E = () => {
		if (t.undoStack.length === 0) return;
		let e = t.undoStack[t.undoStack.length - 1], n = Q(t);
		s({
			...e,
			undoStack: t.undoStack.slice(0, -1),
			redoStack: [...t.redoStack, n],
			selection: null,
			croppingImageId: null
		});
	}, D = () => {
		if (t.redoStack.length === 0) return;
		let e = t.redoStack[t.redoStack.length - 1], n = Q(t);
		s({
			...e,
			undoStack: [...t.undoStack, n],
			redoStack: t.redoStack.slice(0, -1),
			selection: null,
			croppingImageId: null
		});
	}, O = async (n) => {
		let r = e.document.acquireHandle?.(), i = r ? e.document.getRawBytesFor?.(r) ?? e.document.getRawBytes() : e.document.getRawBytes(), a = e.document.getSnapshot();
		if (!i || !a.isOpen) return;
		let o = [], c = [], u = [];
		for (let e of t.whiteouts) u.push({
			pageNumber: e.pageNumber,
			rect: e.rect,
			fillHex: e.fillHex
		});
		for (let e of t.images) if (e.sourceKind === "embedded") {
			if (e.deleted) o.push({
				type: "delete-embedded",
				pageNumber: e.pageNumber,
				containerPath: e.containerPath,
				xObjectName: e.xObjectName
			});
			else if (J(e)) {
				let t = H(e.baseRgba, e.baseWidthPx, e.baseHeightPx, e.edits), n = await B(t.rgba, t.width, t.height, "png");
				o.push({
					type: "replace-embedded",
					pageNumber: e.pageNumber,
					containerPath: e.containerPath,
					xObjectName: e.xObjectName,
					newImageBytes: n,
					mimeType: "image/png",
					originalRect: e.origRect ?? void 0,
					newRect: e.rect,
					opacity: e.opacity
				});
			}
		} else if (e.sourceKind === "captured-chart") {
			if (e.origRect && (e.deleted || J(e)) && u.push({
				pageNumber: e.pageNumber,
				rect: e.origRect,
				fillHex: e.eraseBgHex || "#FFFFFF"
			}), !e.deleted) {
				let t = H(e.baseRgba, e.baseWidthPx, e.baseHeightPx, e.edits), n = await B(t.rgba, t.width, t.height, "png");
				o.push({
					type: "insert-image",
					pageNumber: e.pageNumber,
					imageBytes: n,
					mimeType: "image/png",
					rect: e.rect,
					opacity: e.opacity
				});
			}
		} else if (e.sourceKind === "added" && !e.deleted) {
			let t = H(e.baseRgba, e.baseWidthPx, e.baseHeightPx, e.edits), n = await B(t.rgba, t.width, t.height, "png");
			o.push({
				type: "insert-image",
				pageNumber: e.pageNumber,
				imageBytes: n,
				mimeType: "image/png",
				rect: e.rect,
				opacity: e.opacity
			});
		}
		for (let e of Object.values(t.textBlocksByPage)) for (let t of e) Y(t) && c.push(t.isNew ? {
			pageNumber: t.pageNumber,
			kind: "add",
			targetRect: t.rect,
			text: t.text,
			fontFamily: t.fontFamily,
			fontSizePt: t.fontSizePt,
			bold: t.bold,
			italic: t.italic,
			underline: t.underline,
			align: t.align,
			colorHex: t.colorHex,
			bgHex: t.bgHex,
			rotationDeg: t.rotationDeg,
			opacity: t.opacity
		} : t.deleted ? {
			pageNumber: t.pageNumber,
			kind: "delete",
			origRect: t.origRect,
			targetRect: t.rect,
			text: "",
			fontFamily: t.fontFamily,
			fontSizePt: t.fontSizePt,
			bold: t.bold,
			italic: t.italic,
			underline: t.underline,
			align: t.align,
			colorHex: t.colorHex,
			eraseOrigBgHex: t.eraseOrigBgHex
		} : {
			pageNumber: t.pageNumber,
			kind: "modify",
			origRect: t.origRect,
			targetRect: t.rect,
			text: t.text,
			fontFamily: t.fontFamily,
			fontSizePt: t.fontSizePt,
			bold: t.bold,
			italic: t.italic,
			underline: t.underline,
			align: t.align,
			colorHex: t.colorHex,
			bgHex: t.bgHex,
			eraseOrigBgHex: t.eraseOrigBgHex,
			rotationDeg: t.rotationDeg,
			opacity: t.opacity
		});
		if (o.length === 0 && c.length === 0 && u.length === 0) s({ statusMessage: "当前没有需要保存的内容改动" });
		else {
			s({
				saving: !0,
				errorMessage: null,
				statusMessage: null
			});
			try {
				let d = await L(e.host, i, {
					imageMutations: o,
					textChanges: c,
					regionRedactions: u
				});
				if (n) {
					let t = (a.fileName || "document").replace(/\.pdf$/i, ""), n = await e.host.savePdfBytes(`${t}-edited.pdf`, d);
					s({
						saving: !1,
						statusMessage: n ? "已将修改后的PDF另存为新文件" : "已取消另存为"
					});
					return;
				}
				e.document.commitToHandle && r ? await e.document.commitToHandle(r, d, void 0, { label: "页面内容编辑" }) : await e.document.replaceDocumentBytes(d), s({
					saving: !1,
					selection: null,
					croppingImageId: null,
					textBlocksByPage: {},
					loadingPages: {},
					images: [],
					whiteouts: [],
					undoStack: [],
					redoStack: [],
					statusMessage: "已成功将文字与图片修改写入当前PDF"
				}), t.editActive && l();
			} catch (e) {
				s({
					saving: !1,
					errorMessage: e instanceof Error ? e.message : "保存PDF修改失败"
				});
			}
		}
	}, k = e.document.subscribe(() => {
		let r = e.document.getSnapshot();
		r.isOpen ? r.fingerprint && r.fingerprint !== n && !r.isLoading && (n = r.fingerprint, d(t.editActive)) : (n = null, (t.editActive || t.images.length > 0 || Object.keys(t.textBlocksByPage).length > 0) && (d(!1), e.slots.refresh()));
	}), A = (n) => {
		if (!t.editActive) return;
		let r = document.activeElement;
		if (r && (r.tagName === "TEXTAREA" || r.tagName === "INPUT")) return;
		let i = n.clipboardData?.items;
		if (i) {
			for (let t of Array.from(i)) if (t.type.startsWith("image/")) {
				let r = t.getAsFile();
				if (!r) continue;
				n.preventDefault();
				let i = e.document.getSnapshot().currentPage || 1;
				r.arrayBuffer().then((e) => {
					g(new Uint8Array(e), r.name || "clipboard-image.png", i);
				});
				break;
			}
		}
	};
	return typeof window < "u" && window.addEventListener("paste", A), {
		getSnapshot: () => t,
		subscribe: (e) => (a.add(e), () => {
			a.delete(e);
		}),
		setState: s,
		pushUndo: c,
		toggleEditMode: f,
		setGranularity: p,
		ensurePageTextBlocks: u,
		updateTextBlock: m,
		addNewTextBlock: h,
		insertImageBytesOnPage: g,
		pickAndInsertImage: _,
		captureVectorFigureOnPage: v,
		applyImageEditTransform: y,
		scaleImageRect: b,
		replaceImageFromDisk: x,
		duplicateSelection: S,
		deleteSelection: C,
		exportSingleImage: w,
		batchExportAllImagesZip: T,
		undo: E,
		redo: D,
		resetAllEdits: d,
		commitEditsToPdf: O,
		dispose: () => {
			r++, k(), typeof window < "u" && window.removeEventListener("paste", A), a.clear();
		}
	};
}
function se({ ctx: e, controller: t }) {
	let n = N((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = N(t.subscribe, t.getSnapshot), i = $(r);
	return /* @__PURE__ */ K("button", {
		type: "button",
		className: `toolbar-btn${r.editActive ? " is-active" : ""}`,
		disabled: !n.isOpen,
		"aria-label": "编辑PDF内容",
		title: "直接编辑PDF页面文字、图表与图片",
		onClick: () => t.toggleEditMode(),
		children: [
			/* @__PURE__ */ G(u, { size: 14 }),
			/* @__PURE__ */ G("span", { children: "编辑PDF" }),
			r.editActive && i > 0 ? /* @__PURE__ */ G("span", {
				className: "toolbar-count tabular-nums",
				children: i
			}) : null
		]
	});
}
function ce({ ctx: e, controller: t }) {
	let n = N((t) => e.document.subscribe(t), () => e.document.getSnapshot()), r = N(t.subscribe, t.getSnapshot), i = $(r), a = r.images.filter((e) => !e.deleted && !e.isTinyArtifact);
	return /* @__PURE__ */ K("div", {
		className: "pdf-editor-ribbon",
		role: "toolbar",
		"aria-label": "PDF直接编辑工具栏",
		children: [/* @__PURE__ */ K("div", {
			className: "pdf-editor-ribbon-group",
			children: [
				[
					{
						id: "all",
						label: "全部元素",
						icon: /* @__PURE__ */ G(h, { size: 13 })
					},
					{
						id: "text",
						label: "改文字",
						icon: /* @__PURE__ */ G(S, { size: 13 })
					},
					{
						id: "image",
						label: "改图表",
						icon: /* @__PURE__ */ G(f, { size: 13 })
					},
					{
						id: "add-text",
						label: "加文字",
						icon: /* @__PURE__ */ G(S, { size: 13 })
					},
					{
						id: "capture-figure",
						label: "框选图表",
						icon: /* @__PURE__ */ G(b, { size: 13 })
					},
					{
						id: "whiteout",
						label: "遮盖擦除",
						icon: /* @__PURE__ */ G(l, { size: 13 })
					}
				].map((e) => /* @__PURE__ */ K("button", {
					type: "button",
					className: `ribbon-btn${r.toolMode === e.id ? " is-active" : ""}`,
					onClick: () => t.setState({ toolMode: e.id }),
					children: [e.icon, /* @__PURE__ */ G("span", { children: e.label })]
				}, e.id)),
				/* @__PURE__ */ K("button", {
					type: "button",
					className: "ribbon-btn",
					onClick: () => void t.pickAndInsertImage(n.currentPage || 1),
					children: [/* @__PURE__ */ G(f, { size: 13 }), /* @__PURE__ */ G("span", { children: "添加图片" })]
				}),
				/* @__PURE__ */ G("div", { className: "toolbar-divider" }),
				/* @__PURE__ */ K("button", {
					type: "button",
					className: "ribbon-btn",
					title: "切换按行或按段编辑文字",
					onClick: () => t.setGranularity(r.granularity === "line" ? "paragraph" : "line"),
					children: [/* @__PURE__ */ G(m, { size: 13 }), /* @__PURE__ */ G("span", { children: r.granularity === "line" ? "按行编辑" : "按段合并" })]
				}),
				/* @__PURE__ */ K("div", {
					className: "pdf-editor-popover-anchor",
					children: [/* @__PURE__ */ K("button", {
						type: "button",
						className: `ribbon-btn${r.imageListOpen ? " is-active" : ""}`,
						onClick: () => t.setState({ imageListOpen: !r.imageListOpen }),
						children: [/* @__PURE__ */ G(c, { size: 13 }), /* @__PURE__ */ K("span", {
							className: "tabular-nums",
							children: [
								"图片导出 (",
								a.length,
								")"
							]
						})]
					}), r.imageListOpen ? /* @__PURE__ */ K("div", {
						className: "pdf-editor-img-popover",
						children: [/* @__PURE__ */ K("div", {
							className: "pdf-editor-popover-head",
							children: [/* @__PURE__ */ K("span", {
								className: "pdf-editor-popover-title tabular-nums",
								children: [
									"文档图片与图表 共",
									a.length,
									"项"
								]
							}), /* @__PURE__ */ K("div", {
								className: "pdf-editor-popover-head-actions",
								children: [/* @__PURE__ */ K("select", {
									className: "toolbar-select",
									"aria-label": "图片导出格式",
									value: r.exportFormat,
									onChange: (e) => t.setState({ exportFormat: e.target.value }),
									children: [
										/* @__PURE__ */ G("option", {
											value: "png",
											children: "PNG"
										}),
										/* @__PURE__ */ G("option", {
											value: "jpeg",
											children: "JPG"
										}),
										/* @__PURE__ */ G("option", {
											value: "webp",
											children: "WebP"
										})
									]
								}), /* @__PURE__ */ K("button", {
									type: "button",
									className: "btn-primary-sm",
									disabled: a.length === 0,
									onClick: () => void t.batchExportAllImagesZip(),
									children: [/* @__PURE__ */ G(c, { size: 12 }), /* @__PURE__ */ G("span", { children: "全部打包ZIP" })]
								})]
							})]
						}), a.length === 0 ? /* @__PURE__ */ G("div", {
							className: "pdf-editor-popover-empty",
							children: "当前页未检测到内嵌位图，可使用上方框选图表将任意矢量图表转为可缩放图片或导出。"
						}) : /* @__PURE__ */ G("div", {
							className: "pdf-editor-popover-list",
							children: a.map((n) => /* @__PURE__ */ K("div", {
								className: "pdf-editor-popover-row",
								children: [
									/* @__PURE__ */ G("img", {
										src: n.previewDataUrl,
										alt: n.label,
										className: "pdf-editor-mini-thumb"
									}),
									/* @__PURE__ */ K("div", {
										className: "pdf-editor-popover-meta",
										children: [/* @__PURE__ */ G("div", {
											className: "pdf-editor-popover-name",
											children: n.label
										}), /* @__PURE__ */ K("div", {
											className: "pdf-editor-popover-dim tabular-nums",
											children: [
												n.processedWidthPx,
												"×",
												n.processedHeightPx,
												"像素"
											]
										})]
									}),
									/* @__PURE__ */ G("button", {
										type: "button",
										className: "btn-ghost-sm",
										onClick: () => {
											e.document.goToPage(n.pageNumber), t.setState({
												toolMode: "all",
												imageListOpen: !1,
												selection: {
													kind: "image",
													id: n.id,
													pageNumber: n.pageNumber
												}
											});
										},
										children: "定位"
									}),
									/* @__PURE__ */ G("button", {
										type: "button",
										className: "btn-ghost-sm",
										title: "复制图片到剪贴板",
										onClick: () => void t.exportSingleImage(n, !0),
										children: /* @__PURE__ */ G(o, { size: 12 })
									}),
									/* @__PURE__ */ G("button", {
										type: "button",
										className: "btn-ghost-sm",
										title: "导出单张图片",
										onClick: () => void t.exportSingleImage(n, !1),
										children: /* @__PURE__ */ G(c, { size: 12 })
									})
								]
							}, n.id))
						})]
					}) : null]
				})
			]
		}), /* @__PURE__ */ K("div", {
			className: "pdf-editor-ribbon-group",
			children: [
				r.statusMessage ? /* @__PURE__ */ G("span", {
					className: "pdf-editor-status-text",
					children: r.statusMessage
				}) : r.errorMessage ? /* @__PURE__ */ G("span", {
					className: "pdf-editor-error-text",
					children: r.errorMessage
				}) : null,
				/* @__PURE__ */ G("button", {
					type: "button",
					className: "ribbon-btn",
					disabled: r.undoStack.length === 0,
					title: "撤销上一步",
					onClick: () => t.undo(),
					children: /* @__PURE__ */ G(w, { size: 13 })
				}),
				/* @__PURE__ */ G("button", {
					type: "button",
					className: "ribbon-btn",
					disabled: r.redoStack.length === 0,
					title: "重做",
					onClick: () => t.redo(),
					children: /* @__PURE__ */ G(g, { size: 13 })
				}),
				/* @__PURE__ */ G("button", {
					type: "button",
					className: "ribbon-btn",
					disabled: i === 0 || r.saving,
					onClick: () => void t.commitEditsToPdf(!0),
					children: /* @__PURE__ */ G("span", { children: "另存新PDF" })
				}),
				/* @__PURE__ */ K("button", {
					type: "button",
					className: "btn-primary-sm",
					disabled: i === 0 || r.saving,
					onClick: () => void t.commitEditsToPdf(!1),
					children: [/* @__PURE__ */ G(y, { size: 13 }), /* @__PURE__ */ G("span", {
						className: "tabular-nums",
						children: r.saving ? "正在写入…" : i > 0 ? `保存写入PDF (${i})` : "保存写入PDF"
					})]
				}),
				/* @__PURE__ */ K("button", {
					type: "button",
					className: "ribbon-btn",
					onClick: () => t.toggleEditMode(!1),
					children: [/* @__PURE__ */ G(E, { size: 13 }), /* @__PURE__ */ G("span", { children: "退出编辑" })]
				})
			]
		})]
	});
}
function le({ controller: e, info: l }) {
	let u = N(e.subscribe, e.getSnapshot), [f, m] = M(null), [h, g] = M({
		x: .08,
		y: .08,
		width: .84,
		height: .84
	}), y = ee(null);
	A(() => {
		u.editActive && e.ensurePageTextBlocks(l.pageNumber);
	}, [
		e,
		u.editActive,
		u.granularity,
		l.pageNumber
	]);
	let b = u.selection?.pageNumber === l.pageNumber ? u.selection.id : null, S = u.selection?.pageNumber === l.pageNumber ? u.selection.kind : null;
	A(() => {
		S === "text" && b && y.current && y.current.focus();
	}, [S, b]);
	let w = j(() => (u.textBlocksByPage[l.pageNumber] ?? []).filter((e) => !e.deleted || !e.isNew), [u.textBlocksByPage, l.pageNumber]), E = j(() => u.images.filter((e) => e.pageNumber === l.pageNumber && !e.isTinyArtifact), [u.images, l.pageNumber]), k = j(() => u.whiteouts.filter((e) => e.pageNumber === l.pageNumber), [u.whiteouts, l.pageNumber]);
	if (!u.editActive) return null;
	let P = u.toolMode === "all" || u.toolMode === "text", F = u.toolMode === "all" || u.toolMode === "image", L = (t) => {
		if (t.button !== 0 || t.target !== t.currentTarget) return;
		let n = t.currentTarget.getBoundingClientRect();
		if (n.width <= 0 || n.height <= 0) return;
		let r = Math.max(0, Math.min(1, (t.clientX - n.left) / n.width)), i = Math.max(0, Math.min(1, (t.clientY - n.top) / n.height));
		if (u.toolMode === "add-text") e.addNewTextBlock(l.pageNumber, r, i);
		else if (u.toolMode === "capture-figure" || u.toolMode === "whiteout") {
			let t = u.toolMode;
			m({
				x: r,
				y: i,
				width: .01,
				height: .01
			});
			let a = (e) => {
				let t = Math.max(0, Math.min(1, (e.clientX - n.left) / n.width)), a = Math.max(0, Math.min(1, (e.clientY - n.top) / n.height));
				m({
					x: Math.min(r, t),
					y: Math.min(i, a),
					width: Math.max(.01, Math.abs(t - r)),
					height: Math.max(.01, Math.abs(a - i))
				});
			}, o = (s) => {
				window.removeEventListener("pointermove", a), window.removeEventListener("pointerup", o);
				let c = Math.max(0, Math.min(1, (s.clientX - n.left) / n.width)), u = Math.max(0, Math.min(1, (s.clientY - n.top) / n.height)), d = {
					x: Math.min(r, c),
					y: Math.min(i, u),
					width: Math.abs(c - r),
					height: Math.abs(u - i)
				};
				if (m(null), !(d.width < .02 || d.height < .015)) {
					if (t === "capture-figure") e.captureVectorFigureOnPage(l.pageNumber, d);
					else {
						let { paperHex: t } = I(l.pageNumber, d);
						e.pushUndo();
						let n = `wo_${l.pageNumber}_${Date.now()}`;
						e.setState({
							whiteouts: [...e.getSnapshot().whiteouts, {
								id: n,
								pageNumber: l.pageNumber,
								rect: d,
								fillHex: t || "#FFFFFF"
							}],
							selection: {
								kind: "whiteout",
								id: n,
								pageNumber: l.pageNumber
							},
							toolMode: "all"
						});
					}
				}
			};
			window.addEventListener("pointermove", a), window.addEventListener("pointerup", o);
		} else e.setState({
			selection: null,
			croppingImageId: null,
			imageListOpen: !1
		});
	}, R = (t, n, r) => {
		t.stopPropagation();
		let i = t.currentTarget.closest(".pdf-editor-overlay");
		if (!i) return;
		let a = i.getBoundingClientRect(), o = t.clientX, s = t.clientY, c = { ...n.rect }, l = c.height / Math.max(.01, c.width), u = !1, d = (t) => {
			let i = (t.clientX - o) / Math.max(1, a.width), d = (t.clientY - s) / Math.max(1, a.height);
			!u && (Math.abs(i) > .002 || Math.abs(d) > .002) && (e.pushUndo(), u = !0);
			let f = c.x, p = c.y, m = c.width, h = c.height;
			if (r === "move") f = Math.max(0, Math.min(1 - m, c.x + i)), p = Math.max(0, Math.min(1 - h, c.y + d));
			else if (r === "se" || r === "ne" || r === "sw" || r === "nw") {
				if (r.includes("e")) m = Math.max(.04, Math.min(1 - c.x, c.width + i));
				else {
					let e = Math.max(0, Math.min(c.x + c.width - .04, c.x + i));
					m = c.x + c.width - e, f = e;
				}
				let e = Math.max(.03, Math.min(.96, m * l));
				if (r.includes("n")) {
					let t = Math.max(0, c.y + c.height - e);
					h = c.y + c.height - t, p = t;
				} else h = Math.min(1 - p, e);
			} else {
				if (r === "e" && (m = Math.max(.03, Math.min(1 - c.x, c.width + i))), r === "w") {
					let e = Math.max(0, Math.min(c.x + c.width - .03, c.x + i));
					m = c.x + c.width - e, f = e;
				}
				if (r === "s" && (h = Math.max(.025, Math.min(1 - c.y, c.height + d))), r === "n") {
					let e = Math.max(0, Math.min(c.y + c.height - .025, c.y + d));
					h = c.y + c.height - e, p = e;
				}
			}
			let g = e.getSnapshot();
			e.setState({ images: g.images.map((e) => e.id === n.id ? {
				...e,
				rect: {
					x: f,
					y: p,
					width: m,
					height: h
				}
			} : e) });
		}, f = () => {
			window.removeEventListener("pointermove", d), window.removeEventListener("pointerup", f);
		};
		window.addEventListener("pointermove", d), window.addEventListener("pointerup", f);
	}, z = (t, n, r) => {
		t.stopPropagation();
		let i = t.currentTarget.closest(".pdf-editor-overlay");
		if (!i) return;
		let a = i.getBoundingClientRect(), o = t.clientX, s = t.clientY, c = { ...n.rect }, u = !1, d = (t) => {
			let i = (t.clientX - o) / Math.max(1, a.width), d = (t.clientY - s) / Math.max(1, a.height);
			!u && (Math.abs(i) > .002 || Math.abs(d) > .002) && (e.pushUndo(), u = !0), r === "move" ? e.updateTextBlock(l.pageNumber, n.id, { rect: {
				...c,
				x: Math.max(0, Math.min(1 - c.width, c.x + i)),
				y: Math.max(0, Math.min(1 - c.height, c.y + d))
			} }) : e.updateTextBlock(l.pageNumber, n.id, { rect: {
				...c,
				width: Math.max(.05, Math.min(1 - c.x, c.width + i))
			} });
		}, f = () => {
			window.removeEventListener("pointermove", d), window.removeEventListener("pointerup", f);
		};
		window.addEventListener("pointermove", d), window.addEventListener("pointerup", f);
	};
	return /* @__PURE__ */ K("div", {
		className: `pdf-editor-overlay ${u.toolMode === "add-text" ? "is-cursor-text" : u.toolMode === "capture-figure" || u.toolMode === "whiteout" ? "is-cursor-crosshair" : ""}`,
		onPointerDown: L,
		onDragOver: (e) => {
			e.dataTransfer?.types.includes("Files") && (e.preventDefault(), e.stopPropagation());
		},
		onDrop: (t) => {
			let n = Array.from(t.dataTransfer?.files ?? []).filter((e) => /\.(png|jpe?g|webp)$/i.test(e.name) || e.type.startsWith("image/"));
			if (n.length === 0) return;
			t.preventDefault(), t.stopPropagation();
			let r = t.currentTarget.getBoundingClientRect(), i = {
				x: (t.clientX - r.left) / Math.max(1, r.width),
				y: (t.clientY - r.top) / Math.max(1, r.height)
			};
			n[0].arrayBuffer().then((t) => {
				e.insertImageBytesOnPage(new Uint8Array(t), n[0].name, l.pageNumber, i);
			});
		},
		children: [
			k.map((t) => {
				let n = S === "whiteout" && b === t.id;
				return /* @__PURE__ */ G("div", {
					className: `pdf-edit-whiteout${n ? " is-selected" : ""}`,
					style: {
						left: `${t.rect.x * 100}%`,
						top: `${t.rect.y * 100}%`,
						width: `${t.rect.width * 100}%`,
						height: `${t.rect.height * 100}%`,
						backgroundColor: t.fillHex
					},
					onClick: (n) => {
						n.stopPropagation(), e.setState({ selection: {
							kind: "whiteout",
							id: t.id,
							pageNumber: l.pageNumber
						} });
					},
					children: n ? /* @__PURE__ */ G("div", {
						className: "pdf-edit-floating-bar is-below",
						onClick: (e) => e.stopPropagation(),
						children: /* @__PURE__ */ K("button", {
							type: "button",
							className: "btn-ghost-sm",
							onClick: () => e.deleteSelection(),
							children: [/* @__PURE__ */ G(x, { size: 12 }), /* @__PURE__ */ G("span", { children: "移除擦除块" })]
						})
					}) : null
				}, t.id);
			}),
			w.map((e) => e.isNew || !Y(e) ? null : /* @__PURE__ */ G("div", {
				className: "pdf-edit-orig-mask",
				style: {
					left: `${Math.max(0, e.origRect.x - .002) * 100}%`,
					top: `${Math.max(0, e.origRect.y - .001) * 100}%`,
					width: `${Math.min(1, e.origRect.width + .005) * 100}%`,
					height: `${Math.min(1, e.origRect.height + .003) * 100}%`,
					backgroundColor: e.eraseOrigBgHex
				}
			}, `mask_${e.id}`)),
			E.map((e) => !e.origRect || !J(e) ? null : /* @__PURE__ */ G("div", {
				className: "pdf-edit-orig-mask",
				style: {
					left: `${Math.max(0, e.origRect.x - .002) * 100}%`,
					top: `${Math.max(0, e.origRect.y - .002) * 100}%`,
					width: `${Math.min(1, e.origRect.width + .004) * 100}%`,
					height: `${Math.min(1, e.origRect.height + .004) * 100}%`,
					backgroundColor: e.eraseBgHex || "#FFFFFF"
				}
			}, `imgmask_${e.id}`)),
			w.map((a) => {
				if (a.deleted) return null;
				let s = Y(a), c = S === "text" && b === a.id, u = Math.max(8, a.fontSizePt * l.scale), d = a.fontFamily === "serif" ? "Georgia, \"Times New Roman\", \"Songti SC\", serif" : a.fontFamily === "mono" ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "-apple-system, BlinkMacSystemFont, \"PingFang SC\", sans-serif", f = a.rect.y < .14;
				return /* @__PURE__ */ G("div", {
					className: `pdf-edit-text-hit${c ? " is-selected" : ""}${s ? " is-dirty" : ""}${P ? "" : " is-passthrough"}`,
					style: {
						left: `${a.rect.x * 100}%`,
						top: `${a.rect.y * 100}%`,
						width: `${a.rect.width * 100}%`,
						minHeight: `${a.rect.height * 100}%`
					},
					onClick: (t) => {
						if (P && (t.stopPropagation(), !c)) {
							let { paperHex: t, inkHex: n } = I(l.pageNumber, a.origRect);
							e.updateTextBlock(l.pageNumber, a.id, {
								eraseOrigBgHex: a.isNew ? a.eraseOrigBgHex : t,
								colorHex: a.isNew || s ? a.colorHex : n
							}), e.setState({
								croppingImageId: null,
								selection: {
									kind: "text",
									id: a.id,
									pageNumber: l.pageNumber
								}
							});
						}
					},
					children: c ? /* @__PURE__ */ K(W, { children: [
						/* @__PURE__ */ G("div", {
							className: "pdf-edit-drag-strip",
							title: "拖动移动文字位置",
							onPointerDown: (e) => z(e, a, "move")
						}),
						/* @__PURE__ */ G("textarea", {
							ref: y,
							className: "pdf-edit-inline-textarea",
							value: a.text,
							rows: Math.max(1, a.text.split("\n").length),
							style: {
								fontFamily: d,
								fontSize: `${u}px`,
								lineHeight: 1.24,
								fontWeight: a.bold ? 700 : 400,
								fontStyle: a.italic ? "italic" : "normal",
								textDecoration: a.underline ? "underline" : "none",
								textAlign: a.align,
								color: a.colorHex,
								backgroundColor: a.bgHex ?? a.eraseOrigBgHex
							},
							onFocus: () => e.pushUndo(),
							onChange: (t) => {
								e.updateTextBlock(l.pageNumber, a.id, { text: t.target.value });
							}
						}),
						/* @__PURE__ */ G("div", {
							className: "pdf-edit-width-handle",
							title: "拖拽调整文本框宽度",
							onPointerDown: (e) => z(e, a, "resize-e")
						}),
						/* @__PURE__ */ K("div", {
							className: `pdf-edit-floating-bar${f ? " is-below" : " is-above"}`,
							onClick: (e) => e.stopPropagation(),
							onPointerDown: (e) => e.stopPropagation(),
							children: [
								/* @__PURE__ */ K("select", {
									className: "toolbar-select",
									"aria-label": "字体样式",
									value: a.fontFamily,
									onChange: (t) => e.updateTextBlock(l.pageNumber, a.id, { fontFamily: t.target.value }, !0),
									children: [
										/* @__PURE__ */ G("option", {
											value: "sans",
											children: "黑体无衬线"
										}),
										/* @__PURE__ */ G("option", {
											value: "serif",
											children: "宋体衬线"
										}),
										/* @__PURE__ */ G("option", {
											value: "mono",
											children: "等宽字体"
										})
									]
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "减小字号",
									onClick: () => e.updateTextBlock(l.pageNumber, a.id, { fontSizePt: Math.max(6, Number((a.fontSizePt - 1).toFixed(1))) }, !0),
									children: "A-"
								}),
								/* @__PURE__ */ K("span", {
									className: "pdf-edit-pt-readout tabular-nums",
									children: [a.fontSizePt, "磅"]
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "增大字号",
									onClick: () => e.updateTextBlock(l.pageNumber, a.id, { fontSizePt: Math.min(72, Number((a.fontSizePt + 1).toFixed(1))) }, !0),
									children: "A+"
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: a.bold ? "btn-primary-sm" : "btn-ghost-sm",
									"aria-label": "加粗",
									onClick: () => e.updateTextBlock(l.pageNumber, a.id, { bold: !a.bold }, !0),
									children: /* @__PURE__ */ G(i, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: a.italic ? "btn-primary-sm" : "btn-ghost-sm",
									"aria-label": "斜体",
									onClick: () => e.updateTextBlock(l.pageNumber, a.id, { italic: !a.italic }, !0),
									children: /* @__PURE__ */ G(p, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: a.underline ? "btn-primary-sm" : "btn-ghost-sm",
									"aria-label": "下划线",
									onClick: () => e.updateTextBlock(l.pageNumber, a.id, { underline: !a.underline }, !0),
									children: /* @__PURE__ */ G(C, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "切换对齐",
									onClick: () => {
										e.updateTextBlock(l.pageNumber, a.id, { align: a.align === "left" ? "center" : a.align === "center" ? "right" : "left" }, !0);
									},
									children: G(a.align === "center" ? t : a.align === "right" ? r : n, { size: 12 })
								}),
								/* @__PURE__ */ K("div", {
									className: "pdf-edit-swatch-row",
									children: [ae.map((t) => /* @__PURE__ */ G("button", {
										type: "button",
										className: `pdf-edit-swatch${a.colorHex === t ? " is-active" : ""}`,
										style: { backgroundColor: t },
										"aria-label": `文字颜色 ${t}`,
										onClick: () => e.updateTextBlock(l.pageNumber, a.id, { colorHex: t }, !0)
									}, t)), /* @__PURE__ */ K("label", {
										className: "bat-color-wheel-btn",
										style: {
											width: 20,
											height: 20
										},
										title: "打开调色盘自定义文字颜色",
										"aria-label": "自定义文字颜色",
										onMouseDown: (e) => e.stopPropagation(),
										children: [/* @__PURE__ */ G("input", {
											type: "color",
											className: "bat-color-wheel-input",
											value: a.colorHex,
											onChange: (t) => e.updateTextBlock(l.pageNumber, a.id, { colorHex: t.target.value.toUpperCase() }, !0)
										}), /* @__PURE__ */ G("span", { className: "bat-color-wheel-disc" })]
									})]
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "复制文字块",
									onClick: () => void e.duplicateSelection(),
									children: /* @__PURE__ */ G(o, { size: 12 })
								}),
								a.isNew ? null : /* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "恢复原文",
									onClick: () => e.updateTextBlock(l.pageNumber, a.id, {
										text: a.origText,
										rect: { ...a.origRect }
									}, !0),
									children: /* @__PURE__ */ G(_, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "删除文字",
									onClick: () => e.deleteSelection(),
									children: /* @__PURE__ */ G(x, { size: 12 })
								})
							]
						})
					] }) : s ? /* @__PURE__ */ G("div", {
						className: "pdf-edit-text-preview",
						style: {
							fontFamily: d,
							fontSize: `${u}px`,
							lineHeight: 1.24,
							fontWeight: a.bold ? 700 : 400,
							fontStyle: a.italic ? "italic" : "normal",
							textDecoration: a.underline ? "underline" : "none",
							textAlign: a.align,
							color: a.colorHex,
							backgroundColor: a.bgHex ?? "transparent"
						},
						children: a.text
					}) : null
				}, a.id);
			}),
			E.map((t) => {
				if (t.deleted) return null;
				let n = J(t), r = S === "image" && b === t.id, i = u.croppingImageId === t.id, f = t.rect.y < .14;
				return /* @__PURE__ */ K("div", {
					className: `pdf-edit-img-hit${r ? " is-selected" : ""}${n ? " is-dirty" : ""}${F ? "" : " is-passthrough"}`,
					style: {
						left: `${t.rect.x * 100}%`,
						top: `${t.rect.y * 100}%`,
						width: `${t.rect.width * 100}%`,
						height: `${t.rect.height * 100}%`
					},
					onPointerDown: (n) => {
						F && (i || (e.setState({ selection: {
							kind: "image",
							id: t.id,
							pageNumber: l.pageNumber
						} }), R(n, t, "move")));
					},
					onClick: (n) => {
						F && (n.stopPropagation(), e.setState({ selection: {
							kind: "image",
							id: t.id,
							pageNumber: l.pageNumber
						} }));
					},
					children: [n || t.sourceKind !== "embedded" ? /* @__PURE__ */ G("img", {
						src: t.previewDataUrl,
						alt: t.label,
						draggable: !1,
						className: "pdf-edit-img-rendered",
						style: { opacity: t.opacity }
					}) : null, i ? /* @__PURE__ */ K("div", {
						className: "pdf-edit-crop-backdrop",
						onPointerDown: (e) => {
							e.stopPropagation();
							let t = e.currentTarget.getBoundingClientRect(), n = Math.max(0, Math.min(1, (e.clientX - t.left) / t.width)), r = Math.max(0, Math.min(1, (e.clientY - t.top) / t.height));
							g({
								x: n,
								y: r,
								width: .02,
								height: .02
							});
							let i = (e) => {
								let i = Math.max(0, Math.min(1, (e.clientX - t.left) / t.width)), a = Math.max(0, Math.min(1, (e.clientY - t.top) / t.height));
								g({
									x: Math.min(n, i),
									y: Math.min(r, a),
									width: Math.max(.05, Math.abs(i - n)),
									height: Math.max(.05, Math.abs(a - r))
								});
							}, a = () => {
								window.removeEventListener("pointermove", i), window.removeEventListener("pointerup", a);
							};
							window.addEventListener("pointermove", i), window.addEventListener("pointerup", a);
						},
						children: [/* @__PURE__ */ G("div", {
							className: "pdf-edit-crop-window",
							style: {
								left: `${h.x * 100}%`,
								top: `${h.y * 100}%`,
								width: `${h.width * 100}%`,
								height: `${h.height * 100}%`
							}
						}), /* @__PURE__ */ K("div", {
							className: "pdf-edit-floating-bar is-below",
							onPointerDown: (e) => e.stopPropagation(),
							children: [/* @__PURE__ */ K("button", {
								type: "button",
								className: "btn-primary-sm",
								onClick: () => {
									let n = t.edits.crop, r = {
										x: n.x + h.x * n.width,
										y: n.y + h.y * n.height,
										width: n.width * h.width,
										height: n.height * h.height
									}, i = {
										x: t.rect.x + h.x * t.rect.width,
										y: t.rect.y + h.y * t.rect.height,
										width: t.rect.width * h.width,
										height: t.rect.height * h.height
									};
									e.setState({ croppingImageId: null }), e.applyImageEditTransform(t.id, (e) => ({
										rect: i,
										nextEdits: {
											...e.edits,
											crop: r
										}
									}));
								},
								children: [/* @__PURE__ */ G(a, { size: 12 }), /* @__PURE__ */ G("span", { children: "确认裁剪" })]
							}), /* @__PURE__ */ G("button", {
								type: "button",
								className: "btn-ghost-sm",
								onClick: () => e.setState({ croppingImageId: null }),
								children: "取消"
							})]
						})]
					}) : r ? /* @__PURE__ */ K(W, { children: [
						/* @__PURE__ */ K("span", {
							className: "pdf-edit-img-badge tabular-nums",
							children: [
								t.processedWidthPx,
								"×",
								t.processedHeightPx
							]
						}),
						[
							"nw",
							"n",
							"ne",
							"e",
							"se",
							"s",
							"sw",
							"w"
						].map((e) => /* @__PURE__ */ G("div", {
							className: `pdf-edit-handle is-${e}`,
							onPointerDown: (n) => R(n, t, e)
						}, e)),
						/* @__PURE__ */ K("div", {
							className: `pdf-edit-floating-bar${f ? " is-below" : " is-above"}`,
							onPointerDown: (e) => e.stopPropagation(),
							onClick: (e) => e.stopPropagation(),
							children: [
								/* @__PURE__ */ K("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "放大图片",
									title: "放大12%",
									onClick: () => e.scaleImageRect(t.id, 1.12),
									children: [/* @__PURE__ */ G(D, { size: 12 }), /* @__PURE__ */ G("span", { children: "放大" })]
								}),
								/* @__PURE__ */ K("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "缩小图片",
									title: "缩小12%",
									onClick: () => e.scaleImageRect(t.id, .88),
									children: [/* @__PURE__ */ G(O, { size: 12 }), /* @__PURE__ */ G("span", { children: "缩小" })]
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "左旋90度",
									title: "左旋90度",
									onClick: () => void e.applyImageEditTransform(t.id, (e) => ({ nextEdits: {
										...e.edits,
										rotation: (e.edits.rotation + 270) % 360
									} })),
									children: /* @__PURE__ */ G(_, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "右旋90度",
									title: "右旋90度",
									onClick: () => void e.applyImageEditTransform(t.id, (e) => ({ nextEdits: {
										...e.edits,
										rotation: (e.edits.rotation + 90) % 360
									} })),
									children: /* @__PURE__ */ G(v, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: t.edits.flipX ? "btn-primary-sm" : "btn-ghost-sm",
									"aria-label": "水平翻转",
									title: "水平翻转",
									onClick: () => void e.applyImageEditTransform(t.id, (e) => ({ nextEdits: {
										...e.edits,
										flipX: !e.edits.flipX
									} })),
									children: /* @__PURE__ */ G(d, { size: 12 })
								}),
								/* @__PURE__ */ K("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => {
										g({
											x: .08,
											y: .08,
											width: .84,
											height: .84
										}), e.setState({ croppingImageId: t.id });
									},
									children: [/* @__PURE__ */ G(s, { size: 12 }), /* @__PURE__ */ G("span", { children: "裁剪" })]
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: t.edits.removeWhiteBg ? "btn-primary-sm" : "btn-ghost-sm",
									onClick: () => void e.applyImageEditTransform(t.id, (e) => ({ nextEdits: {
										...e.edits,
										removeWhiteBg: !e.edits.removeWhiteBg
									} })),
									children: "去白底"
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: t.edits.grayscale ? "btn-primary-sm" : "btn-ghost-sm",
									onClick: () => void e.applyImageEditTransform(t.id, (e) => ({ nextEdits: {
										...e.edits,
										grayscale: !e.edits.grayscale
									} })),
									children: "黑白"
								}),
								/* @__PURE__ */ K("button", {
									type: "button",
									className: "btn-ghost-sm",
									onClick: () => void e.replaceImageFromDisk(t.id),
									children: [/* @__PURE__ */ G(T, { size: 12 }), /* @__PURE__ */ G("span", { children: "替换" })]
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "复制图片",
									title: "复制到剪贴板",
									onClick: () => void e.exportSingleImage(t, !0),
									children: /* @__PURE__ */ G(o, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "导出图片",
									title: "导出此图",
									onClick: () => void e.exportSingleImage(t, !1),
									children: /* @__PURE__ */ G(c, { size: 12 })
								}),
								/* @__PURE__ */ G("button", {
									type: "button",
									className: "btn-ghost-sm",
									"aria-label": "删除图片",
									title: "删除此图",
									onClick: () => e.deleteSelection(),
									children: /* @__PURE__ */ G(x, { size: 12 })
								})
							]
						})
					] }) : null]
				}, t.id);
			}),
			f ? /* @__PURE__ */ G("div", {
				className: "pdf-edit-draw-marquee",
				style: {
					left: `${f.x * 100}%`,
					top: `${f.y * 100}%`,
					width: `${f.width * 100}%`,
					height: `${f.height * 100}%`
				}
			}) : null
		]
	});
}
var ue = {
	name: "ext.pdf-editor",
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	apply(e) {
		let t = oe(e);
		e.commands.registerUndoHandler(e, {
			id: "ext.pdf-editor.undo-handler",
			priority: 60,
			canUndo: () => t.getSnapshot().editActive && t.getSnapshot().undoStack.length > 0,
			canRedo: () => t.getSnapshot().editActive && t.getSnapshot().redoStack.length > 0,
			undo: () => (t.undo(), !0),
			redo: () => (t.redo(), !0)
		}), e.effect(() => () => {
			t.dispose();
		}), e.slots.registerToolbarItem(e, {
			id: "ext.pdf-editor.primary",
			pluginId: "ext.pdf-editor",
			order: 24,
			placement: "primary",
			label: "编辑PDF",
			render: () => /* @__PURE__ */ G(se, {
				ctx: e,
				controller: t
			})
		}), e.slots.registerToolbarItem(e, {
			id: "ext.pdf-editor.ribbon",
			pluginId: "ext.pdf-editor",
			order: 25,
			placement: "ribbon",
			label: "PDF编辑栏",
			visible: () => t.getSnapshot().editActive,
			render: () => /* @__PURE__ */ G(ce, {
				ctx: e,
				controller: t
			})
		}), e.slots.registerPageOverlay(e, {
			id: "ext.pdf-editor.overlay",
			pluginId: "ext.pdf-editor",
			order: 48,
			render: (e) => /* @__PURE__ */ G(le, {
				controller: t,
				info: e
			})
		}), e.commands.register(e, {
			id: "ext.pdf-editor.toggle",
			pluginId: "ext.pdf-editor",
			key: "e",
			metaOrCtrl: !0,
			description: "开启或退出PDF内容直接编辑模式",
			handler: () => t.toggleEditMode()
		}), e.slots.registerContextMenuItem?.(e, {
			id: "ext.pdf-editor.menu.edit-page",
			pluginId: "ext.pdf-editor",
			group: "edit",
			order: 30,
			scopes: ["page"],
			label: "编辑本页文字与插图",
			onSelect: (n) => {
				e.document.goToPage(n.pageNumber), t.toggleEditMode(!0);
			}
		}), e.commands.register(e, {
			id: "ext.pdf-editor.save",
			pluginId: "ext.pdf-editor",
			key: "s",
			metaOrCtrl: !0,
			description: "保存当前PDF内容编辑修改",
			handler: () => {
				t.getSnapshot().editActive && t.commitEditsToPdf(!1);
			}
		}), e.commands.register(e, {
			id: "ext.pdf-editor.undo",
			pluginId: "ext.pdf-editor",
			key: "z",
			metaOrCtrl: !0,
			description: "撤销PDF内容编辑操作",
			handler: () => {
				t.getSnapshot().editActive && t.undo();
			}
		}), e.commands.register(e, {
			id: "ext.pdf-editor.redo",
			pluginId: "ext.pdf-editor",
			key: "z",
			metaOrCtrl: !0,
			shift: !0,
			description: "重做PDF内容编辑操作",
			handler: () => {
				t.getSnapshot().editActive && t.redo();
			}
		}), e.commands.register(e, {
			id: "ext.pdf-editor.duplicate",
			pluginId: "ext.pdf-editor",
			key: "d",
			metaOrCtrl: !0,
			description: "复制当前选中的PDF文字或图片",
			handler: () => {
				t.getSnapshot().editActive && t.duplicateSelection();
			}
		});
	}
}, de = ue, fe = {
	id: "ext.pdf-editor",
	name: "PDF内容直接编辑",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "直接在PDF页面上点击修改、新增、移动和删除文字，同时支持图片与矢量图表的拖拽定位、缩放、裁剪与批量导出。",
	capabilities: [
		"页面文字直接改写排版与删除",
		"图片图表拖拽缩放裁剪替换与插入",
		"框选矢量图表与全书图片批量导出"
	],
	inject: [
		"document",
		"slots",
		"host",
		"commands"
	],
	requirements: ["需要本机 Python 3.10+"],
	requiredDeps: ["python-pdf"],
	source: "marketplace",
	plugin: ue
};
export { fe as default, fe as manifest, de as plugin };
