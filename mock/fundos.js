(function() {
	// src/arte/pixel.js
	const R = {
		stone: "0a1218 12212a 1d343c 335054 60756a a39a78",
		cobble: "090f15 0f1b23 182a31 2a4044 4f5f56 8a8062",
		mud: "0b0f12 151a1b 232826 3a3a30 5c533d 8d7850",
		wood: "0c0d11 1a1719 2c2423 473529 6e4d31 a3753f",
		bone: "161d22 2c3a3d 526060 8a8f80 c4bd9c efe4bf",
		oil: "1a1410 36270f 5f4213 94681a cc9726 f2c94c",
		flesh: "10191d 1d2f32 33504e 567468 8b9c80 c5c59a",
		rust: "140d10 2b1515 4c2019 7c321d b34f26 e0803a",
		bronze: "0c1716 16302c 26504a 4a7462 8d8f52 dcb95a",
		cloth: "0a0e16 101a26 1b2b3b 2d4352 50666a 8a9384",
		water: "0a1a22 0f2a33 184450 2b6a70 68a08c e0c070",
		sal: "1a2330 39475a 6f7f8c a9b2b0 dcd9c8 fff8e6",
		aurora: "1c1f33 3a3350 6e4a5e a86a62 dd9a70 f7d49a",
		mar: "0a1826 102c42 1b4d66 3a8794 86c9c0 e6fae6",
		contra: "0b0a1c 1b1738 2b2456 3f3478 544894 6a60ac",
		kraken: "07110f 10241f 1e4236 35644b 5f8f60 a9c07a",
		nacar: "14121f 2c2942 514f70 85869c bdbfc0 f5ecd6",
		abismo: "0b0a1c 17132f 2a214c 46366c 765688 c295a6",
		afogado: "0d141c 1c2b38 34505a 5a7f80 93b0a0 d3dcc0",
		sky: "0c1d27 12303a 1d4850 37666a 6d8e80 b9b48c"
	};
	for (const [k, c] of Object.entries({
		ink: "060a0f",
		hot: "fff3c0",
		fire: "ffc64a",
		ember: "f0802a",
		win: "d98a32",
		eye: "a8f0d8"
	})) R[k] = Array(6).fill(c).join(" ");
	const names = Object.keys(R);
	const M = {};
	const RGB = [null];
	names.forEach((n, i) => {
		M[n] = i + 1;
		RGB.push(R[n].split(" ").map((h) => [
			0,
			2,
			4
		].map((j) => parseInt(h.substr(j, 2), 16))));
	});
	const BAY = [
		0,
		8,
		2,
		10,
		12,
		4,
		14,
		6,
		3,
		11,
		1,
		9,
		15,
		7,
		13,
		5
	].map((v) => (v + .5) / 16 - .5);
	const H = (x, y = 0, s = 0) => {
		let n = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s, 982451653);
		n = Math.imul(n ^ n >>> 13, 0x4bf19f61);
		return ((n ^ n >>> 16) >>> 0) / 4294967296;
	};
	var Buf = class {
		constructor(w, h) {
			this.w = w;
			this.h = h;
			this.m = new Uint8Array(w * h);
			this.b = new Float32Array(w * h);
			this.ox = 0;
			this.oy = 0;
		}
		p(x, y, m, b = 0) {
			x = Math.round(x + this.ox);
			y = Math.round(y + this.oy);
			if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
			const i = y * this.w + x;
			this.m[i] = M[m];
			this.b[i] = b;
		}
		tint(x, y, d) {
			x = Math.round(x + this.ox);
			y = Math.round(y + this.oy);
			if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.b[y * this.w + x] += d;
		}
		rect(x, y, w, h, m, b = 0) {
			for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.p(x + i, y + j, m, b);
		}
		ell(cx, cy, rx, ry, m, b = 0, v = 1.1) {
			for (let y = -Math.ceil(ry); y <= ry; y++) for (let x = -Math.ceil(rx); x <= rx; x++) {
				const n = x / rx, k = y / ry;
				if (n * n + k * k <= 1.02) this.p(cx + x, cy + y, m, b - (n * .45 + k * .8) * v);
			}
		}
		shade(cx, cy, rx, ry, d = -1.3) {
			for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) if ((x / rx) ** 2 + (y / ry) ** 2 <= 1) this.tint(cx + x, cy + y, d);
		}
		poly(a, m, b = 0) {
			const f = typeof b == "function" ? b : () => b, ys = a.map((p) => p[1]);
			for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
				const xs = [];
				a.forEach((p, i) => {
					const q = a[(i + 1) % a.length], Y = y + .01;
					if (p[1] <= Y != q[1] <= Y) xs.push(p[0] + (Y - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
				});
				xs.sort((p, q) => p - q);
				for (let i = 0; i + 1 < xs.length; i += 2) for (let x = Math.round(xs[i]); x <= Math.round(xs[i + 1]); x++) this.p(x, y, m, f(x, y));
			}
		}
		line(x0, y0, x1, y1, t, m, b = 0) {
			const n = Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1)), o = (t - 1) / 2;
			for (let i = 0; i <= n; i++) {
				const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n;
				for (let j = 0; j < t; j++) for (let k = 0; k < t; k++) this.p(x + k - o, y + j - o, m, b + (t > 1 ? j == 0 ? .5 : j == t - 1 ? -.6 : 0 : 0));
			}
		}
		chain(pts, m = "stone") {
			for (let i = 0; i + 1 < pts.length; i++) {
				const [a, b] = pts[i], [c, d] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(c - a, d - b)));
				for (let k = 0; k < n; k++) {
					const x = a + (c - a) * k / n, y = b + (d - b) * k / n;
					if (k % 3 < 2) this.p(x, y, m, 1.4);
					if (k % 3 == 0) this.p(x, y + 1, m, .3);
				}
			}
		}
		copy(o) {
			this.m.set(o.m);
			this.b.set(o.b);
		}
		spr(x, y, f, o = {}) {
			const t = o.grande ? TMG : TMP, P = o.grande ? 126 : 90;
			t.m.fill(0);
			t.b.fill(0);
			t.ox = 90;
			t.oy = P;
			f(t);
			const X = Math.round(x + this.ox), Y = Math.round(y + this.oy), sy = o.sy ?? 1, W = t.w, c = o.claro || 0;
			const at = (i, j) => i < 0 || j < 0 || i >= W || j >= t.h ? 0 : t.m[j * W + i];
			for (let dj = -P; dj < 20; dj++) {
				const j = P + Math.round(dj / sy), y2 = Y + dj;
				if (j < 0 || j >= t.h || y2 < 0 || y2 >= this.h) continue;
				for (let i = 0; i < W; i++) {
					const x2 = X + (o.flip ? 90 - i : i - 90);
					if (x2 < 0 || x2 >= this.w) continue;
					if (o.falha && BAY[(y2 & 3) * 4 + (x2 & 3)] + .5 < o.falha) continue;
					const k = j * W + i, m = t.m[k], z = y2 * this.w + x2;
					if (m) {
						this.m[z] = m;
						this.b[z] = t.b[k] + c + (at(i, j - 1) ? at(i, j + 1) ? 0 : -.45 : .45);
					} else if (at(i + 1, j) || at(i - 1, j) || at(i, j + 1) || at(i, j - 1)) this.m[z] = M.ink;
				}
			}
		}
	};
	const TMP = new Buf(180, 110);
	const TMG = new Buf(180, 146);
	// src/arte/cenario.js
	function cobbles(b, y0, y1) {
		for (let y = y0; y < y1; y++) for (let x = 0; x < b.w; x++) {
			const r = Math.floor((y - y0) / 6), q = x + r % 2 * 5 + Math.floor(H(r, 1) * 3), c = Math.floor(q / 10), e = (y - y0) % 6 == 5 || q % 10 == 9;
			b.p(x, y, "cobble", e ? -1.3 : (H(c, r, 2) - .5) * 1.1 + ((y - y0) % 6 == 0 ? .4 : 0));
		}
	}
	function puddle(b, x, y, rx, ry) {
		for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
			const e = (i / rx) ** 2 + (j / ry) ** 2 + (H(i >> 2, j, 4) - .5) * .25;
			if (e < 1) b.p(x + i, y + j, "water", e > .82 ? -.8 : j % 3 == 0 && H(i >> 3, j) > .45 ? .9 : -.1);
		}
	}
	function house(b, x, w, top, s) {
		const g = 72;
		b.poly([
			[x - 4, top + 20],
			[x + w / 2, top],
			[x + w + 3, top + 20]
		], "cloth", (X, Y) => (Y % 4 == 0 ? -.8 : .1) + (X < x + w / 2 ? .5 : -.5));
		b.rect(x, top + 20, w, g - top - 20, s % 2 ? "stone" : "wood", -.2);
		for (let y = top + 20; y < g; y++) for (let i = 0; i < w; i++) {
			if (s % 2 ? y % 6 == 0 || (i + Math.floor(y / 6) % 2 * 5) % 10 == 0 : i % 5 == 0) b.tint(x + i, y, -.8);
			if (y > 50 && H(i + x, y, 6) > .9) b.p(x + i, y, "bone", -.6);
			if (y == 50) b.p(x + i, y, "water", .2);
		}
		for (const bx of [x, x + w - 3]) b.rect(bx, top + 20, 3, g - top - 20, "wood", .3);
		b.rect(x, g, w, 14, "ink");
		for (let i = 2; i < w; i += 11) {
			b.rect(x + i, g, 3, 16, "wood", -.1);
			b.line(x + i, 84, x + i + 8, g, 1, "wood", -.5);
		}
		b.rect(x - 2, 71, w + 4, 3, "wood", .7);
		const lit = s % 3 == 1;
		for (let i = 0; i < Math.floor(w / 19); i++) {
			const wx = x + 8 + i * 18;
			b.rect(wx - 1, top + 25, 9, 13, "wood", .5);
			b.rect(wx, top + 26, 7, 11, lit && i == 0 ? "win" : "ink");
			b.rect(wx + 3, top + 26, 1, 11, "wood", 0);
			b.rect(wx, top + 31, 7, 1, "wood", 0);
		}
		const dx = x + w - 17;
		b.rect(dx - 1, 53, 11, 18, "wood", .8);
		b.rect(dx, 54, 9, 17, "wood", -1);
		b.p(dx + 7, 63, "bronze", 2);
		for (let i = 0; i < 5; i++) b.rect(dx - 1, 73 + i * 3, 11, 2, "wood", 1 - i * .1);
	}
	const ceu = (b, x0, x1, y1, lx, ly, m = "sky") => {
		for (let y = 0; y < y1; y++) for (let x = x0; x < x1; x++) {
			const r = Math.hypot(x - lx, (y - ly) * 1.2), n = Math.sin(x * .045 + Math.sin(y * .16) * 2) * Math.sin(y * .24 + x * .013) + Math.sin(x * .11 - y * .2) * .3;
			b.p(x, y, m, .5 + y / y1 * .9 - r / 150 + (n > .5 ? -1.1 : n > .35 ? .8 : 0));
		}
		for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) if (x * x + y * y < 96) {
			const n = Math.sin((lx + x) * .045 + Math.sin((ly + y) * .16) * 2) * Math.sin((ly + y) * .24 + (lx + x) * .013);
			b.p(lx + x, ly + y, n > .5 ? m : "bone", n > .5 ? 1.6 : 2.6 - (H(x >> 2, y >> 2, 3) > .7 ? 1.2 : 0));
		}
	};
	const barril = (q) => {
		q.poly([
			[-6, 0],
			[-8, -8],
			[-6, -16],
			[6, -16],
			[8, -8],
			[6, 0]
		], "wood", (x) => .7 - x * .12 + (Math.round(x + 40) % 4 == 0 ? -.8 : 0));
		for (const y of [-13, -4]) q.line(-7, y, 7, y, 1, "rust", .8);
		q.ell(0, -16, 6, 2, "wood", -.6);
	};
	const caixa = (q) => {
		q.rect(-9, -14, 18, 14, "wood", .2);
		for (let y = -14; y < 0; y += 4) q.rect(-9, y, 18, 1, "wood", -1.1);
		q.line(-8, -1, 8, -13, 2, "wood", .9);
		q.rect(-9, -14, 2, 14, "wood", .9);
		q.rect(7, -14, 2, 14, "wood", .3);
	};
	const corda = (q) => {
		for (const [r, y] of [
			[8, 0],
			[7, -2],
			[6, -4]
		]) for (let a = 0; a < 6.28; a += .08) q.p(Math.cos(a) * r, y + Math.sin(a) * r * .4, "oil", a % .4 < .2 ? .2 : -1);
	};
	const ancora = (q) => {
		q.line(0, -4, 5, -30, 3, "rust", .3);
		q.line(-3, -25, 12, -22, 2, "rust", .6);
		q.line(0, -4, -12, -11, 3, "rust", .2);
		q.line(0, -4, 13, -5, 3, "rust", 0);
		q.ell(6, -32, 3, 3, "rust", .8);
		q.ell(6, -32, 1, 1, "ink");
	};
	const trapo = (b, x0, y0, x1, y1, m) => {
		for (let i = 0; i <= 1; i += 1 / Math.abs(x1 - x0)) b.p(x0 + (x1 - x0) * i, y0 + (y1 - y0) * i + Math.sin(i * 3.14) * 7, "wood", 1);
		for (let i = .12; i < .9; i += .2) {
			const x = x0 + (x1 - x0) * i, y = y0 + (y1 - y0) * i + Math.sin(i * 3.14) * 7;
			for (let q = 0; q < 8; q++) for (let k = 0; k < 6 - (q > 5 && q % 2 ? 2 : 0); k++) b.p(x + k, y + q, m, .5 - (k % 3 == 0 ? .8 : 0) - q * .06);
		}
	};
	const aro = (b, x, y, t) => {
		b.line(x, y, x, y + 3, 1, "bronze", 1);
		b.rect(x - 2, y + 3, 5, 7, "bronze", .4);
		b.rect(x - 1, y + 4, 3, 5, "fire");
		b.p(x, y + 6, "hot");
	};
	const LUZES = {
		rua: [
			[
				65,
				46,
				40,
				.55
			],
			[
				241,
				38,
				38,
				.45
			],
			[
				140,
				20,
				60,
				.4
			],
			[
				111,
				53,
				40,
				.5
			],
			[
				218,
				53,
				40,
				.45
			]
		],
		nave: [
			[
				18,
				66,
				30,
				.5
			],
			[
				142,
				60,
				30,
				.45
			],
			[
				178,
				60,
				30,
				.45
			],
			[
				304,
				66,
				30,
				.5
			],
			[
				34,
				84,
				40,
				.22
			],
			[
				106,
				84,
				40,
				.22
			],
			[
				214,
				84,
				40,
				.22
			],
			[
				286,
				84,
				40,
				.22
			]
		],
		lama: [
			[
				232,
				18,
				74,
				.5
			],
			[
				246,
				62,
				26,
				.4
			],
			[
				258,
				60,
				22,
				.35
			]
		],
		cisterna: [[
			80,
			56,
			60,
			.16
		], [
			240,
			56,
			60,
			.16
		]]
	};
	function rua() {
		const b = new Buf(320, 180);
		ceu(b, 0, 320, 90, 140, 20);
		for (let y = 58; y < 86; y++) for (let x = 100; x < 182; x++) b.p(x, y, "mud", .5 + (Math.sin(x * .1 + y * .8) > .85 ? .8 : 0) + (y - 58) * .01);
		b.poly([
			[160, 60],
			[162, 34],
			[167, 34],
			[169, 60]
		], "stone", (x) => .9 - (x - 160) * .15);
		b.rect(161, 30, 7, 4, "ink");
		b.poly([
			[160, 30],
			[169, 30],
			[164, 25]
		], "rust", .4);
		b.rect(161, 44, 7, 4, "rust", .4);
		for (const [x, s, q] of [[
			118,
			9,
			3
		], [
			144,
			7,
			-2
		]]) {
			b.poly([
				[x - s * 1.3, 63],
				[x + s * 1.4, 62],
				[x + s, 69],
				[x - s, 69]
			], "wood", (X, Y) => Y % 3 == 0 ? -.9 : .1);
			b.line(x, 63, x + q, 63 - s * 2.6, 1, "wood", .3);
			b.line(x - s * .7, 63 - s * 1.5, x + s, 63 - s * 1.8, 1, "wood", 0);
			b.line(x + q, 63 - s * 2.6, x + s * 1.4, 62, 1, "cloth", .3);
		}
		cobbles(b, 84, 180);
		b.rect(100, 76, 82, 10, "stone", .5);
		for (let x = 100; x < 182; x += 9) b.rect(x, 77, 1, 9, "stone", -1);
		b.rect(99, 74, 84, 3, "stone", 1.2);
		for (let x = 100; x < 182; x++) if (H(x, 3) > .5) b.rect(x, 77, 1, H(x, 4) * 6, "water", .1);
		[
			[
				-8,
				58,
				0,
				0
			],
			[
				54,
				50,
				12,
				1
			],
			[
				180,
				42,
				8,
				3
			],
			[
				226,
				56,
				3,
				4
			],
			[
				286,
				50,
				12,
				5
			]
		].forEach((a) => house(b, ...a));
		for (const [x, y] of [
			[10, 8],
			[94, 24],
			[200, 16],
			[268, 12]
		]) {
			b.rect(x, y, 6, 13, "stone", .2);
			b.rect(x - 1, y, 8, 2, "stone", .9);
			for (let i = 0; i < 16; i++) b.p(x + 3 + Math.sin(i * .5) * i * .25 + i * .3, y - 2 - i, "cloth", .6 - i * .05);
		}
		trapo(b, 102, 40, 181, 36, "bone");
		for (const x of [111, 218]) {
			b.rect(x - 7, 50, 8, 1, "wood", 1);
			aro(b, x, 50);
		}
		b.poly([
			[58, 71],
			[82, 69],
			[82, 71],
			[58, 73]
		], "rust", .6);
		b.rect(184, 56, 14, 8, "wood", .9);
		b.rect(186, 58, 10, 1, "bone", .2);
		b.rect(186, 61, 7, 1, "bone", .2);
		b.shade(160, 88, 170, 6, -.9);
		puddle(b, 92, 150, 26, 5);
		puddle(b, 226, 160, 20, 4);
		puddle(b, 40, 110, 15, 3);
		puddle(b, 158, 116, 18, 3);
		for (const [x, y, f] of [
			[
				112,
				92,
				caixa
			],
			[
				126,
				93,
				barril
			],
			[
				170,
				92,
				ancora
			],
			[
				150,
				91,
				corda
			],
			[
				12,
				94,
				barril
			],
			[
				300,
				96,
				caixa
			]
		]) {
			b.shade(x + 2, y, 12, 3);
			b.spr(x, y, f);
		}
		for (let i = 0; i < 46; i++) {
			const x = H(i, 11) * 320, y = 96 + H(i, 12) * 82;
			H(i, 13) > .5 ? b.line(x, y, x + 3 + H(i) * 3, y + (H(i, 2) - .5) * 2, 1, "bone", -.7) : (b.p(x, y, "water", 1), b.p(x + 1, y, "water", .4));
		}
		return b;
	}
	function nave() {
		const b = new Buf(320, 180), V = [
			"aurora",
			"mar",
			"rust",
			"nacar",
			"water"
		];
		for (let y = 0; y < 72; y++) for (let x = 0; x < 320; x++) b.p(x, y, "stone", (y % 8 == 0 || (x + Math.floor(y / 8) % 2 * 9) % 18 == 0 ? -1 : 0) - .5 + (H(x / 18 | 0, y >> 3) - .5) * .6 + (H(x >> 2, y >> 3, 8) > .95 ? -.8 : 0));
		[
			34,
			106,
			214,
			286
		].forEach((x, k) => {
			b.poly([
				[x - 17, 72],
				[x - 17, 28],
				[x - 10, 12],
				[x, 4],
				[x + 10, 12],
				[x + 17, 28],
				[x + 17, 72]
			], "stone", .9);
			b.poly([
				[x - 13, 72],
				[x - 13, 30],
				[x - 8, 17],
				[x, 9],
				[x + 8, 17],
				[x + 13, 30],
				[x + 13, 72]
			], "sky", (X, Y) => -.9 + Y * .02);
			for (let y = 9; y < 72; y++) for (let i = -13; i < 14; i++) {
				if (b.m[y * 320 + x + i] !== b.m[21120 + x - 12]) continue;
				const o = (i >> 1) + (y >> 2) * 3, q = H(i + Math.round(Math.sin(y * .5) * 1.5) + 20 >> 2, y >> 2, k);
				if (!(Math.hypot(i - (k % 2 ? 5 : -4), y - (30 + k * 9)) < 9 + H(i >> 1, y >> 1, k) * 4)) b.p(x + i, y, V[Math.floor(q * 5)], .5 + (H(o, y >> 2) - .5) * 1.2);
			}
			for (let a = 0; a < 6.28; a += .1) b.p(x + Math.cos(a) * 5, 35 + Math.sin(a) * 5, "oil", 1.3);
			b.ell(x, 35, 2.5, 3, "nacar", 1);
			b.poly([
				[x - 3, 38],
				[x + 3, 38],
				[x + 6, 66],
				[x - 6, 66]
			], k % 2 ? "aurora" : "cloth", .7);
			b.rect(x, 9, 1, 63, "ink");
			for (const y of [
				28,
				44,
				60
			]) b.rect(x - 13, y, 27, 1, "ink");
			for (let y = 78; y < 112; y++) for (let i = -12; i < 13; i++) if ((i + 12) % 13 && y % 9) b.tint(x + i * (1 + (y - 78) * .012) + (y - 78) * (x < 160 ? .5 : -.5), y, .55 - (y - 78) * .013);
		});
		for (const x of [
			70,
			160,
			250
		]) {
			b.rect(x - 6, 0, 12, 74, "stone", .5);
			b.rect(x - 6, 0, 3, 74, "stone", 1.1);
			b.rect(x + 3, 0, 3, 74, "stone", -.6);
			b.rect(x - 9, 68, 18, 8, "stone", .9);
			b.rect(x - 8, 10, 16, 4, "stone", 1.1);
			b.rect(x - 8, 14, 16, 1, "ink");
			for (let i = 0; i < 5; i++) b.line(x - 5 + i * 2.4, 68, x - 6 + i * 2.6 + Math.sin(i * 4) * 3, 56 - H(i, x) * 18, 1, "water", .1);
		}
		for (const x of [70, 250]) b.poly([
			[x - 5, 18],
			[x + 5, 18],
			[x + 5, 52],
			[x + 2, 47],
			[x - 1, 55],
			[x - 5, 48]
		], "rust", (X, Y) => .3 + (Y < 21 ? .8 : 0) - (X - x) * .08);
		for (const [x, l] of [
			[52, 30],
			[88, 44],
			[134, 26],
			[188, 38],
			[232, 28],
			[268, 46]
		]) {
			b.line(x, 0, x, l, 1, "oil", -.4);
			b.ell(x, l + 2, 1.5, 2.5, "oil", .2);
		}
		cobbles(b, 74, 180);
		for (let y = 74; y < 180; y++) for (let x = 0; x < 320; x++) {
			const r = Math.hypot(x - 160, (y - 130) * 2), a = Math.atan2((y - 130) * 2, x - 160);
			if (Math.abs(r - 116) < 2 || Math.abs(r - 106) < 1) b.p(x, y, "bronze", .1);
			else if (r > 108 && r < 114 && Math.abs(a * 12 / 3.1416 % 1) < .12) b.p(x, y, "bronze", .5);
			else if (r < 104 && r > 24 && Math.abs(Math.sin(a * 4)) < .9 / r * 1.6) b.p(x, y, "bronze", -.3);
		}
		puddle(b, 64, 156, 24, 4);
		puddle(b, 262, 120, 22, 4);
		for (const [x, y] of [
			[18, 80],
			[142, 78],
			[178, 78],
			[304, 80]
		]) b.spr(x, y, (q) => {
			q.rect(-1, -9, 2, 9, "bronze", .5);
			q.rect(-6, -10, 13, 2, "bronze", .9);
			for (const [i, h] of [
				[-5, 5],
				[-1, 8],
				[3, 4]
			]) {
				q.rect(i, -10 - h, 2, h, "bone", .6);
				q.p(i, -11 - h, "fire");
				q.p(i, -12 - h, "hot");
			}
		});
		for (const [x, y, f] of [[
			106,
			83,
			0
		], [
			214,
			83,
			1
		]]) b.spr(x, y, (q) => {
			q.rect(-17, -5, 34, 4, "wood", .5);
			q.poly([
				[-17, -5],
				[14, -6],
				[12, -15],
				[-15, -13]
			], "wood", (X, Y) => .2 + (Math.round(Y) % 4 == 0 ? -1 : 0));
			q.rect(-15, -1, 3, 3, "wood", -.2);
			q.line(11, -2, 17, 3, 3, "wood", 0);
		}, { flip: !!f });
		for (let i = 0; i < 30; i++) {
			const x = H(i, 21) < .5 ? H(i, 22) * 54 : 266 + H(i, 22) * 54, y = 84 + H(i, 23) * 14;
			b.ell(x, y, 1 + H(i) * 2, 1 + H(i, 2), "stone", .5);
		}
		return b;
	}
	function boat(q) {
		q.poly([
			[-46, -12],
			[-34, -30],
			[30, -36],
			[50, -26],
			[38, -4],
			[-28, 0]
		], "wood", (x, y) => (Math.round(y + x * .1 + 90) % 6 == 0 ? -1.3 : 0) - (y + 18) * .03);
		q.poly([
			[-34, -30],
			[30, -36],
			[50, -26],
			[-22, -19]
		], "ink");
		for (let i = -18; i < 40; i += 11) q.line(i - 6, -30 - i * .1, i + 4, -22 - i * .09, 2, "wood", -.2);
		q.line(-46, -12, -22, -19, 2, "wood", 1);
		q.line(-22, -19, 50, -26, 2, "wood", 1.1);
		q.ell(14, -11, 7, 6, "ink");
		for (const x of [
			9,
			14,
			19
		]) q.line(x, -17, x - 1, -6, 1, "wood", .4);
		q.line(2, -26, -12, -62, 3, "wood", .3);
		q.line(-22, -50, 6, -57, 2, "wood", 0);
		q.line(-12, -62, 44, -28, 1, "oil", -.6);
		q.poly([
			[-20, -49],
			[4, -55],
			[6, -40],
			[0, -44],
			[-4, -34],
			[-10, -42],
			[-16, -34]
		], "bone", (x, y) => -1 + (x % 5 == 0 ? -.7 : 0));
		for (let i = 0; i < 16; i++) q.ell(-25 + H(i) * 58, -6 - H(i, 2) * 8, 1.5, 1.5, "bone", 0);
		for (let i = 0; i < 14; i++) q.line(-24 + i * 5, -18 - i * .6, -24 + i * 5, -14 - i * .6 + H(i, 9) * 7, 1, "water", .2);
	}
	function popa(q) {
		q.poly([
			[-40, 0],
			[-34, -40],
			[-22, -50],
			[34, -44],
			[44, -22],
			[40, 0]
		], "wood", (x, y) => .2 + (Math.round(y - x * .1 + 90) % 6 == 0 ? -1.2 : 0) - x * .012);
		q.line(-34, -40, 38, -35, 3, "bronze", .1);
		q.line(-38, -18, 43, -15, 2, "bronze", -.2);
		for (let i = 0; i < 5; i++) {
			const x = -25 + i * 13, y = -32 + i * .4;
			q.rect(x - 1, y - 1, 9, 12, "wood", 1);
			q.rect(x, y, 7, 10, i == 2 || i == 3 ? "win" : "ink");
			q.rect(x + 3, y, 1, 10, "wood", 0);
			q.rect(x, y + 5, 7, 1, "wood", 0);
		}
		q.line(-22, -50, 34, -44, 3, "wood", 1.1);
		q.line(-8, -48, -2, -84, 3, "wood", .3);
		q.line(-20, -72, 14, -68, 2, "wood", .2);
		q.poly([
			[-18, -71],
			[12, -67],
			[8, -50],
			[2, -58],
			[-4, -49],
			[-10, -60],
			[-16, -54]
		], "cloth", (x, y) => .5 + (Math.round(x) % 5 == 0 ? -.8 : 0));
		q.line(-2, -84, 36, -45, 1, "oil", -.6);
		for (let i = 0; i < 20; i++) q.ell(-34 + H(i, 3) * 72, -3 - H(i, 4) * 10, 1.5, 1.5, "bone", 0);
	}
	function cemiterio() {
		const b = new Buf(320, 180);
		ceu(b, 0, 320, 92, 232, 18);
		for (const [x, h] of [
			[18, 30],
			[40, 44],
			[128, 34],
			[150, 52],
			[176, 38],
			[300, 40]
		]) {
			b.line(x, 88, x + (H(x) - .5) * 14, 88 - h, 2, "cloth", .3);
			b.line(x - 7, 88 - h * .7, x + 9, 88 - h * .62, 1, "cloth", .2);
			b.line(x + (H(x) - .5) * 14, 88 - h, x + 15, 86, 1, "cloth", -.2);
		}
		for (let x = 0; x < 320; x++) {
			const h = 3 + Math.sin(x * .03) * 3 + Math.sin(x * .011 + 2) * 4;
			b.rect(x, 84 - h, 1, h + 1, "mud", -.3);
		}
		for (let y = 84; y < 180; y++) for (let x = 0; x < 320; x++) {
			const p = (y - 84) / 96, n = Math.sin(x * .031 + y * .07 + Math.sin(y * .11) * 2) + Math.sin(x * .053 - y * .13 + 1) * .7, o = Math.sin(y * (.95 - p * .45) + Math.sin(x * .04 + y * .02) * 2.6 + x * .03), poca = n > 1.12;
			b.p(x, y, poca ? "water" : "mud", poca ? n < 1.2 ? -.7 : .35 + (o > .6 ? .6 : 0) : .35 + (o > .75 ? .75 : o < -.7 ? -.55 : 0) + (H(x >> 1, y, 2) - .5) * .5 + (n > 1 ? -.5 : 0));
		}
		b.shade(70, 92, 50, 6, -1);
		b.spr(66, 96, boat);
		b.shade(262, 92, 50, 6, -1);
		b.spr(262, 95, popa, { grande: true });
		b.spr(160, 92, (q) => {
			for (let i = -4; i < 5; i++) {
				const h = 34 - Math.abs(i) * 3;
				q.line(i * 7, 0, i * 8, -h * .6, 3, "wood", .4);
				q.line(i * 8, -h * .6, i * 5.5, -h, 2, "wood", .5);
			}
			q.line(-32, 0, 32, 0, 4, "wood", .6);
		});
		for (const [x, y] of [
			[12, 168],
			[308, 166],
			[214, 172]
		]) b.spr(x, y, (q) => {
			q.line(0, 0, 3, -13, 3, "wood", .2);
			q.line(3, -13, 5, -17, 1, "wood", .5);
		});
		b.shade(120, 102, 12, 3);
		b.spr(120, 102, ancora);
		for (let i = 0; i < 34; i++) {
			const x = H(i, 31) * 320, y = 98 + H(i, 32) * 80, k = H(i, 33);
			if (k < .4) b.ell(x, y, 1.5, 1, "bone", .3);
			else if (k < .6) {
				b.line(x - 4, y, x + 4, y - 1, 1, "bone", .2);
				for (let j = -3; j < 4; j += 2) b.line(x + j, y - 2, x + j, y + 1, 1, "bone", -.1);
			} else b.line(x, y, x + 3 + k * 6, y + (k - .8) * 6, 1, "wood", -.3);
		}
		return b;
	}
	// mock/fundos.ts
	const nomes = [];
	for (const [n, i] of Object.entries(M)) nomes[i] = n;
	Object.assign(window, { mare: {
		R,
		nomes,
		LUZES,
		fundos: {
			rua: rua(),
			nave: nave(),
			cemiterio: cemiterio()
		}
	} });
})();
