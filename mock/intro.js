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
		sangue: "0b0306 24050a 450a12 6e0e18 a3141f d8302c",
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
	let IM = null;
	const LZ = /* @__PURE__ */ new Float32Array(14400);
	function paint(g, b, amb, ls, feixe) {
		IM ??= g.createImageData(b.w, b.h);
		const d = IM.data;
		LZ.fill(amb);
		for (const [a, c, r, p] of ls) for (let y = 0; y < 90; y++) {
			const dy = (y * 2 - c) * 1.25;
			if (Math.abs(dy) < r) for (let x = 0; x < 160; x++) {
				const dx = x * 2 - a, q = dx * dx + dy * dy;
				if (q < r * r) LZ[y * 160 + x] += (1 - Math.sqrt(q) / r) * p;
			}
		}
		if (feixe) {
			const { x: X, y: Y, a, w, f } = feixe, c = Math.cos(a), s = Math.sin(a), T = Math.tan(w);
			for (let y = 42; y < 90; y++) for (let x = 0; x < 160; x++) {
				const dx = x * 2 - X, dy = (y * 2 - Y) * 1.8, u = dx * c + dy * s;
				if (u > 0) {
					const v = Math.abs(dy * c - dx * s) / (u * T + 6);
					if (v < 1) LZ[y * 160 + x] += f * (1 - v * v) * (1 - u / 520);
				}
			}
		}
		for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, i++) {
			const z = LZ[(y >> 1) * 160 + (x >> 1)], l = Math.max(0, Math.min(5, Math.floor((z > .66 ? .66 + (z - .66) * .38 : z) * 5 + b.b[i] + BAY[(y & 3) * 4 + (x & 3)] * .95 + .3))), c = RGB[b.m[i] || 1][l];
			d[i * 4] = c[0];
			d[i * 4 + 1] = c[1];
			d[i * 4 + 2] = c[2];
			d[i * 4 + 3] = 255;
		}
		g.putImageData(IM, 0, 0);
	}
	// src/arte/figuras.js
	const G = {
		arma: "arpao",
		coat: "oil",
		hat: "sueste",
		boot: "wood",
		lamp: "bronze"
	};
	function held(b) {
		const w = G.arma;
		if (w == "gancho") {
			b.line(-9, -6, -9, -19, 1, "stone", 2);
			b.line(-9, -20, -13, -22, 1, "stone", 2);
			b.line(-13, -22, -14, -17, 1, "bone", 1);
			return;
		}
		b.line(-9, -1, -8, -34, w == "arpao" ? 1 : 2, "wood", 1.4);
		if (w == "arpao") {
			b.poly([
				[-10, -32],
				[-8, -41],
				[-6, -32]
			], "bone", .8);
			b.p(-11, -31, "bone", .6);
			b.p(-5, -31, "bone", .6);
		}
		if (w == "remo") {
			b.poly([
				[-11, -27],
				[-11, -41],
				[-8, -44],
				[-5, -41],
				[-5, -27]
			], "wood", 1.5);
			for (let y = -40; y < -27; y += 2) b.p(-12, y, "bone", 1.5);
		}
		if (w == "croque") {
			b.line(-8, -34, -8, -39, 1, "bronze", 2);
			b.line(-8, -39, -4, -38, 1, "bronze", 2);
			b.rect(-9, -36, 3, 3, "ember");
		}
		if (w == "matraca") {
			b.rect(-13, -42, 9, 13, "wood", 1.5);
			b.rect(-13, -39, 9, 1, "rust", 1.5);
			b.rect(-13, -32, 9, 1, "rust", 1.5);
		}
		if (w == "ancora") {
			b.line(-16, -29, -8, -36, 3, "rust", .6);
			b.line(0, -29, -8, -36, 3, "rust", .2);
			b.line(-13, -22, -4, -22, 2, "rust", .5);
			b.ell(-8, -37, 2, 2, "rust", 1);
		}
	}
	function hat(b, u) {
		if (G.hat == "elmo") {
			b.ell(0, -23 + u, 7, 7, "bronze", .5);
			b.ell(3, -23 + u, 3, 3, "ink");
			b.ell(3, -23 + u, 2, 2, "water", 1.2);
			b.rect(-7, -18 + u, 14, 2, "bronze", 1);
			return;
		}
		if (G.hat == "capuz") {
			b.ell(-1, -24 + u, 6, 6, "cloth", .7);
			b.rect(1, -24 + u, 5, 6, "ink");
			b.rect(2, -21 + u, 4, 4, "bone", .5);
			b.p(4, -23 + u, "bone", 1);
			return;
		}
		b.ell(0, -26 + u, 5, 3.5, "oil", .3);
		b.line(-9, -23 + u, -4, -25 + u, 2, "oil", -.5);
		b.line(-5, -25 + u, 7, -25 + u, 1, "oil", 1.2);
		b.line(-4, -26 + u, 4, -26 + u, 1, "rust", .4);
		b.p(-1, -28 + u, "oil", 1.8);
		b.p(0, -29 + u, "oil", 1.8);
	}
	function lamp(b, x, y, f = 1) {
		b.rect(x - 2, y - 4, 5, 1, G.lamp, 1);
		b.rect(x - 2, y + 3, 5, 1, G.lamp, 1);
		b.p(x, y - 5, G.lamp, 1);
		b.rect(x - 1, y - 3, 3, 6, f > .3 ? "fire" : "ember");
		b.rect(x, y - 1, 1, 3, "hot");
		b.rect(x - 2, y - 3, 1, 6, G.lamp);
		b.rect(x + 2, y - 3, 1, 6, G.lamp);
	}
	function keeper(b, pose = "idle", f = 1, t = 0) {
		const u = pose == "idle" ? Math.round(Math.sin(t * 2) * .5) : 0;
		const w = G.passo ? Math.sin(G.passo) * 2 : 0;
		b.rect(-5 + w, -4 - Math.max(0, w), 4, 4, G.boot, .4);
		b.rect(2 - w, -4 - Math.max(0, -w), 4, 4, G.boot, 0);
		if (pose == "idle") held(b);
		b.poly([
			[-7, -4],
			[8, -4],
			[5, -19],
			[-5, -19]
		], G.coat, (x, y) => (x > 3 ? -1 : x < -3 ? .5 : 0) + (y > -7 ? -.5 : 0));
		for (let x = -6; x < 8; x++) if (x % 3) b.p(x, -5, G.coat, -1.3);
		b.rect(3, -9, 3, 3, G.coat, -.2);
		b.rect(3, -9, 3, 1, G.coat, -1.6);
		b.p(-4, -7, "rust", 1);
		b.p(-3, -8, "rust", .6);
		b.line(1, -17, 1, -5, 1, G.coat, -1.5);
		b.p(-1, -14, G.lamp, 2);
		b.p(-1, -10, "bronze", 2);
		b.line(-5, -10, 6, -10, 1, "wood", 0);
		b.rect(-5, -20 + u, 10, 3, "rust", .5);
		b.line(-5, -18, -8, -12, 2, "rust", 0);
		b.ell(1, -22 + u, 4, 3.6, "bone", -.2);
		b.rect(0, -21 + u, 5, 4, "bone", .8);
		b.p(3, -23 + u, "ink");
		b.p(1, -18 + u, "bone", -.4);
		b.p(3, -18 + u, "bone", -.8);
		b.p(5, -21 + u, "flesh", 2);
		{
			const v = Math.sin(t * 3 + G.passo);
			b.line(-6, -17, -9, -15 + v, 2, "rust", .9);
		}
		if (G.coat == "cloth") for (let y = -17; y < -5; y += 3) for (let x = -4; x < 6; x += 3) b.p(x + (y & 1), y, "bone", 0);
		if (G.coat == "stone") for (const [x, y] of [
			[-4, -8],
			[3, -14],
			[4, -7],
			[-2, -16]
		]) b.ell(x, y, 1, 1, "bone", .4);
		hat(b, u);
		if (pose == "idle") {
			b.line(-5, -17, -8, -12, 3, G.coat, .2);
			b.line(5, -17, 10, -14, 3, G.coat, .3);
			lamp(b, 12, -8, f);
		} else {
			const c = pose == "cinto";
			if (!c) b.line(-4, -17, -10, -15, 3, G.coat, .1);
			else if (G.solto) b.line(-4, -17, -7, -11, 3, G.coat, .1);
			lamp(b, c ? -8 : -12, c ? -5 : -9, f);
			if (c || pose == "bare") return;
			b.line(4, -16, 11, -14, 3, G.coat, .5);
			if (pose == "thrust") {
				b.line(2, -14, 32, -14, 1, "wood", 1.8);
				b.poly([
					[31, -17],
					[41, -14],
					[31, -11]
				], "bone", 1);
			} else {
				const s = Math.sin(t * 2) * 2;
				b.line(8, -14, 18, -15, 1, "wood", 1.6);
				b.chain([
					[18, -15],
					[28, -24 + s],
					[40, -23 + s],
					[51, -13]
				]);
				b.poly([
					[50, -16],
					[61, -10],
					[51, -9]
				], "bone", 1);
			}
		}
	}
	function sineira(b, t = 0, mao = [43, -84], racha = false, arde = false) {
		const s = Math.sin(t) * 1.5;
		for (let i = -6; i < 7; i++) b.line(i * 5, -9, i * 5.6 + Math.sin(t * 2 + i), 0, 2, "flesh", -.5);
		const W = (y) => {
			const k = (y + 72) / 66;
			return 15 + k * 9 + Math.pow(Math.max(0, k), 4) * 18;
		};
		for (let y = -76; y <= -7; y++) {
			const w = y < -72 ? 11 + (y + 76) : W(y);
			for (let x = -Math.round(w); x <= w; x++) {
				const n = x / w;
				let q = .55 - Math.abs(n + .35) * 1.5;
				if ([
					-66,
					-64,
					-30,
					-28,
					-13
				].includes(y)) q += 1.1;
				if ([
					-65,
					-29,
					-12
				].includes(y)) q -= 1.1;
				if (y > -10) q -= .8;
				if (H(x, y >> 2, 3) > .93) q -= .8;
				b.p(x, y, "bronze", q);
			}
		}
		for (let i = -3; i < 4; i++) {
			b.ell(i * 7, -47, 2, 5, "bronze", -.9);
			b.p(i * 7, -51, "bronze", 1.5);
		}
		const c = arde ? "hot" : racha ? "fire" : "ink", e = racha ? "ember" : "ink";
		b.line(8, -7, 5, -18, 2, c);
		b.line(5, -18, 11, -26, racha ? 2 : 1, c);
		b.line(11, -26, 8, -38, 1, e);
		b.line(5, -18, 1, -23, 1, e);
		if (racha) {
			b.line(8, -38, 13, -50, 1, e);
			b.line(1, -23, -6, -30, 1, e);
			b.line(-6, -30, -4, -40, 1, e);
		}
		b.poly([
			[-9, -74],
			[9, -74],
			[7, -96],
			[-8, -96]
		], "cloth", (x) => -x * .08);
		for (let y = -92; y < -76; y += 4) b.line(-5, y, 5, y + 1, 1, "bone", -.6);
		b.line(-8, -93, -27, -84 + s, 4, "flesh", .1);
		b.line(-27, -84 + s, -37, -60 + s, 3, "flesh", 0);
		for (const k of [
			-5,
			-2,
			1,
			4
		]) b.line(-37, -60 + s, -38 + k, -50 + s + Math.abs(k), 1, "flesh", .6);
		const [mx, my] = mao, ex = mx * .62 + 4, ey = Math.min(-92, my - 14);
		b.line(8, -93, ex, ey, 4, "flesh", -.1);
		b.line(ex, ey, mx, my, 3, "flesh", 0);
		b.ell(mx, my + 1, 3, 3, "flesh", .3);
		b.ell(-2, -103 + s * .5, 7, 8, "bone", -.5);
		b.ell(-4, -99 + s * .5, 3, 4, "ink");
		for (let i = 0; i < 17; i++) {
			const x = -11 + i * 1.3, e = -84 + H(i, 5) * 22;
			let px = x * .8, py = -110 + Math.abs(x + 1) * .6;
			for (let y = py; y < e; y += 2) {
				const nx = x * (1 + (y + 110) * .012) + Math.sin(y * .2 + t + i) * 1.2;
				if (i < 5 || i > 8 || y < -106) b.line(px, py, nx, y, 1, i % 3 ? "cloth" : "water", i % 3 ? .2 : .4);
				px = nx;
				py = y;
			}
		}
		for (let i = -2; i < 3; i++) b.line(i * 4 - 1, -111, i * 5 - 1, -118 + Math.abs(i) * 2, 1, "bronze", 1.2);
		b.line(-10, -111, 8, -111, 2, "bronze", .8);
	}
	// src/arte/naufragador.js
	const curva = (P, u) => {
		const i = Math.min(P.length - 2, Math.floor(u * (P.length - 1))), k = u * (P.length - 1) - i, a = P[Math.max(0, i - 1)], b = P[i], c = P[i + 1], d = P[Math.min(P.length - 1, i + 2)];
		return [0, 1].map((j) => .5 * (2 * b[j] + (c[j] - a[j]) * k + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * k * k + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * k * k * k));
	};
	const braco$3 = (b, x, y, cx, cy, mx, my, c) => {
		b.line(x, y, cx, cy, 3, "flesh", c + .3);
		b.line(cx, cy, mx, my, 2, "flesh", c + .5);
		b.ell(cx, cy, 2, 2, "flesh", c + .6);
		const a = Math.atan2(my - cy, mx - cx);
		for (const k of [
			-.55,
			-.2,
			.15,
			.5
		]) {
			const l = 8 - Math.abs(k) * 4;
			b.line(mx, my, mx + Math.cos(a + k) * l, my + Math.sin(a + k) * l, 1, "bone", c + .6);
		}
	};
	function naufragador(b, t, p) {
		const s = Math.sin(t * 1.2) * 1.4, a = p.anda || 0, r = p.racha ? 1 : 0, d = p.cai ? 7 : 0, g = p.garra || 0, Y = (y) => y + s + d;
		b.poly([
			[-10, Y(-98)],
			[-30, Y(-84)],
			[-43, -50],
			[-56, -16],
			[-62, -2],
			[-48, -6],
			[-41, 0],
			[-32, -8],
			[-22, -2],
			[-14, -30],
			[-8, -60]
		], "cloth", (x, y) => .35 - (x + 34) * .025 + (Math.round(x * 1.4 + y * .55 + 300) % 8 < 1 ? -.9 : 0) + (y > -14 ? -.5 : 0));
		for (let i = 0; i < 9; i++) {
			const x = -58 + i * 5;
			b.line(x + 6, -22, x + Math.sin(t * 1.5 + i) * 2, 1 + H(i, 5) * 3, 1, "cloth", i % 2 ? .6 : -.4);
		}
		const perna = (qx, jx, jy, px, f, c) => {
			const k = Math.max(0, Math.sin(a + f)) * 6, fx = px + (a ? Math.cos(a + f) * 5 : 0);
			b.line(qx, Y(-38), jx, jy + d * .6 - k, 3, "wood", .4 + c);
			b.line(jx, jy + d * .6 - k, fx, -4 - k, 3, "wood", .7 + c);
			b.ell(jx, jy + d * .6 - k, 3, 3, "wood", .9 + c);
			b.rect(fx - 2, -13 - k, 4, 2, "rust", .7 + c);
			b.poly([
				[fx - 2, -5 - k],
				[fx + 2, -5 - k],
				[fx + 1, 1 - k]
			], "bone", .4 + c);
		};
		perna(-6, 2, -24, -2, 2.1, -.9);
		perna(-18, -29, -24, -20, 4.2, 0);
		perna(2, 17, -23, 13, 0, .3);
		const O = [
			[-14, -30],
			[-33, -46],
			[-39, -70],
			[-29, -97],
			[-6, -114],
			[33, -120]
		], I = [
			[-4, -34],
			[-9, -48],
			[-11, -68],
			[-6, -86],
			[6, -101],
			[33, -119]
		], J = [
			[4, -33],
			[15 + r * 5, -47],
			[20 + r * 8, -68],
			[22 + r * 9, -88],
			[26 + r * 4, -105],
			[33, -118]
		];
		for (let u = 0; u <= 1; u += .004) {
			const i = curva(I, u), j = curva(J, u), n = Math.ceil(Math.hypot(j[0] - i[0], j[1] - i[1]));
			for (let k = 0; k <= n; k++) {
				const v = k / Math.max(1, n);
				b.p(i[0] + (j[0] - i[0]) * v, Y(i[1] + (j[1] - i[1]) * v), "ink");
			}
		}
		if (r) {
			b.ell(5, Y(-58), 11, 17, "ember");
			b.ell(5, Y(-56), 7, 12, "fire");
		}
		for (let q = .1; q < .86; q += .105) {
			const i = curva(I, q), j = curva(J, q);
			b.line(i[0], Y(i[1]), (i[0] * 2 + j[0]) / 3, Y((i[1] * 2 + j[1]) / 3 + 3), 2, "bone", r ? .2 : -.7);
		}
		const hx = 6 + r * 9 + (g > 0 ? 4 : 0), hy = -82 + r * 5 + (g > 0 ? 5 : 0);
		braco$3(b, 3, Y(-69), ...g < 0 ? [
			20,
			Y(-84),
			30,
			Y(-104)
		] : g > 0 ? [
			26,
			Y(-52),
			44,
			-22
		] : [
			13,
			Y(-56),
			8,
			Y(-41 + s)
		], -.8);
		b.poly([
			[-4, Y(-70)],
			[11 + r * 3, Y(-71)],
			[8, Y(-54)],
			[10, Y(-38)],
			[-2, Y(-38)],
			[0, Y(-54)]
		], "flesh", (x, y) => .5 - Math.abs(x - 5) * .09);
		for (let i = 0; i < 5; i++) b.line(0, Y(-67 + i * 3.5), 8 + r, Y(-68 + i * 3.5), 1, "bone", i % 2 ? -.4 : .1);
		b.line(4, Y(-70), hx - 1, Y(hy + 5), 3, "flesh", .2);
		b.ell(hx, Y(hy), 5.5, 7, "bone", 1);
		b.rect(hx + 1, Y(hy - 2), 3, 2, "ink");
		b.p(hx - 2, Y(hy - 2), "ink");
		b.ell(hx + 2, Y(hy + 5 + r), 1.8, 2 + r * 2, "ink");
		if (r) b.p(hx + 2, Y(hy - 2), "hot");
		for (let i = 0; i < 6; i++) {
			const x = hx - 6 + i * .8;
			b.line(x, Y(hy - 6 + i * .2), x - 3 + Math.sin(t * 1.6 + i), Y(hy + 9 + H(i, 8) * 13), 1, i % 3 ? "water" : "cloth", .2);
		}
		for (let u = 0; u <= 1; u += .0032) {
			const o = curva(O, u), i = curva(I, u), n = Math.ceil(Math.hypot(o[0] - i[0], o[1] - i[1]) * 1.3);
			for (let k = 0; k <= n; k++) {
				const v = k / Math.max(1, n), f = v * 5 % 1;
				if (r && v < .34 && Math.sin(u * 41) > .55) continue;
				b.p(i[0] + (o[0] - i[0]) * v, Y(i[1] + (o[1] - i[1]) * v), "wood", v > .94 ? 1.5 : .15 + u * .7 + v * .55 + (f < .17 ? -1.2 : 0) + (H(u * 26 | 0, v * 5 | 0, 2) - .5) * .8);
			}
		}
		for (const u of [
			.16,
			.42,
			.68
		]) {
			const o = curva(O, u), i = curva(I, u);
			b.line(o[0], Y(o[1]), i[0], Y(i[1]), 2, "rust", .6);
		}
		for (let i = 0; i < 16; i++) {
			const o = curva(O, .05 + H(i, 4) * .5), q = curva(I, .05 + H(i, 4) * .5), v = .45 + H(i, 6) * .5;
			b.ell(q[0] + (o[0] - q[0]) * v, Y(q[1] + (o[1] - q[1]) * v), 1.5, 1.5, "bone", -.1);
		}
		for (let u = .04; u < .99; u += .004) {
			const j = curva(J, u);
			b.p(j[0], Y(j[1]), "wood", .9);
			b.p(j[0] + 1, Y(j[1]), "wood", 1.5);
		}
		if (r) for (let i = 0; i < 9; i++) {
			const u = .12 + i * .09, j = curva(J, u), q = curva(I, u);
			b.poly([
				[j[0] + 1, Y(j[1] - 3)],
				[j[0] + 1, Y(j[1] + 3)],
				[j[0] - 9, Y(j[1] + 2)]
			], "bone", .7);
			b.poly([
				[q[0], Y(q[1] - 3)],
				[q[0], Y(q[1] + 3)],
				[q[0] + 8, Y(q[1] + 1)]
			], "bone", .4);
		}
		braco$3(b, 8 + r * 2, Y(-68), ...g < 0 ? [
			30,
			Y(-80),
			41,
			Y(-103)
		] : g > 0 ? [
			38,
			Y(-50),
			60,
			-12
		] : [
			23 + r * 5,
			Y(-58),
			24 + r * 12,
			Y(-39 + s)
		], .2);
		b.line(24, Y(-118), 43, Y(-122), 2, "wood", 1);
		const [x, y] = p.cab;
		b.chain([
			[42, Y(-121)],
			[(42 + x) / 2 + 2, (Y(-121) + y - 14) / 2 + 2],
			[x, y - 14]
		], "bone");
		if (r) {
			b.line(x - 5, y - 11, x + 5, y - 13, 2, "bronze", .8);
			b.line(x - 5, y - 10, x - 8, y, 1, "bronze", .8);
			b.line(x + 5, y - 12, x + 6, y - 4, 1, "bronze", .5);
			b.line(x, y - 11, x + 2, y - 5, 1, "bronze", 1);
			return;
		}
		b.poly([
			[x - 8, y - 9],
			[x + 8, y - 9],
			[x + 2, y - 15],
			[x - 2, y - 15]
		], "bronze", .8);
		b.rect(x - 6, y - 8, 13, 16, p.luz === "ink" ? "ink" : p.luz === "ember" ? "ember" : "eye");
		if (p.luz !== "ink") b.ell(x, y, p.luz === "hot" ? 5 : 3, p.luz === "hot" ? 7 : 5, p.luz === "ember" ? "fire" : "hot");
		for (const k of [
			-7,
			0,
			7
		]) b.rect(x + k, y - 9, 1, 18, "bronze", .7);
		b.rect(x - 8, y + 8, 17, 3, "bronze", 1);
		b.line(x, y + 11, x, y + 15, 1, "bronze", .4);
	}
	// src/arte/aguadeiro.js
	const jorro = (b, x, y, t, f = 1) => {
		for (let q = 0; y + q < 0; q++) {
			const v = x + Math.min(5, Math.sqrt(q) * .9), m = (q - t * 60 | 0) % 7;
			for (let k = 0; k < 2 + f; k++) b.p(v + k, y + q, "mar", k === 1 ? m ? 2.4 : 3.4 : .9);
		}
		for (let i = 0; i < 6; i++) b.p(x + 5 + Math.cos(i * 1.1 + t * 7) * (3 + i % 3), -1 - Math.abs(Math.sin(t * 9 + i)) * 3, "eye");
	};
	const mascara = (b, x, y, p, t) => {
		const k = p.jato || 0;
		x += k > .3 ? Math.round(Math.sin(t * 60)) : 0;
		b.ell(x - 4, y - 1, 9, 10, "cloth", .7);
		b.poly([
			[x - 12, y - 4],
			[x - 5, y - 13],
			[x + 5, y - 10],
			[x + 6, y - 5],
			[x - 2, y - 2],
			[x - 4, y + 11],
			[x - 13, y + 9]
		], "cloth", (u, v) => .9 - (u - x + 12) * .05);
		b.ell(x + 3, y, 5.5, 8, "bronze", 1);
		b.line(x - 1, y - 4, x + 8, y - 4, 1, "bronze", 2);
		b.rect(x + 4, y - 3, 3, 2, "ink");
		b.p(x, y - 3, "ink");
		b.line(x + 8, y - 2, x + 9, y + 1, 1, "bronze", 1.8);
		if (p.preso) b.p(x + 5, y - 3, "ember");
		else if (k > .3) b.rect(x + 4, y - 3, 3, 2, "hot");
		b.ell(x + 6, y + 5, 2.5, 2, "ink");
		b.rect(x + 6, y + 6, 4, 2, "bronze", 1.6);
		for (let i = 0; i < 3; i++) b.line(x + i * 2, y + 8, x - 1 + i * 2, y + 13 + i, 1, "bronze", .4);
		if (!p.preso) jorro(b, x + 8, y + 6, t, k > .3 ? 3 : 1);
	};
	const trapos = (b, x0, x1, n, y, len, t, m = "cloth") => {
		for (let i = 0; i < n; i++) {
			const x = x0 + (x1 - x0) * i / (n - 1), l = len * (.5 + H(i, n, 3) * .6);
			let px = x, py = y;
			for (let q = 3; q <= l; q += 3) {
				const nx = x + Math.sin(t * 1.6 + i + q * .12) * q * .05;
				b.line(px, py, nx, y + q, 2, m, (i % 3 - 1) * .5 + .2);
				px = nx;
				py = y + q;
			}
		}
	};
	const bordao = (b, x, y, a, t) => {
		const c = Math.cos(a), s = Math.sin(a), q = (d) => [x + c * d, y + s * d];
		b.line(...q(-38), ...q(46), 3, "wood", 1);
		for (const d of [
			-22,
			14,
			38
		]) b.line(...q(d), ...q(d + 2), 4, "rust", .8);
		const [u, v] = q(45), o = Math.sin(t * 1.8) * 2, e = Math.min(-9, v + 14);
		b.line(u, v, u + 5, v + 1, 2, "wood", 1.2);
		b.chain([[u + 5, v + 2], [u + 5 + o, e]], "bone");
		b.poly([
			[u + o, e],
			[u + o + 10, e],
			[u + o + 8, e + 9],
			[u + o + 2, e + 9]
		], "wood", 1);
		b.rect(u + o, e, 11, 1, "rust", 1.3);
	};
	const canela = (b, x, y, jx, jy, fx, k, c) => {
		b.line(x, y, jx, jy - k, 4, "flesh", c);
		b.line(jx, jy - k, fx, -2 - k, 3, "flesh", c + .2);
		b.ell(jx, jy - k, 2.5, 2.5, "flesh", c + .4);
		b.rect(fx - 2, -3 - k, 8, 3, "flesh", c);
		b.rect(fx - 2, -9 - k, 4, 2, "rust", .6 + c);
	};
	const braco$2 = (b, x, y, cx, cy, mx, my, c) => {
		b.line(x, y, cx, cy, 4, "flesh", c);
		b.line(cx, cy, mx, my, 3, "flesh", c + .3);
		b.ell(mx, my, 2.5, 2.5, "bone", c);
	};
	function aguadeiro(b, t, p) {
		const a = p.anda || 0, s = Math.sin(t * 1.4) * 1.2, d = p.preso ? 6 : 0, w = a ? Math.cos(a) * 6 : 0, k1 = Math.max(0, Math.sin(a)) * 4, k2 = Math.max(0, -Math.sin(a)) * 4, Y = (y) => y + s + d;
		if (p.magro) {
			for (let i = 0; i < 9; i++) {
				const z = -3.5 + i * .44, l = 37 - i % 2 * 6 - H(i, 3) * 4, c = Math.cos(z), n = Math.sin(z), x0 = -3 + c * 9, y0 = -82 + n * 9, x1 = -3 + c * l, y1 = -82 + n * l;
				b.line(x0, Y(y0), x1, Y(y1), 4, "wood", .6 - i * .06);
				b.line(x1 - n, Y(y1 + c), x1 + c * 4, Y(y1 + n * 4), 2, "wood", 1);
			}
			for (let z = -3.4; z < -.1; z += .03) if (Math.abs(z + 1.35) > .16) for (const q of [25, 26]) b.p(-3 + Math.cos(z) * q, Y(-82 + Math.sin(z) * q), "rust", q === 26 ? 1.4 : .5);
			braco$2(b, -7, Y(-80), -16, Y(-62), -8, Y(-46), -.3);
			canela(b, 2, -42, 8, -22, 6 + w, k2, -.6);
			canela(b, -5, -42, -6, -22, -9 - w, k1, .1);
			b.poly([
				[-9, Y(-86)],
				[9, Y(-87)],
				[6, Y(-62)],
				[9, -34],
				[-11, -34],
				[-6, Y(-62)]
			], "cloth", (x, y) => .9 - (x + 8) * .09 + (Math.round(x * 2 + y * .2 + 200) % 7 === 0 ? -.8 : 0));
			for (let i = 0; i < 4; i++) b.line(-3, Y(-80 + i * 5), 6, Y(-81 + i * 5), 1, "bone", -.3);
			trapos(b, -11, 9, 11, -36, 34, t);
			b.line(-7, Y(-60), 7, Y(-60), 2, "rust", .8);
			b.line(1, Y(-86), 5, Y(-94), 4, "flesh", .2);
			mascara(b, 8, Y(-98) + d, p, t);
			bordao(b, 27, Y(-58), p.viga, t);
			braco$2(b, 7, Y(-82), 21, Y(-73), 27, Y(-59), .5);
			return;
		}
		canela(b, 4, -36, 14, -20, 9 + w, k2, -.6);
		canela(b, -10, -36, -5, -19, -13 - w, k1, .2);
		const T = [-21, -78], R = [27, 31], lado = (y) => Math.round(R[0] * (1 - (y / R[1]) ** 2 * .24)), X = (y) => T[0] + y * -.16;
		for (let y = -R[1]; y <= R[1]; y++) {
			const l = lado(y);
			for (let x = -l; x <= l; x++) {
				const n = x / l, j = Math.round(Math.asin(Math.max(-1, Math.min(1, n))) * 11 + 40) % 5 === 0;
				b.p(X(y) + x, Y(T[1] + y), "wood", .95 - Math.abs(n + .3) * 1.5 + (j ? -1 : 0) + (H(Math.round(Math.asin(n) * 2.2 + 9), y >> 3, 5) - .5) * .6 - (y > 14 ? (y - 14) * .04 : 0));
			}
		}
		for (const y of [
			-25,
			-13,
			11,
			23
		]) for (let x = -lado(y); x <= lado(y); x++) for (let q = 0; q < 3; q++) b.p(X(y) + x, Y(T[1] + y + q + Math.round((x / R[0]) ** 2 * -2)), "rust", .9 - Math.abs(x / R[0] + .3) * 1.3 - q * .35);
		b.ell(X(-31), Y(T[1] - 31), lado(-31) - 1, 4, "ink");
		b.ell(X(-31), Y(T[1] - 30), lado(-31) - 4, 2.5, "mar", 1.4);
		for (let i = 0; i < 4; i++) b.ell(X(-31) - 16 + i * 11, Y(T[1] - 33), 4, 2, "mar", .3);
		trapos(b, -43, -6, 12, Y(-48), 20, t, "mar");
		for (let i = 0; i < 12; i++) b.ell(-40 + H(i, 2) * 32, Y(-58 + H(i, 7) * 10), 1.5, 1.5, "bone", -.2);
		[
			[-33, -72],
			[-12, -88],
			[-24, -96],
			[-18, -62]
		].forEach(([x, y], i) => {
			if (i >= p.furos) return;
			b.line(x - 3, Y(y - 7), x, Y(y), 1, "ink");
			b.line(x, Y(y), x - 2, Y(y + 6), 1, "ink");
			b.ell(x, Y(y), 2.5, 2.5, "ink");
			for (let q = 0; y + q < -1; q++) {
				const v = x + 1 + Math.sin(q * .25 + t * 11 + i) * .7;
				b.p(v, y + q, "mar", (q - t * 50 | 0) % 6 ? 2 : 3.4);
				b.p(v + 1, y + q, "mar", .9);
			}
		});
		b.poly([
			[-16, -34],
			[8, -32],
			[20, Y(-44)],
			[29, Y(-55)],
			[22, Y(-64)],
			[6, Y(-60)],
			[-10, Y(-48)]
		], "cloth", (x, y) => 1 - (y + 62) * .045 - x * .01 + (Math.round(x - y * .7 + 200) % 9 === 0 ? -.8 : 0));
		for (let i = 0; i < 5; i++) b.line(2 + i * 4, Y(-58 - i * .6), -1 + i * 4, Y(-50 - i * .6), 1, "bone", -.4);
		trapos(b, -16, 10, 12, -35, 25, t);
		b.line(14, Y(-64), -2, Y(-104), 2, "bone", -.1);
		b.line(20, Y(-62), 4, Y(-48), 2, "bone", .3);
		b.line(4, Y(-48), -8, Y(-50), 2, "bone", 0);
		braco$2(b, 14, Y(-56), 10, Y(-38), 24, Y(-34), -.2);
		b.line(24, Y(-60), 32, Y(-62), 5, "flesh", .2);
		bordao(b, 33, Y(-42), p.viga, t);
		mascara(b, 37, Y(-62) + d, p, t);
		braco$2(b, 22, Y(-57), 24, Y(-43), 33, Y(-42), .5);
	}
	/** Chão seco no meio da água. r: raio; o y é achatado como nas distâncias do jogo. */
	function pedra(b, x, y, r, destroco) {
		const h = r / 1.8;
		if (r < 2) return;
		for (let j = -Math.ceil(h); j <= h + 3; j++) for (let i = -Math.ceil(r); i <= r; i++) {
			const e = (i / r) ** 2 + (j / h) ** 2, f = (i / r) ** 2 + ((j - 3) / h) ** 2;
			if (e <= 1) {
				const X = x + i | 0, Y = y + j | 0;
				destroco ? b.p(X, Y, "wood", (Y % 4 === 0 ? -.9 : .7) + H(X >> 3, Y >> 2) * .6) : b.p(X, Y, "cobble", (Y % 6 === 0 || (X + (Y / 6 | 0) * 5) % 11 === 0 ? -.9 : .9) + (H(X / 11 | 0, Y / 6 | 0, 2) - .5) * .9 + (e > .86 ? .5 : 0));
			} else if (f <= 1) b.p(x + i, y + j, destroco ? "rust" : "stone", -.6);
		}
	}
	/** Cisterna sob o porto: abóbadas de tijolo, colunas e água rasa. */
	function cisterna(b) {
		for (let y = 0; y < 92; y++) for (let x = 0; x < 320; x++) b.p(x, y, "stone", -.9 + (y % 7 === 0 || (x + (y / 7 | 0) % 2 * 8) % 16 === 0 ? -.8 : 0) + (H(x / 16 | 0, y / 7 | 0) - .5) * .7);
		for (const x of [
			0,
			80,
			160,
			240,
			320
		]) for (let y = 0; y < 86; y++) for (let i = -33; i <= 33; i++) {
			const top = 18 + (1 - Math.sqrt(Math.max(0, 1 - (i / 33) ** 2))) * 34, e = y - top;
			if (e > 0) b.p(x + i, y, e < 5 ? "stone" : "sky", e < 5 ? .9 + ((i + 40) % 7 === 0 ? -1.2 : 0) : -1.2 + y * .012);
		}
		for (const x of [
			0,
			80,
			160,
			240,
			320
		]) {
			for (let i = -18; i < 19; i++) {
				const h = 60 + Math.abs(i) * .5;
				if (Math.abs(i) < 15) b.line(x + i, h, x + i, 85, 1, "mar", -1.7 + H(x + i, 2) * .5);
			}
			b.line(x, 22, x, 46, 1, "stone", .4);
		}
		for (const x of [
			40,
			120,
			200,
			280
		]) {
			b.rect(x - 8, 34, 16, 56, "stone", .4);
			b.rect(x - 8, 34, 5, 56, "stone", 1);
			b.rect(x + 4, 34, 4, 56, "stone", -.6);
			b.rect(x - 11, 30, 22, 5, "stone", 1.1);
			b.rect(x - 11, 84, 22, 8, "stone", .7);
			for (let i = -8; i < 8; i++) {
				b.p(x + i, 66 + (i & 1), "mar", 1);
				b.rect(x + i, 67, 1, 4 + H(x + i) * 9, "mar", -.2);
			}
		}
		for (let y = 86; y < 180; y++) for (let x = 0; x < 320; x++) {
			const s = Math.sin(x * .06 + y * .5) + Math.sin(x * .021 - y * .27);
			b.p(x, y, "mar", s > 1.35 ? .3 : s > .9 ? -.6 : -1.3 - (H(x >> 2, y) > .8 ? .3 : 0));
		}
		for (let y = 87; y < 132; y++) for (let x = 0; x < 320; x++) {
			const o = Math.round(Math.sin(y * .9 + x * .03) * (1 + (y - 87) * .05)), q = (86 - Math.round((y - 86) * 1.25)) * 320 + Math.max(0, Math.min(319, x + o));
			b.b[y * 320 + x] += Math.max(-1, Math.min(1, b.b[q] + .2)) * .75 * (1 - (y - 87) / 45);
		}
		for (const x of [80, 240]) {
			for (let i = -2; i < 3; i++) b.rect(x + i * 4, 0, 2, 5, "bone", .2);
			for (let y = 5; y < 128; y++) for (let i = -8 - y * .16; i < 8 + y * .16; i++) if ((Math.round(i * 2 + y * .3) % 9 + 9) % 9 < 6) b.tint(x + i + y * .12, y, .24 * (1 - y / 130));
		}
		for (const x of [
			8,
			168,
			312
		]) {
			b.ell(x, 50, 7, 7, "rust", .4);
			b.ell(x, 50, 4.5, 4.5, "ink");
			for (let q = 0; q < 36; q++) for (let i = -2; i < 3; i++) b.p(x + i + Math.sin(q * .4) * .6, 52 + q, "mar", (i + q) % 3 ? 1.2 : 2.6);
			for (let i = -7; i < 8; i++) b.p(x + i, 88 + (i & 1), "mar", 3);
		}
		for (const [x, l] of [
			[56, 36],
			[104, 22],
			[216, 30],
			[264, 18]
		]) {
			b.chain([[x, 0], [x, l]]);
			b.poly([
				[x - 5, l + 2],
				[x + 5, l + 2],
				[x + 4, l + 10],
				[x - 4, l + 10]
			], "wood", (X, Y) => .5 - (X - x) * .12);
			b.line(x - 5, l + 4, x + 5, l + 4, 1, "rust", .8);
		}
		for (const x of [
			40,
			120,
			200,
			280
		]) {
			for (let i = 0; i < 7; i++) b.line(x - 10 + i * 3.4, 35, x - 10 + i * 3.4 + Math.sin(i * 3) * 2, 39 + H(i, x) * 15, 1, "mar", .4);
			b.shade(x, 94, 18, 6, -1);
		}
		return b;
	}
	// src/arte/viuva.js
	const veu = (b, x, y, t, v, L, frente) => {
		const dx = v * .85, dy = 1 - Math.abs(v) * .62, n = Math.hypot(dx, dy), px = -dy / n, py = dx / n;
		for (let q = 0; q < L; q += .7) {
			const o = Math.sin(q * .11 - t * 4.2) * q * .1, cx = x + dx * q + px * o, cy = y + dy * q + py * o, w = 5 + q * .17 + Math.sin(q * .2 + 1) * 1.2;
			if (cy > 0) continue;
			for (let s = -w; s <= w; s += .7) {
				const X = Math.round(cx + px * s), Y = Math.round(cy + py * s), borda = Math.abs(s) > w - 1 || q > L - 2 - H(s | 0, 4) * 7;
				if (X + Y & 1 && !borda || borda && H(X, Y, 3) > .72) continue;
				b.p(X, Y, "sal", (frente ? .2 : -.5) + Math.sin(s * 1.1 + q * .06) * .6 + (borda ? .9 : 0));
			}
		}
	};
	const braco$1 = (b, x, y, cx, cy, mx, my, c) => {
		b.line(x, y, cx, cy, 3, "flesh", c + .3);
		b.line(cx, cy, mx, my, 2, "flesh", c + .6);
		b.ell(cx, cy, 2, 2, "sal", c - .4);
		const a = Math.atan2(my - cy, mx - cx);
		for (const k of [
			-.5,
			-.15,
			.2,
			.55
		]) {
			const l = 7 - Math.abs(k) * 4;
			b.line(mx, my, mx + Math.cos(a + k) * l, my + Math.sin(a + k) * l, 1, "sal", c);
		}
	};
	const ponta = (b, x, y, h, w, a, c) => {
		const X = x + a * h;
		b.poly([
			[x - w, y],
			[X, y - h],
			[x, y]
		], "sal", c + .9);
		b.poly([
			[x, y],
			[X, y - h],
			[x + w, y]
		], "sal", c - .7);
	};
	const cabeca$1 = (b, x, y, t, calor) => {
		b.ell(x, y, 5, 6.5, "sal", .1);
		b.rect(x + 1, y - 2, 3, 3, "ink");
		b.rect(x - 3, y - 2, 2, 3, "ink");
		b.line(x + 2, y + 1, x + 2, y + 6, 1, "cloth", .6);
		b.line(x - 2, y + 1, x - 2, y + 5, 1, "cloth", .6);
		b.ell(x + 1, y + 4, 1.4, 1.8, "ink");
		if (calor) {
			b.p(x + 2, y - 1, "ember");
			b.p(x - 2, y - 1, "ember");
		}
		for (let i = 0; i < 5; i++) b.ell(x - 5 + i * 2.6, y - 5 - Math.sin(i * .8) * 1.6, 1.5, 1.5, i % 2 ? "rust" : "bronze", .8);
	};
	function viuva(b, t, p) {
		const s = Math.sin(t * 1.3) * 1.1, v = p.vento, g = p.bracos || 0, d = p.calor ? 5 : 0, Y = (y) => y + s + d;
		if (p.magra) {
			const a = p.anda || 0, w = a ? Math.cos(a) * 8 : 0;
			veu(b, -1, Y(-92), t, v || .1, 88, false);
			for (const [x, k, c] of [[
				3,
				w,
				-.5
			], [
				-3,
				-w,
				.2
			]]) {
				b.line(x, Y(-42), x + k * .5 + 3, -21, 3, "flesh", c);
				b.line(x + k * .5 + 3, -21, x + k, -2, 2, "flesh", c + .3);
				b.rect(x + k - 2, -2, 7, 2, "sal", c);
				b.ell(x + k * .5 + 3, -21, 2, 2, "sal", c);
			}
			b.poly([
				[-6, Y(-80)],
				[6, Y(-81)],
				[3, Y(-60)],
				[7, Y(-42)],
				[-7, Y(-42)],
				[-4, Y(-60)]
			], "cloth", (x, y) => .7 - x * .09 + (Math.round(y) % 5 === 0 ? -.7 : 0));
			for (let i = 0; i < 11; i++) {
				const x = -7 + i * 1.4, l = 14 + H(i, 6) * 18, o = v * l * .5 + Math.sin(t * 3 + i) * 2;
				b.line(x, Y(-43), x + o, Y(-43 + l), i % 3 ? 1 : 2, i % 2 ? "sal" : "cloth", i % 2 ? -.3 : .4);
			}
			for (const [x, y, h, q] of [
				[
					-7,
					-78,
					10,
					-.5
				],
				[
					-4,
					-80,
					13,
					-.25
				],
				[
					7,
					-79,
					9,
					.5
				],
				[
					4,
					-44,
					7,
					.4
				],
				[
					-6,
					-46,
					8,
					-.4
				]
			]) ponta(b, x, Y(y), h, 2.5, q, 0);
			braco$1(b, -5, Y(-77), ...g === 1 ? [
				-22,
				Y(-86),
				-34,
				Y(-74)
			] : g === 2 ? [
				-15,
				Y(-94),
				-12,
				Y(-112)
			] : [
				-13,
				Y(-62),
				-8,
				Y(-46)
			], -.5);
			b.line(0, Y(-80), 2, Y(-88), 3, "flesh", .2);
			cabeca$1(b, 3, Y(-94), t, p.calor);
			braco$1(b, 5, Y(-77), ...g === 1 ? [
				22,
				Y(-84),
				38,
				Y(-70)
			] : g === 2 ? [
				17,
				Y(-93),
				19,
				Y(-112)
			] : [
				15,
				Y(-63),
				12,
				Y(-47)
			], .3);
			return;
		}
		veu(b, -3, Y(-100), t, v || -.1, 62, false);
		const gira = p.gira || 0, E = (y) => 8 + Math.pow((y + 68) / 68, 1.5) * (46 + gira * 22), D = (y) => 8 + Math.pow((y + 68) / 68, 1.7) * (31 + gira * 26);
		for (let y = -68; y <= 0; y++) {
			const l = E(y), r = D(y), k = (y + 68) / 68, camada = (y + 68) % 17, o = Math.sin(y * .1 + t) * .5;
			for (let x = -Math.round(l); x <= r; x++) {
				const n = x < 0 ? x / l : x / r, dobra = Math.sin(n * 9 + Math.floor((y + 68) / 17) * 1.9 + gira * 5);
				if (y > -3 && H(x >> 1, 3) > .6 + (y + 3) * -.2) continue;
				b.p(x + o, y + (y < -60 ? s + d : 0), "sal", .35 - Math.abs(n + .28) * 1.25 + dobra * .45 + (camada < 2 ? .9 : camada > 14 ? -1.1 : 0) + (H(x >> 1, y >> 1, 4) > .93 ? .8 : 0) - k * .15);
			}
		}
		for (let c = 1; c < 4; c++) {
			const y = -68 + c * 17, l = E(y), r = D(y);
			for (let i = 0; i < 5 + c * 3; i++) {
				const x = -l + (l + r) * (i + H(i, c) * .8) / (5 + c * 3);
				if (H(i, c, 2) > .45) ponta(b, x, y + 1, 4 + H(i, c, 5) * 6, 2, x * .012, x > r * .4 ? -.9 : -.1);
			}
		}
		for (const [x, h, q] of [
			[
				-50,
				10,
				-.5
			],
			[
				-43,
				16,
				-.35
			],
			[
				-34,
				9,
				-.2
			],
			[
				33,
				9,
				.4
			],
			[
				27,
				14,
				.25
			]
		]) ponta(b, x * (1 + gira * .3), 0, h, 3.5, q, x > 0 ? -.7 : 0);
		if (p.calor) for (const a of [
			[
				[-4, -60],
				[2, -46],
				[-6, -34],
				[3, -20],
				[-3, -4]
			],
			[
				[2, -46],
				[13, -36],
				[17, -22]
			],
			[
				[-6, -34],
				[-19, -24],
				[-25, -8]
			]
		]) for (let i = 0; i + 1 < a.length; i++) {
			b.line(...a[i], ...a[i + 1], 2, "ember");
			b.line(...a[i], ...a[i + 1], 1, "fire");
		}
		b.poly([
			[-7, Y(-88)],
			[7, Y(-89)],
			[4, Y(-74)],
			[8, Y(-63)],
			[-8, Y(-63)],
			[-4, Y(-74)]
		], "cloth", (x, y) => .6 - x * .08 + (Math.round(y) % 4 === 0 ? -.7 : 0));
		for (const x of [-7, 7]) {
			ponta(b, x, Y(-86), 8, 2.5, x * .06, 0);
			ponta(b, x * .6, Y(-87), 5, 2, x * .05, 0);
		}
		braco$1(b, -6, Y(-85), ...g === 1 ? [
			-24,
			Y(-94),
			-38,
			Y(-80)
		] : g === 2 ? [
			-18,
			Y(-102),
			-14,
			Y(-119)
		] : [
			-14,
			Y(-73),
			1,
			Y(-71)
		], -.4);
		b.line(0, Y(-88), 3, Y(-96), 3, "flesh", .2);
		cabeca$1(b, 4, Y(-101) + (g === 2 ? -2 : 1), t, p.calor);
		braco$1(b, 6, Y(-85), ...g === 1 ? [
			24,
			Y(-92),
			42,
			Y(-77)
		] : g === 2 ? [
			19,
			Y(-101),
			22,
			Y(-118)
		] : [
			16,
			Y(-74),
			5,
			Y(-69)
		], .3);
		if (!g) {
			b.rect(8, Y(-69), 2, 2, "fire");
			b.p(9, Y(-70), "hot");
		}
	}
	/** Salina ao amanhecer: tanques rasos, montes de sal e um moinho parado. */
	function salina(b) {
		for (let y = 0; y < 88; y++) for (let x = 0; x < 320; x++) {
			const n = Math.sin(x * .02 + Math.sin(y * .12) * 1.8) * Math.sin(y * .2 + x * .008), q = Math.hypot(x - 96, (y - 84) * 1.2);
			b.p(x, y, "aurora", -1.1 + y / 88 * 2.3 - Math.min(1.2, q / 190) + (n > .4 ? .7 : 0));
		}
		b.ell(96, 82, 17, 17, "hot");
		for (let y = 66; y < 84; y += 4) b.rect(78, y, 37, 1, "aurora", 1.8);
		for (const [x, h, w] of [
			[
				20,
				20,
				34
			],
			[
				58,
				12,
				24
			],
			[
				150,
				16,
				32
			],
			[
				196,
				25,
				42
			],
			[
				248,
				15,
				30
			],
			[
				300,
				24,
				40
			]
		]) for (let y = 0; y < h; y++) {
			const l = w * y / h;
			for (let i = -l; i <= l; i++) b.p(x + i, 86 - h + y, "sal", -.9 - i / w * 1.1 + (H(x + i >> 1, y, 5) > .85 ? .6 : 0));
		}
		b.poly([
			[268, 86],
			[272, 44],
			[286, 44],
			[291, 86]
		], "wood", (x, y) => -.2 + (y % 5 === 0 ? -.8 : 0) - (x - 278) * .06);
		b.poly([
			[269, 45],
			[289, 45],
			[279, 34]
		], "rust", -.4);
		for (let i = 0; i < 4; i++) {
			const a = .5 + i * 1.571, c = Math.cos(a), s = Math.sin(a);
			b.line(279, 46, 279 + c * 31, 46 + s * 31, 2, "wood", -.5);
			for (let q = 9; q < 30; q += 4) b.line(279 + c * q, 46 + s * q, 279 + c * q - s * 7, 46 + s * q + c * 7, 1, "cloth", .3);
			b.line(279 + c * 9 - s * 7, 46 + s * 9 + c * 7, 279 + c * 29 - s * 7, 46 + s * 29 + c * 7, 1, "wood", -.5);
		}
		for (let y = 85; y < 180; y++) for (let x = 0; x < 320; x++) {
			let a = 99, z = 99, m = 0;
			const gx = Math.floor(x / 24), gy = Math.floor(y / 13);
			for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
				const q = gx + i, r = gy + j, d = Math.hypot((q + .2 + H(q, r, 1) * .6) * 24 - x, ((r + .2 + H(q, r, 2) * .6) * 13 - y) * 1.8);
				if (d < a) {
					z = a;
					a = d;
					m = H(q, r, 3);
				} else if (d < z) z = d;
			}
			const raso = m > .84;
			b.p(x, y, raso ? "aurora" : "sal", z - a < 1.5 ? raso ? 1.2 : -1.5 : raso ? .2 + ((x * .3 + y * 2 | 0) % 7 === 0 ? 1 : 0) : -.75 + m * .5 + (z - a < 3.2 ? .5 : 0));
		}
		for (let y = 86; y < 128; y++) for (let i = -9 - (y - 86) * .35; i < 9 + (y - 86) * .35; i++) if (H(Math.round(i) >> 1, y, 9) > .25) b.tint(96 + i, y, .9 * (1 - (y - 86) / 44));
		for (let x = 8; x < 312; x++) {
			const k = (x - 8) % 61 / 61;
			b.p(x, 84 + Math.sin(k * 3.14) * 5, "wood", .6);
		}
		b.spr(214, 94, (q) => {
			q.poly([
				[-15, -13],
				[13, -13],
				[9, -4],
				[-11, -4]
			], "wood", (x, y) => .3 + (Math.round(y) % 4 === 0 ? -.9 : 0));
			q.poly([
				[-13, -13],
				[11, -13],
				[2, -22],
				[-5, -21]
			], "sal", (x) => .3 - x * .08);
			q.ell(-6, -3, 4, 4, "rust", .4);
			q.ell(-6, -3, 1.5, 1.5, "ink");
			q.line(10, -11, 24, -16, 2, "wood", .6);
		});
		b.line(34, 97, 42, 66, 1, "wood", .8);
		b.rect(37, 64, 11, 2, "wood", .4);
		for (const [x, y] of [
			[24, 98],
			[140, 93],
			[296, 99]
		]) b.spr(x, y, (q) => {
			for (let j = 0; j < 10; j++) for (let i = -j; i <= j; i++) q.p(i * 1.1, j - 10, "sal", .6 - i * .13);
		});
		b.shade(160, 87, 170, 4, -.5);
		for (const [x, h] of [
			[8, 20],
			[312, 24],
			[130, 12]
		]) b.spr(x, 98, (q) => {
			q.line(0, 0, 1, -h, 3, "wood", .2);
			q.ell(0, 0, 6, 2.5, "sal", .4);
		});
		return b;
	}
	// src/arte/cthulhu.js
	/** massas: [x, y, rx, ry, altura] ou cápsulas [x0, y0, x1, y1, r0, r1, 'c']; cortes: [x, y, rx, ry, fundo]. */
	function relevo(w, h, cx, cy, massas, cortes, o = {}) {
		const b = new Buf(w, h), A = new Float32Array(w * h), z = (x, y) => x < 0 || y < 0 || x >= w || y >= h ? 0 : A[y * w + x];
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			const X = x - cx, Y = y - cy;
			let v = 0;
			for (const m of massas) {
				let q = 0;
				if (m[6]) {
					const [a, c, d, e, r0, r1] = m, l = (d - a) ** 2 + (e - c) ** 2 || 1, u = Math.max(0, Math.min(1, ((X - a) * (d - a) + (Y - c) * (e - c)) / l)), r = r0 + (r1 - r0) * u, f = r * r - (X - a - (d - a) * u) ** 2 - (Y - c - (e - c) * u) ** 2;
					if (f > 0) q = Math.sqrt(f);
				} else {
					const f = 1 - ((X - m[0]) / m[2]) ** 2 - ((Y - m[1]) / m[3]) ** 2;
					if (f > 0) q = m[4] * Math.sqrt(f);
				}
				v += q ** 5;
			}
			v = v ** .2;
			if (v <= 0) continue;
			for (const [a, c, rx, ry, f] of cortes) {
				const d = 1 - ((X - a) / rx) ** 2 - ((Y - c) / ry) ** 2;
				if (d > 0) v -= f * d * d;
			}
			A[y * w + x] = Math.max(.05, v + (o.ruga ? o.ruga(X, Y) : 0));
		}
		for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
			if (!A[y * w + x]) continue;
			const dx = (z(x + 1, y) - z(x - 1, y)) / 2, dy = (z(x, y + 1) - z(x, y - 1)) / 2, n = 1 / Math.hypot(dx, dy, 1), luz = (dx * .5 + dy * .62 + .62) * n;
			const brilho = luz > .93 && H(x >> 1, y, 2) > .45 ? 1 : 0, poro = H(x >> 1, y >> 1, 5) > .94 ? -.6 : 0;
			if (-dx * n > .6 && dy * n < .45 && (!z(x + 1, y) || !z(x + 2, y) || !z(x + 3, y))) b.p(x, y, "contra", .9 - dx * n);
			else b.p(x, y, "kraken", -2.1 + luz * 2.9 + brilho + poro + (o.cor ? o.cor(x - cx, y - cy) : 0));
		}
		return b;
	}
	/** Copia um relevo para dentro de um sprite. */
	const carimba = (b, o, cx, cy) => {
		for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) {
			const m = o.m[y * o.w + x];
			if (!m) continue;
			const X = x - cx + b.ox, Y = y - cy + b.oy;
			if (X >= 0 && Y >= 0 && X < b.w && Y < b.h) {
				b.m[Y * b.w + X] = m;
				b.b[Y * b.w + X] = o.b[y * o.w + x];
			}
		}
	};
	/** Cola um desenho grande com contorno. corte: não desenha abaixo desta linha. */
	function cola(b, o, X, Y, corte = 999, claro = 0, falha = 0) {
		for (let y = 0; y < o.h; y++) {
			const y2 = y + Y;
			if (y2 < 0 || y2 >= Math.min(b.h, corte)) continue;
			for (let x = 0; x < o.w; x++) {
				const x2 = x + X;
				if (x2 < 0 || x2 >= b.w || falha && BAY[(y2 & 3) * 4 + (x2 & 3)] + .5 < falha) continue;
				const i = y * o.w + x, m = o.m[i];
				if (m) {
					b.m[y2 * b.w + x2] = m;
					b.b[y2 * b.w + x2] = o.b[i] + claro;
				} else if (x < o.w - 1 && o.m[i + 1] || x && o.m[i - 1] || o.m[i + o.w] || o.m[i - o.w]) b.p(x2, y2, "ink");
			}
		}
	}
	const craca = (b, x, y, r) => {
		b.ell(x, y, r, r * .85, "bone", -.5);
		b.p(x, y, "ink");
		if (r > 1.6) b.p(x - 1, y - 1, "bone", 1);
	};
	const LB = 210;
	const AB = 140;
	const CX = 100;
	const CY = 68;
	const OLHO = [
		[
			13,
			11,
			7,
			5
		],
		[
			25,
			4,
			4.5,
			3.4
		],
		[
			31,
			-6,
			3,
			2.2
		]
	];
	function cranio(fase) {
		const par = (x, y, ...r) => [[
			x,
			y,
			...r
		], [
			-x,
			y,
			...r
		]];
		const b = relevo(LB, AB, CX, CY, [
			[
				0,
				-22,
				37,
				36,
				34
			],
			[
				13,
				-33,
				27,
				25,
				34
			],
			[
				-17,
				-28,
				24,
				25,
				31
			],
			[
				2,
				-4,
				38,
				22,
				29
			],
			...par(16, 2, 21, 8, 37),
			...par(30, -3, 11, 9, 29),
			...par(22, 20, 14, 15, 27),
			[
				0,
				19,
				13,
				18,
				37
			],
			...par(33, 12, 8, 13, 19),
			[
				0,
				30,
				24,
				13,
				26
			]
		], [
			...par(13, 12, 10, 7, 15),
			...par(25, 5, 7, 5, 11),
			...par(31, -5, 5, 4, 8),
			[
				1,
				-30,
				4,
				26,
				6
			],
			[
				-25,
				-22,
				3,
				17,
				4
			],
			[
				27,
				-25,
				3,
				16,
				4
			],
			...par(5, 20, 2, 3.5, 7)
		], {
			ruga: (x, y) => Math.sin(x * .23 + Math.sin(y * .15) * 2.6) * Math.sin(y * .21 + x * .05) * 1.7 * (y < -2 ? 1 : .45) + (Math.abs(x) > 28 && y > 4 ? Math.sin(y * 1.35 - Math.abs(x) * .3) * 1.5 : 0) + (Math.abs(x) < 11 && y > -9 && y < 4 ? Math.sin(y * 1.5 + Math.abs(x) * .5) * 1 : 0),
			cor: (x, y) => (y > 14 ? .25 : 0) - (Math.sin(x * .13 + 2) * Math.sin(y * .16) > .55 ? .55 : 0)
		});
		const P = (x, y, m, c) => {
			const i = Math.round(CY + y) * LB + Math.round(CX + x);
			if (b.m[i]) b.p(CX + x, CY + y, m, c);
		};
		for (let i = 0; i < 13; i++) {
			const x = (H(i, 1) - .5) * 58, y = -48 + H(i, 2) * 36, r = 2 + H(i, 4) * 3.5;
			for (let q = 0; q < 6.28; q += .2) {
				P(x + Math.cos(q) * r, y + Math.sin(q) * r * .75, "kraken", .5);
				if (r > 3.5) P(x + Math.cos(q) * r * .4, y + Math.sin(q) * r * .3, "mar", .1);
			}
		}
		for (let i = 0; i < 34; i++) {
			const s = i % 2 ? 1 : -1, g = i % 3;
			const x = s * (g === 0 ? 30 + H(i, 6) * 8 : g === 1 ? 20 + H(i, 6) * 14 : 4 + H(i, 6) * 30), y = g === 0 ? -14 + H(i, 7) * 14 : g === 1 ? -4 + H(i, 7) * 4 : -50 + H(i, 7) * 14;
			if (b.m[Math.round(CY + y) * LB + Math.round(CX + x)]) craca(b, CX + x, CY + y, 1 + H(i, 8) * 1.4);
		}
		for (let i = 0; i < 24; i++) {
			const x = -32 + i * 2.8, y0 = -52 + Math.abs(x + 4) * .45, l = 5 + H(i, 9) * 17;
			for (let q = 0; q < l; q++) P(x + Math.sin(q * .35 + i) * 1.5, y0 + q, i % 3 ? "mar" : "cloth", -.7 + (q < 2 ? .6 : 0));
		}
		for (const [x, y, X, Y] of [[
			-24,
			-34,
			-45,
			-51
		], [
			-31,
			-17,
			-53,
			-24
		]]) {
			b.line(CX + x, CY + y, CX + X, CY + Y, 2, "wood", .3);
			b.line(CX + x, CY + y, CX + x + (X - x) * .3, CY + y + (Y - y) * .3, 2, "bone", -.2);
			b.ell(CX + x, CY + y, 2.5, 2, "rust", -.6);
			for (let q = 0; q < 13; q++) b.p(CX + X + 2 + Math.sin(q * .5) * 1.5, CY + Y + q, "oil", -.4);
		}
		b.poly([
			[104, 24],
			[113, 33],
			[138, 40],
			[156, 26],
			[160, 15],
			[112, 11]
		], "wood", (x, y) => .4 + (Math.round(y - x * .28 + 99) % 4 === 0 ? -1.3 : 0) - (y - CY + 50) * .05 + (H(x >> 2, y, 6) > .85 ? -.5 : 0));
		b.line(112, 11, 161, 15, 2, "wood", 1.2);
		b.line(156, 22, 180, 7, 3, "wood", .5);
		for (let i = 0; i < 5; i++) b.line(114 + i * 5, 33 + i * 1.4, 111 + i * 5, 41 + i * 2 + H(i, 3) * 5, 2, "wood", -.3);
		for (let i = 0; i < 3; i++) {
			b.rect(124 + i * 10, 21 + i, 5, 4, "ink");
			b.rect(124 + i * 10, 21 + i, 5, 1, "wood", 1.2);
		}
		b.line(122, 12, 115, 0, 3, "wood", .4);
		b.poly([
			[162, 17],
			[176, 9],
			[173, 26],
			[169, 21],
			[165, 33],
			[162, 26]
		], "cloth", (x) => .6 + (Math.round(x) % 4 === 0 ? -.8 : 0));
		b.line(150, 31, 150, 39, 1, "bronze", .5);
		b.rect(148, 39, 5, 7, "bronze", .4);
		b.rect(149, 40, 3, 5, "ember");
		for (let i = 0; i < 8; i++) b.line(112 + i * 4, 31 + i * .9, 112 + i * 4, 35 + i * .9 + H(i, 7) * 8, 1, "mar", -.3);
		if (fase > 1) {
			const corta = (ps) => {
				for (const g of [1, 0]) for (let i = 0; i + 1 < ps.length; i++) b.line(CX + ps[i][0], CY + ps[i][1], CX + ps[i + 1][0], CY + ps[i + 1][1], g ? 4 : 2, g ? "rust" : "ember", g ? -1 : 0);
			};
			corta([
				[-30, -31],
				[-21, -24],
				[-24, -14],
				[-13, -6]
			]);
			if (fase > 2) {
				corta([
					[4, -33],
					[12, -22],
					[8, -13],
					[19, -7]
				]);
				corta([
					[-12, -50],
					[-7, -40],
					[-12, -31]
				]);
			}
		}
		return b;
	}
	function busto() {
		const par = (x, y, ...r) => [[
			x,
			y,
			...r
		], [
			-x,
			y,
			...r
		]], b = relevo(212, 62, 106, 50, [
			...par(24, 20, 34, 31, 23),
			...par(62, 10, 33, 30, 28),
			...par(84, 16, 20, 30, 24),
			[
				0,
				6,
				30,
				42,
				25
			],
			...par(34, -10, 38, 9, 17)
		], [
			[
				0,
				14,
				5,
				34,
				9
			],
			...par(44, 4, 5, 22, 8),
			...par(20, -2, 14, 3, 5)
		], {
			ruga: (x, y) => Math.abs(x) < 40 && y > -8 ? Math.sin(y * .8 + Math.abs(x) * .16) * 1.1 : Math.sin(x * .5) * Math.sin(y * .7 + Math.round(x / 6) % 2 * 2) * .7,
			cor: (x) => -.5 + (Math.abs(x) < 26 ? .25 : 0)
		});
		for (const s of [-1, 1]) for (let i = 0; i < 4; i++) b.poly([
			[106 + s * (56 + i * 10), 31 + i * 4],
			[106 + s * (62 + i * 10), 33 + i * 4],
			[106 + s * (63 + i * 11), 18 + i * 5]
		], "bone", -.5 - i * .1);
		for (let i = 0; i < 22; i++) {
			const x = 106 + (H(i, 31) - .5) * 170, y = 30 + H(i, 32) * 24;
			if (b.m[Math.round(y) * 212 + Math.round(x)]) craca(b, x, y, 1 + H(i, 33));
		}
		return b;
	}
	const par4 = (p) => p.flatMap(([x, y, a, l, w]) => {
		const jx = x + Math.cos(a) * l * .5, jy = y + Math.sin(a) * l * .5, c = a + .3 * Math.sign(Math.cos(a) || 1), ex = jx + Math.cos(c) * l * .5, ey = jy + Math.sin(c) * l * .5;
		return [
			[
				x,
				y,
				jx,
				jy,
				w,
				w * .78,
				"c"
			],
			[
				jx,
				jy,
				ex,
				ey,
				w * .8,
				w * .55,
				"c"
			],
			[
				jx,
				jy,
				w * 1.05,
				w * .95,
				w * 1.15
			]
		];
	});
	const PALMAS = [[
		[
			-11,
			-19,
			2.15,
			25,
			4.2
		],
		[
			-4,
			-15,
			1.72,
			31,
			4.2
		],
		[
			4,
			-15,
			1.4,
			31,
			4.2
		],
		[
			11,
			-18,
			1,
			26,
			4
		],
		[
			15,
			-25,
			.35,
			15,
			4
		]
	], [
		[
			-12,
			-9,
			2.85,
			25,
			4.4
		],
		[
			-7,
			-7,
			2.2,
			24,
			4.4
		],
		[
			3,
			-6,
			1.3,
			22,
			4.4
		],
		[
			12,
			-8,
			.55,
			24,
			4.3
		],
		[
			14,
			-14,
			-.15,
			16,
			4
		]
	]];
	function mao(pose) {
		if (pose === 2) {
			const b = relevo(80, 70, 40, 46, [
				[
					0,
					-16,
					17,
					14,
					15
				],
				...[
					-11,
					-4,
					4,
					11
				].map((x) => [
					x,
					-9,
					5.5,
					8,
					17
				]),
				[
					-13,
					-18,
					2,
					-13,
					5,
					4,
					"c"
				]
			], [], { ruga: (x, y) => Math.sin(x * .7) * Math.sin(y * .6) * .5 });
			for (const x of [
				-10,
				-3,
				5,
				12
			]) b.poly([
				[38 + x, 43],
				[42 + x, 43],
				[39 + x, 52]
			], "bone", .4);
			return b;
		}
		const D = PALMAS[pose], y0 = pose ? -14 : -24, b = relevo(100, 84, 50, 46, [
			[
				0,
				y0,
				17,
				11,
				13
			],
			[
				-5,
				y0 - 2,
				11,
				9,
				14
			],
			[
				6,
				y0 + 1,
				10,
				8,
				13
			],
			[
				0,
				y0 - 14,
				0,
				y0 - 6,
				9,
				10,
				"c"
			],
			...par4(D)
		], [
			[
				-7,
				y0 + 2,
				2,
				8,
				3
			],
			[
				0,
				y0 + 2,
				2,
				8,
				3
			],
			[
				7,
				y0 + 2,
				2,
				8,
				3
			]
		], { ruga: (x, y) => Math.sin(x * .6 + y * .2) * Math.sin(y * .7) * .5 });
		const pts = D.map(([x, y, a, l]) => {
			const c = a + .3 * Math.sign(Math.cos(a) || 1);
			return [
				x + Math.cos(a) * l * .5 + Math.cos(c) * l * .5,
				y + Math.sin(a) * l * .5 + Math.sin(c) * l * .5,
				c,
				x + Math.cos(a) * l * .45,
				y + Math.sin(a) * l * .45
			];
		});
		for (let i = 0; i < 3; i++) {
			const a = pts[i], c = pts[i + 1], t = new Buf(100, 84);
			t.poly([
				[50 + D[i][0], 46 + D[i][1]],
				[50 + a[3], 46 + a[4]],
				[50 + (a[3] + c[3]) / 2, 43 + (a[4] + c[4]) / 2],
				[50 + c[3], 46 + c[4]],
				[50 + D[i + 1][0], 46 + D[i + 1][1]]
			], "contra", (x, y) => (x + y) % 5 === 0 ? -.8 : 0);
			for (let k = 0; k < t.m.length; k++) if (t.m[k] && !b.m[k]) {
				b.m[k] = t.m[k];
				b.b[k] = t.b[k];
			}
		}
		for (const [x, y, c] of pts) {
			const X = 50 + x, Y = 46 + y, q = c + .28, g = (d, o) => [X + Math.cos(c) * d - Math.sin(c) * o, Y + Math.sin(c) * d + Math.cos(c) * o];
			b.poly([
				g(-2, -3),
				[X + Math.cos(q) * 13, Y + Math.sin(q) * 13],
				g(-2, 3)
			], "bone", (x, y) => .5 - ((x - X) * -Math.sin(c) + (y - Y) * Math.cos(c)) * .3);
			b.p(...g(0, -1), "bone", 2);
		}
		for (const [x, y] of [
			[-9, -4],
			[4, -6],
			[9, 1]
		]) craca(b, 50 + x, 46 + y0 + y, 1.8);
		return b;
	}
	let PRONTO;
	const pronto = () => PRONTO ??= {
		cranio: [
			cranio(1),
			cranio(2),
			cranio(3)
		],
		busto: busto(),
		maos: [
			mao(0),
			mao(1),
			mao(2)
		]
	};
	/** Tentáculo roliço, com ventosas do lado de dentro. pts(u) devolve a posição, u de 0 a 1. */
	function tentaculo(b, pts, r0, r1, p = {}) {
		const n = p.n || 52, corte = p.corte ?? 999, m = p.m || "kraken", raio = (i) => r0 + (r1 - r0) * Math.pow(i / n, .85);
		for (const c of [1, 0]) for (let i = 0; i <= n; i++) {
			const [x, y] = pts(i / n), r = raio(i) + c, R = r * r + .3;
			for (let j = -Math.ceil(r); j <= r; j++) for (let k = -Math.ceil(r); k <= r; k++) {
				if (k * k + j * j > R || y + j >= corte) continue;
				if (c) {
					b.p(x + k, y + j, "ink");
					continue;
				}
				const nx = k / (r + .5), ny = j / (r + .5), luz = -nx * .5 - ny * .62 + .62 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny));
				nx > .72 && r > 3 ? b.p(x + k, y + j, m === "kraken" ? "contra" : m, .9) : b.p(x + k, y + j, m, -1.7 + luz * 2.7 + (i % 5 === 0 ? -.55 : i % 5 === 1 ? .25 : 0) + (p.claro || 0));
			}
		}
		const s = p.lado || 1;
		for (let i = 3; i < n - 2; i += r0 > 6 ? 4 : 3) {
			const [x, y] = pts(i / n), [X, Y] = pts((i + 1) / n), r = raio(i), d = Math.hypot(X - x, Y - y) || 1, vx = x - (Y - y) / d * r * .6 * s, vy = y + (X - x) / d * r * .6 * s;
			if (vy >= corte - 1 || r < 1.5) continue;
			if (r > 4.5) {
				for (const [k, j] of [
					[-1, 0],
					[1, 0],
					[0, -1],
					[0, 1]
				]) b.p(vx + k, vy + j, "bone", j < 0 || k < 0 ? .1 : -.7);
				b.p(vx, vy, "rust", -.4);
			} else b.p(vx, vy, "bone", -.1);
		}
	}
	/** Asas de osso e membrana, com veias, rasgos e ganchos. abre: 0 a 1 */
	function asas(b, X, Y, t, abre, corte = 87) {
		const bate = Math.sin(t * .9) * 3;
		for (const s of [-1, 1]) {
			const raiz = [X + s * 34, Y + 34], cot = [X + s * (58 + abre * 34), Y - 6 - abre * 26 + bate], pontas = [
				[98 + abre * 78, -24 - abre * 6],
				[96 + abre * 74, 10],
				[84 + abre * 60, 34],
				[64 + abre * 36, 54]
			].map(([x, y], i) => [X + s * x, Y + y + bate * (1 - i * .2)]), meio = (a, c, f) => [(a[0] + c[0]) / 2 - s * f, (a[1] + c[1]) / 2 - f * .4];
			const dentro = (x, y) => Math.atan2(y - cot[1], (x - cot[0]) * s);
			b.poly([
				raiz,
				cot,
				pontas[0],
				meio(pontas[0], pontas[1], 13),
				pontas[1],
				meio(pontas[1], pontas[2], 12),
				pontas[2],
				meio(pontas[2], pontas[3], 10),
				pontas[3]
			].map(([x, y]) => [x, Math.min(corte, y)]), "rust", (x, y) => {
				const a = dentro(x, y), d = Math.hypot(x - cot[0], y - cot[1]);
				return -.75 + d * .014 - (Math.abs(Math.sin(a * 13 + Math.sin(d * .12) * .5)) < .16 ? .9 : 0) - (Math.abs(Math.sin(d * .17 + a * 3)) < .09 ? .6 : 0) + (H(x >> 2, y >> 2, 3) > .88 ? -.4 : 0);
			});
			for (let i = 0; i < 7; i++) {
				const a = .1 + H(i, 51) * 1.5, d = 26 + H(i, 52) * 36, x = cot[0] + s * Math.cos(a) * d, y = cot[1] + Math.sin(a) * d;
				if (y < corte - 6 && y > 2) b.poly([
					[x - 2, y - 4],
					[x + 2, y - 1],
					[x + 1, y + 6],
					[x - 3, y + 2]
				], "abismo", 1.2);
			}
			for (const q of pontas) {
				tentaculo(b, (u) => [cot[0] + (q[0] - cot[0]) * u, cot[1] + (q[1] - cot[1]) * u - Math.sin(u * 3.14) * 4], 2.6, 1, {
					corte,
					n: 44
				});
				if (q[1] < corte - 4) b.line(q[0], q[1], q[0] + s * 3, q[1] + 5, 2, "bone", .2);
			}
			tentaculo(b, (u) => [raiz[0] + (cot[0] - raiz[0]) * u, raiz[1] + (cot[1] - raiz[1]) * u], 7, 4, {
				corte,
				n: 40
			});
			b.poly([
				[cot[0] - 3, cot[1]],
				[cot[0] + 3, cot[1]],
				[cot[0] + s * 6, cot[1] - 13]
			], "bone", .3);
		}
	}
	/** Peito e ombros, com correntes de navio e uma âncora. */
	function tronco(b, X, dy, corte = 88) {
		cola(b, pronto().busto, Math.round(X) - 106, Math.round(39 + dy), corte);
		for (const [a, c, h, f] of [
			[
				-74,
				2,
				72,
				13
			],
			[
				-4,
				80,
				70,
				14
			],
			[
				-60,
				52,
				66,
				20
			]
		]) for (let i = 0; i <= 64; i++) {
			const x = X + a + (c - a) * i / 64, y = h + dy + Math.sin(i / 64 * 3.14) * f;
			if (y < corte - 2) {
				const elo = i % 4;
				b.p(x, y - (elo === 1 ? 1 : 0), "rust", elo === 3 ? -1 : .9);
				b.p(x, y + 1, elo === 3 ? "ink" : "rust", -.5);
			}
		}
	}
	/** Cabeça. X, Y: centro do crânio. p: {fase, olhos: 0 a 1, claro, falha, corte, mira, espalha, soltos} */
	function cabeca(b, X, Y, t, p) {
		const corte = p.corte ?? 999, E = p.espalha || 0, claro = p.claro || 0, sopro = Math.sin(t * 1.4) * .15;
		cola(b, pronto().cranio[(p.fase || 1) - 1], Math.round(X) - CX, Math.round(Y) - CY, corte, sopro + claro, p.falha || 0);
		if (p.falha > .6) return;
		const A = p.olhos ?? 1;
		for (const s of [-1, 1]) OLHO.forEach(([x, y, rx, ry], i) => {
			const a = Math.max(0, Math.min(1, A * 3 - i * .7)) * (Math.sin(t * .8 + i * 2 + s) > .985 ? .15 : 1), mira = (p.mira || 0) * rx * .28;
			for (let k = -Math.round(rx); k <= rx; k++) {
				const u = -k * s / rx, topo = -ry * (.95 - .75 * (u + 1) / 2), baixo = ry * Math.sqrt(Math.max(0, 1 - u * u)) * .9, meio = (topo + baixo) / 2;
				for (let j = Math.floor(topo) - 1; j <= Math.ceil(baixo) + 1; j++) {
					const aberto = j >= meio + (topo - meio) * a && j <= meio + (baixo - meio) * a && a > .12, d = Math.abs(k - mira);
					if (!aberto) {
						b.p(X + s * x + k, Y + y + j, "ink");
						continue;
					}
					b.p(X + s * x + k, Y + y + j, d < (i ? .6 : 1) ? "ink" : d < rx * .34 ? "hot" : d < rx * .62 ? "fire" : "ember");
				}
			}
			if (a > .3) for (let k = -Math.round(rx) + 1; k < rx; k++) b.p(X + s * x + k, Y + y + Math.ceil(ry * Math.sqrt(1 - (k / rx) ** 2) * .9) + 2, "kraken", 1.1);
		});
		const ab = .35 + E * .65 + Math.max(0, Math.sin(t * .6)) * .2;
		for (let j = -6; j <= 8; j++) for (let k = -10; k <= 10; k++) if ((k / 10) ** 2 + (j / 8) ** 2 < 1 && Y + 33 + j < corte + 20) b.p(X + k, Y + 33 + j, j > 1 && Math.abs(k) < 5 ? "ember" : "ink");
		b.poly([
			[X - 6, Y + 27],
			[X + 6, Y + 27],
			[X, Y + 36 - ab * 2]
		], "bone", (x) => -.2 - (x - X) * .12);
		b.poly([
			[X - 5, Y + 42 + ab * 3],
			[X + 5, Y + 42 + ab * 3],
			[X, Y + 36 + ab * 4]
		], "bone", -.9);
		const fio = (k, L, r, f, c, y1) => {
			const x0 = X + k * 25, y0 = Y + 25 + y1 - k * k * 5, s = k < 0 ? -1 : 1;
			tentaculo(b, (u) => {
				const c2 = Math.max(0, u - .72) * 3.6;
				return [x0 + k * (15 + E * 52) * u + Math.sin(u * 4.6 - t * 1.6 + f) * 6.5 * u + s * Math.sin(c2 * 2.2) * 5, y0 + L * u * (1 - E * .4) - (1 - Math.cos(c2 * 1.9)) * 5];
			}, r, .9, {
				n: 40,
				corte: p.soltos ? 999 : corte,
				lado: s,
				claro: c + claro
			});
		};
		const T = 1 + E * .25;
		for (let i = 0; i < 7; i++) fio((i - 3) / 2.9, (40 - Math.abs(i - 3) * 2) * T, 1.8, i * 2.3, -.8, 3);
		for (const i of [
			0,
			5,
			1,
			4,
			2,
			3
		]) fio((i - 2.5) / 2.6, (42 - Math.abs(i - 2.5) * 4) * T, 3.6, i * 1.9 + 1, -.35, 1);
		for (const i of [
			0,
			4,
			1,
			3
		]) fio((i - 2) / 2.2, (37 - Math.abs(i - 2) * 3) * T, 5.2, i * 1.3, .1, 0);
	}
	/** pose: 0 pendente, 1 cravada no cais, 2 fechada em punho */
	const garra = (pose) => (b) => carimba(b, pronto().maos[pose], pose === 2 ? 40 : 50, 46);
	/** Braço de dois trechos, com músculo, tendões e espinhos. */
	function membro(b, pts, r0, r1, corte = 999) {
		const at = (k) => {
			const u = k * (pts.length - 1), i = Math.min(pts.length - 2, u | 0), f = u - i;
			return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * f, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * f];
		}, N = 80, raio = (i) => (r0 + (r1 - r0) * i / N) * (1 + .16 * Math.sin(i / N * 12.56 - .6));
		for (const c of [1, 0]) for (let i = 0; i <= N; i++) {
			const [x, y] = at(i / N), r = raio(i) + c, lim = i < N * .45 ? 87 : corte;
			for (let j = -Math.ceil(r); j <= r; j++) for (let k = -Math.ceil(r); k <= r; k++) {
				if (k * k + j * j > r * r || y + j >= lim) continue;
				if (c) {
					b.p(x + k, y + j, "ink");
					continue;
				}
				const nx = k / (r + .5), ny = j / (r + .5), luz = -nx * .62 - ny * .4 + .6 * Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), X = Math.round(x + k), Y = Math.round(y + j);
				nx > .78 ? b.p(X, Y, "contra", 1) : b.p(X, Y, "kraken", -2 + luz * 2.8 - (Math.abs(Math.sin(nx * 4.5 + i * .05)) < .14 ? .6 : 0) + (H(X >> 1, Y >> 1, 2) > .93 ? .6 : 0));
			}
		}
		const [cx, cy] = pts[1];
		if (cy < 80) {
			b.ell(cx, cy, r1 * .8, r1 * .7, "kraken", .2);
			for (const d of [
				-5,
				0,
				5
			]) b.poly([
				[cx + d - 2, cy - r0 + 3],
				[cx + d + 2, cy - r0 + 3],
				[cx + d * 1.5, cy - r0 - 7]
			], "bone", -.1);
		}
		for (let i = 12; i < N; i += 11) {
			const [x, y] = at(i / N), r = raio(i);
			if (y < 76) craca(b, x - r * .3, y, 1.5);
			for (let q = 0; q < 4 + H(i, 7) * 8 && y + q < 84; q++) b.p(x + r * .4 + Math.sin(q * .5 + i), y + q, "mar", -.5);
		}
	}
	// src/arte/hud.js
	const rain = (g, t, n, w, h, cor = ["#2b6a7088", "#68a08c99"]) => {
		for (let i = 0; i < n; i++) {
			const sp = 150 + H(i, 1) * 80, y = (H(i, 2) * h + t * sp) % (h + 12) - 6, x = (H(i, 3) * w - y * .25 + w) % w | 0;
			g.fillStyle = i % 3 ? cor[0] : cor[1];
			g.fillRect(x, y | 0, 1, 3);
			g.fillRect(x - 1, (y | 0) + 3, 1, 2);
		}
	};
	const poeira = (g, t) => {
		for (let i = 0; i < 26; i++) {
			const x = (H(i, 3) * 320 + Math.sin(t * .4 + i) * 9 + t * (2 + H(i, 5) * 3)) % 320 | 0, y = H(i, 4) * 150 + Math.sin(t * .3 + i * 2) * 7 + 20 | 0;
			g.fillStyle = i % 3 ? "#8a806255" : "#dcb95a66";
			g.fillRect(x, y, 1, 1);
		}
	};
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
	const ancora = (q) => {
		q.line(0, -4, 5, -30, 3, "rust", .3);
		q.line(-3, -25, 12, -22, 2, "rust", .6);
		q.line(0, -4, -12, -11, 3, "rust", .2);
		q.line(0, -4, 13, -5, 3, "rust", 0);
		q.ell(6, -32, 3, 3, "rust", .8);
		q.ell(6, -32, 1, 1, "ink");
	};
	/** Nave da Sineira. profana: a segunda metade da luta, com os vitrais em sangue e a coisa que mora no sino no lugar dos santos. */
	function nave(profana) {
		const b = new Buf(320, 180), V = profana ? [
			"sangue",
			"sangue",
			"sangue",
			"rust",
			"sangue"
		] : [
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
			if (!profana) {
				for (let a = 0; a < 6.28; a += .1) b.p(x + Math.cos(a) * 5, 35 + Math.sin(a) * 5, "oil", 1.3);
				b.ell(x, 35, 2.5, 3, "nacar", 1);
				b.poly([
					[x - 3, 38],
					[x + 3, 38],
					[x + 6, 66],
					[x - 6, 66]
				], k % 2 ? "aurora" : "cloth", .7);
			} else {
				for (let j = 0; j < 9; j++) {
					const z = -2.6 + j * .65;
					b.line(x + Math.cos(z) * 5, 35 + Math.sin(z) * 5, x + Math.cos(z) * 9, 35 + Math.sin(z) * 9 - 1, 1, "ink");
				}
				b.poly([
					[x - 2, 24],
					[x + 2, 24],
					[x + 4, 30],
					[x + 7, 40],
					[x + 9, 66],
					[x - 9, 66],
					[x - 7, 40],
					[x - 4, 30]
				], "ink");
				b.line(x - 4, 30, x - 9, 22, 1, "ink");
				b.line(x + 4, 30, x + 9, 22, 1, "ink");
				b.p(x - 2, 33, "hot");
				b.p(x + 2, 33, "hot");
				b.p(x - 2, 34, "sangue", 3);
				b.p(x + 2, 34, "sangue", 3);
				for (let y = 36; y < 44; y++) if (H(y, k) > .4) b.p(x - 2 + (y & 1) * 4, y, "sangue", 2.5);
				b.line(x - 3, 40, x, 46, 1, "sangue", 1.5);
				b.line(x + 3, 40, x, 46, 1, "sangue", 1.5);
				for (let y = 46; y < 66; y += 3) b.rect(x - 6 + (y % 6 ? 1 : 0), y, 12 - (y % 6 ? 2 : 0), 1, "sangue", .4);
			}
			b.rect(x, 9, 1, 63, "ink");
			for (const y of [
				28,
				44,
				60
			]) b.rect(x - 13, y, 27, 1, "ink");
			for (let y = 78; y < 112; y++) for (let i = -12; i < 13; i++) if ((i + 12) % 13 && y % 9) {
				const X = x + i * (1 + (y - 78) * .012) + (y - 78) * (x < 160 ? .5 : -.5);
				if (profana) b.p(X, y, "sangue", 1.6 - (y - 78) * .04);
				else b.tint(X, y, .55 - (y - 78) * .013);
			}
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
	/** Cais final. volta: 0 é a noite com o mar seco; 1 é o amanhecer com o mar de volta. */
	function caisFinal(b, volta, semFarol) {
		const ceu = volta ? "aurora" : "abismo";
		for (let y = 0; y < 72; y++) for (let x = 0; x < 320; x++) {
			const dx = x - 175, dy = (y - 34) * 1.9, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = volta ? Math.sin(x * .025 + Math.sin(y * .15) * 1.5) * Math.sin(y * .23) : Math.sin(a * 3 + r * .055) + Math.sin(a * 7 - r * .09) * .35;
			b.p(x, y, ceu, (volta ? -.2 + y / 72 * 2.6 : .7 - r / 260 + y / 72 * .5) + (n > .55 ? .8 : n < -.6 ? -.7 : 0));
		}
		if (volta) {
			b.ell(96, 70, 17, 17, "hot");
			for (let y = 56; y < 70; y += 4) b.rect(79, y, 35, 1, "aurora", 2);
		}
		for (let y = 68; y < 92; y++) for (let x = 0; x < 320; x++) {
			const s = Math.sin(x * .07 + y * 1.1) + Math.sin(x * .03 - y * .7), sol = volta && Math.abs(x - 96) < 8 + (y - 68) * .7 && (x + y * 3) % 5 < 3;
			b.p(x, y, sol ? "hot" : volta ? "water" : s > 1.4 ? "water" : "mud", volta ? .8 + (s > 1 ? 1.4 : 0) - (y - 68) * .03 : s > 1.4 ? .7 : -.4 + (y - 68) * .03 + (H(x >> 1, y, 3) - .5));
		}
		if (!volta) for (const [x, s, q] of [
			[
				42,
				9,
				1
			],
			[
				112,
				6,
				-1
			],
			[
				226,
				7,
				1
			],
			[
				262,
				11,
				-1
			]
		]) {
			for (let i = -s; i <= s; i++) b.line(x + i, 79 - s * .3 + Math.abs(i) * .1, x + i * .7, 80, 1, "wood", -.4);
			b.line(x, 79, x + q * 4, 79 - s * 1.7, 1, "wood", -.2);
			for (let i = -2; i < 3; i++) b.line(x + i * 3, 78, x + i * 3.6, 73, 1, "wood", -.3);
		}
		if (semFarol) {
			b.poly([
				[283, 90],
				[284, 74],
				[289, 78],
				[293, 70],
				[299, 77],
				[305, 72],
				[306, 90]
			], "stone", (x) => 1.1 - (x - 284) * .12);
			for (let i = 0; i < 12; i++) b.ell(276 + H(i, 41) * 38, 88 + H(i, 42) * 5, 2, 1.5, i % 3 ? "stone" : "rust", .5);
		} else {
			b.poly([
				[283, 90],
				[287, 27],
				[301, 27],
				[306, 90]
			], "stone", (x, y) => 1.2 - (x - 284) * .12 + (y % 6 === 0 ? -.7 : 0));
			for (const y of [38, 64]) for (let q = 0; q < 8; q++) for (let x = 284 - (y - 27) * .03; x < 304; x++) b.p(x, y + q, "rust", 1.1 - (x - 284) * .12);
			b.rect(283, 25, 23, 3, "bronze", .8);
			b.rect(288, 13, 13, 12, "ink");
			for (const x of [
				287,
				294,
				301
			]) b.rect(x, 12, 1, 13, "bronze", 1);
			b.poly([
				[285, 13],
				[304, 13],
				[295, 4]
			], "rust", .6);
			b.line(295, 4, 295, 0, 1, "bronze", 1);
			b.rect(293, 52, 4, 6, "ink");
			b.rect(291, 78, 7, 12, "wood", -.4);
		}
		for (let y = 88; y < 180; y++) for (let x = 0; x < 320; x++) {
			const d = (y - 88) / 92, h = y < 97 ? 9 : y < 109 ? 12 : y < 124 ? 15 : y < 142 ? 18 : y < 163 ? 21 : 24, y0 = y < 97 ? 88 : y < 109 ? 97 : y < 124 ? 109 : y < 142 ? 124 : y < 163 ? 142 : 163, l = h * 2.1, q = Math.floor((x + y0 * 7) / l), i = (x + y0 * 7) % l, j = y - y0, junta = j === 0 || i < 1, m = H(q, y0), lasca = H(x >> 1, y >> 1, 6) > .965, poca = Math.sin(x * .045 + y0) + Math.sin(x * .019 + y * .2) > 1.55;
			b.p(x, y, poca ? "water" : "cobble", junta ? -1.4 : poca ? .5 + (y % 3 === 0 ? .7 : 0) : (m - .5) * .9 + (j === 1 || i < 2 ? .6 : 0) - (lasca ? 1.1 : 0) + d * .1);
		}
		for (let x = 0; x < 320; x++) {
			const f = H(x >> 3, 2) * 3;
			b.rect(x, 86 + f * .5, 1, 4, "stone", 1.2 - (x % 23 === 0 ? 1.6 : 0));
			if (H(x, 9) > .6) b.rect(x, 90, 1, H(x, 4) * 5, "water", .1);
		}
		for (const x of [
			20,
			98,
			208
		]) b.spr(x, 97, (q) => {
			q.rect(-4, -10, 9, 10, "rust", .2);
			q.ell(0, -11, 6, 2.5, "rust", .9);
			q.chain([
				[4, -5],
				[16, -1],
				[27, -3]
			], "stone");
		});
		b.shade(294, 91, 20, 4, -1);
		return b;
	}
	// src/desenhoArena.ts
	const fundoArena = nave();
	nave(true);
	const anel = (b, x, y, r, m, falha, t = 0) => {
		for (let a = 0, n = Math.ceil(r * 5); a < n; a++) {
			const z = a / n * 6.283;
			if (H(a, Math.floor(t * 8)) > falha) b.p(x + Math.cos(z) * r, y + Math.sin(z) * r / 1.8, m);
		}
	};
	// src/desenhoNaufragador.ts
	const fundoCemiterio = cemiterio();
	// src/desenhoAguadeiro.ts
	const fundoCisterna = cisterna(new Buf(320, 180));
	// src/desenhoSalina.ts
	const fundoSalina = salina(new Buf(320, 180));
	/** Grãos de sal no ar: mostram a direção do vento. ox, oy: quanto o vento já andou. */
	function graos(g, ox, oy, a, n) {
		const c = Math.cos(a), s = Math.sin(a) / 1.8, m = (v, t) => (v % t + t) % t;
		for (let i = 0; i < n; i++) {
			const v = .7 + H(i, 3) * .8, x = m(H(i, 1) * 340 + ox * v, 340) - 10, y = m(H(i, 2) * 180 + oy * v, 180);
			g.fillStyle = i % 4 ? "#fff8e6cc" : "#39475a99";
			for (let k = 0; k < (i % 3 ? 4 : 7); k++) g.fillRect(Math.round(x - c * k), Math.round(y - s * k), 1, 1);
		}
	}
	// src/desenhoCthulhu.ts
	const fundoCthulhu = caisFinal(new Buf(320, 180), 0);
	caisFinal(new Buf(320, 180), 0, true);
	caisFinal(new Buf(320, 180), 1, true);
	const ALTO = {
		x: 160,
		y: 52
	};
	const braco = (b, casa, x, y) => membro(b, [
		[160 + casa * 66, 98],
		[x + casa * 14 + (160 + casa * 66 - x) * .45, Math.min(56, y - 32)],
		[x, y]
	], 11, 8);
	typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
	const em = (x, y) => [240 - x, 150 + y];
	const luz = (x, y, r, f) => [
		...em(x, y),
		r,
		f
	];
	const pulso = (k) => Math.exp(-k * 2.4);
	const CHEFES = {
		2: {
			artigo: "A",
			nome: "SINEIRA",
			titulo: "A última voz do porto",
			texto: "Tocou o sino até o mar ir embora, e o sino a engoliu. Cega, ainda responde a cada som.",
			closes: [[6, -18], [-2, -100]],
			sons: [
				"onda",
				"ouviu",
				"sino"
			],
			chuva: 0,
			ar: poeira,
			fundo: fundoArena,
			corpo: (q, t) => sineira(q, t),
			luz: (p, k, t) => ({
				base: p < 2 ? .02 : .16 + pulso(k) * .3,
				luzes: p === 0 ? [luz(6, -16, 46, .35 + pulso(k % .8) * .4)] : p === 1 ? [luz(10, -104, 50, Math.min(.75, k))] : [luz(4, -60, 125, .62 + pulso(k) * .4), luz(10, -20, 40, .3 + Math.sin(t * 3) * .05)]
			}),
			chao: (b, t, p, k) => {
				if (p === 2) for (const a of [
					0,
					.5,
					1
				]) {
					const r = (k - a) * 70;
					if (r > 4 && r < 190) anel(b, 240, 150, r, "fire", .3 + r / 270, t);
				}
			}
		},
		3: {
			artigo: "O",
			nome: "NAUFRAGADOR",
			titulo: "A luz que mente",
			texto: "Acendia um farol falso para atrair navios. Na última noite, quem encalhou foi ele.",
			closes: [[45, -86], [8, -80]],
			sons: [
				"corrente",
				"aviso",
				"clarao"
			],
			chuva: 60,
			fundo: fundoCemiterio,
			corpo: (q, t) => naufragador(q, t, {
				cab: [45 + Math.sin(t * 1.3) * 2, -86],
				luz: "eye"
			}),
			luz: (p, k, t) => ({
				base: p < 2 ? 0 : .12 + pulso(k) * .5,
				luzes: p === 0 ? [luz(45, -86, 30 + Math.sin(t * 5) * 3, .85)] : p === 1 ? [luz(16, -82, 46, Math.min(.8, k * .9))] : [luz(45, -86, 66, .7), luz(0, -62, 110, .5 + pulso(k) * .4)],
				feixe: p === 2 ? {
					x: 195,
					y: 150,
					a: Math.PI - .05 + Math.sin(k * .7) * .25,
					w: .3,
					f: .55
				} : void 0
			})
		},
		4: {
			artigo: "O",
			nome: "AGUADEIRO",
			titulo: "O que carrega o mar",
			texto: "Quando a água partiu, guardou nas costas o que pôde. Sente cada passo dado nela.",
			closes: [[44, -10], [40, -62]],
			sons: [
				"agua",
				"aviso",
				"pancada"
			],
			chuva: 10,
			fundo: fundoCisterna,
			corpo: (q, t) => aguadeiro(q, t, {
				viga: -1.45,
				furos: 1
			}),
			luz: (p, k, t) => ({
				base: p < 2 ? .02 : .15 + pulso(k) * .25,
				luzes: p === 0 ? [luz(48, -4, 48, .6 + Math.sin(t * 6) * .06)] : p === 1 ? [luz(48, -44 - Math.min(20, k * 24), 46, Math.min(.85, k * 1.2))] : [
					luz(40, -58, 70, .5),
					luz(-6, -66, 115, .55 + pulso(k) * .35),
					luz(50, 0, 60, .35)
				]
			}),
			chao: (b, t) => {
				pedra(b, 70, 112, 26);
				pedra(b, 150, 104, 20);
				for (let i = 0; i < 3; i++) {
					const r = (t * 16 + i * 15) % 45;
					anel(b, 188, 150, 2 + r, "eye", .15 + r / 55, t);
				}
			}
		},
		5: {
			artigo: "A",
			nome: "VIÚVA DO SAL",
			titulo: "A que ainda espera",
			texto: "Esperou na salina até o sal cobri-la. Reconhece no vento o cheiro de qualquer lanterna.",
			x: 262,
			closes: [[6, -70], [2, -98]],
			sons: [
				"vento",
				"pranto",
				"cristal"
			],
			chuva: 0,
			claro: .7,
			fundo: fundoSalina,
			corpo: (q, t) => viuva(q, t, { vento: -.9 + Math.sin(t * .8) * .1 }),
			luz: (p, k) => ({
				base: p < 2 ? .1 + Math.min(.2, k * .14) : .4 + pulso(k) * .3,
				luzes: p === 0 ? [[
					254,
					80,
					44,
					.4
				]] : p === 1 ? [[
					256,
					50,
					50,
					.45
				]] : [[
					262,
					90,
					110,
					.36
				]]
			}),
			ar: (g, t) => graos(g, t * 110, t * 12, .1, 80)
		},
		6: {
			artigo: "",
			nome: "CTHULHU",
			titulo: "O que sonhava no fundo",
			texto: "O mar nunca foi água: era a tranca. O porto secou, e ele abriu os olhos.",
			closes: [
				[84, 124],
				[250, 92],
				[160, 78],
				[160, 59]
			],
			sons: [
				"vento",
				"pancada",
				"pranto",
				"aviso",
				"rugido"
			],
			chuva: 130,
			fundo: fundoCthulhu,
			cena: (b, t, p, k) => {
				const sobe = p === 4 ? Math.max(0, 1 - k * 1.6) ** 2 * 50 : 0, abre = p === 4 ? Math.min(1, Math.max(0, k - .3) * 1.2) : .3;
				if (p > 0) {
					asas(b, 160, 44 + sobe, t, abre);
					tronco(b, 160, sobe);
					cabeca(b, ALTO.x, ALTO.y + sobe, t, {
						fase: 1,
						olhos: p < 3 ? 0 : p === 3 ? Math.max(0, k - .5) * 1.3 : 1,
						corte: 87,
						soltos: true
					});
				}
				if (p > 0) for (const c of [-1, 1]) {
					const y = p === 1 ? 106 - Math.max(0, .35 - k) * 220 : 106 + sobe * .3;
					braco(b, c, 160 + c * 104, y - 17);
					b.spr(160 + c * 104, y, garra(1), { flip: c === 1 });
				}
				b.shade(84, 141, 13, 4);
				b.spr(84, 140, (q) => keeper(q, "bare", 1, t));
			},
			luz: (p, k, t) => ({
				base: p < 4 ? .03 : .16 + pulso(k) * .7,
				luzes: p === 0 ? [[
					72,
					131,
					60 + Math.sin(t * 7) * 2,
					.9
				]] : p === 1 ? [[
					254,
					94,
					62,
					.65
				]] : p === 2 ? [[
					160,
					84,
					50,
					Math.min(.6, k * .6)
				]] : p === 3 ? [[
					160,
					58,
					56,
					.12 + Math.max(0, k - .5) * .45
				]] : [
					[
						160,
						26,
						150,
						.5 + pulso(k) * .6
					],
					[
						160,
						62,
						50,
						.25
					],
					[
						56,
						94,
						50,
						.4
					],
					[
						264,
						94,
						50,
						.4
					],
					[
						72,
						131,
						54,
						.6
					],
					[
						30,
						30,
						90,
						.2
					],
					[
						290,
						30,
						90,
						.2
					]
				]
			})
		}
	};
	const LETRAS = {
		A: "18183c24246666 7e42c3c3c3e7",
		S: "3e66c2c0e07c3e 070343c3667c",
		I: "7e3c1818181818 18181818 3c7e",
		N: "e7e2f2f2dadace cec6c6c2c2e2",
		E: "ff636160647c7c 6460606163ff",
		R: "fc66636363667c 786c6c6666f3",
		O: "3c66c3c3c3c3c3 c3c3c3c3663c",
		U: "f7626262626262 62626262361c",
		F: "ff636160647c7c 6460606060f0",
		G: "3e63c1c0c0c0cf c6c6c6c6663a",
		D: "fc666363636363 63636363 66fc",
		Z: "ffc38306060c18 183060c1c3ff",
		T: "ffdb9918181818 18181818183c",
		C: "3e63c1c0c0c0c0 c0c0c0c1633e",
		H: "e7666666667e7e 6666666666e7",
		V: "e7c3c3c3c36666 6666243c1818",
		L: "f0606060606060 6060606163ff",
		" ": "00000000000000 000000000000"
	};
	const linhas = (c) => LETRAS[c === "Ú" ? "U" : c].replace(/ /g, "").match(/../g).map((h) => parseInt(h, 16));
	/** k: 0 a 1, quanto da letra já apareceu, de baixo para cima e pontilhada. */
	function letra(g, c, x, y, z, k) {
		linhas(c).forEach((l, j) => {
			for (let i = 0; i < 8; i++) {
				if (!(l >> 7 - i & 1) || (12 - j) / 13 + H(i, j, 7) * .5 > k * 1.5) continue;
				g.fillStyle = "#060a0f";
				g.fillRect(x + i * z + 1, y + j * z + 1, z + 1, z + 1);
				g.fillStyle = j < 2 ? "#efe4bf" : j < 6 ? "#c4bd9c" : j < 9 ? "#a3141f" : "#5a0a12";
				g.fillRect(x + i * z, y + j * z, z, z);
			}
		});
		if (c === "Ú" && k > .9) for (let i = 0; i < 3; i++) {
			g.fillStyle = "#060a0f";
			g.fillRect(x + (3 + i) * z + 1, y - (2 + i) * z + 1, z + 1, z + 1);
			g.fillStyle = "#fff3c0";
			g.fillRect(x + (3 + i) * z, y - (2 + i) * z, z, z);
		}
	}
	const INICIO = .5;
	const DURA = 1.75;
	const SAIDA = .45;
	let cena$1;
	let quadro$1 = null;
	var Apresentacao = class {
		fase;
		t = 0;
		saindo = -1;
		tocados = 0;
		batida = INICIO;
		chefe;
		constructor(fase, calma = false) {
			this.fase = fase;
			this.chefe = CHEFES[fase];
			if (calma) this.pula();
		}
		/** O último plano, com o nome. */
		get final() {
			return this.chefe.closes.length;
		}
		corte(i) {
			return INICIO + i * DURA;
		}
		pula() {
			this.t = this.corte(this.final);
			this.tocados = this.final;
			this.batida = 1e400;
		}
		get plano() {
			return Math.max(0, Math.min(this.final, Math.floor((this.t - INICIO) / DURA + 1e-6)));
		}
		/** O texto entra depois do nome. */
		get mostraTexto() {
			return this.t > this.corte(this.final) + 1.1 && this.saindo < 0;
		}
		get fim() {
			return this.saindo >= SAIDA;
		}
		/** Primeiro toque pula para o nome; o seguinte começa a luta. */
		avanca() {
			if (this.plano < this.final) this.pula();
			else if (this.saindo < 0 && this.t > this.corte(this.final) + .25) this.saindo = 0;
		}
		passo(dt) {
			this.t += dt;
			if (this.saindo >= 0) this.saindo += dt;
			const sons = [];
			while (this.tocados <= this.final && this.t >= this.corte(this.tocados)) {
				if (this.tocados === this.final) sons.push("profana");
				sons.push(this.chefe.sons[this.tocados++]);
			}
			const nome = this.corte(this.final);
			if (this.t >= this.batida && this.batida < nome) {
				sons.push("coracao");
				this.batida += .9 - .5 * Math.min(1, (this.t - INICIO) / (nome - INICIO));
			}
			return sons;
		}
		desenha(g) {
			const { t, chefe: c, plano } = this, k = t - this.corte(plano), x0 = c.x ?? 240, close = plano < this.final;
			cena$1 ??= new Buf(320, 180);
			if (!quadro$1) {
				quadro$1 = document.createElement("canvas");
				quadro$1.width = 320;
				quadro$1.height = 180;
			}
			const q = quadro$1.getContext("2d");
			g.imageSmoothingEnabled = false;
			g.fillStyle = "#060a0f";
			g.fillRect(0, 0, 320, 180);
			if (k >= 0) {
				cena$1.copy(c.fundo);
				c.chao?.(cena$1, t, plano, k);
				if (c.cena) c.cena(cena$1, t, plano, k);
				else {
					cena$1.shade(x0, 151, 38, 8, -1.1);
					cena$1.spr(x0, 150, (b) => c.corpo(b, t), {
						grande: true,
						flip: true,
						claro: c.claro ?? 0
					});
				}
				const l = c.luz(plano, k, t);
				paint(q, cena$1, l.base, l.luzes, l.feixe);
				rain(q, t, c.chuva, 320, 180);
				c.ar?.(q, t);
				if (close && k > 1.02 && k < 1.1) {
					q.globalCompositeOperation = "difference";
					q.fillStyle = "#ffffff";
					q.fillRect(0, 0, 320, 180);
					q.globalCompositeOperation = "multiply";
					q.fillStyle = "rgb(255,60,60)";
					q.fillRect(0, 0, 320, 180);
					q.globalCompositeOperation = "source-over";
				}
				if (close) {
					const z = 4, [px, py] = c.closes[plano], [x, y] = c.cena ? [px, py] : [x0 - px, 150 + py], w = 320 / z, h = 180 / z, d = (plano ? -1 : 1) * (k - .8) * 3;
					g.drawImage(quadro$1, Math.round(Math.max(0, Math.min(240, x - w / 2 + d))), Math.round(Math.max(0, Math.min(135, y - h / 2))), w, h, 0, 0, 320, 180);
				} else {
					const s = Math.round(Math.max(0, 5 - k * 12));
					g.drawImage(quadro$1, Math.round((H(t * 60, 1) - .5) * s), Math.round((H(t * 60, 2) - .5) * s));
					if (k < .18) {
						g.fillStyle = `rgba(150,12,20,${(.18 - k) / .18 * .85})`;
						g.fillRect(0, 0, 320, 180);
					}
					this.nome(g, k);
				}
				for (let i = 0; i < 260; i++) {
					const x = H(i, Math.floor(t * 24), 1) * 320 | 0, y = H(i, Math.floor(t * 24), 2) * 180 | 0;
					g.fillStyle = i % 5 ? "rgba(6,10,15,0.35)" : "rgba(239,228,191,0.12)";
					g.fillRect(x, y, 1, 1);
				}
				const v = g.createRadialGradient(160, 90, 70, 160, 90, 200);
				v.addColorStop(0, "rgba(6,2,4,0)");
				v.addColorStop(1, "rgba(6,2,4,0.7)");
				g.fillStyle = v;
				g.fillRect(0, 0, 320, 180);
			}
			const f = Math.round(11 * Math.min(1, t * 3));
			g.fillStyle = "#060a0f";
			g.fillRect(0, 0, 320, f);
			g.fillRect(0, 180 - f, 320, f);
			const some = this.saindo >= 0 ? this.saindo / SAIDA * 1.2 : close && k >= 0 ? Math.max(1 - k * 3, (k - DURA + .2) * 5) : 0;
			if (some > 0) {
				g.fillStyle = `rgba(6,10,15,${Math.min(1, some)})`;
				g.fillRect(0, 0, 320, 180);
			}
		}
		nome(g, k) {
			const c = this.chefe, e = Math.min(1, k * 2);
			for (let i = 0; i < 24; i++) {
				g.fillStyle = `rgba(6,10,15,${.085 * e})`;
				g.fillRect(0, 92 + i * 2, 252 - i * 3, 88);
			}
			if (c.artigo) letra(g, c.artigo, 15, 92, 1, (k - .15) * 3);
			[...c.nome].forEach((l, i) => {
				const p = (k - .25 - i * .05) * 2.6, tr = p < 1.2 && H(i, Math.floor(k * 30)) > .7 ? 1 : 0;
				letra(g, l, 14 + i * 18 + tr * (H(i, Math.floor(k * 30), 3) > .5 ? 1 : -1), 108, 2, p);
			});
			const r = Math.max(0, Math.min(1, (k - .7) * 2)), w = c.nome.length * 18 - 2, i = c.artigo ? 13 : 0;
			g.fillStyle = "#8c1018";
			g.fillRect(14 + i, 98, Math.round((w - i) * r), 1);
			g.fillStyle = "#d8302c";
			g.fillRect(14 + i, 98, Math.round((w - i) * r * .3), 1);
			if (r >= 1) for (let j = 0; j < 7; j++) {
				const x = 14 + i + Math.round(H(j, 5) * (w - i)), d = Math.min(5 + H(j, 6) * 9, Math.max(0, (k - 1.3 - H(j, 7)) * 6));
				if (d > 0) {
					g.fillStyle = "#8c1018";
					g.fillRect(x, 99, 1, Math.round(d));
					g.fillRect(x, 99 + Math.round(d), 1, 1);
				}
			}
		}
	};
	// src/cinematica.ts
	const LUGAR = 2.4;
	const CLOSE = 1.55;
	const BARRA = 22;
	/** Presságio de cada lugar, desenhado por cima da cena (coordenadas da cena). p: -1 no lugar, 0.. closes, 99 revelação. */
	const AR = {
		2: (q, t) => {
			q.globalCompositeOperation = "lighter";
			for (const [i, x] of [
				34,
				106,
				214,
				286
			].entries()) {
				const a = .17 + Math.sin(t * .7 + i) * .05, gr = q.createLinearGradient(x, 20, x + 40, 170);
				gr.addColorStop(0, `rgba(255,196,130,${a})`);
				gr.addColorStop(1, "rgba(255,150,90,0)");
				q.fillStyle = gr;
				q.beginPath();
				q.moveTo(x - 12, 24);
				q.lineTo(x + 12, 24);
				q.lineTo(x + 62, 175);
				q.lineTo(x + 14, 175);
				q.fill();
				for (let j = 0; j < 14; j++) {
					const s = (H(j, i, 3) + t * .04 * (1 + H(j, i))) % 1, px = x - 8 + s * 50 + Math.sin(t + j) * 3 + H(j, i, 5) * 16, py = 26 + s * 145;
					q.fillStyle = `rgba(255,230,180,${.6 * Math.sin(s * Math.PI)})`;
					q.fillRect(px | 0, py | 0, 1, 1);
				}
			}
			q.globalCompositeOperation = "source-over";
		},
		3: (q, t, p, k) => {
			for (let i = 0; i < 7; i++) {
				const x = (t * (8 + i * 3) + i * 70) % 460 - 70, y = 118 + i * 7, gr = q.createRadialGradient(x, y, 4, x, y, 70);
				gr.addColorStop(0, "rgba(150,175,165,0.22)");
				gr.addColorStop(1, "rgba(150,175,165,0)");
				q.fillStyle = gr;
				q.fillRect(x - 70, y - 30, 140, 60);
			}
			if (p === -1 && k > 1.3 && k < 1.42 || p === 99 && k < .1) {
				q.fillStyle = "rgba(220,235,255,0.55)";
				q.fillRect(0, 0, 320, 180);
				q.strokeStyle = "#f4f8ff";
				q.lineWidth = 1;
				q.beginPath();
				let x = 70 + H(Math.floor(t), 9) * 60;
				q.moveTo(x, 0);
				for (let y = 0; y < 70; y += 6) {
					x += (H(y, Math.floor(t), 4) - .5) * 14;
					q.lineTo(x, y);
				}
				q.stroke();
			}
		},
		4: (q, t) => {
			q.globalCompositeOperation = "lighter";
			for (let y = 8; y < 100; y += 3) for (let x = 0; x < 320; x += 4) {
				const v = Math.sin(x * .09 + t * 1.7 + Math.sin(y * .13 + t)) + Math.sin(y * .21 - t * 1.3 + x * .03);
				if (v > 1.35) {
					q.fillStyle = `rgba(120,210,225,${(v - 1.35) * .45 * (1 - y / 110)})`;
					q.fillRect(x, y, 4, 2);
				}
			}
			q.globalCompositeOperation = "source-over";
		},
		5: (q, t) => {
			q.globalCompositeOperation = "lighter";
			for (let i = 0; i < 5; i++) {
				const y = 70 + i * 16 + Math.sin(t * .3 + i) * 3;
				q.fillStyle = `rgba(255,170,110,${.035 + i * .006})`;
				q.fillRect(0, y, 320, 5 + i);
			}
			const gr = q.createRadialGradient(70, 74, 2, 70, 74, 90);
			gr.addColorStop(0, "rgba(255,210,150,0.28)");
			gr.addColorStop(1, "rgba(255,160,100,0)");
			q.fillStyle = gr;
			q.fillRect(0, 0, 320, 180);
			q.globalCompositeOperation = "source-over";
		},
		6: (q, t, p) => {
			if (p >= 1 && p !== 99) return;
			const a = t * .9, x0 = 294, y0 = 24;
			q.globalCompositeOperation = "lighter";
			for (const s of [0, Math.PI]) {
				const c = a + s, gr = q.createLinearGradient(x0, y0, x0 + Math.cos(c) * 300, y0 + Math.sin(c) * 60);
				gr.addColorStop(0, "rgba(255,235,170,0.6)");
				gr.addColorStop(1, "rgba(255,235,170,0)");
				q.fillStyle = gr;
				q.beginPath();
				q.moveTo(x0, y0);
				q.lineTo(x0 + Math.cos(c - .08) * 340, y0 + Math.sin(c - .08) * 70);
				q.lineTo(x0 + Math.cos(c + .08) * 340, y0 + Math.sin(c + .08) * 70);
				q.fill();
			}
			q.globalCompositeOperation = "source-over";
		}
	};
	let cena;
	let quadro;
	let tmp;
	const tela$1 = () => {
		const c = document.createElement("canvas");
		c.width = 320;
		c.height = 180;
		return c;
	};
	var Cinematica = class {
		fase;
		t = 0;
		tocados = -1;
		c;
		n;
		constructor(fase) {
			this.fase = fase;
			this.c = CHEFES[fase];
			this.n = this.c.closes.length;
		}
		get dura() {
			return this.n > 2 ? 1.1 : CLOSE;
		}
		/** Começo da revelação. */
		get revela() {
			return LUGAR + this.n * this.dura;
		}
		/** -1 lugar, 0..n-1 closes, n revelação; k: segundos dentro do plano. */
		onde(t = this.t) {
			if (t < LUGAR) return [-1, t];
			const i = Math.floor((t - LUGAR) / this.dura);
			return i >= this.n ? [this.n, t - this.revela] : [i, t - LUGAR - i * this.dura];
		}
		passo(dt) {
			this.t += dt;
			const [p] = this.onde(), sons = [];
			while (this.tocados < p) {
				this.tocados++;
				if (this.tocados >= 0) {
					if (this.tocados === this.n) sons.push("profana");
					sons.push(this.c.sons[this.tocados]);
				}
			}
			return sons;
		}
		desenha(g) {
			const { c, n, t } = this, [p, k] = this.onde();
			cena ??= new Buf(320, 180);
			quadro ??= tela$1();
			tmp ??= tela$1();
			const q = quadro.getContext("2d"), plano = p < 0 ? n : p, revela = p === n;
			cena.copy(c.fundo);
			c.chao?.(cena, t, plano, revela ? k : .3);
			if (c.cena) c.cena(cena, t, p < 0 ? 0 : plano, revela ? k : p < 0 ? 0 : k);
			else {
				cena.shade(c.x ?? 240, 151, 38, 8, -1.1);
				cena.spr(c.x ?? 240, 150, (b) => c.corpo(b, t), {
					grande: true,
					flip: true,
					claro: c.claro ?? 0
				});
			}
			const l = c.luz(plano, revela ? k : p < 0 ? 2 : k, t), luzes = p < 0 ? l.luzes.map(([x, y, r, f]) => [
				x,
				y,
				r,
				f * .45
			]) : l.luzes;
			paint(q, cena, p < 0 ? l.base * .6 + .07 : l.base, luzes, p < 0 ? void 0 : l.feixe);
			rain(q, t, c.chuva, 320, 180);
			c.ar?.(q, t);
			AR[this.fase](q, t, revela ? 99 : p, k);
			g.imageSmoothingEnabled = false;
			g.fillStyle = "#060a0f";
			g.fillRect(0, 0, 320, 180);
			let foco = 0, aberra = 0;
			if (p >= 0 && p < n) {
				const z = 3, [px, py] = c.closes[p], [x, y] = c.cena ? [px, py] : [(c.x ?? 240) - px, 150 + py], w = 320 / z, h = 180 / z, d = (p % 2 ? -1 : 1) * (k - this.dura / 2) * 5;
				foco = Math.max(0, 3 - k * 9);
				aberra = Math.max(0, 2 - k * 10);
				g.filter = foco > .1 ? `blur(${foco.toFixed(1)}px)` : "none";
				g.drawImage(quadro, Math.round(Math.max(0, Math.min(213.33333333333331, x - w / 2 + d))), Math.round(Math.max(0, Math.min(120, y - h / 2 + d * .3))), w, h, 0, 0, 320, 180);
				g.filter = "none";
			} else if (revela) {
				const s = Math.round(Math.max(0, 6 - k * 10)), dx = Math.round((H(t * 60, 1) - .5) * s), dy = Math.round((H(t * 60, 2) - .5) * s);
				if (k < .14) {
					const [cx, cy] = c.cena ? [160, 80] : [(c.x ?? 240) - 4, 90];
					g.drawImage(quadro, Math.max(0, Math.min(160, cx - 80)), Math.max(0, Math.min(90, cy - 45)), 160, 90, dx, dy, 320, 180);
				} else g.drawImage(quadro, dx, dy);
				aberra = Math.max(0, 4 - k * 6);
			} else {
				const dy = Math.round(Math.max(0, (1 - k / LUGAR) * 10));
				g.drawImage(quadro, 0, -10 + dy);
			}
			if (aberra > .3) this.aberracao(g, Math.round(aberra));
			this.flares(g, luzes, p, k);
			this.particulas(g, t);
			if (revela && k < .22) {
				g.fillStyle = k < .05 ? "rgba(255,240,220,0.9)" : `rgba(150,12,20,${(.22 - k) / .17 * .8})`;
				g.fillRect(0, 0, 320, 180);
			}
			if (revela) this.nome(g, k);
			for (let i = 0; i < 300; i++) {
				const x = H(i, Math.floor(t * 24), 1) * 320 | 0, y = H(i, Math.floor(t * 24), 2) * 180 | 0;
				g.fillStyle = i % 5 ? "rgba(6,10,15,0.35)" : "rgba(239,228,191,0.12)";
				g.fillRect(x, y, 1, 1);
			}
			const v = g.createRadialGradient(160, 90, 60, 160, 90, 195);
			v.addColorStop(0, "rgba(6,2,4,0)");
			v.addColorStop(1, "rgba(6,2,4,0.78)");
			g.fillStyle = v;
			g.fillRect(0, 0, 320, 180);
			const f = Math.round(BARRA * Math.min(1, t * 2));
			g.fillStyle = "#000";
			g.fillRect(0, 0, 320, f);
			g.fillRect(0, 180 - f, 320, f);
			const corte = p >= 0 && p < n ? Math.max(1 - k * 5, (k - this.dura + .12) * 8) : p < 0 ? Math.max(1 - k * 1.5, (k - LUGAR + .15) * 7) : 0;
			if (corte > 0) {
				g.fillStyle = `rgba(0,0,0,${Math.min(1, corte)})`;
				g.fillRect(0, 0, 320, 180);
			}
		}
		/** Separa o vermelho do resto, como lente velha no tranco. */
		aberracao(g, d) {
			const m = tmp.getContext("2d");
			m.globalCompositeOperation = "copy";
			m.drawImage(g.canvas, 0, 0, 320, 180, 0, 0, 320, 180);
			m.globalCompositeOperation = "multiply";
			m.fillStyle = "#ff0000";
			m.fillRect(0, 0, 320, 180);
			m.globalCompositeOperation = "source-over";
			g.globalCompositeOperation = "multiply";
			g.fillStyle = "#00ffff";
			g.fillRect(0, 0, 320, 180);
			g.globalCompositeOperation = "lighter";
			g.drawImage(tmp, d, 0);
			g.globalCompositeOperation = "source-over";
		}
		/** Riscos horizontais de lente anamórfica nas luzes fortes. */
		flares(g, luzes, p, k) {
			if (p >= 0 && p < this.n) return;
			g.globalCompositeOperation = "lighter";
			for (const [x, y0, , f] of luzes) {
				if (f < .35) continue;
				const y = y0 - (p < 0 ? 10 - Math.max(0, (1 - k / LUGAR) * 10) : 0), a = Math.min(.5, (f - .3) * .6);
				const gr = g.createLinearGradient(x - 160, 0, x + 160, 0);
				gr.addColorStop(0, "rgba(120,170,255,0)");
				gr.addColorStop(.5, `rgba(200,220,255,${a})`);
				gr.addColorStop(1, "rgba(120,170,255,0)");
				g.fillStyle = gr;
				g.fillRect(x - 160, y, 320, 1);
				g.fillStyle = `rgba(255,240,210,${a * .6})`;
				g.fillRect(x - 3, y - 1, 7, 3);
			}
			g.globalCompositeOperation = "source-over";
		}
		/** Cinza grande e desfocada passando na frente da câmera. */
		particulas(g, t) {
			for (let i = 0; i < 9; i++) {
				const s = H(i, 11), x = (H(i, 12) * 360 + t * (10 + s * 18)) % 380 - 30, y = (H(i, 13) * 200 + t * (6 + s * 8) + Math.sin(t + i) * 6) % 200 - 10, r = 2 + s * 4;
				const gr = g.createRadialGradient(x, y, 0, x, y, r);
				gr.addColorStop(0, `rgba(200,190,170,${.12 + s * .12})`);
				gr.addColorStop(1, "rgba(200,190,170,0)");
				g.fillStyle = gr;
				g.fillRect(x - r, y - r, r * 2, r * 2);
			}
		}
		/** Nome em osso e sangue, com a lente rasgando no começo, e o título por baixo. */
		nome(g, k) {
			const c = this.c, k2 = k - .35;
			if (k2 < 0) return;
			const e = Math.min(1, k2 * 2), gr = g.createLinearGradient(0, 0, 230, 0);
			gr.addColorStop(0, `rgba(0,0,0,${.75 * e})`);
			gr.addColorStop(1, "rgba(0,0,0,0)");
			g.fillStyle = gr;
			g.fillRect(0, 70, 230, 90);
			if (c.artigo) letra(g, c.artigo, 15, 80, 1, (k2 - .1) * 3);
			[...c.nome].forEach((l, i) => letra(g, l, 14 + i * 18, 102, 2, (k2 - .15 - i * .04) * 2.6));
			if (k2 < .6) for (let j = 0; j < 4; j++) {
				const y = 102 + Math.floor(H(j, Math.floor(k * 40)) * 26), h = 1 + Math.floor(H(j, 3) * 3), d = Math.round((H(j, Math.floor(k * 40), 2) - .5) * 14 * (1 - k2 / .6));
				g.drawImage(g.canvas, 0, y, 230, h, d, y, 230, h);
			}
			const r = Math.max(0, Math.min(1, (k2 - .6) * 2)), w = c.nome.length * 18 - 2;
			g.fillStyle = "#8c1018";
			g.fillRect(14, 132, Math.round(w * r), 1);
			g.fillStyle = "#d8302c";
			g.fillRect(14, 132, Math.round(w * r * .3), 1);
			const sub = Math.max(0, Math.min(1, (k2 - .9) * 1.5));
			if (sub > 0) {
				g.font = "italic 9px Georgia, serif";
				g.fillStyle = `rgba(239,228,191,${sub})`;
				g.fillText(c.titulo.toUpperCase().split("").join(" "), 15, 145);
			}
		}
	};
	// mock/intro.ts
	const NOMES = {
		2: "A Sineira",
		3: "O Naufragador",
		4: "O Aguadeiro",
		5: "A Viúva do Sal",
		6: "Cthulhu"
	};
	const tela = () => {
		const c = document.createElement("canvas");
		c.width = 320;
		c.height = 180;
		return c;
	};
	const raiz = document.getElementById("intros");
	const vivos = [];
	for (const f of [
		2,
		3,
		4,
		5,
		6
	]) {
		const s = document.createElement("section");
		s.id = "c" + f;
		s.innerHTML = `<h2>${NOMES[f]}</h2><div class="quadros"></div><div class="par"></div>`;
		const m = new Cinematica(f), r = m.revela, d = (r - 2.4) / m.n;
		const chaves = [
			[1.6, "O lugar, com o presságio"],
			[2.52, "Close: o foco puxa"],
			[2.4 + d * .6, "Close"],
			[r - d * .4, "Segundo close"],
			[r + .03, "O clarão"],
			[r + .09, "O tranco em 2x"],
			[r + .5, "O nome nasce rasgado"],
			[r + 2.6, "A cartela"]
		];
		for (const [t, rot] of chaves) {
			const cv = tela(), fig = document.createElement("figure"), q = new Cinematica(f), g = cv.getContext("2d");
			for (let i = 0; i < 4; i++) {
				q.t = t - (3 - i) / 60;
				q.desenha(g);
			}
			fig.append(cv);
			fig.insertAdjacentHTML("beforeend", `<figcaption>${rot}</figcaption>`);
			s.querySelector(".quadros").append(fig);
		}
		const a = tela(), b = tela(), par = s.querySelector(".par");
		for (const [cv, rot] of [[a, "Como está hoje"], [b, "Proposta nova"]]) {
			const fig = document.createElement("figure");
			fig.append(cv);
			fig.insertAdjacentHTML("beforeend", `<figcaption>${rot} (em loop)</figcaption>`);
			par.append(fig);
		}
		raiz.append(s);
		vivos.push([
			a,
			b,
			f
		]);
	}
	const rodando = /* @__PURE__ */ new Map();
	let antes = performance.now();
	function roda(agora) {
		const dt = Math.min(.05, (agora - antes) / 1e3);
		antes = agora;
		for (const [a, b, f] of vivos) {
			let q = rodando.get(f);
			if (!q || q.nova.t > q.nova.revela + 4.5) {
				q = {
					velha: new Apresentacao(f),
					nova: new Cinematica(f)
				};
				rodando.set(f, q);
			}
			q.velha.passo(dt);
			q.nova.passo(dt);
			q.velha.desenha(a.getContext("2d"));
			q.nova.desenha(b.getContext("2d"));
		}
		requestAnimationFrame(roda);
	}
	requestAnimationFrame(roda);
})();
