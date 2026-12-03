// @batpdf-manifest {"id":"ext.focus-pomodoro","name":"专注阅读计时器","version":"1.0.0","author":"官方扩展","category":"pdfexpert","summary":"在扩展工具栏提供15分钟、25分钟与45分钟三档专注倒计时，并自动记录当前文档本次会话已读页数。","capabilities":["三档专注倒计时开关","暂停重置控制","本次会话已读页数实时累计"],"inject":["document","slots"]}
// \0batpdf-sdk:lucide-react
var e = globalThis.__BATPDF_SDK__.lucideReact, t = e.Clock, n = e.Pause, r = e.Play, i = e.RotateCcw, a = globalThis.__BATPDF_SDK__.React, o = a.useEffect, s = a.useRef, c = a.useState, l = a.useSyncExternalStore, u = globalThis.__BATPDF_SDK__.jsxRuntime, d = u.jsx, f = u.jsxs, p = "ext.focus-pomodoro", m = [
	15,
	25,
	45
];
function h(e) {
	let t = Math.floor(e / 60), n = e % 60;
	return `${String(t).padStart(2, "0")}:${String(n).padStart(2, "0")}`;
}
function g({ ctx: e }) {
	let a = l((t) => e.document.subscribe(t), () => e.document.getSnapshot()), [u, p] = c(1), g = m[u] * 60, [_, v] = c(g), [y, b] = c(!1), [x, S] = c([]), C = s("");
	return o(() => {
		a.isOpen && (C.current === a.fingerprint ? S((e) => e.includes(a.currentPage) ? e : [...e, a.currentPage]) : (C.current = a.fingerprint, S([a.currentPage])));
	}, [
		a.isOpen,
		a.fingerprint,
		a.currentPage
	]), o(() => {
		if (!y) return;
		let e = window.setInterval(() => {
			v((e) => e <= 1 ? (b(!1), 0) : e - 1);
		}, 1e3);
		return () => window.clearInterval(e);
	}, [y]), /* @__PURE__ */ f("div", {
		className: "focus-timer-pill",
		role: "group",
		"aria-label": "专注阅读计时器",
		style: {
			display: "inline-flex",
			alignItems: "center",
			gap: 4,
			height: 28,
			padding: "0 6px",
			borderRadius: 6,
			border: "1px solid var(--border-subtle)",
			backgroundColor: y ? "var(--accent-tint)" : "var(--bg-chrome)",
			color: "var(--text-primary)",
			fontSize: 12
		},
		children: [
			/* @__PURE__ */ f("button", {
				type: "button",
				className: "icon-btn-sm",
				title: "切换专注时长预设（15分钟、25分钟、45分钟）",
				"aria-label": "切换专注时长",
				onClick: () => {
					let e = (u + 1) % m.length;
					p(e), b(!1), v(m[e] * 60);
				},
				style: {
					display: "inline-flex",
					alignItems: "center",
					gap: 4,
					width: "auto",
					padding: "0 4px"
				},
				children: [/* @__PURE__ */ d(t, { size: 13 }), /* @__PURE__ */ d("span", {
					className: "tabular-nums",
					style: { fontWeight: 600 },
					children: h(_)
				})]
			}),
			/* @__PURE__ */ d("button", {
				type: "button",
				className: "icon-btn-sm",
				title: y ? "暂停专注计时" : "开始专注计时",
				"aria-label": y ? "暂停专注计时" : "开始专注计时",
				onClick: () => b((e) => !e),
				children: d(y ? n : r, { size: 12 })
			}),
			/* @__PURE__ */ d("button", {
				type: "button",
				className: "icon-btn-sm",
				title: "重置计时器",
				"aria-label": "重置专注计时",
				onClick: () => {
					b(!1), v(g);
				},
				children: /* @__PURE__ */ d(i, { size: 12 })
			}),
			a.isOpen && x.length > 0 ? /* @__PURE__ */ f("span", {
				className: "tabular-nums",
				title: "本次阅读已浏览页数",
				style: {
					paddingLeft: 4,
					borderLeft: "1px solid var(--border-subtle)",
					color: "var(--text-secondary)"
				},
				children: [
					"已读",
					x.length,
					"页"
				]
			}) : null
		]
	});
}
var _ = {
	name: p,
	inject: ["document", "slots"],
	apply(e) {
		e.slots.registerToolbarItem(e, {
			id: "ext.focus-pomodoro.btn",
			pluginId: p,
			order: 95,
			placement: "ribbon",
			label: "专注计时",
			render: () => /* @__PURE__ */ d(g, { ctx: e })
		});
	}
}, v = _, y = {
	id: "ext.focus-pomodoro",
	name: "专注阅读计时器",
	version: "1.0.0",
	author: "官方扩展",
	category: "pdfexpert",
	defaultEnabled: !1,
	canDisable: !0,
	summary: "在扩展工具栏提供15分钟、25分钟与45分钟三档专注倒计时，并自动记录当前文档本次会话已读页数。",
	capabilities: [
		"三档专注倒计时开关",
		"暂停重置控制",
		"本次会话已读页数实时累计"
	],
	inject: ["document", "slots"],
	source: "marketplace",
	plugin: _
};
export { y as default, y as manifest, v as plugin };
