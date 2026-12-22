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
	const M$1 = {};
	const RGB = [null];
	names.forEach((n, i) => {
		M$1[n] = i + 1;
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
			this.m[i] = M$1[m];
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
		cola(o, x) {
			for (let y = 0; y < this.h; y++) {
				this.m.set(o.m.subarray(y * o.w, (y + 1) * o.w), y * this.w + x);
				this.b.set(o.b.subarray(y * o.w, (y + 1) * o.w), y * this.w + x);
			}
		}
		estende(m) {
			if (!m) return;
			const W = this.w;
			for (let y = 0; y < this.h; y++) {
				const r = y * W;
				for (let k = 0; k < m; k++) {
					const e = r + m - 1 - k, d = r + W - m + k, a = r + m + k, z = r + W - m - 1 - k, q = (k + 1) / m * 1.6;
					this.m[e] = this.m[a];
					this.b[e] = this.b[a] - q;
					this.m[d] = this.m[z];
					this.b[d] = this.b[z] - q;
				}
			}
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
					} else if (at(i + 1, j) || at(i - 1, j) || at(i, j + 1) || at(i, j - 1)) this.m[z] = M$1.ink;
				}
			}
		}
	};
	const TMP = new Buf(180, 110);
	const TMG = new Buf(180, 146);
	let IM = null;
	let LZ = /* @__PURE__ */ new Float32Array(14400);
	function paint(g, b, amb, ls, feixe) {
		const LW = b.w >> 1;
		if (!IM || IM.width !== b.w) IM = g.createImageData(b.w, b.h);
		if (LZ.length !== LW * 90) LZ = new Float32Array(LW * 90);
		const d = IM.data;
		LZ.fill(amb);
		for (const [a, c, r, p] of ls) for (let y = 0; y < 90; y++) {
			const dy = (y * 2 - c) * 1.25;
			if (Math.abs(dy) < r) for (let x = 0; x < LW; x++) {
				const dx = x * 2 - a, q = dx * dx + dy * dy;
				if (q < r * r) LZ[y * LW + x] += (1 - Math.sqrt(q) / r) * p;
			}
		}
		if (feixe) {
			const { x: X, y: Y, a, w, f } = feixe, c = Math.cos(a), s = Math.sin(a), T = Math.tan(w);
			for (let y = 42; y < 90; y++) for (let x = 0; x < LW; x++) {
				const dx = x * 2 - X, dy = (y * 2 - Y) * 1.8, u = dx * c + dy * s;
				if (u > 0) {
					const v = Math.abs(dy * c - dx * s) / (u * T + 6);
					if (v < 1) LZ[y * LW + x] += f * (1 - v * v) * (1 - u / 520);
				}
			}
		}
		for (let y = 0, i = 0; y < b.h; y++) for (let x = 0; x < b.w; x++, i++) {
			const z = LZ[(y >> 1) * LW + (x >> 1)], l = Math.max(0, Math.min(5, Math.floor((z > .66 ? .66 + (z - .66) * .38 : z) * 5 + b.b[i] + BAY[(y & 3) * 4 + (x & 3)] * .95 + .3))), c = RGB[b.m[i] || 1][l];
			d[i * 4] = c[0];
			d[i * 4 + 1] = c[1];
			d[i * 4 + 2] = c[2];
			d[i * 4 + 3] = 255;
		}
		const T = g.getTransform();
		g.putImageData(IM, T.e, T.f);
	}
	// src/vista.ts
	const vista = {
		w: 320,
		m: 0
	};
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
	function redeiro(b, t = 0, pose = "", k = 0) {
		const s = Math.sin(t * 1.7);
		b.line(-4, -9, -6, 0, 3, "flesh", -.6);
		b.line(4, -9, 6, 0, 3, "flesh", -.3);
		b.poly([
			[-9, -5],
			[9, -6],
			[11, -20],
			[4, -27],
			[-7, -25],
			[-12, -15]
		], "cloth", (x, y) => -x * .05 - (y + 16) * .07);
		for (let y = -25; y < -4; y++) for (let x = -12; x < 12; x++) if (((x + y + 80) % 5 == 0 || (x - y + 80) % 5 == 0) && b.m[(y + Math.round(b.oy)) * b.w + x + Math.round(b.ox)]) b.p(x, y, "bone", -.7);
		for (let i = -8; i < 9; i += 4) b.line(i, -5, i + H(i + 9) * 2 - 1, -1, 1, "bone", -1);
		for (const [x, y, r] of [
			[
				-9,
				-25,
				4
			],
			[
				-3,
				-28,
				4
			],
			[
				-11,
				-19,
				3
			],
			[
				-7,
				-30,
				3
			],
			[
				-13,
				-24,
				3
			]
		]) {
			b.ell(x, y + s * .4, r, r, "bone", -.3);
			b.rect(x - 1, y - 1 + s * .4, 2, 2, "ink");
		}
		b.p(-13, -23, "eye");
		b.p(-12, -23, "eye");
		b.p(-12, -22, "eye");
		for (const [x, y] of [
			[-5, -9],
			[2, -12],
			[7, -8]
		]) {
			b.ell(x, y, 1.8, 1.8, "rust", 1);
			b.p(x, y - 1, "rust", 2.4);
		}
		for (let i = 0; i < 3; i++) b.line(5, -22 + i * 3, 10 - i * .5, -20 + i * 3, 1, "flesh", .5);
		{
			const g = Math.sin(t * 2.3);
			b.line(9, -12, 12 + g, -6, 1, "bone", -.6);
			b.p(11 + g, -5, "stone", 2);
			b.p(10 + g, -6, "stone", 2);
		}
		if (pose == "prepara") {
			const u = Math.min(1, k * 2.2), x = -15 + u * 3, y = -14 - u * 19;
			b.line(-8, -19, x, y, 3, "flesh", .5);
			b.line(x, y, x - 5 + u * 3, y - 8 * u + 6 * (1 - u), 2, "flesh", .4);
			for (const q of [
				-4,
				-1,
				2
			]) b.line(x - 4 + q, y - 9 * u + 5, x - 6 + q * 1.8, y - 15 * u + 7, 1, k > .6 ? "fire" : "rust", 1.6);
			if (k > .6) b.rect(-14, -24, 3, 2, "hot");
		} else if (pose == "golpe") {
			b.line(-8, -18, -20, -12, 3, "flesh", .6);
			b.line(-20, -12, -27, -5, 2, "flesh", .5);
			for (const q of [
				-4,
				-1,
				2
			]) b.line(-27, -5, -31 + q, 1, 1, "rust", 2);
			for (let a = 2.4; a < 4.1; a += .05) if (H(a * 50 | 0) > .35) b.p(-8 + Math.cos(a) * 25, -14 + Math.sin(a) * 22, "bone", 1.6);
		} else {
			b.line(-8, -18, -17, -13 + s, 3, "flesh", .2);
			b.line(-17, -13 + s, -20, -5 + s, 2, "flesh", 0);
			for (const k of [
				-4,
				-1,
				2
			]) b.line(-20, -5 + s, -20 + k, 1 + s, 1, "rust", 1);
		}
		b.line(8, -17, 15, -9, 3, "flesh", -.4);
		b.line(15, -9, 14, -2, 2, "flesh", -.5);
		for (const k of [
			-2,
			1,
			4
		]) b.line(14, -3, 14 + k, 1, 1, "rust", .4);
	}
	function moreia(b, t = 0, abre = 0, estica = 0) {
		for (const [x, k] of [
			[-8, -3],
			[-3, 2],
			[11, -2],
			[16, 3]
		]) {
			const w = Math.sin(t * 2 + x) * 1.5;
			b.line(x, -8, x + k + w, -4, 2, "flesh", -.5);
			b.line(x + k + w, -4, x + k - 2 + w, 0, 2, "flesh", -.8);
		}
		const onda = 1 - estica * .8;
		for (let i = 40; i >= 0; i--) {
			const x = -14 + i * (1 + estica * .15), y = -11 - Math.sin(i * .17 + t) * 2.5 * onda - (i > 30 ? (i - 30) * .8 * onda : 0), r = i > 26 ? Math.max(1, 5 - (i - 26) * .3) : i < 6 ? 4.6 : 5.2;
			b.ell(x, y, r * .7, r, "flesh", -.4 + (i % 7 < 2 ? -.5 : 0), 1.3);
			if (i % 4 == 0) b.line(x, y - r - 2, x + 1, y - r, 1, "rust", .7);
			if (i % 6 == 2 && i < 30) b.p(x, y + 2, "eye", 1);
		}
		const y = -11 - Math.sin(t) * 2.5 * onda, a = abre * 3;
		b.ell(-17, y, 4, 6 + a * .6, "rust", .2);
		b.ell(-18, y, 3, 4.5 + a * .7, "ink");
		for (const [q, w] of [
			[-18, -5],
			[-20, -2],
			[-20, 2],
			[-18, 4],
			[-15, -3],
			[-15, 2]
		]) b.p(q, y + w + Math.sign(w) * a * .5, "bone", 2);
		b.p(-10, y - 3, "eye");
		b.p(-9, y - 3, "eye");
	}
	const arm = (b, x, y) => {
		b.line(4, -16, x, y, 3, G.coat, .5);
		b.ell(x, y, 1.5, 1.5, "bone", .6);
	};
	const at = (x, y, a) => (d, o = 0) => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o];
	const hook = (b, x, y, a) => {
		const q = at(x, y, a);
		b.line(...q(-3), ...q(2), 2, "wood", 1.4);
		b.line(...q(2), ...q(11), 1, "stone", 2);
		b.line(...q(11), ...q(14, 4), 1, "stone", 2);
		b.line(...q(14, 4), ...q(10, 7), 1, "bone", 2);
	};
	function coat(b, m) {
		b.poly([
			[-4, -8],
			[4, -8],
			[7, 8],
			[-7, 8]
		], m, (x) => 1 - Math.abs(x + 2) * .2);
		b.line(-5, -6, -8, 3, 3, m, .8);
		b.line(5, -6, 8, 3, 3, m, .2);
		b.line(0, -6, 0, 8, 1, m, -1);
		b.rect(-3, -8, 6, 2, "rust", 1);
	}
	const colete = (b) => {
		coat(b, "cloth");
		for (let i = -5; i < 6; i += 3) for (let j = -5; j < 7; j += 3) b.p(i, j, "bone", 1);
	};
	const frasco = (b) => {
		b.ell(0, -4, 4, 4, "bronze", .8);
		b.rect(-1, -11, 3, 4, "bronze", .6);
		b.rect(-1, -12, 3, 2, "wood", 1.5);
		b.rect(-2, -5, 5, 2, "rust", 1.4);
	};
	const arca = (o) => (b) => {
		if (o) {
			b.poly([
				[-21, -19],
				[21, -19],
				[18, -33],
				[-18, -33]
			], "wood", (x, y) => .3 + (y % 5 == 0 ? -1 : 0));
			b.rect(-20, -20, 41, 5, "ink");
		}
		b.rect(-21, -16, 43, 16, "wood", .3);
		for (let y = -12; y < 0; y += 5) b.rect(-21, y, 43, 1, "wood", -1.2);
		if (!o) {
			b.poly([
				[-21, -16],
				[22, -16],
				[18, -27],
				[-17, -27]
			], "wood", (x, y) => 1 - (y + 27) * .09);
			b.rect(-21, -17, 43, 2, "ink");
		}
		for (const x of [-16, 12]) b.rect(x, o ? -16 : -26, 4, o ? 16 : 26, "rust", .5);
		if (!o) {
			b.rect(-3, -19, 7, 8, "bronze", 1);
			b.rect(0, -16, 1, 3, "ink");
		}
	};
	function arma(b, f) {
		const g = f.golpe, tr = f.estado == "troca", ataca = f.estado == "ataque" && g, fase = (a, d) => ataca ? Math.max(0, Math.min(1, (f.t - a) / d)) : 0;
		const ini = ataca ? fase(0, g.prepara) : 0, act = ataca ? fase(g.prepara, g.ativo) : 0, vol = ataca ? fase(g.prepara + g.ativo, g.volta) : 0, giro = -2.2 + Math.min(1, f.t / .14) * 2.4;
		if (tr && g && f.t > .06) {
			for (let a = -1.8; a < giro; a += .05) for (const k of [
				0,
				2,
				4
			]) if (H(a * 40 | 0, k) > .3) b.p(9 + Math.cos(a) * (34 - k), -15 + Math.sin(a) * (34 - k), k ? "fire" : "hot");
		}
		if (f.arma == "arpao") {
			if (tr) {
				const q = at(9, -15, giro);
				arm(b, 9, -15);
				b.line(...q(-8), ...q(24), 1, "wood", 1.8);
				b.poly([
					q(23, -3),
					q(33, 0),
					q(23, 3)
				], "bone", 1.2);
				return;
			}
			if (f.forma) {
				const e = f.corrente;
				arm(b, 11, -14);
				b.line(8, -14, 17, -14, 1, "wood", 1.6);
				if (e > 1) {
					b.chain([
						[17, -14],
						[17 + e / 2, -15 - Math.sin(f.t * 20) * 2],
						[18 + e, -14]
					], "bone");
					b.poly([
						[17 + e, -17],
						[26 + e, -14],
						[17 + e, -11]
					], "bone", 1);
				} else if (ataca && ini < 1) {
					const q = at(11, -14, f.t * 22);
					b.chain([[17, -14], q(13)], "bone");
					b.ell(...q(14), 2, 2, "bone", 1);
				} else {
					b.chain([
						[17, -14],
						[19, -7],
						[17, -2]
					], "bone");
					b.poly([
						[15, -3],
						[20, -3],
						[17, 4]
					], "bone", 1);
				}
				return;
			}
			const e = -ini * 6 + act * 22 - vol * 16;
			arm(b, 10 + e * .4, -14);
			b.line(2 + e, -14, 30 + e, -14, 1, "wood", 1.8);
			b.poly([
				[29 + e, -17],
				[39 + e, -14],
				[29 + e, -11]
			], "bone", 1);
			return;
		}
		if (f.forma || tr) {
			const a = tr ? giro * 2 : ataca ? f.t * 26 : .5;
			b.line(-4, -16, 6, -12, 3, G.coat, .1);
			arm(b, 9, -15);
			hook(b, 10, -15, a);
			hook(b, 10, -15, a + Math.PI);
			return;
		}
		const e = act * 12 * (1 - vol) - ini * 2 * (1 - act), par = f.seq % 2;
		b.line(-4, -16, 8 + (par ? 0 : e), -11, 3, G.coat, .1);
		hook(b, 9 + (par ? 0 : e), -11, -.2);
		arm(b, 9 + (par ? e : 0), -16);
		hook(b, 10 + (par ? e : 0), -16, -.3);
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
	const badalo = (b) => {
		b.ell(0, -8, 8, 9, "rust", .1);
		b.rect(-3, -18, 6, 3, "stone", 1);
	};
	const cavalete$1 = (d) => (b) => {
		b.line(-12, 0, -9, -38, 3, "wood", .3);
		b.line(12, 0, 9, -38, 3, "wood", 0);
		b.line(-13, -39, 13, -39, 3, "wood", .8);
		b.poly([
			[-8 + d, -12],
			[8 + d, -12],
			[5 + d * .5, -18],
			[4, -32],
			[-4, -32],
			[-5 + d * .5, -18]
		], "bronze", (x) => .8 - Math.abs(x + 2) * .3);
		b.ell(-d, -10, 2, 2, "rust", .6);
	};
	function farolete(b, aceso, t = 0) {
		b.rect(-13, -5, 27, 6, "stone", .8);
		b.rect(-10, -10, 21, 5, "stone", .3);
		b.rect(-10, -10, 21, 1, "stone", 1.3);
		b.poly([
			[-6, -10],
			[6, -10],
			[4, -40],
			[-4, -40]
		], "stone", (x, y) => .5 - x * .16 + ((y + 60) % 7 == 0 ? -1 : 0));
		b.poly([
			[-4, -12],
			[-4, -22],
			[0, -25],
			[4, -22],
			[4, -12]
		], "ink");
		b.rect(-9, -43, 19, 3, "bronze", 1);
		b.rect(-7, -60, 15, 17, aceso ? "ember" : "ink");
		if (aceso) {
			const s = Math.round(Math.sin(t * 8));
			b.ell(0, -50, 5, 6, "fire");
			b.ell(s * .5, -49, 2, 4, "hot");
			b.p(s, -57, "fire");
		}
		for (const x of [
			-8,
			-3,
			3,
			8
		]) b.rect(x, -60, 1, 17, "bronze", .8);
		b.line(-9, -51, 9, -51, 1, "bronze", .5);
		b.poly([
			[-11, -60],
			[11, -60],
			[5, -67],
			[-5, -67]
		], "rust", (x) => .6 - x * .1);
		b.line(0, -74, 0, -67, 1, "rust", 1);
		b.line(-4, -72, 4, -72, 1, "bronze", 1);
		b.line(9, -41, 15, -38, 1, "bronze", 1);
		b.chain([[15, -38], [15, -30]], "bone");
		b.rect(13, -30, 5, 3, "bronze", 1);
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
	const lente = (aberta) => (b) => {
		b.line(0, 0, 0, -18, 3, "wood", .4);
		b.rect(-5, -2, 11, 3, "stone", .4);
		b.ell(0, -27, 10, 10, "bronze", .8);
		if (aberta) {
			b.ell(0, -27, 8, 8, "water", 2.2);
			b.ell(0, -27, 4, 4, "eye");
			b.line(-4, -32, 0, -33, 1, "hot");
		} else {
			b.ell(0, -27, 8, 8, "ink");
			b.poly([
				[-10, -34],
				[10, -36],
				[11, -22],
				[6, -17],
				[1, -21],
				[-5, -15],
				[-10, -20]
			], "cloth", (x) => .5 + (x % 4 == 0 ? -.6 : 0));
		}
	};
	const estaca = (b) => {
		b.line(0, -88, 0, -8, 5, "wood", .6);
		b.poly([
			[-4, -9],
			[4, -9],
			[0, 2]
		], "bone", .9);
		for (const y of [
			-24,
			-50,
			-74
		]) b.rect(-4, y, 9, 2, "rust", .8);
	};
	const fogo = (t) => (b) => {
		const s = Math.sin(t * 9) * 2;
		b.poly([
			[-5, -6],
			[5, -6],
			[s, -18]
		], "eye");
		b.ell(0, -6, 5, 5, "eye");
		b.ell(0, -5, 2.5, 3, "hot");
	};
	// src/arte/aguadeiro.js
	const jorro = (b, x, y, t, f = 1) => {
		for (let q = 0; y + q < 0; q++) {
			const v = x + Math.min(5, Math.sqrt(q) * .9), m = (q - t * 60 | 0) % 7;
			for (let k = 0; k < 2 + f; k++) b.p(v + k, y + q, "mar", k === 1 ? m ? 2.4 : 3.4 : .9);
		}
		for (let i = 0; i < 6; i++) b.p(x + 5 + Math.cos(i * 1.1 + t * 7) * (3 + i % 3), -1 - Math.abs(Math.sin(t * 9 + i)) * 3, "eye");
	};
	const mascara$1 = (b, x, y, p, t) => {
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
			mascara$1(b, 8, Y(-98) + d, p, t);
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
		mascara$1(b, 37, Y(-62) + d, p, t);
		braco$2(b, 22, Y(-57), 24, Y(-43), 33, Y(-42), .5);
	}
	const barrilSolto = (r) => (b) => {
		b.ell(0, -9, 10, 9, "wood", .6);
		for (let i = 0; i < 4; i++) {
			const a = r + i * .785;
			b.line(-Math.cos(a) * 8, -9 - Math.sin(a) * 7, Math.cos(a) * 8, -9 + Math.sin(a) * 7, 1, "wood", -.9);
		}
		for (let a = 0; a < 6.28; a += .12) b.p(Math.cos(a) * 9, -9 + Math.sin(a) * 8, "rust", 1);
		b.ell(Math.cos(r) * 4, -9 + Math.sin(r) * 3, 2, 2, "ink");
	};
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
	function ralo(b, x, y, aberto, pronto, seca, t) {
		if (aberto) {
			const h = seca / 1.8;
			for (let j = -h; j <= h; j++) for (let i = -seca; i <= seca; i++) {
				const e = (i / seca) ** 2 + (j / h) ** 2;
				if (e < .9 + H(i >> 2, j >> 1) * .12) b.p(x + i, y + j, e > .84 ? "mar" : "mud", e > .84 ? 1.6 : .6 + H(x + i >> 1, y + j | 0, 3) * .8);
			}
			for (let a = 0; a < 18; a += .12) {
				const r = seca * .75 * (1 - a / 18);
				b.p(x + Math.cos(a - t * 9) * r, y + Math.sin(a - t * 9) * r / 1.8, "mar", 1.8);
			}
		}
		b.ell(x, y, 12, 6.5, "stone", .9);
		b.ell(x, y, 9.5, 5, "ink");
		if (aberto) return;
		for (let i = -8; i < 9; i += 4) b.line(x + i, y - 3, x + i, y + 3, 2, pronto ? "bronze" : "stone", pronto ? 1.1 : -.2);
		b.line(x - 9, y, x + 9, y, 2, pronto ? "bronze" : "stone", pronto ? 1.4 : 0);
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
	const veu$1 = (b, x, y, t, v, L, frente) => {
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
			veu$1(b, -1, Y(-92), t, v || .1, 88, false);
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
		veu$1(b, -3, Y(-100), t, v || -.1, 62, false);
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
	const estatua$1 = (treme, nova) => (b) => {
		const h = Math.min(1, nova * 4), y = (v) => v * h;
		b.poly([
			[-10, 0],
			[-8, y(-14)],
			[-5, y(-23)],
			[5, y(-24)],
			[9, y(-12)],
			[11, 0]
		], "sal", (x, v) => .5 - x * .09 + (Math.round(x * 1.3 + v * .5 + 90) % 6 === 0 ? -.9 : 0));
		b.ell(1, y(-28), 5, 6 * h, "sal", .3);
		b.rect(2, y(-29), 3, 2, "stone", .2);
		b.line(-5, y(-19), 6, y(-12), 3, "sal", .9);
		b.line(6, y(-12), 8, y(-20), 2, "sal", .6);
		for (const [x, q] of [
			[-9, -.4],
			[9, .4],
			[4, .1]
		]) ponta(b, x, 1, 7 * h, 2.5, q, 0);
		if (treme) {
			b.line(-2, y(-24), 2, y(-12), 1, "ember");
			b.line(2, y(-12), -3, y(-3), 1, "ember");
		}
	};
	const cristal = (k, i) => (b) => {
		const h = 24 * Math.min(1, k * 14) * Math.min(1, (.5 - k) * 6);
		for (const [x, m, q] of [
			[
				-6,
				.6,
				-.35
			],
			[
				5,
				.7,
				.3
			],
			[
				0,
				1,
				i % 2 ? .1 : -.1
			]
		]) ponta(b, x, 0, h * m, 4, q, .3);
	};
	const braseiro = (aceso, pronto, t) => (b) => {
		for (const x of [-7, 7]) b.line(x * .5, -14, x, 0, 2, "stone", -.6);
		b.line(0, -14, 0, 0, 2, "stone", -.9);
		b.poly([
			[-10, -20],
			[10, -20],
			[6, -13],
			[-6, -13]
		], "rust", -.2);
		b.rect(-11, -21, 23, 2, "bronze", .7);
		if (aceso) {
			const s = Math.sin(t * 9) * 2;
			b.poly([
				[-8, -21],
				[8, -21],
				[3 + s, -34],
				[-1 + s, -40],
				[-4, -31]
			], "ember");
			b.poly([
				[-5, -21],
				[5, -21],
				[1 + s, -32]
			], "fire");
			b.ell(0, -23, 3, 3, "hot");
		} else if (pronto) for (const x of [
			-6,
			-2,
			2,
			6
		]) b.ell(x, -21, 1.6, 1.4, x % 4 ? "ember" : "rust", 1);
	};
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
	// src/arte/mortes.js
	const lim$1 = (v) => Math.max(0, Math.min(1, v));
	const fase$2 = (k, a, b) => lim$1((k - a) / (b - a));
	/** Metade do sino caída de lado. lado: -1 esquerda, 1 direita; a: abertura de 0 a 1. */
	function meioSino(b, lado, a) {
		const g = lado * a * .22, px = lado * 44, py = -3, c = Math.cos(g), sn = Math.sin(g), dx = lado * a * 16, cai = a * 12;
		const vira = ([x, y]) => {
			const u = x - px, v = y - py;
			return [px + dx + u * c - v * sn, Math.min(0, py + cai + u * sn + v * c)];
		};
		const PERFIL = [
			[-76, 11],
			[-66, 15],
			[-40, 22],
			[-16, 30],
			[-7, 44],
			[-3, 44]
		];
		const perfil = (y) => {
			for (let k = 1; k < PERFIL.length; k++) {
				const [ya, xa] = PERFIL[k - 1], [yb, xb] = PERFIL[k];
				if (y <= yb) return xa + (xb - xa) * (y - ya) / (yb - ya);
			}
			return 44;
		};
		const corte = (y) => 2 + (Math.floor(-y / 6) % 2 ? 3 : 0) + H(Math.floor(-y / 6), lado + 3, 5) * 3;
		const fora = [], dentro = [];
		for (let y = -76; y <= -3; y += 2) {
			fora.push([lado * perfil(y), y]);
			dentro.push([lado * corte(y), y]);
		}
		fora.push([lado * 44, -3]);
		const casca = [...fora, ...dentro.reverse()].map(vira);
		b.poly(casca, "bronze", (x, y) => .2 + (Math.abs(x) > 26 ? -.5 : 0) + ((Math.round(y) + 66) % 18 === 0 ? 1 : 0) + (H(x | 0, y >> 2, 3) > .92 ? -.8 : 0));
		const oco = [];
		for (let y = -74; y <= -5; y += 2) oco.push([lado * corte(y), y]);
		for (let y = -5; y >= -74; y -= 2) oco.push([lado * (corte(y) + 4 + -y * .04), y]);
		b.poly(oco.map(vira), "bronze", -1.6);
		for (const [y0, l] of [
			[-5, 3],
			[-48, 1],
			[-66, 1]
		]) for (let k = 0; k < l; k++) {
			const y = y0 - k, xa = corte(y) + 4, xb = perfil(y);
			const [p0, p1] = [vira([lado * xa, y]), vira([lado * xb, y])];
			b.line(p0[0], p0[1], p1[0], p1[1], 1, "bronze", k === 0 ? 1.3 : .8);
		}
		for (let y = -70; y < -10; y += 1) {
			const [x0, y0] = vira([lado * (perfil(y) * .55), y]);
			if (H(y, lado, 6) > .35) b.p(x0, y0, "bronze", 1.4 - (y + 70) * .012);
		}
		const [x0, y0] = vira([lado * corte(-76), -76]), [x1, y1] = vira([lado * corte(-3), -3]);
		if (a < .6) b.line(x0, y0, x1, y1, 1, "ember", 0);
	}
	/** Ela, ajoelhada. bronze: 0 carne, 1 estátua. */
	function ajoelhada(b, t, bronze) {
		const m = (q) => bronze >= 1 || H(q, 7) < bronze ? "bronze" : q % 2 ? "cloth" : "flesh", v = bronze >= 1 ? .3 : 0;
		b.poly([
			[-12, 0],
			[10, 0],
			[8, -9],
			[-9, -12]
		], m(1), (x) => .2 - x * .05 + v);
		b.poly([
			[-8, -10],
			[7, -9],
			[6, -34],
			[-6, -36]
		], m(2), (x) => .1 - x * .07 + v);
		b.line(-6, -32, 4, -22, 3, m(3), v);
		b.line(6, -32, 4, -22, 3, m(4), v + .2);
		b.ell(4, -21, 3, 3, m(5), v + .4);
		b.ell(3, -41, 6, 7, bronze >= 1 ? "bronze" : "bone", bronze >= 1 ? .5 : -.4);
		b.ell(5, -38, 2, 2, "ink");
		for (let i = 0; i < 9; i++) {
			const x = -4 + i * 1.4;
			b.line(x, -46, x - 3 + (bronze >= 1 ? 0 : Math.sin(t + i)), -30 + H(i, 4) * 12, 1, bronze >= 1 ? "bronze" : i % 3 ? "cloth" : "water", bronze >= 1 ? -.2 : .2);
		}
	}
	/** A borda do sino, solta: a coroa dela. */
	const coroa = (b) => {
		for (let i = -6; i <= 6; i++) b.p(i, -Math.round(Math.sqrt(36 - i * i) * .3), "bronze", 1.2);
		b.rect(-7, -2, 15, 3, "bronze", .5);
		for (const x of [
			-6,
			-2,
			2,
			6
		]) b.poly([
			[x - 1, -2],
			[x + 1, -2],
			[x, -6]
		], "bronze", 1.4);
		b.p(0, -1, "fire");
	};
	/** Tábuas soltas caindo, em coordenadas do sprite. */
	function tabuas(b, k) {
		for (let i = 0; i < 14; i++) {
			const q = fase$2(k, H(i, 1) * .3, .55 + H(i, 2) * .35), x0 = -32 + H(i, 3) * 60, y0 = -110 + H(i, 4) * 80;
			const x = x0 + (x0 < 0 ? -1 : 1) * q * (10 + H(i, 5) * 25), y = y0 + (0 - y0) * q * q, a = (H(i, 6) - .5) * 3 * q + (q >= 1 ? 1.5 : 0), L = 6 + H(i, 7) * 8;
			b.line(x - Math.cos(a) * L, Math.min(-1, y - Math.sin(a) * L), x + Math.cos(a) * L, Math.min(-1, y + Math.sin(a) * L), 2, "wood", .2 + H(i, 8) * .6);
		}
	}
	/** O que fica: a proa em pé e o afogado preso nela, braços abertos, olhando o mar. */
	function carranca(b, t) {
		b.poly([
			[-10, 0],
			[6, 0],
			[12, -30],
			[16, -62],
			[24, -96],
			[30, -104],
			[20, -100],
			[6, -70],
			[-4, -40]
		], "wood", (x, y) => .3 + (x + 10) * .02 + (Math.round(x * 1.3 + y * .5 + 99) % 7 < 1 ? -.9 : 0));
		for (let y = -90; y < -4; y += 11) b.line(-6 + (y + 90) * -.05, y, 14 - (y + 90) * .1, y + 2, 1, "rust", .5);
		b.poly([
			[12, -66],
			[19, -66],
			[22, -48],
			[15, -40]
		], "flesh", (x) => .3 - (x - 12) * .05);
		b.line(14, -64, 2, -74, 2, "flesh", .1);
		b.line(18, -64, 30, -76, 2, "flesh", .3);
		b.ell(21, -71, 4.5, 5.5, "bone", .8);
		b.p(23, -72, "ink");
		b.ell(23, -67, 1.2, 1.6, "ink");
		for (let i = 0; i < 5; i++) b.line(18 + i, -76, 16 + i + Math.sin(t * 1.3 + i) * .6, -62 + H(i, 9) * 8, 1, i % 2 ? "water" : "cloth", .1);
		b.chain([
			[4, -40],
			[12, -52],
			[20, -44]
		], "rust");
	}
	/** A lanterna falsa, apagada, no chão. */
	const lanternaFalsa = (b) => {
		b.poly([
			[-5, -9],
			[5, -9],
			[2, -13],
			[-2, -13]
		], "bronze", .8);
		b.rect(-4, -8, 9, 11, "ink");
		for (const x of [
			-4,
			0,
			4
		]) b.rect(x, -9, 1, 12, "bronze", .6);
		b.rect(-5, 3, 11, 2, "bronze", 1);
		b.p(0, -3, "ember");
	};
	/** Respingos do tonel estourando, em volta do tronco. */
	function respingos(b, k) {
		const q = fase$2(k, .2, .55);
		if (q <= 0 || q >= 1) return;
		for (let i = 0; i < 40; i++) {
			const a = -Math.PI * (.1 + H(i, 1) * .8), v = 30 + H(i, 2) * 40, x = Math.cos(a) * v * q, y = -50 + Math.sin(a) * v * q + 70 * q * q;
			b.rect(x, Math.min(-1, y), 3, 3, i % 3 ? "water" : "hot", 1.6);
		}
	}
	/** A poça que corre até a borda: comprimento de 0 a 1, em coordenadas do mundo a partir dele. */
	function rio(b, x, y, k, t, fundo = 178) {
		const q = fase$2(k, .35, .9), alto = fundo - y;
		if (q <= 0) return;
		for (let j = 0; j <= alto * q; j++) {
			const w = 14 - j * .04 + Math.sin(j * .3 + t * 3) * 2, cx = x + Math.sin(j * .07) * 10;
			for (let i = -w; i <= w; i++) b.p(cx + i, y + j, H(i | 0, j + Math.floor(t * 8), 4) > .93 ? "hot" : "water", 1.3 - Math.abs(i) / w * .7);
		}
		b.ell(x, y, 30 * Math.min(1, q * 2), 8 * Math.min(1, q * 2), "water", 1.4);
		for (let r = 0; r < 3; r++) {
			const R = (t * 14 + r * 12) % 36 + 8;
			for (let a = 0; a < 6.3; a += .12) if (H(a * 10 | 0, r) > .3) b.p(x + Math.cos(a) * R, y + Math.sin(a) * R / 2.6, "water", 1.8 - R / 30);
		}
		for (let i = 0; i < 5; i++) b.line(x - 20 + i * 9, y - 1, x - 16 + i * 9, y - 1, 1, "water", 1.6 + Math.sin(t * 2 + i));
	}
	/** A máscara de chafariz, seca, deitada. */
	const mascara = (b) => {
		b.ell(0, -5, 7, 6, "stone", .7);
		b.ell(-3, -7, 1.5, 1.5, "ink");
		b.ell(3, -7, 1.5, 1.5, "ink");
		b.ell(0, -2, 2.5, 2, "ink");
		b.rect(-1, -2, 3, 4, "stone", .2);
		b.line(-7, -5, -9, -9, 1, "rust", .4);
	};
	/** Grãos levados pelo vento. vento: ângulo, como em salina.ts. */
	function graosSal(b, k, vento) {
		const q = fase$2(k, 0, .8);
		if (q <= 0 || q >= 1) return;
		for (let i = 0; i < 60; i++) {
			const s = (q * 1.6 + H(i, 1)) % 1, x0 = -30 + H(i, 2) * 60, y0 = -110 + H(i, 3) * 100, d = s * 90;
			b.p(x0 + Math.cos(vento) * d, y0 + Math.sin(vento) * d / 1.8 - s * 10, "sal", 1 - s);
		}
	}
	/** O pilar: um bloco de sal que ainda tem o véu, os ombros e a cabeça virada para o mar. h: de 0 a 1 enquanto se forma. */
	function pilarSal(b, h = 1) {
		const y = (v) => v * h;
		b.poly([
			[-12, 0],
			[-10, y(-30)],
			[-8, y(-56)],
			[-5, y(-62)],
			[6, y(-62)],
			[9, y(-54)],
			[11, y(-28)],
			[13, 0]
		], "sal", (x, v) => .4 - x * .06 + (Math.round(x * 1.2 + v * .6 + 90) % 7 === 0 ? -.8 : 0));
		b.ell(0, y(-68), 5, 6 * h, "sal", .7);
		b.poly([
			[-6, y(-72)],
			[4, y(-74)],
			[10, y(-60)],
			[14, y(-34)],
			[8, y(-40)],
			[5, y(-62)]
		], "sal", 1.1);
		for (const [x, l] of [
			[-9, 9],
			[10, 7],
			[-3, 5]
		]) b.line(x, 0, x + (x < 0 ? -1 : 1), -l * h, 1, "sal", 1.4);
	}
	/** A aliança salgada. */
	const alianca = (b) => {
		for (let a = 0; a < 6.3; a += .3) b.p(Math.cos(a) * 4, -4 + Math.sin(a) * 2.5, "bronze", 1.3);
		for (let i = 0; i < 4; i++) b.p(-3 + i * 2, -6 + H(i, 3) * 2, "sal", 1.6);
	};
	const lasca = (b) => {
		b.poly([
			[-6, 2],
			[6, 0],
			[3, -8],
			[-2, -9]
		], "nacar", (x, y) => .6 + (Math.round(x + y) % 3 ? 0 : .8));
		for (let a = 0; a < 7; a += .4) b.p(Math.cos(a) * a * .55, -4 + Math.sin(a) * a * .4, "contra", .8);
	};
	/** A peça no chão, esperando ser pega. */
	function brilhoPeca(b, x, y, t) {
		for (let i = 0; i < 6; i++) {
			const a = t * 1.5 + i * 1.05, r = 8 + Math.sin(t * 3 + i) * 2;
			b.p(x + Math.cos(a) * r, y - 5 + Math.sin(a) * r / 1.8, "fire", .6);
		}
	}
	// src/arte/itens.js
	const garrafa = (m, n) => (b) => {
		b.ell(0, 3, 5, 5, m, .8);
		b.rect(-2, -6, 4, 5, m, .6);
		b.rect(-2, -8, 4, 2, "wood", 1.5);
		b.rect(-3, 2, 6, 3, n, 1.4);
	};
	const casaco = (b, m) => {
		b.poly([
			[-4, -8],
			[4, -8],
			[7, 8],
			[-7, 8]
		], m, (x) => 1 - Math.abs(x + 2) * .2);
		b.line(-5, -6, -8, 3, 3, m, .8);
		b.line(5, -6, 8, 3, 3, m, .2);
		b.line(0, -6, 0, 8, 1, m, -1);
		b.rect(-3, -8, 6, 2, "rust", 1);
	};
	const bota = (b, m) => {
		b.rect(-4, -8, 6, 12, m, 1.1);
		b.rect(-4, 2, 11, 5, m, .9);
		b.rect(-4, -8, 6, 2, m, 2);
	};
	const cordao = (b) => {
		b.line(-5, -8, 0, -1, 1, "wood", 2);
		b.line(5, -8, 0, -1, 1, "wood", 2);
	};
	const lampada = (b, m) => {
		b.rect(-5, -6, 11, 2, m, 1.4);
		b.rect(-4, -4, 9, 10, "ember");
		b.ell(0, 1, 3, 4, "fire");
		b.rect(0, 0, 1, 4, "hot");
		for (const x of [-5, 5]) b.rect(x, -4, 1, 10, m, 1);
		b.rect(-5, 6, 11, 2, m, .9);
		b.line(-3, -8, 4, -8, 1, m, 1.4);
		b.p(-4, -7, m, 1);
		b.p(5, -7, m, 1);
	};
	/** Desenho de chão (pés no zero) centrado no quadro do item. */
	const centro = (f, dy) => (b) => {
		const o = b.oy;
		b.oy += dy;
		f(b);
		b.oy = o;
	};
	const ITENS = {
		arpao: (b) => {
			b.line(-7, 7, 3, -3, 2, "wood", 1.8);
			b.poly([
				[1, -5],
				[8, -8],
				[5, -1]
			], "bone", 1.2);
			b.chain([
				[-7, 7],
				[-2, 8],
				[3, 5]
			], "bone");
		},
		gancho: (b) => {
			for (const x of [-4, 4]) {
				b.rect(x - 2, 5, 5, 3, "wood", 1.4);
				b.line(x, 5, x, -4, 1, "stone", 2);
				b.line(x, -5, x + 3, -7, 1, "stone", 2);
				b.line(x + 3, -7, x + 4, -3, 1, "bone", 2);
			}
		},
		remo: (b) => {
			b.line(-7, 7, 1, -1, 2, "wood", 1.5);
			b.poly([
				[-1, -3],
				[5, -9],
				[8, -6],
				[3, 1]
			], "wood", 2);
			for (let i = 0; i < 4; i++) b.p(3 + i * 1.6, 1 - i * 2, "bone", 2);
		},
		ancora: (b) => {
			b.line(0, 7, 0, -6, 2, "rust", 1);
			b.line(-4, -4, 4, -4, 2, "wood", 1.4);
			b.line(-7, 2, 0, 7, 2, "rust", .8);
			b.line(7, 2, 0, 7, 2, "rust", .4);
			b.ell(0, -7, 2, 2, "rust", 1);
		},
		croque: (b) => {
			b.line(-7, 8, 4, -5, 2, "wood", 1.8);
			b.line(4, -5, 5, -9, 1, "bronze", 2);
			b.line(5, -9, 9, -7, 1, "bronze", 2);
			b.rect(2, -4, 3, 3, "ember");
		},
		matraca: (b) => {
			b.line(-7, 8, -1, 1, 2, "wood", 1.4);
			b.poly([
				[-3, -2],
				[4, -9],
				[9, -4],
				[2, 3]
			], "wood", 2);
			b.line(-1, -4, 4, 1, 1, "rust", 1.5);
			b.line(3, -8, 8, -3, 1, "rust", 1.5);
		},
		latao: (b) => lampada(b, "bronze"),
		lente: (b) => {
			lampada(b, "rust");
			b.ell(4, 1, 3, 5, "water", 1.8);
		},
		cega: (b) => {
			lampada(b, "wood");
			b.rect(0, -4, 5, 10, "wood", .6);
		},
		peixe: garrafa("oil", "bone"),
		salgado: garrafa("water", "bone"),
		ambar: garrafa("rust", "oil"),
		sueste: (b) => {
			b.ell(0, -1, 6, 5, "oil", .9);
			b.line(-9, 4, 7, 3, 3, "oil", 1.2);
		},
		capuz: (b) => {
			b.ell(0, 0, 6, 8, "cloth", 1.1);
			b.ell(2, 2, 3, 4, "ink");
		},
		elmo: (b) => {
			b.ell(0, -1, 7, 7, "bronze", 1);
			b.ell(1, -1, 3, 3, "ink");
			b.ell(1, -1, 2, 2, "water", 1);
			b.rect(-7, 5, 14, 3, "bronze", 1.4);
		},
		oleado: (b) => casaco(b, "oil"),
		rede: (b) => {
			casaco(b, "cloth");
			for (let i = -5; i < 6; i += 3) for (let j = -5; j < 7; j += 3) b.p(i, j, "bone", 1);
		},
		cracas: (b) => {
			casaco(b, "stone");
			for (const [x, y] of [
				[-3, -3],
				[3, 0],
				[-2, 4],
				[4, 5],
				[0, -1]
			]) b.ell(x, y, 1, 1, "bone", 1.2);
		},
		couro: (b) => bota(b, "wood"),
		feltro: (b) => {
			bota(b, "cloth");
			b.rect(-5, 6, 12, 2, "bone", .5);
		},
		chumbo: (b) => {
			bota(b, "stone");
			b.rect(-5, 5, 12, 3, "bronze", 1);
		},
		cutelo: (b) => {
			b.poly([
				[-8, -5],
				[5, -5],
				[5, 4],
				[-6, 3]
			], "stone", 2);
			b.line(-6, 3, 5, 4, 1, "bone", 3);
			b.p(-5, -2, "ink");
			b.line(5, -1, 10, -1, 2, "wood", 1);
		},
		apito: (b) => {
			b.ell(-2, 0, 5, 3, "bronze", 1.8);
			b.rect(2, -2, 7, 3, "bronze", 1.4);
			b.ell(-3, 0, 1.6, 1.2, "ink");
			b.line(-7, -1, -9, -6, 1, "rust", 1);
		},
		lencol: (b) => {
			for (let i = 0; i <= 8; i++) {
				const u = i / 8;
				b.ell(-8 + u * 16, Math.sin(u * 6) * 2, 2.4, 2, "cloth", 2 - i % 2 * .7);
			}
			b.p(8, 3, "water", 3);
		},
		mo: (b) => {
			b.poly([
				[-9, 6],
				[-7, -4],
				[-1, -7],
				[0, 6]
			], "stone", 1.2);
			b.poly([
				[2, 6],
				[2, -7],
				[8, -4],
				[9, 6]
			], "stone", .7);
			b.ell(1, 0, 1.5, 1.5, "ink");
			for (let i = 0; i < 4; i++) b.p(-8 + i * 5, 7, "sal", 2.6);
		},
		ramo: (b) => {
			b.line(0, 8, 0, -6, 1, "bone", 2);
			b.line(0, 1, -5, -4, 1, "bone", 2);
			b.line(0, -2, 5, -7, 1, "bone", 2.2);
			b.line(-5, -4, -7, -8, 1, "bone", 1.8);
			b.line(0, 4, 4, 1, 1, "bone", 1.8);
		},
		dente: (b) => {
			cordao(b);
			b.poly([
				[-3, 0],
				[4, 0],
				[0, 9]
			], "bone", 1.3);
		},
		no: (b) => {
			cordao(b);
			b.ell(0, 3, 5, 4, "bone", .8);
			b.ell(0, 3, 2, 1.5, "ink");
			b.line(-4, 6, 4, 0, 1, "bone", -.3);
		},
		mudo: (b) => {
			cordao(b);
			b.poly([
				[-2, -1],
				[2, -1],
				[5, 7],
				[-5, 7]
			], "bronze", (x) => 1.4 - Math.abs(x + 1) * .3);
		},
		vidro: (b) => {
			cordao(b);
			b.poly([
				[-4, 0],
				[2, -1],
				[5, 4],
				[0, 9],
				[-4, 6]
			], "water", (x) => 2 - x * .2);
		},
		badalo: centro(coroa, 4),
		lanterna: centro(lanternaFalsa, 3),
		odre: centro(mascara, 4),
		alianca: centro(alianca, 2),
		concha: centro(lasca, 3),
		querosene: garrafa("bronze", "rust"),
		sino: (b) => {
			b.rect(-1, -8, 3, 6, "wood", 1.5);
			b.poly([
				[-3, -2],
				[3, -2],
				[6, 6],
				[-6, 6]
			], "bronze", (x) => 1.6 - Math.abs(x + 1) * .25);
			b.ell(0, 7, 1, 1, "rust", 1);
		},
		grosso: (b) => {
			b.ell(0, 3, 7, 5, "wood", 1.2);
			b.ell(0, 0, 5, 2, "bone", 2);
			for (const x of [
				-3,
				0,
				3
			]) b.p(x, -3, "bone", 2);
		},
		sinal: (b) => {
			b.rect(-2, -4, 5, 10, "rust", 1.2);
			b.poly([
				[-3, -4],
				[4, -4],
				[0, -9]
			], "bone", 1);
			b.line(0, 6, 0, 9, 1, "wood", 2);
			b.p(1, 9, "fire");
		},
		atadura: (b) => {
			b.ell(0, 0, 7, 6, "bone", .7);
			b.ell(0, 0, 3, 2, "ink");
			b.rect(3, 3, 5, 4, "bone", .8);
		},
		ferro: (b) => {
			b.poly([
				[-7, 4],
				[-3, -5],
				[6, -3],
				[7, 5]
			], "rust", (x) => .9 - x * .08);
			b.p(-1, -1, "ink");
			b.p(4, 1, "ink");
		},
		craca: (b) => {
			for (const [x, y] of [
				[-4, 2],
				[3, 3],
				[0, -4]
			]) {
				b.ell(x, y, 4, 4, "bone", .7);
				b.ell(x, y, 1, 1, "ink");
			}
		},
		caco: (b) => b.poly([
			[-5, 6],
			[-2, -8],
			[5, -2],
			[4, 7]
		], "water", (x) => 1.8 - x * .25),
		corda: (b) => {
			for (const y of [
				-4,
				0,
				4
			]) b.ell(0, y, 7, 3, "oil", .6);
			b.ell(0, -4, 3, 1, "ink");
		},
		pagina: (b) => {
			b.poly([
				[-6, -8],
				[5, -7],
				[6, 8],
				[-5, 7]
			], "bone", .9);
			for (let y = -4; y < 6; y += 3) b.line(-3, y, 3, y + .4, 1, "stone", .6);
		}
	};
	const prontos$1 = {};
	/** O item como tela de 22x22, com contorno. Serve para a página e para o painel do jogo. */
	const tela$1 = (id) => prontos$1[id] ??= quadro$2(22, 22, 11, 11, ITENS[id]);
	/** Pinta um desenho solto, com luz igual em toda parte. */
	function quadro$2(n, h, x, y, f, fundo) {
		const b = new Buf(n, h);
		fundo?.(b);
		b.spr(x, y, f);
		const c = document.createElement("canvas");
		c.width = n;
		c.height = h;
		const g = c.getContext("2d");
		for (let i = 0; i < n * h; i++) if (b.m[i]) {
			const t = Math.max(0, Math.min(5, Math.round(2.6 + b.b[i]))), nome = names[b.m[i] - 1];
			g.fillStyle = "#" + R[nome].split(" ")[t];
			g.fillRect(i % n, i / n | 0, 1, 1);
		}
		return c;
	}
	const covo = (o) => (b) => {
		const y = o ? -5 : 5;
		b.ell(0, y - 9, 20, 12, "ink");
		for (let i = -18; i < 19; i += 6) b.line(i, y - 9 - Math.sqrt(1 - (i / 20) ** 2) * 12, i * .95, y - 9 + Math.sqrt(1 - (i / 20) ** 2) * 11, 1, "wood", 1.3);
		for (const k of [
			-7,
			0,
			7
		]) b.line(-19 + Math.abs(k), y - 9 + k, 19 - Math.abs(k), y - 9 + k, 1, "wood", 1);
		b.ell(-17, y - 9, 3, 6, "rust", .6);
		b.ell(-17, y - 9, 1, 3, "ink");
		b.chain([
			[0, y - 21],
			[12, y - 30],
			[26, -20],
			[30, -2]
		], "bone");
		if (!o) b.ell(0, 3, 24, 5, "mud", .5);
	};
	const cofre$1 = (o) => (b) => {
		b.rect(-17, -36, 35, 36, "stone", .1);
		b.rect(-17, -36, 35, 2, "stone", 1.2);
		for (const [x, y] of [
			[-15, -33],
			[15, -33],
			[-15, -3],
			[15, -3]
		]) b.p(x, y, "bronze", 2);
		b.rect(-13, -31, 27, 27, o ? "ink" : "stone", .7);
		if (o) {
			b.poly([
				[14, -32],
				[27, -37],
				[27, -1],
				[14, -4]
			], "stone", .5);
			b.ell(22, -19, 2, 3, "bronze", .6);
		} else {
			b.ell(0, -18, 7, 7, "bronze", .6);
			b.ell(0, -18, 3, 3, "ink");
			for (let i = 0; i < 4; i++) {
				const a = i * 1.57 + .8;
				b.line(Math.cos(a) * 3, -18 + Math.sin(a) * 3, Math.cos(a) * 9, -18 + Math.sin(a) * 9, 1, "bronze", 1.6);
			}
		}
		b.rect(-19, -2, 39, 4, "rust", .2);
	};
	const emPe = (o) => (b) => {
		b.rect(-6, -6, 5, 7, "cloth", .2);
		b.rect(2, -6, 5, 7, "cloth", -.2);
		b.poly([
			[-9, -5],
			[9, -5],
			[7, -34],
			[-7, -34]
		], "cloth", (x, y) => .6 - x * .1 + (y % 7 === 0 ? -.7 : 0));
		b.ell(0, -39, 5, 6, "flesh", .2);
		b.rect(-3, -40, 2, 2, o ? "eye" : "ink");
		b.rect(2, -40, 2, 2, o ? "eye" : "ink");
		b.line(-1, -35, 2, -35, 1, "ink");
		for (let i = -5; i < 6; i += 2) b.line(i, -45 + Math.abs(i) * .5, i * 1.3, -38 + H(i + 9) * 8, 1, "water", .5);
		b.line(-7, -31, -11, -13, 3, "cloth", .4);
		b.line(7, -31, o ? 12 : 17, o ? -13 : -22, 3, "cloth", .1);
		b.ell(o ? 12 : 18, o ? -11 : -22, 2, 2, "flesh", .5);
		b.ell(0, 1, 17, 3, "mud", .4);
	};
	const nicho = (o) => (b) => {
		b.poly([
			[-11, 0],
			[-11, -20],
			[0, -30],
			[11, -20],
			[11, 0]
		], "bronze", 1.2);
		b.poly([
			[-8, -1],
			[-8, -18],
			[0, -26],
			[8, -18],
			[8, -1]
		], "ink");
		if (!o) {
			b.ell(0, -10, 3, 4, "ember");
			b.ell(0, -9, 1.5, 2.5, "hot");
		}
	};
	/** O nicho ainda escondido: contorno falhado na parede, com brasa vazando e ar frio saindo. */
	const fresta = (t) => (b) => {
		const V = [
			[-11, 0],
			[-11, -20],
			[0, -30],
			[11, -20],
			[11, 0]
		];
		for (let i = 0; i < 4; i++) for (let k = 0; k < 20; k++) {
			if (H(i * 20 + k, 5) < .3) continue;
			const [a, c] = V[i], [d, e] = V[i + 1], x = a + (d - a) * k / 20, y = c + (e - c) * k / 20;
			b.p(x, y, "ink");
			if (H(i * 20 + k, 9) > .72) b.p(x + (x < 0 ? 1 : -1), y, "ember", Math.sin(t * 3 + k) * .8);
		}
		for (let i = 0; i < 7; i++) {
			const k = (t * .45 + H(i, 3)) % 1, x = (H(i, 4) - .5) * 20 + Math.sin(t * 2 + i) * 3, y = -24 + H(i, 6) * 18 + k * 26;
			if (k < .85) b.rect(x, y, 1, 3, "bone", .6 - k);
		}
	};
	const esconderijo = {
		arca,
		covo,
		cofre: cofre$1,
		emPe,
		nicho
	};
	const em = (x, y, a) => (d, o = 0) => [x + Math.cos(a) * d - Math.sin(a) * o, y + Math.sin(a) * d + Math.cos(a) * o];
	function armaNova(b, f, coat, t) {
		const g = f.golpe, ataca = f.estado === "ataque" && g, fase = (a, d) => ataca ? Math.max(0, Math.min(1, (f.t - a) / d)) : 0, ini = ataca ? fase(0, g.prepara) : 0, act = ataca ? fase(g.prepara, g.ativo) : 0, vol = ataca ? fase(g.prepara + g.ativo, g.volta) : 0;
		const braco = (x, y) => {
			b.line(4, -16, x, y, 3, coat, .5);
			b.ell(x, y, 1.5, 1.5, "bone", .6);
		};
		let a = -.35 - ini * 1.8 + act * 2.5 - vol * .35;
		if (f.estado === "troca") a = -2.2 + Math.min(1, f.t / .14) * 2.4;
		const rasto = (r) => {
			if (act > 0 && vol < .3) {
				for (let q = -1.9; q < a; q += .05) for (const k of [
					0,
					2,
					4
				]) if (H(q * 40 | 0, k) > .3) b.p(9 + Math.cos(q) * (r - k), -15 + Math.sin(q) * (r - k), k ? "bone" : "hot", 1.5);
			}
		};
		if (f.arma === "remo") {
			if (f.forma && ataca) {
				const s = act > 0 && act < 1 ? Math.sin(t * 70) * 2 : 0, e = act ? 8 : -ini * 3;
				braco(10 + e * .4, -13);
				b.line(4 + e + s, -13, 22 + e + s, -13, 2, "wood", 1.4);
				b.poly([
					[20 + e + s, -17],
					[42 + e + s, -16],
					[44 + e + s, -12],
					[20 + e + s, -9]
				], "stone", 1.2);
				for (let i = 0; i < 6; i++) b.poly([
					[22 + i * 3.6 + e + s, -9],
					[25 + i * 3.6 + e + s, -9],
					[23 + i * 3.6 + e + s, -6]
				], "bone", 1.4);
				return;
			}
			const q = em(9, -15, a);
			rasto(36);
			braco(9, -15);
			b.line(...q(-6), ...q(17), 2, "wood", 1.5);
			b.poly([
				q(16, -4),
				q(30, -5),
				q(34, 0),
				q(30, 5),
				q(16, 4)
			], f.forma ? "stone" : "wood", 1.6);
			if (f.forma) for (let i = 0; i < 4; i++) b.p(...q(18 + i * 4, 6), "bone", 2);
			return;
		}
		if (f.arma === "ancora") {
			const x = f.forma ? a * 1.1 : a, q = em(9, -15, x);
			rasto(26);
			braco(9, -15);
			b.line(...q(-3), ...q(21), 3, "rust", .9);
			b.line(...q(5, -5), ...q(5, 5), 2, "wood", 1.4);
			b.line(...q(22), ...q(14, -11), 3, "rust", .6);
			b.line(...q(22), ...q(14, 11), 3, "rust", .4);
			b.ell(...q(-4), 2, 2, "rust", 1);
			if (f.forma && act > 0) {
				const r = 14 + (act + vol) * 34;
				for (let z = 0; z < 6.28; z += .06) if (H(z * 40 | 0, r | 0) > .3) b.p(Math.cos(z) * r, Math.sin(z) * r * .42, "stone", 1.8);
			}
			return;
		}
		if (f.arma === "croque") {
			const e = -ini * 6 + act * 18 - vol * 12;
			braco(10 + e * .4, -14);
			b.line(-2 + e, -13, 34 + e, -15, 1, "wood", 1.8);
			b.line(34 + e, -15, 40 + e, -15, 1, "bronze", 2);
			b.line(35 + e, -15, 37 + e, -20, 1, "bronze", 2);
			b.line(37 + e, -20, 41 + e, -18, 1, "bronze", 2);
			if (f.forma) {
				const s = Math.round(Math.sin(t * 12));
				b.ell(39 + e, -16, 4, 4, "ember");
				b.ell(39 + e, -17, 2.5, 3, "fire");
				b.p(39 + e, -16, "hot");
				b.p(39 + e + s, -22, "fire");
			}
			return;
		}
		const abre = f.forma ? .5 : 0, q = em(9, -14, f.forma && ataca ? -.1 + Math.sin(t * 40) * .12 * (act > 0 ? 1 : 0) : a);
		if (!f.forma) rasto(27);
		braco(9, -14);
		b.line(...q(-4), ...q(12), 2, "wood", 1.4);
		for (const s of abre ? [-1, 1] : [0]) {
			const o = s * 7;
			b.poly([
				q(11, -4 + o),
				q(24, -5 + o * 1.3),
				q(24, 5 + o * 1.3),
				q(11, 4 + o)
			], "wood", 1.8 - Math.abs(s) * .4);
			b.line(...q(14, -4 + o), ...q(14, 4 + o), 1, "rust", 1.4);
			b.line(...q(21, -5 + o), ...q(21, 5 + o), 1, "rust", 1.4);
		}
		if (f.forma && act > 0) for (let k = 0; k < 4; k++) {
			const r = 22 + k * 16 + act * 14;
			for (let z = -.42; z < .42; z += .05) b.p(9 + Math.cos(z) * r, -14 + Math.sin(z) * r, "bone", 1.8 - k * .4);
		}
	}
	/** Ponte levadiça de tábuas, erguida contra a parede; o arpão em corrente a puxa e ela cai sobre o vão. */
	const ponte = (o) => (b) => {
		b.rect(-20, -3, 41, 5, "ink");
		for (let i = -18; i < 19; i += 4) b.p(i, -1, "water", H(i, 2) - .3);
		if (o) {
			b.rect(-19, -44, 39, 42, "ink");
			for (let y = -40; y < -4; y += 6) b.rect(-15 + (y % 12 ? 2 : 0), y, 31, 1, "stone", -1.1);
			b.ell(6, -18, 1.5, 2, "ember");
			b.poly([
				[-20, -4],
				[20, -4],
				[26, 10],
				[-26, 10]
			], "wood", (x, y) => .9 + (y + 4) * .05 + (Math.round(x + 40) % 7 < 1 ? -.9 : 0));
			b.line(-26, 10, 26, 10, 1, "wood", 1.2);
			b.chain([
				[-21, -44],
				[-24, -20],
				[-24, 8]
			], "bone");
			b.chain([
				[21, -44],
				[24, -20],
				[24, 8]
			], "bone");
		} else {
			for (let x = -18; x < 19; x += 6) b.rect(x, -44, 6, 42, "wood", .2 + H(x, 3) * .5 + (x % 12 ? -.3 : 0));
			for (const y of [
				-38,
				-22,
				-8
			]) b.rect(-19, y, 39, 2, "rust", .7);
			b.chain([
				[-17, -44],
				[-24, -52],
				[-30, -60]
			], "bone");
			b.chain([
				[17, -44],
				[24, -52],
				[30, -60]
			], "bone");
		}
		b.rect(-24, -50, 4, 52, "stone", .4);
		b.rect(21, -50, 4, 52, "stone", .2);
	};
	/** Parede de pedra rachada; a âncora a derruba e deixa um rombo com o entulho no chão. */
	const parede = (o) => (b) => {
		if (o) {
			b.poly([
				[-16, 0],
				[-17, -22],
				[-9, -36],
				[4, -38],
				[14, -30],
				[17, -12],
				[16, 0]
			], "ink");
			for (let i = 0; i < 9; i++) b.rect(-20 + H(i, 3) * 40, -3 - H(i, 5) * 4, 3 + H(i, 7) * 4, 3, "stone", .2 + H(i, 9) * .6);
			return;
		}
		for (let y = -40; y < 0; y += 8) for (let x = -20 + (y / 8 % 2 ? 0 : 6); x < 20; x += 12) b.rect(x, y, 11, 7, "stone", .15 + H(x, y) * .5);
		for (const [x0, y0, x1, y1] of [
			[
				-2,
				-40,
				3,
				-28
			],
			[
				3,
				-28,
				-4,
				-18
			],
			[
				-4,
				-18,
				5,
				-8
			],
			[
				5,
				-8,
				1,
				0
			],
			[
				3,
				-28,
				12,
				-24
			]
		]) b.line(x0, y0, x1, y1, 1, "ink");
	};
	const trava = {
		ponte,
		parede
	};
	// src/toque.ts
	const consulta = (q) => typeof matchMedia === "function" ? matchMedia(q) : {
		matches: false,
		addEventListener() {}
	};
	const TOQUE = consulta("(pointer: coarse)").matches;
	// src/jogo/regras.ts
	const SALA = {
		x0: 14,
		x1: 306,
		y0: 94,
		y1: 172
	};
	const RUA = {
		largura: 1280,
		sala: {
			x0: 14,
			x1: 1266,
			y0: 98,
			y1: 172
		},
		adiante: 30,
		suave: 3.2,
		lugares: [
			[0, "Casario"],
			[390, "Mercado de peixe"],
			[620, "Mureta da doca"],
			[950, "Adro da igreja"]
		],
		redeiros: [
			[250, 130],
			[455, 118],
			[560, 156],
			[1050, 124],
			[1130, 158]
		],
		farolete: {
			x: 650,
			y: 112
		},
		moreias: 760,
		arca: 870,
		adro: 945,
		porta: 1180
	};
	const FAROLEIRO = {
		chama: 100,
		folego: 100,
		passo: 62,
		folegoPorSeg: 40,
		esperaFolego: .4,
		esquiva: {
			custo: 22,
			dura: .34,
			invencivel: .24,
			vel: 175
		},
		casacos: {
			oleado: {
				dano: 1,
				esquiva: 1
			},
			rede: {
				dano: 1.15,
				esquiva: 1.35
			},
			cracas: {
				dano: .8,
				esquiva: .85
			}
		},
		dor: .28,
		querosene: 34,
		beber: .7,
		abrirArca: 1.3
	};
	const REVIDE = {
		fracao: .75,
		janela: 2.4,
		perdaPorSeg: 45,
		porDano: .9,
		bonusTroca: 1.7
	};
	const GOLPES = {
		arpao: [{
			custo: 16,
			dano: 14,
			alcance: 46,
			prepara: .16,
			ativo: .08,
			volta: .22,
			impacto: 12
		}, {
			custo: 24,
			dano: 8,
			alcance: 78,
			prepara: .2,
			ativo: .16,
			volta: .34,
			impacto: 20
		}],
		gancho: [{
			custo: 9,
			dano: 7,
			alcance: 29,
			prepara: .07,
			ativo: .06,
			volta: .12,
			impacto: 6
		}, {
			custo: 30,
			dano: 16,
			alcance: 50,
			prepara: .1,
			ativo: .4,
			volta: .16,
			impacto: 14
		}],
		remo: [{
			custo: 20,
			dano: 13,
			alcance: 41,
			prepara: .2,
			ativo: .12,
			volta: .25,
			impacto: 15,
			todos: true
		}, {
			custo: 28,
			dano: 6,
			alcance: 44,
			prepara: .22,
			ativo: .48,
			volta: .3,
			impacto: 6,
			vezes: 4
		}],
		ancora: [{
			custo: 34,
			dano: 27,
			alcance: 39,
			prepara: .38,
			ativo: .1,
			volta: .42,
			impacto: 36,
			todos: true
		}, {
			custo: 42,
			dano: 22,
			alcance: 56,
			prepara: .5,
			ativo: .12,
			volta: .48,
			impacto: 42,
			todos: true,
			roda: true
		}],
		croque: [{
			custo: 13,
			dano: 9,
			alcance: 56,
			prepara: .15,
			ativo: .08,
			volta: .19,
			impacto: 8
		}, {
			custo: 18,
			dano: 7,
			alcance: 56,
			prepara: .18,
			ativo: .1,
			volta: .26,
			impacto: 10,
			fogo: 4
		}],
		matraca: [{
			custo: 18,
			dano: 15,
			alcance: 35,
			prepara: .2,
			ativo: .1,
			volta: .23,
			impacto: 24
		}, {
			custo: 30,
			dano: 4,
			alcance: 82,
			prepara: .32,
			ativo: .18,
			volta: .38,
			impacto: 30,
			todos: true,
			estrondo: true
		}]
	};
	const TROCA = {
		custo: 12,
		dano: 13,
		alcance: 40,
		dura: .26,
		acerta: .1,
		janela: .35,
		impacto: 16
	};
	const COSTAS = 1.5;
	const CINTO = {
		isca: 3.2,
		longe: 105,
		sal: 74,
		impactoSal: 28,
		sinal: 6,
		atadura: 12
	};
	const REDEIRO = {
		vida: 78,
		passo: 27,
		visao: 92,
		equilibrio: 34,
		atordoado: .95,
		garra: {
			prepara: .58,
			ativo: .14,
			volta: .75,
			alcance: 32,
			dano: 24
		},
		bote: {
			prepara: .72,
			ativo: .3,
			volta: .95,
			alcance: 24,
			dano: 30,
			vel: 190
		}
	};
	const MOREIA = {
		vida: 36,
		passo: 58,
		equilibrio: 16,
		atordoada: .9,
		medo: 50,
		longe: 82,
		perto: 48,
		espera: 2.1,
		ousada: .9,
		prepara: .55,
		bote: .34,
		vel: 235,
		volta: .8,
		raio: 13,
		dano: 15
	};
	const ARENA = {
		x0: 16,
		x1: 304,
		y0: 90,
		y1: 163
	};
	const SINO = {
		isca: 2.6,
		recarga: 14
	};
	const SINEIRA = {
		vida: 520,
		raio: 26,
		passo: 24,
		pausa: .75,
		equilibrio: 130,
		atordoada: 2.8,
		audicao: 420,
		silencio: 3.2,
		danoTonta: 1.5,
		danoRachadura: 1.35,
		varrida: {
			prepara: .8,
			ativo: .55,
			volta: .9,
			alcance: 92,
			largura: 16,
			dano: 24
		},
		salto: {
			prepara: .6,
			ar: .6,
			volta: 1.1,
			alcance: 36,
			dano: 32,
			onda: 14
		},
		dobre: {
			prepara: .9,
			vezes: 3,
			intervalo: .7,
			volta: 1,
			dano: 14
		}
	};
	/** Morte de chefe: segundos da animação até a peça ficar no chão; raio para pegar. */
	const MORTE = {
		dura: 3.4,
		raio: 24
	};
	const PREPARO = {
		feltro: .35,
		capuz: .8,
		mudo: .7,
		cega: .45,
		chumbo: .3,
		peixe: 1.6,
		ambar: .4,
		lente: .55
	};
	const BARULHO = {
		passo: .4,
		ataque: .55,
		acerto: .7,
		esquiva: .9,
		querosene: .3
	};
	const LENTE = {
		aberta: 7,
		recarga: 13
	};
	const NAUFRAGADOR = {
		vida: 560,
		raio: 24,
		passo: 22,
		pausa: .7,
		equilibrio: 140,
		cego: 2.8,
		danoCego: 1.6,
		quebra: 1.5,
		faro: 190,
		facho: 260,
		abertura: .34,
		foco: .7,
		perto: 44,
		paciencia: 5.5,
		estaca: {
			intervalo: .48,
			cai: .62,
			raio: 16,
			volta: .95,
			dano: 20
		},
		clarao: {
			prepara: 1.05,
			trava: .7,
			ativo: .5,
			largura: 13,
			volta: 1.05,
			dano: 28
		},
		garra: {
			prepara: .7,
			frente: 34,
			raio: 32,
			dano: 22,
			volta: .95
		},
		bote: {
			prepara: .75,
			trava: .5,
			ativo: .5,
			vel: 260,
			dano: 26,
			volta: 1.1
		},
		fogos: {
			prepara: .8,
			vel: 46,
			vida: 7,
			volta: 1,
			dano: 13
		}
	};
	const RALO = {
		aberto: 8,
		recarga: 18,
		isca: 7,
		seca: 40,
		prende: 22
	};
	const AGUADEIRO = {
		vida: 600,
		raio: 24,
		passo: 24,
		pausa: .7,
		equilibrio: 150,
		preso: 2.8,
		danoPreso: 1.6,
		estoura: 1.3,
		perto: 40,
		paciencia: 4.5,
		sente: {
			leve: 64,
			passo: 210,
			ataque: 120,
			esquiva: 400
		},
		isca: {
			longe: 110,
			dura: 2
		},
		canga: {
			prepara: .85,
			trava: .6,
			raio: 30,
			dano: 26,
			volta: 1.1,
			onda: 130,
			velOnda: 120,
			danoOnda: 12
		},
		jato: {
			prepara: .9,
			trava: .6,
			ativo: .4,
			largura: 11,
			volta: .95,
			dano: 10,
			apaga: 5
		},
		barril: {
			prepara: .7,
			vel: 105,
			devolve: 210,
			dano: 18,
			danoNele: 30,
			impacto: 55,
			volta: .9
		},
		inunda: {
			prepara: 1.1,
			dura: 7
		},
		investida: {
			prepara: .7,
			trava: .45,
			ativo: .5,
			vel: 270,
			volta: 1,
			dano: 22
		}
	};
	const BRASEIRO = {
		aceso: 7,
		recarga: 17,
		alcance: 130,
		racha: 30
	};
	const VIUVA = {
		vida: 620,
		raio: 25,
		raioMagra: 16,
		passo: 22,
		pausa: .7,
		equilibrio: 150,
		rachada: 2.8,
		danoRachada: 1.6,
		desmorona: 1.5,
		perto: 40,
		paciencia: 5.5,
		fumo: {
			vel: 52,
			dura: 3.4
		},
		salgado: 3,
		lento: .55,
		cauda: {
			prepara: .75,
			raio: 54,
			raioMagra: 40,
			dano: 22,
			volta: 1
		},
		cristais: {
			prepara: .8,
			trava: .55,
			quantos: 13,
			passo: .055,
			raio: 12,
			dano: 20,
			volta: 1.1
		},
		abraco: {
			prepara: .75,
			trava: .5,
			ativo: .5,
			vel: 250,
			dano: 18,
			volta: 1.1
		},
		pranto: {
			prepara: .8,
			maximo: 6,
			dano: 12,
			volta: .9
		},
		some: {
			dura: 1.15,
			raio: 30,
			dano: 20
		}
	};
	const CTHULHU = {
		vida: 960,
		tomba: 4.4,
		danoTomba: 1.6,
		ruge: 2,
		lance: .9,
		tentaculo: {
			vida: 40,
			corta: 34,
			avisa: .9,
			raio: 22,
			danoErgue: 16,
			prepara: .8,
			trava: .3,
			alcance: 92,
			largura: 12,
			dano: 20,
			preso: 1.1
		},
		garra: {
			altura: 30,
			mira: 1.05,
			trava: .25,
			cai: .14,
			raio: 32,
			dano: 26,
			fica: 1.7
		},
		mar: {
			aviso: 1.1,
			entre: 1.25,
			vel: 130,
			vao: 14,
			dano: 20
		},
		eco: {
			aviso: 1.3,
			vel: 235,
			faixa: 11,
			dano: 22
		},
		olhar: {
			prepara: .9,
			dura: 2.6,
			abre: .2,
			enche: 1.3,
			passa: .07,
			dano: 22
		},
		clava: {
			avisa: 1.15,
			dura: .6,
			faixa: 18,
			dano: 30
		}
	};
	/** Segunda metade: pausa multiplica o descanso entre golpes; aviso, o tempo de preparo que você vê antes do golpe. Cthulhu: descanso por parte da luta. */
	const FURIA = {
		sineira: {
			pausa: .6,
			aviso: .82
		},
		naufragador: {
			pausa: .62,
			aviso: .84
		},
		aguadeiro: {
			pausa: .6,
			aviso: .82
		},
		salina: {
			pausa: .62,
			aviso: .84
		},
		cthulhu: [
			.9,
			.6,
			.45
		]
	};
	/** Habilidades novas da segunda fase de cada chefe. */
	const HABILIDADE = {
		olhar: {
			prepara: 1,
			faixa: 7,
			dano: 18,
			cada: 3
		},
		maos: {
			prepara: .9,
			raio: 16,
			agarra: 1,
			cada: 4.5
		},
		ralo: {
			prepara: 1,
			raio: 34,
			dano: 10,
			cada: 5,
			forca: 160
		},
		estatuas: {
			vel: 9,
			toque: 11,
			lento: 1.5,
			fator: .5
		},
		olho: {
			prepara: 1.2,
			raio: 14,
			dano: 16,
			cada: 4
		}
	};
	/** Quanto a tela para quando um golpe acerta, em segundos: leve, pesado (âncora, remo ou pelas costas) e o que mata. */
	const IMPACTO = {
		leve: .05,
		pesado: .09,
		morte: .12
	};
	// src/desenhoMorte.ts
	const PECA = {
		badalo: coroa,
		lanterna: lanternaFalsa,
		odre: mascara,
		alianca,
		concha: lasca
	};
	/** De 0 a 1 ao longo da morte. */
	const kMorte = (t) => t / MORTE.dura;
	const fase$1 = (k, a, b) => Math.max(0, Math.min(1, (k - a) / (b - a)));
	/** A peça esperando no chão, brilhando. */
	function desenhaPeca(b, coisas, luzes, x, y, amuleto, t) {
		coisas.push([y, () => {
			b.shade(x, y + 1, 7, 2);
			b.spr(x, y + Math.round(Math.sin(t * 2.5)), PECA[amuleto]);
			brilhoPeca(b, x, y, t);
		}]);
		luzes.push([
			x,
			y - 6,
			30 + Math.sin(t * 4) * 3,
			.6
		]);
	}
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
	const ancora$1 = (q) => {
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
				ancora$1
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
		b.spr(120, 102, ancora$1);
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
	const LARGA = 1280;
	const LUZ_LARGA = [
		[
			66,
			46,
			40,
			.5
		],
		[
			214,
			44,
			38,
			.45
		],
		[
			330,
			52,
			40,
			.5
		],
		[
			452,
			52,
			40,
			.5
		],
		[
			560,
			42,
			38,
			.45
		],
		[
			700,
			66,
			44,
			.5
		],
		[
			905,
			66,
			44,
			.5
		],
		[
			1010,
			46,
			38,
			.45
		],
		[
			1140,
			58,
			40,
			.5
		],
		[
			1220,
			58,
			40,
			.5
		],
		[
			1180,
			30,
			46,
			.35
		]
	];
	const CASAS_DA_RUA = [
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
			108,
			62,
			4,
			2
		],
		[
			172,
			44,
			14,
			3
		],
		[
			220,
			60,
			0,
			4
		],
		[
			284,
			48,
			10,
			5
		],
		[
			334,
			52,
			6,
			3
		],
		[
			516,
			46,
			12,
			2
		],
		[
			564,
			56,
			2,
			1
		],
		[
			950,
			52,
			10,
			4
		],
		[
			1004,
			60,
			2,
			5
		]
	];
	function ruaLarga() {
		const longe = new Buf(440, 180);
		ceu(longe, 0, 440, 92, 236, 20);
		for (let i = 0, x = -6; x < 440; i++) {
			const w = 10 + H(i, 8) * 14, h = 8 + H(i, 9) * 16;
			longe.poly([
				[x, 92],
				[x, 82 - h],
				[x + w / 2, 74 - h],
				[x + w, 82 - h],
				[x + w, 92]
			], "cloth", -.9);
			if (H(i, 3) > .6) longe.rect(x + w / 2 - 1, 84 - h, 2, 2, "win");
			x += w - 1;
		}
		const meio = new Buf(760, 180);
		for (let x = 0; x < 760; x++) for (let y = 72 + Math.round(Math.sin(x * .03) * 2); y < 92; y++) meio.p(x, y, "mud", .3 + (Math.sin(x * .07 + y * .8) > .85 ? .8 : 0));
		meio.poly([
			[402, 74],
			[405, 28],
			[417, 28],
			[420, 74]
		], "stone", (x) => .7 - (x - 402) * .09);
		meio.rect(404, 20, 14, 8, "ink");
		meio.poly([
			[401, 20],
			[421, 20],
			[411, 10]
		], "rust", .3);
		for (const y of [40, 58]) meio.rect(403, y, 17, 6, "rust", .2);
		meio.spr(330, 84, boat);
		meio.spr(500, 86, boat, { flip: true });
		meio.spr(650, 84, popa);
		const b = new Buf(LARGA, 180);
		cobbles(b, 84, 180);
		for (const [x, w, top, s] of CASAS_DA_RUA) house(b, x, w, top, s);
		for (let i = 0; i < 3; i++) {
			const x = 396 + i * 40, c = [
				"rust",
				"cloth",
				"oil"
			][i];
			for (const q of [x, x + 32]) b.rect(q, 52, 2, 36, "wood", .3);
			b.rect(x, 74, 34, 4, "wood", .8);
			b.rect(x, 78, 34, 9, "wood", -.5);
			for (let j = 0; j < 36; j++) b.line(x - 1 + j, 46, x - 2 + j * 1.06, 56 + (j % 6 < 3 ? 2 : 0), 1, c, j % 12 < 6 ? .7 : -.3);
			for (let j = 0; j < 5; j++) b.ell(x + 5 + j * 6, 72, 2.4, 2, j % 2 ? "flesh" : "bone", .1);
		}
		b.rect(622, 76, 326, 10, "stone", .5);
		for (let x = 622; x < 948; x += 9) b.rect(x, 77, 1, 9, "stone", -1);
		b.rect(621, 74, 328, 3, "stone", 1.2);
		for (let x = 622; x < 948; x++) if (H(x, 3) > .5) b.rect(x, 77, 1, H(x, 4) * 6, "water", .1);
		for (const x of [
			640,
			700,
			770,
			840,
			905
		]) {
			b.rect(x - 2, 60, 4, 15, "wood", .4);
			b.rect(x - 3, 58, 6, 3, "wood", 1);
			if (x == 700 || x == 905) {
				b.rect(x - 2, 60, 4, 1, "wood");
				aro(b, x, 50);
				b.line(x, 48, x, 58, 1, "bronze", .6);
			}
		}
		b.rect(1090, 30, 180, 56, "stone", -.1);
		for (let y = 30; y < 86; y++) for (let x = 1090; x < 1270; x++) if (y % 8 == 0 || (x + (y >> 3) % 2 * 9) % 18 == 0) b.tint(x, y, -.9);
		b.poly([
			[1128, 32],
			[1180, -14],
			[1232, 32]
		], "stone", (x, y) => y % 8 == 0 ? -1 : .2);
		b.line(1128, 32, 1180, -14, 2, "stone", 1.1);
		b.line(1180, -14, 1232, 32, 2, "stone", .5);
		for (const x of [1088, 1250]) {
			b.rect(x, 6, 24, 80, "stone", .5);
			b.rect(x, 6, 5, 80, "stone", 1.1);
			b.rect(x + 19, 6, 5, 80, "stone", -.7);
			for (let y = 14; y < 86; y += 8) b.rect(x, y, 24, 1, "stone", -.6);
			b.rect(x - 2, 4, 28, 4, "stone", 1);
			b.poly([
				[x + 7, 40],
				[x + 7, 24],
				[x + 12, 18],
				[x + 17, 24],
				[x + 17, 40]
			], "ink");
		}
		for (let y = -10; y <= 10; y++) for (let x = -10; x <= 10; x++) {
			const r = Math.hypot(x, y);
			if (r < 10) b.p(1180 + x, 24 + y, r > 8.4 ? "stone" : Math.abs(Math.sin(Math.atan2(y, x) * 4)) < .2 ? "ink" : [
				"aurora",
				"mar",
				"rust"
			][Math.floor(H(x >> 2, y >> 2) * 3)], r > 8.4 ? 1.3 : 1);
		}
		b.poly([
			[1160, 88],
			[1160, 56],
			[1168, 44],
			[1180, 38],
			[1192, 44],
			[1200, 56],
			[1200, 88]
		], "stone", 1.1);
		b.poly([
			[1164, 88],
			[1164, 58],
			[1171, 48],
			[1180, 43],
			[1189, 48],
			[1196, 58],
			[1196, 88]
		], "ink");
		for (const x of [1140, 1220]) {
			b.rect(x - 4, 56, 8, 1, "bronze", 1);
			aro(b, x, 55);
		}
		for (let i = 0; i < 4; i++) b.rect(1156 - i * 4, 86 + i * 3, 48 + i * 8, 3, "stone", 1.1 - i * .15);
		for (const [x, y, f] of [
			[
				16,
				94,
				barril
			],
			[
				104,
				92,
				caixa
			],
			[
				214,
				94,
				corda
			],
			[
				300,
				95,
				caixa
			],
			[
				378,
				94,
				barril
			],
			[
				520,
				94,
				barril
			],
			[
				534,
				95,
				caixa
			],
			[
				726,
				93,
				corda
			],
			[
				800,
				96,
				ancora$1
			],
			[
				930,
				94,
				caixa
			],
			[
				1066,
				95,
				barril
			]
		]) {
			b.shade(x + 2, y, 12, 3);
			b.spr(x, y, f);
		}
		for (let i = 0; i < 14; i++) puddle(b, 40 + i * 92 + H(i, 31) * 30, 108 + H(i, 32) * 60, 14 + H(i, 33) * 14, 3 + H(i, 34) * 2);
		return {
			longe,
			meio,
			frente: b
		};
	}
	const portaIgreja = (aberta) => (b) => {
		const arco = (y) => y > -30 ? 15 : y > -40 ? 15 - (-30 - y) * .7 : 8 - (-40 - y) * 1.6;
		for (let y = -44; y < 0; y++) for (let x = -Math.floor(arco(y)); x <= arco(y); x++) if (aberta && Math.abs(x) < 10) b.p(x, y, y > -6 ? "cobble" : "rust", y > -6 ? .6 : -1.1 + (y + 44) * .03);
		else b.p(x, y, "wood", (x === 0 ? -2 : Math.abs(x) % 4 == 0 ? -.9 : .3) + (x < 0 ? .2 : -.2));
		if (aberta) {
			for (const x of [-5, 5]) {
				b.rect(x, -16, 2, 8, "bone", .8);
				b.p(x, -18, "fire");
				b.p(x, -17, "hot");
			}
			return;
		}
		for (const y of [-30, -12]) b.rect(-14, y, 29, 2, "rust", .8);
		for (const x of [-3, 3]) b.ell(x, -19, 1.5, 1.5, "bronze", 1.4);
	};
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
	function hud(g, f, t, st, rec, m) {
		const r = (x, y, w, h, c) => {
			g.fillStyle = c;
			g.fillRect(x, y, w, h);
		};
		r(8, 7, 18, 28, "#060a0f");
		r(9, 8, 16, 2, "#dcb95a");
		r(9, 32, 16, 2, "#8d8f52");
		r(13, 5, 8, 2, "#8d8f52");
		r(10, 10, 14, 22, "#12212a");
		r(10, 10, 1, 22, "#4a7462");
		r(23, 10, 1, 22, "#4a7462");
		const n = Math.round(20 * f);
		if (rec > 0) {
			const q = Math.max(1, Math.round(20 * rec)), y = Math.max(10, 32 - n - q);
			r(13, y, 9, q, "#7c321d");
			r(13, y, 9, 1, "#e0803a");
		}
		for (let i = 0; i < n; i++) {
			const k = i / n, w = Math.max(1, Math.round(9 * Math.sin((1 - k) * 2.3 + .45) * (.5 + f * .5))), s = Math.round(Math.sin(t * 9 + i * .7) * k * 1.4);
			r(17 - (w >> 1) + s, 31 - i, w, 1, k < .35 ? "#fff3c0" : k < .7 ? "#ffc64a" : "#f0802a");
		}
		r(29, 10, 64, 7, "#060a0f");
		for (let i = 0; i < 9; i++) {
			r(30 + i * 7, 11, 6, 5, "#060a0f");
			r(31 + i * 7, 12, 4, 3, i < st * 9 ? "#c4bd9c" : "#2c3a3d");
		}
		r(30, 20, 18, 14, "#060a0f");
		r(31, 21, 16, 12, "#1d343c");
		if (m.arma == "arpao") {
			if (m.forma) {
				for (let i = 0; i < 9; i++) r(33 + i, 29 - (i % 3 ? 1 : 0) - (i >> 2), 1, 1, "#c4bd9c");
				r(41, 23, 3, 4, "#efe4bf");
			} else {
				r(33, 27, 9, 1, "#a3753f");
				r(42, 25, 2, 5, "#efe4bf");
				r(44, 26, 1, 3, "#efe4bf");
			}
		} else if (m.forma) {
			r(34, 26, 10, 1, "#c4bd9c");
			r(34, 23, 1, 3, "#efe4bf");
			r(43, 27, 1, 3, "#efe4bf");
			r(38, 25, 2, 3, "#a3753f");
		} else for (const x of [35, 41]) {
			r(x, 24, 1, 6, "#c4bd9c");
			r(x, 24, 3, 1, "#efe4bf");
			r(x + 2, 25, 1, 2, "#efe4bf");
			r(x - 1, 29, 3, 2, "#a3753f");
		}
		if (m.frascos) r(50, 20, Math.min(6, m.frascos) * 7 + 1, 14, "#060a0f");
		for (let i = 0; i < Math.min(6, m.frascos); i++) {
			r(53 + i * 7, 21, 2, 3, "#a3753f");
			r(52 + i * 7, 24, 4, 7, "#e0803a");
			r(53 + i * 7, 26, 1, 3, "#ffc64a");
		}
	}
	const glyph = {
		A: [
			2,
			5,
			7,
			5,
			5
		],
		S: [
			3,
			4,
			2,
			1,
			6
		],
		I: [
			7,
			2,
			2,
			2,
			7
		],
		N: [
			5,
			7,
			7,
			7,
			5
		],
		E: [
			7,
			4,
			6,
			4,
			7
		],
		R: [
			6,
			5,
			6,
			5,
			5
		],
		O: [
			7,
			5,
			5,
			5,
			7
		],
		U: [
			5,
			5,
			5,
			5,
			7
		],
		F: [
			7,
			4,
			6,
			4,
			4
		],
		G: [
			7,
			4,
			5,
			5,
			7
		],
		D: [
			6,
			5,
			5,
			5,
			6
		],
		V: [
			5,
			5,
			5,
			5,
			2
		],
		L: [
			4,
			4,
			4,
			4,
			7
		],
		Z: [
			7,
			1,
			2,
			4,
			7
		],
		C: [
			3,
			4,
			4,
			4,
			3
		],
		H: [
			5,
			5,
			7,
			5,
			5
		],
		T: [
			7,
			2,
			2,
			2,
			2
		],
		" ": [
			0,
			0,
			0,
			0,
			0
		],
		0: [
			7,
			5,
			5,
			5,
			7
		],
		1: [
			2,
			6,
			2,
			2,
			7
		],
		2: [
			7,
			1,
			7,
			4,
			7
		],
		3: [
			7,
			1,
			3,
			1,
			7
		],
		4: [
			5,
			5,
			7,
			1,
			1
		],
		5: [
			7,
			4,
			7,
			1,
			7
		],
		6: [
			7,
			4,
			7,
			5,
			7
		],
		7: [
			7,
			1,
			2,
			2,
			2
		],
		8: [
			7,
			5,
			7,
			5,
			7
		],
		9: [
			7,
			5,
			7,
			1,
			7
		]
	};
	const text = (g, s, x, y, c) => {
		g.fillStyle = c;
		[...s].forEach((ch, i) => glyph[ch].forEach((r, j) => {
			for (let k = 0; k < 3; k++) if (r >> 2 - k & 1) g.fillRect(x + i * 4 + k, y + j, 1, 1);
		}));
	};
	// src/desenhoArena.ts
	const fundoArena = nave();
	const fundoProfano = nave(true);
	const desde$1 = /* @__PURE__ */ new WeakMap();
	function sangra(w, b, t) {
		if (!desde$1.has(w)) desde$1.set(w, t);
		const d = t - desde$1.get(w);
		for (let i = 0; i < 26; i++) {
			const x = Math.round(6 + H(i, 71) * 308), max = 24 + H(i, 73) * 50, ate = Math.min(max, (d - H(i, 74) * 4) * (5 + H(i, 72) * 9));
			if (ate <= 0) continue;
			for (let y = 0; y < ate; y++) {
				const g = Math.round(Math.sin(y * .21 + i) * .6);
				b.p(x + g, y, "sangue", 1.6 - y / 110);
				if (y < ate * .8 && H(i, y >> 2) > .35) b.p(x + g + 1, y, "sangue", .8);
			}
			b.rect(x - 1 + Math.round(Math.sin(ate * .21 + i) * .6), ate - 1, 2, 2 + Math.round(Math.sin(t * 3 + i) + 1) / 2, "sangue", 1.8);
			if (ate >= max) {
				const chao = 76 + H(i, 75) * 6, p = (d * (.7 + H(i, 76) * .5) + H(i, 77)) % 1, y = ate + (chao - ate) * p * p;
				if (p < .92) b.rect(x, y, 1, 2, "sangue", 1.6);
				else for (const k of [
					-2,
					-1,
					1,
					2
				]) b.p(x + k, chao - (2 - Math.abs(k)), "sangue", 1.4);
				b.ell(x, chao, Math.min(6, 1 + d * .25 * (.5 + H(i, 78))), Math.min(2, .6 + d * .06), "sangue", .9);
			}
		}
		for (let i = 0; i < 9; i++) {
			const x = 30 + H(i, 81) * 260, chao = 96 + H(i, 82) * 74, ciclo = 1.4 + H(i, 83) * 1.6, p = (d + H(i, 84) * ciclo) % ciclo / ciclo;
			if (d < H(i, 85) * 6) continue;
			b.ell(x, chao, Math.min(9, 1.5 + d * .22 * (.4 + H(i, 86))), Math.min(3.2, .8 + d * .08), "sangue", .7 + Math.sin(t * 1.3 + i) * .15);
			if (p < .8) {
				const y = chao * (p / .8) ** 2;
				b.rect(x, y - 3, 1, 3, "sangue", 1.5);
				b.p(x, y, "sangue", 2.2);
			} else if (p < .92) for (let k = 0; k < 6; k++) {
				const a = k / 6 * 6.28, r = (p - .8) * 60;
				b.p(x + Math.cos(a) * r, chao + Math.sin(a) * r * .35 - Math.sin((p - .8) * 26) * 3, "sangue", 1.8);
			}
		}
	}
	const anel = (b, x, y, r, m, falha, t = 0) => {
		for (let a = 0, n = Math.ceil(r * 5); a < n; a++) {
			const z = a / n * 6.283;
			if (H(a, Math.floor(t * 8)) > falha) b.p(x + Math.cos(z) * r, y + Math.sin(z) * r / 1.8, m);
		}
	};
	/** Película vermelha e escura sobre a nave enquanto o sino sangra; entra devagar e pulsa como um coração. */
	function peliculaDeSangue(g, w, t) {
		const k = Math.min(1, (t - (desde$1.get(w) ?? t)) / 2.5) * (.92 + Math.sin(t * 2.4) * .08);
		if (k <= 0) return;
		g.save();
		g.globalAlpha = k;
		g.globalCompositeOperation = "multiply";
		g.fillStyle = "rgb(206,118,118)";
		g.fillRect(0, 0, 320, 180);
		g.globalCompositeOperation = "source-over";
		const v = g.createRadialGradient(160, 100, 60, 160, 100, 210);
		v.addColorStop(0, "rgba(40,0,4,0)");
		v.addColorStop(1, "rgba(30,0,4,0.55)");
		g.fillStyle = v;
		g.fillRect(0, 0, 320, 180);
		g.restore();
	}
	function desenhaArena(w, b, coisas, luzes, t) {
		const s = w.s, e = s.estado, morta = e === "morta", k = e === "preparaVarrida" ? Math.min(1, s.t / (SINEIRA.varrida.prepara * .6)) : 0;
		for (const q of w.sinos) {
			const toca = q.tocando > 0;
			coisas.push([q.y, () => {
				b.shade(q.x, q.y, 17, 4);
				b.spr(q.x, q.y, cavalete$1(toca ? Math.sin(t * 16) * 4 : 0));
			}]);
			luzes.push([
				q.x,
				q.y - 22,
				toca ? 60 : 40,
				toca ? .8 : q.recarga > 0 ? .1 : .4
			]);
		}
		const o = w.ouvido;
		if (!morta && o.idade < 2.2) coisas.push([-1, () => anel(b, o.x, o.y, 9 + Math.sin(t * 8) * 2, "eye", .25 + o.idade * .3, t)]);
		if (e === "salto" || e === "preparaSalto") coisas.push([-1, () => {
			b.shade(s.para.x, s.para.y, 32, 13, -1.4);
			anel(b, s.para.x, s.para.y, SINEIRA.salto.alcance, "ember", .35, t);
		}]);
		for (const q of w.ondasSom) coisas.push([-1, () => {
			anel(b, q.x, q.y, q.r, q.dano ? "fire" : "eye", q.dano ? .15 : .55, t);
			if (q.dano) anel(b, q.x, q.y, q.r - 3, "ember", .4, t);
		}]);
		if (w.fase2 || morta) sangra(w, b, t);
		if (morta) {
			morte(w, b, coisas, luzes, t);
			return;
		}
		const treme = e === "atordoada" ? Math.round(Math.sin(t * 30) * 1.5) : e === "dobre" ? Math.round(Math.sin(t * 50)) : 0;
		const X = s.x + treme, Y = s.y - s.altura, L = s.lado;
		let mao = [43, -84], bola = {
			x: X + L * 66,
			y: s.y + 4,
			z: s.altura
		};
		if (e === "preparaVarrida") {
			mao = [43 - 11 * k, -84 - 32 * k];
			bola = {
				x: X + L * (66 - 96 * k),
				y: s.y - 4,
				z: 70 * k
			};
		} else if (e === "varrida") {
			const q = w.badalo;
			bola = {
				x: q.x,
				y: q.y,
				z: 3
			};
			mao = [Math.max(14, Math.cos(q.a) * 46), -80 + Math.sin(q.a) * 14];
		} else if (e === "volta" || e === "atordoada") mao = [40, -66];
		coisas.push([s.y, () => {
			b.shade(s.x, s.y + 1, 42 - s.altura * .4, 9, -1.3);
			b.spr(X, Y, (q) => sineira(q, e === "atordoada" ? t * 5 : t, mao, w.fase2, e === "dobre" || e === "preparaDobre"), {
				grande: true,
				flip: L === -1,
				claro: s.flash > 0 ? 2 : 0,
				falha: morta ? s.t / 2.6 : 0,
				sy: morta ? Math.max(.3, 1 - s.t * .25) : e === "preparaSalto" ? .9 : e === "atordoada" ? .93 : 1
			});
		}]);
		if (!morta) coisas.push([bola.y + .1, () => {
			b.shade(bola.x, bola.y + 1, 9, 3);
			const hx = X + L * mao[0], hy = Y + mao[1], by = bola.y - bola.z;
			b.chain([
				[hx, hy],
				[(hx + bola.x) / 2, (hy + by - 16) / 2 + 9],
				[bola.x, by - 17]
			], "bone");
			b.spr(bola.x, by, badalo, { claro: e === "preparaVarrida" && k >= 1 ? 1.5 : 0 });
		}]);
		luzes.push([
			s.x,
			s.y - 60,
			100,
			.34
		]);
		if (k >= 1) luzes.push([
			bola.x,
			bola.y - bola.z,
			40,
			.5
		]);
		if (w.fase2 && !morta) luzes.push([
			s.x + L * 6,
			Y - 22,
			50,
			e === "dobre" || e === "preparaDobre" ? .9 : .35
		]);
	}
	/** O sino racha, toca uma última vez e se abre; ela ajoelha e vira bronze; a borda rola até o chão. */
	function morte(w, b, coisas, luzes, t) {
		const s = w.s, k = kMorte(s.t), L = s.lado;
		if (k < .5) {
			const treme = Math.round(Math.sin(t * 50) * (1 + k * 2));
			coisas.push([s.y, () => {
				b.shade(s.x, s.y + 1, 42, 9, -1.3);
				b.spr(s.x + treme, s.y, (q) => sineira(q, t, [40, -66], true, k > .25), {
					grande: true,
					flip: L === -1,
					claro: k > .24 && k < .3 ? 2 : 0
				});
			}]);
			if (k > .25) coisas.push([300, () => {
				for (const d of [0, 7]) anel(b, s.x, s.y - 40, (k - .25) * 420 - d, "bronze", .2 + (k - .25) * 2.5, t);
			}]);
		} else {
			const a = fase$1(k, .5, .75), br = fase$1(k, .62, .92);
			coisas.push([s.y, () => {
				b.shade(s.x, s.y + 1, 48, 9, -1.3);
				b.spr(s.x, s.y, (q) => {
					meioSino(q, -1, a);
					meioSino(q, 1, a);
					ajoelhada(q, t, br);
				}, {
					grande: true,
					flip: L === -1,
					claro: k < .55 ? 1.5 : 0
				});
			}]);
		}
		const px = w.reliquia?.x ?? s.x + L * 30, py = w.reliquia?.y ?? s.y + 8;
		if (k >= .6 && k < 1) {
			const r = fase$1(k, .6, 1), x = s.x + L * (4 + 26 * r), y = s.y - 20 * (1 - r) * (1 - r) + 8 * r;
			coisas.push([y, () => b.spr(x, y, coroa)]);
		} else if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, px, py, "badalo", t);
		luzes.push([
			s.x,
			s.y - 40,
			70 + (k > .25 && k < .5 ? 60 : 0),
			.3
		]);
	}
	let tarde = {
		nome: "",
		k: 1,
		desde: 0
	};
	function vidaChefe(g, nome, k, partes = 2) {
		const r = (x, y, l, a, c) => {
			g.fillStyle = c;
			g.fillRect(x, y, l, a);
		};
		const fim = TOQUE ? 226 : 260, x = 64 + nome.length * 4 + 2, l = fim - 3 - x;
		r(60, 169, fim - 60, 9, "#060a0f");
		text(g, nome, 63, 171, "#efe4bf");
		r(x, 171, l, 5, "#2b1515");
		const agora = performance.now() / 1e3;
		if (tarde.nome !== nome || k > tarde.k) tarde = {
			nome,
			k,
			desde: agora
		};
		tarde.k = Math.max(k, tarde.k - Math.min(.1, agora - tarde.desde) * Math.max(.06, (tarde.k - k) * 2.2));
		tarde.desde = agora;
		r(x, 171, Math.ceil(l * tarde.k), 5, "#efe4bf");
		r(x, 171, Math.ceil(l * k), 5, "#b34f26");
		r(x, 171, Math.ceil(l * k), 1, "#e0803a");
		for (let i = 1; i < partes; i++) r(x + Math.round(l * i / partes), 171, 1, 5, "#060a0f");
	}
	// src/desenhoMacabro.ts
	const M = M$1;
	const comeco = /* @__PURE__ */ new WeakMap();
	/** Segundos desde que a segunda metade começou a ser desenhada. */
	function desde(w, t) {
		if (!comeco.has(w)) comeco.set(w, t);
		return t - comeco.get(w);
	}
	const sobe = (v) => Math.max(0, Math.min(1, v));
	const AFOGADOS = [
		[38, 152],
		[118, 122],
		[236, 168],
		[292, 130],
		[186, 106],
		[70, 112]
	];
	function afogados(w, b, coisas, t) {
		const d = desde(w, t);
		for (const [i, [x, y]] of [
			[200, 142],
			[96, 160],
			[262, 112]
		].entries()) {
			const a = sobe(Math.sin(t * .6 + i * 2.1) * 1.6 + .4) * sobe(d / 3);
			if (a > .05) {
				b.ell(x, y, 5, 2.4, "bone", -.6 + a * 1.2);
				b.p(x - 2, y - .5, "ink");
				b.p(x + 2, y - .5, "ink");
				b.rect(x - 1, y + 1, 2, 1, "ink");
			}
		}
		for (const [i, [x, y]] of AFOGADOS.entries()) {
			const k = sobe((d - i * .9) / 2.6);
			if (k <= 0) continue;
			coisas.push([y, () => {
				const P = (px, py, m, v = 0) => {
					if (py <= y) b.p(px, py, m, v);
				};
				const topo = y - 26 * k, gx = x + Math.sin(t * 1.4 + i) * 1.5, lado = x < 160 ? 1 : -1;
				for (let j = 0; j < 18; j++) {
					const l = j < 3 ? 2 + j : 4.5 - j * .06;
					for (let q = -l; q <= l; q++) P(gx + q, topo + 8 + j, "cloth", .2 - q * .12 + (H(q | 0, j, i) > .8 ? -.8 : 0));
				}
				for (let q = -4; q <= 4; q++) P(gx + q, topo + 26, "cloth", -.6 - (H(q | 0, i) > .5 ? .5 : 0));
				for (let a = 0; a < 6.3; a += .2) for (let r = 0; r < 4; r += .5) P(gx + Math.cos(a) * r, topo + 4 + Math.sin(a) * r * 1.15, "bone", .9 - Math.cos(a) * r * .12 - Math.sin(a) * r * .08);
				for (const e of [-1.5, 1.5]) {
					P(gx + e, topo + 3.5, "ink");
					P(gx + e, topo + 4.5, "ink");
				}
				P(gx - .5, topo + 7, "ink");
				P(gx + .5, topo + 7, "ink");
				for (let j = 0; j < 9; j++) {
					P(gx - 3.5 - (j > 5 ? .5 : 0), topo + 1 + j, "cloth", -.9);
					P(gx + 3.5 + (j > 6 ? .5 : 0), topo + 1 + j, "cloth", -.9);
				}
				for (let q = -3; q <= 3; q++) P(gx + q, topo, "cloth", -.9);
				for (const sd of [-1, 1]) {
					const ax = gx + sd * 4, ay = topo + 10, mx = gx + lado * (8 + (sd === lado ? 5 : 1)), my = topo + 2 - 6 * k + Math.sin(t * 3 + i + sd) * 2;
					for (let q = 0; q <= 1; q += .08) P(ax + (mx - ax) * q, ay + (my - ay) * q, "bone", .3 - q * .3);
					for (const dd of [
						-1,
						0,
						1
					]) P(mx + lado * 1.5, my + dd, "bone", .6);
				}
				for (let q = 0; q < 2; q++) P(gx - 2 + q * 4, topo + 12 + (t * 6 + q * 5 + i) % 14, "water", .8);
				b.ell(x, y, 8 * k, 2.2 * k, "mud", -.7);
			}]);
		}
	}
	function aguaDeSangue(w, b, t, ralos) {
		const d = desde(w, t), k = sobe(d / 7);
		for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
			const i = y * 320 + x;
			if (b.m[i] !== M.water && b.m[i] !== M.mar) {
				if (y < 96) b.b[i] -= k * (1.1 - y / 120);
				continue;
			}
			if (Math.min(...ralos.map((r) => Math.hypot(x - r.x, (y - r.y) * 2))) / 200 + H(x >> 3, y >> 2, 5) * .25 + H(x, y, 6) * .08 < k * 1.15) b.m[i] = M.sangue;
		}
	}
	function maosDosRalos(w, b, coisas, t, ralos) {
		const d = desde(w, t);
		for (const [i, r] of ralos.entries()) for (const s of [-1, 1]) {
			const k = sobe((d - 1 - i * .7 - (s + 1) * .4) / 1.8);
			if (k <= 0) continue;
			coisas.push([r.y + .2, () => {
				const agarra = sobe(Math.sin(t * 2.2 + i * 2 + s) * 2), x = r.x + s * 5, alto = (12 + H(i, s + 2) * 6) * k, tx = x + s * 3 + Math.sin(t * 1.7 + i) * 2, ty = r.y - alto;
				b.line(x, r.y, tx, ty + 3, 3, "flesh", -.5);
				b.line(x - 1, r.y, tx - 1, ty + 3, 1, "flesh", -1.1);
				b.ell(tx, ty + 1, 3, 2.4, "flesh", -.1);
				for (let f = 0; f < 4; f++) {
					const a = -2.2 + f * .45 + (s < 0 ? .3 : 0), c = 4 + (f === 1 || f === 2 ? 1 : 0) - agarra * 2.5;
					b.line(tx + Math.cos(a) * 2, ty + Math.sin(a) * 2, tx + Math.cos(a - agarra * .6 * s) * c, ty + Math.sin(a - agarra * .6) * c, 1, "flesh", .3);
				}
				b.line(tx + s * 2, ty + 2, tx + s * 5 - agarra * s * 2, ty, 1, "flesh", .2);
				for (let q = 0; q < 3; q++) b.p(tx + q - 1, ty + 4 + (t * 8 + q * 3) % 8, "sangue", 1.5);
			}]);
		}
	}
	function rostoDeSal(b, sx, sy, nova, fx, t, i, d) {
		const h = Math.min(1, nova * 4), olha = fx > sx ? 1 : -1, k = sobe((d - i * .6) / 1.5);
		if (k <= 0) return;
		const cx = sx + 1 + olha * 2 * k, cy = sy - 28 * h;
		b.ell(cx, cy, 5.2, 6.2 * h, "sal", .7);
		for (const e of [-2.5, 1.5]) b.rect(cx + e + olha * .5, cy - 2, 2, 2, "ink");
		b.rect(cx - 1 + olha * .5, cy + 2, 3, 3 + Math.round(Math.sin(t * 2 + i) + 1), "ink");
		b.p(cx + olha * .5, cy + 2, "sangue", .6);
		const choro = 3 + (t * 5 + i * 4) % 12 * k;
		for (const e of [-2, 2]) for (let q = 1; q < choro + 4; q++) b.p(cx + e + olha * .5 + (q > 7 ? olha * .6 : 0), cy + q, "sangue", 1.6 - q * .05);
	}
	const OLHOS$1 = [
		[
			10,
			54,
			9,
			1.1
		],
		[
			306,
			50,
			9,
			1.1
		],
		[
			312,
			14,
			6,
			1.1
		],
		[
			200,
			122,
			13,
			.7
		],
		[
			58,
			166,
			11,
			.7
		],
		[
			276,
			154,
			12,
			.7
		],
		[
			132,
			144,
			9,
			.7
		],
		[
			236,
			172,
			8,
			.7
		]
	];
	function ceuDeOlhos(w, b, t, fx, fy) {
		const d = desde(w, t);
		for (const [i, [x, y, r, ch]] of OLHOS$1.entries()) {
			const abre = sobe((d - i * .5) / 1.2) * sobe(Math.sin(t * .5 + i * 1.9) * 3 + 2);
			if (abre <= .05) continue;
			const ry = r * .55 * abre * ch, mx = Math.max(-1, Math.min(1, (fx - x) / 120)) * r * .45, my = Math.max(-1, Math.min(1, (fy - y) / 160)) * ry * .4;
			b.ell(x, y, r + 1.5, ry + 1.5, "kraken", -.8);
			b.ell(x, y, r, ry, "bone", .8);
			b.ell(x + mx, y + my, r * .45, Math.min(ry, r * .45), "sangue", 1.3);
			b.rect(x + mx - .5, y + my - Math.min(ry, r * .4), 1, Math.min(ry, r * .4) * 2, "ink");
			for (let q = -r; q <= r; q += 2) b.p(x + q, y + ry * .95 * Math.sqrt(1 - (q / r) ** 2) + 1, "sangue", .4);
		}
	}
	const entra = (w, t, s = 2.5) => sobe(desde(w, t) / s);
	const borda = (g, cor, a) => {
		const v = g.createRadialGradient(160, 100, 55, 160, 100, 210);
		v.addColorStop(0, cor + "0");
		v.addColorStop(1, `${cor}${a})`);
		g.fillStyle = v;
		g.fillRect(0, 0, 320, 180);
	};
	const CHUVA_DE_SANGUE = ["#6e0e18b0", "#c22a2ac0"];
	/** Naufragador: verde de afogado, com faixas escuras que ondulam como se a tela estivesse debaixo da água. */
	function peliculaAfogada(g, w, t) {
		const k = entra(w, t);
		if (!k) return;
		g.save();
		g.globalAlpha = k;
		g.globalCompositeOperation = "multiply";
		g.fillStyle = "rgb(128,160,138)";
		g.fillRect(0, 0, 320, 180);
		g.globalCompositeOperation = "source-over";
		for (let y = 0; y < 180; y += 3) {
			const a = (Math.sin(y * .09 + t * 1.6) + Math.sin(y * .031 - t * .7)) * .05 + .04;
			if (a > 0) {
				g.fillStyle = `rgba(4,22,18,${a})`;
				g.fillRect(0, y, 320, 3);
			}
		}
		borda(g, "rgba(2,16,12,", .6);
		g.restore();
	}
	/** Aguadeiro: a luz falha como lamparina no fim, e o escuro aperta pelas bordas. */
	function peliculaDeFebre(g, w, t) {
		const k = entra(w, t);
		if (!k) return;
		const falha = H(Math.floor(t * 12), 3) > .93 ? .35 : H(Math.floor(t * 5), 4) > .8 ? .15 : 0;
		g.save();
		g.globalAlpha = k;
		if (falha) {
			g.fillStyle = `rgba(14,6,2,${falha})`;
			g.fillRect(0, 0, 320, 180);
		}
		borda(g, "rgba(12,2,4,", .7);
		g.restore();
	}
	/** Viúva: o escuro do eclipse fecha as bordas da tela. */
	function peliculaDeSal(g, w, t) {
		const k = entra(w, t, 3);
		if (!k) return;
		g.save();
		g.globalAlpha = k;
		borda(g, "rgba(40,2,6,", .6);
		g.restore();
	}
	/** Cthulhu: roxo de abismo que respira, e a imagem às vezes se desdobra em duas. */
	function peliculaDoAbismo(g, w, t) {
		const k = entra(w, t);
		if (!k) return;
		const r = .5 + Math.sin(t * .9) * .5;
		g.save();
		g.globalAlpha = k;
		g.globalCompositeOperation = "multiply";
		g.fillStyle = `rgb(${150 + r * 20},${118 - r * 10},196)`;
		g.fillRect(0, 0, 320, 180);
		if (H(Math.floor(t * 3), 9) > .72) {
			g.globalCompositeOperation = "lighter";
			g.globalAlpha = .16 * k;
			const d = 2 + Math.round(Math.sin(t * 7) * 2);
			g.drawImage(g.canvas, d, 0);
			g.drawImage(g.canvas, -d, 1);
		}
		g.globalAlpha = k;
		g.globalCompositeOperation = "source-over";
		borda(g, "rgba(14,4,26,", .55 + r * .15);
		g.restore();
	}
	function ceuMorto(w, b, t, fx) {
		const k = sobe(desde(w, t) / 3);
		for (let y = 0; y < 85; y++) for (let x = 0; x < 320; x++) {
			const i = y * 320 + x;
			if (b.m[i] !== M.aurora && b.m[i] !== M.hot) continue;
			if (H(x >> 2, y >> 2, 11) * .3 + (84 - y) / 84 * .7 < k * 1.2) {
				b.m[i] = M.sangue;
				b.b[i] = -1.6 + y / 84 * 2.4 + Math.sin(x * .03 + Math.sin(y * .15) * 1.6 + t * .25) * Math.sin(y * .22) * .5;
			}
		}
		if (k < .3) return;
		const a = sobe((k - .3) / .7), sx = 96, sy = 72;
		for (let r = 19; r < 26; r++) for (let q = 0; q < 6.28; q += .05) if (H(q * 40 | 0, r, Math.floor(t * 6)) < a * (1 - (r - 19) / 8)) b.p(sx + Math.cos(q) * r, sy + Math.sin(q) * r, "sangue", 2.2 - (r - 19) * .25);
		b.ell(sx, sy, 18, 18, "ink");
		for (let q = 0; q < 6.28; q += .04) b.p(sx + Math.cos(q) * 18, sy + Math.sin(q) * 18, "sal", 1.4);
		const abre = sobe(Math.sin(t * .7) * 3 + 2) * a, olha = Math.max(-1, Math.min(1, (fx - sx) / 120)) * 5;
		if (abre > .1) {
			b.ell(sx + olha * .3, sy, 10, 4 * abre, "sal", .9);
			b.rect(sx + olha - .5, sy - 4 * abre, 2, 8 * abre, "ink");
			b.p(sx + olha + 1, 71, "sangue", 2);
		}
	}
	// src/desenhoNaufragador.ts
	/** Devolve o facho para a luz: o cone que procura, ou o clarão. */
	const fundoCemiterio = cemiterio();
	const ALTA = [45, -86];
	const BAIXA = [44, -34];
	const RECUA = [32, -94];
	const ESTICA = [54, -72];
	const QUEBRADA = [44, -92];
	let cab = [...ALTA];
	function desenhaNaufragador(w, b, coisas, luzes, t) {
		const n = w.n, e = n.estado, morto = e === "morto", carga = e === "preparaClarao" ? Math.min(1, n.t / NAUFRAGADOR.clarao.prepara) : 0;
		if (w.fase2 && !morto) afogados(w, b, coisas, t);
		for (const q of w.lentes) {
			const aberta = q.aberta > 0;
			coisas.push([q.y, () => {
				b.shade(q.x, q.y, 10, 3);
				b.spr(q.x, q.y, lente(aberta));
			}]);
			luzes.push([
				q.x,
				q.y - 26,
				aberta ? 46 : 26,
				aberta ? .8 : q.recarga > 0 ? .08 : .3
			]);
		}
		for (const q of w.estacas) {
			const k = Math.min(1, q.t / NAUFRAGADOR.estaca.cai);
			if (!q.caiu) coisas.push([-1, () => {
				b.shade(q.x, q.y, Math.round(6 + k * 9), Math.round(3 + k * 5), -1);
				anel(b, q.x, q.y, NAUFRAGADOR.estaca.raio, "ember", .5 - k * .45, t);
			}]);
			if (k > .72) coisas.push([q.y, () => b.spr(q.x, q.y - (q.caiu ? 0 : (1 - (k - .72) / .28) * 90), estaca)]);
			if (q.caiu) luzes.push([
				q.x,
				q.y,
				24,
				.3
			]);
		}
		for (const q of w.fogos) {
			coisas.push([q.y, () => b.spr(q.x, q.y + Math.sin(t * 5 + q.x) * 2, fogo(t + q.x))]);
			luzes.push([
				q.x,
				q.y - 8,
				30,
				.6
			]);
		}
		if (morto) {
			const k = kMorte(n.t), luz = k < .3 ? Math.sin(t * (20 + k * 60)) > 0 ? "eye" : "ink" : "ink";
			coisas.push([n.y, () => {
				b.shade(n.x, n.y + 1, 30, 7, -1.1);
				if (k >= .3) b.spr(n.x, n.y, (q) => carranca(q, t), {
					flip: n.lado === -1,
					grande: true,
					falha: 1 - fase$1(k, .3, .7)
				});
				if (k < .75) b.spr(n.x, n.y, (q) => naufragador(q, t, {
					cab,
					anda: 0,
					luz,
					racha: w.fase2,
					garra: 0,
					cai: true
				}), {
					grande: true,
					flip: n.lado === -1,
					falha: fase$1(k, .3, .75)
				});
				b.spr(n.x, n.y, (q) => tabuas(q, fase$1(k, .3, 1)), {
					grande: true,
					flip: n.lado === -1
				});
			}]);
			if (k < .3) luzes.push([
				n.x + n.lado * cab[0],
				n.y + cab[1],
				luz === "eye" ? 50 : 12,
				.6
			]);
			if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? n.x + n.lado * 28, w.reliquia?.y ?? n.y + 6, "lanterna", t);
			return;
		}
		const meta = w.fase2 ? QUEBRADA : e === "cego" || morto ? BAIXA : e === "preparaClarao" ? RECUA : e === "clarao" ? ESTICA : ALTA;
		cab = cab.map((v, i) => v + (meta[i] - v) * .16);
		const garra = e === "preparaGarra" || e === "preparaBote" ? -1 : e === "garra" || e === "bote" || e === "volta" && n.t < .15 ? 1 : 0;
		if (e === "preparaGarra") coisas.push([-1, () => anel(b, n.x + n.lado * NAUFRAGADOR.garra.frente, n.y, NAUFRAGADOR.garra.raio, "ember", .5 - n.t / NAUFRAGADOR.garra.prepara * .45, t)]);
		if (e === "preparaBote") coisas.push([-1, () => {
			const c = Math.cos(n.mira), s = Math.sin(n.mira);
			for (let d = 22; d < NAUFRAGADOR.bote.vel * NAUFRAGADOR.bote.ativo + 20; d += 3) for (const l of [-NAUFRAGADOR.raio, NAUFRAGADOR.raio]) {
				const y = n.y + (s * d + c * l) / 1.8;
				if (y > 86) b.p(n.x + c * d - s * l, y, "ember");
			}
		}]);
		const treme = e === "quebra" || e === "preparaBote" ? Math.round(Math.sin(t * 60) * 1.5) : e === "cego" ? Math.round(Math.sin(t * 28)) : carga > .6 ? Math.round(Math.sin(t * 60)) : 0;
		const luz = morto ? "ink" : e === "cego" ? "ember" : carga > .5 || e === "clarao" || e === "preparaFogos" ? "hot" : "eye";
		coisas.push([n.y, () => {
			b.shade(n.x, n.y + 1, 36, 8, -1.1);
			b.spr(n.x + treme, n.y, (q) => naufragador(q, t, {
				cab,
				anda: e === "procura" ? t * (w.fase2 ? 7 : 4) : e === "bote" ? t * 20 : 0,
				luz: e === "quebra" && Math.sin(t * 40) > 0 ? "ember" : luz,
				racha: w.fase2,
				garra,
				cai: e === "cego" || morto
			}), {
				grande: true,
				flip: n.lado === -1,
				claro: n.flash > 0 ? 2 : 0,
				falha: morto ? n.t / 2.6 : 0,
				sy: morto ? Math.max(.3, 1 - n.t * .3) : e === "preparaBote" ? .9 : 1
			});
		}]);
		const hx = n.x + n.lado * cab[0], hy = n.y + cab[1];
		luzes.push([
			n.x,
			n.y - 60,
			90,
			w.fase2 ? .2 : .3
		]);
		if (w.fase2) {
			if (!morto) luzes.push([
				n.x + n.lado * 8,
				n.y - 58,
				46,
				e === "preparaGarra" || e === "preparaBote" ? .75 : .42
			]);
			return;
		}
		if (!morto) luzes.push([
			hx,
			hy,
			e === "cego" ? 24 : 44 + carga * 26,
			.5 + carga * .4
		]);
		if (morto || e === "cego") return void 0;
		const c = Math.cos(n.mira), s = Math.sin(n.mira) / 1.8;
		if (e === "clarao") coisas.push([300, () => {
			for (let d = 8; d < 340; d += .8) for (let l = -11; l <= 11; l += 1) {
				const x = n.x + c * d - s * l, y = n.y + s * d + c * l * .55, q = Math.abs(l) / 11;
				if (y > 84 && Math.random() > q * 1.1) b.p(x, y, q < .35 ? "hot" : "eye");
			}
		}]);
		else if (carga > NAUFRAGADOR.clarao.trava / NAUFRAGADOR.clarao.prepara) coisas.push([-1, () => {
			for (let d = 20; d < 330; d += 3) for (const l of [-NAUFRAGADOR.clarao.largura, NAUFRAGADOR.clarao.largura]) {
				const y = n.y + s * d + c * l / 1.8;
				if (y > 86) b.p(n.x + c * d - Math.sin(n.mira) * l, y, "ember");
			}
		}]);
		return {
			x: n.x,
			y: n.y,
			a: n.mira,
			w: e === "clarao" ? .2 : NAUFRAGADOR.abertura * (1 - carga * .55),
			f: e === "clarao" ? .9 : .42 + n.foco * .2 + carga * .2
		};
	}
	// src/desenhoAguadeiro.ts
	const fundoCisterna = cisterna(new Buf(320, 180));
	const REPOUSO = -1.45;
	const ERGUE = -2.5;
	const DESCE = .8;
	let viga = REPOUSO;
	function desenhaAguadeiro(w, b, coisas, luzes, t) {
		const a = w.a, e = a.estado, morto = e === "morto", s = w.sentido, raiva = w.fase2 ? .8 : 1;
		if (w.fase2) aguaDeSangue(w, b, t, w.ralos);
		for (const q of w.ralos) {
			ralo(b, q.x, q.y, q.aberto > 0, q.recarga <= 0, RALO.seca, t);
			luzes.push([
				q.x,
				q.y,
				q.aberto > 0 ? 46 : 26,
				q.aberto > 0 ? .5 : q.recarga > 0 ? .08 : .35
			]);
		}
		if (w.fase2 && !morto) maosDosRalos(w, b, coisas, t, w.ralos);
		for (const i of w.ilhas) pedra(b, i.x, i.y, w.raioDa(i), i.destroco);
		for (const q of w.aros) {
			anel(b, q.x, q.y, 4 + q.t * (q.forte ? 44 : 20), "eye", .2 + q.t * .8, t);
			if (q.forte) anel(b, q.x, q.y, 1 + q.t * 30, "mar", .3 + q.t * .7, t);
		}
		for (const q of w.ondasAgua) for (const k of [
			0,
			2,
			5
		]) anel(b, q.x, q.y, Math.max(1, q.r - k), k ? "eye" : "hot", .1 + k * .1, t);
		if (!morto && s.idade < 2.2) anel(b, s.x, s.y, 9 + Math.sin(t * 8) * 2, s.trava > 0 ? "fire" : "eye", .25 + s.idade * .3, t);
		const k = e === "preparaCanga" ? Math.min(1, a.t / (AGUADEIRO.canga.prepara * raiva)) : 0;
		if (e === "preparaCanga") anel(b, w.impacto.x, w.impacto.y, AGUADEIRO.canga.raio, "ember", .5 - k * .45, t);
		if (e === "preparaInunda") {
			for (const i of w.ilhas) if (!i.destroco && Math.hypot(i.x - s.x, (i.y - s.y) * 1.8) < i.r) anel(b, i.x, i.y, i.r * (1 - a.t / AGUADEIRO.inunda.prepara * .3), "ember", .25, t);
		}
		for (const q of w.barris) {
			coisas.push([q.y, () => {
				b.shade(q.x, q.y + 1, 11, 4);
				b.spr(q.x, q.y, barrilSolto(q.x * .11), { claro: q.devolvido ? 1 : 0 });
			}]);
			luzes.push([
				q.x,
				q.y - 8,
				28,
				.4
			]);
		}
		if (morto) {
			const k = kMorte(a.t), treme = k < .3 ? Math.round(Math.sin(t * 60) * (1 + k * 4)) : 0;
			coisas.push([-1, () => rio(b, a.x, a.y, k, t)]);
			if (k < .6) coisas.push([a.y, () => {
				b.spr(a.x + treme, a.y, (q) => aguadeiro(q, t, {
					viga: REPOUSO,
					furos: w.furos,
					anda: 0,
					jato: 0,
					magro: w.fase2,
					preso: true
				}), {
					grande: true,
					flip: a.lado === -1,
					claro: k < .3 && Math.sin(t * 24) > 0 ? 1.4 : 0,
					falha: fase$1(k, .28, .6),
					sy: 1 + fase$1(k, 0, .28) * .06
				});
			}]);
			coisas.push([a.y + 1, () => b.spr(a.x, a.y, (q) => respingos(q, k), { grande: true })]);
			if (k >= .55 && k < 1) coisas.push([a.y + 4, () => b.spr(a.x + a.lado * 16, a.y + 4, mascara)]);
			if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? a.x + a.lado * 16, w.reliquia?.y ?? a.y + 4, "odre", t);
			luzes.push([
				a.x,
				a.y - 30,
				60,
				.3
			]);
			return;
		}
		const meta = e === "preparaCanga" ? k < .9 ? ERGUE : DESCE : e === "volta" && a.t < .45 && w.ondasAgua.length ? DESCE : e === "preparaInvestida" || e === "investida" ? .05 : e === "preso" ? -1 : REPOUSO;
		viga += (meta - viga) * (meta === DESCE ? .55 : .13);
		const jato = e === "preparaJato" ? Math.min(1, a.t / AGUADEIRO.jato.prepara) : e === "jato" ? 1 : 0, anda = e === "procura" || e === "investida" ? t * (w.fase2 ? e === "investida" ? 22 : 9 : 5) : 0;
		const treme = e === "preso" ? Math.round(Math.sin(t * 28)) : e === "estoura" || e === "preparaInvestida" ? Math.round(Math.sin(t * 60) * 1.5) : 0;
		coisas.push([a.y, () => {
			b.shade(a.x, a.y + 1, w.fase2 ? 24 : 36, 7, -1.1);
			b.spr(a.x + treme, a.y, (q) => aguadeiro(q, t, {
				viga,
				furos: w.furos,
				anda,
				jato,
				magro: w.fase2,
				preso: e === "preso"
			}), {
				grande: true,
				flip: a.lado === -1,
				claro: a.flash > 0 ? 2 : e === "estoura" && Math.sin(t * 24) > 0 ? 1.2 : 0,
				falha: morto ? a.t / 2.6 : 0,
				sy: morto ? Math.max(.25, 1 - a.t * .3) : e === "preparaInvestida" ? .86 : 1
			});
		}]);
		const bx = a.x + a.lado * (w.fase2 ? 16 : 45), by = a.y - (w.fase2 ? 92 : 56);
		luzes.push([
			a.x,
			a.y - (w.fase2 ? 70 : 54),
			w.fase2 ? 104 : 92,
			w.fase2 ? .56 : .36
		], [
			bx,
			by,
			30 + jato * 30,
			.35 + jato * .4
		]);
		if (e === "preparaCanga" && k > .6) luzes.push([
			w.impacto.x,
			w.impacto.y,
			40,
			.45
		]);
		const c = Math.cos(a.mira), n = Math.sin(a.mira) / 1.8;
		if (e === "preparaJato" || e === "preparaInvestida") {
			const largo = e === "preparaJato" ? AGUADEIRO.jato.largura : AGUADEIRO.raio, ate = e === "preparaJato" ? 330 : AGUADEIRO.investida.vel * AGUADEIRO.investida.ativo + 20;
			for (let d = 22; d < ate; d += 3) for (const l of [-largo, largo]) {
				const y = a.y + n * d + c * l / 1.8;
				if (y > 88) b.p(a.x + c * d - Math.sin(a.mira) * l, y, "ember");
			}
		} else if (e === "jato") coisas.push([300, () => {
			const gx = a.x + c * 60, gy = a.y + n * 60;
			for (let i = 0; i < 1; i += .02) for (let l = -3; l < 4; l++) b.p(bx + (gx - bx) * i + l * .6, by + (gy - by) * i * i + l, Math.abs(l) < 2 ? "hot" : "eye");
			for (let d = 56; d < 340; d += .8) for (let l = -AGUADEIRO.jato.largura; l <= AGUADEIRO.jato.largura; l++) {
				const q = Math.abs(l) / AGUADEIRO.jato.largura, y = a.y + n * d + c * l * .55;
				if (y > 88 && Math.random() > q) b.p(a.x + c * d - Math.sin(a.mira) * l, y, "mar", q < .4 ? 3 : 1.6);
			}
		}]);
	}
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
	let ox = 0;
	let oy = 0;
	let antes$1 = 0;
	let giro = 0;
	function arDaSalina(g, w, t) {
		const dt = Math.min(.1, Math.max(0, t - antes$1));
		antes$1 = t;
		const v = w.fase2 ? 170 : 95;
		ox += Math.cos(w.vento) * v * dt;
		oy += Math.sin(w.vento) / 1.8 * v * dt;
		if (w.fase2) {
			g.fillStyle = `rgba(220,217,200,${.1 + Math.sin(t * .9) * .04})`;
			g.fillRect(0, 0, 320, 180);
		}
		graos(g, ox, oy, w.vento, w.fase2 ? 130 : 46);
	}
	function desenhaSalina(w, b, coisas, luzes, t) {
		const v = w.v, e = v.estado, morta = e === "morto", s = w.sentido, raiva = w.fase2 ? .82 : 1;
		if (w.fase2 && !morta) ceuMorto(w, b, t, w.f.x);
		for (const q of w.braseiros) {
			const aceso = q.aceso > 0;
			coisas.push([q.y, () => {
				b.shade(q.x, q.y + 1, 11, 4);
				b.spr(q.x, q.y, braseiro(aceso, q.recarga <= 0, t));
			}]);
			if (aceso) luzes.push([
				q.x,
				q.y - 20,
				62 + Math.sin(t * 11) * 3,
				.55
			]);
			else if (q.recarga <= 0) luzes.push([
				q.x,
				q.y - 20,
				22,
				.2
			]);
		}
		for (const q of w.estatuas) {
			const treme = w.saida === q;
			coisas.push([q.y, () => {
				b.shade(q.x, q.y + 1, 13, 4);
				b.spr(q.x + (treme ? Math.round(Math.sin(t * 55) * 1.5) : 0), q.y, estatua$1(treme, q.t));
				if (w.fase2 && !morta) rostoDeSal(b, q.x, q.y, q.t, w.f.x, t, w.estatuas.indexOf(q), desde(w, t));
			}]);
			if (treme) coisas.push([-1, () => anel(b, q.x, q.y, VIUVA.some.raio, "ember", .15, t)]);
		}
		for (const q of w.fumaca) coisas.push([q.y - 2, () => {
			const r = 3.4 + q.t * (q.braseiro ? 2.4 : 1.8), some = .12 + q.t / q.dura * .62, ry = r * .7;
			for (let j = -Math.ceil(ry); j <= ry; j++) for (let i = -Math.ceil(r); i <= r; i++) {
				const d = (i / r) ** 2 + (j / ry) ** 2;
				if (d <= 1 && H(i + 40, j + 40, Math.round(q.x) & 255) * .5 + d * .5 > some) b.p(q.x + i + Math.sin(t * 1.5 + j * .4) * .8, q.y - 12 - q.t * 5 + j, q.braseiro ? "rust" : "abismo", .2 - d * .9);
			}
		}]);
		for (const [i, q] of w.cristais.entries()) if (q.t < 0) coisas.push([-1, () => anel(b, q.x, q.y, q.raio, "ember", q.estatua ? .2 : .35, t)]);
		else if (!q.estatua) coisas.push([q.y, () => b.spr(q.x, q.y, cristal(q.t, i))]);
		if (!morta && s.idade < 2) coisas.push([-1, () => anel(b, s.x, s.y, 9 + Math.sin(t * 8) * 2, s.trava > 0 ? "ember" : "rust", .25 + s.idade * .35, t)]);
		const k = e === "preparaCauda" ? v.t / (VIUVA.cauda.prepara * raiva) : 0;
		if (k) coisas.push([-1, () => anel(b, v.x, v.y, w.alcanceCauda, "ember", .5 - k * .45, t)]);
		if (e === "preparaCristais" || e === "preparaAbraco") coisas.push([-1, () => {
			const c = Math.cos(v.mira), n = Math.sin(v.mira), largo = e === "preparaCristais" ? VIUVA.cristais.raio : v.raio, ate = e === "preparaCristais" ? 30 + VIUVA.cristais.quantos * 17 : VIUVA.abraco.vel * VIUVA.abraco.ativo + 20;
			for (let d = 24; d < ate; d += 3) for (const l of [-largo, largo]) {
				const y = v.y + (n * d + c * l) / 1.8;
				if (y > 88) b.p(v.x + c * d - n * l, y, "ember");
			}
		}]);
		if (morta) {
			const k = kMorte(v.t);
			coisas.push([v.y, () => {
				b.shade(v.x, v.y + 1, 20, 5, -1.2);
				if (k >= .35) b.spr(v.x, v.y, (q) => pilarSal(q, fase$1(k, .35, .8)), {
					grande: true,
					flip: v.lado === -1
				});
				if (k < .75) b.spr(v.x, v.y, (q) => viuva(q, t, {
					vento: Math.cos(w.vento) * v.lado,
					bracos: 0,
					magra: w.fase2,
					calor: false,
					gira: 0,
					anda: 0
				}), {
					grande: true,
					flip: v.lado === -1,
					claro: .7,
					falha: fase$1(k, .1, .75),
					sy: 1 - fase$1(k, .2, .75) * .35
				});
				b.spr(v.x, v.y, (q) => graosSal(q, k, w.vento), { grande: true });
			}]);
			if (k >= 1 && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? v.x - v.lado * 20, w.reliquia?.y ?? v.y + 6, "alianca", t);
			return;
		}
		if (e === "some") return;
		giro = e === "cauda" ? 1 - v.t / .35 * .5 : giro * .85;
		const bracos = e === "preparaAbraco" || e === "abraco" || e === "preparaCauda" || e === "cauda" ? 1 : e === "preparaPranto" || e === "preparaCristais" ? 2 : 0;
		const treme = e === "rachada" ? Math.round(Math.sin(t * 28)) : e === "desmorona" ? Math.round(Math.sin(t * 60) * 1.5) : 0;
		coisas.push([v.y, () => {
			b.shade(v.x, v.y + 1, w.fase2 ? 18 : 44, w.fase2 ? 5 : 9, -1.2);
			b.spr(v.x + treme, v.y, (q) => viuva(q, t, {
				vento: Math.cos(w.vento) * v.lado,
				bracos,
				magra: w.fase2,
				calor: e === "rachada" || e === "desmorona" && Math.sin(t * 26) > 0,
				gira: giro,
				anda: e === "procura" ? t * 8 : e === "abraco" ? t * 20 : 0
			}), {
				grande: true,
				flip: v.lado === -1,
				claro: v.flash > 0 ? 2 : .7,
				falha: morta ? v.t / 2.6 : e === "preparaSome" ? v.t * 1.8 : 0,
				sy: morta ? Math.max(.2, 1 - v.t * .35) : e === "preparaAbraco" ? .93 : 1
			});
		}]);
		luzes.push([
			v.x,
			v.y - 60,
			92,
			.24
		]);
		if (e === "rachada") luzes.push([
			v.x,
			v.y - 30,
			48,
			.35
		]);
	}
	// src/arte/historia.js
	const torre = (b, x, y, h, w) => {
		b.poly([
			[x - w, y],
			[x - w * .62, y - h],
			[x + w * .62, y - h],
			[x + w, y]
		], "bone", (X, Y) => -.1 - (X - x) / w * .8 + (Math.floor((Y - y + 200) / 13) % 2 ? -1.3 : 0));
		b.rect(x - w * .8, y - h - 3, w * 1.6 + 1, 3, "stone", 1.1);
	};
	function porto(noite) {
		const b = new Buf(320, 180);
		ceu(b, 0, 320, 100, noite ? 96 : 60, noite ? 24 : 40, noite ? "sky" : "aurora");
		for (let i = 0, x = -4; x < 196; i++) {
			const w = 13 + H(i, 8) * 12, h = 14 + H(i, 9) * 20;
			b.poly([
				[x, 102],
				[x, 90 - h],
				[x + w / 2, 80 - h],
				[x + w, 90 - h],
				[x + w, 102]
			], "cloth", (X, Y) => (noite ? -.7 : .1) + (X < x + w / 2 ? .3 : -.3) - (Y < 90 - h ? .2 : 0));
			if (H(i, 3) > (noite ? .55 : .2)) {
				b.rect(x + w / 2 - 2, 93 - h, 2, 3, "win");
				if (w > 18) b.rect(x + w / 2 + 3, 98 - h, 2, 3, "win");
			}
			x += w - 1;
		}
		b.rect(0, 98, 200, 6, "wood", .2);
		for (let x = 2; x < 200; x += 8) b.rect(x, 98, 2, 12, "wood", -.6);
		b.poly([
			[206, 106],
			[220, 90],
			[244, 84],
			[278, 84],
			[300, 92],
			[320, 94],
			[320, 112],
			[206, 112]
		], "stone", (x, y) => (H(x / 6 | 0, y / 5 | 0) - .5) * 1.5 - (x - 262) * .008);
		torre(b, 262, 86, 52, 11);
		b.rect(258, 78, 8, 9, "ink");
		for (const y of [48, 62]) b.rect(261, y, 3, 5, "ink");
		b.rect(256, 21, 13, 11, "ink");
		for (const x of [
			256,
			262,
			268
		]) b.rect(x, 21, 1, 11, "bronze", .8);
		b.poly([
			[253, 21],
			[271, 21],
			[262, 11]
		], "rust", (x) => .5 - (x - 262) * .1);
		return b;
	}
	const veleiro = (q) => {
		q.poly([
			[-15, -5],
			[16, -6],
			[11, 0],
			[-11, 0]
		], "wood", (x, y) => .4 + (y > -3 ? -.8 : 0));
		q.line(0, -5, 0, -30, 1, "wood", .8);
		q.poly([
			[2, -29],
			[2, -9],
			[14, -9]
		], "bone", (x, y) => .5 - (x - 2) * .07);
		q.poly([
			[-2, -25],
			[-2, -9],
			[-10, -9]
		], "bone", .1);
		q.p(-12, -7, "fire");
	};
	const gente = (torto, t) => (q) => {
		const s = Math.sin(t * 3) * 1.4;
		q.rect(-3 + s, -4, 2, 4, "cloth", -.5);
		q.rect(1 - s, -4, 2, 4, "cloth", -.5);
		q.poly([
			[-5, -3],
			[5, -3],
			[3, -15],
			[-3, -15]
		], "cloth", (x) => .4 - x * .12);
		q.ell(torto ? 3 : 1, torto ? -15 : -18, 3, 3, "cloth", .7);
		if (torto) {
			q.line(3, -12, 9, -4, 1, "flesh", .6);
			q.line(-3, -12, -8, -3, 1, "flesh", .3);
			q.p(5, -15, "eye");
			q.p(4, -15, "eye");
		} else {
			q.line(3, -13, 8, -11, 1, "cloth", 1);
			q.rect(7, -10, 3, 4, "fire");
			q.p(8, -9, "hot");
		}
	};
	function peDoFarol() {
		const b = new Buf(320, 180);
		cobbles(b, 84, 180);
		for (let x = 0; x < 320; x++) {
			const h = 70 + Math.sin(x * .05) * 3 + H(x >> 3, 2) * 4;
			if (x < 92 || x > 212) b.rect(x, h, 1, 86 - h, "stone", (x >> 3) % 2 ? .1 : -.3);
		}
		b.poly([
			[104, 88],
			[114, -40],
			[190, -40],
			[200, 88]
		], "bone", (x, y) => -.2 - (x - 152) * .018 + (Math.floor((y + 60) / 26) % 2 ? -1.2 : 0) + (y % 6 == 0 ? -.5 : 0));
		b.rect(98, 82, 108, 6, "stone", .9);
		b.rect(94, 86, 116, 3, "stone", .3);
		for (const [x, y] of [[130, 18], [172, -2]]) {
			b.rect(x, y, 9, 15, "ink");
			b.rect(x - 1, y - 1, 11, 2, "stone", 1);
		}
		b.poly([
			[138, 88],
			[138, 54],
			[143, 46],
			[152, 42],
			[161, 46],
			[166, 54],
			[166, 88]
		], "stone", 1.1);
		b.rect(142, 56, 21, 32, "ink");
		house(b, 312, 58, 0, 0);
		for (const [x, y, f] of [
			[
				84,
				94,
				barril
			],
			[
				232,
				93,
				corda
			],
			[
				72,
				97,
				barril
			]
		]) {
			b.shade(x + 2, y, 12, 3);
			b.spr(x, y, f);
		}
		puddle(b, 60, 140, 22, 4);
		puddle(b, 236, 150, 26, 5);
		puddle(b, 178, 122, 14, 3);
		return b;
	}
	const portaFarol = (abre) => (b) => {
		b.rect(-10, -32, 21, 32, abre > 0 ? "ember" : "wood", abre > 0 ? 0 : -.6);
		const w = Math.round(21 * (1 - abre * .72));
		b.rect(-10, -32, w, 32, "wood", .5);
		for (let x = -10; x < -10 + w; x += 4) b.rect(x, -32, 1, 32, "wood", -.9);
		for (const y of [-26, -8]) b.rect(-10, y, w, 2, "rust", .8);
		b.p(-12 + w, -15, "bronze", 2);
	};
	// src/desenhoPerigos.ts
	/** Mão pálida saindo do chão: base em (x, y), altura h, dedos para cima. */
	function mao$1(b, x, y, h, lado, mat = "bone") {
		if (h < 1) return;
		b.line(x, y, x + lado, y - h, 2, mat, -.2);
		for (let d = -1; d <= 2; d++) b.line(x + lado + d, y - h, x + lado + d * 1.6, y - h - 3, 1, mat, .3);
		b.p(x, y, "mud", -.8);
	}
	function desenhaPerigos(w, b, coisas, luzes, t) {
		const f = w.f;
		for (const q of w.perigos) {
			const k = Math.min(1, q.t / q.prepara), u = Math.max(0, (q.t - q.prepara) / .5), antes = q.t < q.prepara;
			if (q.tipo === "faixa") {
				if (antes) coisas.push([-1, () => {
					for (let x = 0; x < 320; x++) {
						if ((x + Math.floor(t * 60) & 7) < 4) b.p(x, q.y, "sangue", -.6 + k * 1.6);
						if (x % 6 === 0) {
							b.p(x, q.y - q.r, "sangue", -1.2 + k);
							b.p(x, q.y + q.r, "sangue", -1.2 + k);
						}
					}
				}]);
				else {
					coisas.push([400, () => {
						for (let y = -q.r; y <= q.r; y++) for (let x = 0; x < 320; x++) if (H(x >> 1, y + 50, Math.floor(t * 20)) > u * .9 + Math.abs(y) / q.r * .5) b.p(x, q.y + y, Math.abs(y) < 2 ? "hot" : "sangue", 1.3 - u);
					}]);
					luzes.push([
						160,
						q.y,
						170,
						.6 * (1 - u)
					]);
				}
			}
			if (q.tipo === "agarra") {
				luzes.push([
					q.x,
					q.y - 4,
					30,
					.25 + .35 * k
				]);
				if (antes) coisas.push([-1, () => anel(b, q.x, q.y, q.r + 4, "ember", .5 - k * .45, t)]);
				coisas.push([-1, () => {
					b.ell(q.x, q.y, q.r * .8, q.r * .4, "mud", -1.2 + k * .4);
					const r = q.r * (1.5 - k * .4);
					for (let a = 0; a < 6.28; a += .35) {
						const x = q.x + Math.cos(a + t * 2) * r, y = q.y + Math.sin(a + t * 2) * r * .55;
						if (H(Math.round(a * 9), Math.floor(t * 8), 3) > .3) b.ell(x, y, 2.2, 1.4, "bone", .2 + k * 1.2);
					}
				}]);
				if (!antes) coisas.push([q.y + 2, () => {
					for (let i = 0; i < 5; i++) {
						const a = i * 1.26;
						mao$1(b, q.x + Math.cos(a) * 7, q.y + Math.sin(a) * 3, 9 * Math.min(1, u * 3) * (1 - Math.max(0, u - .7) * 3), Math.cos(a) > 0 ? -1 : 1, "afogado");
					}
				}]);
			}
			if (q.tipo === "puxa") {
				coisas.push([-1, () => {
					for (let s = 0; s < 3; s++) for (let a = 0; a < 6.28; a += .12) {
						const r = q.r * (1 - (a / 6.28 + t * .8 + s / 3) % 1), x = q.x + Math.cos(a * 2 + t * 4) * r, y = q.y + Math.sin(a * 2 + t * 4) * r * .5;
						b.ell(x, y, 1, .6, "water", .3 + k * 1.1);
					}
				}]);
				if (antes) coisas.push([-1, () => anel(b, q.x, q.y, q.r, "ember", .5 - k * .45, t)]);
				if (!antes) coisas.push([q.y + 1, () => {
					for (let i = 0; i < 4; i++) mao$1(b, q.x - 9 + i * 6, q.y + 2, 12 * Math.sin(Math.min(1, u) * Math.PI), i < 2 ? 1 : -1);
				}]);
			}
			if (q.tipo === "fere") {
				coisas.push([-1, () => {
					b.ell(q.x, q.y, q.r, q.r * .45, "abismo", -1.2);
					if (antes) {
						const ab = q.r * .38 * Math.sin(k * Math.PI / 2);
						b.ell(q.x, q.y, q.r * .7, ab, "bone", .4);
						if (ab > 1) {
							const px = q.x + Math.max(-3, Math.min(3, (f.x - q.x) * .2));
							b.ell(px, q.y, 2, Math.min(ab, 2.5), "sangue", .8);
							b.p(px, q.y, "ink");
						}
					}
				}]);
				if (!antes) coisas.push([q.y + 1, () => {
					const h = 46 * Math.sin(Math.min(1, u * 1.6) * Math.PI / 2) * (1 - Math.max(0, u - .6) * 2.5);
					for (let s = 0; s < h; s += 2) b.ell(q.x + Math.sin(s * .15 + t * 6) * 4 * (s / 46), q.y - s, 5 - s * .07, 2.4, "afogado", .2 - (s % 6 === 0 ? .6 : 0));
				}]);
			}
		}
		if (w.agarrado > 0) coisas.push([f.y + 1, () => {
			for (const d of [
				-5,
				-2,
				3,
				6
			]) mao$1(b, f.x + d, f.y + 1, 6, d < 0 ? 1 : -1, "afogado");
		}]);
		if (w.lento > 0) coisas.push([f.y + 1, () => {
			for (let i = 0; i < 9; i++) b.p(f.x - 5 + i * 1.3, f.y - i % 3, "sal", 1.2);
		}]);
		if (w.puxao) {
			const p = w.puxao;
			coisas.push([f.y - 1, () => {
				for (let i = 0; i < 8; i++) {
					const s = (i / 8 + t * 3) % 1;
					b.p(f.x + (p.x - f.x) * s, f.y + (p.y - f.y) * s, "water", 1);
				}
			}]);
		}
	}
	// src/arte/passagens.js
	/** Sineira: a laje do altar desliza e mostra a escada que desce até a doca. k: 0 fechada, 1 aberta. */
	const alcapao = (k) => (b) => {
		const a = Math.min(1, k), W = 64, D = 22;
		b.poly([
			[-36, -14],
			[36, -14],
			[42, 14],
			[-42, 14]
		], "stone", -.9);
		b.poly([
			[-32, -11],
			[W / 2, -11],
			[38, D / 2],
			[-38, D / 2]
		], "ink");
		for (let i = 0; i < 6; i++) {
			const y = -9 + i * 3.4, x0 = -29 + i * 2, x1 = W / 2 - 3 - i * 2;
			b.rect(x0, y, x1 - x0, 1, "stone", .4 - i * .32);
			b.rect(x0, y + 1, x1 - x0, 2, "stone", -1 - i * .2);
		}
		for (let y = 2; y < D / 2; y++) for (let x = -14; x < 14; x++) if (H(x, y, 7) < .5) b.p(x, y, "fire", -1.6 + y / D * 2 - Math.abs(x) * .05);
		const s = a * 78;
		b.poly([
			[-34 + s, -13],
			[34 + s, -13],
			[40 + s, 13],
			[-40 + s, 13]
		], "stone", (x, y) => .4 + (y < -10 ? .6 : 0) + (H(x >> 2, y >> 2, 3) - .5) * .4);
		for (const c of [-1, 1]) b.line(c * 10 + s - 4, -6, c * 10 + s + 4, 6, 1, "sangue", .2);
		b.line(s - 8, 0, s + 8, 0, 1, "sangue", .2);
	};
	/** Naufragador: o rombo no casco, com a água do aqueduto brilhando lá dentro. */
	const romboAgua = (t) => (b) => {
		b.poly([
			[-16, 0],
			[-18, -16],
			[-11, -27],
			[-13, -36],
			[-2, -33],
			[5, -40],
			[11, -31],
			[17, -25],
			[14, -12],
			[18, 0]
		], "ink");
		for (let y = -34; y < 0; y++) for (let x = -14; x < 15; x++) {
			const d = Math.hypot(x / 15, (y + 16) / 19);
			if (d < 1) b.p(x, y, "water", .9 - d * 1.6 + (Math.sin(x * .7 + y * .4 + t * 3) > .7 ? .7 : 0));
		}
		for (const [x0, y0, x1, y1] of [
			[
				-18,
				-16,
				-24,
				-21
			],
			[
				17,
				-25,
				25,
				-30
			],
			[
				-13,
				-36,
				-17,
				-44
			],
			[
				14,
				-12,
				21,
				-10
			]
		]) b.line(x0, y0, x1, y1, 3, "wood", .3);
		for (let i = 0; i < 4; i++) b.line(-12 + i * 8, 0, -14 + i * 8 + Math.sin(t * 2 + i) * 2, 6, 1, "water", .6);
	};
	/** Aguadeiro: a boca do cano seco, que sobe até um clarão branco. */
	const bocaDoCano = (t) => (b) => {
		for (let y = -44; y <= 0; y++) for (let x = -26; x <= 26; x++) {
			const d = Math.hypot(x / 26, (y + 22) / 22);
			if (d > 1) continue;
			if (d > .8) b.p(x, y, "rust", .4 - (d - .8) * 4 + (x < 0 ? .3 : -.2) + (H(x, y) - .5) * .4);
			else {
				const fundo = Math.hypot((x - 2) / 9, (y + 24) / 8);
				b.p(x, y, fundo < 1 ? "bone" : "stone", fundo < 1 ? 2.2 - fundo + Math.sin(t * 2.4) * .1 : -1.8 + Math.max(0, 1.2 - fundo * .35) + (Math.round(fundo * 3) % 2 ? -.3 : 0));
			}
		}
		for (const a of [
			.4,
			1.3,
			2.2,
			3.1,
			4,
			4.9,
			5.8
		]) b.rect(Math.cos(a) * 24, -22 + Math.sin(a) * 20, 2, 2, "bronze", .8);
		b.line(-20, 2, 20, 2, 2, "rust", -.6);
	};
	/** Viúva: a areia de sal desce em degraus até onde não há mais praia. */
	const trilhaDeSal = (t) => (b) => {
		for (let y = -60; y < 44; y++) for (let x = -40; x < 60; x++) {
			const borda = 2 + (y + 60) * .32 + Math.sin(y * .35) * 2;
			if (x < borda) continue;
			const d = x - borda, degrau = Math.floor(d / 7);
			if (degrau < 4) b.p(x, y, "sal", .2 - degrau * .55 + (d % 7 < 1 ? -1 : 0) + (H(x >> 1, y >> 1) - .5) * .3);
			else b.p(x, y, "abismo", -1.2 + Math.sin(x * .2 + y * .15 - t * 1.5) * .25);
		}
		for (let i = 0; i < 7; i++) b.ell(-6 + i * 6, -40 + i * 12, 2, 1, "sal", -1.6);
	};
	/** Começo da Doca: a escada que desce da cripta da igreja, com a porta ainda acesa lá em cima. */
	const escadaDaCripta = (b) => {
		b.poly([
			[-40, -70],
			[-16, -70],
			[34, 0],
			[8, 0]
		], "stone", .1);
		for (let i = 0; i < 12; i++) {
			const y = -68 + i * 5.7, x = -38 + i * 4;
			b.rect(x, y, 24, 2, "stone", .7 - i * .03);
			b.rect(x, y + 2, 24, 3, "stone", -.5);
		}
		b.line(-16, -70, 34, 0, 2, "stone", -1.2);
		b.poly([
			[-46, -70],
			[-46, -94],
			[-36, -102],
			[-26, -94],
			[-26, -70]
		], "ink");
		b.poly([
			[-43, -72],
			[-43, -92],
			[-36, -98],
			[-29, -92],
			[-29, -72]
		], "fire", -.9);
		for (const [x, y] of [[-32, -78], [-39, -80]]) {
			b.rect(x, y, 2, 5, "bone", .6);
			b.p(x, y - 1, "fire", 1);
		}
	};
	/** Começo do Aqueduto: o casco do galeão atravessou a parede e a água corre por baixo dele. */
	const cascoNaParede = (t) => (b) => {
		b.poly([
			[-40, -4],
			[-36, -26],
			[-10, -50],
			[34, -56],
			[40, -40],
			[18, -14],
			[-2, -4]
		], "wood", (x, y) => -.1 + ((y + 60) % 6 < 1 ? -1 : 0) + x * .008);
		for (let k = 0; k < 4; k++) b.line(-34 + k * 4, -24 - k * 6, 34 - k * 2, -54 + k * 9, 1, "wood", -1);
		for (const [x0, y0, x1, y1] of [
			[
				-36,
				-26,
				-48,
				-30
			],
			[
				34,
				-56,
				46,
				-66
			],
			[
				-10,
				-50,
				-14,
				-64
			]
		]) b.line(x0, y0, x1, y1, 3, "wood", .3);
		b.poly([
			[30, -58],
			[46, -70],
			[44, -58]
		], "stone", -.4);
		for (let i = 0; i < 40; i++) {
			const x = -30 + H(i, 1) * 50, y = -4 + (i * 2.3 + t * 30) % 10;
			b.p(x, y, "water", .5 + H(i, 2) * .8);
		}
		for (let x = -44; x < 40; x++) b.p(x, 2, "water", .7 + Math.sin(x * .5 + t * 5) * .4);
	};
	/** Começo da Estrada: a outra boca do cano, saindo de uma duna, ainda pingando. */
	const canoNaDuna = (t) => (b) => {
		b.poly([
			[-40, 0],
			[-34, -22],
			[-10, -34],
			[20, -26],
			[36, 0]
		], "sal", (x, y) => .5 + y * .03 - Math.abs(x + 10) * .008 + (H(x >> 2, y >> 2) - .5) * .5 + (H(x, y >> 1, 4) > .93 ? -.9 : 0));
		b.ell(-2, 1, 36, 3, "sal", -1.4);
		for (let y = -30; y <= -6; y++) for (let x = -2; x <= 26; x++) {
			const d = Math.hypot((x - 12) / 14, (y + 18) / 12);
			if (d < 1) b.p(x, y, d > .7 ? "rust" : "ink", d > .7 ? .4 - (d - .7) * 3 : 0);
		}
		b.ell(12, -18, 6, 6, "abismo", -.6);
		for (let y = -6; y < 0; y++) b.p(12 + (y & 1), y, "water", .4);
		const g = t * 1.4 % 1;
		b.p(12, -6 + g * 6, "water", 1.2);
		b.ell(14, 1, 10, 2, "rust", -.8);
	};
	/** Começo do Fundo: a encosta de sal por onde se desce, com a corda que alguém deixou. */
	const encosta = (b) => {
		for (let y = -110; y <= 0; y++) {
			const borda = 18 + Math.sin(y * .09) * 6 + y * -.12;
			for (let x = -40; x < borda; x++) b.p(x, y, "sal", -.4 + (borda - x < 3 ? .8 : 0) + (H(x >> 1, y >> 2) - .5) * .5 - (y % 14 === 0 ? .5 : 0));
		}
		let x = 16;
		for (let y = -104; y < 0; y++) {
			x += Math.sin(y * .2) * .25;
			b.p(x, y, "cloth", .3);
			if (y % 9 === 0) b.rect(x - 1, y, 3, 1, "cloth", .6);
		}
		b.ell(18, 0, 7, 2, "cloth", -.4);
	};
	/** Destinos vistos de longe, desenhados na camada do horizonte. */
	const MARCOS = {
		galeao: (q, x, y) => {
			q.poly([
				[x - 56, y],
				[x - 46, y - 18],
				[x + 40, y - 22],
				[x + 60, y - 6],
				[x + 52, y]
			], "ink", -.4);
			for (const [m, h] of [
				[-26, 30],
				[4, 38],
				[30, 24]
			]) {
				q.line(x + m, y - 18, x + m + 3, y - 18 - h, 2, "ink", -.2);
				q.line(x + m - 10, y - 18 - h * .7, x + m + 12, y - 18 - h * .75, 1, "ink");
			}
			q.poly([
				[x + 6, y - 52],
				[x + 6, y - 34],
				[x + 22, y - 38]
			], "cloth", -1.2);
			q.rect(x + 40, y - 30, 3, 4, "fire");
		},
		casa: (q, x, y) => {
			q.poly([
				[x - 96, y + 44],
				[x - 70, y + 6],
				[x - 30, y - 22],
				[x + 20, y - 26],
				[x + 70, y + 6],
				[x + 96, y + 44]
			], "sal", (i, j) => -1 - (j - y + 26) * .012);
			q.rect(x - 12, y - 44, 26, 20, "ink", -.2);
			q.poly([
				[x - 16, y - 44],
				[x + 1, y - 58],
				[x + 18, y - 44]
			], "ink", -.4);
			q.rect(x - 4, y - 38, 5, 6, "sangue", .6);
			q.line(x + 30, y - 22, x + 30, y - 52, 2, "ink");
			for (const [dx, dy] of [
				[-14, -10],
				[14, -10],
				[-14, 10],
				[14, 10]
			]) q.line(x + 30, y - 52, x + 30 + dx, y - 52 + dy, 1, "ink");
		},
		sombra: (q, x, y) => {
			for (let j = -150; j < 0; j++) for (let i = -96; i < 96; i++) {
				const cab = Math.hypot(i / 54, (j + 118) / 34), omb = j > -84 ? Math.hypot(i / 92, (j + 40) / 72) : 9, d = Math.min(cab, omb);
				const tent = j > -96 && j < -40 && Math.abs(i) < 44 && Math.abs((i + Math.sin(j * .12 + i * .3) * 5) % 22) < 3.5;
				if (d < 1 && (d < .8 || H(i, j, 5) > (d - .8) / .2)) q.p(x + i, y + j, "abismo", -1.7 + d * .5);
				else if (tent && d < 1.25) q.p(x + i, y + j, "abismo", -1.4);
			}
			for (const s of [-1, 1]) {
				q.ell(x + s * 18, y - 120, 5, 3, "eye");
				q.p(x + s * 18, y - 120, "hot");
			}
		}
	};
	/** Desligado, o horizonte dos bairros fica como era (útil para comparar). */
	const conexao = { ligada: true };
	const ONDE = {
		doca: [
			"galeao",
			282,
			60,
			"longe"
		],
		estrada: [
			"casa",
			282,
			58,
			"longe"
		],
		fundo: [
			"sombra",
			600,
			150,
			"meio"
		]
	};
	/** Põe o destino no horizonte do bairro (camada de longe, que anda devagar). */
	function poeMarco(id, cs) {
		const o = ONDE[id];
		if (conexao.ligada && o) MARCOS[o[0]](cs[o[3]], o[1], o[2]);
		return cs;
	}
	// src/jogo/amuletos.ts
	const AMULETOS = {
		badalo: {
			nome: "Coroa do sino",
			efeito: "seus golpes desequilibram mais; o Aguadeiro e a Viúva caem mais cedo",
			fase: 2
		},
		lanterna: {
			nome: "Lanterna falsa",
			efeito: "mais tempo para revidar",
			fase: 3
		},
		odre: {
			nome: "Máscara de chafariz",
			efeito: "querosene reacende mais",
			fase: 4
		},
		alianca: {
			nome: "Aliança salgada",
			efeito: "você volta uma vez por luta",
			fase: 5
		},
		concha: {
			nome: "Lasca da concha",
			efeito: "a carta mostra o que falta achar em cada bairro",
			fase: 6
		},
		dente: {
			nome: "Dente de moreia",
			efeito: "golpes pelas costas ferem mais",
			fase: 0
		},
		no: {
			nome: "Nó de marujo",
			efeito: "o fôlego volta mais depressa",
			fase: 0
		},
		mudo: {
			nome: "Sino mudo",
			efeito: "tudo o que você faz soa mais baixo",
			fase: 0
		},
		vidro: {
			nome: "Vidro do mar",
			efeito: "esconderijos e páginas brilham de longe",
			fase: 0
		},
		cutelo: {
			nome: "Cutelo do Peixeiro",
			efeito: "seus golpes ferem um pouco mais",
			fase: 0
		},
		apito: {
			nome: "Apito do Contramestre",
			efeito: "os inimigos demoram mais a ver você",
			fase: 0
		},
		lencol: {
			nome: "Lençol torcido",
			efeito: "você sofre um pouco menos",
			fase: 0
		},
		mo: {
			nome: "Mó partida",
			efeito: "você se recupera mais depressa dos golpes",
			fase: 0
		},
		ramo: {
			nome: "Ramo de coral branco",
			efeito: "a lanterna alcança mais longe",
			fase: 0
		}
	};
	const EFEITO = {
		impacto: 1.3,
		janela: 1.6,
		querosene: 14,
		volta: 30,
		cutelo: 1.12,
		apito: .85,
		lencol: .9,
		mo: .6,
		ramo: 1.15
	};
	// src/jogo/itens.ts
	const PECAS = {
		arpao: {
			espaco: "arma",
			nome: "Arpão do faroleiro",
			efeito: "Estocada longa. Forma: corrente que puxa.",
			nota: "Feito para puxar náufragos. Ainda puxa."
		},
		gancho: {
			espaco: "arma",
			nome: "Ganchos de estiva",
			efeito: "Golpes rápidos e curtos. Forma: salto em hélice até as costas.",
			nota: "Você precisa encostar no perigo."
		},
		remo: {
			espaco: "arma",
			nome: "Remo-serra",
			efeito: "Golpe largo, acerta todos à frente. Forma: serra que corta quatro vezes.",
			nota: "Um lado rema, o outro corta."
		},
		ancora: {
			espaco: "arma",
			nome: "Âncora curta",
			efeito: "Lenta, derruba quase tudo. Forma: crava no chão e acerta em volta.",
			nota: "Quebra casco, osso e silêncio."
		},
		croque: {
			espaco: "arma",
			nome: "Croque de acendedor",
			efeito: "Alcance longo, dano baixo. Forma: ponta acesa que queima por um tempo.",
			nota: "Acendeu cada farolete desta cidade."
		},
		matraca: {
			espaco: "arma",
			nome: "Matraca de nevoeiro",
			efeito: "Baque que desequilibra. Forma: aberta, o estrondo atordoa todos à frente.",
			nota: "Avisava os barcos na neblina. Agora avisa todo o resto."
		},
		latao: {
			espaco: "lanterna",
			nome: "Lanterna de latão",
			efeito: "Luz redonda, sem surpresas.",
			nota: "Ilumina todos os lados por igual."
		},
		lente: {
			espaco: "lanterna",
			nome: "Lente de farol",
			efeito: "Facho longo à frente. Golpes ferem 8% mais.",
			nota: "Um caco da lente do farol."
		},
		cega: {
			espaco: "lanterna",
			nome: "Lanterna cega",
			efeito: "Luz menor. Inimigos só veem você mais de perto.",
			nota: "A portinhola esconde a chama."
		},
		peixe: {
			espaco: "oleo",
			nome: "Óleo de peixe",
			efeito: "Queima devagar, sem efeito extra.",
			nota: "Fedorento e barato."
		},
		salgado: {
			espaco: "oleo",
			nome: "Óleo salgado",
			efeito: "Golpes ferem 20% mais as criaturas do lodo. Não vale para chefes.",
			nota: "A chama estala em verde quando elas chegam."
		},
		ambar: {
			espaco: "oleo",
			nome: "Óleo de âmbar",
			efeito: "O revide devolve 35% mais chama.",
			nota: "Brilha mais forte quando você está ferido."
		},
		sueste: {
			espaco: "chapeu",
			nome: "Chapéu sueste",
			efeito: "Proteção normal, sem penalidade.",
			nota: "Aba longa atrás, para a água escorrer."
		},
		capuz: {
			espaco: "chapeu",
			nome: "Capuz de feltro",
			efeito: "Menos barulho, e inimigos demoram mais a notar você.",
			nota: "Costurado por alguém que viveu bastante."
		},
		elmo: {
			espaco: "chapeu",
			nome: "Elmo de escafandro",
			efeito: "Golpes tiram 15% menos. A esquiva cansa mais.",
			nota: "Dá para ouvir o próprio coração lá dentro."
		},
		oleado: {
			espaco: "casaco",
			nome: "Oleado ocre",
			efeito: "Proteção normal, esquiva normal.",
			nota: "O casaco de ofício do faroleiro."
		},
		rede: {
			espaco: "casaco",
			nome: "Colete de rede",
			efeito: "Esquiva mais longa. Golpes tiram 15% mais.",
			nota: "Não segura muita coisa além de frio."
		},
		cracas: {
			espaco: "casaco",
			nome: "Casaca de cracas",
			efeito: "Golpes tiram 20% menos, e quem fere você se corta. Esquiva curta.",
			nota: "Ninguém costurou isto. Cresceu."
		},
		couro: {
			espaco: "botas",
			nome: "Botas de couro",
			efeito: "Passo normal.",
			nota: "Gastas no calcanhar, boas no resto."
		},
		feltro: {
			espaco: "botas",
			nome: "Solas de feltro",
			efeito: "Correr faz metade do barulho.",
			nota: "Contra quem ouve melhor do que enxerga."
		},
		chumbo: {
			espaco: "botas",
			nome: "Botas de chumbo",
			efeito: "Golpes tiram 8% menos e atrapalham menos. Passo mais lento.",
			nota: "Cada passo é uma decisão."
		}
	};
	const CONSUMIVEIS = {
		sino: {
			nome: "Sino de mão",
			efeito: "Cai à frente e atrai quem caça, por alguns segundos.",
			nota: "Arremesse longe de você."
		},
		grosso: {
			nome: "Punhado de sal",
			efeito: "Atordoa quem estiver perto, à frente.",
			nota: "Arde nelas como brasa em nós."
		},
		sinal: {
			nome: "Foguete de sinal",
			efeito: "Ilumina tudo, derruba aves e tira os afogados da água.",
			nota: "Feito para pedir socorro. Ninguém vem."
		},
		atadura: {
			nome: "Atadura alcatroada",
			efeito: "Devolve na hora a chama que ainda dava para revidar, e mais um pouco.",
			nota: "Cola na pele. É para colar."
		}
	};
	const MATERIAIS = {
		ferro: {
			nome: "Ferro de naufrágio",
			melhora: "armas"
		},
		craca: {
			nome: "Craca viva",
			melhora: "casaco"
		},
		caco: {
			nome: "Caco de lente",
			melhora: "lanterna"
		},
		corda: {
			nome: "Corda de cânhamo",
			melhora: "cinto"
		}
	};
	const novaMochila = () => ({
		tem: [],
		armas: ["arpao", "gancho"],
		lanterna: "latao",
		oleo: "peixe",
		chapeu: "sueste",
		casaco: "oleado",
		botas: "couro",
		cinto: {
			sino: 1,
			grosso: 2,
			sinal: 0,
			atadura: 1
		},
		usa: "grosso",
		mat: {
			ferro: 0,
			craca: 0,
			caco: 0,
			corda: 0
		},
		nivel: {
			armas: 0,
			casaco: 0,
			lanterna: 0,
			cinto: 0
		},
		farois: [],
		paginas: [],
		travas: [],
		pegou: [],
		novos: []
	});
	/** Soma os efeitos do que está vestido. */
	function efeitos$1(m, arma, amuletos) {
		return {
			dano: (1 + .08 * m.nivel.armas) * (m.lanterna === "lente" ? 1.08 : 1) * (amuletos.includes("cutelo") ? EFEITO.cutelo : 1),
			lodo: m.oleo === "salgado" ? 1.2 : 1,
			costas: amuletos.includes("dente") ? 1.25 : 1,
			sofre: (1 - .04 * m.nivel.casaco) * (m.chapeu === "elmo" ? .85 : 1) * (m.botas === "chumbo" ? .92 : 1) * (amuletos.includes("lencol") ? EFEITO.lencol : 1),
			dor: (m.botas === "chumbo" ? .6 : 1) * (amuletos.includes("mo") ? EFEITO.mo : 1),
			revide: m.oleo === "ambar" ? 1.35 : 1,
			janela: 1 + .12 * m.nivel.lanterna,
			passo: m.botas === "chumbo" ? .86 : 1,
			esquiva: m.chapeu === "elmo" ? 1.2 : 1,
			folego: amuletos.includes("no") ? 1.3 : 1,
			barulho: (m.botas === "feltro" ? PREPARO.feltro : 1) * (m.chapeu === "capuz" ? .85 : 1) * (amuletos.includes("mudo") ? PREPARO.mudo : 1) * (arma === "ancora" ? 1.3 : 1),
			visto: (m.chapeu === "capuz" ? PREPARO.capuz : 1) * (m.lanterna === "cega" ? PREPARO.cega : 1) * (amuletos.includes("apito") ? EFEITO.apito : 1),
			cheiro: m.oleo === "peixe" ? PREPARO.peixe : m.oleo === "ambar" ? PREPARO.ambar : 1,
			pisada: m.botas === "chumbo" ? PREPARO.chumbo : 1,
			olhar: m.lanterna === "lente" ? PREPARO.lente : 1,
			luz: (m.lanterna === "cega" ? .8 : 1) * (1 + .07 * m.nivel.lanterna) * (amuletos.includes("ramo") ? EFEITO.ramo : 1)
		};
	}
	// src/jogo/mundo.ts
	const limita = (v, a, b) => Math.max(a, Math.min(b, v));
	var Mundo = class {
		f;
		redeiros;
		moreias = [];
		amuletos = [];
		voltou = false;
		mochila = novaMochila();
		pendente = false;
		chamariz = null;
		sinal = 0;
		/** Lanterna coberta de propósito: revela os nichos, mas as moreias perdem o medo. */ coberta = false;
		frascos = [];
		eventos = [];
		arca = {
			x: 268,
			y: 106,
			aberta: false
		};
		onda = 1;
		pausa = 0;
		venceu = false;
		tremor = 0;
		congela = 0;
		/** A peça do chefe já foi pega. */
		pegou = false;
		/** O chefe caiu: a morte dele está passando e a peça ainda não foi pega. */
		chefeCaiu = false;
		perigos = [];
		/** Segundos preso pelos pés; segundos andando devagar; para onde um ralo puxa. */
		agarrado = 0;
		lento = 0;
		puxao = null;
		perigo(tipo, x, y, r, prepara, dano = 0) {
			this.perigos.push({
				tipo,
				x,
				y,
				r,
				prepara,
				dano,
				t: 0,
				feita: false
			});
		}
		habHa = 0;
		/** Relógio da habilidade da segunda fase: verdadeiro a cada `cada` segundos enquanto ativa. */
		cadencia(ativa, cada, dt) {
			if (!ativa || this.chefeCaiu || this.f.estado === "morto") {
				this.habHa = 0;
				return false;
			}
			if ((this.habHa += dt) < cada) return false;
			this.habHa = 0;
			return true;
		}
		perigosPasso(dt) {
			const f = this.f;
			this.agarrado = Math.max(0, this.agarrado - dt);
			this.lento = Math.max(0, this.lento - dt);
			for (const q of this.perigos) {
				q.t += dt;
				if (q.feita || q.t < q.prepara) continue;
				q.feita = true;
				if (this.invencivel || f.estado === "morto") continue;
				if (!(q.tipo === "faixa" ? Math.abs(f.y - q.y) < q.r : Math.hypot(f.x - q.x, (f.y - q.y) * 1.4) < q.r)) continue;
				if (q.tipo === "agarra") {
					this.agarrado = HABILIDADE.maos.agarra;
					this.som("agarra", f.x, f.y);
				}
				if (q.tipo === "puxa") this.puxao = {
					x: q.x,
					y: q.y,
					t: .5
				};
				if (q.dano) this.apanha(q.dano, f.x < q.x ? -1 : 1);
			}
			this.perigos = this.perigos.filter((q) => q.t < q.prepara + .5);
			const p = this.puxao;
			if (p) {
				const dx = p.x - f.x, dy = p.y - f.y, d = Math.hypot(dx, dy), v = Math.min(d, HABILIDADE.ralo.forca * dt);
				if (d > .5) {
					f.x += dx / d * v;
					f.y += dy / d * v;
				}
				if ((p.t -= dt) <= 0) this.puxao = null;
			}
		}
		reliquia = null;
		/** O chefe cai e deixa uma peça; a luta só termina quando o faroleiro a pega. */
		cai(x, y, a) {
			this.chefeCaiu = true;
			this.perigos = [];
			this.puxao = null;
			this.agarrado = 0;
			this.reliquia = {
				x,
				y,
				t: 0,
				amuleto: a
			};
		}
		get reliquiaPronta() {
			return !!this.reliquia && this.reliquia.t >= MORTE.dura;
		}
		get pertoDaReliquia() {
			const q = this.reliquia;
			return !!q && this.reliquiaPronta && !this.pegou && Math.hypot(this.f.x - q.x, (this.f.y - q.y) * 1.4) < MORTE.raio;
		}
		msg = "Algo respira debaixo da rede, no meio da rua.";
		constructor() {
			this.f = {
				x: 60,
				y: 140,
				lado: 1,
				estado: "livre",
				t: 0,
				chama: FAROLEIRO.chama,
				recuperavel: 0,
				janela: 0,
				folego: FAROLEIRO.folego,
				cansaco: 0,
				arma: "arpao",
				forma: 0,
				golpe: null,
				acertou: false,
				seq: 0,
				desdeAtaque: 9,
				dx: 0,
				dy: 0,
				andando: false,
				salto: null,
				corrente: 0,
				arrasto: null,
				casaco: "oleado",
				temRede: false,
				frascos: 2,
				cortes: 0
			};
			this.redeiros = [this.novoRedeiro(206, 128)];
		}
		/** Entra no lugar com o que a jornada já tem. */
		equipa(amuletos, mochila) {
			this.amuletos = amuletos;
			this.mochila = mochila;
			this.f.frascos += mochila.nivel.cinto;
			this.f.temRede = mochila.tem.includes("rede");
			this.veste();
		}
		/** Passa para o corpo o que foi escolhido na mochila; no meio de um golpe, espera ele acabar. */
		veste() {
			const f = this.f, m = this.mochila;
			this.pendente = f.estado !== "livre";
			if (this.pendente) return;
			if (!m.armas.includes(f.arma)) {
				f.arma = m.armas[0];
				f.forma = 0;
			}
			f.casaco = m.casaco;
		}
		/** O que está vestido agora, somado. */
		get ef() {
			return efeitos$1(this.mochila, this.f.arma, this.amuletos);
		}
		acha() {
			this.arca.aberta = this.arca.nova = true;
			this.f.temRede = true;
			this.f.casaco = this.mochila.casaco = "rede";
			if (!this.mochila.tem.includes("rede")) this.mochila.tem.push("rede");
			this.msg = "Você achou e vestiu o Colete de rede: esquiva mais longa. C troca o casaco.";
			this.som("achado");
		}
		/** O barulho da arca acorda quem estiver por perto. */
		acorda() {
			for (const r of this.redeiros) if (r.estado === "parado" && Math.abs(r.x - this.arca.x) < 290) r.estado = "persegue";
		}
		novoRedeiro(x, y) {
			return {
				x,
				y,
				lado: -1,
				estado: "parado",
				t: 0,
				vida: REDEIRO.vida,
				impacto: 0,
				ataque: "garra",
				acertou: false,
				espera: 0,
				puxado: 0,
				dirPuxao: 0,
				flash: 0,
				raio: 0
			};
		}
		novaMoreia(x, y, angulo, espera) {
			return {
				x,
				y,
				lado: -1,
				estado: "ronda",
				t: 0,
				vida: MOREIA.vida,
				impacto: 0,
				flash: 0,
				raio: 4,
				angulo,
				espera,
				acertou: false,
				puxado: 0,
				dirPuxao: 0,
				dx: 0,
				dy: 0
			};
		}
		get moreiasVivas() {
			return this.moreias.filter((q) => q.estado !== "morto");
		}
		get vivos() {
			return this.redeiros.filter((r) => r.estado !== "morto");
		}
		get alvos() {
			return [...this.vivos, ...this.moreiasVivas];
		}
		barulho(_forca) {}
		/** Barulho seu, já abafado pelo que você veste. */
		soa(forca) {
			this.barulho(forca * this.ef.barulho);
		}
		multiplica() {
			return 1;
		}
		get pertoDaArca() {
			return !this.arca.aberta && Math.hypot(this.f.x - this.arca.x, this.f.y - this.arca.y - 8) < 32;
		}
		get invencivel() {
			const f = this.f;
			return f.estado === "morto" || !!f.salto || f.estado === "esquiva" && f.t < FAROLEIRO.esquiva.invencivel * FAROLEIRO.casacos[f.casaco].esquiva;
		}
		passo(e, dt) {
			this.tremor = Math.max(0, this.tremor - dt * 12);
			if (this.reliquia) {
				const q = this.reliquia, antes = q.t < MORTE.dura;
				q.t += dt;
				if (antes && q.t >= MORTE.dura && !this.pegou) this.msg = "Pegue o que ele deixou (E).";
			}
			if (this.congela > 0) {
				this.congela -= dt;
				return;
			}
			if (this.pendente && this.f.estado === "livre") this.veste();
			this.faroleiro(e, dt);
			this.perigosPasso(dt);
			this.arde(dt);
			if (this.chamariz && (this.chamariz.t -= dt) <= 0) this.chamariz = null;
			this.sinal = Math.max(0, this.sinal - dt);
			for (const r of this.redeiros) this.redeiro(r, dt);
			for (const q of this.moreias) this.moreia(q, dt);
			this.separa();
			this.frascos = this.frascos.filter((q) => {
				if (this.f.estado === "morto" || Math.hypot(q.x - this.f.x, q.y - this.f.y) > 13) return true;
				this.f.frascos++;
				this.som("achado");
				this.msg = "Você pegou um frasco de querosene.";
				return false;
			});
			this.ondas(dt);
		}
		ondas(dt) {
			if (this.vivos.length || this.moreiasVivas.length || this.venceu || this.f.estado === "morto") return;
			if (this.onda === 3) {
				this.venceu = true;
				this.msg = "A rua ficou quieta. Um sino toca ao longe.";
				return;
			}
			if (this.onda === 2) {
				if ((this.pausa += dt) < 2) return;
				this.onda = 3;
				this.moreias = [this.novaMoreia(300, 112, 0, 1.6), this.novaMoreia(20, 168, Math.PI, 3)];
				this.msg = "Moreias saíram do lodo. Elas temem a luz forte: com a chama baixa, perdem o medo.";
				this.som("aviso");
				return;
			}
			if (this.arca.aberta && (this.pausa += dt) > 3) {
				this.onda = 2;
				this.pausa = 0;
				for (const r of [this.novoRedeiro(294, 124), this.novoRedeiro(24, 160)]) {
					r.estado = "persegue";
					this.redeiros.push(r);
				}
				this.msg = "O barulho da arca chamou mais dois.";
				this.som("aviso");
			}
		}
		/** Limites por onde se anda. */
		get sala() {
			return SALA;
		}
		som(som, x = this.f.x, y = this.f.y, mais = {}) {
			this.eventos.push({
				som,
				x,
				y,
				...mais
			});
		}
		/** Do que é feito quem apanhou: muda a cor do que espirra. */
		sangue(_r) {
			return "sangue";
		}
		muda(estado) {
			this.f.estado = estado;
			this.f.t = 0;
		}
		gasta(v) {
			this.f.folego = Math.max(0, this.f.folego - v);
			this.f.cansaco = FAROLEIRO.esperaFolego;
		}
		faroleiro(e, dt) {
			const f = this.f;
			f.t += dt;
			f.desdeAtaque += dt;
			f.andando = false;
			if (f.estado === "morto") return;
			if ((f.cansaco -= dt) <= 0) f.folego = Math.min(FAROLEIRO.folego, f.folego + FAROLEIRO.folegoPorSeg * this.ef.folego * dt);
			if (f.recuperavel > 0 && (f.janela -= dt) <= 0) f.recuperavel = Math.max(0, f.recuperavel - REVIDE.perdaPorSeg * dt);
			const g = f.golpe, voltando = f.estado === "ataque" && !!g && f.t > g.prepara + g.ativo;
			if (e.esquivar && f.folego > 0 && !this.agarrado && (voltando || f.estado === "livre" || f.estado === "abrindo" || f.estado === "bebendo")) return this.esquiva(e);
			if (e.transformar && (f.estado === "livre" || voltando)) return this.transforma(voltando || f.desdeAtaque < TROCA.janela);
			switch (f.estado) {
				case "livre":
					this.livre(e, dt);
					break;
				case "ataque":
					this.noAtaque(dt);
					break;
				case "esquiva": {
					const k = FAROLEIRO.casacos[f.casaco].esquiva, fim = FAROLEIRO.esquiva.dura * k, v = FAROLEIRO.esquiva.vel * (1 - f.t / fim * .6);
					f.x += f.dx * v * dt;
					f.y += f.dy * v * .8 * dt;
					if (f.t >= fim) this.muda("livre");
					break;
				}
				case "troca":
					if (f.golpe && !f.acertou && f.t >= TROCA.acerta) {
						f.acertou = true;
						const r = this.alvo(TROCA.alcance);
						if (r) this.fere(r, TROCA.dano, TROCA.impacto, REVIDE.bonusTroca);
					}
					if (f.t >= TROCA.dura) {
						f.desdeAtaque = f.golpe ? 0 : 9;
						f.golpe = null;
						this.muda("livre");
					}
					break;
				case "dor":
					f.x += f.dx * 70 * dt;
					if (f.t >= FAROLEIRO.dor * this.ef.dor) this.muda("livre");
					break;
				case "bebendo":
					if (f.t >= FAROLEIRO.beber) {
						f.frascos--;
						f.chama = Math.min(FAROLEIRO.chama, f.chama + FAROLEIRO.querosene + (this.amuletos.includes("odre") ? EFEITO.querosene : 0));
						f.recuperavel = Math.min(f.recuperavel, FAROLEIRO.chama - f.chama);
						this.som("querosene");
						this.soa(BARULHO.querosene);
						this.muda("livre");
					}
					break;
				case "abrindo": if (f.t >= FAROLEIRO.abrirArca) {
					this.acha();
					this.muda("livre");
				}
			}
			this.prende(f);
		}
		livre(e, dt) {
			const f = this.f;
			if (e.atacar && f.folego > 0) {
				if (e.x) f.lado = e.x > 0 ? 1 : -1;
				f.golpe = GOLPES[f.arma][f.forma];
				f.acertou = false;
				f.seq++;
				f.corrente = 0;
				f.cortes = 0;
				f.arrasto = null;
				this.gasta(f.golpe.custo);
				this.soa(BARULHO.ataque);
				return this.muda("ataque");
			}
			if (e.trocarArma) {
				const [a, b] = this.mochila.armas;
				f.arma = f.arma === a ? b : a;
				f.forma = 0;
				this.som("troca");
			}
			if (e.trocarItem) this.giraCinto();
			if (e.usar) this.usaCinto();
			if (e.casaco) {
				const tem = [
					"oleado",
					"rede",
					"cracas"
				].filter((c) => c === "oleado" || c === "rede" && f.temRede || this.mochila.tem.includes(c));
				if (tem.length > 1) {
					f.casaco = this.mochila.casaco = tem[(tem.indexOf(f.casaco) + 1) % tem.length];
					this.som("troca");
					this.msg = {
						rede: "Colete de rede: esquiva mais longa, menos proteção.",
						oleado: "Oleado ocre: proteção normal.",
						cracas: "Casaca de cracas: mais proteção, esquiva curta."
					}[f.casaco];
				} else this.msg = "Você só tem o oleado. Procure uma arca.";
			}
			if (e.querosene && f.frascos > 0 && f.chama < FAROLEIRO.chama) return this.muda("bebendo");
			if (e.abrir && this.pertoDaReliquia) {
				const a = AMULETOS[this.reliquia.amuleto];
				this.pegou = true;
				this.venceu = true;
				this.som("achado");
				this.msg = `Você pegou: ${a.nome}. ${a.efeito[0].toUpperCase()}${a.efeito.slice(1)}.`;
				return;
			}
			if (e.abrir && this.pertoDaArca) {
				this.som("arca");
				this.acorda();
				return this.muda("abrindo");
			}
			const n = Math.hypot(e.x, e.y);
			if (n) {
				const v = FAROLEIRO.passo * (e.devagar ? .5 : 1) * this.ef.passo * (this.agarrado ? 0 : this.lento ? HABILIDADE.estatuas.fator : 1);
				f.x += e.x / n * v * dt;
				f.y += e.y / n * v * .8 * dt;
				f.andando = true;
				if (!e.devagar) this.soa(BARULHO.passo);
				if (e.x) f.lado = e.x > 0 ? 1 : -1;
			}
		}
		giraCinto() {
			const q = Object.keys(CONSUMIVEIS), m = this.mochila, i = q.indexOf(m.usa);
			m.usa = [
				1,
				2,
				3,
				4
			].map((k) => q[(i + k) % 4]).find((k) => m.cinto[k] > 0) ?? m.usa;
			this.msg = `${CONSUMIVEIS[m.usa].nome}: ${m.cinto[m.usa]}.`;
			this.som("troca");
		}
		usaCinto() {
			const m = this.mochila, f = this.f, q = m.usa;
			if (!m.cinto[q]) {
				this.msg = `Acabou: ${CONSUMIVEIS[q].nome}.`;
				return;
			}
			if (q === "atadura") {
				if (f.chama >= FAROLEIRO.chama) {
					this.msg = "Sua chama está cheia.";
					return;
				}
				f.chama = Math.min(FAROLEIRO.chama, f.chama + f.recuperavel + CINTO.atadura);
				f.recuperavel = 0;
				this.som("querosene");
			} else if (q === "sino") {
				this.lancaSino(f.x + f.lado * CINTO.longe, f.y);
				this.som("sino");
			} else if (q === "sinal") {
				this.sinal = CINTO.sinal;
				this.som("clarao");
				this.tremor = 3;
			} else {
				this.som("cristal", f.x + f.lado * 30, f.y);
				for (const r of this.alvos) if ((r.x - f.x) * f.lado > -14 && Math.hypot(r.x - f.x, (r.y - f.y) * 1.4) < CINTO.sal + r.raio) this.salga(r);
			}
			if (--m.cinto[q] === 0) m.usa = Object.keys(CONSUMIVEIS).find((k) => m.cinto[k] > 0) ?? q;
		}
		/** O sino de mão: quem caça vai até ele. */
		lancaSino(x, y) {
			const S = this.sala;
			this.chamariz = {
				x: limita(x, S.x0 + 6, S.x1 - 6),
				y,
				t: CINTO.isca
			};
			for (const r of this.redeiros) if (r.estado === "persegue") {
				r.espera = CINTO.isca;
				r.lado = this.chamariz.x > r.x ? 1 : -1;
			}
			for (const q of this.moreias) q.espera = Math.max(q.espera, CINTO.isca);
		}
		salga(r) {
			r.flash = .12;
			r.impacto += CINTO.impactoSal;
			if (r.pesado) this.reage(r, 0);
			else this.atordoa(r);
		}
		atordoa(r) {
			if (r.vida > 0) Object.assign(r, {
				estado: "atordoado",
				t: 0,
				impacto: 0
			});
		}
		/** Quem foi tocado pela ponta acesa do croque perde vida aos poucos. */
		arde(dt) {
			for (const r of this.alvos) if (r.queima && r.queima > 0) {
				r.queima -= dt;
				r.vida -= 5 * dt;
				if (r.vida <= 0) this.reage(r, 0);
			}
		}
		esquiva(e) {
			const f = this.f, n = Math.hypot(e.x, e.y);
			f.golpe = null;
			f.salto = null;
			f.corrente = 0;
			f.dx = n ? e.x / n : -f.lado;
			f.dy = n ? e.y / n : 0;
			this.gasta(FAROLEIRO.esquiva.custo * this.ef.esquiva);
			this.soa(BARULHO.esquiva);
			this.som("esquiva");
			this.muda("esquiva");
		}
		transforma(noCombo) {
			const f = this.f, bate = noCombo && f.folego > 0;
			f.forma = f.forma ? 0 : 1;
			f.acertou = false;
			f.corrente = 0;
			f.salto = null;
			f.golpe = bate ? GOLPES[f.arma][f.forma] : null;
			if (bate) this.gasta(TROCA.custo);
			this.som("troca");
			this.muda("troca");
		}
		noAtaque(dt) {
			const f = this.f, g = f.golpe, ini = g.prepara, fim = ini + g.ativo;
			if (f.t < ini) return;
			const k = limita((f.t - ini) / g.ativo, 0, 1);
			if (f.forma === 1 && f.arma === "gancho") {
				if (!f.acertou) {
					f.acertou = true;
					this.som("corte");
					const r = this.alvo(g.alcance);
					if (r) {
						f.salto = {
							de: f.x,
							para: r.x + f.lado * (22 + r.raio)
						};
						if ("espera" in r) r.espera = .7;
						this.fere(r, g.dano, g.impacto);
					}
				}
				if (f.salto) {
					f.x = f.salto.de + (f.salto.para - f.salto.de) * k;
					if (k >= 1) {
						f.salto = null;
						f.lado = f.lado === 1 ? -1 : 1;
					}
				} else if (k < 1) f.x += f.lado * 80 * dt;
			} else if (f.forma === 1 && f.arma === "arpao") {
				if (!f.acertou) {
					if (f.corrente === 0) this.som("corrente");
					f.corrente = Math.max(1, k * (g.alcance - 18));
					const r = this.alvo(f.corrente + 18);
					if (r) {
						f.acertou = true;
						this.fere(r, g.dano, g.impacto);
						if (r.pesado) f.arrasto = r.x - f.lado * (r.raio + 14);
						else if (r.vida > 0) Object.assign(r, {
							estado: "atordoado",
							t: REDEIRO.atordoado - .6,
							puxado: .3,
							dirPuxao: -f.lado
						});
					} else if (k >= 1) f.acertou = true;
				} else {
					f.corrente = Math.max(0, f.corrente - 230 * dt);
					if (f.arrasto !== null && (f.arrasto - f.x) * f.lado > 0) f.x += f.lado * Math.min(230 * dt, Math.abs(f.arrasto - f.x));
				}
			} else if (g.todos) {
				if (!f.acertou) {
					f.acertou = true;
					this.som(g.roda ? "estaca" : g.estrondo ? "pancada" : "corte");
					if (g.roda || g.estrondo) this.tremor = 4;
					if (g.estrondo) this.soa(1.6);
					for (const r of this.noAlcance(g.alcance, g.roda)) {
						this.fere(r, g.dano, g.impacto);
						if (g.estrondo && !r.pesado) this.atordoa(r);
					}
				}
			} else if (g.vezes) {
				f.x += f.lado * 22 * dt;
				const n = Math.min(g.vezes, 1 + Math.floor(k * g.vezes));
				if (n > f.cortes) {
					f.cortes = n;
					this.som("corte");
					const r = this.alvo(g.alcance);
					if (r) this.fere(r, g.dano, g.impacto);
				}
			} else if (!f.acertou) {
				if (f.t - dt < ini) this.som("corte");
				f.x += f.lado * 30 * dt;
				const r = this.alvo(g.alcance);
				if (r) {
					f.acertou = true;
					this.fere(r, g.dano, g.impacto);
					if (g.fogo) {
						r.queima = g.fogo;
						this.som("querosene", r.x, r.y);
					}
				} else if (f.t > fim) f.acertou = true;
			}
			if (f.t >= fim + g.volta) {
				f.golpe = null;
				f.salto = null;
				f.corrente = 0;
				f.desdeAtaque = 0;
				this.muda("livre");
			}
		}
		noAlcance(alcance, roda = false) {
			const f = this.f;
			return this.alvos.filter((r) => {
				const d = (r.x - f.x) * f.lado;
				return roda ? Math.hypot(d, (r.y - f.y) * 1.6) - r.raio < alcance : d > -6 - r.raio / 2 && d - r.raio < alcance && Math.abs(r.y - f.y) < 15 + r.raio / 3;
			}).sort((a, b) => Math.abs(a.x - f.x) - Math.abs(b.x - f.x));
		}
		alvo(alcance) {
			return this.noAlcance(alcance)[0];
		}
		fere(r, dano, impacto, revide = 1) {
			if (this.amuletos.includes("badalo")) impacto *= EFEITO.impacto;
			const f = this.f, costas = Math.sign(r.x - f.x) === r.lado, E = this.ef, d = dano * (costas ? COSTAS * E.costas : 1) * this.multiplica() * E.dano * (r.pesado ? 1 : E.lodo);
			r.vida -= d;
			r.flash = .12;
			r.impacto += impacto;
			this.soa(BARULHO.acerto);
			const pesado = f.arma === "ancora" || f.arma === "remo", fim = r.vida <= 0;
			this.congela = fim ? IMPACTO.morte : pesado || costas ? IMPACTO.pesado : IMPACTO.leve;
			this.tremor = fim ? 4 : pesado ? 3.5 : costas ? 3 : 2;
			this.som("acerto", r.x, r.y, {
				lado: Math.sign(r.x - f.x) || f.lado,
				forte: pesado || costas || fim,
				mat: this.sangue(r)
			});
			const volta = Math.min(f.recuperavel, d * REVIDE.porDano * revide * E.revide);
			if (volta > 0) {
				f.chama += volta;
				f.recuperavel -= volta;
				f.janela = Math.max(f.janela, .8);
				this.som("revide");
			}
			this.reage(r, impacto);
		}
		reage(alvo, impacto) {
			if ("angulo" in alvo) return this.reageMoreia(alvo);
			if (alvo.estado === "morto") return;
			const r = alvo;
			if (r.estado === "prepara") r.impacto += impacto * .6;
			if (r.estado === "parado") r.estado = "persegue";
			if (r.vida <= 0) {
				r.estado = "morto";
				r.t = 0;
				this.som("caiu", r.x, r.y, { mat: this.sangue(r) });
				this.frascos.push({
					x: limita(r.x, this.sala.x0 + 8, this.sala.x1 - 8),
					y: r.y
				});
				this.larga("ferro");
				if (!this.arca.aberta) this.msg = "Ele deixou querosene. Equipamento, só na arca: chegue perto e aperte E.";
			} else if (r.impacto >= REDEIRO.equilibrio) {
				r.impacto = 0;
				r.estado = "atordoado";
				r.t = 0;
			}
		}
		reageMoreia(q) {
			const vai = (s) => {
				q.estado = s;
				q.t = 0;
			};
			if (q.vida <= 0) {
				vai("morto");
				this.som("caiu", q.x, q.y);
				this.larga("corda");
				if (!this.moreiasVivas.length) this.frascos.push({
					x: limita(q.x, this.sala.x0 + 8, this.sala.x1 - 8),
					y: q.y
				});
			} else if (q.impacto >= MOREIA.equilibrio) {
				q.impacto = 0;
				vai("atordoado");
			}
		}
		moreia(q, dt) {
			const f = this.f, R = MOREIA, vai = (s) => {
				q.estado = s;
				q.t = 0;
			};
			q.t += dt;
			q.flash -= dt;
			q.espera -= dt;
			q.impacto = Math.max(0, q.impacto - 6 * dt);
			if (q.estado === "morto") return;
			if (q.puxado > 0) {
				q.puxado -= dt;
				if (Math.abs(f.x - q.x) > 22) q.x += q.dirPuxao * 230 * dt;
			}
			const medo = f.chama > R.medo && !this.coberta;
			switch (q.estado) {
				case "ronda": {
					const d = medo ? R.longe : R.perto, caca = q.espera <= 0 && f.estado !== "morto";
					q.angulo += dt * (medo ? .7 : 1.1);
					const tx = caca ? f.x + (q.x > f.x ? d : -d) : f.x + Math.cos(q.angulo) * d, ty = caca ? f.y : f.y + Math.sin(q.angulo) * d * .5;
					const dx = limita(tx, this.sala.x0, this.sala.x1) - q.x, dy = limita(ty, this.sala.y0, this.sala.y1) - q.y, n = Math.hypot(dx, dy);
					if (n > 2) {
						const v = Math.min(R.passo, n * 4) * dt;
						q.x += dx / n * v;
						q.y += dy / n * v;
					}
					q.lado = f.x > q.x ? 1 : -1;
					if (caca && Math.abs(f.y - q.y) < 10 && Math.abs(f.x - q.x) < R.longe + 12 && !this.moreias.some((o) => o !== q && (o.estado === "prepara" || o.estado === "bote"))) {
						q.acertou = false;
						vai("prepara");
						this.som("aviso", q.x, q.y);
					}
					break;
				}
				case "prepara":
					if (q.t >= R.prepara) {
						const n = Math.hypot(f.x - q.x, f.y - q.y) || 1;
						q.dx = (f.x - q.x) / n;
						q.dy = (f.y - q.y) / n;
						q.lado = q.dx > 0 ? 1 : -1;
						vai("bote");
						this.som("mordida", q.x, q.y);
					}
					break;
				case "bote":
					q.x += q.dx * R.vel * dt;
					q.y += q.dy * R.vel * dt;
					if (!q.acertou && !this.invencivel && Math.abs(f.x - q.x) < R.raio && Math.abs(f.y - q.y) < 11) {
						q.acertou = true;
						this.apanha(R.dano, q.lado);
					}
					if (q.t >= R.bote) vai("volta");
					break;
				case "volta":
					if (q.t >= R.volta) {
						q.espera = medo ? R.espera : R.ousada;
						q.angulo = Math.atan2((q.y - f.y) * 2, q.x - f.x);
						vai("ronda");
					}
					break;
				case "atordoado": if (q.t >= R.atordoada) vai("ronda");
			}
			this.prende(q);
		}
		redeiro(r, dt) {
			const f = this.f, dx = f.x - r.x, dy = f.y - r.y, A = REDEIRO[r.ataque];
			const vai = (s) => {
				r.estado = s;
				r.t = 0;
			};
			r.t += dt;
			r.flash -= dt;
			r.espera -= dt;
			r.impacto = Math.max(0, r.impacto - 7 * dt);
			if (r.estado === "morto") return;
			if (f.estado === "morto") {
				if (r.estado !== "parado") vai("parado");
				return;
			}
			if (r.puxado > 0) {
				r.puxado -= dt;
				if (Math.abs(dx) > 25) r.x += r.dirPuxao * 230 * dt;
			}
			switch (r.estado) {
				case "parado":
					if (Math.hypot(dx, dy) < REDEIRO.visao * this.ef.visto) {
						vai("persegue");
						this.som("aviso", r.x, r.y);
					}
					break;
				case "persegue": {
					if (r.espera > 0) break;
					r.lado = dx > 0 ? 1 : -1;
					const longe = Math.abs(dx), perto = longe < REDEIRO.garra.alcance - 4 && Math.abs(dy) < 11;
					if (perto || r.t > 1.4 && longe > 48 && longe < 84 && Math.abs(dy) < 12) {
						r.ataque = perto ? "garra" : "bote";
						r.acertou = false;
						vai("prepara");
						this.som("aviso", r.x, r.y);
						break;
					}
					const n = Math.hypot(dx, dy) || 1;
					if (longe > 22) r.x += dx / n * REDEIRO.passo * dt;
					if (Math.abs(dy) > 3) r.y += Math.sign(dy) * REDEIRO.passo * .7 * dt;
					break;
				}
				case "prepara":
					if (r.t >= A.prepara) vai("golpe");
					break;
				case "golpe": {
					if (r.ataque === "bote") r.x += r.lado * REDEIRO.bote.vel * dt;
					const d = (f.x - r.x) * r.lado;
					if (!r.acertou && d > -8 && d < A.alcance && Math.abs(f.y - r.y) < 14 && !this.invencivel) {
						r.acertou = true;
						this.apanha(A.dano, r.lado);
						this.espeta(r);
					}
					if (r.t >= A.ativo) vai("volta");
					break;
				}
				case "volta":
					if (r.t >= A.volta) vai("persegue");
					break;
				case "atordoado": if (r.t >= REDEIRO.atordoado) vai("persegue");
			}
			this.prende(r);
		}
		/** A casaca de cracas corta quem bate nela. */
		espeta(r) {
			if (this.f.casaco !== "cracas") return;
			r.vida -= 8;
			r.flash = .12;
			if (r.vida <= 0) this.reage(r, 0);
		}
		apanha(dano, lado) {
			if (this.chefeCaiu) return;
			const f = this.f, E = this.ef, d = dano * FAROLEIRO.casacos[f.casaco].dano * E.sofre;
			f.chama = Math.max(0, f.chama - d);
			f.golpe = null;
			f.salto = null;
			f.corrente = 0;
			f.dx = lado;
			this.tremor = 5;
			this.congela = .07;
			f.recuperavel = d * REVIDE.fracao;
			f.janela = REVIDE.janela * E.janela * (this.amuletos.includes("lanterna") ? EFEITO.janela : 1);
			if (f.chama <= 0 && this.amuletos.includes("alianca") && !this.voltou) {
				this.voltou = true;
				f.chama = EFEITO.volta;
				f.recuperavel = 0;
				this.msg = "A Aliança salgada trouxe você de volta. Só desta vez.";
				this.som("querosene");
				this.som("dor");
				return this.muda("dor");
			}
			if (f.chama <= 0) {
				f.recuperavel = 0;
				this.msg = "Sua chama apagou.";
				this.som("morte");
				this.muda("morto");
			} else {
				this.som("dor");
				this.muda("dor");
			}
		}
		/** O que cai de um inimigo vai direto para a mochila. */
		larga(q) {
			this.mochila.mat[q]++;
			this.caiu = {
				q,
				t: 0
			};
		}
		caiu = null;
		separa() {
			const v = this.vivos;
			for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
				if (Math.abs(v[i].x - v[j].x) >= 24 || Math.abs(v[i].y - v[j].y) >= 10) continue;
				const s = v[i].y <= v[j].y ? .4 : -.4;
				v[i].y -= s;
				v[j].y += s;
				this.prende(v[i]);
				this.prende(v[j]);
			}
		}
		prende(o) {
			o.x = limita(o.x, this.sala.x0, this.sala.x1);
			o.y = limita(o.y, this.sala.y0, this.sala.y1);
			if (Math.abs(o.x - this.arca.x) < 25 && o.y < this.arca.y + 5) o.y = this.arca.y + 5;
		}
	};
	// src/jogo/arena.ts
	const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, (ay - by) * 1.8);
	var Arena = class extends Mundo {
		s;
		ondasSom = [];
		sinos = [{
			x: 42,
			y: 126,
			tocando: 0,
			recarga: 0
		}, {
			x: 278,
			y: 126,
			tocando: 0,
			recarga: 0
		}];
		ouvido = {
			x: 160,
			y: 130,
			idade: 99,
			isca: 0
		};
		seqSino = -1;
		constructor() {
			super();
			this.redeiros = [];
			this.arca = {
				x: -200,
				y: -200,
				aberta: true
			};
			Object.assign(this.f, {
				x: 78,
				y: 152,
				temRede: true,
				frascos: 4
			});
			this.s = {
				x: 190,
				y: 124,
				lado: -1,
				vida: SINEIRA.vida,
				impacto: 0,
				flash: 0,
				raio: SINEIRA.raio,
				pesado: true,
				estado: "escuta",
				t: 0,
				seq: 0,
				pausa: 1.6,
				acertou: false,
				raioVarrida: 60,
				batidas: 0,
				altura: 0,
				de: {
					x: 0,
					y: 0
				},
				para: {
					x: 0,
					y: 0
				}
			};
			this.msg = "A Sineira não enxerga: ouve. Shift anda sem barulho. Golpeie um sino para enganá-la.";
		}
		/** Já anunciou a segunda metade da luta. */
		sangrou = false;
		pinga = 0;
		get fase2() {
			return this.s.vida < SINEIRA.vida / 2;
		}
		get alvos() {
			return this.s.estado === "morta" || this.s.estado === "salto" ? [] : [this.s];
		}
		ondas() {}
		lancaSino(x, y) {
			super.lancaSino(x, y);
			Object.assign(this.ouvido, {
				x: this.chamariz.x,
				y,
				idade: 0,
				isca: this.chamariz.t
			});
		}
		barulho(forca) {
			const o = this.ouvido;
			if (o.isca > 0 || dist(this.f.x, this.f.y, this.s.x, this.s.y) > forca * SINEIRA.audicao) return;
			if (o.idade > 2) this.som("ouviu", this.s.x, this.s.y);
			o.x = this.f.x;
			o.y = this.f.y;
			o.idade = 0;
		}
		passo(e, dt) {
			const parado = this.congela > 0;
			super.passo(e, dt);
			if (parado) return;
			if (this.cadencia(this.fase2 && this.s.vida > 0, HABILIDADE.olhar.cada, dt)) {
				this.perigo("faixa", 0, this.f.y, HABILIDADE.olhar.faixa, HABILIDADE.olhar.prepara, HABILIDADE.olhar.dano);
				this.som("olhar");
			}
			if (this.fase2 && !this.sangrou && this.s.vida > 0) {
				this.sangrou = true;
				this.msg = "O sino sangra. Algo mais antigo que ela responde de dentro dele.";
				this.som("profana", this.s.x, this.s.y);
			}
			if (this.sangrou && (this.pinga -= dt) < 0) {
				this.pinga = .5 + Math.random() * .9;
				this.som("gota", 30 + Math.random() * 260, 100 + Math.random() * 70);
			}
			this.sinoTocado();
			this.ouvido.idade += dt;
			this.ouvido.isca -= dt;
			for (const q of this.sinos) {
				q.tocando -= dt;
				q.recarga -= dt;
			}
			this.sineira(dt);
			this.propaga(dt);
			this.prende(this.f);
		}
		sinoTocado() {
			const f = this.f;
			if (f.estado !== "ataque" || !f.golpe || f.t < f.golpe.prepara || this.seqSino === f.seq) return;
			const q = this.sinos.find((q) => q.recarga <= 0 && Math.abs(q.y - f.y) < 22 && (q.x - f.x) * f.lado > -14 && (q.x - f.x) * f.lado < Math.min(50, f.golpe.alcance + 10));
			if (!q) return;
			this.seqSino = f.seq;
			q.tocando = SINO.isca;
			q.recarga = SINO.recarga;
			this.som("sino", q.x, q.y);
			this.tremor = 2;
			Object.assign(this.ouvido, {
				x: q.x,
				y: q.y,
				idade: 0,
				isca: SINO.isca
			});
			this.msg = "O sino chamou a Sineira. Saia de perto!";
		}
		vai(estado) {
			this.s.estado = estado;
			this.s.t = 0;
			this.s.acertou = false;
		}
		descansa(pausa) {
			this.s.pausa = pausa;
			this.vai("volta");
		}
		solta(dano, vel, max) {
			this.ondasSom.push({
				x: this.s.x,
				y: this.s.y,
				r: SINEIRA.raio,
				vel,
				dano,
				max,
				passou: false
			});
		}
		/** Posição do badalo no chão durante a varrida. */
		get badalo() {
			const s = this.s, a = (-115 + 230 * limita(s.t / SINEIRA.varrida.ativo, 0, 1)) * Math.PI / 180;
			return {
				x: s.x + s.lado * Math.cos(a) * s.raioVarrida,
				y: s.y + Math.sin(a) * s.raioVarrida * .5,
				a
			};
		}
		sineira(dt) {
			const s = this.s, f = this.f, o = this.ouvido;
			s.t += dt;
			s.flash -= dt;
			s.impacto = Math.max(0, s.impacto - 5 * dt);
			if (s.estado === "morta") return;
			if (f.estado === "morto") {
				if (s.estado !== "escuta") {
					s.altura = 0;
					this.vai("escuta");
				}
				return;
			}
			const longe = dist(o.x, o.y, s.x, s.y), raiva = this.fase2 ? FURIA.sineira.aviso : 1, folga = this.fase2 ? FURIA.sineira.pausa : 1;
			switch (s.estado) {
				case "escuta":
					if (o.idade > SINEIRA.silencio) {
						if (s.t > .6) {
							this.vai("eco");
							this.som("onda", s.x, s.y);
							this.solta(0, 150, 330);
						}
						break;
					}
					if (Math.abs(o.x - s.x) > 6) s.lado = o.x > s.x ? 1 : -1;
					if (longe > SINEIRA.raio + 22) {
						const n = Math.hypot(o.x - s.x, o.y - s.y) || 1;
						s.x += (o.x - s.x) / n * SINEIRA.passo * dt;
						s.y += (o.y - s.y) / n * SINEIRA.passo * .6 * dt;
					}
					if (s.t < s.pausa * folga) break;
					if (o.isca > 0) {
						this.preparaSalto();
						break;
					}
					s.seq++;
					if (this.fase2 && s.seq % 3 === 0) {
						s.batidas = 0;
						this.som("aviso", s.x, s.y);
						this.vai("preparaDobre");
					} else if (longe < SINEIRA.varrida.alcance && s.seq % 3 !== 1) {
						s.raioVarrida = limita(longe, 46, 80);
						this.som("aviso", s.x, s.y);
						this.vai("preparaVarrida");
					} else this.preparaSalto();
					break;
				case "preparaVarrida":
					if (s.t >= SINEIRA.varrida.prepara * raiva) {
						this.som("varre", s.x, s.y);
						this.vai("varrida");
					}
					break;
				case "varrida": {
					const b = this.badalo;
					if (!s.acertou && !this.invencivel && dist(f.x, f.y, b.x, b.y) < SINEIRA.varrida.largura) {
						s.acertou = true;
						this.apanha(SINEIRA.varrida.dano, f.x > s.x ? 1 : -1);
					}
					if (s.t >= SINEIRA.varrida.ativo) this.descansa(SINEIRA.varrida.volta);
					break;
				}
				case "preparaSalto":
					if (s.t >= SINEIRA.salto.prepara * raiva) this.vai("salto");
					break;
				case "salto": {
					const k = limita(s.t / SINEIRA.salto.ar, 0, 1);
					s.x = s.de.x + (s.para.x - s.de.x) * k;
					s.y = s.de.y + (s.para.y - s.de.y) * k;
					s.altura = Math.sin(k * Math.PI) * 46;
					if (k >= 1) this.aterrissa();
					break;
				}
				case "preparaDobre":
					if (s.t >= SINEIRA.dobre.prepara) this.vai("dobre");
					break;
				case "dobre":
					if (s.t >= s.batidas * SINEIRA.dobre.intervalo && s.batidas < SINEIRA.dobre.vezes) {
						s.batidas++;
						this.som("sino", s.x, s.y);
						this.tremor = 3;
						this.solta(SINEIRA.dobre.dano, 105, 260);
					}
					if (s.t >= SINEIRA.dobre.vezes * SINEIRA.dobre.intervalo) this.descansa(SINEIRA.dobre.volta);
					break;
				case "eco":
					if (s.t >= 1.4) {
						s.pausa = .3;
						this.vai("escuta");
					}
					break;
				case "volta":
					if (s.t >= s.pausa) {
						s.pausa = SINEIRA.pausa;
						this.vai("escuta");
					}
					break;
				case "atordoada": if (s.t >= SINEIRA.atordoada) {
					s.pausa = .5;
					this.vai("escuta");
				}
			}
			s.x = limita(s.x, ARENA.x0 + 26, ARENA.x1 - 26);
			s.y = limita(s.y, 112, 150);
		}
		preparaSalto() {
			const s = this.s, o = this.ouvido;
			s.de = {
				x: s.x,
				y: s.y
			};
			s.para = {
				x: limita(o.x, ARENA.x0 + 26, ARENA.x1 - 26),
				y: limita(o.y, 112, 150)
			};
			this.som("aviso", s.x, s.y);
			this.vai("preparaSalto");
		}
		aterrissa() {
			const s = this.s, f = this.f, lado = f.x > s.x ? 1 : -1;
			s.altura = 0;
			this.tremor = 6;
			this.som("pancada", s.x, s.y);
			if (!this.invencivel && dist(f.x, f.y, s.x, s.y) < SINEIRA.salto.alcance) this.apanha(SINEIRA.salto.dano, lado);
			const sino = this.sinos.find((q) => q.tocando > -.8 && Math.abs(q.x - s.x) < 34);
			if (sino) {
				sino.tocando = 0;
				this.ouvido.isca = 0;
				s.impacto = 0;
				this.vai("atordoada");
				this.msg = "Ela ficou tonta com o sino. Ataque!";
			} else {
				this.solta(SINEIRA.salto.onda, 120, 130);
				this.descansa(SINEIRA.salto.volta);
			}
		}
		propaga(dt) {
			const f = this.f;
			for (const q of this.ondasSom) {
				q.r += q.vel * dt;
				if (q.passou || Math.abs(dist(f.x, f.y, q.x, q.y) - q.r) > 6) continue;
				if (q.dano && this.invencivel) continue;
				q.passou = true;
				if (q.dano) this.apanha(q.dano, f.x > q.x ? 1 : -1);
				else if (this.ouvido.isca <= 0) {
					Object.assign(this.ouvido, {
						x: f.x,
						y: f.y,
						idade: 0
					});
					this.som("ouviu", this.s.x, this.s.y);
				}
			}
			this.ondasSom = this.ondasSom.filter((q) => q.r < q.max);
		}
		multiplica() {
			return this.s.estado === "atordoada" ? SINEIRA.danoTonta : this.s.estado === "dobre" || this.s.estado === "preparaDobre" ? SINEIRA.danoRachadura : 1;
		}
		reage(_r, impacto) {
			const s = this.s, antes = s.impacto - impacto;
			if (s.vida <= 0) {
				s.vida = 0;
				s.altura = 0;
				this.vai("morta");
				this.ondasSom = [];
				this.cai(s.x + s.lado * 30, s.y + 8, "badalo");
				this.tremor = 8;
				this.som("caiu", s.x, s.y);
				this.som("sino", s.x, s.y);
				this.msg = "A Sineira calou. O porto ficou sem voz.";
			} else if (s.impacto >= SINEIRA.equilibrio && antes < SINEIRA.equilibrio && s.estado !== "atordoada") {
				s.impacto = 0;
				this.vai("atordoada");
				this.msg = "Ela perdeu o equilíbrio. Ataque!";
			}
		}
		prende(o) {
			o.x = limita(o.x, ARENA.x0, ARENA.x1);
			o.y = limita(o.y, ARENA.y0, ARENA.y1);
			const s = this.s;
			if (!s || o !== this.f || this.f.salto || s.altura > 12 || s.estado === "morta") return;
			const d = dist(o.x, o.y, s.x, s.y) || 1;
			if (d < s.raio) {
				o.x = limita(s.x + (o.x - s.x || 1) / d * s.raio, ARENA.x0, ARENA.x1);
				o.y = limita(s.y + (o.y - s.y) / d * s.raio, ARENA.y0, ARENA.y1);
			}
		}
	};
	// src/jogo/naufragador.ts
	const volta = (a) => Math.atan2(Math.sin(a), Math.cos(a));
	var CemiterioDeNavios = class extends Mundo {
		n;
		estacas = [];
		fogos = [];
		lentes = [
			{
				x: 46,
				y: 112,
				aberta: 0,
				recarga: 0
			},
			{
				x: 274,
				y: 112,
				aberta: 0,
				recarga: 0
			},
			{
				x: 160,
				y: 160,
				aberta: 0,
				recarga: 0
			}
		];
		visto = {
			x: 90,
			y: 140
		};
		abafada = false;
		fase2 = false;
		seqLente = -1;
		constructor() {
			super();
			this.redeiros = [];
			this.arca = {
				x: -200,
				y: -200,
				aberta: true
			};
			Object.assign(this.f, {
				x: 72,
				y: 146,
				temRede: true,
				frascos: 4
			});
			this.n = {
				x: 204,
				y: 122,
				lado: -1,
				vida: NAUFRAGADOR.vida,
				impacto: 0,
				flash: 0,
				raio: NAUFRAGADOR.raio,
				pesado: true,
				estado: "procura",
				t: 0,
				seq: 0,
				pausa: 1.6,
				mira: Math.PI,
				foco: 0,
				perdido: 0,
				acertou: false,
				estacas: 0
			};
			this.msg = "O Naufragador caça pela luz. Shift abafa a lanterna. Golpeie uma lente e faça o clarão passar por ela.";
		}
		get alvos() {
			return this.n.estado === "morto" ? [] : [this.n];
		}
		ondas() {}
		multiplica() {
			return this.n.estado === "cego" ? NAUFRAGADOR.danoCego : this.n.estado === "quebra" ? .25 : 1;
		}
		/** Distância ao longo do facho e de lado, a partir do chefe. */
		noFacho(x, y) {
			const dx = x - this.n.x, dy = (y - this.n.y) * 1.8, c = Math.cos(this.n.mira), s = Math.sin(this.n.mira);
			return {
				frente: dx * c + dy * s,
				lado: Math.abs(dy * c - dx * s)
			};
		}
		direcao(x, y) {
			return Math.atan2((y - this.n.y) * 1.8, x - this.n.x);
		}
		get iluminado() {
			const q = this.noFacho(this.f.x, this.f.y);
			return q.frente > 0 && q.frente < NAUFRAGADOR.facho * this.ef.visto && Math.atan2(q.lado, q.frente) < NAUFRAGADOR.abertura;
		}
		passo(e, dt) {
			const parado = this.congela > 0;
			this.abafada = !!e.devagar && (this.f.estado === "livre" || this.f.estado === "esquiva");
			super.passo(e, dt);
			if (parado) return;
			if (this.cadencia(this.fase2 && this.n.vida > 0, HABILIDADE.maos.cada, dt)) {
				this.perigo("agarra", this.f.x, this.f.y, HABILIDADE.maos.raio, HABILIDADE.maos.prepara);
				this.som("gota");
			}
			this.lenteGolpeada();
			for (const q of this.lentes) {
				q.aberta -= dt;
				q.recarga -= dt;
			}
			this.corpo(dt);
			this.caem(dt);
			this.flutuam(dt);
			this.prende(this.f);
		}
		lenteGolpeada() {
			const f = this.f;
			if (f.estado !== "ataque" || !f.golpe || f.t < f.golpe.prepara || this.seqLente === f.seq) return;
			const q = this.lentes.find((q) => q.recarga <= 0 && Math.abs(q.y - f.y) < 20 && (q.x - f.x) * f.lado > -14 && (q.x - f.x) * f.lado < Math.min(50, f.golpe.alcance + 10));
			if (!q) return;
			this.seqLente = f.seq;
			q.aberta = LENTE.aberta;
			q.recarga = LENTE.recarga;
			this.som("lente", q.x, q.y);
			this.msg = this.fase2 ? "A lente brilha no escuro. Abafe a lanterna e deixe que ele a siga." : "Lente descoberta. Fique na frente dela e saia quando ele soltar o clarão.";
		}
		vai(estado) {
			this.n.estado = estado;
			this.n.t = 0;
			this.n.acertou = false;
		}
		descansa(pausa) {
			this.n.pausa = pausa;
			this.n.foco = 0;
			this.vai("volta");
		}
		cega(l, msg) {
			const n = this.n;
			l.aberta = 0;
			n.impacto = 0;
			n.foco = 0;
			this.tremor = 6;
			this.som("lente", l.x, l.y);
			this.som("pancada", n.x, n.y);
			this.vai("cego");
			this.msg = msg;
		}
		/** Lente que brilha mais que você aos olhos dele: a única, ou a mais perto. */
		isca(d) {
			if (!this.fase2) return void 0;
			return this.lentes.filter((l) => l.aberta > 0 && (this.abafada || dist(l.x, l.y, this.n.x, this.n.y) < d)).sort((p, q) => dist(p.x, p.y, this.n.x, this.n.y) - dist(q.x, q.y, this.n.x, this.n.y))[0];
		}
		corpo(dt) {
			const n = this.n, f = this.f, raiva = this.fase2 ? FURIA.naufragador.aviso : 1, folga = this.fase2 ? FURIA.naufragador.pausa : 1;
			n.t += dt;
			n.flash -= dt;
			n.impacto = Math.max(0, n.impacto - 5 * dt);
			if (n.estado === "morto") return;
			if (f.estado === "morto") {
				if (n.estado !== "procura") this.vai("procura");
				n.foco = 0;
				return;
			}
			const d = dist(f.x, f.y, n.x, n.y), ve = d < NAUFRAGADOR.perto || !this.abafada && (this.fase2 ? d < NAUFRAGADOR.faro : this.iluminado);
			if (ve) {
				this.visto = {
					x: f.x,
					y: f.y
				};
				n.perdido = 0;
			} else n.perdido += dt;
			const rumo = this.direcao(this.visto.x, this.visto.y), vira = (a, v) => {
				n.mira += limita(volta(a - n.mira), -v * dt, v * dt);
			};
			if (n.estado !== "clarao" && n.estado !== "cego") n.lado = Math.cos(n.mira) >= 0 ? 1 : -1;
			switch (n.estado) {
				case "procura": {
					const l = this.isca(d);
					if (l) {
						const a = this.direcao(l.x, l.y);
						n.mira = a;
						n.x += Math.cos(a) * NAUFRAGADOR.passo * 3 * dt;
						n.y += Math.sin(a) / 1.8 * NAUFRAGADOR.passo * 3 * dt;
						n.foco = 0;
						n.perdido = 0;
						if (dist(l.x, l.y, n.x, n.y) < 30) this.cega(l, "Ele mordeu a luz errada. Ataque!");
						break;
					}
					if (ve) {
						n.foco = Math.min(1, n.foco + dt / NAUFRAGADOR.foco);
						vira(rumo, 2.6);
					} else {
						n.foco = Math.max(0, n.foco - dt * .8);
						vira(rumo + Math.sin(n.t * 1.1) * Math.min(1.5, .3 + n.perdido * .5), 1.7);
					}
					const longe = dist(this.visto.x, this.visto.y, n.x, n.y);
					if (longe > 72) {
						const v = NAUFRAGADOR.passo * (this.fase2 ? 1.7 : 1) * dt;
						n.x += Math.cos(rumo) * v;
						n.y += Math.sin(rumo) * .5 * v;
					}
					if (n.perdido > NAUFRAGADOR.paciencia) {
						this.visto = {
							x: f.x,
							y: f.y
						};
						n.perdido = 0;
						n.foco = .6;
						this.som("ouviu", n.x, n.y);
					}
					if (n.foco < 1 || n.t < n.pausa * folga) break;
					n.seq++;
					this.som("aviso", n.x, n.y);
					if (longe < 62 && (this.fase2 || n.seq % 2)) this.vai("preparaGarra");
					else if (this.fase2 && n.seq % 3 === 0) this.vai("preparaFogos");
					else if (this.fase2 && n.seq % 3 === 1) this.vai("preparaBote");
					else if (this.fase2) {
						n.estacas = 0;
						this.vai("bicada");
					} else if (n.seq % (longe < 80 ? 3 : 2) === 0) this.vai("preparaClarao");
					else {
						n.estacas = 0;
						this.vai("bicada");
					}
					break;
				}
				case "bicada": {
					const vezes = this.fase2 ? 4 : 3;
					vira(rumo, 2);
					if (n.estacas < vezes && n.t >= n.estacas * NAUFRAGADOR.estaca.intervalo * folga) {
						n.estacas++;
						this.estacas.push({
							...this.visto,
							t: 0,
							caiu: false
						});
					}
					if (n.t >= vezes * NAUFRAGADOR.estaca.intervalo + NAUFRAGADOR.estaca.cai) this.descansa(NAUFRAGADOR.estaca.volta);
					break;
				}
				case "preparaClarao":
					if (n.t < NAUFRAGADOR.clarao.trava) vira(rumo, 3);
					if (n.t >= NAUFRAGADOR.clarao.prepara) {
						this.som("clarao", n.x, n.y);
						this.tremor = 4;
						this.vai("clarao");
					}
					break;
				case "clarao": {
					const q = this.noFacho(f.x, f.y);
					if (!n.acertou && !this.invencivel && q.frente > 0 && q.lado < NAUFRAGADOR.clarao.largura) {
						n.acertou = true;
						this.apanha(NAUFRAGADOR.clarao.dano, f.x > n.x ? 1 : -1);
					}
					const l = this.lentes.find((l) => {
						const p = this.noFacho(l.x, l.y);
						return l.aberta > 0 && p.frente > 0 && p.lado < NAUFRAGADOR.clarao.largura + 8;
					});
					if (l) this.cega(l, "O clarão voltou nele. Está cego: ataque!");
					else if (n.t >= NAUFRAGADOR.clarao.ativo) this.descansa(NAUFRAGADOR.clarao.volta);
					break;
				}
				case "preparaGarra":
					if (n.t < NAUFRAGADOR.garra.prepara * .6) n.mira = rumo;
					if (n.t < NAUFRAGADOR.garra.prepara * raiva) break;
					this.som("varre", n.x, n.y);
					this.tremor = 4;
					this.vai("garra");
					if (!this.invencivel && dist(f.x, f.y, n.x + n.lado * NAUFRAGADOR.garra.frente, n.y) < NAUFRAGADOR.garra.raio) this.apanha(NAUFRAGADOR.garra.dano, n.lado);
					break;
				case "garra":
					if (n.t >= .22) this.descansa(NAUFRAGADOR.garra.volta * folga);
					break;
				case "preparaBote":
					if (n.t < NAUFRAGADOR.bote.trava) n.mira = rumo;
					if (n.t >= NAUFRAGADOR.bote.prepara) {
						this.som("varre", n.x, n.y);
						this.vai("bote");
					}
					break;
				case "bote": {
					n.x += Math.cos(n.mira) * NAUFRAGADOR.bote.vel * dt;
					n.y += Math.sin(n.mira) / 1.8 * NAUFRAGADOR.bote.vel * dt;
					if (!n.acertou && !this.invencivel && dist(f.x, f.y, n.x, n.y) < n.raio + 8) {
						n.acertou = true;
						this.apanha(NAUFRAGADOR.bote.dano, f.x > n.x ? 1 : -1);
					}
					const l = this.lentes.find((l) => l.aberta > 0 && dist(l.x, l.y, n.x, n.y) < 30);
					if (l) this.cega(l, "O bote acertou a lente. Ataque!");
					else if (n.t >= NAUFRAGADOR.bote.ativo) this.descansa(NAUFRAGADOR.bote.volta);
					break;
				}
				case "quebra":
					if (n.t < NAUFRAGADOR.quebra) break;
					this.fase2 = true;
					n.foco = 0;
					n.pausa = .8;
					this.tremor = 8;
					this.som("lente", n.x, n.y);
					this.som("caiu", n.x, n.y);
					for (const l of this.lentes) l.recarga = 0;
					this.msg = "A luz falsa quebrou. Agora ele segue a sua. Uma lente descoberta serve de isca.";
					this.vai("procura");
					break;
				case "preparaFogos":
					if (n.t < NAUFRAGADOR.fogos.prepara) break;
					for (let i = -1; i < 2; i++) this.fogos.push({
						x: n.x + n.lado * 20,
						y: n.y + i * 12,
						vx: n.lado * 30,
						vy: i * 26,
						vida: NAUFRAGADOR.fogos.vida
					});
					this.msg = "Os fogos seguem a sua luz. Abafe a lanterna ou golpeie-os.";
					this.descansa(NAUFRAGADOR.fogos.volta);
					break;
				case "volta":
					if (n.t >= n.pausa) {
						n.pausa = NAUFRAGADOR.pausa;
						this.vai("procura");
					}
					break;
				case "cego": if (n.t >= NAUFRAGADOR.cego) {
					n.pausa = .6;
					this.vai("procura");
				}
			}
			n.x = limita(n.x, ARENA.x0 + 34, ARENA.x1 - 34);
			n.y = limita(n.y, 112, 146);
		}
		caem(dt) {
			const f = this.f;
			for (const q of this.estacas) {
				q.t += dt;
				if (q.caiu || q.t < NAUFRAGADOR.estaca.cai) continue;
				q.caiu = true;
				this.tremor = Math.max(this.tremor, 3);
				this.som("estaca", q.x, q.y);
				if (!this.invencivel && dist(f.x, f.y, q.x, q.y) < NAUFRAGADOR.estaca.raio) this.apanha(NAUFRAGADOR.estaca.dano, f.x > q.x ? 1 : -1);
			}
			this.estacas = this.estacas.filter((q) => q.t < NAUFRAGADOR.estaca.cai + .35);
		}
		flutuam(dt) {
			const f = this.f, bate = f.estado === "ataque" && f.golpe && f.t >= f.golpe.prepara && f.t <= f.golpe.prepara + f.golpe.ativo + .05 || f.estado === "troca" && !!f.golpe;
			this.fogos = this.fogos.filter((q) => {
				q.vida -= dt;
				if (!this.abafada && f.estado !== "morto") {
					const a = Math.atan2(f.y - q.y, f.x - q.x);
					q.vx += Math.cos(a) * 95 * dt;
					q.vy += Math.sin(a) * 80 * dt;
				}
				const v = Math.hypot(q.vx, q.vy) || 1, m = Math.min(v, NAUFRAGADOR.fogos.vel);
				q.vx *= m / v;
				q.vy *= m / v;
				q.x += q.vx * dt;
				q.y += q.vy * dt;
				const dx = (q.x - f.x) * f.lado;
				if (bate && dx > -8 && dx < Math.min(52, f.golpe.alcance + 6) && Math.abs(q.y - f.y) < 16) {
					this.som("acerto", q.x, q.y + 6);
					return false;
				}
				if (!this.invencivel && dist(f.x, f.y, q.x, q.y) < 10) {
					this.apanha(NAUFRAGADOR.fogos.dano, q.vx > 0 ? 1 : -1);
					return false;
				}
				return q.vida > 0;
			});
		}
		reage(_r, impacto) {
			const n = this.n;
			this.visto = {
				x: this.f.x,
				y: this.f.y
			};
			if (n.vida <= 0) {
				n.vida = 0;
				this.vai("morto");
				this.estacas = [];
				this.fogos = [];
				this.cai(n.x + n.lado * 28, n.y + 6, "lanterna");
				this.tremor = 8;
				this.som("caiu", n.x, n.y);
				this.som("lente", n.x, n.y);
				this.msg = "A luz falsa apagou. Agora só a sua está acesa.";
			} else if (n.vida <= NAUFRAGADOR.vida / 2 && !this.fase2) {
				if (n.estado !== "quebra") {
					n.impacto = 0;
					this.estacas = [];
					this.vai("quebra");
					this.som("aviso", n.x, n.y);
					this.msg = "O casco está cedendo. Afaste-se!";
				}
			} else if (n.impacto >= NAUFRAGADOR.equilibrio && n.impacto - impacto < NAUFRAGADOR.equilibrio && n.estado !== "cego") {
				n.impacto = 0;
				n.foco = 0;
				this.vai("cego");
				this.msg = "As pernas cederam. Ataque!";
			}
		}
		prende(o) {
			o.x = limita(o.x, ARENA.x0, ARENA.x1);
			o.y = limita(o.y, ARENA.y0, ARENA.y1);
			const n = this.n;
			if (!n || o !== this.f || this.f.salto || n.estado === "morto" || n.estado === "bote") return;
			const d = dist(o.x, o.y, n.x, n.y) || 1;
			if (d < n.raio) {
				o.x = limita(n.x + (o.x - n.x || 1) / d * n.raio, ARENA.x0, ARENA.x1);
				o.y = limita(n.y + (o.y - n.y) / d * n.raio, ARENA.y0, ARENA.y1);
			}
		}
	};
	// src/jogo/aguadeiro.ts
	var Cisterna = class extends Mundo {
		a;
		fase2 = false;
		furos = 0;
		ilhas = [
			{
				x: 64,
				y: 146,
				r: 32,
				alagada: 0
			},
			{
				x: 160,
				y: 103,
				r: 28,
				alagada: 0
			},
			{
				x: 256,
				y: 146,
				r: 32,
				alagada: 0
			},
			{
				x: 160,
				y: 159,
				r: 22,
				alagada: 0
			}
		];
		ralos = [
			{
				x: 100,
				y: 116,
				aberto: 0,
				recarga: 0
			},
			{
				x: 220,
				y: 116,
				aberto: 0,
				recarga: 0
			},
			{
				x: 160,
				y: 133,
				aberto: 0,
				recarga: 0
			}
		];
		barris = [];
		ondasAgua = [];
		aros = [];
		/** Onde ele acha que você está. trava: segundos em que uma isca vale mais que os seus passos. */
		sentido = {
			x: 64,
			y: 146,
			idade: 9,
			trava: 0,
			ralo: false
		};
		impacto = {
			x: 0,
			y: 0
		};
		apagada = 0;
		entrePassos = 0;
		seqRalo = -1;
		seqIsca = -1;
		seqAcerto = -1;
		constructor() {
			super();
			this.redeiros = [];
			this.arca = {
				x: -200,
				y: -200,
				aberta: true
			};
			Object.assign(this.f, {
				x: 64,
				y: 146,
				temRede: true,
				frascos: 4
			});
			this.a = {
				x: 224,
				y: 128,
				lado: -1,
				vida: AGUADEIRO.vida,
				impacto: 0,
				flash: 0,
				raio: AGUADEIRO.raio,
				pesado: true,
				estado: "procura",
				t: 0,
				seq: 0,
				pausa: 1.4,
				mira: Math.PI,
				acertou: false,
				calado: 0,
				golpes: 0
			};
			this.msg = "O Aguadeiro sente a água mexer. Pedra seca esconde seus passos. Golpeie a tampa de um ralo para atraí-lo.";
		}
		get alvos() {
			return this.a.estado === "morto" ? [] : [this.a];
		}
		ondas() {}
		multiplica() {
			return this.a.estado === "preso" ? AGUADEIRO.danoPreso : this.a.estado === "estoura" ? .25 : 1;
		}
		raioDa(i) {
			return i.alagada > 0 ? 0 : i.destroco ? i.r : this.fase2 ? 0 : i.r * (1 - .13 * this.furos);
		}
		molhado(x, y) {
			return !this.ilhas.some((i) => dist(x, y, i.x, i.y) < this.raioDa(i)) && !this.ralos.some((q) => q.aberto > 0 && dist(x, y, q.x, q.y) < RALO.seca);
		}
		sente(x, y, alcance, trava = 0, ralo = false) {
			this.aros.push({
				x,
				y,
				t: 0,
				forte: alcance > 200
			});
			if (dist(x, y, this.a.x, this.a.y) > alcance || this.sentido.trava > 0 && !trava) return;
			this.sentido = {
				x,
				y,
				idade: 0,
				trava,
				ralo
			};
		}
		barulho(forca) {
			const f = this.f;
			if (forca === BARULHO.acerto) this.seqAcerto = f.seq;
			if (!this.molhado(f.x, f.y)) return;
			if (forca === BARULHO.esquiva) this.sente(f.x, f.y, AGUADEIRO.sente.esquiva);
			else if (forca === BARULHO.ataque) this.sente(f.x, f.y, AGUADEIRO.sente.ataque);
		}
		passo(e, dt) {
			const parado = this.congela > 0, f = this.f;
			super.passo(e, dt);
			if (parado) return;
			if (this.cadencia(this.fase2 && this.a.vida > 0, HABILIDADE.ralo.cada, dt)) {
				const q = this.ralos.reduce((a, b) => dist(f.x, f.y, a.x, a.y) < dist(f.x, f.y, b.x, b.y) ? a : b);
				this.perigo("puxa", q.x, q.y, HABILIDADE.ralo.raio, HABILIDADE.ralo.prepara, HABILIDADE.ralo.dano);
				this.som("engole", q.x, q.y);
			}
			this.apagada = Math.max(0, this.apagada - dt);
			this.sentido.idade += dt;
			this.sentido.trava -= dt;
			if (this.sentido.trava <= 0) this.sentido.ralo = false;
			this.entrePassos -= dt;
			if (f.andando && this.entrePassos <= 0 && this.molhado(f.x, f.y)) {
				this.entrePassos = .32;
				this.sente(f.x, f.y, (e.devagar ? AGUADEIRO.sente.leve : AGUADEIRO.sente.passo) * this.ef.pisada);
			}
			this.golpeiaRalo();
			this.jogaIsca();
			for (const q of this.ralos) {
				q.aberto -= dt;
				q.recarga -= dt;
			}
			for (const i of this.ilhas) i.alagada -= dt;
			this.aros = this.aros.filter((q) => (q.t += dt) < .9);
			this.corpo(dt);
			this.rolam(dt);
			this.correm(dt);
			this.prende(f);
		}
		golpeiaRalo() {
			const f = this.f;
			if (f.estado !== "ataque" || !f.golpe || f.t < f.golpe.prepara || this.seqRalo === f.seq) return;
			const alcance = Math.min(50, f.golpe.alcance + 8), q = this.ralos.find((q) => q.recarga <= 0 && Math.abs(q.y - f.y) < 17 && (q.x - f.x) * f.lado > -12 && (q.x - f.x) * f.lado < alcance);
			if (!q) return;
			this.seqRalo = f.seq;
			q.aberto = RALO.aberto;
			q.recarga = RALO.recarga;
			this.som("ralo", q.x, q.y);
			this.sente(q.x, q.y, 999, RALO.isca, true);
			this.msg = "A água desce pelo ralo e ele vem ver. Saia do caminho.";
		}
		/** A corrente que erra o alvo cai na água, longe de você. */
		jogaIsca() {
			const f = this.f, g = f.golpe;
			if (f.estado !== "ataque" || !g || f.arma !== "arpao" || f.forma !== 1 || f.t < g.prepara + g.ativo || this.seqIsca === f.seq || this.seqAcerto === f.seq || this.seqRalo === f.seq) return;
			this.seqIsca = f.seq;
			const x = limita(f.x + f.lado * AGUADEIRO.isca.longe, ARENA.x0, ARENA.x1);
			if (this.molhado(x, f.y)) {
				this.som("agua", x, f.y);
				this.sente(x, f.y, 999, AGUADEIRO.isca.dura);
			}
		}
		vai(estado) {
			this.a.estado = estado;
			this.a.t = 0;
			this.a.acertou = false;
		}
		descansa(pausa) {
			this.a.pausa = pausa;
			this.vai("volta");
		}
		rumo(x, y) {
			return Math.atan2((y - this.a.y) * 1.8, x - this.a.x);
		}
		bate(dano, deX) {
			this.apanha(dano, this.f.x > deX ? 1 : -1);
		}
		corpo(dt) {
			const a = this.a, f = this.f, s = this.sentido, raiva = this.fase2 ? FURIA.aguadeiro.aviso : 1, folga = this.fase2 ? FURIA.aguadeiro.pausa : 1;
			a.t += dt;
			a.flash -= dt;
			a.impacto = Math.max(0, a.impacto - 5 * dt);
			if (a.estado === "morto") return;
			if (f.estado === "morto") {
				if (a.estado !== "procura") this.vai("procura");
				return;
			}
			if (dist(f.x, f.y, a.x, a.y) < AGUADEIRO.perto && s.trava <= 0) Object.assign(s, {
				x: f.x,
				y: f.y,
				idade: 0
			});
			a.calado = s.idade > .5 ? a.calado + dt : 0;
			const rumo = this.rumo(s.x, s.y), longe = dist(s.x, s.y, a.x, a.y);
			if (a.estado === "procura" || a.estado === "preparaCanga") a.lado = s.x >= a.x ? 1 : -1;
			if ([
				"procura",
				"volta",
				"investida",
				"preparaCanga"
			].includes(a.estado)) {
				const q = this.ralos.find((q) => q.aberto > 0 && dist(q.x, q.y, a.x, a.y) < RALO.prende);
				if (q) {
					q.aberto = Math.min(q.aberto, AGUADEIRO.preso);
					a.impacto = 0;
					s.trava = 0;
					s.ralo = false;
					this.tremor = 6;
					this.som("pancada", a.x, a.y);
					this.som("agua", q.x, q.y);
					this.vai("preso");
					this.msg = "A sucção prendeu a perna dele. Ataque!";
					return;
				}
			}
			switch (a.estado) {
				case "procura": {
					const v = AGUADEIRO.passo * (this.fase2 ? 1.75 : 1) * (s.trava > 0 ? 1.8 : 1);
					if (s.idade < 7 && longe > (s.ralo ? 4 : 40)) {
						a.x += Math.cos(rumo) * v * dt;
						a.y += Math.sin(rumo) / 1.8 * v * dt;
					}
					if (s.ralo) break;
					if (a.calado > AGUADEIRO.paciencia) {
						a.calado = 0;
						this.som("ouviu", a.x, a.y);
						const i = this.ilhas.findIndex((i) => !i.destroco && dist(f.x, f.y, i.x, i.y) < this.raioDa(i));
						Object.assign(s, {
							x: f.x,
							y: f.y,
							idade: 0
						});
						if (i >= 0) {
							this.msg = "Cansou de esperar: vai alagar a sua pedra.";
							this.vai("preparaInunda");
							break;
						}
					}
					if (s.idade > 1.6 || a.t < a.pausa * folga) break;
					a.seq++;
					a.mira = rumo;
					this.som("aviso", a.x, a.y);
					if (longe < 66) {
						a.golpes = 0;
						this.vai("preparaCanga");
					} else if (a.seq % 2) this.vai("preparaJato");
					else this.vai(this.fase2 ? "preparaInvestida" : "preparaBarril");
					break;
				}
				case "preparaCanga": {
					const C = AGUADEIRO.canga, d = Math.min(longe, 52);
					if (a.t < C.trava * raiva) this.impacto = {
						x: a.x + Math.cos(rumo) * d,
						y: a.y + Math.sin(rumo) / 1.8 * d
					};
					if (a.t < C.prepara * raiva) break;
					const p = this.impacto;
					this.tremor = 6;
					this.som("pancada", p.x, p.y);
					this.ondasAgua.push({
						...p,
						r: 12,
						max: C.onda,
						dano: C.danoOnda,
						acertou: false
					});
					if (!this.invencivel && dist(f.x, f.y, p.x, p.y) < C.raio) this.bate(C.dano, a.x);
					if (this.fase2 && ++a.golpes < 2) this.vai("preparaCanga");
					else this.descansa(C.volta * folga);
					break;
				}
				case "preparaJato":
					if (a.t < AGUADEIRO.jato.trava) {
						a.mira = rumo;
						a.lado = Math.cos(rumo) >= 0 ? 1 : -1;
					}
					if (a.t >= AGUADEIRO.jato.prepara) {
						this.som("jato", a.x, a.y);
						this.vai("jato");
					}
					break;
				case "jato": {
					const dx = f.x - a.x, dy = (f.y - a.y) * 1.8, c = Math.cos(a.mira), n = Math.sin(a.mira);
					if (!a.acertou && !this.invencivel && dx * c + dy * n > 0 && Math.abs(dy * c - dx * n) < AGUADEIRO.jato.largura) {
						a.acertou = true;
						this.apagada = AGUADEIRO.jato.apaga;
						this.bate(AGUADEIRO.jato.dano, a.x);
						if (f.chama > 0) this.msg = "O jato encharcou a lanterna. Ela volta a firmar em instantes.";
					}
					if (a.t >= AGUADEIRO.jato.ativo) this.descansa(AGUADEIRO.jato.volta);
					break;
				}
				case "preparaBarril":
					if (a.t < AGUADEIRO.barril.prepara) break;
					this.barris.push({
						x: a.x + Math.cos(rumo) * 26,
						y: a.y + Math.sin(rumo) / 1.8 * 26,
						vx: Math.cos(rumo) * AGUADEIRO.barril.vel,
						vy: Math.sin(rumo) / 1.8 * AGUADEIRO.barril.vel,
						devolvido: false,
						vida: 4
					});
					this.som("barril", a.x, a.y);
					this.descansa(AGUADEIRO.barril.volta);
					break;
				case "preparaInunda": {
					if (a.t < AGUADEIRO.inunda.prepara) break;
					const i = this.ilhas.filter((i) => !i.destroco).sort((p, q) => dist(s.x, s.y, p.x, p.y) - dist(s.x, s.y, q.x, q.y))[0];
					i.alagada = AGUADEIRO.inunda.dura;
					this.som("agua", i.x, i.y);
					this.aros.push({
						x: i.x,
						y: i.y,
						t: 0,
						forte: true
					});
					this.descansa(.5);
					break;
				}
				case "preparaInvestida":
					if (a.t < AGUADEIRO.investida.trava) {
						a.mira = rumo;
						a.lado = Math.cos(rumo) >= 0 ? 1 : -1;
					}
					if (a.t >= AGUADEIRO.investida.prepara) {
						this.som("varre", a.x, a.y);
						this.vai("investida");
					}
					break;
				case "investida":
					a.x += Math.cos(a.mira) * AGUADEIRO.investida.vel * dt;
					a.y += Math.sin(a.mira) / 1.8 * AGUADEIRO.investida.vel * dt;
					if (!a.acertou && !this.invencivel && dist(f.x, f.y, a.x, a.y) < AGUADEIRO.raio + 8) {
						a.acertou = true;
						this.bate(AGUADEIRO.investida.dano, a.x);
					}
					if (a.t >= AGUADEIRO.investida.ativo) this.descansa(AGUADEIRO.investida.volta);
					break;
				case "estoura":
					if (a.t >= AGUADEIRO.estoura) this.transborda();
					break;
				case "volta":
					if (a.t >= a.pausa) {
						a.pausa = AGUADEIRO.pausa;
						this.vai("procura");
					}
					break;
				case "preso": if (a.t >= AGUADEIRO.preso) {
					a.pausa = .5;
					this.vai("procura");
				}
			}
			a.x = limita(a.x, ARENA.x0 + 30, ARENA.x1 - 30);
			a.y = limita(a.y, 108, 148);
		}
		/** O tonel cede: a cisterna alaga e sobram só os destroços. */
		transborda() {
			const a = this.a;
			this.fase2 = true;
			this.barris = [];
			a.pausa = .8;
			a.impacto = 0;
			this.tremor = 8;
			this.som("agua", a.x, a.y);
			this.som("pancada", a.x, a.y);
			for (const [x, y] of [
				[92, 152],
				[228, 152],
				[160, 101]
			]) this.ilhas.push({
				x,
				y,
				r: 17,
				alagada: 0,
				destroco: true
			});
			this.ondasAgua.push({
				x: a.x,
				y: a.y,
				r: 14,
				max: 190,
				dano: AGUADEIRO.canga.danoOnda,
				acertou: false
			});
			this.msg = "Sem o peso, ele ficou rápido. Só os destroços estão secos.";
			this.vai("procura");
		}
		rolam(dt) {
			const f = this.f, a = this.a, g = f.golpe, bate = f.estado === "ataque" && g && f.t >= g.prepara && f.t <= g.prepara + g.ativo + .05 || f.estado === "troca" && !!g;
			this.barris = this.barris.filter((q) => {
				q.vida -= dt;
				q.x += q.vx * dt;
				q.y += q.vy * dt;
				const dx = (q.x - f.x) * f.lado;
				if (!q.devolvido && bate && dx > -8 && dx < Math.min(50, g.alcance + 6) && Math.abs(q.y - f.y) < 16) {
					const r = Math.atan2(a.y - q.y, a.x - q.x);
					q.devolvido = true;
					q.vx = Math.cos(r) * AGUADEIRO.barril.devolve;
					q.vy = Math.sin(r) * AGUADEIRO.barril.devolve;
					this.som("acerto", q.x, q.y);
					this.congela = .05;
					return true;
				}
				if (q.devolvido && a.estado !== "morto" && dist(q.x, q.y, a.x, a.y) < AGUADEIRO.raio + 6) {
					a.vida -= AGUADEIRO.barril.danoNele;
					a.flash = .15;
					a.impacto += AGUADEIRO.barril.impacto;
					this.tremor = 5;
					this.som("pancada", a.x, a.y);
					this.som("agua", q.x, q.y);
					this.reage(a, AGUADEIRO.barril.impacto);
					return false;
				}
				if (!q.devolvido && !this.invencivel && f.estado !== "morto" && dist(f.x, f.y, q.x, q.y) < 15) {
					this.som("agua", q.x, q.y);
					this.bate(AGUADEIRO.barril.dano, q.x - q.vx);
					return false;
				}
				return q.vida > 0 && q.x > -20 && q.x < 340 && q.y > 70 && q.y < 200;
			});
		}
		correm(dt) {
			const f = this.f;
			this.ondasAgua = this.ondasAgua.filter((q) => {
				q.r += AGUADEIRO.canga.velOnda * dt;
				const perto = Math.abs(dist(f.x, f.y, q.x, q.y) - q.r);
				if (!q.acertou && this.invencivel && perto < 12) q.acertou = true;
				if (!q.acertou && f.estado !== "morto" && perto < 6 && this.molhado(f.x, f.y)) {
					q.acertou = true;
					this.bate(q.dano, q.x);
				}
				return q.r < q.max;
			});
		}
		reage(_r, impacto) {
			const a = this.a;
			if (a.estado === "morto") return;
			Object.assign(this.sentido, {
				x: this.f.x,
				y: this.f.y,
				idade: 0
			});
			if (a.vida <= 0) {
				a.vida = 0;
				this.vai("morto");
				this.barris = [];
				this.ondasAgua = [];
				this.cai(a.x + a.lado * 16, a.y + 4, "odre");
				this.tremor = 8;
				this.som("caiu", a.x, a.y);
				this.som("agua", a.x, a.y);
				this.msg = "A máscara secou. A cisterna está em silêncio.";
				return;
			}
			const furos = Math.min(4, Math.floor((1 - a.vida / AGUADEIRO.vida) * 8));
			if (furos > this.furos) {
				this.furos = furos;
				this.som("agua", a.x, a.y);
				if (furos < 4) this.msg = "O tonel rachou. Ele enfraquece, mas a água sobe.";
			}
			if (furos === 4 && !this.fase2) {
				if (a.estado !== "estoura") {
					this.vai("estoura");
					this.som("barril", a.x, a.y);
					this.msg = "O tonel vai estourar. Afaste-se!";
				}
				return;
			}
			if (a.impacto >= AGUADEIRO.equilibrio && a.impacto - impacto < AGUADEIRO.equilibrio && a.estado !== "preso") {
				a.impacto = 0;
				this.vai("preso");
				this.msg = "O joelho dele cedeu. Ataque!";
			}
		}
		prende(o) {
			o.x = limita(o.x, ARENA.x0, ARENA.x1);
			o.y = limita(o.y, ARENA.y0, ARENA.y1);
			const a = this.a;
			if (!a || o !== this.f || this.f.salto || a.estado === "morto" || a.estado === "investida") return;
			const d = dist(o.x, o.y, a.x, a.y) || 1;
			if (d < a.raio) {
				o.x = limita(a.x + (o.x - a.x || 1) / d * a.raio, ARENA.x0, ARENA.x1);
				o.y = limita(a.y + (o.y - a.y) / d * a.raio, ARENA.y0, ARENA.y1);
			}
		}
	};
	// src/jogo/salina.ts
	const VENTOS = [
		Math.PI,
		.45,
		Math.PI - .5,
		0,
		Math.PI + .45,
		-.5
	];
	const gira = (a) => Math.atan2(Math.sin(a), Math.cos(a));
	var Salina = class extends Mundo {
		v;
		fase2 = false;
		vento = Math.PI;
		ventoAlvo = Math.PI;
		trocaVento = 9;
		fumaca = [];
		braseiros = [
			{
				x: 62,
				y: 112,
				aceso: 0,
				recarga: 0
			},
			{
				x: 258,
				y: 112,
				aceso: 0,
				recarga: 0
			},
			{
				x: 160,
				y: 159,
				aceso: 0,
				recarga: 0
			}
		];
		estatuas = [
			{
				x: 116,
				y: 134,
				t: 9
			},
			{
				x: 206,
				y: 152,
				t: 9
			},
			{
				x: 160,
				y: 104,
				t: 9
			}
		];
		cristais = [];
		sentido = {
			x: 72,
			y: 146,
			idade: 9,
			trava: 0
		};
		salgado = 0;
		/** Estátua de onde ela vai sair, na segunda fase. */
		saida = null;
		entreFumos = 0;
		qualVento = 0;
		seqCoisa = -1;
		seqAcerto = -1;
		feriu = 0;
		constructor() {
			super();
			this.redeiros = [];
			this.arca = {
				x: -200,
				y: -200,
				aberta: true
			};
			Object.assign(this.f, {
				x: 72,
				y: 146,
				temRede: true,
				frascos: 4
			});
			this.v = {
				x: 226,
				y: 126,
				lado: -1,
				vida: VIUVA.vida,
				impacto: 0,
				flash: 0,
				raio: VIUVA.raio,
				pesado: true,
				estado: "procura",
				t: 0,
				seq: 0,
				pausa: 1.5,
				mira: Math.PI,
				acertou: false,
				calado: 0
			};
			this.msg = "A Viúva fareja a sua fumaça. Olhe o vento, esconda-se atrás do sal e golpeie um braseiro para atraí-la.";
		}
		get alvos() {
			return this.v.estado === "morto" || this.v.estado === "some" ? [] : [this.v];
		}
		ondas() {}
		multiplica() {
			return this.v.estado === "rachada" ? VIUVA.danoRachada : this.v.estado === "desmorona" ? .25 : 1;
		}
		fuma(x, y, dura, braseiro = false, desvio = 0) {
			this.fumaca.push({
				x,
				y,
				t: 0,
				dura,
				de: {
					x,
					y
				},
				braseiro,
				desvio
			});
		}
		fareja(x, y, trava = 0) {
			if (this.sentido.trava > 0 && !trava) return;
			this.sentido = {
				x,
				y,
				idade: 0,
				trava
			};
		}
		barulho(forca) {
			const f = this.f;
			if (forca === BARULHO.acerto) this.seqAcerto = f.seq;
			if (forca === BARULHO.querosene) {
				for (let i = 0; i < 10; i++) this.fuma(f.x, f.y, 4.5, false, (i - 4.5) * .3);
				if (dist(f.x, f.y, this.v.x, this.v.y) < 170) this.fareja(f.x, f.y);
			}
		}
		passo(e, dt) {
			const parado = this.congela > 0, f = this.f, x0 = f.x, y0 = f.y;
			super.passo(e, dt);
			if (parado) return;
			if (this.fase2 && this.v.vida > 0 && !this.chefeCaiu && this.v.estado !== "preparaSome" && this.v.estado !== "some") for (const q of this.estatuas) {
				const dx = f.x - q.x, dy = f.y - q.y, d = Math.hypot(dx, dy);
				if (Math.sign(q.x - f.x) === -f.lado && d > 1) {
					q.x += dx / d * HABILIDADE.estatuas.vel * dt;
					q.y += dy / d * HABILIDADE.estatuas.vel * .6 * dt;
					if (Math.random() < dt * .6) this.som("arrasta", q.x, q.y);
				}
				if (dist(f.x, f.y, q.x, q.y) < HABILIDADE.estatuas.toque && !this.lento) {
					this.lento = HABILIDADE.estatuas.lento;
					this.msg = "Uma mão de sal segura o seu tornozelo.";
					this.som("agarra", f.x, f.y);
				}
			}
			if (this.salgado > 0) {
				this.salgado -= dt;
				if (f.andando) {
					f.x = x0 + (f.x - x0) * VIUVA.lento;
					f.y = y0 + (f.y - y0) * VIUVA.lento;
				}
			}
			this.sentido.idade += dt;
			this.sentido.trava -= dt;
			this.venta(dt);
			this.sobe(dt);
			this.golpeiaCoisas();
			for (const q of this.braseiros) {
				q.aceso -= dt;
				q.recarga -= dt;
			}
			for (const q of this.estatuas) q.t += dt;
			this.corpo(dt);
			this.brotam(dt);
			this.prende(f);
		}
		venta(dt) {
			if ((this.trocaVento -= dt) <= 0) {
				this.trocaVento = this.fase2 ? 5 : 9;
				this.qualVento = (this.qualVento + 1) % VENTOS.length;
				this.ventoAlvo = VENTOS[this.qualVento];
				this.som("vento");
			}
			this.vento = gira(this.vento + limita(gira(this.ventoAlvo - this.vento), -2.4 * dt, 2.4 * dt));
		}
		sobe(dt) {
			const f = this.f, v = this.v;
			if ((this.entreFumos -= dt) <= 0) {
				this.entreFumos = .16;
				if (f.estado !== "morto" && !this.chefeCaiu) this.fuma(f.x, f.y, VIUVA.fumo.dura * this.ef.cheiro);
				for (const q of this.braseiros) if (q.aceso > 0) {
					for (const k of [
						-.9,
						0,
						.9
					]) this.fuma(q.x, q.y, 4, true, k);
					if (dist(q.x, q.y, v.x, v.y) < BRASEIRO.alcance) this.fareja(q.x, q.y, 1);
				}
			}
			this.fumaca = this.fumaca.filter((q) => {
				q.t += dt;
				const a = this.vento + q.desvio;
				q.x += Math.cos(a) * VIUVA.fumo.vel * dt;
				q.y += Math.sin(a) / 1.8 * VIUVA.fumo.vel * dt;
				if (this.estatuas.some((s) => dist(q.x, q.y, s.x, s.y) < 14 && dist(q.de.x, q.de.y, s.x, s.y) > 14)) return false;
				if (v.estado !== "morto" && dist(q.x, q.y, v.x, v.y) < 24) {
					this.fareja(q.de.x, q.de.y, q.braseiro ? 1 : 0);
					return false;
				}
				return q.t < q.dura;
			});
		}
		quebra(s) {
			this.estatuas = this.estatuas.filter((q) => q !== s);
			this.som("cristal", s.x, s.y);
			if (this.saida === s) this.saida = null;
		}
		golpeiaCoisas() {
			const f = this.f;
			if (f.estado !== "ataque" || !f.golpe || f.t < f.golpe.prepara || this.seqCoisa === f.seq || this.seqAcerto === f.seq) return;
			const alcance = Math.min(50, f.golpe.alcance + 8), pega = (q) => Math.abs(q.y - f.y) < 17 && (q.x - f.x) * f.lado > -12 && (q.x - f.x) * f.lado < alcance;
			const b = this.braseiros.find((q) => q.recarga <= 0 && pega(q));
			if (b) {
				this.seqCoisa = f.seq;
				b.aceso = BRASEIRO.aceso;
				b.recarga = BRASEIRO.recarga;
				this.som("querosene", b.x, b.y);
				this.msg = "O braseiro solta fumaça. Se ela chegar perto demais, o calor racha o sal.";
				return;
			}
			const s = this.estatuas.find(pega);
			if (s) {
				this.seqCoisa = f.seq;
				this.quebra(s);
			}
		}
		vai(estado) {
			this.v.estado = estado;
			this.v.t = 0;
			this.v.acertou = false;
		}
		descansa(pausa) {
			this.v.pausa = pausa;
			this.vai("volta");
		}
		rumo(x, y) {
			return Math.atan2((y - this.v.y) * 1.8, x - this.v.x);
		}
		bate(dano, deX) {
			this.apanha(dano, this.f.x > deX ? 1 : -1);
		}
		racha(b) {
			const v = this.v;
			b.aceso = 0;
			v.impacto = 0;
			this.sentido.trava = 0;
			this.tremor = 6;
			this.som("cristal", v.x, v.y);
			this.som("pancada", v.x, v.y);
			this.vai("rachada");
			this.msg = "O calor rachou o sal. Ataque!";
		}
		corpo(dt) {
			const v = this.v, f = this.f, s = this.sentido, raiva = this.fase2 ? FURIA.salina.aviso : 1, folga = this.fase2 ? FURIA.salina.pausa : 1;
			v.t += dt;
			v.flash -= dt;
			v.impacto = Math.max(0, v.impacto - 5 * dt);
			if (v.estado === "morto") return;
			if (f.estado === "morto") {
				if (v.estado !== "procura") this.vai("procura");
				return;
			}
			if (v.estado !== "some" && dist(f.x, f.y, v.x, v.y) < VIUVA.perto) this.fareja(f.x, f.y);
			v.calado = s.idade > .5 ? v.calado + dt : 0;
			const rumo = this.rumo(s.x, s.y), longe = dist(s.x, s.y, v.x, v.y);
			if (v.estado === "procura") v.lado = s.x >= v.x ? 1 : -1;
			if ([
				"procura",
				"volta",
				"abraco",
				"preparaCauda"
			].includes(v.estado)) {
				const b = this.braseiros.find((q) => q.aceso > 0 && dist(q.x, q.y, v.x, v.y) < BRASEIRO.racha);
				if (b) return this.racha(b);
			}
			switch (v.estado) {
				case "procura": {
					const isca = s.trava > 0, vel = VIUVA.passo * (this.fase2 ? 1.9 : 1) * (isca ? 2 : 1);
					if (s.idade < 6 && longe > (isca ? 4 : 42)) {
						v.x += Math.cos(rumo) * vel * dt;
						v.y += Math.sin(rumo) / 1.8 * vel * dt;
					}
					if (isca) break;
					if (v.calado > VIUVA.paciencia && Math.abs(gira(this.ventoAlvo - this.rumo(f.x, f.y) - Math.PI)) > .3) {
						this.ventoAlvo = gira(this.rumo(f.x, f.y) + Math.PI);
						this.trocaVento = 6;
						this.som("vento");
						this.msg = "Ela chamou o vento: a sua fumaça vai até ela.";
					}
					if (v.calado > VIUVA.paciencia * 2) this.fareja(f.x, f.y);
					if (s.idade > 1.4 || v.t < v.pausa * folga) break;
					v.seq++;
					v.mira = rumo;
					this.som("aviso", v.x, v.y);
					if (longe < 60) this.vai("preparaCauda");
					else if (this.estatuas.length < (this.fase2 ? 2 : 1) || v.seq % 4 === 0) this.vai("preparaPranto");
					else if (this.fase2 && v.seq % 3 === 0) this.vai("preparaSome");
					else this.vai(v.seq % 2 ? "preparaCristais" : "preparaAbraco");
					break;
				}
				case "preparaCauda":
					if (v.t < VIUVA.cauda.prepara * raiva) break;
					this.som("varre", v.x, v.y);
					this.tremor = 4;
					this.vai("cauda");
					for (const q of this.estatuas) if (dist(q.x, q.y, v.x, v.y) < this.alcanceCauda) this.quebra(q);
					if (!this.invencivel && dist(f.x, f.y, v.x, v.y) < this.alcanceCauda) this.bate(VIUVA.cauda.dano, v.x);
					break;
				case "cauda":
					if (v.t >= .35) this.descansa(VIUVA.cauda.volta * folga);
					break;
				case "preparaCristais":
					if (v.t < VIUVA.cristais.trava) {
						v.mira = rumo;
						v.lado = Math.cos(rumo) >= 0 ? 1 : -1;
					}
					if (v.t < VIUVA.cristais.prepara) break;
					for (let i = 0; i < VIUVA.cristais.quantos; i++) {
						const d = 30 + i * 17, x = v.x + Math.cos(v.mira) * d, y = v.y + Math.sin(v.mira) / 1.8 * d;
						if (x < ARENA.x0 - 6 || x > ARENA.x1 + 6 || y < ARENA.y0 - 4 || y > ARENA.y1 + 8) break;
						this.cristais.push({
							x,
							y,
							t: -i * VIUVA.cristais.passo,
							raio: VIUVA.cristais.raio,
							dano: VIUVA.cristais.dano,
							brotou: false,
							estatua: false
						});
						if (this.estatuas.find((q) => dist(q.x, q.y, x, y) < 15)) break;
					}
					this.descansa(VIUVA.cristais.volta);
					break;
				case "preparaAbraco":
					if (v.t < VIUVA.abraco.trava) {
						v.mira = rumo;
						v.lado = Math.cos(rumo) >= 0 ? 1 : -1;
					}
					if (v.t >= VIUVA.abraco.prepara) {
						this.som("varre", v.x, v.y);
						this.vai("abraco");
					}
					break;
				case "abraco":
					v.x += Math.cos(v.mira) * VIUVA.abraco.vel * dt;
					v.y += Math.sin(v.mira) / 1.8 * VIUVA.abraco.vel * dt;
					for (const q of this.estatuas) if (dist(q.x, q.y, v.x, v.y) < 20) this.quebra(q);
					if (!v.acertou && !this.invencivel && dist(f.x, f.y, v.x, v.y) < v.raio + 8) {
						v.acertou = true;
						this.salgado = VIUVA.salgado;
						this.bate(VIUVA.abraco.dano, v.x);
						if (f.chama > 0) this.msg = "O sal grudou nas suas botas. Você está lento.";
					}
					if (v.t >= VIUVA.abraco.ativo) this.descansa(VIUVA.abraco.volta);
					break;
				case "preparaPranto": {
					if (v.t < VIUVA.pranto.prepara) break;
					const vagas = Math.min(3, VIUVA.pranto.maximo - this.estatuas.length);
					for (let i = 0; i < vagas; i++) {
						const a = v.seq * 1.7 + i * 2.1, d = i ? 46 : 0, x = limita(s.x + Math.cos(a) * d, ARENA.x0 + 12, ARENA.x1 - 12), y = limita(s.y + Math.sin(a) / 1.8 * d, ARENA.y0 + 8, ARENA.y1 - 4);
						if (this.braseiros.some((q) => dist(q.x, q.y, x, y) < 24)) continue;
						this.cristais.push({
							x,
							y,
							t: -.65,
							raio: 14,
							dano: VIUVA.pranto.dano,
							brotou: false,
							estatua: true
						});
					}
					this.som("pranto", v.x, v.y);
					this.descansa(VIUVA.pranto.volta);
					break;
				}
				case "preparaSome":
					if (v.t < .5) break;
					this.saida = [...this.estatuas].sort((p, q) => dist(p.x, p.y, s.x, s.y) - dist(q.x, q.y, s.x, s.y))[0] ?? null;
					this.som("vento", v.x, v.y);
					this.vai("some");
					break;
				case "some": {
					if (v.t < VIUVA.some.dura) break;
					const q = this.saida;
					if (q) {
						v.x = q.x;
						v.y = q.y;
						this.quebra(q);
						this.tremor = 5;
						if (!this.invencivel && dist(f.x, f.y, v.x, v.y) < VIUVA.some.raio) this.bate(VIUVA.some.dano, v.x);
						this.descansa(.9);
					} else {
						this.msg = "Sem estátua para se esconder, ela caiu desnorteada. Ataque!";
						this.vai("rachada");
					}
					this.saida = null;
					break;
				}
				case "desmorona":
					if (v.t < VIUVA.desmorona) break;
					this.fase2 = true;
					v.raio = VIUVA.raioMagra;
					v.pausa = .7;
					v.impacto = 0;
					this.trocaVento = 0;
					this.tremor = 8;
					this.som("cristal", v.x, v.y);
					this.som("caiu", v.x, v.y);
					for (const [x, y] of [
						[100, 112],
						[220, 112],
						[104, 154],
						[216, 154]
					]) if (this.estatuas.length < VIUVA.pranto.maximo && dist(x, y, f.x, f.y) > 22 && !this.estatuas.some((q) => dist(q.x, q.y, x, y) < 24)) this.estatuas.push({
						x,
						y,
						t: 0
					});
					this.msg = "O vestido caiu. Ela sai de dentro das estátuas: quebre a que tremer.";
					this.vai("procura");
					break;
				case "volta":
					if (v.t >= v.pausa) {
						v.pausa = VIUVA.pausa;
						this.vai("procura");
					}
					break;
				case "rachada": if (v.t >= VIUVA.rachada) {
					v.pausa = .5;
					this.vai("procura");
				}
			}
			v.x = limita(v.x, ARENA.x0 + 26, ARENA.x1 - 26);
			v.y = limita(v.y, 106, 152);
		}
		get alcanceCauda() {
			return this.fase2 ? VIUVA.cauda.raioMagra : VIUVA.cauda.raio;
		}
		brotam(dt) {
			const f = this.f;
			this.feriu -= dt;
			for (const q of this.cristais) {
				q.t += dt;
				if (q.brotou || q.t < 0) continue;
				q.brotou = true;
				this.som("cristal", q.x, q.y);
				if (this.feriu <= 0 && !this.invencivel && f.estado !== "morto" && dist(f.x, f.y, q.x, q.y) < q.raio) {
					this.feriu = .5;
					this.bate(q.dano, q.x);
				}
				const s = this.estatuas.find((s) => dist(s.x, s.y, q.x, q.y) < 15);
				if (q.estatua) {
					if (!s) this.estatuas.push({
						x: q.x,
						y: q.y,
						t: 0
					});
				} else if (s) this.quebra(s);
			}
			this.cristais = this.cristais.filter((q) => q.t < (q.estatua ? .01 : .5));
		}
		reage(_r, impacto) {
			const v = this.v;
			if (v.estado === "morto") return;
			this.fareja(this.f.x, this.f.y);
			if (v.vida <= 0) {
				v.vida = 0;
				this.vai("morto");
				this.cristais = [];
				this.cai(v.x - v.lado * 20, v.y + 6, "alianca");
				this.tremor = 8;
				this.som("caiu", v.x, v.y);
				this.som("cristal", v.x, v.y);
				this.msg = "O vento parou. O mar chama do fim do cais.";
				return;
			}
			if (v.vida <= VIUVA.vida / 2 && !this.fase2) {
				if (v.estado !== "desmorona") {
					this.cristais = [];
					this.vai("desmorona");
					this.som("pranto", v.x, v.y);
					this.msg = "O vestido de sal está ruindo. Afaste-se!";
				}
				return;
			}
			if (v.impacto >= VIUVA.equilibrio && v.impacto - impacto < VIUVA.equilibrio && v.estado !== "rachada") {
				v.impacto = 0;
				this.vai("rachada");
				this.msg = "O sal cedeu. Ataque!";
			}
		}
		prende(o) {
			o.x = limita(o.x, ARENA.x0, ARENA.x1);
			o.y = limita(o.y, ARENA.y0, ARENA.y1);
			const v = this.v;
			if (!v || o !== this.f || this.f.salto) return;
			const solidos = this.estatuas.map((q) => ({
				x: q.x,
				y: q.y,
				raio: 11
			}));
			if (![
				"morto",
				"abraco",
				"some"
			].includes(v.estado)) solidos.push(v);
			for (const q of solidos) {
				const d = dist(o.x, o.y, q.x, q.y) || 1;
				if (d < q.raio) {
					o.x = limita(q.x + (o.x - q.x || 1) / d * q.raio, ARENA.x0, ARENA.x1);
					o.y = limita(q.y + (o.y - q.y) / d * q.raio, ARENA.y0, ARENA.y1);
				}
			}
		}
	};
	// src/jogo/preparo.ts
	const CONTRA = {
		2: {
			nome: "a Sineira",
			pecas: ["feltro", "capuz"],
			pista: "Ela não enxerga. Ouve cada passo."
		},
		3: {
			nome: "o Naufragador",
			pecas: ["cega", "capuz"],
			pista: "Ele caça pela luz. Esconda a chama."
		},
		4: {
			nome: "o Aguadeiro",
			pecas: ["chumbo"],
			pista: "Ele sente a água tremer sob os pés."
		},
		5: {
			nome: "a Viúva",
			pecas: ["ambar"],
			pista: "Ela fareja. O óleo de peixe vai entregar você."
		},
		6: {
			nome: "Cthulhu",
			pecas: ["lente"],
			pista: "Não encare. Os olhos dele enlouquecem."
		}
	};
	const CHEFE_DE = {
		rua: 2,
		doca: 3,
		aqueduto: 4,
		estrada: 5,
		fundo: 6
	};
	// src/jogo/bairros.ts
	const sala = {
		x0: 14,
		x1: 1426,
		y0: 98,
		y1: 172
	};
	const BAIRROS = {
		rua: {
			id: "rua",
			nome: "Rua do porto",
			largura: RUA.largura,
			sala: RUA.sala,
			lugares: RUA.lugares,
			bichos: [
				[
					"peixeiro",
					380,
					140
				],
				[
					"arpoador",
					870,
					120
				],
				[
					"arpoador",
					920,
					152
				]
			],
			farolete: RUA.farolete,
			esconde: [
				[
					"covo",
					530,
					"no"
				],
				[
					"arca",
					RUA.arca,
					"rede"
				],
				[
					"nicho",
					965,
					"feltro"
				],
				[
					"cofre",
					1250,
					"matraca"
				]
			],
			travas: [
				{
					id: "rua-ponte-1",
					tipo: "ponte",
					x: 180,
					y: 106,
					arma: "arpao",
					premio: "corda",
					pista: "Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria."
				},
				{
					id: "rua-parede-1",
					tipo: "parede",
					x: 420,
					y: 106,
					arma: "ancora",
					premio: "ferro",
					pista: "A parede está rachada. Algo pesado a derrubaria."
				},
				{
					id: "rua-farolete-1",
					tipo: "farolete",
					x: 800,
					y: 106,
					arma: "croque",
					premio: "atalho",
					pista: "Um farolete apagado. Só um croque de acendedor alcança o pavio."
				}
			],
			pagina: {
				x: 345,
				y: 104,
				texto: "Diário do farol, noite 1: \"O mar veio até a porta e falou o meu nome.\""
			},
			adro: RUA.adro,
			porta: RUA.porta,
			comeco: "Siga a rua até a igreja. Algo respira debaixo das redes.",
			fechada: "A porta não abre enquanto houver Redeiros no adro.",
			abriu: "A porta da igreja cedeu. Lá dentro, um sino."
		},
		doca: {
			id: "doca",
			nome: "Doca seca",
			largura: 1440,
			sala,
			lugares: [
				[0, "Rampa do estaleiro"],
				[420, "O casco inacabado"],
				[760, "Doca rachada"],
				[1110, "Casco do galeão"]
			],
			bichos: [
				[
					"contramestre",
					420,
					142
				],
				[
					"calafate",
					600,
					150
				],
				[
					"calafate",
					940,
					126
				],
				[
					"caranguejo",
					270,
					136
				],
				[
					"lampadeiro",
					470,
					120
				],
				[
					"caranguejo",
					560,
					150
				],
				[
					"lampadeiro",
					660,
					160
				],
				[
					"caranguejo",
					880,
					118
				],
				[
					"caranguejo",
					980,
					158
				],
				[
					"lampadeiro",
					1040,
					130
				],
				[
					"lampadeiro",
					1240,
					116
				],
				[
					"caranguejo",
					1290,
					150
				],
				[
					"lampadeiro",
					1370,
					160
				]
			],
			farolete: {
				x: 735,
				y: 112
			},
			esconde: [
				[
					"covo",
					620,
					"cega"
				],
				[
					"nicho",
					1060,
					"dente"
				],
				[
					"cofre",
					1400,
					"ancora"
				]
			],
			pagina: {
				x: 350,
				y: 104,
				texto: "Diário do farol, noite 3: \"Quando a luz acende, os barcos não voltam. Ela chama outra coisa.\""
			},
			travas: [
				{
					id: "doca-ponte-1",
					tipo: "ponte",
					x: 200,
					y: 106,
					arma: "arpao",
					premio: "chumbo",
					pista: "Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria."
				},
				{
					id: "doca-parede-1",
					tipo: "parede",
					x: 830,
					y: 106,
					arma: "ancora",
					premio: "ferro",
					pista: "A parede está rachada. Algo pesado a derrubaria."
				},
				{
					id: "doca-farolete-1",
					tipo: "farolete",
					x: 1100,
					y: 106,
					arma: "croque",
					premio: "atalho",
					pista: "Um farolete apagado. Só um croque de acendedor alcança o pavio."
				}
			],
			adro: 1140,
			porta: 1330,
			comeco: "Luzes falsas na doca. Quem as carrega mira onde você está.",
			fechada: "O casco está pregado por dentro. Alguém ainda guarda a passagem.",
			abriu: "As tábuas cederam. Uma luz fria gira lá dentro."
		},
		aqueduto: {
			id: "aqueduto",
			nome: "Aqueduto",
			largura: 1440,
			sala,
			lugares: [
				[0, "Escada da cripta"],
				[400, "Galeria dos arcos"],
				[780, "Tanque partido"],
				[1110, "A comporta"]
			],
			bichos: [
				[
					"lavadeira",
					660,
					140
				],
				[
					"enguia",
					380,
					152
				],
				[
					"enguia",
					960,
					142
				],
				[
					"enguia",
					1180,
					128
				],
				[
					"afogado",
					260,
					132
				],
				[
					"sanguessuga",
					440,
					116
				],
				[
					"sanguessuga",
					470,
					156
				],
				[
					"afogado",
					560,
					128
				],
				[
					"sanguessuga",
					850,
					120
				],
				[
					"sanguessuga",
					880,
					160
				],
				[
					"sanguessuga",
					910,
					138
				],
				[
					"afogado",
					1010,
					130
				],
				[
					"afogado",
					1220,
					120
				],
				[
					"afogado",
					1300,
					152
				],
				[
					"sanguessuga",
					1350,
					130
				],
				[
					"sanguessuga",
					1380,
					160
				]
			],
			farolete: {
				x: 745,
				y: 112
			},
			esconde: [
				[
					"emPe",
					520,
					"elmo"
				],
				[
					"covo",
					860,
					"mudo"
				],
				[
					"cofre",
					1400,
					"remo"
				]
			],
			pagina: {
				x: 370,
				y: 104,
				texto: "Diário do farol, noite 6: \"A água das cisternas se mexe quando ninguém anda.\""
			},
			travas: [{
				id: "aqueduto-parede-1",
				tipo: "parede",
				x: 230,
				y: 106,
				arma: "ancora",
				premio: "caco",
				pista: "A parede está rachada. Algo pesado a derrubaria."
			}, {
				id: "aqueduto-farolete-1",
				tipo: "farolete",
				x: 1100,
				y: 106,
				arma: "croque",
				premio: "atalho",
				pista: "Um farolete apagado. Só um croque de acendedor alcança o pavio."
			}],
			adro: 1140,
			porta: 1330,
			comeco: "Há olhos debaixo da água. Ande devagar perto das poças e eles não sentem você.",
			fechada: "A comporta só sobe quando a água se acalmar.",
			abriu: "A comporta subiu. Algo pesado se arrasta do outro lado."
		},
		estrada: {
			id: "estrada",
			nome: "Estrada do sal",
			largura: 1440,
			sala,
			lugares: [
				[0, "Dunas brancas"],
				[400, "Moinhos parados"],
				[770, "A procissão"],
				[1110, "Casa da viúva"]
			],
			bichos: [
				[
					"moleiro",
					420,
					140
				],
				[
					"espantalho",
					560,
					150
				],
				[
					"espantalho",
					1e3,
					128
				],
				[
					"salgado",
					280,
					128
				],
				[
					"ave",
					440,
					120
				],
				[
					"ave",
					520,
					150
				],
				[
					"salgado",
					620,
					140
				],
				[
					"salgado",
					840,
					122
				],
				[
					"salgado",
					920,
					154
				],
				[
					"ave",
					980,
					130
				],
				[
					"salgado",
					1050,
					136
				],
				[
					"salgado",
					1210,
					122
				],
				[
					"ave",
					1270,
					150
				],
				[
					"salgado",
					1320,
					156
				],
				[
					"ave",
					1360,
					120
				]
			],
			farolete: {
				x: 725,
				y: 112
			},
			esconde: [
				[
					"covo",
					560,
					"vidro"
				],
				[
					"nicho",
					640,
					"ambar"
				],
				[
					"arca",
					1e3,
					"cracas"
				],
				[
					"cofre",
					1400,
					"croque"
				]
			],
			pagina: {
				x: 360,
				y: 104,
				texto: "Diário do farol, noite 9: \"Se é a luz que o guia até aqui, alguém precisa apagá-la.\""
			},
			travas: [{
				id: "estrada-ponte-1",
				tipo: "ponte",
				x: 200,
				y: 106,
				arma: "arpao",
				premio: "craca",
				pista: "Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria."
			}, {
				id: "estrada-parede-1",
				tipo: "parede",
				x: 860,
				y: 106,
				arma: "ancora",
				premio: "capuz",
				pista: "A parede está rachada. Algo pesado a derrubaria."
			}],
			adro: 1140,
			porta: 1330,
			comeco: "Nem toda estátua é estátua. As que caem ainda explodem: afaste-se.",
			fechada: "O véu não se abre enquanto alguém vela a casa.",
			abriu: "O véu se abriu. Ela sentiu o cheiro da sua lanterna."
		},
		fundo: {
			id: "fundo",
			nome: "Fundo do mar",
			largura: 1440,
			sala,
			lugares: [
				[0, "O talude"],
				[400, "Jardim de ossos"],
				[780, "Cidade afundada"],
				[1110, "O limiar"]
			],
			bichos: [
				[
					"maeCoral",
					340,
					140
				],
				[
					"abissal",
					960,
					150
				],
				[
					"abissal",
					1200,
					132
				],
				[
					"cria",
					280,
					140
				],
				[
					"cria",
					450,
					116
				],
				[
					"devoto",
					540,
					130
				],
				[
					"cria",
					620,
					156
				],
				[
					"cria",
					860,
					120
				],
				[
					"cria",
					900,
					158
				],
				[
					"devoto",
					990,
					124
				],
				[
					"devoto",
					1040,
					160
				],
				[
					"cria",
					1200,
					120
				],
				[
					"devoto",
					1290,
					118
				],
				[
					"cria",
					1310,
					156
				],
				[
					"devoto",
					1380,
					150
				]
			],
			farolete: {
				x: 745,
				y: 112
			},
			esconde: [[
				"nicho",
				480,
				"lente"
			], [
				"covo",
				940,
				"salgado"
			]],
			pagina: {
				x: 360,
				y: 104,
				texto: "Diário do farol, noite 10: \"Apaguei. Que o porto me perdoe. O mar foi embora atrás dele.\""
			},
			travas: [{
				id: "fundo-ponte-1",
				tipo: "ponte",
				x: 600,
				y: 106,
				arma: "arpao",
				premio: "caco",
				pista: "Uma ponte levadiça, erguida. Uma corrente bem lançada a puxaria."
			}, {
				id: "fundo-farolete-1",
				tipo: "farolete",
				x: 1100,
				y: 106,
				arma: "croque",
				premio: "atalho",
				pista: "Um farolete apagado. Só um croque de acendedor alcança o pavio."
			}],
			adro: 1140,
			porta: 1330,
			comeco: "Os Devotos rezam, e o chão responde sob os seus pés. Cale-os primeiro.",
			fechada: "O limiar não se abre enquanto houver quem reze.",
			abriu: "O limiar se abriu. Ele está acordando."
		}
	};
	const BICHOS = {
		lampadeiro: {
			modo: "longe",
			vida: 46,
			passo: 30,
			visao: 170,
			equilibrio: 18,
			raio: 3,
			alcance: 115,
			prepara: .85,
			ativo: .2,
			volta: .8,
			espera: 1.5,
			dano: 17,
			vel: 0
		},
		caranguejo: {
			modo: "investe",
			vida: 70,
			passo: 26,
			visao: 125,
			equilibrio: 40,
			raio: 10,
			alcance: 105,
			prepara: .65,
			ativo: .55,
			volta: 1.35,
			espera: .9,
			dano: 22,
			vel: 165
		},
		afogado: {
			modo: "perto",
			vida: 62,
			passo: 25,
			visao: 70,
			equilibrio: 28,
			raio: 0,
			alcance: 31,
			prepara: .6,
			ativo: .15,
			volta: .8,
			espera: .3,
			dano: 20,
			vel: 0
		},
		sanguessuga: {
			modo: "investe",
			vida: 13,
			passo: 44,
			visao: 105,
			equilibrio: 8,
			raio: 2,
			alcance: 62,
			prepara: .45,
			ativo: .36,
			volta: 1,
			espera: .8,
			dano: 6,
			vel: 190
		},
		salgado: {
			modo: "perto",
			vida: 78,
			passo: 21,
			visao: 52,
			equilibrio: 36,
			raio: 2,
			alcance: 34,
			prepara: .7,
			ativo: .16,
			volta: .95,
			espera: .3,
			dano: 25,
			vel: 0
		},
		ave: {
			modo: "voa",
			vida: 22,
			passo: 64,
			visao: 160,
			equilibrio: 10,
			raio: 4,
			alcance: 100,
			prepara: .55,
			ativo: .62,
			volta: 1.2,
			espera: 2.2,
			dano: 15,
			vel: 190
		},
		devoto: {
			modo: "longe",
			vida: 48,
			passo: 24,
			visao: 185,
			equilibrio: 16,
			raio: 2,
			alcance: 125,
			prepara: .9,
			ativo: 1.1,
			volta: 1,
			espera: 1.6,
			dano: 16,
			vel: 0
		},
		cria: {
			modo: "investe",
			vida: 42,
			passo: 62,
			visao: 140,
			equilibrio: 18,
			raio: 6,
			alcance: 78,
			prepara: .5,
			ativo: .28,
			volta: 1.05,
			espera: 1.2,
			dano: 13,
			vel: 230
		},
		arpoador: {
			modo: "longe",
			vida: 44,
			passo: 26,
			visao: 175,
			equilibrio: 16,
			raio: 3,
			alcance: 110,
			prepara: .9,
			ativo: .45,
			volta: .9,
			espera: 1.8,
			dano: 12,
			vel: 0
		},
		calafate: {
			modo: "longe",
			vida: 50,
			passo: 24,
			visao: 160,
			equilibrio: 20,
			raio: 3,
			alcance: 105,
			prepara: .8,
			ativo: .3,
			volta: .9,
			espera: 1.6,
			dano: 15,
			vel: 0
		},
		enguia: {
			modo: "perto",
			vida: 30,
			passo: 0,
			visao: 60,
			equilibrio: 12,
			raio: 0,
			alcance: 34,
			prepara: .5,
			ativo: .15,
			volta: 1,
			espera: .6,
			dano: 14,
			vel: 0
		},
		espantalho: {
			modo: "longe",
			vida: 40,
			passo: 40,
			visao: 170,
			equilibrio: 14,
			raio: 2,
			alcance: 100,
			prepara: .7,
			ativo: .3,
			volta: .8,
			espera: 1.4,
			dano: 11,
			vel: 0
		},
		abissal: {
			modo: "investe",
			vida: 48,
			passo: 30,
			visao: 150,
			equilibrio: 20,
			raio: 6,
			alcance: 90,
			prepara: .7,
			ativo: .4,
			volta: 1.1,
			espera: 1.3,
			dano: 18,
			vel: 200
		},
		peixeiro: {
			modo: "perto",
			vida: 160,
			passo: 20,
			visao: 150,
			equilibrio: 80,
			raio: 4,
			alcance: 42,
			prepara: 1,
			ativo: .2,
			volta: 1,
			espera: .6,
			dano: 18,
			vel: 0
		},
		contramestre: {
			modo: "perto",
			vida: 220,
			passo: 22,
			visao: 160,
			equilibrio: 95,
			raio: 4,
			alcance: 48,
			prepara: 1.2,
			ativo: .25,
			volta: 1.1,
			espera: .7,
			dano: 24,
			vel: 0
		},
		lavadeira: {
			modo: "perto",
			vida: 200,
			passo: 24,
			visao: 160,
			equilibrio: 80,
			raio: 3,
			alcance: 52,
			prepara: .9,
			ativo: .2,
			volta: 1,
			espera: .6,
			dano: 20,
			vel: 0
		},
		moleiro: {
			modo: "perto",
			vida: 260,
			passo: 18,
			visao: 150,
			equilibrio: 110,
			raio: 5,
			alcance: 44,
			prepara: 1.3,
			ativo: .25,
			volta: 1.3,
			espera: .8,
			dano: 28,
			vel: 0
		},
		maeCoral: {
			modo: "perto",
			vida: 240,
			passo: 20,
			visao: 160,
			equilibrio: 90,
			raio: 4,
			alcance: 50,
			prepara: 1,
			ativo: .25,
			volta: 1.1,
			espera: .7,
			dano: 24,
			vel: 0
		}
	};
	/** O nome de cada mini-chefe, o que ele deixa e quanto dura a sua morte. */
	const MINI = {
		peixeiro: {
			nome: "O Peixeiro",
			deixa: "cutelo"
		},
		contramestre: {
			nome: "O Contramestre",
			deixa: "apito"
		},
		lavadeira: {
			nome: "A Lavadeira",
			deixa: "lencol"
		},
		moleiro: {
			nome: "O Moleiro",
			deixa: "mo"
		},
		maeCoral: {
			nome: "A Mãe-coral",
			deixa: "ramo"
		}
	};
	const MORTE_MINI = 2.6;
	/** Do que é feito cada um: a cor do que espirra no golpe e dos restos no chão. */
	const MATERIA = {
		lampadeiro: "ember",
		caranguejo: "rust",
		afogado: "water",
		sanguessuga: "sangue",
		salgado: "sal",
		ave: "sal",
		devoto: "contra",
		cria: "kraken",
		arpoador: "sangue",
		calafate: "oil",
		enguia: "kraken",
		espantalho: "sal",
		abissal: "abismo",
		peixeiro: "sangue",
		contramestre: "rust",
		lavadeira: "water",
		moleiro: "sal",
		maeCoral: "sangue"
	};
	const ehMini = (t) => Object.hasOwn(MINI, t);
	/** Escondidos debaixo da água até alguém chegar perto. */
	const submersa = (t) => t === "afogado" || t === "enguia";
	/** Golpe que cai no chão: avisa, acerta e some. */
	const MARCAS = {
		piche: {
			cai: .8,
			raio: 18,
			dano: 15
		},
		fogo: {
			cai: .85,
			raio: 19,
			dano: 17
		},
		sal: {
			cai: .95,
			raio: 30,
			dano: 18
		},
		tentaculo: {
			cai: .72,
			raio: 16,
			dano: 16
		}
	};
	/** O material que cada um deixa. */
	const DEIXA = {
		lampadeiro: "ferro",
		caranguejo: "ferro",
		afogado: "corda",
		sanguessuga: "corda",
		salgado: "craca",
		ave: "craca",
		devoto: "caco",
		cria: "caco",
		arpoador: "corda",
		calafate: "ferro",
		enguia: "corda",
		espantalho: "craca",
		abissal: "caco",
		peixeiro: "ferro",
		contramestre: "ferro",
		lavadeira: "corda",
		moleiro: "craca",
		maeCoral: "caco"
	};
	const CASCO = .25;
	// src/jogo/bairro.ts
	/** Segundos da peça subindo sobre a cabeça, e do ícone no painel. */
	const PEGA = 1.2;
	const AVISO = 2.6;
	const nomeDe = (i) => Object.hasOwn(PECAS, i) ? PECAS[i] : AMULETOS[i];
	const SOBRA = .4;
	var Bairro = class extends Mundo {
		noFarolete;
		/** Prêmios no chão, à espera do E; pegando: o que sobe sobre a cabeça; aviso: o ícone que desce no painel. */
		premios = [];
		pegando = null;
		aviso = null;
		cam = 0;
		aceso = false;
		entrou = false;
		bichos;
		marcas = [];
		lida = false;
		pontos;
		temChave = false;
		travas;
		def;
		lugar = -1;
		avisou = false;
		soprou = false;
		leve = false;
		sabeCasco = false;
		seqTrava = -1;
		avisadas = /* @__PURE__ */ new Set();
		/** noFarolete: recomeça do ponto de retorno, com o começo já vazio. */
		constructor(id, noFarolete = false) {
			super();
			this.noFarolete = noFarolete;
			const D = this.def = BAIRROS[id];
			this.redeiros = [];
			this.arca = {
				x: -999,
				y: 106,
				aberta: true
			};
			this.travas = D.travas.map((t) => ({
				...t,
				aberta: false
			}));
			this.pontos = D.esconde.map(([tipo, x, item]) => ({
				tipo,
				x,
				y: 106,
				item,
				aberta: false
			}));
			this.bichos = D.bichos.filter(([, x]) => !noFarolete || x > D.farolete.x).map(([tipo, x, y], i) => this.novo(tipo, x, y, i));
			const dono = this.bichos.findIndex((q) => q.x > D.farolete.x + 60);
			if (dono >= 0) this.bichos[dono].chave = true;
			if (noFarolete) {
				this.aceso = true;
				this.f.x = D.farolete.x - 24;
				this.f.y = 128;
				this.f.frascos = 3;
			}
			this.cam = this.alvoCam();
			this.msg = noFarolete ? "O farolete guardou a sua chama." : D.comeco;
			this.lugar = this.qualLugar();
		}
		novo(tipo, x, y, i = 0) {
			const S = BICHOS[tipo];
			return {
				tipo,
				x,
				y,
				lado: -1,
				estado: "parado",
				t: 0,
				vida: S.vida,
				impacto: 0,
				flash: 0,
				raio: S.raio,
				espera: .4 + i % 3 * .5,
				acertou: false,
				puxado: 0,
				dirPuxao: 0,
				dx: 0,
				dy: 0,
				n: 0,
				alto: tipo === "ave" ? 44 : 0,
				volteio: i * 2.1,
				guarda: x > this.def.adro,
				deixa: i % 2 === 1,
				chave: false
			};
		}
		equipa(amuletos, m) {
			super.equipa(amuletos, m);
			for (const p of this.pontos) if (m.tem.includes(p.item)) p.aberta = true;
			if (m.paginas.includes(this.def.id)) this.lida = true;
			for (const t of this.travas) if (m.travas.includes(t.id)) t.aberta = true;
			this.premios = this.travas.filter((t) => t.aberta && t.premio !== "atalho" && !m.pegou.includes(t.id)).map((t) => this.premioDa(t));
			const volta = this.travas.filter((t) => t.aberta && t.premio === "atalho" && t.x > this.def.farolete.x).pop();
			if (this.noFarolete && volta) {
				this.f.x = volta.x - 24;
				this.cam = this.alvoCam();
				this.bichos = this.bichos.filter((q) => q.x > this.f.x + 80 || q.chave);
				this.redeiros = this.redeiros.filter((r) => r.x > this.f.x + 80);
			}
		}
		/** Nicho só se vê com a chama baixa, com a lanterna coberta, ou com o Vidro do mar. */
		visivel(p) {
			return p.tipo !== "nicho" || p.aberta || this.f.chama < 45 || this.coberta || this.amuletos.includes("vidro");
		}
		/** Nicho ainda escondido ao alcance: a parede sopra, e dá para cobrir a lanterna aqui. */
		get sopro() {
			const f = this.f;
			return this.pontos.find((p) => !this.visivel(p) && Math.hypot(f.x - p.x, f.y - p.y - 8) < 32);
		}
		get ponto() {
			const f = this.f;
			return this.pontos.find((p) => !p.aberta && this.visivel(p) && Math.hypot(f.x - p.x, f.y - p.y - 8) < 32);
		}
		get pertoDaArca() {
			const p = this.ponto;
			return !this.premioPerto && !!p && (p.tipo !== "cofre" || this.temChave);
		}
		get premioPerto() {
			const f = this.f;
			return this.premios.find((p) => Math.hypot(f.x - p.x, f.y - p.y - 8) < 26);
		}
		/** O prêmio cai na boca da passagem. */
		premioDa(t) {
			return {
				x: t.x + 6,
				y: t.y + 10,
				item: t.premio,
				qtd: t.premio in MATERIAIS ? 3 : 1,
				de: t.id
			};
		}
		/** Põe na bolsa o que estava no chão, e marca como novo. */
		pega(p) {
			const m = this.mochila;
			this.premios = this.premios.filter((q) => q !== p);
			if (p.item in MATERIAIS) {
				m.mat[p.item] += p.qtd;
				this.msg = `Você pegou: ${MATERIAIS[p.item].nome}, três peças.`;
			} else {
				const i = p.item;
				if (!m.tem.includes(i)) m.tem.push(i);
				if (i === "rede") this.f.temRede = true;
				this.msg = `Você pegou: ${nomeDe(i).nome}. Está na sua bolsa.`;
			}
			if (p.de && !m.pegou.includes(p.de)) m.pegou.push(p.de);
			if (!m.novos.includes(p.item)) m.novos.push(p.item);
			this.pegando = {
				item: p.item,
				t: 0
			};
			this.aviso = {
				item: p.item,
				qtd: p.qtd,
				t: 0
			};
			this.som("achado");
		}
		get trancado() {
			const p = this.ponto;
			return !!p && p.tipo === "cofre" && !this.temChave;
		}
		acha() {
			const p = this.ponto;
			if (!p) return;
			const N = nomeDe(p.item);
			p.aberta = p.nova = true;
			this.premios.push({
				x: p.x,
				y: p.y + 10,
				item: p.item,
				qtd: 1,
				de: ""
			});
			this.msg = `Lá dentro: ${N.nome}. Pegue com E.`;
			this.som("arca");
			if (p.tipo === "emPe") {
				const q = this.novo("afogado", p.x + 34, p.y + 14, 1);
				q.estado = "prepara";
				this.bichos.push(q);
				this.som("agua", q.x, q.y);
				this.msg = `Você tirou dele: ${N.nome}. Ele reagiu.`;
			}
		}
		/** Um golpe encostado numa trava: a arma certa abre, a errada só lembra o que falta. */
		golpeiaTrava() {
			const f = this.f, g = f.golpe;
			if (f.estado !== "ataque" || !g || f.seq === this.seqTrava || f.t < g.prepara) return;
			const corrente = f.arma === "arpao" && f.forma === 1, alcance = corrente ? f.corrente + 18 : g.alcance, R = 20;
			const t = this.travas.find((q) => {
				if (q.aberta || Math.abs(q.y + 8 - f.y) > 22) return false;
				const d = (q.x - f.x) * f.lado;
				return g.roda ? Math.hypot(d, (q.y + 8 - f.y) * 1.6) - R < alcance : d > -6 && d - R < alcance;
			});
			if (!t) return;
			this.seqTrava = f.seq;
			if (corrente && t.arma === "arpao") f.acertou = true;
			if (f.arma !== t.arma || t.arma === "arpao" && f.forma !== 1) {
				this.msg = t.pista;
				this.som("ouviu");
				return;
			}
			t.aberta = true;
			const m = this.mochila;
			if (!m.travas.includes(t.id)) m.travas.push(t.id);
			if (t.premio === "atalho") {
				this.msg = "O farolete acendeu. Daqui em diante, você volta por ele.";
				this.som("achado");
				return;
			}
			this.premios.push(this.premioDa(t));
			this.msg = "A passagem abriu. Tem alguma coisa brilhando ali.";
			this.som("arca");
		}
		get sala() {
			return this.def.sala;
		}
		get largura() {
			return this.def.largura;
		}
		qualLugar() {
			let i = 0;
			this.def.lugares.forEach(([x], k) => {
				if (this.f.x >= x) i = k;
			});
			return i;
		}
		alvoCam() {
			return limita(this.f.x - 160 + this.f.lado * RUA.adiante, 0, this.largura - 320);
		}
		get bichosVivos() {
			return this.bichos.filter((q) => q.estado !== "morto");
		}
		/** A porta só abre com o adro vazio. */
		get portaAberta() {
			return !this.redeiros.some((r) => r.estado !== "morto" && r.x > this.def.adro) && !this.bichos.some((q) => q.guarda && q.estado !== "morto");
		}
		get pertoDoFarolete() {
			return !this.aceso && Math.hypot(this.f.x - this.def.farolete.x, this.f.y - this.def.farolete.y) < 34;
		}
		/** Farolete já aceso: dá para descansar, melhorar e viajar. */
		get noDescanso() {
			return this.aceso && !this.emLuta && Math.hypot(this.f.x - this.def.farolete.x, this.f.y - this.def.farolete.y) < 34;
		}
		get pertoDaPagina() {
			return !this.lida && Math.hypot(this.f.x - this.def.pagina.x, this.f.y - this.def.pagina.y - 4) < 24;
		}
		get emLuta() {
			return this.moreiasVivas.length > 0 || this.vivos.some((r) => r.estado !== "parado") || this.bichosVivos.some((q) => q.estado !== "parado");
		}
		get alvos() {
			return [...super.alvos, ...this.bichosVivos.filter((q) => q.estado !== "presa" && q.alto < 22 && !(submersa(q.tipo) && q.estado === "parado"))];
		}
		passo(e, dt) {
			if (this.entrou) return;
			const gelado = this.congela > 0, f = this.f, D = this.def;
			this.leve = !!e.devagar;
			super.passo(e, dt);
			this.cam += (this.alvoCam() - this.cam) * (1 - Math.exp(-RUA.suave * dt));
			if (!gelado) {
				for (const q of this.bichos) this.bicho(q, dt);
				this.caem(dt);
			}
			if (f.estado === "morto") return;
			if (this.pegando && (this.pegando.t += dt) > 1.2) this.pegando = null;
			if (this.aviso && (this.aviso.t += dt) > 2.6) this.aviso = null;
			const pr = this.premioPerto;
			if (e.abrir && f.estado === "livre") {
				if (pr) this.pega(pr);
				else if (this.pertoDoFarolete) {
					this.aceso = true;
					f.chama = FAROLEIRO.chama;
					f.recuperavel = 0;
					f.frascos = Math.max(f.frascos, 2 + this.mochila.nivel.cinto);
					if (!this.mochila.farois.includes(D.id)) this.mochila.farois.push(D.id);
					this.msg = "Farolete aceso. Se a sua chama apagar, você volta daqui.";
					this.som("querosene", D.farolete.x, D.farolete.y);
					this.som("achado");
				} else if (this.trancado) {
					this.msg = "Cofre de capitão. A chave está com alguém deste bairro.";
					this.som("ouviu");
				} else if (this.sopro) {
					this.coberta = true;
					this.msg = "Você cobriu a lanterna. No escuro, o nicho apareceu.";
					this.som("ouviu");
				} else if (this.pertoDaPagina) {
					this.lida = true;
					this.mochila.paginas.push(D.id);
					this.msg = D.pagina.texto;
					this.som("achado");
				}
			}
			this.golpeiaTrava();
			const tv = this.travas.find((q) => !q.aberta && !this.avisadas.has(q.id) && Math.abs(f.x - q.x) < 40);
			if (tv) {
				this.avisadas.add(tv.id);
				this.msg = tv.pista;
			}
			const l = this.qualLugar();
			if (l > this.lugar) {
				this.lugar = l;
				this.msg = D.lugares[l][1];
			}
			const nicho = this.pontos.find((p) => p.tipo === "nicho" && !p.aberta), longe = nicho ? Math.abs(f.x - nicho.x) : 1e400;
			if (this.coberta && (longe > 56 || f.estado === "dor")) {
				this.coberta = false;
				this.som("querosene");
			}
			this.encontros();
			if (longe > 130) this.soprou = false;
			else if (!this.soprou && longe < 60 && !this.emLuta && !this.visivel(nicho)) {
				this.soprou = true;
				this.msg = "A parede sopra frio. Há algo aqui que só aparece no escuro: cubra a lanterna.";
				this.som("vento", nicho.x, nicho.y);
			}
			if (!(Math.abs(f.x - D.porta) < 17 && f.y < D.sala.y0 + 5)) this.avisou = false;
			else if (this.portaAberta) {
				this.entrou = true;
				this.venceu = true;
				this.msg = `${D.abriu} ${CONTRA[CHEFE_DE[D.id]].pista}`;
				this.som("arca");
			} else if (!this.avisou) {
				this.avisou = true;
				this.msg = D.fechada;
				this.som("ouviu");
			}
		}
		ondas() {}
		encontros() {}
		acorda() {
			for (const r of this.redeiros) if (r.estado === "parado" && Math.abs(r.x - this.f.x) < 290) r.estado = "persegue";
			for (const q of this.bichos) if (q.estado === "parado" && Math.abs(q.x - this.f.x) < 170) {
				q.estado = "persegue";
				q.t = 0;
			}
		}
		vai(q, s) {
			q.estado = s;
			q.t = 0;
		}
		/** Nem todos atacam ao mesmo tempo. */
		vez(q) {
			const ativos = this.bichos.filter((o) => o !== q && (o.estado === "prepara" || o.estado === "golpe"));
			return ativos.length < 2 && !ativos.some((o) => o.tipo === q.tipo && BICHOS[o.tipo].modo !== "perto");
		}
		bicho(q, dt) {
			const f = this.f, S = BICHOS[q.tipo], dx = f.x - q.x, dy = f.y - q.y, d = Math.hypot(dx, dy) || 1;
			q.t += dt;
			q.flash -= dt;
			q.espera -= dt;
			q.impacto = Math.max(0, q.impacto - 7 * dt);
			if (q.estado === "morto") {
				if (ehMini(q.tipo) && !q.acertou && q.t >= 2.6) this.deixaPeca(q);
				return;
			}
			if (f.estado === "morto") {
				if (q.estado === "presa") this.vai(q, "volta");
				return;
			}
			if (q.puxado > 0) {
				q.puxado -= dt;
				if (Math.abs(dx) > 24) q.x += q.dirPuxao * 230 * dt;
			}
			switch (q.estado) {
				case "parado":
					if (!(submersa(q.tipo) ? d < 20 + (q.tipo === "enguia" ? 20 : 0) || d < S.visao && (f.andando && !this.leve || f.estado === "ataque" || f.estado === "esquiva") : d < S.visao * this.ef.visto)) break;
					q.lado = dx > 0 ? 1 : -1;
					if (submersa(q.tipo)) {
						this.som("agua", q.x, q.y);
						q.acertou = false;
						this.vai(q, "prepara");
					} else {
						this.som("aviso", q.x, q.y);
						this.vai(q, "persegue");
					}
					if (ehMini(q.tipo)) {
						this.msg = `${MINI[q.tipo].nome} barra o caminho.`;
						this.som("rugido", q.x, q.y);
					}
					break;
				case "persegue":
					this.caca(q, dx, dy, d, dt);
					break;
				case "prepara":
					if (q.t < S.prepara) break;
					q.dx = dx / d;
					q.dy = dy / d;
					q.acertou = false;
					if (S.modo !== "perto") q.lado = dx > 0 ? 1 : -1;
					this.vai(q, "golpe");
					if (S.modo === "investe") this.som("mordida", q.x, q.y);
					else if (S.modo === "voa") this.som("vento", q.x, q.y);
					break;
				case "golpe":
					this.golpeia(q, dx, dy, dt);
					break;
				case "volta":
					if (q.t >= S.volta) {
						q.espera = S.espera;
						q.n = 0;
						this.vai(q, "persegue");
					}
					break;
				case "presa":
					q.x = f.x;
					q.y = f.y + 1;
					f.chama = Math.max(1, f.chama - S.dano * dt);
					if (f.estado === "esquiva") {
						q.x -= f.dx * 16;
						this.vai(q, "volta");
					}
					break;
				case "atordoado": if (q.t >= REDEIRO.atordoado) this.vai(q, "persegue");
			}
			if (q.tipo === "ave") {
				const alvo = q.estado === "persegue" || q.estado === "prepara" || q.estado === "parado" ? 44 : q.estado === "golpe" ? q.t < S.ativo * .45 ? 44 * (1 - q.t / (S.ativo * .45)) : 4 : 3;
				q.alto += limita(alvo - q.alto, -160 * dt, 70 * dt);
			}
			this.prende(q);
		}
		caca(q, dx, dy, d, dt) {
			const S = BICHOS[q.tipo], f = this.f, longe = Math.abs(dx), pronto = q.espera <= 0 && this.vez(q);
			const anda = (tx, ty, v = S.passo) => {
				const x = tx - q.x, y = ty - q.y, n = Math.hypot(x, y);
				if (n > 2) {
					const k = Math.min(v, n * 5) * dt;
					q.x += x / n * k;
					q.y += y / n * k * .85;
				}
			};
			const prepara = () => {
				this.som("aviso", q.x, q.y);
				this.vai(q, "prepara");
			};
			if (this.chamariz && q.alto < 10) {
				q.lado = this.chamariz.x > q.x ? 1 : -1;
				return anda(this.chamariz.x - q.lado * 12, this.chamariz.y);
			}
			q.lado = dx > 0 ? 1 : -1;
			if (S.modo === "perto") {
				if (longe < S.alcance - 5 && Math.abs(dy) < 11) {
					if (pronto) prepara();
					return;
				}
				anda(f.x - q.lado * 20, f.y);
				if (submersa(q.tipo) && d > (q.tipo === "enguia" ? 70 : 230)) {
					this.vai(q, "parado");
					this.som("agua", q.x, q.y);
				}
			} else if (S.modo === "investe") {
				if (pronto && longe < S.alcance && Math.abs(dy) < 10) return prepara();
				const quer = pronto ? S.alcance * .55 : S.alcance * .85;
				anda(f.x - q.lado * quer, pronto ? f.y : f.y + Math.sin(this.tempoDe(q)) * 22, longe < quer ? S.passo * .4 : S.passo);
			} else if (S.modo === "longe") {
				if (pronto && d < S.alcance + 45) return prepara();
				if (d < S.alcance - 30) anda(q.x - q.lado * 40, q.y - Math.sign(dy || 1) * 12);
				else if (d > S.alcance + 25) anda(f.x, f.y);
			} else {
				q.volteio += dt * 1.1;
				if (pronto && longe > 45 && longe < S.alcance && Math.abs(dy) < 9) return prepara();
				anda(pronto ? f.x - q.lado * 75 : f.x + Math.cos(q.volteio) * 90, pronto ? f.y : f.y + Math.sin(q.volteio) * 26);
			}
		}
		tempoDe(q) {
			return q.volteio + q.t * 1.6;
		}
		golpeia(q, dx, dy, dt) {
			const S = BICHOS[q.tipo], f = this.f;
			if (S.modo === "perto") {
				const frente = dx * q.lado;
				if (!q.acertou && !(ehMini(q.tipo) && q.t < .12) && frente > -8 && frente < S.alcance && Math.abs(dy) < 14 && !this.invencivel) {
					q.acertou = true;
					this.apanha(S.dano, q.lado);
					this.espeta(q);
				}
			} else if (q.tipo === "lampadeiro") {
				if (!q.acertou) {
					q.acertou = true;
					this.marca("fogo", f.x, f.y, {
						x: q.x + q.lado * 18,
						y: q.y - 38
					});
					this.som("lente", q.x, q.y);
				}
			} else if (q.tipo === "calafate") {
				if (!q.acertou) {
					q.acertou = true;
					this.marca("piche", f.x, f.y, {
						x: q.x + q.lado * 10,
						y: q.y - 20
					});
					this.som("jato", q.x, q.y);
				}
			} else if (q.tipo === "arpoador" || q.tipo === "espantalho") {
				const frente = dx * q.lado;
				if (!q.acertou) {
					q.acertou = true;
					q.n = 0;
					this.som(q.tipo === "arpoador" ? "corrente" : "vento", q.x, q.y);
					if (frente > 0 && frente < S.alcance && Math.abs(dy) < 12 && !this.invencivel) {
						q.n = 1;
						this.apanha(S.dano, q.lado);
					}
				}
				if (q.n === 1 && q.tipo === "arpoador" && frente > 26) f.x -= q.lado * Math.min(frente - 26, 240 * dt);
			} else if (q.tipo === "devoto") {
				if (q.n < 3 && q.t >= q.n * .4) {
					q.n++;
					this.marca("tentaculo", f.x, f.y, q);
					this.som("ouviu", f.x, f.y);
				}
			} else {
				q.x += q.dx * S.vel * dt;
				q.y += q.dy * S.vel * dt;
				if (!q.acertou && !this.invencivel && q.alto < 18 && Math.abs(f.x - q.x) < 12 + q.raio && Math.abs(f.y - q.y) < 11) {
					q.acertou = true;
					if (q.tipo === "sanguessuga") {
						this.som("mordida", q.x, q.y);
						this.msg = "Uma sanguessuga grudou em você. A esquiva a arranca.";
						return this.vai(q, "presa");
					}
					this.apanha(S.dano, q.lado);
					this.espeta(q);
				}
			}
			if (this.morreu(q) || q.t < S.ativo) return;
			if (q.tipo === "cria" && q.n < 1 && !q.acertou) {
				q.n++;
				q.lado = dx > 0 ? 1 : -1;
				this.vai(q, "prepara");
				q.t = S.prepara * .45;
				return;
			}
			this.vai(q, "volta");
		}
		morreu(q) {
			return q.estado === "morto";
		}
		marca(tipo, x, y, de) {
			this.marcas.push({
				tipo,
				x,
				y,
				t: 0,
				caiu: false,
				de: {
					x: de.x,
					y: de.y
				}
			});
		}
		caem(dt) {
			for (const m of this.marcas) {
				const M = MARCAS[m.tipo];
				m.t += dt;
				if (m.caiu || m.t < M.cai) continue;
				m.caiu = true;
				this.som(m.tipo === "fogo" ? "clarao" : m.tipo === "sal" ? "cristal" : "estaca", m.x, m.y);
				this.tremor = Math.max(this.tremor, 2);
				if (!this.invencivel && Math.hypot(this.f.x - m.x, (this.f.y - m.y) * 1.8) < M.raio) this.apanha(M.dano, this.f.x > m.x ? 1 : -1);
			}
			this.marcas = this.marcas.filter((m) => m.t < MARCAS[m.tipo].cai + SOBRA);
		}
		fere(r, dano, impacto, revide = 1) {
			const q = r;
			if (q.tipo === "caranguejo" && Math.sign(q.x - this.f.x) !== q.lado && q.estado !== "volta" && q.estado !== "atordoado") {
				dano *= CASCO;
				if (!this.sabeCasco) {
					this.sabeCasco = true;
					this.msg = "O casco segura golpes de frente. Acerte pelas costas, ou logo depois da investida.";
				}
			}
			super.fere(r, dano, impacto, revide);
		}
		sangue(r) {
			return "tipo" in r ? MATERIA[r.tipo] : super.sangue(r);
		}
		reage(r, impacto) {
			if (!("tipo" in r)) return super.reage(r, impacto);
			const q = r, S = BICHOS[q.tipo];
			if (q.estado === "morto") return;
			if (q.estado === "prepara") q.impacto += impacto * .6;
			if (q.estado === "parado") this.vai(q, "persegue");
			if (q.vida <= 0) {
				this.vai(q, "morto");
				this.som("caiu", q.x, q.y, { mat: this.sangue(q) });
				q.acertou = false;
				this.larga(DEIXA[q.tipo]);
				this.sobra(q);
				if (ehMini(q.tipo)) {
					this.msg = `${MINI[q.tipo].nome} caiu.`;
					this.tremor = Math.max(this.tremor, 4);
				}
				if (q.tipo === "salgado") this.marca("sal", q.x, q.y, q);
				if (q.deixa) this.frascos.push({
					x: limita(q.x, this.sala.x0 + 8, this.sala.x1 - 8),
					y: q.y
				});
				if (q.guarda && this.portaAberta) this.msg = "O caminho está livre.";
			} else if (q.impacto >= S.equilibrio) {
				q.impacto = 0;
				this.vai(q, "atordoado");
			}
		}
		/** Terminada a morte, o mini-chefe deixa a sua peça no chão; quem já a pegou não ganha outra. */
		deixaPeca(q) {
			if (!ehMini(q.tipo)) return;
			q.acertou = true;
			const id = `${this.def.id}-mini`;
			if (this.mochila.pegou.includes(id)) return;
			this.premios.push({
				x: q.x,
				y: q.y,
				item: MINI[q.tipo].deixa,
				qtd: 1,
				de: id
			});
			this.som("achado", q.x, q.y);
			this.msg = `Ficou no chão: ${AMULETOS[MINI[q.tipo].deixa].nome}.`;
		}
		/** De vez em quando cai também algo para o cinto; a chave cai sempre de quem a leva. */
		sobra(q) {
			if (q.chave) {
				this.temChave = true;
				this.msg = "Ele levava a chave de um cofre.";
				this.som("achado");
				return;
			}
			const i = this.bichos.indexOf(q), c = [
				"grosso",
				"atadura",
				"sino",
				"sinal"
			];
			if (i % 3 === 0) {
				const k = c[i / 3 % 4];
				this.mochila.cinto[k]++;
				this.msg = `Caiu dele: ${{
					grosso: "punhado de sal",
					atadura: "atadura",
					sino: "sino de mão",
					sinal: "foguete de sinal"
				}[k]}.`;
			}
		}
		usaCinto() {
			const antes = this.sinal;
			super.usaCinto();
			if (this.mochila.usa === "atadura") {
				for (const q of this.bichos) if (q.estado === "presa") this.vai(q, "volta");
			}
			if (this.sinal > antes) {
				for (const q of this.bichosVivos) if (Math.abs(q.x - this.f.x) < 180 && (q.tipo === "ave" || submersa(q.tipo))) {
					q.alto = Math.min(q.alto, 20);
					this.atordoa(q);
				}
			}
		}
		separa() {
			super.separa();
			const v = this.bichosVivos.filter((q) => q.estado !== "parado" && q.estado !== "presa" && q.alto < 10);
			for (let i = 0; i < v.length; i++) for (let j = i + 1; j < v.length; j++) {
				if (Math.abs(v[i].x - v[j].x) >= 22 || Math.abs(v[i].y - v[j].y) >= 9) continue;
				const s = v[i].y <= v[j].y ? .4 : -.4;
				v[i].y -= s;
				v[j].y += s;
			}
		}
	};
	// src/jogo/rua.ts
	var RuaDoPorto = class extends Bairro {
		doLodo = false;
		chaveiro;
		constructor(noFarolete = false) {
			super("rua", noFarolete);
			this.redeiros = RUA.redeiros.filter(([x]) => !noFarolete || x > RUA.farolete.x).map(([x, y]) => this.novoRedeiro(x, y));
			this.chaveiro = this.redeiros.at(-2);
		}
		reage(r, impacto) {
			super.reage(r, impacto);
			if (r === this.chaveiro && r.vida <= 0 && !this.temChave) {
				this.temChave = true;
				this.msg = "O Redeiro levava a chave de um cofre.";
				this.som("achado");
			}
		}
		encontros() {
			const f = this.f;
			if (this.doLodo || f.x <= RUA.moreias) return;
			this.doLodo = true;
			this.moreias = [this.novaMoreia(Math.max(RUA.sala.x0, f.x - 170), 112, Math.PI, 2.6), this.novaMoreia(f.x + 170, 160, 0, 1.4)];
			this.msg = "Moreias subiram pela mureta. Elas temem a luz forte: com a chama baixa, perdem o medo.";
			this.som("aviso");
		}
	};
	// src/desenhoPassagens.ts
	/** Onde o faroleiro sai de cada chefe, e o ponto até onde ele anda. */
	const SAIDAS = [
		{
			tipo: Arena,
			p: {
				x: 250,
				y: 132,
				d: 1,
				f: (_t, k) => alcapao(k),
				luz: [
					250,
					132,
					56,
					.6
				]
			},
			alvo: {
				x: 246,
				y: 130
			}
		},
		{
			tipo: CemiterioDeNavios,
			p: {
				x: 244,
				y: 100,
				d: 90,
				f: (t) => romboAgua(t),
				luz: [
					244,
					80,
					46,
					.5
				]
			},
			alvo: {
				x: 244,
				y: 96
			}
		},
		{
			tipo: Cisterna,
			p: {
				x: 160,
				y: 98,
				d: 90,
				f: (t) => bocaDoCano(t),
				luz: [
					160,
					76,
					60,
					.7
				]
			},
			alvo: {
				x: 160,
				y: 96
			}
		},
		{
			tipo: Salina,
			p: {
				x: 278,
				y: 130,
				d: 2,
				f: (t) => trilhaDeSal(t)
			},
			alvo: {
				x: 300,
				y: 140
			}
		}
	];
	/** A outra ponta, no começo de cada bairro, e onde o faroleiro aparece. */
	const ENTRADAS = {
		doca: {
			x: 170,
			y: 100,
			d: 1,
			f: () => escadaDaCripta,
			luz: [
				134,
				40,
				40,
				.6
			],
			chega: 190
		},
		aqueduto: {
			x: 150,
			y: 98,
			d: 1,
			f: (t) => cascoNaParede(t),
			luz: [
				150,
				70,
				40,
				.4
			],
			chega: 150
		},
		estrada: {
			x: 40,
			y: 100,
			d: 1,
			f: (t) => canoNaDuna(t),
			chega: 46
		},
		fundo: {
			x: 20,
			y: 100,
			d: 1,
			f: () => encosta,
			chega: 36
		}
	};
	const abriu = /* @__PURE__ */ new WeakMap();
	function saidaDe(w) {
		return SAIDAS.find((s) => w instanceof s.tipo);
	}
	function desenhaPassagens(w, b, coisas, luzes, t) {
		const poe = (p, k) => {
			coisas.push([p.d, () => b.spr(p.x, p.y, p.f(t, k), { grande: true })]);
			if (p.luz) luzes.push(p.luz);
		};
		if (w instanceof Bairro && !(w instanceof RuaDoPorto)) {
			const e = ENTRADAS[w.def.id];
			if (e && w.cam < e.x + 80) poe(e, 1);
			return;
		}
		const s = saidaDe(w);
		if (!s || !w.pegou) return;
		if (!abriu.has(w)) abriu.set(w, t);
		poe(s.p, Math.min(1, (t - abriu.get(w)) / 1.6));
	}
	// src/musica.ts
	const FRIGIO = [
		0,
		1,
		3,
		5,
		7,
		8,
		10
	];
	const HARM = [
		0,
		2,
		3,
		5,
		7,
		8,
		11
	];
	const FRIGDOM = [
		0,
		1,
		4,
		5,
		7,
		8,
		10
	];
	const LOCRIO = [
		0,
		1,
		3,
		5,
		6,
		8,
		10
	];
	/** O tema do jogo: volta na abertura e na rua, sempre no modo frígio, que soa como lamento. */
	const JONIO = [
		0,
		2,
		4,
		5,
		7,
		9,
		11
	];
	const TEMA = "4 _ _ 3 _ _ 1 _ _ _ _ _ 0 _ _ 1 _ _ 3 _ _ _ _ _ 4 _ _ 5 _ _ 4 _ _ 1 _ _ 0 _ _ _ _ _ _ _ _ . . .";
	const DRONE = "0 _ _ _ _ _ _ _ _ _ _ _ _ _ _ _";
	const FAIXAS$1 = {
		0: {
			nome: "Abertura: o farol",
			raiz: 38,
			modo: FRIGIO,
			passo: .3,
			compasso: 16,
			acordes: [
				0,
				1,
				0,
				4
			],
			eco: .8,
			camadas: [
				{
					inst: "drone",
					vol: .06,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "piano",
					vol: .08,
					notas: TEMA,
					oitava: 2
				},
				{
					inst: "agudo",
					vol: .025,
					notas: ". . . . . . . . 11 _ _ _ _ _ _ _ . . . . . . . . . . . . . . . .",
					oitava: 2
				},
				{
					inst: "sinoGrave",
					vol: .06,
					ritmo: "x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "sussurro",
					vol: .05,
					ritmo: ". . . . . . . . . . . . x . . . . . . . . . . . . . . . . x . ."
				}
			]
		},
		/** Créditos: o mesmo tema, agora em modo maior, devagar, sobre o mar calmo. */
		11: {
			nome: "Créditos: o mar calmo",
			raiz: 43,
			modo: JONIO,
			passo: .34,
			compasso: 16,
			acordes: [
				0,
				5,
				3,
				4
			],
			eco: .9,
			camadas: [
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "piano",
					vol: .08,
					notas: TEMA,
					oitava: 1
				},
				{
					inst: "baixo",
					vol: .06,
					notas: "0 _ _ _ _ _ _ _ 4 _ _ _ _ _ _ _",
					acorde: true,
					oitava: -1
				},
				{
					inst: "agudo",
					vol: .025,
					notas: ". . . . . . . . . . . . 7 _ _ _ . . . . . . . . . . . . 9 _ _ _",
					oitava: 2
				},
				{
					inst: "sinoGrave",
					vol: .04,
					ritmo: "x . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . ."
				}
			]
		},
		/** Depois dos créditos: grave, lento, um coração enorme batendo lá embaixo. */
		12: {
			nome: "Depois dos créditos: o que dorme",
			raiz: 33,
			modo: LOCRIO,
			passo: .4,
			compasso: 16,
			acordes: [0, 1],
			eco: 1,
			camadas: [
				{
					inst: "drone",
					vol: .07,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rumor",
					vol: .09,
					ritmo: "x . . . . . . . . . . . . . . ."
				},
				{
					inst: "taiko",
					vol: .22,
					ritmo: "X . x . . . . . X . x . . . . ."
				},
				{
					inst: "coroU",
					vol: .045,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "baleia",
					vol: .06,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . ."
				},
				{
					inst: "sussurro",
					vol: .05,
					ritmo: ". . . . . . x . . . . . . . . . . . . . . . . . . . . . . x . ."
				}
			]
		},
		1: {
			nome: "Rua do porto",
			raiz: 40,
			modo: FRIGIO,
			passo: .26,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0
			],
			eco: .6,
			camadas: [
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "piano",
					vol: .06,
					notas: TEMA,
					oitava: 1
				},
				{
					inst: "rangido",
					vol: .05,
					ritmo: ". . . . . . x . . . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "sussurro",
					vol: .04,
					ritmo: ". . . . . . . . . . . . . . . . . . . . x . . . . . . . . . . ."
				},
				{
					inst: "baixo",
					vol: .08,
					notas: "0 _ _ _ . . . . . . . . . . . .",
					acorde: true,
					oitava: -1
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: "4 _ _ _ _ _ _ _ . . . . . . . .",
					oitava: 2
				},
				{
					inst: "taiko",
					vol: .3,
					nivel: 1,
					ritmo: "X . . . . . . . X . . x . . . ."
				}
			],
			tensa: { passo: .2 }
		},
		7: {
			nome: "Doca seca",
			raiz: 40,
			modo: FRIGIO,
			passo: .22,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0,
				0,
				4,
				1,
				0
			],
			eco: .6,
			camadas: [
				{
					inst: "drone",
					vol: .06,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rangido",
					vol: .06,
					ritmo: "x . . . . . . . . . . . x . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "cordas",
					vol: .05,
					notas: "0 _ _ _ 1 _ _ _ 0 _ _ _ . . . . 3 _ _ 1 _ _ 0 _ _ _ _ _ . . . . . . . .",
					oitava: 0
				},
				{
					inst: "sinoGrave",
					vol: .05,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . ."
				},
				{
					inst: "taiko",
					vol: .32,
					nivel: 1,
					ritmo: "X . . . . . . . X . . x . . . ."
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					acorde: true
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: ". . . . . . . . 8 _ _ _ _ _ _ _",
					oitava: 1
				}
			],
			tensa: { passo: .17 }
		},
		8: {
			nome: "Aqueduto",
			raiz: 43,
			modo: HARM,
			passo: .24,
			compasso: 16,
			acordes: [
				0,
				5,
				0,
				4
			],
			eco: .85,
			camadas: [
				{
					inst: "caixinha",
					vol: .05,
					notas: "4 . . 3 . . 2 . . 1 . . 0 . . . 6 . . 5 . . 4 . . . . . . . . .",
					oitava: 2
				},
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "gota",
					vol: .06,
					ritmo: ". . . x . . . . . . x . . . . . . x . . . . . . . . . . . x . ."
				},
				{
					inst: "sussurro",
					vol: .04,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . ."
				},
				{
					inst: "cordas",
					vol: .05,
					nivel: 1,
					notas: "0 . 0 . 1 . 0 . 0 . 0 . 4 . 1 .",
					acorde: true,
					oitava: -1
				},
				{
					inst: "bumbo",
					vol: .28,
					nivel: 1,
					ritmo: "X . . X . . . . . . . . . . . ."
				}
			],
			tensa: {
				modo: LOCRIO,
				passo: .19
			}
		},
		9: {
			nome: "Estrada do sal",
			raiz: 40,
			modo: FRIGDOM,
			passo: .24,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0,
				6,
				1,
				0,
				0
			],
			eco: .7,
			camadas: [
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "coroU",
					vol: .05,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _ 0 _ _ _ _ _ _ _ 6 _ _ _ 5 _ _ _",
					oitava: 0
				},
				{
					inst: "alaude",
					vol: .06,
					notas: "0 . . 1 . . . . 2 . 1 . . . . . . . . . . . . . 4 . 3 . 1 . . .",
					oitava: 1
				},
				{
					inst: "sussurro",
					vol: .05,
					ritmo: ". . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "grito",
					vol: .03,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . . ."
				},
				{
					inst: "madeira",
					vol: .08,
					nivel: 1,
					ritmo: "X . . x . . . . X . . . . x . ."
				},
				{
					inst: "taiko",
					vol: .3,
					nivel: 1,
					ritmo: "X . . . . . . . X . . . . . . ."
				}
			],
			tensa: { passo: .19 }
		},
		10: {
			nome: "Fundo do mar",
			raiz: 40,
			modo: LOCRIO,
			passo: .3,
			compasso: 16,
			acordes: [
				0,
				0,
				4,
				1
			],
			eco: .9,
			camadas: [
				{
					inst: "drone",
					vol: .07,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rumor",
					vol: .08,
					ritmo: "x . . . . . . . . . . . . . . ."
				},
				{
					inst: "baleia",
					vol: .05,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . x . . . . . . . . ."
				},
				{
					inst: "sinoGrave",
					vol: .05,
					ritmo: ". . . . . . . . x . . . . . . . . . . . . . . . . . . . . . . ."
				},
				{
					inst: "agudo",
					vol: .025,
					notas: ". . . . 4 _ _ _ _ _ _ _ . . . . . . . . . . . . . . . . . . . .",
					oitava: 2
				},
				{
					inst: "bumbo",
					vol: .25,
					nivel: 1,
					ritmo: "X . . x . . . . . . . . . . . ."
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				}
			],
			tensa: { passo: .24 }
		},
		2: {
			nome: "A Sineira",
			raiz: 40,
			modo: FRIGIO,
			passo: .18,
			compasso: 16,
			acordes: [
				0,
				1,
				0,
				4
			],
			eco: .85,
			camadas: [
				{
					inst: "orgao",
					vol: .045,
					ate: 0,
					notas: DRONE,
					acorde: true,
					triade: true,
					oitava: -1
				},
				{
					inst: "orgaoSujo",
					vol: .04,
					nivel: 1,
					notas: DRONE,
					acorde: true,
					triade: true,
					oitava: -1
				},
				{
					inst: "drone",
					vol: .04,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "sinoGrave",
					vol: .07,
					ritmo: "x . . . . . . . . . . . . . . . x . . . . . . . . . . . . . . ."
				},
				{
					inst: "coro",
					vol: .045,
					notas: "0 _ _ _ _ _ _ _ 1 _ _ _ 0 _ _ _ 4 _ _ _ _ _ _ _ 3 _ _ _ 1 _ _ _",
					oitava: 0
				},
				{
					inst: "taiko",
					vol: .3,
					ritmo: "X . . . . . . . x . . . . . . ."
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: "8 _ _ _ _ _ _ _ 7 _ _ _ _ _ _ _",
					oitava: 2
				},
				{
					inst: "caixa",
					vol: .07,
					nivel: 1,
					ritmo: ". . . . x . . . . . . x . . x ."
				},
				{
					inst: "bumbo",
					vol: .25,
					nivel: 1,
					ritmo: "X . . X . . . . X . . X . . . ."
				},
				{
					inst: "grito",
					vol: .03,
					nivel: 1,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x ."
				}
			],
			tensa: {
				modo: LOCRIO,
				passo: .15
			}
		},
		3: {
			nome: "O Naufragador",
			raiz: 40,
			modo: HARM,
			passo: .17,
			compasso: 16,
			acordes: [
				0,
				0,
				5,
				4
			],
			eco: .7,
			camadas: [
				{
					inst: "coroO",
					vol: .055,
					notas: "0 _ _ _ _ _ 1 _ 0 _ _ _ _ _ _ _ 4 _ _ _ 3 _ 1 _ 0 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "drone",
					vol: .05,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rangido",
					vol: .06,
					ritmo: ". . . . . . . . x . . . . . . . . . . . . . . . . . . . x . . ."
				},
				{
					inst: "baixo",
					vol: .09,
					notas: "0 _ . . . . 0 _ . . . . 1 _ 0 _",
					acorde: true,
					oitava: -1
				},
				{
					inst: "taiko",
					vol: .32,
					ritmo: "X . . . . . X . . . . . . . . ."
				},
				{
					inst: "metal",
					vol: .045,
					nivel: 1,
					notas: "0 _ _ . 0 _ . . 1 _ _ _ 0 _ . . 4 _ _ . 4 _ . . 5 _ _ _ 4 _ . .",
					oitava: 0
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: DRONE,
					acorde: true,
					triade: true
				},
				{
					inst: "caixa",
					vol: .07,
					nivel: 1,
					ritmo: ". . x . . . x . . . x . x . x ."
				}
			],
			tensa: { passo: .14 }
		},
		4: {
			nome: "O Aguadeiro",
			raiz: 41,
			modo: FRIGDOM,
			passo: .19,
			compasso: 7,
			acordes: [
				0,
				0,
				1,
				0,
				6,
				1
			],
			eco: .8,
			camadas: [
				{
					inst: "metal",
					vol: .05,
					notas: "0 _ 0 1 _ 0 .",
					acorde: true,
					oitava: -1
				},
				{
					inst: "drone",
					vol: .05,
					notas: "0 _ _ _ _ _ _",
					acorde: true
				},
				{
					inst: "gota",
					vol: .06,
					ritmo: ". x . . . . . . . . x . . ."
				},
				{
					inst: "bumbo",
					vol: .3,
					ritmo: "X . . X . x ."
				},
				{
					inst: "coroU",
					vol: .045,
					notas: "1 _ _ _ _ _ _ 0 _ _ _ _ _ _ 1 _ _ _ _ _ _ 4 _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "cordas",
					vol: .045,
					nivel: 1,
					notas: "0 0 1 0 0 4 1",
					acorde: true,
					oitava: 1
				},
				{
					inst: "caixa",
					vol: .07,
					nivel: 1,
					ritmo: ". . x . x . x"
				},
				{
					inst: "sussurro",
					vol: .05,
					nivel: 1,
					ritmo: "x . . . . . . . . . . . . ."
				}
			],
			tensa: { passo: .155 }
		},
		5: {
			nome: "A Viúva do Sal",
			raiz: 40,
			modo: HARM,
			passo: .24,
			compasso: 16,
			acordes: [
				0,
				5,
				3,
				4
			],
			eco: .8,
			camadas: [
				{
					inst: "voz",
					vol: .065,
					notas: "4 _ _ _ 5 _ 4 _ 3 _ _ _ 1 _ _ _ 2 _ 1 _ 0 _ _ _ _ _ _ _ . . . . 7 _ _ _ 6 _ 5 _ 4 _ _ _ 1 _ _ _ 0 _ _ _ _ _ _ _ _ _ _ _ . . . .",
					oitava: 1
				},
				{
					inst: "caixinha",
					vol: .04,
					notas: "0 . . 2 . . 4 . . 2 . . 0 . . .",
					acorde: true,
					oitava: 2
				},
				{
					inst: "drone",
					vol: .045,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "cordas",
					vol: .04,
					notas: DRONE,
					acorde: true,
					triade: true,
					oitava: -1
				},
				{
					inst: "madeira",
					vol: .08,
					nivel: 1,
					ritmo: "X . . x . . x . X . . x . . . ."
				},
				{
					inst: "taiko",
					vol: .28,
					nivel: 1,
					ritmo: "X . . . . . . . . . X . . . . ."
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 1,
					notas: "11 _ _ _ _ _ _ _ . . . . . . . .",
					oitava: 1
				},
				{
					inst: "grito",
					vol: .03,
					nivel: 1,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . . x . . . . ."
				}
			],
			tensa: {
				modo: FRIGIO,
				passo: .2
			}
		},
		6: {
			nome: "Cthulhu",
			raiz: 40,
			modo: LOCRIO,
			passo: .16,
			compasso: 16,
			acordes: [
				0,
				0,
				1,
				0,
				4,
				4,
				1,
				0
			],
			eco: .85,
			camadas: [
				{
					inst: "drone",
					vol: .07,
					notas: DRONE,
					acorde: true
				},
				{
					inst: "rumor",
					vol: .08,
					ritmo: "x . . . . . . . . . . . . . . ."
				},
				{
					inst: "coroU",
					vol: .06,
					notas: "0 _ _ _ _ _ _ _ 0 _ _ _ 1 _ _ _ 0 _ _ _ _ _ _ _ 4 _ _ _ 3 _ _ _",
					oitava: -1
				},
				{
					inst: "taiko",
					vol: .34,
					ritmo: "X . . . . . . . X . . . . . x ."
				},
				{
					inst: "baixo",
					vol: .09,
					notas: "0 _ _ 0 _ _ 0 _ 0 _ _ 0 _ _ 1 _",
					acorde: true,
					oitava: -1
				},
				{
					inst: "tremolo",
					vol: .05,
					nivel: 1,
					notas: DRONE,
					acorde: true,
					triade: true
				},
				{
					inst: "metal",
					vol: .045,
					nivel: 1,
					notas: "0 _ _ . 0 _ _ . 1 _ _ _ 0 _ . .",
					acorde: true
				},
				{
					inst: "bumbo",
					vol: .28,
					nivel: 1,
					ritmo: "X . . . X . . . X . . . X . X ."
				},
				{
					inst: "coro",
					vol: .05,
					nivel: 2,
					notas: "7 _ _ _ 8 _ _ _ 7 _ _ _ 4 _ _ _ 5 _ _ _ 4 _ _ _ 1 _ _ _ _ _ _ _",
					oitava: 0
				},
				{
					inst: "caixa",
					vol: .08,
					nivel: 2,
					ritmo: "x . x x . x x . x . x x . x x x"
				},
				{
					inst: "agudo",
					vol: .03,
					nivel: 2,
					notas: "11 _ _ _ _ _ _ _ 12 _ _ _ _ _ _ _",
					oitava: 2
				},
				{
					inst: "grito",
					vol: .03,
					nivel: 2,
					ritmo: ". . . . . . . . . . . . . . . . . . . . . . . . x . . . . . . ."
				}
			],
			tensa: { passo: .135 }
		}
	};
	const hz = (m) => 440 * 2 ** ((m - 69) / 12);
	const fichas = (s) => s.trim().split(/\s+/);
	var Musica = class {
		ac;
		saida;
		eco;
		ruido;
		faixa = null;
		id = -99;
		passo = 0;
		proxima = 0;
		bus = null;
		tensao = 0;
		sujo;
		constructor(ac, saida, eco, ruido) {
			this.ac = ac;
			this.saida = saida;
			this.eco = eco;
			this.ruido = ruido;
			this.sujo = ac.createWaveShaper();
			const c = /* @__PURE__ */ new Float32Array(1024);
			for (let i = 0; i < 1024; i++) {
				const x = i / 512 - 1;
				c[i] = Math.tanh(x * 4);
			}
			this.sujo.curve = c;
		}
		/** Chamada a cada quadro. id: faixa; tensao: 0 calma, 1 tensa, 2 desespero, -1 só o fundo. */
		toca(id, tensao) {
			const t = this.ac.currentTime;
			if (id !== this.id) {
				this.troca(id);
				this.proxima = t + .08;
			}
			this.tensao = tensao;
			const f = this.faixa;
			if (!f) return;
			const T = tensao >= 1 && f.tensa ? {
				...f,
				...f.tensa
			} : f;
			while (this.proxima < t + .2) {
				this.tique(T, this.passo, this.proxima);
				this.passo++;
				this.proxima += T.passo;
			}
		}
		/** Agenda já os próximos segundos (para gravar sem tocar). */
		adianta(id, tensao, segundos) {
			if (id !== this.id) {
				this.troca(id);
				this.proxima = this.ac.currentTime + .05;
			}
			this.tensao = tensao;
			const f = this.faixa, T = tensao >= 1 && f.tensa ? {
				...f,
				...f.tensa
			} : f;
			while (this.proxima < segundos) {
				this.tique(T, this.passo, this.proxima);
				this.passo++;
				this.proxima += T.passo;
			}
		}
		/** Esmaece a faixa atual. */
		cala() {
			this.troca(-99);
		}
		troca(id) {
			const ac = this.ac, t = ac.currentTime;
			if (this.bus) {
				const b = this.bus;
				b.gain.cancelScheduledValues(t);
				b.gain.setValueAtTime(b.gain.value, t);
				b.gain.linearRampToValueAtTime(0, t + 1.4);
				setTimeout(() => b.disconnect(), 1800);
			}
			this.id = id;
			this.faixa = FAIXAS$1[id] ?? null;
			this.passo = 0;
			this.bus = null;
			if (!this.faixa) return;
			const b = ac.createGain();
			b.gain.setValueAtTime(0, t);
			b.gain.linearRampToValueAtTime(1, t + 1.2);
			b.connect(this.saida);
			const e = ac.createGain();
			e.gain.value = this.faixa.eco;
			b.connect(e).connect(this.eco);
			this.bus = b;
		}
		tique(f, n, w) {
			const acorde = f.acordes[Math.floor(n / f.compasso) % f.acordes.length], nota = (g, o) => {
				const L = f.modo.length, oi = Math.floor(g / L);
				return f.raiz + o * 12 + oi * 12 + f.modo[(g % L + L) % L];
			};
			for (const c of f.camadas) {
				if ((c.nivel ?? 0) > this.tensao || c.ate !== void 0 && this.tensao > c.ate) continue;
				if (c.ritmo) {
					const r = fichas(c.ritmo), x = r[n % r.length];
					if (x === "x" || x === "X") this.bate(c.inst, w, c.vol * (x === "X" ? 1.3 : .85));
					continue;
				}
				const p = fichas(c.notas), i = n % p.length, x = p[i];
				if (x === "." || x === "_") continue;
				let d = 1;
				while (p[(i + d) % p.length] === "_" && d < p.length) d++;
				const g = Number(x) + (c.acorde ? acorde : 0), o = c.oitava ?? 0, dura = d * f.passo;
				for (const k of c.triade ? [
					0,
					2,
					4
				] : [0]) this.som(c.inst, hz(nota(g + k, o)), w, dura, c.vol * (c.triade ? .6 : 1));
			}
		}
		env(w, at, dura, vol, sol = .3) {
			const g = this.ac.createGain();
			g.gain.setValueAtTime(1e-4, w);
			g.gain.linearRampToValueAtTime(vol, w + at);
			g.gain.setValueAtTime(vol, w + Math.max(at, dura - sol));
			g.gain.exponentialRampToValueAtTime(1e-4, w + dura + sol);
			g.connect(this.bus);
			return g;
		}
		osc(tipo, freq, w, fim, destino, cents = 0) {
			const o = this.ac.createOscillator();
			o.type = tipo;
			o.frequency.value = freq;
			o.detune.value = cents;
			o.connect(destino);
			o.start(w);
			o.stop(fim + .05);
			return o;
		}
		filtro(tipo, freq, q, destino) {
			const f = this.ac.createBiquadFilter();
			f.type = tipo;
			f.frequency.value = freq;
			f.Q.value = q;
			f.connect(destino);
			return f;
		}
		vibrato(o, w, fim, taxa, prof) {
			const l = this.ac.createOscillator(), g = this.ac.createGain();
			l.frequency.value = taxa;
			g.gain.value = prof;
			l.connect(g).connect(o.frequency);
			l.start(w);
			l.stop(fim + .05);
		}
		som(inst, f, w, d, v) {
			if (!this.bus) return;
			const fim = w + d + .6;
			switch (inst) {
				case "drone": {
					const g = this.env(w, Math.min(2, d * .5), d, v, 1.5), lp = this.filtro("lowpass", 380, 3, g), l = this.ac.createOscillator(), lg = this.ac.createGain();
					l.frequency.value = .13;
					lg.gain.value = 220;
					l.connect(lg).connect(lp.frequency);
					l.start(w);
					l.stop(fim + 1.5);
					for (const [k, c] of [
						[1, -7],
						[1, 7],
						[2 ** (1 / 12), 0],
						[.5, 0]
					]) this.osc("sawtooth", f * k, w, fim + 1.5, lp, c);
					break;
				}
				case "agudo": {
					const g = this.env(w, Math.min(1.5, d * .5), d, v, 1), o = this.osc("sine", f, w, fim + 1, g);
					o.detune.setValueAtTime(0, w);
					o.detune.linearRampToValueAtTime(-80, w + d + 1);
					this.vibrato(o, w, fim + 1, 6.5, f * .008);
					const h = this.ac.createGain();
					h.gain.value = .3;
					h.connect(g);
					this.osc("sine", f * 1.5, w, fim + 1, h, 16).detune.linearRampToValueAtTime(-60, w + d + 1);
					break;
				}
				case "piano": {
					const dur = 2.4, g = this.ac.createGain();
					g.gain.setValueAtTime(v, w);
					g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
					g.connect(this.bus);
					const lp = this.filtro("lowpass", 1800, .5, g);
					lp.frequency.setValueAtTime(2200, w);
					lp.frequency.exponentialRampToValueAtTime(500, w + 1);
					const tort = (Math.random() - .5) * 30;
					for (const c of [-14 + tort, 14 + tort]) this.osc("triangle", f, w, w + dur, lp, c);
					const h = this.ac.createGain();
					h.gain.value = .15;
					h.connect(lp);
					this.osc("sine", f * 3.01, w, w + dur * .4, h);
					break;
				}
				case "pad": {
					const g = this.env(w, Math.min(1.2, d * .4), d, v, .9), lp = this.filtro("lowpass", 700, .6, g);
					for (const c of [
						-8,
						0,
						8
					]) this.osc("sawtooth", f, w, fim + .5, lp, c);
					this.osc("sine", f / 2, w, fim + .5, g);
					break;
				}
				case "coro":
				case "coroO":
				case "coroU": {
					const [a, b] = inst === "coro" ? [800, 1150] : inst === "coroO" ? [450, 800] : [325, 700], g = this.env(w, Math.min(.5, d * .3), d, v * 1.6, .5);
					const f1 = this.filtro("bandpass", a, 6, g), f2 = this.filtro("bandpass", b, 7, g), m = this.ac.createGain();
					m.connect(f1);
					m.connect(f2);
					for (const c of [
						-14,
						-5,
						5,
						14
					]) {
						const o = this.osc("sawtooth", f, w, fim, m, c);
						this.vibrato(o, w, fim, 4.6 + c * .03, f * .006);
					}
					break;
				}
				case "orgao":
				case "orgaoSujo": {
					const g = this.env(w, .05, d, v, .25);
					let alvo = g;
					if (inst === "orgaoSujo") {
						const s = this.ac.createWaveShaper();
						s.curve = this.sujo.curve;
						const lp = this.filtro("lowpass", 1800, .7, g);
						s.connect(lp);
						alvo = s;
					}
					for (const [k, a] of [
						[.5, .5],
						[1, 1],
						[2, .5],
						[3, .25],
						[4, .2]
					]) {
						const gg = this.ac.createGain();
						gg.gain.value = a;
						gg.connect(alvo);
						this.osc(k === 3 ? "triangle" : "sine", f * k, w, fim, gg);
					}
					break;
				}
				case "sino":
					for (const [k, a, dur] of [
						[
							.5,
							.5,
							4
						],
						[
							1,
							1,
							3.5
						],
						[
							1.19,
							.4,
							2
						],
						[
							1.5,
							.35,
							2.4
						],
						[
							2,
							.5,
							2.2
						],
						[
							2.76,
							.25,
							1.4
						],
						[
							4.07,
							.15,
							.8
						]
					]) {
						const g = this.ac.createGain();
						g.gain.setValueAtTime(v * a, w);
						g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
						g.connect(this.bus);
						this.osc("sine", f * k, w, w + dur, g);
					}
					break;
				case "harpa":
				case "caixinha": {
					const dur = inst === "harpa" ? 1.6 : .9, g = this.ac.createGain();
					g.gain.setValueAtTime(v, w);
					g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
					g.connect(this.bus);
					this.osc(inst === "harpa" ? "triangle" : "sine", f, w, w + dur, g, inst === "caixinha" ? (Math.random() - .5) * 50 : 0);
					const h = this.ac.createGain();
					h.gain.value = .3;
					h.connect(g);
					this.osc("sine", f * (inst === "harpa" ? 2 : 4), w, w + dur, h);
					break;
				}
				case "cordas":
				case "tremolo": {
					const g = this.env(w, inst === "cordas" ? Math.min(.12, d * .3) : .2, d, v, .3), lp = this.filtro("lowpass", 1600, .5, g);
					let alvo = lp;
					if (inst === "tremolo") {
						const t = this.ac.createGain();
						t.gain.value = .5;
						t.connect(lp);
						const l = this.ac.createOscillator(), lg = this.ac.createGain();
						l.frequency.value = 11;
						lg.gain.value = .5;
						l.connect(lg).connect(t.gain);
						l.start(w);
						l.stop(fim);
						alvo = t;
					}
					for (const c of [-6, 6]) {
						const o = this.osc("sawtooth", f, w, fim, alvo, c);
						this.vibrato(o, w, fim, 5, f * .004);
					}
					break;
				}
				case "metal": {
					const g = this.env(w, .04, d, v, .2), lp = this.filtro("lowpass", 300, 2, g);
					lp.frequency.setValueAtTime(300, w);
					lp.frequency.linearRampToValueAtTime(1800, w + .08);
					lp.frequency.exponentialRampToValueAtTime(600, w + d);
					for (const c of [-5, 5]) this.osc("sawtooth", f, w, fim, lp, c);
					break;
				}
				case "baixo": {
					const g = this.env(w, .02, d, v, .2);
					this.osc("sine", f, w, fim, g);
					const t = this.ac.createGain();
					t.gain.value = .3;
					t.connect(g);
					this.osc("triangle", f * 2, w, fim, t);
					break;
				}
				case "voz": {
					const g = this.env(w, .12, d, v, .4), lp = this.filtro("lowpass", 2400, .5, g), o = this.osc("sine", f, w, fim, lp);
					this.vibrato(o, w + .15, fim, 5.5, f * .012);
					const h = this.ac.createGain();
					h.gain.value = .25;
					h.connect(lp);
					this.osc("triangle", f, w, fim, h);
					break;
				}
				case "alaude": {
					const g = this.ac.createGain();
					g.gain.setValueAtTime(v, w);
					g.gain.exponentialRampToValueAtTime(1e-4, w + .9);
					g.connect(this.bus);
					const lp = this.filtro("lowpass", 3e3, 3, g);
					lp.frequency.setValueAtTime(3e3, w);
					lp.frequency.exponentialRampToValueAtTime(400, w + .4);
					this.osc("sawtooth", f, w, w + .9, lp);
					break;
				}
				case "sanfona": {
					const g = this.env(w, .05, d, v, .15), lp = this.filtro("lowpass", 1400, 1, g);
					for (const c of [-9, 9]) {
						const o = this.osc("square", f, w, fim, lp, c);
						this.vibrato(o, w, fim, 6, f * .005);
					}
					break;
				}
				default: this.bate(inst, w, v);
			}
		}
		/** Percussão e ruídos. */
		bate(inst, w, v) {
			const ac = this.ac, alvo = this.bus;
			if (!alvo) return;
			const env = (dur, vol = v) => {
				const g = ac.createGain();
				g.gain.setValueAtTime(vol, w);
				g.gain.exponentialRampToValueAtTime(1e-4, w + dur);
				g.connect(alvo);
				return g;
			};
			const ruido = (dur, destino) => {
				const s = ac.createBufferSource();
				s.buffer = this.ruido;
				s.loop = true;
				s.connect(destino);
				s.start(w, Math.random());
				s.stop(w + dur);
			};
			const queda = (tipo, a, b, dur, destino) => {
				const o = ac.createOscillator();
				o.type = tipo;
				o.frequency.setValueAtTime(a, w);
				o.frequency.exponentialRampToValueAtTime(b, w + dur);
				o.connect(destino);
				o.start(w);
				o.stop(w + dur);
			};
			switch (inst) {
				case "sinoGrave": {
					const t = 2 ** ((this.faixa?.raiz ?? 40) / 12 - 5.75) * 440;
					for (const [k, a, dur] of [
						[
							1,
							1,
							6
						],
						[
							2,
							.4,
							4
						],
						[
							2.38,
							.35,
							3.5
						],
						[
							2.83,
							.3,
							3
						],
						[
							4.2,
							.15,
							1.5
						]
					]) queda("sine", t * k, t * k * .997, dur, env(dur, v * a));
					break;
				}
				case "sussurro": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + .9);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 2.6);
					g.connect(alvo);
					const p = ac.createStereoPanner();
					p.pan.value = Math.random() * 1.6 - .8;
					p.connect(g);
					for (const [a, b] of [[700, 1200], [1800, 2600]]) {
						const bp = this.filtro("bandpass", a, 9, p);
						bp.frequency.setValueAtTime(a, w);
						bp.frequency.linearRampToValueAtTime(b * (.7 + Math.random() * .5), w + 1.2);
						bp.frequency.linearRampToValueAtTime(a * .8, w + 2.6);
						ruido(2.6, bp);
					}
					break;
				}
				case "rangido": {
					const g = env(.9), bp = this.filtro("bandpass", 700, 6, g), o = ac.createOscillator();
					o.type = "sawtooth";
					o.frequency.setValueAtTime(28, w);
					o.frequency.linearRampToValueAtTime(52, w + .45);
					o.frequency.linearRampToValueAtTime(22, w + .9);
					o.connect(bp);
					o.start(w);
					o.stop(w + .9);
					break;
				}
				case "grito": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + .6);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 2.4);
					g.connect(alvo);
					const lp = this.filtro("lowpass", 2400, 1, g), o = ac.createOscillator();
					o.type = "sawtooth";
					o.frequency.setValueAtTime(520, w);
					o.frequency.linearRampToValueAtTime(880, w + .7);
					o.frequency.exponentialRampToValueAtTime(300, w + 2.4);
					this.vibrato(o, w, w + 2.4, 7, 14);
					const bp = this.filtro("bandpass", 1100, 4, lp);
					o.connect(bp);
					o.start(w);
					o.stop(w + 2.4);
					break;
				}
				case "rumor": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + 1.5);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 5);
					g.connect(alvo);
					ruido(5, this.filtro("lowpass", 110, 1, g));
					break;
				}
				case "bumbo":
					queda("sine", 130, 42, .32, env(.32));
					break;
				case "taiko":
					queda("sine", 95, 44, .7, env(.7));
					ruido(.25, this.filtro("lowpass", 500, 1, env(.25, v * .6)));
					break;
				case "caixa":
					ruido(.16, this.filtro("highpass", 1500, .7, env(.16)));
					queda("triangle", 200, 160, .08, env(.08, v * .5));
					break;
				case "chimbal":
					ruido(.05, this.filtro("highpass", 7e3, .7, env(.05)));
					break;
				case "ferro": {
					const g = env(.6);
					for (const k of [
						1,
						2.41,
						3.73,
						5.2
					]) queda("square", 420 * k, 410 * k, .6, this.filtro("bandpass", 420 * k, 9, g));
					break;
				}
				case "madeira":
					queda("sine", 900, 700, .06, env(.06));
					ruido(.03, this.filtro("bandpass", 2400, 4, env(.03, v * .6)));
					break;
				case "gota":
					queda("sine", 1700 + Math.random() * 500, 500, .12, env(.12));
					break;
				case "baleia": {
					const g = ac.createGain();
					g.gain.setValueAtTime(1e-4, w);
					g.gain.linearRampToValueAtTime(v, w + .8);
					g.gain.exponentialRampToValueAtTime(1e-4, w + 3.2);
					g.connect(alvo);
					const o = ac.createOscillator();
					o.type = "sine";
					o.frequency.setValueAtTime(180, w);
					o.frequency.linearRampToValueAtTime(320, w + 1.4);
					o.frequency.linearRampToValueAtTime(140, w + 3.2);
					this.vibrato(o, w, w + 3.2, 7, 6);
					o.connect(g);
					o.start(w);
					o.stop(w + 3.3);
					break;
				}
			}
		}
	};
	// src/sons.ts
	const NOTAS = {
		profana: [
			[
				"sine",
				330,
				160,
				4,
				.3
			],
			[
				"sine",
				466,
				233,
				3.6,
				.16
			],
			[
				"sawtooth",
				55,
				41,
				3.2,
				.12
			],
			[
				"ruido",
				180,
				60,
				3,
				.35
			]
		],
		gota: [[
			"sine",
			1500,
			420,
			.09,
			.07
		], [
			"sine",
			2400,
			900,
			.05,
			.03,
			.02
		]],
		agarra: [
			[
				"ruido",
				300,
				90,
				.35,
				.45
			],
			[
				"sawtooth",
				70,
				45,
				.4,
				.18
			],
			[
				"ruido",
				900,
				300,
				.25,
				.2,
				.12
			]
		],
		olhar: [
			[
				"sawtooth",
				880,
				1240,
				.9,
				.08,
				0,
				.3
			],
			[
				"sine",
				220,
				110,
				1,
				.2
			],
			[
				"sine",
				1760,
				2480,
				.9,
				.04,
				0,
				.4
			]
		],
		engole: [
			[
				"ruido",
				120,
				40,
				.8,
				.5
			],
			[
				"sine",
				90,
				50,
				.8,
				.22
			],
			[
				"ruido",
				600,
				150,
				.5,
				.2,
				.3
			]
		],
		arrasta: [[
			"ruido",
			900,
			400,
			.25,
			.16
		], [
			"ruido",
			2200,
			1200,
			.15,
			.06,
			.08
		]],
		corte: [[
			"ruido",
			2600,
			700,
			.12,
			.16
		]],
		golpeArpao: [[
			"ruido",
			3400,
			900,
			.13,
			.2
		], [
			"triangle",
			2200,
			1800,
			.08,
			.035,
			.05
		]],
		golpeGancho: [
			[
				"ruido",
				4200,
				1600,
				.07,
				.16
			],
			[
				"ruido",
				4600,
				1800,
				.07,
				.14,
				.08
			],
			[
				"square",
				1600,
				1500,
				.04,
				.03,
				.04
			]
		],
		golpeRemo: [[
			"ruido",
			500,
			1700,
			.3,
			.3
		], [
			"triangle",
			160,
			120,
			.2,
			.06
		]],
		golpeAncora: [
			[
				"ruido",
				220,
				760,
				.42,
				.4,
				0,
				.12
			],
			[
				"ruido",
				3600,
				2400,
				.25,
				.08,
				.1
			],
			[
				"sine",
				70,
				50,
				.4,
				.12,
				0,
				.1
			]
		],
		golpeCroque: [[
			"ruido",
			1800,
			700,
			.18,
			.22
		], [
			"triangle",
			1300,
			1250,
			.1,
			.05,
			.12
		]],
		golpeMatraca: [
			[
				"square",
				900,
				800,
				.03,
				.08
			],
			[
				"square",
				1e3,
				900,
				.03,
				.07,
				.05
			],
			[
				"square",
				860,
				760,
				.03,
				.07,
				.1
			],
			[
				"ruido",
				2e3,
				900,
				.15,
				.12
			]
		],
		acerto: [
			[
				"ruido",
				900,
				200,
				.13,
				.4
			],
			[
				"square",
				150,
				55,
				.12,
				.18
			],
			[
				"sine",
				110,
				45,
				.18,
				.25
			]
		],
		pesado: [[
			"sine",
			70,
			30,
			.45,
			.45
		], [
			"ruido",
			400,
			60,
			.4,
			.4
		]],
		revide: [[
			"sine",
			420,
			880,
			.22,
			.16
		], [
			"triangle",
			840,
			1760,
			.18,
			.06,
			.04
		]],
		dor: [
			[
				"sawtooth",
				190,
				60,
				.25,
				.22
			],
			[
				"ruido",
				600,
				150,
				.2,
				.3
			],
			[
				"sine",
				80,
				40,
				.25,
				.3
			]
		],
		esquiva: [[
			"ruido",
			500,
			1500,
			.16,
			.14
		], [
			"ruido",
			300,
			120,
			.12,
			.1,
			.12
		]],
		troca: [[
			"square",
			900,
			500,
			.05,
			.1
		], [
			"triangle",
			1500,
			1100,
			.14,
			.13
		]],
		corrente: [
			[
				"ruido",
				3200,
				2200,
				.2,
				.14
			],
			[
				"square",
				700,
				1100,
				.14,
				.05
			],
			[
				"ruido",
				4200,
				3e3,
				.12,
				.1,
				.1
			],
			[
				"ruido",
				3800,
				2600,
				.1,
				.08,
				.2
			]
		],
		arca: [[
			"sawtooth",
			70,
			110,
			1.1,
			.12
		], [
			"ruido",
			300,
			900,
			.9,
			.08
		]],
		achado: [
			[
				"triangle",
				523,
				523,
				.3,
				.16
			],
			[
				"triangle",
				659,
				659,
				.3,
				.14,
				.09
			],
			[
				"triangle",
				784,
				784,
				.5,
				.14,
				.18
			],
			[
				"sine",
				1568,
				1568,
				.6,
				.05,
				.18
			]
		],
		reliquia: [
			[
				"sine",
				392,
				392,
				2.4,
				.16
			],
			[
				"sine",
				494,
				494,
				2.2,
				.12,
				.15
			],
			[
				"sine",
				587,
				587,
				2,
				.12,
				.3
			],
			[
				"sine",
				784,
				784,
				1.8,
				.1,
				.45
			],
			[
				"triangle",
				1568,
				1568,
				1.4,
				.04,
				.45
			]
		],
		querosene: [
			[
				"sine",
				260,
				640,
				.35,
				.18
			],
			[
				"ruido",
				400,
				1800,
				.35,
				.1
			],
			[
				"ruido",
				200,
				900,
				.6,
				.12,
				.25,
				.1
			]
		],
		aviso: [[
			"sawtooth",
			95,
			150,
			.35,
			.12
		], [
			"sine",
			190,
			300,
			.3,
			.05
		]],
		morte: [
			[
				"sawtooth",
				160,
				35,
				1.3,
				.25
			],
			[
				"sine",
				110,
				30,
				2,
				.3
			],
			[
				"ruido",
				600,
				80,
				1.6,
				.2
			]
		],
		sino: [
			[
				"sine",
				330,
				326,
				2.2,
				.26
			],
			[
				"sine",
				792,
				788,
				1.4,
				.12
			],
			[
				"triangle",
				1310,
				1300,
				.7,
				.06
			],
			[
				"sine",
				165,
				164,
				3,
				.12
			]
		],
		onda: [[
			"sine",
			180,
			520,
			.7,
			.14
		], [
			"ruido",
			600,
			1400,
			.7,
			.1
		]],
		pancada: [
			[
				"ruido",
				260,
				60,
				.5,
				.6
			],
			[
				"sine",
				90,
				34,
				.6,
				.45
			],
			[
				"ruido",
				1200,
				300,
				.2,
				.2
			]
		],
		ouviu: [[
			"triangle",
			620,
			930,
			.16,
			.1
		]],
		varre: [[
			"ruido",
			350,
			1300,
			.5,
			.35
		], [
			"sine",
			120,
			90,
			.5,
			.15
		]],
		lente: [[
			"sine",
			1400,
			2100,
			.5,
			.14
		], [
			"triangle",
			2100,
			2800,
			.3,
			.07
		]],
		clarao: [
			[
				"sawtooth",
				1200,
				180,
				.55,
				.16
			],
			[
				"ruido",
				5e3,
				900,
				.5,
				.35
			],
			[
				"sine",
				60,
				40,
				.6,
				.2
			]
		],
		estaca: [[
			"ruido",
			420,
			90,
			.22,
			.5
		], [
			"square",
			120,
			48,
			.14,
			.2
		]],
		agua: [[
			"ruido",
			1400,
			260,
			.55,
			.4
		], [
			"ruido",
			400,
			120,
			.6,
			.2,
			.08
		]],
		jato: [[
			"ruido",
			3400,
			1500,
			.6,
			.4
		], [
			"sine",
			240,
			120,
			.4,
			.12
		]],
		barril: [
			[
				"ruido",
				240,
				150,
				.7,
				.45
			],
			[
				"square",
				85,
				60,
				.5,
				.1
			],
			[
				"triangle",
				140,
				110,
				.4,
				.08,
				.05
			]
		],
		ralo: [[
			"square",
			520,
			180,
			.12,
			.14
		], [
			"ruido",
			900,
			120,
			1.1,
			.4
		]],
		cristal: [
			[
				"triangle",
				2300,
				1500,
				.12,
				.08
			],
			[
				"ruido",
				3800,
				1600,
				.16,
				.22
			],
			[
				"sine",
				3100,
				3e3,
				.4,
				.03,
				.05
			]
		],
		vento: [[
			"ruido",
			420,
			1100,
			1.3,
			.3,
			0,
			.4
		]],
		pranto: [[
			"sine",
			620,
			380,
			1.1,
			.13,
			0,
			.1
		], [
			"sine",
			655,
			400,
			1.2,
			.08,
			0,
			.1
		]],
		rugido: [
			[
				"sawtooth",
				62,
				34,
				1.8,
				.3
			],
			[
				"square",
				47,
				29,
				1.6,
				.12
			],
			[
				"ruido",
				300,
				90,
				1.7,
				.45
			],
			[
				"sawtooth",
				93,
				50,
				1.6,
				.1,
				.1
			]
		],
		ondas: [[
			"ruido",
			300,
			900,
			1.6,
			.3,
			0,
			.5
		], [
			"ruido",
			1500,
			420,
			3,
			.2,
			.4,
			.6
		]],
		coracao: [[
			"sine",
			62,
			40,
			.16,
			.4
		], [
			"sine",
			54,
			36,
			.3,
			.2,
			.18
		]],
		mordida: [[
			"ruido",
			1800,
			500,
			.14,
			.3
		], [
			"sawtooth",
			210,
			90,
			.16,
			.12
		]],
		caiu: [
			[
				"sawtooth",
				130,
				40,
				.6,
				.2
			],
			[
				"ruido",
				500,
				90,
				.6,
				.3
			],
			[
				"sine",
				50,
				28,
				1.6,
				.4
			],
			[
				"ruido",
				200,
				50,
				2,
				.25,
				.2,
				.2
			]
		],
		passoPedra: [[
			"ruido",
			1600,
			500,
			.06,
			.09
		], [
			"sine",
			120,
			70,
			.05,
			.05
		]],
		passoTabua: [
			[
				"ruido",
				700,
				260,
				.08,
				.1
			],
			[
				"triangle",
				180,
				120,
				.07,
				.06
			],
			[
				"triangle",
				240,
				230,
				.12,
				.012,
				.03
			]
		],
		passoAgua: [
			[
				"ruido",
				2400,
				700,
				.12,
				.08
			],
			[
				"ruido",
				900,
				300,
				.16,
				.05,
				.04
			],
			[
				"sine",
				900,
				400,
				.05,
				.02,
				.06
			]
		],
		passoSal: [[
			"ruido",
			4200,
			2600,
			.09,
			.07
		], [
			"ruido",
			3e3,
			1800,
			.07,
			.04,
			.05
		]],
		passoLodo: [[
			"ruido",
			300,
			90,
			.16,
			.12
		], [
			"sine",
			90,
			50,
			.12,
			.05
		]],
		trovao: [
			[
				"ruido",
				160,
				40,
				2.6,
				.55,
				0,
				.08
			],
			[
				"ruido",
				500,
				90,
				.5,
				.3
			],
			[
				"sine",
				48,
				30,
				2.4,
				.25,
				.1,
				.2
			],
			[
				"ruido",
				220,
				50,
				1.6,
				.3,
				.6,
				.3
			]
		],
		gaivota: [
			[
				"sine",
				1500,
				1100,
				.22,
				.04
			],
			[
				"sine",
				1700,
				1150,
				.3,
				.035,
				.28
			],
			[
				"sine",
				1600,
				1e3,
				.4,
				.03,
				.62
			]
		],
		rangido: [[
			"sawtooth",
			110,
			135,
			.6,
			.03,
			0,
			.2
		], [
			"sawtooth",
			160,
			140,
			.5,
			.02,
			.3,
			.2
		]],
		bolha: [[
			"sine",
			300,
			900,
			.07,
			.05
		], [
			"sine",
			400,
			1200,
			.06,
			.03,
			.1
		]],
		vitoria: [
			[
				"sine",
				196,
				196,
				3,
				.12,
				0,
				.3
			],
			[
				"sine",
				294,
				294,
				3,
				.1,
				.1,
				.3
			],
			[
				"sine",
				392,
				392,
				3,
				.09,
				.2,
				.3
			],
			[
				"sine",
				466,
				440,
				3.2,
				.08,
				.4,
				.6
			],
			[
				"sine",
				330,
				326,
				3.5,
				.14,
				.9
			]
		],
		derrota: [
			[
				"sawtooth",
				110,
				55,
				2.6,
				.08,
				0,
				.2
			],
			[
				"sine",
				220,
				104,
				2.4,
				.1,
				.1
			],
			[
				"sine",
				165,
				78,
				2.8,
				.08,
				.25
			]
		]
	};
	/** Golpe de cada arma: quem chama passa a arma junto com 'corte'. */
	const GOLPE = {
		arpao: "golpeArpao",
		gancho: "golpeGancho",
		remo: "golpeRemo",
		ancora: "golpeAncora",
		croque: "golpeCroque",
		matraca: "golpeMatraca"
	};
	let ctx = null;
	let ruido;
	let geral;
	let musica;
	let efeitos;
	let eco;
	let ecoMusica;
	let volMusica = .7;
	let volEfeitos = .8;
	/** O navegador só libera áudio depois de uma tecla ou clique. */
	function liga() {
		if (ctx) {
			if (ctx.state !== "running") ctx.resume();
			return;
		}
		ctx = new AudioContext();
		geral = ctx.createGain();
		geral.gain.value = .7;
		geral.connect(ctx.destination);
		musica = ctx.createGain();
		musica.connect(geral);
		efeitos = ctx.createGain();
		efeitos.connect(geral);
		const sala = ctx.createConvolver(), ir = ctx.createBuffer(2, ctx.sampleRate * 2.4, ctx.sampleRate);
		for (let c = 0; c < 2; c++) {
			const d = ir.getChannelData(c);
			for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
		}
		sala.buffer = ir;
		sala.connect(geral);
		eco = ctx.createGain();
		ecoMusica = ctx.createGain();
		eco.connect(sala);
		ecoMusica.connect(sala);
		poeVolumes();
		ruido = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
		const d = ruido.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
		const chuva = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
		chuva.buffer = ruido;
		chuva.loop = true;
		f.type = "lowpass";
		f.frequency.value = 900;
		g.gain.value = .035;
		chuva.connect(f).connect(g).connect(efeitos);
		chuva.start();
	}
	function poeVolumes() {
		if (!ctx) return;
		const m = volMusica / .7, e = volEfeitos / .8;
		musica.gain.value = m;
		efeitos.gain.value = e;
		ecoMusica.gain.value = .28 * m;
		eco.gain.value = .28 * e;
	}
	let banda = null;
	function trilha(fase, tensao) {
		if (!ctx) return;
		banda ??= new Musica(ctx, musica, ecoMusica, ruido);
		banda.toca(fase, typeof tensao === "boolean" ? Number(tensao) : tensao);
	}
	/** Toca um efeito. x: onde ele acontece na tela (0 a 320), para vir do lado certo; arma: qual golpe soa em 'corte'. */
	function toca(som, x = 160, arma) {
		if (!ctx) return;
		if (som === "corte" && arma && GOLPE[arma]) som = GOLPE[arma];
		const t = ctx.currentTime, varia = 1 + (Math.random() - .5) * .08, lado = ctx.createStereoPanner();
		lado.pan.value = Math.max(-.8, Math.min(.8, (x - 160) / 200));
		lado.connect(efeitos);
		lado.connect(eco);
		for (const [tipo, a0, b0, dur, vol, atraso = 0, ataque = 0] of NOTAS[som]) {
			const w = t + atraso, a = a0 * varia, b = b0 * varia, g = ctx.createGain();
			g.gain.setValueAtTime(ataque ? 1e-4 : vol, w);
			if (ataque) g.gain.linearRampToValueAtTime(vol, w + ataque);
			g.gain.exponentialRampToValueAtTime(.001, w + dur);
			g.connect(lado);
			if (tipo === "ruido") {
				const s = ctx.createBufferSource(), f = ctx.createBiquadFilter();
				s.buffer = ruido;
				f.type = "bandpass";
				f.frequency.setValueAtTime(a, w);
				f.frequency.exponentialRampToValueAtTime(b, w + dur);
				s.connect(f).connect(g);
				s.start(w, Math.random());
				s.stop(w + dur);
			} else {
				const o = ctx.createOscillator();
				o.type = tipo;
				o.frequency.setValueAtTime(a, w);
				o.frequency.exponentialRampToValueAtTime(b, w + dur);
				o.connect(g);
				o.start(w);
				o.stop(w + dur);
			}
		}
	}
	// src/opcoes.ts
	const CHAVE$1 = "mare-de-cinza-opcoes";
	const PADRAO = {
		musica: 7,
		efeitos: 8,
		tremor: true,
		texto: false,
		vibra: true
	};
	const cofre = () => {
		try {
			return localStorage;
		} catch {
			return;
		}
	};
	/** Lê as opções; valor estranho volta ao padrão, nunca vira erro. */
	function leOpcoes(c = cofre()) {
		const o = { ...PADRAO };
		try {
			const d = JSON.parse(c?.getItem(CHAVE$1) ?? "null");
			for (const k of ["musica", "efeitos"]) {
				const n = d?.[k];
				if (typeof n === "number" && n >= 0 && n <= 10) o[k] = Math.round(n);
			}
			for (const k of [
				"tremor",
				"texto",
				"vibra"
			]) if (typeof d?.[k] === "boolean") o[k] = d[k];
		} catch {}
		return o;
	}
	const opcoes = leOpcoes();
	// src/desenhoAchado.ts
	/** Antes de pegar: luz no chão, poeira dourada subindo. Desenho no quadro (antes da luz). */
	function brilhoDoPremio(b, coisas, luzes, x, y, t) {
		luzes.push([
			x,
			y - 10,
			34 + Math.sin(t * 3) * 4,
			.55
		]);
		coisas.push([y - 1, () => {
			b.shade(x, y, 9, 2, -.8);
			for (let i = 0; i < 7; i++) {
				const k = (t * .7 + H(i, 3)) % 1;
				b.p(x + (H(i, 5) - .5) * 16 + Math.sin(t * 2 + i) * 2, y - 4 - k * 22, k < .6 ? "fire" : "ember", 1 - k * 2);
			}
		}]);
	}
	/** O item, por cima de tudo: flutua no chão (k = 0) ou sobe girando sobre a cabeça (k de 0 a 1). */
	function desenhaPremio(g, cam, x, y, item, t, k = 0) {
		const c = tela$1(item), X = x - cam, sobe = k > 0;
		const Y = sobe ? y - 46 - Math.min(1, k * 2.2) * 12 : y - 18 + Math.round(Math.sin(t * 2.6) * 2);
		if (sobe) {
			g.save();
			g.translate(X, Y);
			g.rotate(t * .9);
			const a = Math.min(1, k * 3) * (1 - Math.max(0, k - .75) * 4);
			for (let i = 0; i < 8; i++) {
				g.rotate(Math.PI / 4);
				g.fillStyle = `rgba(255,214,120,${.22 * a})`;
				g.beginPath();
				g.moveTo(0, 0);
				g.lineTo(-3, -22);
				g.lineTo(3, -22);
				g.fill();
			}
			g.restore();
		}
		const giro = sobe ? Math.cos(k * Math.PI * 4) : 1, l = Math.max(2, Math.round(22 * Math.abs(giro)));
		g.save();
		g.imageSmoothingEnabled = false;
		g.globalAlpha = sobe ? 1 - Math.max(0, k - .85) / .15 : 1;
		g.drawImage(c, Math.round(X - l / 2), Math.round(Y - 11), l, 22);
		g.restore();
	}
	/** Aviso que desce do painel: o ícone do que entrou e, em pontos, quantos. k: 0 a 1 do tempo dele. */
	function avisoNoPainel(g, item, qtd, k) {
		const desce = Math.min(1, k * 6), some = Math.max(0, (k - .8) / .2), y = Math.round(34 + desce * 6), x = 6;
		g.save();
		g.globalAlpha = 1 - some;
		g.fillStyle = "#060a0f";
		g.fillRect(x, y, 28, qtd > 1 ? 30 : 26);
		g.fillStyle = "#f2c94c";
		g.fillRect(x, y, 2, qtd > 1 ? 30 : 26);
		g.imageSmoothingEnabled = false;
		g.drawImage(tela$1(item), 10, y + 2);
		for (let i = 0; i < Math.min(qtd, 5); i++) g.fillRect(21 - Math.min(qtd, 5) * 2 + i * 4, y + 25, 3, 2);
		g.restore();
	}
	// src/arte/bairros.js
	/** Casas das oficinas da doca: x, largura, topo do telhado, estilo. */
	const CASAS_DA_DOCA = [
		[
			-8,
			62,
			2,
			1
		],
		[
			96,
			58,
			10,
			0
		],
		[
			212,
			66,
			0,
			3
		]
	];
	const LARGO = 1440;
	const camadas$1 = () => [
		new Buf(460, 180),
		new Buf(830, 180),
		new Buf(LARGO, 180)
	];
	const poe = (b, lista) => {
		for (const [x, y, f, o] of lista) {
			b.shade(x + 2, y, 13, 3);
			b.spr(x, y, f, o);
		}
	};
	const lampiao = (b, x, y) => {
		b.line(x, y, x, y + 3, 1, "bronze", 1);
		b.rect(x - 2, y + 3, 5, 7, "bronze", .4);
		b.rect(x - 1, y + 4, 3, 5, "fire");
		b.p(x, y + 6, "hot");
	};
	const guindaste = (q) => {
		q.poly([
			[-16, 0],
			[-10, -8],
			[10, -8],
			[16, 0]
		], "stone", .2);
		q.line(-8, -8, -2, -78, 4, "wood", .4);
		q.line(8, -8, 2, -78, 4, "wood", 0);
		for (let i = 0; i < 6; i++) q.line(-8 + i, -14 - i * 11, 8 - i, -22 - i * 11, 2, "wood", i % 2 ? .5 : -.2);
		q.line(-20, -70, 48, -84, 4, "wood", .6);
		q.line(0, -86, 48, -84, 1, "oil", 0);
		q.chain([[46, -82], [46, -44]], "bone");
		q.line(46, -44, 42, -38, 2, "rust", 1);
		q.line(42, -38, 47, -35, 2, "rust", .7);
		q.rect(-24, -76, 12, 12, "rust", .1);
	};
	const cavalete = (q) => {
		q.line(-12, 0, -7, -16, 2, "wood", .3);
		q.line(12, 0, 7, -16, 2, "wood", 0);
		q.line(-14, -16, 14, -16, 3, "wood", .8);
		q.line(-30, -18, 26, -20, 3, "wood", .4);
	};
	function docaSeca() {
		const [longe, meio, b] = camadas$1();
		ceu(longe, 0, 460, 92, 120, 24);
		for (let i = 0; i < 26; i++) {
			const x = i * 18 + H(i, 1) * 10, h = 22 + H(i, 2) * 34, d = (H(i, 3) - .5) * 10;
			longe.line(x, 92, x + d, 92 - h, 2, "cloth", -.3);
			longe.line(x + d - 7, 92 - h * .7, x + d + 8, 92 - h * .64, 1, "cloth", -.4);
			if (i % 3 === 0) longe.line(x + d, 92 - h, x + 20, 90, 1, "cloth", -.8);
		}
		for (let x = 0; x < 830; x++) for (let y = 70 + Math.round(Math.sin(x * .02) * 3); y < 92; y++) meio.p(x, y, "mud", .2 + (Math.sin(x * .06 + y * .7) > .85 ? .8 : 0));
		for (const [x, f] of [
			[90, 0],
			[430, 1],
			[700, 0]
		]) meio.spr(x, 86, guindaste, {
			grande: true,
			flip: !!f
		});
		for (let y = 84; y < 180; y++) for (let x = 0; x < LARGO; x++) {
			const j = y - 84, fiada = j >> 3, lama = x > 770 + Math.sin(y * .21) * 14 + H(x >> 2, y >> 1) * 10 && x < 1130 + Math.sin(y * .17) * 12 - H(x >> 2, y >> 1, 2) * 10, off = (x + fiada * 37) % 64;
			if (lama) {
				const n = Math.sin(x * .031 + y * .07 + Math.sin(y * .11) * 2) + Math.sin(x * .053 - y * .13) * .7;
				b.p(x, y, n > 1.15 ? "water" : "mud", n > 1.15 ? .3 : .3 + (Math.sin(y * .8 + Math.sin(x * .04) * 2.6) > .75 ? .7 : 0) + (H(x >> 1, y, 2) - .5) * .5);
			} else b.p(x, y, "wood", j % 8 === 7 ? -1.4 : off === 0 ? -1.2 : (H(fiada, x + fiada * 37 >> 6, 4) - .5) * .9 + (j % 8 === 0 ? .4 : 0) - .1 - (off === 3 && j % 8 === 3 ? 1.2 : 0));
		}
		for (const a of CASAS_DA_DOCA) house(b, ...a);
		b.rect(56, 50, 40, 3, "wood", .8);
		for (const x of [58, 92]) b.rect(x, 52, 3, 34, "wood", .3);
		for (let i = 0; i < 5; i++) b.line(62 + i * 6, 54, 62 + i * 6, 62 + H(i) * 8, 1, i % 2 ? "oil" : "bone", .2);
		for (let i = 0; i < 4; i++) b.rect(290, 82 - i * 5, 60 - i * 8, 4, "wood", .6 - i * .1);
		lampiao(b, 84, 52);
		lampiao(b, 262, 44);
		for (let i = 0; i < 13; i++) {
			const x = 408 + i * 27, c = Math.sin((i + .6) / 13.5 * Math.PI), alto = 24 + c * 56;
			let ax = x, ay = 86;
			for (let k = 1; k <= 12; k++) {
				const t = k / 12, nx = x - Math.sin(t * 2.2) * 15 * c, ny = 86 - alto * t;
				b.line(ax, ay, nx, ny, 5 - (t > .7 ? 1 : 0), "wood", .5 - t * .4);
				ax = nx;
				ay = ny;
			}
		}
		b.line(396, 84, 756, 80, 5, "wood", .7);
		for (const [y, x0, x1] of [[
			60,
			424,
			720
		], [
			40,
			452,
			690
		]]) {
			b.line(x0, y, x1, y - 2, 2, "wood", .2);
			for (let x = x0; x < x1; x += 46) b.line(x, y, x, 86, 1, "wood", -.4);
		}
		for (let y = 40; y < 84; y += 5) b.rect(588, y, 9, 1, "wood", 1);
		b.rect(587, 38, 1, 48, "wood", .6);
		b.rect(597, 38, 1, 48, "wood", .6);
		for (let x = 770; x < 1110; x++) {
			const t = 46 + Math.sin(x * .05) * 8 + H(x >> 3, 2) * 12 + (Math.abs(x - 945) < 60 ? 40 - Math.abs(x - 945) * .6 : 0);
			for (let y = Math.round(t); y < 88; y++) b.p(x, y, "stone", (y % 9 === 0 || (x + Math.floor(y / 9) % 2 * 11) % 22 === 0 ? -1 : 0) + (y - t < 2 ? 1 : 0) + (H(x / 22 | 0, y / 9 | 0) - .5) * .7);
		}
		for (let i = 0; i < 26; i++) b.ell(900 + H(i, 41) * 92, 84 + H(i, 42) * 10, 2 + H(i, 43) * 3, 2, "stone", .4);
		for (let x = 1112; x < LARGO; x++) {
			const t = 10 - Math.min(0, (x - 1150) * -.1) * .15 + (x < 1140 ? (1140 - x) * 1.6 : 0) + Math.sin(x * .013) * 4;
			for (let y = Math.max(0, Math.round(t)); y < 88; y++) b.p(x, y, "wood", (y % 7 === 0 ? -1.2 : 0) + (H(x / 46 | 0, y / 7 | 0) - .5) * .7 + (y - t < 3 ? .9 : 0) - .1);
		}
		for (const y of [24, 59]) for (let x = 1130; x < LARGO; x++) {
			b.p(x, y, "bronze", .5);
			b.p(x, y + 1, "bronze", -.5);
		}
		for (const x of [
			1168,
			1222,
			1276,
			1392
		]) {
			b.rect(x - 7, 33, 15, 15, "wood", 1);
			b.rect(x - 5, 35, 11, 11, x === 1222 || x === 1392 ? "win" : "ink");
			b.rect(x, 35, 1, 11, "wood", .4);
			b.rect(x - 5, 40, 11, 1, "wood", .4);
		}
		for (let i = 0; i < 40; i++) b.ell(1120 + H(i, 44) * 310, 76 + H(i, 45) * 10, 1.6, 1.4, "bone", -.1);
		lampiao(b, 1296, 50);
		lampiao(b, 1366, 50);
		poe(b, [
			[
				150,
				95,
				barril
			],
			[
				176,
				96,
				corda
			],
			[
				300,
				96,
				barril
			],
			[
				398,
				95,
				barril
			],
			[
				690,
				95,
				cavalete
			],
			[
				800,
				96,
				corda
			],
			[
				1150,
				95,
				barril
			],
			[
				1164,
				97,
				barril
			],
			[
				1250,
				94,
				corda
			]
		]);
		for (let i = 0; i < 9; i++) puddle(b, 60 + i * 84, 112 + H(i, 46) * 56, 13 + H(i, 47) * 12, 3);
		return {
			longe,
			meio,
			frente: b,
			luzes: [
				[
					84,
					60,
					40,
					.5
				],
				[
					262,
					52,
					40,
					.45
				],
				[
					1222,
					42,
					36,
					.4
				],
				[
					1392,
					42,
					36,
					.4
				],
				[
					1296,
					56,
					38,
					.45
				],
				[
					1366,
					56,
					38,
					.45
				]
			]
		};
	}
	/** Rombo no casco: pregado por tábuas, ou aberto com a luz fria lá dentro. */
	const rombo = (aberta) => (b) => {
		b.poly([
			[-18, 0],
			[-20, -18],
			[-13, -30],
			[-15, -40],
			[-3, -37],
			[6, -44],
			[12, -34],
			[19, -28],
			[16, -14],
			[20, 0]
		], aberta ? "contra" : "ink", (x, y) => -.6 + (y + 44) * .02);
		if (aberta) {
			b.ell(2, -16, 6, 8, "eye");
			b.ell(2, -16, 3, 5, "hot");
			return;
		}
		for (const [x0, y0, x1, y1] of [
			[
				-22,
				-8,
				22,
				-12
			],
			[
				-20,
				-24,
				21,
				-18
			],
			[
				-16,
				-34,
				18,
				-32
			]
		]) {
			b.line(x0, y0, x1, y1, 4, "wood", .7);
			b.p(x0 + 2, y0, "bone", 1);
			b.p(x1 - 2, y1, "bone", 1);
		}
	};
	function aqueduto() {
		const [longe, meio, b] = camadas$1();
		for (let y = 0; y < 92; y++) for (let x = 0; x < 460; x++) longe.p(x, y, "mar", -.6 + y * .008 + (H(x >> 3, y >> 2) - .5) * .4);
		for (let i = 0; i < 9; i++) {
			const x = i * 54 + 20;
			for (let y = 24; y < 92; y++) for (let k = -16; k <= 16; k++) if (y > 24 + k * k / 12) longe.p(x + k, y, "sky", -1 + (y - 24) * .022);
			longe.rect(x - 1, 70, 2, 10, "eye");
		}
		for (let y = 74; y < 92; y++) for (let x = 0; x < 830; x++) meio.p(x, y, "mar", .3 + (Math.sin(x * .08 + y * 1.1) > .7 ? .9 : 0));
		for (const [cx, cy, R, g] of [[
			250,
			52,
			36,
			.3
		], [
			610,
			48,
			40,
			-.5
		]]) {
			for (let a = 0; a < 6.28; a += .012) for (let k = 0; k < 4; k++) meio.p(cx + Math.cos(a) * (R - k), cy + Math.sin(a) * (R - k), "wood", -.2 + (k === 0 ? .6 : 0));
			for (let j = 0; j < 10; j++) {
				const a = g + j * .628;
				if (j === 3) continue;
				meio.line(cx, cy, cx + Math.cos(a) * R, cy + Math.sin(a) * R, 2, "wood", -.5);
				meio.rect(cx + Math.cos(a) * R - 3, cy + Math.sin(a) * R - 2, 6, 5, "wood", .2);
			}
			meio.ell(cx, cy, 5, 5, "rust", .3);
			for (let k = 0; k < 5; k++) meio.line(cx - 10 + k * 5, cy + R, cx - 10 + k * 5, 78, 1, "water", .4 + k % 2 * .5);
		}
		for (let i = 0; i < 10; i++) {
			const x = i * 86 + 30;
			meio.rect(x, 0, 16, 78, "stone", -.4);
			meio.rect(x, 0, 4, 78, "stone", .2);
			for (let y = 6; y < 78; y += 9) meio.rect(x, y, 16, 1, "stone", -1.2);
			meio.rect(x - 4, 12, 24, 5, "stone", .2);
			if (i % 3 === 1) for (let k = 0; k < 7; k++) meio.line(x + 34 + k, 0, x + 35 + k, 78, 1, "water", k % 2 ? .9 : .2);
		}
		const vao = (x, y) => {
			const c = (x + 20) % 124 - 62, i = Math.floor((x + 20) / 124);
			return i !== 0 && i !== 11 && i !== 10 && Math.abs(c) < 40 && y > 18 + c * c / 62 && y < 82;
		};
		for (let y = 0; y < 88; y++) for (let x = 0; x < LARGO; x++) {
			if (vao(x, y)) continue;
			const borda = vao(x + 3, y) || vao(x - 3, y) || vao(x, y + 4);
			b.p(x, y, "stone", (y % 10 === 0 || (x + Math.floor(y / 10) % 2 * 12) % 24 === 0 ? -1 : 0) + (H(x / 24 | 0, y / 10 | 0, 3) - .5) * .7 + (borda ? .9 : -.2) + (H(x >> 2, y >> 2, 6) > .95 ? -.8 : 0));
		}
		for (let i = 0; i < 70; i++) {
			const x = H(i, 51) * LARGO, l = 5 + H(i, 52) * 22, y = H(i, 53) * 40;
			for (let k = 0; k < l; k++) if (!vao(Math.round(x), Math.round(y + k))) b.p(x, y + k, "water", .2 + H(i, k) * .5);
		}
		cobbles(b, 84, 180);
		for (let y = 84; y < 180; y++) for (let x = 0; x < LARGO; x++) if (Math.abs(y - 143 - Math.sin(x * .011) * 10) < 5 + Math.sin(x * .03) * 2 && x > 380 && x < 1120) b.p(x, y, "mar", .1 + (Math.sin(x * .12 + y * 1.4) > .75 ? 1 : 0));
		for (let x = 0; x < LARGO; x++) {
			const h = 6 + Math.sin(x * .05) * 4 + H(x >> 2, 71) * 7;
			for (let y = 88 - h; y < 88; y++) if (!vao(x, y) && H(x, y, 72) > .35) b.p(x, y, "kraken", -.9 + (88 - y) / h * .5 + (H(x, y, 73) > .9 ? .8 : 0));
		}
		for (let y = 120; y < 140; y++) for (let x = 120; x < 1300; x++) {
			const m = Math.abs(y - 130 - Math.sin(x * .013) * 4);
			if (m < 4.5) b.p(x, y, "mar", -.5 + (Math.sin(x * .15 - y * 1.3) > .85 ? .7 : 0));
			else if (m < 6) b.p(x, y, "stone", 1);
		}
		for (const x of [
			260,
			520,
			880,
			1210
		]) {
			const y = 130 + Math.sin(x * .013) * 4;
			b.rect(x - 7, y - 3, 15, 7, "ink");
			for (let k = -6; k <= 6; k += 3) b.rect(x + k, y - 3, 1, 7, "rust", .6);
			b.p(x - 2, y, "eye");
			b.p(x + 2, y, "eye");
		}
		for (let i = 8; i >= 0; i--) {
			const y = 81 - i * 8;
			b.rect(6, y, 100 - i * 11, 8, "stone", -.7);
			b.rect(6, y, 100 - i * 11, 3, "stone", 1.2);
			b.rect(105 - i * 11, y, 1, 8, "ink");
		}
		for (let x = -64; x <= 64; x++) {
			const c = Math.sqrt(1 - (x / 65) ** 2), y0 = 50 + c * 9, y1 = 80 + c * 12;
			for (let y = Math.round(y0); y < y1; y++) b.p(930 + x, y, "stone", .7 - Math.abs(x + 18) * .022 + (Math.round(y - c * 10) % 9 === 0 || (x + (Math.round(y - c * 10) / 9 & 1) * 9 + 90) % 18 === 0 ? -1 : 0));
		}
		b.ell(930, 50, 65, 11, "stone", 1);
		b.ell(930, 50, 58, 8, "ink");
		b.ell(930, 51, 56, 7, "mar", .7, .4);
		for (const y of [64, 82]) for (let x = -64; x <= 64; x++) {
			const c = Math.sqrt(1 - (x / 65) ** 2) * 10;
			b.p(930 + x, y + c, "rust", .8 - Math.abs(x + 18) * .02);
			b.p(930 + x, y + 1 + c, "rust", -.4);
		}
		b.poly([
			[958, 56],
			[966, 59],
			[976, 55],
			[973, 66],
			[964, 69],
			[960, 64]
		], "ink");
		for (let k = 0; k < 9; k++) b.line(962 + k, 64, 960 + k * 1.6, 97, 1, "water", k % 2 ? 1 : .3);
		b.ell(968, 98, 18, 4, "water", .6);
		for (const x of [
			186,
			434,
			700,
			1060,
			1180,
			1290,
			1372
		]) {
			b.rect(x - 4, 44, 8, 1, "bronze", 1);
			lampiao(b, x, 45);
		}
		for (const [x, l] of [
			[132, 30],
			[228, 44],
			[356, 26],
			[476, 40],
			[604, 34],
			[820, 46],
			[1004, 30],
			[1112, 40]
		]) {
			for (let y = 0; y < l; y += 2) b.rect(x, y, 1, 1, y % 4 ? "rust" : "stone", .6);
			b.poly([
				[x - 5, l],
				[x + 6, l],
				[x + 4, l + 9],
				[x - 3, l + 9]
			], "wood", (X) => .4 - (X - x) * .08);
			b.rect(x - 5, l, 12, 1, "rust", .8);
			b.rect(x - 4, l + 4, 9, 1, "rust", -.2);
			for (let k = 1; k < 6; k++) if (H(x, k) > .5) b.p(x + 1, l + 9 + k * 3, "water", .8);
		}
		for (let i = 1; i < 10; i++) {
			const cx = 42 + i * 124;
			for (let y = 84; y < 168; y++) {
				const d = (y - 84) * .55, w = 30 - (y - 84) * .1;
				for (let x = -w; x < w; x++) if (H(x + cx >> 1, y, 74) > .18) b.tint(cx + x + d, y, .55 * (1 - (y - 84) / 84) * (1 - Math.abs(x) / w));
			}
		}
		poe(b, [
			[
				150,
				95,
				barril
			],
			[
				300,
				96,
				corda
			],
			[
				610,
				95,
				barril
			],
			[
				1150,
				96,
				corda
			],
			[
				1240,
				95,
				barril
			]
		]);
		for (let i = 0; i < 16; i++) puddle(b, 220 + i * 74, 106 + H(i, 54) * 60, 18 + H(i, 55) * 14, 4);
		return {
			longe,
			meio,
			frente: b,
			luzes: [
				...[
					186,
					434,
					700,
					1060,
					1180,
					1290,
					1372
				].map((x) => [
					x,
					52,
					44,
					.5
				]),
				...[
					1,
					2,
					3,
					4,
					5,
					6,
					7,
					8,
					9
				].map((i) => [
					42 + i * 124 + 20,
					120,
					40,
					.22
				]),
				...[
					260,
					520,
					880,
					1210
				].map((x) => [
					x,
					130,
					14,
					.3
				])
			]
		};
	}
	const comporta = (aberta) => (b) => {
		b.rect(-22, -48, 45, 48, "stone", .9);
		b.rect(-17, -43, 35, 43, "ink");
		if (aberta) for (let y = -30; y < 0; y++) for (let x = -16; x < 18; x++) b.p(x, y, "mar", -.6 + (Math.sin(x * .6 + y) > .8 ? 1 : 0));
		const y1 = aberta ? -30 : 0;
		for (let x = -15; x < 18; x += 5) b.rect(x, -43, 2, 43 + y1, "rust", .6);
		for (let y = -38; y < y1; y += 9) b.rect(-17, y, 35, 2, "rust", .9);
		b.ell(0, -52, 7, 4, "bronze", .6);
		b.line(0, -56, 0, -48, 2, "bronze", 1);
	};
	const moinho = (q) => {
		q.poly([
			[-13, 0],
			[-8, -44],
			[8, -44],
			[13, 0]
		], "sal", (x, y) => .1 - x * .07 + (y % 7 === 0 ? -.6 : 0));
		q.poly([
			[-11, -44],
			[11, -44],
			[0, -56]
		], "rust", .3);
		q.rect(-3, -12, 7, 12, "ink");
		q.rect(-2, -34, 4, 6, "ink");
		for (let i = 0; i < 4; i++) {
			const a = .5 + i * Math.PI / 2, c = Math.cos(a), s = Math.sin(a);
			q.line(0, -46, c * 32, -46 + s * 32, 2, "wood", .4);
			for (let k = 10; k < 32; k += 4) q.line(c * k, -46 + s * k, c * k - s * 7, -46 + s * k + c * 7, 1, "bone", (k + i) % 3 ? .3 : -.8);
		}
		q.ell(0, -46, 3, 3, "bronze", .8);
	};
	const estatua = (v) => (q) => {
		const c = v % 3;
		q.poly([
			[-8, 0],
			[8, 0],
			[5, -22],
			[-5, -22]
		], "sal", (x, y) => -.2 - x * .1 + (Math.round(x * 2 + y * .3) % 5 === 0 ? -.5 : 0));
		q.ell(c === 1 ? -3 : 0, -27, 4, 5, "sal", 0);
		if (c === 0) {
			q.line(-4, -20, -9, -13, 3, "sal", .2);
			q.line(-9, -13, -3, -15, 2, "sal", .3);
		} else if (c === 1) q.line(-4, -20, -12, -24, 3, "sal", .1);
		else {
			q.poly([
				[-7, -8],
				[-5, -33],
				[6, -32],
				[8, -8]
			], "sal", -.3);
			q.ell(-1, -26, 3, 4, "sal", -1);
		}
		for (let i = 0; i < 4; i++) q.line(-7 + i * 4, 0, -8 + i * 5, -4 - H(i, v) * 4, 1, "sal", 1);
	};
	function estradaDoSal() {
		const [longe, meio, b] = camadas$1();
		ceu(longe, 0, 460, 92, 330, 40, "aurora");
		for (let x = 0; x < 460; x++) {
			const h = 66 + Math.sin(x * .02) * 9 + Math.sin(x * .047 + 1) * 4;
			for (let y = Math.round(h); y < 92; y++) longe.p(x, y, "sal", -.9 + (y - h < 2 ? .8 : 0) - (Math.sin(x * .02 + 1.2) > .2 ? .4 : 0));
		}
		for (let x = 0; x < 830; x++) {
			const h = 74 + Math.sin(x * .026 + 2) * 6;
			for (let y = Math.round(h); y < 92; y++) meio.p(x, y, "sal", -.3 + (y - h < 2 ? .9 : 0) + (Math.sin(x * .15 + y * .9) > .8 ? -.5 : 0));
		}
		for (const x of [
			60,
			238,
			320,
			420,
			640
		]) meio.spr(x, 82, moinho, { grande: true });
		for (let i = 0; i < 9; i++) {
			const x = 130 + i * 78;
			meio.poly([
				[x - 15, 84],
				[x, 66 - H(i) * 8],
				[x + 16, 84]
			], "sal", (X) => .5 - (X - x) * .06);
		}
		for (let y = 82; y < 180; y++) for (let x = 0; x < LARGO; x++) {
			const d = y - 82, racha = Math.abs(Math.sin(x * .09 + Math.sin(y * .12) * 2) + Math.sin(y * .21 + x * .03)) < .07, duna = Math.sin(x * .02 + y * .05);
			if (d < 3 + Math.sin(x * .07) * 2) continue;
			b.p(x, y, "sal", -.25 + duna * .3 + (racha ? -1 : 0) + (H(x >> 1, y, 5) - .5) * .5 + (H(x, y, 7) > .985 ? 1.3 : 0));
		}
		for (const [x, y, w, h] of [
			[
				440,
				112,
				70,
				16
			],
			[
				560,
				142,
				84,
				20
			],
			[
				470,
				156,
				60,
				14
			],
			[
				680,
				148,
				54,
				14
			],
			[
				1170,
				150,
				80,
				16
			],
			[
				300,
				158,
				56,
				12
			]
		]) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
			const borda = j < 2 || j >= h - 2 || i < 2 || i >= w - 2;
			b.p(x + i + j * .6, y + j, borda ? "sal" : "aurora", borda ? 1 : .8 + (Math.sin(i * .2 + j) > .8 ? .9 : 0) + j * .04);
		}
		for (let x = 20; x < 420; x += 34) {
			b.line(x, 88, x + 2, 64, 2, "wood", .2);
			if (x < 380) {
				b.line(x + 2, 66, x + 36, 69, 1, "bone", -.4);
				b.line(x + 1, 76, x + 35, 78, 1, "bone", -.6);
			}
		}
		for (const x of [470, 690]) b.spr(x, 90, moinho, { grande: true });
		for (let i = 0; i < 17; i++) {
			const x = 786 + i * 19, y = 88 + i % 3 * 3;
			b.shade(x + 2, y, 9, 2, -.8);
			b.spr(x, y, estatua(i), { flip: true });
		}
		for (let x = 1120; x < LARGO; x++) {
			const t = 26 + Math.abs(x - 1330) * .16 + Math.sin(x * .09) * 3;
			for (let y = Math.round(t); y < 90; y++) b.p(x, y, "sal", -.5 + (y - t < 3 ? 1.2 : 0) + (Math.sin(x * .13 + Math.sin(y * .1) * 2) > .7 ? .5 : 0) + (H(x >> 2, y >> 2, 8) - .5) * .5);
		}
		for (const x of [
			1186,
			1254,
			1404
		]) {
			b.rect(x - 7, 50, 15, 20, "sal", 1.2);
			b.rect(x - 5, 52, 11, 16, "ink");
			b.rect(x, 52, 1, 16, "sal", .4);
			b.rect(x - 5, 59, 11, 1, "sal", .4);
			for (let i = 0; i < 4; i++) b.line(x - 5 + i * 3, 52, x - 5 + i * 3, 55 + H(i, x) * 6, 1, "sal", 1);
		}
		poe(b, [
			[
				120,
				95,
				barril
			],
			[
				140,
				96,
				corda
			],
			[
				420,
				95,
				barril
			],
			[
				760,
				96,
				corda
			]
		]);
		for (let x = 0; x < 1120; x++) {
			const c = 124 + Math.sin(x * .011) * 10 + Math.sin(x * .037) * 3;
			for (let y = c - 7; y < c + 7; y++) if (H(x >> 1, y | 0, 91) > .2) b.tint(x, y, -.8 * (1 - (Math.abs(y - c) / 7) ** 2));
			if (x % 11 === 0) {
				const p = x % 22 ? -2.5 : 2.5;
				b.ell(x, c + p, 2, 1.2, "sal", -1.6);
				b.p(x + 1, c + p - 1, "sal", .9);
			}
		}
		for (const x of [
			90,
			262,
			418,
			598,
			742,
			912,
			1060
		]) {
			const y = 140 + H(x, 92) * 24;
			for (const d of [0, 5]) {
				b.ell(x + d, y, 2.6, 1.4, "wood", -.6);
				b.rect(x + d - 2, y - 2, 3, 2, "wood", -.3);
				b.p(x + d + 2, y - 1, "sal", 1.2);
			}
		}
		for (const [x0, x1] of [
			[150, 214],
			[520, 590],
			[980, 1040]
		]) {
			for (const x of [x0, x1]) b.line(x, 90, x, 58, 2, "wood", .1);
			for (let x = x0; x <= x1; x++) {
				const y = 60 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6;
				b.p(x, y, "bone", -.4);
			}
			for (let k = 0; k < 3; k++) {
				const x = x0 + 10 + k * (x1 - x0 - 20) / 2, y = 60 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 6, l = 10 + H(x, k) * 8;
				b.poly([
					[x - 5, y],
					[x + 5, y],
					[x + 6, y + l],
					[x + 1, y + l - 3],
					[x - 4, y + l]
				], k === 1 ? "rust" : "cloth", (X) => .4 - (X - x) * .08);
				for (let j = 0; j < l; j += 3) b.p(x - 3 + j % 6, y + j, "sal", 1.4);
			}
		}
		b.spr(300, 104, (q) => {
			q.poly([
				[-40, -4],
				[-34, -18],
				[30, -22],
				[44, -12],
				[34, 0],
				[-30, 2]
			], "wood", (x, y) => -.3 + (Math.round(y + x * .1 + 90) % 5 === 0 ? -1 : 0));
			q.poly([
				[-34, -18],
				[30, -22],
				[36, -17],
				[-30, -13]
			], "ink");
			for (let x = -38; x < 42; x++) for (let y = -22; y < 2; y++) if (H(x, y, 95) > .72 && y < -6 + Math.sin(x * .3) * 4) q.p(x, y, "sal", .9);
			q.line(4, -20, 10, -52, 2, "wood", -.2);
			q.poly([
				[10, -50],
				[28, -34],
				[11, -30]
			], "cloth", -.4);
		});
		b.spr(1010, 102, (q) => {
			q.rect(-22, -14, 40, 10, "wood", -.1);
			for (let x = -22; x < 18; x += 6) q.rect(x, -14, 1, 10, "wood", -.9);
			for (let a = 0; a < 6.3; a += .05) q.p(-26 + Math.cos(a) * 9, -6 + Math.sin(a) * 9, "wood", .3);
			for (let a = 0; a < 6.3; a += .79) q.line(-26, -6, -26 + Math.cos(a) * 9, -6 + Math.sin(a) * 9, 1, "wood", -.3);
			q.line(18, -8, 34, 2, 2, "wood", .1);
			for (let i = 0; i < 6; i++) q.ell(-14 + i * 6, -16 - i % 2 * 2, 3, 2, "sal", 1);
		});
		const CRUZ = [
			44,
			340,
			650,
			860,
			1090
		];
		for (const x of CRUZ) {
			const y = 100;
			b.rect(x - 1, 74, 3, 26, "wood", .2);
			b.rect(x - 7, 79, 15, 3, "wood", .5);
			b.poly([
				[x + 2, 80],
				[x + 8, 81],
				[x + 6, 90],
				[x + 3, 88]
			], "rust", .1);
			b.ell(x, y, 6, 2, "sal", .8);
			for (const d of [-4, 3]) {
				b.rect(x + d, 96, 2, 4, "bone", .6);
				b.p(x + d, 95, "fire");
				b.p(x + d, 94, "hot");
			}
		}
		for (let i = 0; i < 26; i++) {
			const x = H(i, 93) * LARGO, y = 104 + H(i, 94) * 70;
			for (const [dx, h] of [
				[-3, 7],
				[0, 12],
				[3, 6],
				[-1, 9]
			]) b.line(x + dx, y, x + dx * 1.6, y - h, 2, "sal", 1.5 - h * .06);
			b.p(x, y - 12, "hot");
			b.shade(x, y + 1, 6, 2, -.6);
		}
		return {
			longe,
			meio,
			frente: b,
			luzes: CRUZ.map((x) => [
				x,
				92,
				30,
				.4
			])
		};
	}
	const veu = (aberta) => (b) => {
		b.poly([
			[-22, 0],
			[-20, -40],
			[-8, -52],
			[9, -52],
			[21, -40],
			[23, 0]
		], "sal", 1);
		b.poly([
			[-16, 0],
			[-15, -36],
			[-6, -45],
			[7, -45],
			[16, -36],
			[17, 0]
		], aberta ? "aurora" : "ink", aberta ? 1 : 0);
		const abre = aberta ? 9 : 0;
		for (const s of [-1, 1]) for (let i = 0; i < 16 - abre; i++) {
			const x = s * (16 - i);
			b.line(x, -38 + i * -.4, x + s * (aberta ? 1 : 0), -1, 1, "bone", i % 4 === 0 ? -.6 : .6 - i % 3 * .2);
		}
	};
	const pilar = (h, torto) => (q) => {
		for (let y = 0; y < h; y++) {
			const x = Math.sin(y * .03) * torto;
			q.rect(x - 8 + (y > h - 5 ? -2 : 0), -y, 16 + (y > h - 5 ? 4 : 0), 1, "contra", y % 11 === 0 ? -1 : .2);
			q.p(x - 7, -y, "contra", 1.1);
			if (y % 22 > 7 && y % 22 < 15) {
				const a = (y % 22 - 7) / 8 * Math.PI;
				q.p(x + Math.cos(a) * 4, -y, "eye");
			}
		}
	};
	const alga = (q) => {
		for (let k = -2; k < 3; k++) {
			let x = k * 4;
			for (let y = 0; y < 34 + k * 5; y++) {
				x += Math.sin(y * .22 + k) * .5;
				q.rect(x, -y, 2, 1, "kraken", -.2 + y * .02);
			}
		}
	};
	const coral = (q) => {
		q.line(0, 0, 0, -12, 3, "nacar", 0);
		q.line(0, -8, -8, -18, 2, "nacar", .4);
		q.line(0, -10, 8, -20, 2, "nacar", .2);
		q.line(-5, -14, -5, -22, 1, "nacar", .6);
		for (const [x, y] of [
			[-8, -19],
			[8, -21],
			[-5, -23],
			[0, -14]
		]) q.ell(x, y, 1.5, 1.5, "eye");
	};
	function fundoDoMar() {
		const [longe, meio, b] = camadas$1();
		for (let y = 0; y < 94; y++) for (let x = 0; x < 460; x++) {
			const dx = x - 270, dy = (y - 20) * 2, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), n = Math.sin(a * 3 + r * .06) + Math.sin(a * 5 - r * .08) * .4;
			longe.p(x, y, "abismo", .9 - r / 230 + (n > .6 ? .8 : n < -.7 ? -.6 : 0));
		}
		for (let i = 0; i < 7; i++) {
			const x = i * 70 + 10;
			for (let k = 0; k < 40; k++) {
				const t = k / 40;
				longe.rect(x + Math.sin(t * 2.6) * 26, 92 - t * 66, 5 - t * 3, 2, "contra", -.7);
			}
		}
		for (let k = 0; k < 16; k++) {
			const t = k / 15, cx = 330 - t * 120 + Math.sin(t * 3) * 10, cy = -10 + t * 100, a = k % 2;
			for (let q = 0; q < 6.28; q += .03) for (let e = 0; e < 3; e++) longe.p(cx + Math.cos(q) * (a ? 4 : 9 - e), cy + Math.sin(q) * (a ? 9 - e : 5), "rust", -.6 + (e === 0 ? .5 : 0) - t * .3);
		}
		for (let x = 0; x < 830; x++) for (let y = 78 + Math.round(Math.sin(x * .04) * 3); y < 94; y++) meio.p(x, y, "afogado", -.6 + (H(x >> 2, y) - .5) * .5);
		for (const [x, h, t] of [
			[
				70,
				60,
				4
			],
			[
				150,
				34,
				-8
			],
			[
				330,
				72,
				2
			],
			[
				400,
				46,
				10
			],
			[
				560,
				80,
				-3
			],
			[
				640,
				54,
				8
			],
			[
				760,
				66,
				0
			]
		]) meio.spr(x, 86, pilar(h, t), { grande: true });
		for (const [x, w, inc, f] of [
			[
				210,
				90,
				-.18,
				0
			],
			[
				470,
				70,
				.22,
				1
			],
			[
				700,
				110,
				-.1,
				0
			]
		]) {
			for (let i = 0; i < w; i++) {
				const u = i / w, alto = Math.sin(u * Math.PI) * 22 + 4, base = 88 + (i - w / 2) * inc;
				for (let y = 0; y < alto; y++) meio.p(x + i - w / 2, base - y, "wood", -.9 + (y % 5 === 0 ? -.6 : 0) + (y > alto - 2 ? .6 : 0) + (H(i >> 3, y >> 2, 83) > .9 ? -1 : 0));
			}
			const mx = x + (f ? -10 : 8);
			meio.line(mx, 68, mx + (f ? -14 : 12), 20, 2, "wood", -.6);
			meio.line(mx + (f ? -9 : 8), 40, mx + (f ? 6 : -10), 46, 1, "wood", -.8);
		}
		for (let y = 84; y < 180; y++) for (let x = 0; x < LARGO; x++) {
			const onda = Math.sin(x * .09 + Math.sin(y * .21 + x * .01) * 2.2 + y * .35), gx = Math.floor(x / 30), gy = Math.floor(y / 14);
			let a = 99, z = 99;
			for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) {
				const q = gx + i, r = gy + j, d = Math.hypot((q + .2 + H(q, r, 81) * .6) * 30 - x, ((r + .2 + H(q, r, 82) * .6) * 14 - y) * 1.6);
				if (d < a) {
					z = a;
					a = d;
				} else if (d < z) z = d;
			}
			const poca = Math.sin(x * .021 + y * .05) + Math.sin(x * .047 - y * .11) * .6 + H(x >> 2, y >> 1, 90) * .15 > 1.42;
			b.p(x, y, poca ? "afogado" : "mud", poca ? -.9 + (Math.sin(x * .2 + y) > .85 ? .6 : 0) : z - a < 1.6 ? -1.3 : -.2 + (onda > .65 ? .6 : onda < -.7 ? -.4 : 0) + (H(x >> 1, y, 9) - .5) * .3 - (y - 84) * .002);
		}
		for (let x = 0; x < 410; x++) {
			const t = 40 + Math.sin(x * .03) * 10 + x * .09 + H(x >> 3, 4) * 7;
			for (let y = Math.round(t); y < 88; y++) b.p(x, y, "stone", -.5 + (y - t < 3 ? .9 : 0) + (H(x >> 3, y >> 2, 5) - .5) * .9);
		}
		for (let i = 0; i < 12; i++) {
			const x = 424 + i * 28, c = Math.sin((i + 1) / 13 * Math.PI);
			for (let k = 0; k < 60; k++) {
				const t = k / 60;
				b.ell(x + Math.sin(t * 2.4) * 17 * c, 88 - t * (34 + c * 44), 3 - t * 1.6, 2, "bone", .3 - t * .5, .8);
			}
		}
		b.poly([
			[772, 60],
			[796, 64],
			[802, 78],
			[792, 88],
			[764, 84],
			[704, 87],
			[700, 83],
			[744, 72]
		], "bone", (x, y) => .3 - (y - 60) * .03 + (Math.round(x * .3 + y) % 9 === 0 ? -.5 : 0));
		b.poly([
			[776, 72],
			[786, 71],
			[788, 78],
			[779, 80]
		], "ink");
		b.line(706, 84, 770, 76, 1, "bone", -1);
		b.line(702, 92, 774, 90, 3, "bone", -.1);
		b.line(774, 90, 794, 84, 3, "bone", -.3);
		for (const [x, w, h, t] of [
			[
				830,
				70,
				62,
				6
			],
			[
				916,
				52,
				44,
				-7
			],
			[
				984,
				84,
				70,
				4
			]
		]) {
			for (let y = 0; y < h; y++) for (let i = 0; i < w; i++) {
				const X = x + i + (h - y) * t * .03;
				b.p(X, 88 - y, "contra", (y % 12 === 0 || (i + Math.floor(y / 12) % 2 * 9) % 18 === 0 ? -1 : 0) + (i < 4 ? .9 : 0) + (y > h - 3 ? 1 : 0));
			}
			for (let a = 0; a < 14; a += .12) b.p(x + w / 2 + Math.cos(a) * a * 1.1, 88 - h * .55 + Math.sin(a) * a, "eye");
		}
		for (let i = 0; i < 24; i++) b.rect(820 + H(i, 61) * 270, 84 + H(i, 62) * 9, 5 + H(i) * 6, 4, "contra", .4);
		for (let i = 0; i < 4; i++) b.rect(1230 - i * 10, 70 + i * 5, 200 + i * 20, 5, "contra", 1 - i * .25);
		for (const x of [
			1240,
			1282,
			1380,
			1422
		]) b.spr(x, 76, pilar(72, 0), { grande: true });
		for (const [x, y, f] of [
			[
				250,
				95,
				coral
			],
			[
				300,
				92,
				alga
			],
			[
				382,
				94,
				coral
			],
			[
				520,
				95,
				coral
			],
			[
				690,
				94,
				alga
			],
			[
				815,
				95,
				coral
			],
			[
				905,
				93,
				alga
			],
			[
				1080,
				95,
				coral
			],
			[
				1120,
				92,
				alga
			],
			[
				1190,
				95,
				coral
			]
		]) b.spr(x, y, f);
		const VELAS = [
			96,
			344,
			600,
			742,
			960,
			1170,
			1300
		];
		for (const x of VELAS) for (let j = 0; j < 5; j++) {
			const vx = x + (H(x, j, 84) - .5) * 22, vy = 96 + H(x, j, 85) * 8, h = 3 + H(x, j, 86) * 5;
			b.rect(vx, vy - h, 2, h, "bone", .5);
			b.p(vx, vy - h - 1, "fire");
			b.p(vx, vy - h - 2, "hot");
			b.ell(vx + 1, vy, 2, 1, "bone", -.3);
		}
		for (const [x0, x1] of [[1240, 1282], [1380, 1422]]) for (let x = x0; x <= x1; x++) {
			const y = 30 + Math.sin((x - x0) / (x1 - x0) * Math.PI) * 10;
			b.p(x, y, "cloth", .3);
			if ((x - x0) % 7 === 3) b.poly([
				[x - 2, y],
				[x + 2, y],
				[x + 1, y + 7],
				[x - 1, y + 6]
			], (x >> 3) % 2 ? "rust" : "nacar", .2);
		}
		for (let i = 0; i < 40; i++) {
			const x = H(i, 87) * LARGO, y = 100 + H(i, 88) * 74;
			if (H(i, 89) < .5) {
				b.ell(x, y, 2.5, 1.6, "nacar", .6);
				b.line(x - 2, y, x + 2, y - 1, 1, "nacar", -.4);
			} else {
				b.line(x, y, x + 9, y, 1, "bone", .4);
				for (let j = 1; j < 9; j += 2) b.line(x + j, y - 2, x + j - 1, y + 2, 1, "bone", -.1);
				b.ell(x + 10, y, 2, 1.5, "bone", .6);
			}
		}
		for (let i = 0; i < 60; i++) {
			const x = H(i, 63) * LARGO, y = 98 + H(i, 64) * 78, k = H(i, 65);
			if (k < .3) b.p(x, y, "eye");
			else if (k < .7) b.ell(x, y, 2, 1, "bone", .1);
			else {
				b.line(x, y, x + 7, y - 1, 1, "bone", .2);
				for (let j = 0; j < 7; j += 2) b.line(x + j, y - 2, x + j, y + 1, 1, "bone", -.1);
			}
		}
		return {
			longe,
			meio,
			frente: b,
			luzes: [
				[
					250,
					78,
					30,
					.35
				],
				[
					382,
					78,
					30,
					.35
				],
				[
					520,
					78,
					30,
					.35
				],
				[
					815,
					78,
					30,
					.35
				],
				[
					1080,
					78,
					30,
					.35
				],
				[
					1190,
					78,
					30,
					.35
				],
				[
					865,
					54,
					34,
					.3
				],
				[
					1026,
					48,
					34,
					.3
				],
				[
					1330,
					40,
					90,
					.3
				],
				...VELAS.map((x) => [
					x,
					92,
					34,
					.45
				])
			]
		};
	}
	const limiar = (aberta) => (b) => {
		b.poly([
			[-24, 0],
			[-21, -54],
			[-12, -62],
			[13, -62],
			[22, -54],
			[25, 0]
		], "contra", (x) => .9 - Math.abs(x) * .02);
		b.poly([
			[-16, 0],
			[-14, -44],
			[0, -54],
			[15, -44],
			[17, 0]
		], aberta ? "abismo" : "ink", (x, y) => aberta ? 1.6 + Math.sin(Math.hypot(x, y + 24) * .7) : 0);
		if (!aberta) {
			b.poly([
				[-15, 0],
				[-13, -43],
				[0, -52],
				[14, -43],
				[16, 0]
			], "contra", (x, y) => -.5 + (x === 0 ? -1 : 0) + (y % 13 === 0 ? -.6 : 0));
			b.ell(0, -26, 8, 4, "ink");
			b.ell(0, -26, 3, 3, "bronze", .8);
		} else {
			b.ell(0, -26, 9, 5, "win");
			b.ell(0, -26, 2, 5, "ink");
		}
	};
	// src/arte/bichos.js
	function lampadeiro(b, t, e, k) {
		const s = Math.sin(t * 2) * 1.2, ergue = e === "prepara" ? k * 9 : e === "golpe" ? -5 : 0;
		b.line(-4, -9, -6 + (e === "persegue" ? s * 2 : 0), 0, 3, "cloth", -.7);
		b.line(4, -9, 5 - (e === "persegue" ? s * 2 : 0), 0, 3, "cloth", -.5);
		b.poly([
			[-10, -5],
			[10, -4],
			[8, -24],
			[4, -34],
			[-5, -34],
			[-9, -22]
		], "cloth", (x, y) => .3 - x * .07 + ((Math.round(x + y * .4) + 90) % 6 === 0 ? -.8 : 0));
		for (let i = -9; i < 10; i += 3) b.line(i, -5, i + H(i + 20) * 2 - 1, -2, 1, "cloth", -1);
		b.line(-7, -13, 7, -11, 2, "oil", -.3);
		b.rect(-2, -14, 4, 4, "bronze", .9);
		b.line(6, -29, 11, -18, 3, "cloth", -.4);
		b.ell(11, -16, 2, 2, "flesh", .2);
		b.line(-6, -30, -13, -25 - ergue, 3, "cloth", .4);
		b.ell(-14, -24 - ergue, 2, 2, "flesh", .5);
		b.line(-14, -4 - ergue, -15, -50 - ergue, 1, "wood", 1.4);
		b.line(-15, -50 - ergue, -22, -48 - ergue, 1, "bronze", 1);
		b.rect(-24, -47 - ergue, 5, 2, "bronze", 1.2);
		b.rect(-24, -45 - ergue, 5, 6, k > .5 ? "hot" : "eye");
		b.rect(-24, -39 - ergue, 5, 1, "bronze", .6);
		b.rect(-6, -47 + s * .4, 12, 13, "bronze", .2);
		b.rect(-5, -45 + s * .4, 10, 9, e === "atordoado" ? "ink" : "ember");
		b.ell(-1, -41 + s * .4, 2.5, 3.5, e === "atordoado" ? "ember" : "fire");
		for (const x of [
			-6,
			-1,
			5
		]) b.rect(x, -46 + s * .4, 1, 11, "bronze", 1);
		b.poly([
			[-9, -47],
			[9, -47],
			[4, -53],
			[-4, -53]
		], "rust", (x) => .6 - x * .08);
		b.rect(-1, -56, 2, 3, "rust", 1);
	}
	function caranguejo(b, t, e, k) {
		const a = e === "golpe" ? t * 9 : e === "persegue" ? t * 3 : t * .6, ergue = e === "prepara" ? k * 12 : 0;
		for (let i = 0; i < 4; i++) for (const s of [-1, 1]) {
			const x = s * (6 + i * 3), p = Math.sin(a + i * 1.7 + s) * 2;
			b.line(x, -8, x + s * 8, -12 + i * 2 + p, 2, "rust", .3);
			b.line(x + s * 8, -12 + i * 2 + p, x + s * 11, p * .4, 1, "rust", 0);
		}
		b.ell(0, -9, 15, 6, "rust", .1);
		b.poly([
			[-20, -10],
			[-15, -22],
			[-4, -29],
			[10, -28],
			[19, -20],
			[22, -10]
		], "wood", (x, y) => .6 - x * .03 + ((Math.round(y - x * .12) + 90) % 5 === 0 ? -1.2 : 0));
		b.line(-20, -10, 22, -10, 2, "wood", 1);
		b.line(-14, -22, 18, -21, 1, "bronze", .4);
		for (let i = 0; i < 9; i++) b.ell(-15 + H(i, 2) * 33, -12 - H(i, 3) * 13, 1.6, 1.6, "bone", .2);
		b.line(8, -28, 6, -36, 1, "wood", .5);
		b.line(6, -36, 12, -33, 1, "bone", -.2);
		for (const x of [-12, -8]) {
			b.line(x, -9, x - 1, -15, 1, "rust", .8);
			b.ell(x - 1, -16, 1.5, 1.5, e === "prepara" && k > .5 ? "hot" : "eye");
		}
		const g = (x, y, r) => {
			b.ell(x, y, r, r * .8, "rust", .6);
			b.poly([
				[x - r, y],
				[x - r * 2.1, y - r * .9 - ergue * .2],
				[x - r * .6, y - r * .7]
			], "rust", 1);
			b.poly([
				[x - r, y + 1],
				[x - r * 2, y + r * .7],
				[x - r * .4, y + r * .6]
			], "bone", .2);
		};
		b.line(-12, -7, -19, -9 - ergue, 3, "rust", .4);
		g(-22, -10 - ergue, 5);
		b.line(12, -6, 17, -4, 2, "rust", 0);
		b.ell(19, -4, 3, 2.5, "rust", .3);
	}
	function afogado(b, t, e, k) {
		const s = Math.sin(t * 1.6), mexe = e === "persegue" ? Math.sin(t * 5) * 2 : 0, u = e === "prepara" ? k : 0;
		b.line(-4, -10, -5 + mexe, 0, 4, "afogado", -.6);
		b.line(4, -10, 5 - mexe, 0, 4, "afogado", -.8);
		b.ell(0, -19, 10, 12, "afogado", .1);
		b.poly([
			[-9, -24],
			[9, -26],
			[11, -10],
			[5, -7],
			[0, -12],
			[-6, -8],
			[-11, -11]
		], "mar", (x, y) => -.2 - x * .05 + ((x + y + 90) % 7 === 0 ? -.6 : 0));
		b.ell(-3, -34 + s * .5, 6, 6.5, "afogado", .3);
		b.ell(-6, -35 + s * .5, 1.5, 2, "ink");
		b.ell(0, -35 + s * .5, 1.5, 2, "ink");
		b.p(-6, -35 + s * .5, "eye");
		b.p(0, -35 + s * .5, "eye");
		b.ell(-4, -30 + s * .5, 2.5, 1 + u * 2, "ink");
		for (let i = 0; i < 7; i++) b.line(-8 + i * 2, -39 + Math.abs(i - 3), -10 + i * 2.6 + s, -30 + H(i, 5) * 9, 1, i % 2 ? "water" : "kraken", .2);
		const y = e === "golpe" ? -18 : -20 - u * 18, x = e === "golpe" ? -29 : -17 + u * 4;
		b.line(-7, -25, x + 6, y + 4, 4, "afogado", .3);
		b.line(x + 6, y + 4, x, y, 3, "afogado", .5);
		for (const q of [
			-3,
			0,
			3
		]) b.line(x, y, x - 4, y + q, 1, "bone", .6);
		b.line(8, -24, 13, -12 + s, 3, "afogado", -.4);
		for (let i = 0; i < 5; i++) {
			const p = (t * 18 + i * 13) % 30;
			b.p(-12 + i * 6, -30 + p, "water", 1.4);
		}
	}
	function sanguessuga(b, t, e, k) {
		const pula = e === "golpe";
		for (let i = 9; i >= 0; i--) {
			const x = -9 + i * (pula ? 2.8 : 2.1 - (e === "prepara" ? k * .7 : 0)), y = -4 - (pula ? 2 : Math.max(0, Math.sin(i * .9 - t * 6)) * (e === "prepara" ? 2 + k * 5 : 3));
			b.ell(x, y, 2.6 - i * .12, 3.4 - i * .18, "rust", -.5 + (i % 3 === 0 ? .6 : 0));
			b.p(x, y - 3, "flesh", .8);
		}
		b.ell(-11, -5, 3, 3.6, "flesh", .8);
		b.ell(-12, -5, 1.8, 2.4, "ink");
		for (const [x, y] of [
			[-13, -7],
			[-13, -3],
			[-11, -7],
			[-11, -3]
		]) b.p(x, y, "bone", 2);
	}
	function salgado(b, t, e, k) {
		const vivo = e !== "parado", s = vivo ? Math.sin(t * 2) : 0, anda = e === "persegue" ? Math.sin(t * 4) * 2 : 0, u = e === "prepara" ? k : 0;
		b.poly([
			[-9 + anda, 0],
			[9 - anda, 0],
			[7, -24],
			[-7, -24]
		], "sal", (x, y) => -.1 - x * .1 + (Math.round(x * 2 + y * .3) % 5 === 0 ? -.6 : 0));
		b.poly([
			[-8, -22],
			[8, -22],
			[6, -33],
			[-6, -33]
		], "sal", .1);
		b.ell(-2, -38 + s * .4, 5, 5.5, "sal", .2);
		b.poly([
			[-8, -34],
			[-6, -45],
			[3, -46],
			[7, -34],
			[4, -37],
			[-5, -37]
		], "sal", -.4);
		if (vivo) {
			b.line(-5, -38, -3, -38, 1, "ember");
			b.p(0, -38, "ember");
			for (const l of [
				[
					-3,
					-30,
					1,
					-22
				],
				[
					1,
					-22,
					-3,
					-14
				],
				[
					-3,
					-14,
					2,
					-6
				],
				[
					4,
					-28,
					2,
					-22
				]
			]) b.line(...l, 1, k > .5 ? "fire" : "ember");
		} else b.ell(-4, -37, 2, 2, "sal", -1);
		const y = e === "golpe" ? -12 : vivo ? -18 - u * 24 : -17, x = e === "golpe" ? -27 : vivo ? -15 + u * 6 : -6;
		b.line(-6, -30, x + 4, y - 4, 4, "sal", .2);
		b.line(x + 4, y - 4, x, y, 3, "sal", .4);
		if (vivo) {
			b.poly([
				[x - 5, y - 4],
				[x + 3, y - 5],
				[x + 2, y + 5],
				[x - 8, y + 3]
			], "sal", .9);
			b.line(x - 7, y + 2, x - 10, y + 5, 1, "sal", 1.5);
		}
		b.line(6, -30, 10, -18, 3, "sal", -.4);
		for (let i = 0; i < 6; i++) b.line(-9 + i * 3.6, 0, -11 + i * 4.4, -4 - H(i, 7) * 5, 1, "sal", 1);
	}
	function ave(b, t, e, k) {
		const mergulha = e === "golpe", chao = e === "volta" || e === "atordoado", w = mergulha ? -.9 : chao ? .7 : Math.sin(t * 9), y0 = -8;
		for (const s of [-1, 1]) {
			const x1 = s * 10 + (mergulha ? 8 : 0), y1 = y0 - w * 9 - 2, x2 = s * 20 + (mergulha ? 16 : 2), y2 = y0 - w * 12 + 3;
			b.poly([
				[s * 2, -10],
				[x1, y1 - 1],
				[x2, y2],
				[x1, y1 + 5],
				[s * 2 + 3, -6]
			], "sal", s < 0 ? .2 : -.5);
			for (let i = 0; i < 4; i++) b.line(x1 + (x2 - x1) * i / 4, y1 + 3 + (y2 - y1) * i / 4, x1 + (x2 - x1) * i / 4 + 2, y1 + 8 + (y2 - y1) * i / 4, 1, "bone", -.3);
		}
		b.ell(1, y0, 7, 3.6, "sal", .3);
		for (let i = -2; i < 5; i += 2) b.line(i, -10, i + 1, -6, 1, "bone", -.6);
		b.poly([
			[6, -9],
			[15, -11],
			[15, -5],
			[6, -6]
		], "sal", -.2);
		b.line(-5, -9, -9, -12, 3, "sal", .5);
		b.ell(-10, -13, 3, 2.6, "bone", .4);
		b.poly([
			[-12, -14],
			[-20, -11],
			[-12, -11]
		], "rust", e === "prepara" ? 1.4 : .5);
		b.p(-11, -14, e === "prepara" && k > .4 ? "hot" : "ember");
		if (chao) {
			b.line(-1, -5, -2, 0, 1, "rust", .6);
			b.line(3, -5, 4, 0, 1, "rust", .6);
		}
	}
	function devoto(b, t, e, k) {
		const s = Math.sin(t * 1.8), reza = e === "prepara" ? k : e === "golpe" ? 1 : 0;
		b.poly([
			[-11, 0],
			[11, 0],
			[7, -20],
			[4, -35],
			[-5, -35],
			[-8, -20]
		], "contra", (x, y) => .3 - x * .08 + ((Math.round(x * 1.4 - y * .15) + 90) % 6 === 0 ? -.8 : 0));
		for (let i = -10; i < 11; i += 3) b.line(i, 0, i + s * .5, -4, 1, "contra", -1);
		b.poly([
			[-8, -31],
			[-6, -47],
			[1, -51],
			[7, -45],
			[7, -31],
			[2, -28],
			[-4, -28]
		], "contra", (x) => .5 - x * .1);
		b.ell(-3, -38, 4.5, 6, "nacar", .5);
		for (let a = 0; a < 9; a += .3) b.p(-3 + Math.cos(a) * a * .42, -38 + Math.sin(a) * a * .55, reza > .5 ? "eye" : "ink");
		const y = -26 - reza * 14;
		b.line(-6, -29, -13, y, 4, "contra", .6);
		b.ell(-14, y, 2, 2, "afogado", .6);
		b.line(6, -29, reza ? 13 : 11, reza ? y : -17, 4, "contra", -.2);
		b.ell(reza ? 14 : 11, reza ? y : -15, 2, 2, "afogado", .3);
		b.line(-14, y + 24, -14, y - 14, 2, "nacar", .3);
		for (let a = 0; a < 10; a += .2) b.p(-14 + Math.cos(a) * (1 + a * .55), y - 20 + Math.sin(a) * (1 + a * .55), reza > .3 ? "eye" : "nacar", 1);
		if (reza) for (let i = 0; i < 6; i++) {
			const a = t * 3 + i;
			b.p(-14 + Math.cos(a) * 11, y - 20 + Math.sin(a) * 11, "eye");
		}
	}
	function cria(b, t, e, k) {
		const corre = e === "persegue" ? t * 9 : t, pula = e === "golpe", u = e === "prepara" ? k : 0, d = u * 4;
		for (const [x, f] of [
			[-7, 0],
			[-3, 2],
			[9, 1],
			[13, 3]
		]) {
			const p = pula ? x < 0 ? -6 : 6 : Math.sin(corre + f * 1.6) * 3;
			b.line(x, -10 + d, x + p * .5, -5, 3, "kraken", f % 2 ? -.7 : -.1);
			b.line(x + p * .5, -5, x + p, pula ? -3 : 0, 2, "kraken", f % 2 ? -.8 : -.2);
		}
		b.ell(3, -14 + d, 14, 6, "kraken", .2);
		b.ell(-7, -15 + d, 7, 6.5, "kraken", .3);
		for (let i = 0; i < 24; i++) b.p(-9 + H(i, 1) * 24, -18 + d + H(i, 2) * 7, "kraken", 1.2);
		for (let i = 0; i < 6; i++) {
			const x = -8 + i * 4.4;
			b.line(x, -19 + d, x + 4, -28 + d + Math.abs(i - 2) * 2 - u * 3, 1, "bone", .4);
			if (i) b.line(x, -22 + d, x - 4, -23 + d, 1, "kraken", .8);
		}
		let x = 16, y = -14 + d;
		for (let i = 0; i < 12; i++) {
			const nx = x + 1.4, ny = y - .7 + Math.sin(t * 4 + i * .6) * 1.1;
			b.line(x, y, nx, ny, i < 6 ? 2 : 1, "kraken", 0);
			x = nx;
			y = ny;
		}
		const a = pula ? 4 : u * 4;
		b.poly([
			[-11, -21 + d],
			[-25, -16 + d - a],
			[-24, -13 + d - a],
			[-11, -13 + d]
		], "kraken", .6);
		b.poly([
			[-11, -13 + d],
			[-22, -10 + d + a * .6],
			[-11, -9 + d]
		], "kraken", -.1);
		b.poly([
			[-12, -14 + d],
			[-23, -13 + d - a * .7],
			[-21, -10 + d + a * .4]
		], "ink");
		for (let i = 0; i < 4; i++) {
			b.p(-14 - i * 2.6, -13 + d - a * .5 * (i / 4), "bone", 2);
			b.p(-13 - i * 2.4, -11 + d + a * .3 * (i / 4), "bone", 2);
		}
		for (const [X, Y] of [
			[-13, -19],
			[-16, -18],
			[-12, -16]
		]) b.p(X, Y + d, u > .5 ? "hot" : "win");
	}
	const bicho$1 = {
		lampadeiro,
		caranguejo,
		afogado,
		sanguessuga,
		salgado,
		ave,
		devoto,
		cria
	};
	/** Só os olhos e as ondas, enquanto o afogado espera. */
	function submerso(b, x, y, t) {
		for (let a = 0; a < 6.28; a += .12) for (const r of [7, 13 + t * 5 % 8]) if (H(a * 30 | 0, r | 0) > .35) b.p(x + Math.cos(a) * r, y + Math.sin(a) * r * .35, "water", 1);
		b.ell(x, y - 1, 5, 2, "afogado", -.6);
		if (Math.sin(t * .9 + x) > -.8) {
			b.p(x - 2, y - 1, "eye");
			b.p(x + 2, y - 1, "eye");
		}
	}
	/** Marca no chão: anel que se fecha antes de cair, depois o estouro. */
	function marca(b, m, M, t) {
		const k = Math.min(1, m.t / M.cai), cor = m.tipo === "fogo" ? "fire" : m.tipo === "sal" ? "sal" : m.tipo === "piche" ? "ember" : "eye", pos = (m.t - M.cai) / .4;
		if (m.tipo === "piche") {
			if (!m.caiu) {
				const x = m.de.x + (m.x - m.de.x) * k, y = m.de.y + (m.y - m.de.y) * k - Math.sin(k * Math.PI) * 34;
				b.ell(x, y, 3, 2.4, "oil", .4);
				b.p(x, y - 1, "hot");
				for (let a = 0; a < 6.28; a += .1) if ((a * 9 + t * 8) % 3 < 2) b.p(m.x + Math.cos(a) * M.raio, m.y + Math.sin(a) * M.raio * .55, "ember", 1.3);
				return [
					x,
					y,
					22,
					.3
				];
			}
			const u = Math.min(1, pos);
			b.ell(m.x, m.y, M.raio * (.4 + u * .6), M.raio * .4, "oil", -.6);
			for (let i = 0; i < 5; i++) {
				const v = (t * .8 + i / 5) % 1;
				b.p(m.x - 8 + i * 4, m.y - v * 10, "stone", 2.6 - v * 2);
			}
			b.p(m.x, m.y - 1, "hot");
			return [
				m.x,
				m.y,
				20,
				.25 * (1 - pos)
			];
		}
		if (!m.caiu) {
			for (const r of [M.raio, M.raio * k]) for (let a = 0; a < 6.28; a += .07) if (r < M.raio || (a * 9 + t * 8) % 3 < 2) b.p(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .55, cor, 1.3);
			if (m.tipo === "fogo") {
				const x = m.de.x + (m.x - m.de.x) * k, y = m.de.y + (m.y - m.de.y) * k - Math.sin(k * Math.PI) * 44;
				b.ell(x, y, 3, 3, "ember");
				b.ell(x, y, 1.6, 1.6, "hot");
				for (let i = 1; i < 5; i++) b.p(x - (m.x - m.de.x) * .025 * i, y - i * 2 * (k < .5 ? -1 : 1), "fire");
				return [
					x,
					y,
					34,
					.5
				];
			}
			if (m.tipo === "sal") for (let i = 0; i < 7; i++) b.line(m.x - 9 + i * 3, m.y, m.x - 10 + i * 3.4, m.y - 2 - k * 6 * H(i, 3), 1, k > .6 ? "ember" : "sal", 1);
			return [
				m.x,
				m.y,
				26,
				.15 + k * .2
			];
		}
		if (m.tipo === "tentaculo") {
			const h = Math.sin(Math.min(1, pos) * Math.PI) * 46;
			let x = m.x;
			for (let y = 0; y < h; y++) {
				x = m.x + Math.sin(y * .12 + t * 9) * (y * .16);
				const r = 5 - y * .085;
				b.rect(x - r, m.y - y, r * 2, 1, "kraken", .4);
				b.p(x - r, m.y - y, "kraken", 1.3);
				if (y % 6 === 0) b.p(x + r * .4, m.y - y, "nacar", 1);
			}
		} else for (let i = 0; i < 18; i++) {
			const a = i / 18 * 6.28, r = M.raio * (.3 + pos * .8);
			if (m.tipo === "sal") b.line(m.x + Math.cos(a) * r * .6, m.y + Math.sin(a) * r * .35, m.x + Math.cos(a) * r, m.y + Math.sin(a) * r * .5 - (1 - pos) * 16, 2, "sal", 1.6 - pos * 2);
			else b.ell(m.x + Math.cos(a) * r * .7, m.y + Math.sin(a) * r * .4 - H(i, 2) * 12 * (1 - pos), 3 * (1 - pos) + 1, 3 * (1 - pos) + 1, pos < .4 ? "hot" : i % 2 ? "fire" : "ember");
		}
		return [
			m.x,
			m.y - 8,
			60,
			.7 * (1 - pos)
		];
	}
	// src/arte/bichos2.js
	const lim = (v) => Math.max(0, Math.min(1, v));
	const fase = (k, a, b) => lim((k - a) / (b - a));
	const T = new Buf(180, 110);
	function refaz(b, f, cada) {
		T.m.fill(0);
		T.b.fill(0);
		T.ox = 90;
		T.oy = 90;
		f(T);
		for (let i = 0; i < T.m.length; i++) if (T.m[i]) cada(i % 180 - 90, (i / 180 | 0) - 90, names[T.m[i] - 1], T.b[i], i);
	}
	/** Arpoador: estivador de oleado que lança um arpão preso a uma corda e puxa de volta. */
	function arpoador(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 6) * 2 : 0, puxa = e === "prepara" ? k : 0, lanca = e === "golpe", tonto = e === "atordoado", s = Math.sin(t * 2);
		b.line(-3, -12, -5 + anda, 0, 3, "cloth", -.3);
		b.line(3, -12, 4 - anda, 0, 3, "cloth", -.6);
		b.rect(-7 + anda, -1, 4, 1, "ink");
		b.rect(2 - anda, -1, 4, 1, "ink");
		b.poly([
			[-9, -9],
			[9, -9],
			[7, -29],
			[3, -35],
			[-4, -35],
			[-8, -27]
		], "cloth", (x, y) => .6 - x * .06 + ((Math.round(x * 3 + y) + 99) % 7 === 0 ? -.8 : 0));
		for (let i = -8; i < 9; i += 3) b.line(i, -9, i + H(i + 30) * 2 - 1, -6, 1, "cloth", -.6);
		for (let a = 0; a < 6.28; a += .35) b.p(4 + Math.cos(a) * 4.5, -25 + Math.sin(a) * 3, "wood", 1.4 + Math.sin(a * 3) * .4);
		const hy = -40 + s * .4 + (tonto ? 2 : 0);
		b.poly([
			[-7, hy + 6],
			[-7, hy - 3],
			[-1, hy - 7],
			[6, hy - 3],
			[6, hy + 6]
		], "cloth", .9);
		b.ell(-3, hy + 1, 3.5, 3.5, "ink");
		if (!tonto) {
			b.p(-5, hy, "eye");
			b.p(-2, hy, "eye");
		} else {
			b.p(-5, hy, "bone", 1);
			b.p(-2, hy + 1, "bone", 1);
		}
		const mx = lanca ? -14 : 1 + puxa * 6, my = -27 - puxa * 3;
		b.line(5, -29, 9, -18, 3, "cloth", -.2);
		b.line(-5, -29, mx, my, 3, "cloth", .4);
		b.ell(mx, my, 1.7, 1.7, "flesh", .8);
		if (lanca) {
			const x0 = -64;
			b.line(mx, my, -58, my - 1, 1, "wood", 1.4);
			b.line(-60, my - 1, -48, my - 1, 1, "wood", 1.8);
			b.poly([
				[x0, my - 1],
				[-58, my - 4],
				[-60, my - 1],
				[-58, my + 2]
			], "bronze", 2);
		} else {
			const x0 = mx - 20 + puxa * 8;
			b.line(x0 + 4, my - 1, x0 + 32, my - 1, 1, "wood", 1.6);
			b.poly([
				[x0, my - 1],
				[x0 + 6, my - 4],
				[x0 + 4, my - 1],
				[x0 + 6, my + 2]
			], "bronze", puxa > .5 ? 2.6 : 1.8);
			if (puxa > .6) b.p(x0 - 1, my - 1, "hot");
		}
	}
	/** O Peixeiro: gordo de avental manchado, cabeça de peixe e um cutelo. */
	function peixeiro(b, t, e, k) {
		const s = Math.sin(t * 1.6), anda = e === "persegue" ? Math.sin(t * 5) * 2.5 : 0, ergue = e === "prepara" ? k : 0, golpe = e === "golpe", tonto = e === "atordoado";
		b.line(-7, -16, -8 + anda, 0, 6, "oil", -.3);
		b.line(7, -16, 8 - anda, 0, 6, "oil", -.6);
		b.rect(-12 + anda, -2, 8, 2, "ink");
		b.rect(4 - anda, -2, 8, 2, "ink");
		b.line(12, -42, 18, -24, 5, "flesh", -.2);
		b.ell(18, -23, 3, 3, "flesh", 0);
		b.ell(0, -32, 17, 19, "flesh", .9);
		b.poly([
			[-13, -44],
			[11, -44],
			[15, -13],
			[-16, -13]
		], "cloth", (x, y) => 1.2 - x * .03 + (H(x | 0, y | 0, 4) > .88 ? -1.2 : 0));
		for (let i = 0; i < 16; i++) b.ell(-12 + H(i, 1) * 24, -40 + H(i, 2) * 25, 1 + H(i, 3) * 2.2, 1 + H(i, 4) * 1.6, "sangue", .6);
		b.line(-13, -44, -6, -50, 1, "cloth", .4);
		b.line(11, -44, 4, -50, 1, "cloth", .4);
		const hy = -55 + s * .6 + (tonto ? 3 : 0);
		b.ell(-2, hy, 11, 9, "afogado", 1.2);
		for (let i = 0; i < 12; i++) b.p(-8 + H(i, 5) * 14, hy - 5 + H(i, 6) * 10, "afogado", .2);
		b.poly([
			[5, hy - 8],
			[13, hy - 14],
			[11, hy - 3]
		], "afogado", 0);
		b.ell(-8, hy - 3, 3.2, 3.2, "bone", 2);
		b.ell(-8, hy - 3, 1.6, 1.6, "ink");
		if (!tonto) b.p(-9, hy - 4, "eye");
		b.poly([
			[-13, hy + 1],
			[-5, hy + 3],
			[-13, hy + 7]
		], "ink");
		for (const q of [
			-12,
			-10,
			-8
		]) b.p(q, hy + 3, "bone", 2.4);
		for (let i = 0; i < 3; i++) b.line(-1 + i * 2, hy + 4, -1 + i * 2, hy + 7, 1, "oil", .4);
		const hx = golpe ? -28 : tonto ? -20 : -19 + ergue * 5, hy2 = golpe ? -16 : tonto ? -20 : -30 - ergue * 36;
		b.line(-12, -44, hx, hy2, 5, "flesh", .7);
		b.ell(hx, hy2, 3, 3, "flesh", .9);
		const [dx, dy] = golpe ? [-.89, .45] : tonto ? [-.2, .98] : [-.2 + ergue * .2, -.98], nx = -dy, ny = dx, p = (a, c) => [hx + dx * a + nx * c, hy2 + dy * a + ny * c];
		b.line(hx, hy2, ...p(5, 0), 2, "wood", .8);
		b.poly([
			p(5, -2),
			p(20, -2),
			p(20, 9),
			p(5, 7)
		], "stone", 2);
		b.line(...p(5, 8), ...p(20, 9), 1, "bone", 3);
		b.p(...p(8, 1), "ink");
		if (golpe) for (let i = 0; i < 5; i++) b.p(hx - 22 - i * 3, hy2 + 4 + i * 2, "bone", 3 - i * .5);
	}
	/** A morte do Peixeiro: tomba e o corpo se desfaz num cardume que se debate e foge para o mar; fica o cutelo cravado. */
	function peixeiroMorre(b, t, k) {
		const a = fase(k, 0, .3), c = fase(k, .3, .75), d = fase(k, .75, 1);
		refaz(b, (z) => peixeiro(z, t, "atordoado", 0), (x, y, m, br, i) => {
			const h = H(i, 7);
			if (c > h) return;
			const cai = a * a * Math.max(0, -y) * .45;
			b.p(x + a * -y * .35 * a, y + cai, m, br - a * .6);
		});
		for (let i = 0; i < 14; i++) {
			const nasce = i / 14 * .9;
			if (c < nasce || d > 1 - i % 4 * .05) continue;
			const u = c - nasce + d, dir = i % 2 ? 1 : -1, x = (H(i, 8) - .5) * 26 + dir * u * 60, y = -2 - Math.abs(Math.sin(t * 14 + i)) * 5 * (1 - d), vira = Math.sin(t * 18 + i) > 0 ? 1 : -1;
			b.ell(x, y - 2, 4, 1.6, "afogado", 1.4);
			b.p(x - 3 * vira, y - 2, "ink");
			b.poly([
				[x + 3 * vira, y - 2],
				[x + 6 * vira, y - 4],
				[x + 6 * vira, y]
			], "afogado", .6);
		}
		if (k > .4) cutelo(b, fase(k, .4, .55));
	}
	/** O cutelo, cravado no chão: a peça que fica. */
	function cutelo(b, a = 1) {
		const y = -14 + (1 - a) * -30;
		b.poly([
			[2, y],
			[12, y],
			[12, y + 14],
			[3, y + 12]
		], "stone", 2.2);
		b.line(3, y + 12, 12, y + 14, 1, "bone", 3);
		b.line(7, y, 7, y - 8, 2, "wood", 1.2);
		b.p(5, y + 3, "ink");
		b.ell(7, 0, 7, 1.5, "ink");
	}
	/** Calafate: curvado, com um balde de piche fervendo; joga o piche em arco. */
	function calafate(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 7) * 2 : 0, puxa = e === "prepara" ? k : 0, joga = e === "golpe", tonto = e === "atordoado";
		b.line(-3, -10, -6 + anda, 0, 3, "cloth", -.8);
		b.line(3, -10, 5 - anda, 0, 3, "cloth", -1);
		b.poly([
			[-8, -8],
			[8, -8],
			[9, -22],
			[2, -30],
			[-7, -26]
		], "cloth", (x, y) => -.1 - x * .05 + (H(x | 0, y | 0, 9) > .8 ? -.9 : 0));
		for (let i = 0; i < 10; i++) b.p(-7 + H(i, 11) * 14, -24 + H(i, 12) * 14, "oil", -.2);
		const hy = -31 + Math.sin(t * 2) * .5 + (tonto ? 2 : 0);
		b.ell(-5, hy, 4.5, 4.5, "flesh", .3);
		b.poly([
			[-11, hy - 2],
			[1, hy - 4],
			[0, hy - 7],
			[-8, hy - 7]
		], "oil", .5);
		b.rect(-12, hy - 2, 6, 1, "oil", .2);
		b.p(-8, hy, tonto ? "ink" : "eye");
		b.line(-9, hy + 3, -6, hy + 3, 1, "oil", -.5);
		const bx = joga ? -16 : 8 + puxa * 4, by = joga ? -30 : -14 - puxa * 14;
		b.line(-2, -24, bx, by - 4, 3, "cloth", .2);
		b.poly([
			[bx - 5, by - 6],
			[bx + 5, by - 6],
			[bx + 4, by + 3],
			[bx - 4, by + 3]
		], "rust", .7);
		b.line(bx - 5, by - 6, bx + 5, by - 6, 1, "rust", 1.6);
		b.ell(bx, by - 6, 4, 1.3, joga ? "ink" : "oil", 1);
		if (!joga) for (let i = 0; i < 3; i++) {
			const u = (t * .9 + i / 3) % 1;
			b.p(bx - 2 + i * 2 + Math.sin(u * 7) * 1.5, by - 8 - u * 12, "stone", 2.6 - u * 2);
		}
		if (puxa > .5) b.p(bx, by - 7, "hot");
		if (joga) for (let i = 0; i < 12; i++) {
			const u = i / 11, x = bx - 6 - u * 46, y = by - 6 - Math.sin(u * 3.1) * 16 + u * 32;
			b.ell(x, y, 2 - u * .6, 1.6, "oil", .6);
			if (i % 3 === 0) b.p(x, y - 1, "hot");
		}
	}
	/** O Contramestre: alto, casaco de oficial podre, barba de algas e uma âncora na corrente. */
	function contramestre(b, t, e, k) {
		const s = Math.sin(t * 1.4), anda = e === "persegue" ? Math.sin(t * 4.5) * 3 : 0, gira = e === "prepara" ? k : 0, golpe = e === "golpe", tonto = e === "atordoado";
		b.line(-5, -24, -7 + anda, 0, 4, "contra", -.8);
		b.line(5, -24, 6 - anda, 0, 4, "contra", -1);
		b.rect(-10 + anda, -2, 6, 2, "ink");
		b.rect(4 - anda, -2, 6, 2, "ink");
		b.poly([
			[-12, -20],
			[12, -20],
			[10, -52],
			[5, -58],
			[-6, -58],
			[-11, -50]
		], "contra", (x, y) => .3 - x * .06 + ((Math.round(x * 2 - y * .3) + 99) % 8 === 0 ? -.9 : 0));
		for (let i = -11; i < 12; i += 3) b.line(i, -20, i + H(i, 13) * 3 - 1.5, -14 - H(i, 14) * 4, 1, "contra", -.8);
		for (const y of [
			-48,
			-40,
			-32
		]) b.p(-2, y, "bronze", 2.2);
		b.line(-11, -50, 10, -50, 1, "bronze", 1);
		b.rect(-13, -58, 5, 2, "bronze", 1.6);
		b.rect(8, -58, 5, 2, "bronze", 1.4);
		const hy = -64 + s * .5 + (tonto ? 3 : 0);
		b.ell(-2, hy, 6, 6.5, "afogado", .4);
		b.p(-5, hy - 1, tonto ? "ink" : "eye");
		b.p(-1, hy - 1, tonto ? "ink" : "eye");
		for (let i = 0; i < 8; i++) b.line(-7 + i * 1.6, hy + 3, -8 + i * 1.7 + Math.sin(t * 2 + i) * 1.5, hy + 10 + H(i, 15) * 6, 1, i % 2 ? "kraken" : "mar", .8);
		b.poly([
			[-10, hy - 4],
			[8, hy - 4],
			[5, hy - 10],
			[-7, hy - 10]
		], "contra", -.4);
		b.rect(-12, hy - 5, 22, 2, "contra", .3);
		b.p(-2, hy - 8, "bronze", 2);
		b.line(10, -52, 14, -32, 4, "contra", -.4);
		const ang = golpe ? Math.PI * .92 : tonto ? Math.PI * .55 : -Math.PI / 2 - gira * Math.PI * 4, R = golpe ? 34 : 22 + gira * 6;
		const hx = -12, hyM = -48, ax = golpe ? -40 : hx + Math.cos(ang) * R, ay = golpe ? -4 : tonto ? -6 : -60 + Math.sin(ang) * R * .7 - (gira ? 6 : 0);
		b.line(-8, -52, hx, hyM, 4, "contra", .3);
		b.ell(hx, hyM, 2, 2, "afogado", .6);
		for (let i = 0; i <= 10; i++) {
			const u = i / 10, x = hx + (ax - hx) * u, y = hyM + (ay - hyM) * u + (gira ? 0 : Math.sin(u * 3.1) * 6);
			b.ell(x, y, 1.3, 1, "rust", i % 2 ? 1 : 1.8);
		}
		ancora(b, ax, ay, golpe ? 0 : ang + Math.PI / 2);
		if (golpe) for (let i = 0; i < 8; i++) b.p(ax + (H(i, 16) - .5) * 20, ay - H(i, 17) * 8, "wood", 1.6);
	}
	function ancora(b, x, y, g = 0) {
		const c = Math.cos(g), sn = Math.sin(g), p = (u, v) => [x + u * c - v * sn, y + u * sn + v * c];
		b.line(...p(0, -10), ...p(0, 4), 2, "rust", 1.4);
		b.line(...p(-4, -7), ...p(4, -7), 1, "rust", 1.2);
		for (const s of [-1, 1]) {
			b.line(...p(0, 4), ...p(s * 6, 1), 2, "rust", 1.2);
			b.poly([
				p(s * 6, 1),
				p(s * 8, -2),
				p(s * 5, -1)
			], "rust", 1.8);
		}
		b.ell(...p(0, -11), 1.6, 1.6, "rust", .6);
	}
	/** A morte do Contramestre: a corrente se enrola nele e a âncora o puxa tábua abaixo, para o fundo da doca; fica o apito. */
	function contramestreMorre(b, t, k) {
		const a = fase(k, 0, .3), c = fase(k, .3, .9), fundo = c * c * 80;
		b.ell(0, 0, 16 + a * 6, 3, "ink");
		if (c > 0) for (let i = 0; i < 10; i++) {
			const r = 14 + (t * 20 + i * 5) % 12;
			b.p(Math.cos(i) * r, Math.sin(i) * r * .2, "mar", 2.2 - c);
		}
		refaz(b, (z) => contramestre(z, t, "atordoado", 0), (x, y, m, br) => {
			const ny = y + fundo;
			if (ny < -1) b.p(x + Math.sin(t * 30) * a * (1 - c), ny, m, br);
		});
		for (let v = 0; v < a * 7; v++) {
			const y = -18 - v * 6 + fundo;
			if (y < -1) for (let x = -12; x <= 12; x += 2) b.p(x, y + (x % 4 ? 0 : 1), "rust", 1.6);
		}
		if (c < .5) ancora(b, -6, -2 + c * 20, 0);
		if (k > .9) apito(b, fase(k, .9, 1));
	}
	/** O apito de contramestre, no chão. */
	function apito(b, a = 1) {
		const y = -2 - (1 - a) * 6;
		b.ell(0, y, 4, 2, "bronze", 2);
		b.rect(3, y - 1, 5, 2, "bronze", 1.6);
		b.ell(-1, y, 1.3, 1, "ink");
		for (let i = 0; i < 6; i++) b.p(-6 - i, y - 3 + Math.sin(i) * 1.5, "rust", 1);
	}
	/** Enguia do cano: mora nos ralos; sobe, morde e afunda de novo. */
	function enguia(b, t, e, k) {
		const sobe = e === "parado" ? 0 : e === "prepara" ? .35 + k * .65 : e === "volta" || e === "atordoado" ? .5 : 1, morde = e === "golpe";
		b.ell(0, 0, 9, 3, "ink");
		for (let x = -8; x <= 8; x += 3) b.line(x, -2, x, 2, 1, "rust", .4);
		if (sobe === 0) {
			b.p(-3, -1, "eye");
			b.p(1, -1, "eye");
			return;
		}
		const h = sobe * 30;
		let px = 0, py = 0;
		for (let i = 0; i <= 14; i++) {
			const u = i / 14, x = Math.sin(t * 5 + u * 5) * 4 * (1 - u * .5) - (morde ? u * u * 16 : 0), y = -u * h;
			b.ell(x, y, 3.4 - u * .8, 2.4, "kraken", .4 + i % 2 * .4);
			b.p(x + 2, y, "mar", 1.2);
			px = x;
			py = y;
		}
		b.ell(px - 2, py - 1, 4.5, 3.5, "kraken", 1);
		b.p(px - 4, py - 2, e === "atordoado" ? "ink" : "eye");
		const ab = morde ? 4 : e === "prepara" ? k * 3 : 1;
		b.poly([
			[px - 6, py],
			[px - 2, py + 1],
			[px - 6, py + 1 + ab]
		], "ink");
		for (let i = 0; i < 3; i++) b.p(px - 5 + i, py + 1, "bone", 2.6);
		for (let i = 0; i < 4; i++) {
			const u = (t * 2 + i / 4) % 1;
			b.p(-6 + i * 4, -u * 6, "water", 3 - u * 2);
		}
	}
	/** A Lavadeira: alta e curvada, cabelo molhado sobre o rosto, braços longos que torcem um lençol. */
	function lavadeira(b, t, e, k) {
		const s = Math.sin(t * 1.2), anda = e === "persegue" ? Math.sin(t * 3.5) * 2 : 0, torce = e === "prepara" ? k : 0, golpe = e === "golpe", tonto = e === "atordoado";
		b.poly([
			[-12 + anda, 0],
			[12 - anda, 0],
			[8, -34],
			[3, -50],
			[-5, -50],
			[-9, -34]
		], "cloth", (x, y) => -.3 - x * .05 + ((Math.round(x * 1.5 + y * .1) + 99) % 5 === 0 ? -.7 : 0) + (y > -6 ? -.6 : 0));
		for (let i = -11; i < 12; i += 2) b.line(i, -1, i + Math.sin(t * 3 + i) * .7, 2, 1, "water", 1.4);
		const hy = -55 + s * .6 + (tonto ? 4 : 0);
		b.ell(-5, hy, 6, 6.5, "afogado", .3);
		b.p(-8, hy + 1, "eye");
		for (let i = 0; i < 12; i++) {
			const x = -11 + i * 1.1;
			b.line(x, hy - 6, x - 1 + Math.sin(t * 1.5 + i) * .8, hy + 10 + H(i, 21) * 14, 1, "ink", .4 + i % 3 * .3);
		}
		const m1 = golpe ? [-36, -26] : [-16 - torce * 4, -28 - torce * 10], m2 = golpe ? [-18, -30] : [-4 + torce * 2, -24 - torce * 6];
		b.line(-6, -46, m1[0], m1[1], 2, "afogado", .4);
		b.line(3, -46, m2[0], m2[1], 2, "afogado", 0);
		for (const [x, y] of [m1, m2]) for (let i = 0; i < 4; i++) b.line(x, y, x - 2 + i, y + 3, 1, "afogado", .6);
		if (golpe) {
			for (let i = 0; i < 24; i++) {
				const u = i / 23, x = m1[0] - u * 26, y = m1[1] + Math.sin(u * 8 - t * 30) * 4 * u;
				b.rect(x, y - 1, 2, 3, "cloth", 1.8 - u);
			}
			for (let i = 0; i < 6; i++) b.p(m1[0] - 26 - i * 2, m1[1] + (H(i, 22) - .5) * 10, "water", 3);
		} else {
			const n = 10;
			for (let i = 0; i <= n; i++) {
				const u = i / n, x = m1[0] + (m2[0] - m1[0]) * u, y = m1[1] + (m2[1] - m1[1]) * u + Math.sin(u * 3.1) * 7;
				b.ell(x, y, 2, 2.4, "cloth", 1.6 - (i + Math.floor(t * 6 * (1 + torce * 3))) % 2 * .8);
			}
			if (torce > .3) for (let i = 0; i < 4; i++) b.p(m1[0] + 5 + i * 3, m1[1] + 6 + (t * 30 + i * 5) % 20, "water", 3);
		}
	}
	/** A morte da Lavadeira: ela se torce como o lençol, vira água e escorre pelo ralo; fica o lençol. */
	function lavadeiraMorre(b, t, k) {
		const a = fase(k, 0, .35), c = fase(k, .3, .85), ralo = fase(k, .6, 1);
		b.ell(0, 0, 8, 2.5, "ink");
		for (let x = -7; x <= 7; x += 3) b.p(x, 0, "rust", .8);
		refaz(b, (z) => lavadeira(z, t, "atordoado", 0), (x, y, m, br, i) => {
			const tor = a * (y / -60) * 9 * Math.sin(y * .25 + t * 4);
			const h = H(i, 23);
			if (!(c > h * .8)) {
				b.p(x + tor, y, m, br);
				return;
			}
			const u = lim((c - h * .8) * 3), ny = y + u * u * -y, nx = (x + tor) * (1 - u * .8);
			if (ny < -.5) b.p(nx, ny, "water", 2.6);
		});
		const poça = c * (1 - ralo);
		if (poça > 0) b.ell(0, -1, 4 + poça * 18, 1 + poça * 3, "water", 2.2);
		if (ralo > 0) for (let i = 0; i < 8; i++) {
			const g = t * 6 + i * .8, r = (1 - ralo) * 16 + 2;
			b.p(Math.cos(g) * r, -1 + Math.sin(g) * r * .2, "water", 3);
		}
		if (k > .7) lencol(b, fase(k, .7, .95));
	}
	/** O lençol torcido, no chão: a peça que fica. */
	function lencol(b, a = 1) {
		for (let i = 0; i <= 9; i++) {
			const u = i / 9, x = -14 + u * 24, y = -2 - Math.sin(u * 6) * 1.5 - (1 - a) * 4;
			b.ell(x, y, 2.3, 1.6, "cloth", 2 - i % 2 * .7);
		}
		b.p(10, -3, "water", 3);
	}
	/** Espantalho de sal: cruz de madeira, trapos e cabeça de saco; pula e atira punhados de sal. */
	function espantalho(b, t, e, k) {
		const pula = e === "persegue" ? Math.abs(Math.sin(t * 5)) * 5 : 0, ergue = e === "prepara" ? k : 0, joga = e === "golpe", tonto = e === "atordoado", y0 = -pula;
		b.line(0, y0, 0, y0 - 40, 2, "wood", .6);
		b.poly([
			[-7, y0 - 10],
			[7, y0 - 10],
			[6, y0 - 30],
			[-6, y0 - 30]
		], "cloth", (x, y) => .2 + (H(x | 0, y | 0, 24) > .75 ? -1 : 0));
		for (let i = -6; i < 7; i += 2) b.line(i, y0 - 10, i + H(i, 25) * 2 - 1, y0 - 4 - H(i, 26) * 4, 1, "cloth", -.4);
		const ba = joga ? -.8 : ergue * -1.2, l1 = [-16, y0 - 28 + ba * 10], l2 = [16, y0 - 28 - ba * 4];
		b.line(-2, y0 - 28, ...l1, 2, "wood", 1);
		b.line(2, y0 - 28, ...l2, 2, "wood", .6);
		for (const [x, y] of [l1, l2]) for (let i = 0; i < 4; i++) b.line(x, y, x + (i - 1.5) * 1.5, y + 4 + H(i, x | 0) * 3, 1, "mud", 1.4);
		const hy = y0 - 37 + (tonto ? 3 : 0);
		b.ell(-1, hy, 6, 6, "sal", .4);
		b.line(-7, hy - 3, 5, hy - 4, 1, "mud", .8);
		for (let x = -6; x <= 4; x += 2) b.p(x, hy + 4, "ink");
		b.p(-4, hy - 1, tonto ? "ink" : ergue > .5 ? "hot" : "ember");
		b.p(1, hy - 1, tonto ? "ink" : ergue > .5 ? "hot" : "ember");
		if (ergue > 0) for (let i = 0; i < 6; i++) b.p(l1[0] + (H(i, 27) - .5) * 4, l1[1] - 2 - H(i, 28) * 3, "sal", 2.6);
		if (joga) for (let i = 0; i < 26; i++) {
			const u = H(i, 29), x = l1[0] - 4 - u * 40, y = l1[1] + (H(i, 30) - .5) * 12 * u;
			b.p(x, y, "sal", 3 - u);
		}
	}
	/** O Moleiro: corcunda e enorme, com uma mó de pedra amarrada às costas. */
	function moleiro(b, t, e, k) {
		const s = Math.sin(t * 1.3), anda = e === "persegue" ? Math.sin(t * 4) * 3 : 0, ergue = e === "prepara" ? k : 0, golpe = e === "golpe", tonto = e === "atordoado";
		b.line(-6, -18, -8 + anda, 0, 6, "mud", -.5);
		b.line(6, -18, 7 - anda, 0, 6, "mud", -.7);
		b.rect(-12 + anda, -2, 8, 2, "ink");
		b.rect(3 - anda, -2, 8, 2, "ink");
		const mx = 12, my = -44;
		b.ell(mx, my, 15, 15, "stone", 1.2);
		for (const r of [6, 10]) for (let a = 0; a < 6.28; a += .15) b.p(mx + Math.cos(a) * r, my + Math.sin(a) * r, "stone", .2);
		b.ell(mx, my, 3, 3, "ink");
		for (let i = 0; i < 6; i++) {
			const g = i * 1.05;
			b.line(mx + Math.cos(g) * 4, my + Math.sin(g) * 4, mx + Math.cos(g) * 13, my + Math.sin(g) * 13, 1, "stone", -.2);
		}
		b.line(-6, -54, 18, -32, 2, "wood", 1);
		b.line(-8, -36, 14, -58, 2, "wood", .8);
		b.poly([
			[-15, -16],
			[10, -16],
			[12, -40],
			[2, -56],
			[-10, -54],
			[-16, -38]
		], "sal", (x, y) => .2 - x * .05 + (H(x | 0, y | 0, 31) > .9 ? -.9 : 0));
		for (let i = 0; i < 18; i++) b.p(-14 + H(i, 32) * 24, -50 + H(i, 33) * 34, "bone", 2);
		const hy = -50 + s * .5 + (tonto ? 3 : 0);
		b.ell(-14, hy, 6.5, 6, "flesh", .2);
		b.poly([
			[-21, hy - 3],
			[-9, hy - 5],
			[-12, hy - 10],
			[-19, hy - 9]
		], "sal", 1);
		b.p(-17, hy, tonto ? "ink" : "eye");
		b.p(-20, hy + 3, "ink");
		for (let i = 0; i < 5; i++) b.line(-20 + i * 2, hy + 3, -21 + i * 2, hy + 8 + H(i, 34) * 3, 1, "bone", 1.4);
		const p1 = golpe ? [-34, -6] : [-22 - ergue * 4, -30 - ergue * 34];
		b.line(-10, -44, p1[0], p1[1], 5, "flesh", .4);
		b.line(-4, -44, p1[0] + 5, p1[1] + 2, 5, "flesh", 0);
		const [dx, dy] = golpe ? [0, 1] : [0, -1];
		b.line(p1[0], p1[1] - dy * 4, p1[0] + dx * 18, p1[1] + dy * 16, 3, "wood", .8);
		b.ell(p1[0], p1[1] + dy * 18, 5, 4, "stone", 1.4);
		if (golpe) for (let i = 0; i < 16; i++) {
			const g = H(i, 35) * 3.1, r = 6 + H(i, 36) * 18;
			b.p(p1[0] + Math.cos(g) * r * (i % 2 ? 1 : -1), -2 - Math.sin(g) * r * .5, "sal", 2.8);
		}
	}
	/** A morte do Moleiro: a mó se solta e rola por cima dele; o corpo vira sal e o vento leva; fica a mó partida. */
	function moleiroMorre(b, t, k) {
		const a = fase(k, 0, .3), c = fase(k, .25, .9);
		refaz(b, (z) => moleiro(z, t, "atordoado", 0), (x, y, m, br, i) => {
			if (m === "stone" && x > -2 && y < -26) return;
			const h = H(i, 37);
			if (!(c > (y + 60) / 70 * .7 + h * .3)) {
				b.p(x, y + a * a * 6, c > h * .5 ? "sal" : m, br);
				return;
			}
			const u = lim((c - h * .3) * 2), nx = x - u * 70 - Math.sin(t * 3 + i) * 3 * u, ny = y + u * -y * .7 - u * 10;
			if (u < .95) b.p(nx, ny, "sal", 3 - u * 2);
		});
		const r = fase(k, .05, .55), rx = 12 - r * 26, ry = -44 + r * r * 30;
		if (k < .55) {
			b.ell(rx, ry, 15, 15, "stone", .8);
			b.ell(rx, ry, 3, 3, "ink");
			const g = r * 8;
			b.line(rx + Math.cos(g) * 4, ry + Math.sin(g) * 4, rx + Math.cos(g) * 13, ry + Math.sin(g) * 13, 1, "stone", -.4);
		} else moPartida(b);
	}
	/** A mó partida, no chão: a peça que fica. */
	function moPartida(b) {
		b.poly([
			[-26, 0],
			[-20, -12],
			[-12, -15],
			[-10, 0]
		], "stone", 1);
		b.poly([
			[-8, 0],
			[-8, -14],
			[0, -12],
			[4, 0]
		], "stone", .6);
		b.ell(-9, -6, 2, 2, "ink");
		for (let i = 0; i < 5; i++) b.p(-24 + i * 6, -1, "sal", 2.6);
	}
	/** Pescador abissal: peixe que anda, com uma isca acesa na testa; a luz chama e a boca morde. */
	function abissal(b, t, e, k) {
		const anda = e === "persegue" ? Math.sin(t * 6) * 2 : 0, abre = e === "prepara" ? k : e === "golpe" ? 1 : .15, tonto = e === "atordoado";
		b.line(-3, -8, -5 + anda, 0, 3, "abismo", 0);
		b.line(5, -8, 6 - anda, 0, 3, "abismo", -.3);
		b.ell(2, -18, 13, 11, "abismo", .8);
		for (let i = 0; i < 16; i++) b.p(-6 + H(i, 7) * 18, -26 + H(i, 8) * 16, "abismo", -.2);
		b.poly([
			[13, -22],
			[22, -30],
			[20, -14]
		], "abismo", -.2);
		b.poly([
			[4, -29],
			[10, -34],
			[12, -26]
		], "abismo", .2);
		const by = -16, ab = 2 + abre * 9;
		b.poly([
			[-12, by - ab * .5],
			[0, -18],
			[0, -14],
			[-12, by + ab * .5]
		], "ink");
		for (let i = 0; i < 5; i++) {
			b.line(-11 + i * 2.4, by - ab * .5 + i * .2, -10.5 + i * 2.4, by - ab * .5 + 2.5, 1, "bone", 2.6);
			b.line(-11 + i * 2.4, by + ab * .5, -10.5 + i * 2.4, by + ab * .5 - 2.5, 1, "bone", 2.4);
		}
		b.ell(-4, -24, 2, 2, "nacar", 1);
		b.p(-4, -24, tonto ? "ink" : "eye");
		const ix = -14 - abre * 4 + Math.sin(t * 2) * 2, iy = -36 + Math.cos(t * 2.3) * 2;
		b.line(-2, -28, -6, -38, 1, "abismo", .8);
		b.line(-6, -38, ix, iy, 1, "abismo", .8);
		b.ell(ix, iy, 2.4, 2.4, tonto ? "stone" : abre > .6 ? "hot" : "win");
		b.p(ix, iy, tonto ? "stone" : "fire");
	}
	/** A Mãe-coral: uma mulher de coral vermelho, com ovos nos galhos; as crias descem quando ela se ergue. */
	function maeCoral(b, t, e, k) {
		const s = Math.sin(t * 1.1), anda = e === "persegue" ? Math.sin(t * 3) * 2 : 0, ergue = e === "prepara" ? k : 0, golpe = e === "golpe", tonto = e === "atordoado";
		const cor = "sangue";
		b.poly([
			[-13 + anda, 0],
			[13 - anda, 0],
			[8, -30],
			[4, -48],
			[-4, -48],
			[-8, -30]
		], cor, (x, y) => .4 - x * .05 + ((Math.round(x * 2 + y) + 99) % 6 === 0 ? -.9 : 0) + (H(x | 0, y | 0, 41) > .9 ? .9 : 0));
		for (let i = 0; i < 14; i++) b.ell(-10 + H(i, 42) * 20, -4 - H(i, 43) * 40, 1, 1, "nacar", 1.2);
		const hy = -54 + s * .6 + (tonto ? 3 : 0);
		b.ell(-2, hy, 5.5, 6, cor, .8);
		b.p(-4, hy, tonto ? "ink" : "eye");
		b.p(-1, hy, tonto ? "ink" : "eye");
		const galho = (x0, y0, g, n, d) => {
			let x = x0, y = y0;
			for (let i = 0; i < n; i++) {
				const nx = x + Math.cos(g) * 3, ny = y + Math.sin(g) * 3;
				b.line(x, y, nx, ny, 1, cor, 1.2);
				x = nx;
				y = ny;
				g += Math.sin(i * 1.7 + d) * .35 + Math.sin(t * 1.4 + d) * .05;
				if (i === n - 2 && d > 0) {
					b.ell(x, y - 2, 2, 2.2, "nacar", 2);
					b.p(x, y - 2, ergue > .5 ? "eye" : "abismo");
				}
			}
		};
		for (const [g, n, d] of [
			[
				-2.2,
				6,
				1
			],
			[
				-1.7,
				8,
				2
			],
			[
				-1.3,
				7,
				3
			],
			[
				-1,
				6,
				0
			],
			[
				-.7,
				5,
				4
			]
		]) galho(-2, hy - 4, g, n, d);
		const m1 = golpe ? [-34, -18] : [-16, -32 - ergue * 16], m2 = [14, -30 + s];
		b.line(-6, -44, ...m1, 3, cor, .6);
		b.line(6, -44, ...m2, 3, cor, .2);
		for (let i = 0; i < 4; i++) b.line(...m1, m1[0] - 5 + i * 1.5, m1[1] + (golpe ? 3 : -5), 1, cor, 1.2);
		if (golpe) for (let i = 0; i < 4; i++) {
			const x = m1[0] - 6 - i * 7, y = -2;
			b.poly([
				[x - 3, y],
				[x, -10 - i * 2],
				[x + 3, y]
			], cor, 1.4);
		}
		if (ergue > .3) for (let i = 0; i < 3; i++) {
			const u = lim(ergue * 1.5 - .5 + i * .1), x = -10 + i * 6, y = hy - 8 + u * 50;
			b.ell(x, y, 2, 2.2, "nacar", 2);
		}
	}
	/** A morte da Mãe-coral: o coral perde a cor de cima a baixo, racha em blocos que despencam; fica um ramo branco. */
	function maeCoralMorre(b, t, k) {
		const a = fase(k, 0, .45), c = fase(k, .45, .95);
		refaz(b, (z) => maeCoral(z, 0, "atordoado", 0), (x, y, m, br) => {
			const cor = -y / 70 > 1 - a * 1.2 ? "bone" : m;
			const bx = Math.floor((x + 40) / 7), by = Math.floor((y + 80) / 7), q = H(bx, by, 44), cai = lim((c - q * .6) * 2.2);
			const ny = y + cai * cai * Math.max(0, -y) * 1, nx = x + (H(bx, by, 45) - .5) * cai * 20;
			if (ny < -.5 || cai < 1) b.p(nx, Math.min(-1, ny), cai > 0 ? "bone" : cor, br + (cai > 0 ? .4 : 0) + (cor === "bone" ? .6 : 0));
		});
		if (c > .9) ramo(b, fase(k, .9, 1));
	}
	/** O ramo de coral branco: a peça que fica. */
	function ramo(b, a = 1) {
		const y = -(1 - a) * 4;
		b.line(0, y, 0, y - 12, 1, "bone", 2);
		b.line(0, y - 6, -5, y - 11, 1, "bone", 2);
		b.line(0, y - 9, 4, y - 14, 1, "bone", 2.2);
		b.line(-5, y - 11, -7, y - 15, 1, "bone", 1.8);
		b.ell(0, y, 4, 1.2, "stone", 1);
	}
	const bicho2 = {
		arpoador,
		calafate,
		enguia,
		espantalho,
		abissal
	};
	const miniChefe = {
		peixeiro,
		contramestre,
		lavadeira,
		moleiro,
		maeCoral
	};
	const morteMini = {
		peixeiro: peixeiroMorre,
		contramestre: contramestreMorre,
		lavadeira: lavadeiraMorre,
		moleiro: moleiroMorre,
		maeCoral: maeCoralMorre
	};
	// src/desenhoRua.ts
	let camadas;
	let antes;
	/** Monta o fundo visto pela câmera: 320 colunas, mais as margens da tela larga (vista.m de cada lado). */
	function compoe(b, cam, outras) {
		if (!outras) camadas ??= ruaLarga();
		if (!outras && cam - vista.m < 0) antes ??= peDoFarol();
		const { longe, meio, frente } = outras ?? camadas, L = frente.w, ML = meio.w, LL = longe.w, c = Math.round(cam), cl = Math.round(cam * .12), cm = Math.round(cam * .45);
		const dobra = (x, n) => x < 0 ? Math.min(n - 1, -x - 1) : x >= n ? Math.max(0, 2 * n - x - 1) : x;
		const W = b.w, M = vista.m;
		for (let y = 0; y < 180; y++) for (let X = 0; X < W; X++) {
			const x = X - M, i = y * W + X;
			if (x + c < 0 && !outras) {
				const a = y * 320 + Math.max(0, x + c + 320), l = y * LL + dobra(x + cl, LL);
				if (antes.m[a]) {
					b.m[i] = antes.m[a];
					b.b[i] = antes.b[a];
				} else {
					b.m[i] = longe.m[l];
					b.b[i] = longe.b[l];
				}
				continue;
			}
			const f = y * L + dobra(x + c, L), m = y * ML + dobra(x + cm, ML);
			if (frente.m[f]) {
				b.m[i] = frente.m[f];
				b.b[i] = frente.b[f];
			} else if (meio.m[m]) {
				b.m[i] = meio.m[m];
				b.b[i] = meio.b[m];
			} else {
				const l = y * LL + dobra(x + cl, LL);
				b.m[i] = longe.m[l];
				b.b[i] = longe.b[l];
			}
		}
	}
	/** Luzes fixas da rua, em posição de mundo. */
	const luzesDaRua = (cam, t) => [...LUZ_LARGA.filter(([x, , r]) => x - cam > -r - vista.m && x - cam < 320 + vista.m + r).map(([x, y, r, f]) => [
		x,
		y,
		r + Math.sin(t * 6 + x) * 1.5,
		f
	]), [
		236 + cam * .88,
		20,
		60,
		.4
	]];
	/** Estacas bem na frente passam mais rápido que a rua. Desenhadas em posição de tela. */
	function estacas(b, cam) {
		for (let i = 0; i < 9; i++) {
			const x = 130 + i * 210 - Math.round(cam) * 1.35, h = 15 + H(i, 7) * 9;
			if (x > -8 - vista.m && x < 328 + vista.m) {
				b.rect(x - 3, 180 - h, 7, h, "ink");
				b.rect(x - 4, 178 - h, 9, 3, "ink");
			}
		}
	}
	function desenhaRua(w, b, coisas, luzes, t) {
		luzes.push(...luzesDaRua(w.cam, t));
		const q = RUA.farolete;
		if (Math.abs(q.x - w.cam - 160) < 200) {
			coisas.push([q.y, () => {
				b.shade(q.x + 3, q.y + 1, 22, 5);
				b.spr(q.x, q.y, (z) => farolete(z, w.aceso, t));
			}]);
			if (w.aceso) luzes.push([
				q.x,
				q.y - 48,
				110 + Math.sin(t * 6) * 3,
				.7
			]);
		}
		if (RUA.porta - w.cam < 360) {
			if (w.portaAberta) luzes.push([
				RUA.porta,
				70,
				46 + Math.sin(t * 5) * 2,
				.8
			]);
			coisas.push([0, () => b.spr(RUA.porta, 88, portaIgreja(w.portaAberta))]);
		}
	}
	// src/desenhoVida.ts
	const estados = /* @__PURE__ */ new WeakMap();
	/** Chaminé no telhado de duas águas: x da chaminé e a altura do telhado ali. */
	const chamines = (casas) => casas.filter((_, i) => H(i, 41) < .7).map(([x, w, top]) => {
		const cx = Math.round(x + w * .74), meio = x + w / 2;
		return [cx, Math.round(top + 20 * (cx - meio) / (w / 2 + 3))];
	});
	const CHAMINES = {
		rua: chamines(CASAS_DA_RUA),
		doca: chamines(CASAS_DA_DOCA)
	};
	/** Aves: gaivotas nos telhados e nas estacas da mureta; corvos e gaivotas no chão nos outros bairros. */
	function aves(id) {
		const telhados = (casas) => casas.filter((_, i) => H(i, 43) < .55).map(([x, w, top]) => ({
			x: x + w / 2 + 2,
			y: top,
			telhado: true,
			foi: -1
		}));
		const chao = (n, x0, x1) => Array.from({ length: n }, (_, i) => ({
			x: x0 + H(i, 44) * (x1 - x0),
			y: 112 + H(i, 45) * 44,
			telhado: false,
			foi: -1
		}));
		if (id === "rua") return [
			...telhados(CASAS_DA_RUA),
			...[
				640,
				770,
				840
			].map((x) => ({
				x,
				y: 57,
				telhado: true,
				foi: -1
			})),
			...chao(3, 420, 900)
		];
		if (id === "doca") return [...telhados(CASAS_DA_DOCA), ...chao(5, 300, 1300)];
		if (id === "estrada") return chao(7, 100, 1300);
		return [];
	}
	const DE_CHAO = {
		rua: 95,
		doca: 96,
		aqueduto: 100,
		estrada: 0,
		fundo: 0
	};
	function vidaDoBairro(w, b, coisas, luzes, t) {
		const id = w.def.id, cam = w.cam, f = w.f, longe = (x, m = 40) => x - cam < -m - vista.m || x - cam > 320 + vista.m + m;
		let e = estados.get(w);
		if (!e) {
			e = { aves: aves(id) };
			estados.set(w, e);
		}
		const W = b.w, win = M$1.win;
		if (id === "rua" || id === "doca") for (let y = 0; y < 100; y++) for (let X = 0; X < W; X++) {
			const i = y * W + X;
			if (b.m[i] !== win) continue;
			const x = X - b.ox, cx = Math.floor(x / 12), cy = Math.floor(y / 14), P = 7 + H(cx, cy, 5) * 9, u = (t + H(cx, cy, 6) * P) % P / 2.4;
			if (u > 1) continue;
			const c = cx * 12 + u * 16 - 2;
			if (x >= c && x < c + 3) b.b[i] -= 2.2;
		}
		for (const [x, y] of CHAMINES[id] ?? []) {
			if (longe(x, 60)) continue;
			coisas.push([0, () => {
				b.rect(x - 2, y - 7, 4, 8, "stone", 1.6);
				b.rect(x - 3, y - 8, 6, 2, "stone", 2.4);
				b.rect(x + 1, y - 7, 1, 8, "stone", .8);
				for (let i = 0; i < 10; i++) {
					const k = (t * .22 + i / 10) % 1, px = x + k * 34 + Math.sin(t * 1.3 + i) * 2, py = Math.max(2 + k * 4, y - 9 - k * 12), r = 1.2 + k * 3.4;
					for (let j = 0; j < r * r * 2; j++) {
						const a = H(i, j, 7) * 6.28, d = Math.sqrt(H(i, j, 8)) * r;
						if (H(i, j, 9) < .9 - k * .7) b.p(px + Math.cos(a) * d, py + Math.sin(a) * d * .8, "stone", 3.6 - k * 1.4);
					}
				}
			}]);
		}
		for (const a of e.aves) {
			if (a.foi < 0 && Math.abs(f.x - a.x) < (a.telhado ? 46 : 60) && Math.abs(f.y - a.y) < (a.telhado ? 200 : 50)) a.foi = t;
			if (a.foi >= 0 && t - a.foi > 9 && Math.abs(f.x - a.x) > 260) a.foi = -1;
			const k = a.foi < 0 ? 0 : t - a.foi;
			if (k > 5) continue;
			const lado = a.x > f.x ? 1 : -1, x = a.x + lado * k * 46, y = a.y - k * 34 - (k ? Math.sin(k * 3) * 3 : 0);
			if (longe(x)) continue;
			const corvo = id === "estrada", m = corvo ? "ink" : "bone", L = corvo ? 0 : 2.8, bate = k ? Math.round(Math.sin(t * 22 + a.x)) : 0, bica = !k && Math.sin(t * 1.7 + a.x) > .8 ? 1 : 0;
			coisas.push([a.telhado ? 1 : a.y, () => {
				if (!a.telhado && !k) b.shade(a.x, a.y + 1, 3, 1, -.8);
				if (!k) {
					b.ell(x, y - 3, 3.5, 2, m, L);
					b.rect(x - 2 * lado - 1, y - 4, 4, 2, corvo ? "ink" : "stone", corvo ? .6 : 1.6);
					b.rect(x + 3 * lado - (lado < 0 ? 1 : 0), y - 6 + bica, 2, 2, m, L + .4);
					b.p(x + 5 * lado, y - 5 + bica, corvo ? "bone" : "oil", 2.8);
					b.p(x + 3 * lado, y - 6 + bica, "ink");
					b.p(x - 4 * lado, y - 3, m, L - .8);
					b.p(x - 5 * lado, y - 2, m, L - 1.2);
					b.p(x - 1, y - 1, "oil", 1.6);
					b.p(x + 1, y - 1, "oil", 1.6);
					return;
				}
				b.ell(x, y - 1, 2.5, 1.4, m, L);
				b.rect(x + 2 * lado, y - 2, 2, 2, m, L + .3);
				for (const s of [-1, 1]) for (let i = 1; i <= 5; i++) b.p(x + s * i, y - 1 - bate * Math.min(i, 3) + (i > 3 ? bate : 0), m, L - i * .25);
			}]);
		}
		const rato = DE_CHAO[id];
		if (rato) for (let s = 0; s < 2; s++) {
			const P = 6 + s * 2.5, n = Math.floor((t + s * 3) / P), u = (t + s * 3) % P / 1.5;
			if (u > 1) continue;
			const dir = H(n, s, 11) > .5 ? 1 : -1, x = cam - vista.m + 20 + H(n, s, 12) * (280 + vista.m * 2) + dir * u * 100, y = rato + s * 2;
			coisas.push([y, () => {
				b.rect(x - 2, y - 2, 5, 2, "stone", 1);
				b.rect(x - 2, y - 2, 5, 1, "stone", 1.6);
				b.p(x + 3 * dir, y - 2, "stone", 1.6);
				b.p(x + 3 * dir, y - 3, "eye", 0);
				const p = Math.round(Math.sin(t * 30));
				b.p(x - 1, y, "ink");
				b.p(x + 1 + p, y, "ink");
				b.line(x - 3 * dir, y - 1, x - 7 * dir, y - 2 + p, 1, "flesh", 1.4);
			}]);
		}
		if (id === "rua") for (let s = 0; s < 3; s++) {
			const P = 3.4 + s * .9, n = Math.floor((t + s) / P), u = (t + s) % P / 1.1, x = 630 + H(n, s, 13) * 300;
			if (u > 1 || longe(x)) continue;
			coisas.push([0, () => {
				for (let i = 0; i < 14; i++) {
					const vx = (H(i, n, 14) - .5) * 24, vy = 22 + H(i, n, 15) * 20, px = x + vx * u, py = 74 - vy * u + 30 * u * u;
					b.p(px, py, i % 3 ? "mar" : "bone", 3.6 - u * 1.8);
				}
			}]);
		}
		if (id === "aqueduto") {
			for (let i = 0; i < 9; i++) {
				const x = 60 + i * 150 + H(i, 16) * 60, P = 1.6 + H(i, 17) * 1.4, u = (t + H(i, 18) * P) % P / P, y = 18 + u * u * 160;
				if (longe(x)) continue;
				const chao = 96 + H(i, 19) * 4;
				coisas.push([0, () => {
					if (y < chao) {
						b.rect(x, y - 3, 1, 4, "water", 2.4);
						b.p(x, y + 1, "water", 3.8);
					} else {
						const r = Math.min(5, (y - chao) / 10), a = y - chao < 40 ? 3.6 : 0;
						for (const s of [-1, 1]) {
							b.p(x + s * r, chao - 1 - Math.round(2 - r / 2.5), "water", a);
							b.p(x + s * (r + 1), chao - 1, "water", a - .8);
						}
					}
				}]);
			}
			const P = 12, n = Math.floor(t / P), u = t % P / 3.4;
			if (u < 1) for (let i = 0; i < 9; i++) {
				const x = cam - vista.m - 20 + u * (360 + vista.m * 2) + (H(i, n, 20) - .5) * 50, y = 26 + H(i, n, 21) * 30 + Math.sin(t * 7 + i) * 4, bate = Math.round(Math.sin(t * 26 + i * 2));
				coisas.push([0, () => {
					b.rect(x, y, 3, 2, "ink");
					b.p(x, y - 1, "ink");
					b.p(x + 2, y - 1, "ink");
					for (const s of [-1, 1]) for (let i = 1; i <= 4; i++) b.p(x + 1 + s * (i + 1), y - bate * Math.min(i, 2) + (i === 4 ? 1 : 0), "ink");
				}]);
			}
		}
		if (id === "fundo") {
			for (let i = 0; i < 12; i++) {
				const x = 40 + i * 110 + H(i, 22) * 70, P = 3 + H(i, 23) * 3, u = (t + H(i, 24) * P) % P / P, y0 = 110 + H(i, 25) * 50;
				if (longe(x)) continue;
				coisas.push([0, () => {
					for (let j = 0; j < 3; j++) {
						const v = (u + j * .13) % 1, py = y0 - v * (y0 - 10), px = x + Math.sin(v * 9 + i + j) * 2;
						if ((j === 0 ? 2 : 1) > 1) {
							b.p(px - 1, py, "mar", 3.2 - v);
							b.p(px + 1, py, "mar", 3.2 - v);
							b.p(px, py - 1, "mar", 3.6 - v);
							b.p(px, py + 1, "mar", 2.4 - v);
						} else b.p(px, py, "mar", 3.4 - v);
					}
				}]);
			}
			for (let s = 0; s < 3; s++) {
				const P = 5 + s, n = Math.floor((t + s * 2) / P), u = (t + s * 2) % P / 2.2;
				if (u > 1) continue;
				const dir = H(n, s, 26) > .5 ? 1 : -1, x = cam - vista.m + 30 + H(n, s, 27) * (260 + vista.m * 2) + dir * u * 60, y = 118 + H(n, s, 28) * 50, p = Math.round(Math.sin(t * 34));
				coisas.push([y, () => {
					b.rect(x - 2, y - 2, 4, 2, "rust", 2.2);
					b.p(x - 3, y - 3 + p, "rust", 2.8);
					b.p(x + 2, y - 3 - p, "rust", 2.8);
					for (const q of [
						-2,
						0,
						1
					]) b.p(x + q, y, "rust", 1.2);
				}]);
			}
		}
		if (f.estado === "livre" || f.estado === "ataque") {
			const boca = {
				x: f.x + f.lado * 6,
				y: f.y - 19
			}, fraco = f.chama < FAROLEIRO.chama * .25;
			const ciclo = t % 3.2, tosse = fraco && ciclo < .6 ? ciclo / .6 : -1, sopro = f.andando ? -1 : (t + .3) % 2.6 / 1.2;
			const nuvem = (k, raio, longe, mat, forte) => coisas.push([f.y + 1, () => {
				const cx = boca.x + f.lado * (2 + k * longe), cy = boca.y - k * 4, r = 1 + k * raio;
				for (let j = 0; j < r * r * 3; j++) {
					const a = H(j, 61) * 6.28, d = Math.sqrt(H(j, 62)) * r;
					if (H(j, 63) < .95 - k * .8) b.p(cx + Math.cos(a) * d, cy + Math.sin(a) * d * .8, mat, forte - k * .8);
				}
			}]);
			if (tosse >= 0) {
				nuvem(tosse, 4, 12, "stone", 3.6);
				if (tosse > .25) nuvem(tosse - .25, 3, 9, "stone", 3.4);
			} else if (sopro >= 0 && sopro <= 1) nuvem(sopro, 2.4, 7, "bone", 3);
		}
	}
	// src/desenhoBairro.ts
	const bicho = {
		...bicho$1,
		...bicho2,
		...miniChefe
	};
	const TEMAS = {
		doca: {
			faz: docaSeca,
			porta: rombo,
			luzPorta: .6,
			escuro: 1,
			brilho: 1,
			chao: "mud",
			ar: (g, t) => rain(g, t, 55, 320, 180)
		},
		aqueduto: {
			faz: aqueduto,
			porta: comporta,
			luzPorta: .4,
			escuro: 1,
			brilho: 1,
			chao: "water",
			ar: (g, t) => rain(g, t, 12, 320, 180)
		},
		estrada: {
			faz: estradaDoSal,
			porta: veu,
			luzPorta: .3,
			escuro: 2.3,
			brilho: .5,
			chao: "sal",
			ar: (g, t) => graos(g, t * 70, t * 8, .1, 60)
		},
		fundo: {
			faz: fundoDoMar,
			porta: limiar,
			luzPorta: .8,
			escuro: 1.15,
			brilho: 1,
			chao: "afogado",
			ar: (g, t) => poeira(g, -t)
		}
	};
	const prontos = {};
	/** Monta o cenário antes de entrar, para a primeira imagem não engasgar. */
	const prepara = (id) => {
		if (id !== "rua") prontos[id] ??= poeMarco(id, TEMAS[id].faz());
	};
	function desenhaBairro(w, b, coisas, luzes, t) {
		const D = w.def, perto = (x, m = 60) => x - w.cam > -m - vista.m && x - w.cam < 320 + vista.m + m;
		luzes.length = 0;
		let clima = {
			escuro: 1,
			brilho: 1,
			chao: "cobble"
		};
		if (w instanceof RuaDoPorto) {
			compoe(b, w.cam);
			desenhaRua(w, b, coisas, luzes, t);
		} else {
			const T = TEMAS[D.id];
			prepara(D.id);
			const cs = prontos[D.id];
			clima = T;
			compoe(b, w.cam, cs);
			for (const [x, y, r, f] of cs.luzes) if (perto(x, r)) luzes.push([
				x,
				y,
				r + Math.sin(t * 6 + x) * 1.5,
				f
			]);
			if (perto(D.porta)) {
				coisas.push([0, () => b.spr(D.porta, 88, T.porta(w.portaAberta), { grande: true })]);
				if (w.portaAberta) luzes.push([
					D.porta,
					66,
					50 + Math.sin(t * 4) * 3,
					T.luzPorta
				]);
			}
			const q = D.farolete;
			if (perto(q.x, 120)) {
				coisas.push([q.y, () => {
					b.shade(q.x + 3, q.y + 1, 22, 5);
					b.spr(q.x, q.y, (z) => farolete(z, w.aceso, t));
				}]);
				if (w.aceso) luzes.push([
					q.x,
					q.y - 48,
					110 + Math.sin(t * 6) * 3,
					.7
				]);
			}
		}
		const vidro = w.amuletos.includes("vidro");
		if (!w.lida && perto(D.pagina.x)) {
			const { x, y } = D.pagina;
			luzes.push([
				x,
				y - 6,
				vidro ? 60 : 26,
				vidro ? .7 : .4
			]);
			coisas.push([y, () => {
				b.shade(x, y, 8, 2);
				b.spr(x, y - 8 + Math.round(Math.sin(t * 2.5)), ITENS.pagina);
			}]);
		}
		for (const p of w.premios) if (perto(p.x)) brilhoDoPremio(b, coisas, luzes, p.x, p.y, t);
		for (const p of w.pontos) {
			if (!perto(p.x)) continue;
			if (!w.visivel(p)) {
				coisas.push([1, () => b.spr(p.x, 86, fresta(t))]);
				luzes.push([
					p.x,
					72,
					26,
					.34 + Math.sin(t * 3) * .1
				]);
				continue;
			}
			const y = p.tipo === "nicho" ? 86 : p.y;
			coisas.push([p.tipo === "nicho" ? 1 : y, () => {
				if (p.tipo !== "nicho") b.shade(p.x + 2, y, 24, 5);
				b.spr(p.x, y, esconderijo[p.tipo](p.aberta));
			}]);
			if (!p.aberta) luzes.push([
				p.x,
				y - 12,
				vidro ? 60 : p.tipo === "nicho" ? 40 : 30,
				vidro ? .6 : p.tipo === "nicho" ? .7 : .22
			]);
		}
		for (const q of w.travas) {
			if (!perto(q.x)) continue;
			if (q.tipo === "farolete") {
				coisas.push([q.y + 6, () => {
					b.shade(q.x + 3, q.y + 7, 22, 5);
					b.spr(q.x, q.y + 6, (z) => farolete(z, q.aberta, t));
				}]);
				if (q.aberta) luzes.push([
					q.x,
					q.y - 42,
					90 + Math.sin(t * 6) * 3,
					.6
				]);
				continue;
			}
			const d = trava[q.tipo](q.aberta);
			coisas.push([q.y, () => b.spr(q.x, q.y, d)]);
		}
		if (w.chamariz) {
			const c = w.chamariz, s = Math.round(Math.sin(t * 30));
			luzes.push([
				c.x,
				c.y - 8,
				40,
				.5
			]);
			coisas.push([c.y, () => {
				b.spr(c.x + s, c.y - 8, ITENS.sino);
				for (let a = 0; a < 6.28; a += .1) {
					const r = t * 60 % 44;
					b.p(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r * .5, "bone", 1);
				}
			}]);
		}
		for (const m of w.marcas) if (perto(m.x)) coisas.push([m.caiu ? m.y : 2, () => {
			const l = marca(b, m, MARCAS[m.tipo], t);
			if (l) luzes.push(l);
		}]);
		for (const q of w.bichos) {
			if (!perto(q.x)) continue;
			const morto = q.estado === "morto", mini = ehMini(q.tipo);
			if (mini && morto) {
				if (q.t >= 2.6) continue;
				const k = q.t / MORTE_MINI, m = q.tipo;
				coisas.push([q.y, () => {
					b.shade(q.x, q.y + 1, 18, 3, -1);
					b.spr(q.x, q.y, (z) => morteMini[m](z, t, k), { flip: q.lado === 1 });
				}]);
				continue;
			}
			if (morto && q.t > 1.1) continue;
			if (q.tipo === "afogado" && q.estado === "parado") {
				coisas.push([3, () => submerso(b, q.x, q.y, t + q.volteio)]);
				luzes.push([
					q.x,
					q.y,
					22,
					.16
				]);
				continue;
			}
			const k = q.estado === "prepara" ? Math.min(1, q.t / BICHOS[q.tipo].prepara) : 0, s = q.estado === "atordoado" ? Math.round(Math.sin(t * 40)) : 0, sobe = q.tipo === "afogado" && q.estado === "prepara" ? .4 + k * .6 : 1;
			coisas.push([q.estado === "presa" ? q.y + 3 : q.y, () => {
				const r = mini ? 18 : {
					caranguejo: 22,
					sanguessuga: 9,
					ave: 10,
					enguia: 9,
					abissal: 15
				}[q.tipo] ?? 13;
				b.shade(q.x, q.y + 1, r, 3, q.alto > 12 ? -.7 : -1.3);
				b.spr(q.x + s, q.y - (q.estado === "presa" ? 16 : q.alto), (z) => bicho[q.tipo](z, t + q.volteio, morto ? "atordoado" : q.estado, k), {
					flip: q.lado === 1,
					claro: q.flash > 0 ? 3 : q.queima && q.queima > 0 ? .6 : 0,
					sy: morto ? Math.max(.15, 1 - q.t) : sobe,
					falha: morto ? q.t * .85 : 0
				});
				if (q.queima && q.queima > 0) for (let i = 0; i < 5; i++) b.p(q.x + (H(i, t * 12 | 0) - .5) * 18, q.y - 8 - H(i, t * 14 | 0, 2) * 22, i % 2 ? "fire" : "ember");
			}]);
			if (k > .55) luzes.push([
				q.x + q.lado * 12,
				q.y - 20 - q.alto,
				28,
				.45
			]);
			else if (q.tipo === "abissal" && !morto) luzes.push([
				q.x + q.lado * 15,
				q.y - 36,
				34,
				.5
			]);
			else if (!morto) luzes.push([
				q.x,
				q.y - 16 - q.alto,
				q.tipo === "lampadeiro" ? 46 : 28,
				q.tipo === "lampadeiro" ? .4 : .14
			]);
		}
		vidaDoBairro(w, b, coisas, luzes, t);
		return clima;
	}
	/** O que fica entre a cena e o jogador: estacas, correntes, cristais ou algas. Posição de tela. */
	function frenteDoBairro(b, w, t) {
		const id = w.def.id;
		if (id === "rua" || id === "doca") return estacas(b, w.cam);
		for (let i = 0; i < 10; i++) {
			const x = 130 + i * 205 - Math.round(w.cam) * 1.35;
			if (x < -20 - vista.m || x > 340 + vista.m) continue;
			if (id === "aqueduto") for (let y = 0; y < 26 + H(i, 7) * 22; y++) if (y % 5 < 3) b.rect(x - 1, y, 3, 1, "ink");
			else b.p(x, y, "ink");
			else if (id === "estrada") for (const [d, h] of [
				[-5, 12],
				[0, 20],
				[6, 9]
			]) b.poly([
				[x + d - 3, 180],
				[x + d, 180 - h - H(i, d + 9) * 6],
				[x + d + 4, 180]
			], "sal", -1.6);
			else for (let k = -1; k < 2; k++) {
				let q = x + k * 6;
				for (let y = 180; y > 154 - H(i, k + 3) * 16; y--) {
					q += Math.sin(y * .2 + t + k) * .5;
					b.rect(q, y, 3, 1, "ink");
				}
			}
		}
	}
	const arDoBairro = (g, w, t) => w.def.id === "rua" ? rain(g, t, 60, 320, 180) : TEMAS[w.def.id].ar(g, t);
	// src/clima.ts
	const CEUS = {
		rua: {
			cor: [
				150,
				172,
				178
			],
			de: 95,
			forca: .6,
			vel: 7,
			grao: 1,
			raios: true
		},
		doca: {
			cor: [
				120,
				112,
				104
			],
			de: 70,
			forca: .55,
			vel: 5,
			grao: 1,
			raios: true
		},
		aqueduto: {
			cor: [
				150,
				196,
				192
			],
			de: 120,
			forca: .62,
			vel: 3,
			grao: 1,
			raios: false
		},
		estrada: {
			cor: [
				236,
				230,
				218
			],
			de: 60,
			forca: .45,
			vel: 26,
			grao: 2,
			raios: true
		},
		fundo: {
			cor: [
				70,
				54,
				110
			],
			de: 40,
			forca: .6,
			vel: 2,
			grao: 1,
			raios: false
		}
	};
	/** De quanto em quanto tempo pode cair um raio, e quanto o trovão demora. */
	const RAIO = {
		ciclo: 9,
		chance: .55,
		trovao: 1.1
	};
	/** Instante do raio do ciclo n (ou -1 se esse ciclo passa sem raio). */
	const inicio = (n) => H(n, 92) < RAIO.chance ? n * RAIO.ciclo + 1 + H(n, 91) * (RAIO.ciclo - 3) : -1;
	/** Clarão do relâmpago no instante t: 0 sem raio, 1 no pico. Dois estalos, depois a luz morre. */
	function relampago(id, t) {
		if (!CEUS[id].raios) return 0;
		const n = Math.floor(t / RAIO.ciclo), u = t - inicio(n);
		if (inicio(n) < 0 || u < 0 || u > .6) return 0;
		return u < .05 ? 1 : u < .11 ? .15 : u < .16 ? .85 : Math.max(0, 1 - (u - .16) / .44) * .35;
	}
	let tela = null;
	let img;
	let feita = -1;
	let de = "";
	/** Neblina sobre a cena. cam: onde a câmera está, para a neblina ficar presa ao mundo e correr com o vento. */
	function neblina(g, id, t, cam, mais = 1) {
		const C = CEUS[id], W = 160, A = 90;
		if (!tela) {
			tela = document.createElement("canvas");
			tela.width = W;
			tela.height = A;
			img = tela.getContext("2d").createImageData(W, A);
		}
		const quem = id + Math.round(cam / 8);
		if (Math.abs(t - feita) >= 1 / 30 || quem !== de) {
			feita = t;
			de = quem;
			pinta(C, t, cam, mais);
		}
		g.save();
		g.imageSmoothingEnabled = false;
		g.drawImage(tela, 0, 0, 320, 180);
		g.restore();
	}
	function pinta(C, t, cam, mais) {
		const W = 160, A = 90, d = img.data, [r, gg, bb] = C.cor;
		for (let y = 0; y < A; y++) {
			const fundo = Math.max(0, Math.min(1, (y * 2 - C.de) / 60));
			for (let x = 0; x < W; x++) {
				const wx = x + cam / 2 - t * C.vel, i = (y * W + x) * 4;
				const n = Math.sin(wx * .045 + y * .11) + Math.sin(wx * .021 - t * .3 + y * .05) * 1.3 + Math.sin(wx * .09 + t * .7) * .4;
				let a = Math.max(0, n * .4 + .35) * fundo * C.forca * mais;
				if (C.grao > 1 && H(Math.floor(wx), y, Math.floor(t * 10)) > .97) a += .25;
				a = a + BAY[(y & 3) * 4 + (x & 3)] * .08;
				d[i] = r;
				d[i + 1] = gg;
				d[i + 2] = bb;
				d[i + 3] = Math.max(0, Math.min(1, a)) * 255;
			}
		}
		tela.getContext("2d").putImageData(img, 0, 0);
	}
	/** O raio no céu e o clarão. Chamado depois da cena pintada. */
	function desenhaRaio(g, id, t) {
		const k = relampago(id, t);
		if (!k) return;
		g.fillStyle = `rgba(214,228,255,${k * .28})`;
		g.fillRect(0, 0, 320, 180);
		if (k < .5) return;
		const n = Math.floor(t / RAIO.ciclo);
		let x = 40 + H(n, 93) * 240, y = 0;
		g.fillStyle = "#eef4ff";
		while (y < 70) {
			const nx = x + (H(n, y, 94) - .5) * 14, ny = y + 4 + H(n, y, 95) * 6;
			for (let i = 0; i <= 8; i++) g.fillRect(Math.round(x + (nx - x) * i / 8), Math.round(y + (ny - y) * i / 8), 1, 1);
			if (H(n, y, 96) > .8) for (let j = 1; j < 9; j++) g.fillRect(Math.round(nx + j * (H(n, y, 97) > .5 ? 1 : -1)), Math.round(ny + j * 1.4), 1, 1);
			x = nx;
			y = ny;
		}
	}
	// src/jogo/cthulhu.ts
	const FACE = {
		x: 160,
		y: 108
	};
	const OLHOS = {
		x: 160,
		y: 62
	};
	const CHEIA = 1e3;
	const FAIXAS = [
		106,
		130,
		154
	];
	var FimDoMundo = class extends Mundo {
		c = {
			vida: CTHULHU.vida,
			estado: "espera",
			t: 0,
			seq: 0,
			pausa: 1.4,
			flash: 0
		};
		fase = 1;
		garras = [this.novaGarra(-1), this.novaGarra(1)];
		cabeca = {
			...FACE,
			lado: 0,
			vida: CHEIA,
			impacto: 0,
			flash: 0,
			raio: 30,
			pesado: true
		};
		tentaculos = [];
		ondasMar = [];
		ecos = [];
		clava = null;
		cortes = 0;
		loucura = 0;
		olhar = 0;
		rumoOlhar = 1;
		/** Segundos desde que a chama foi lançada; negativo: ainda não. */
		lance = -1;
		lanceDe = {
			x: 0,
			y: 0
		};
		feriu = 0;
		nasce = [];
		constructor() {
			super();
			this.redeiros = [];
			this.arca = {
				x: -200,
				y: -200,
				aberta: true
			};
			Object.assign(this.f, {
				x: 120,
				y: 142,
				temRede: true,
				frascos: 5
			});
			this.msg = "O mar era a tranca, e ele acordou. Corte três tentáculos para ele baixar a cabeça.";
		}
		novaGarra(casa) {
			return {
				x: 160 + casa * 92,
				y: 96,
				lado: 0,
				vida: CHEIA,
				impacto: 0,
				flash: 0,
				raio: 18,
				pesado: true,
				estado: "longe",
				t: 0,
				altura: CTHULHU.garra.altura,
				casa,
				atraso: 0
			};
		}
		get alvos() {
			const e = this.c?.estado;
			if (!e || e === "morto" || e === "agonia" || e === "ruge") return [];
			if (e === "tomba") return [this.cabeca];
			return [...this.tentaculos.filter((q) => ![
				"avisa",
				"some",
				"cortado"
			].includes(q.estado)), ...this.garras.filter((m) => m.estado === "pousada")];
		}
		ondas() {}
		multiplica() {
			return this.c.estado === "tomba" ? CTHULHU.danoTomba : 1;
		}
		passo(e, dt) {
			const parado = this.congela > 0;
			if (!parado && this.c.estado === "agonia" && e.querosene && this.lance < 0 && this.f.estado !== "morto") this.lanca();
			super.passo(this.c.estado === "agonia" ? {
				...e,
				querosene: false
			} : e, dt);
			if (parado) return;
			if (this.cadencia(this.fase >= 2 && this.c.estado !== "agonia" && this.c.estado !== "morto", HABILIDADE.olho.cada, dt)) {
				this.perigo("fere", this.f.x, this.f.y, HABILIDADE.olho.raio, HABILIDADE.olho.prepara, HABILIDADE.olho.dano);
				this.som("olhar");
			}
			this.feriu -= dt;
			this.loucura = Math.max(0, this.loucura - CTHULHU.olhar.passa * dt);
			this.corpo(dt);
			this.brota(dt);
			for (const m of this.garras) this.garra(m, dt);
			for (const q of this.tentaculos) this.tentaculo(q, dt);
			this.tentaculos = this.tentaculos.filter((q) => !((q.estado === "some" || q.estado === "cortado") && q.t > .6));
			this.agua(dt);
			this.lembrancas(dt);
			this.golpeDoFarol(dt);
			this.prende(this.f);
		}
		bate(dano, deX) {
			if (this.feriu > 0 || this.invencivel) return;
			this.feriu = .5;
			this.apanha(dano, this.f.x > deX ? 1 : -1);
		}
		vai(estado) {
			this.c.estado = estado;
			this.c.t = 0;
		}
		recolhe() {
			this.ondasMar = [];
			this.ecos = [];
			this.clava = null;
			this.nasce = [];
			for (const q of this.tentaculos) if (q.estado !== "cortado") {
				q.estado = "some";
				q.t = 0;
			}
			for (const m of this.garras) if (m.estado !== "longe") {
				m.estado = "sobe";
				m.t = 0;
				m.atraso = 0;
			}
		}
		lanca() {
			const f = this.f;
			this.lance = 0;
			this.lanceDe = {
				x: f.x,
				y: f.y - 14
			};
			f.chama = Math.max(1, f.chama - 8);
			this.som("querosene");
			this.som("clarao");
			this.msg = "";
		}
		corpo(dt) {
			const c = this.c, f = this.f;
			c.t += dt;
			c.flash -= dt;
			if (f.estado === "morto" || c.estado === "morto") return;
			switch (c.estado) {
				case "espera":
					if (c.t < c.pausa || this.garras.some((m) => m.estado !== "longe") || this.ondasMar.length || this.ecos.length || this.clava) break;
					this.escolhe();
					break;
				case "olhar": {
					const O = CTHULHU.olhar, k = (c.t - O.prepara) / O.dura;
					this.olhar = this.rumoOlhar === 1 ? 2.75 - limita(k, 0, 1) * 2.36 : .39 + limita(k, 0, 1) * 2.36;
					if (k < 0) break;
					const a = Math.atan2((f.y - OLHOS.y) * 1.8, f.x - OLHOS.x);
					if (Math.abs(a - this.olhar) < O.abre && !this.invencivel) {
						this.loucura += O.enche * dt * this.ef.olhar;
						if (this.loucura >= 1) {
							this.loucura = .5;
							this.som("pranto");
							this.bate(O.dano, OLHOS.x);
							if (f.chama > 0) this.msg = "Você olhou demais. Saia do facho dos olhos!";
						}
					}
					if (k >= 1) this.vai("espera");
					break;
				}
				case "tomba":
					if (c.t >= CTHULHU.tomba) {
						c.pausa = .8;
						this.vai("espera");
					}
					break;
				case "ruge":
					this.tremor = Math.max(this.tremor, 3);
					if (c.t < CTHULHU.ruge) break;
					this.fase++;
					c.pausa = .4;
					c.seq = 0;
					this.cortes = 0;
					this.frascos.push({
						x: 160,
						y: 142
					});
					this.msg = this.fase === 2 ? "Ele entrou na sua mente. Nem tudo o que você vê é real: o verdadeiro tem sombra." : "Ele arrancou o farol. A única luz que resta é a sua.";
					this.vai("espera");
					break;
				case "agonia":
					if (this.lance < 0) break;
					this.lance += dt;
					if (this.lance < CTHULHU.lance) break;
					this.vai("morto");
					this.cai(160, 148, "concha");
					this.loucura = 0;
					this.tremor = 8;
					this.som("rugido");
					this.som("agua");
					this.som("sino");
					this.msg = "A chama fechou os olhos dele, e o mar voltou a ser tranca.";
			}
		}
		escolhe() {
			const c = this.c, f = this.f, i = c.seq++, p = this.fase, rumo = i % 2 ? 1 : -1;
			c.pausa = FURIA.cthulhu[p - 1];
			const perto = this.garras[f.x < 160 ? 0 : 1], outra = this.garras[f.x < 160 ? 1 : 0];
			const desce = (m, atraso = 0) => {
				m.estado = "mira";
				m.t = 0;
				m.atraso = atraso;
			};
			const tentaculos = (n) => {
				for (let k = this.tentaculos.length; k < n; k++) this.nasce.push({ t: k * .55 });
			};
			const mar = (n) => {
				for (let k = 0; k < n; k++) this.ondasMar.push({
					x: rumo === 1 ? -8 : 328,
					vao: limita(f.y + (k % 2 ? -1 : 1) * (f.y > 127 ? -1 : 1) * 24, 103, 152),
					rumo,
					t: -CTHULHU.mar.aviso - k * CTHULHU.mar.entre,
					passou: false
				});
				this.som("agua");
			};
			const ecos = () => {
				const real = (i * 2 + Math.floor(f.x)) % 3;
				FAIXAS.forEach((y, k) => this.ecos.push({
					x: rumo === 1 ? 22 : 298,
					y,
					rumo,
					t: -CTHULHU.eco.aviso,
					real: k === real,
					qual: (i + k + p) % 4,
					passou: false
				}));
				this.som("sino");
			};
			const olha = () => {
				this.rumoOlhar = f.x < 160 ? -1 : 1;
				this.olhar = this.rumoOlhar === 1 ? 2.75 : .39;
				this.som("rugido");
				this.vai("olhar");
				this.msg = "Não fique sob o olhar dele.";
			};
			const clava = () => {
				this.clava = {
					y: limita(f.y, 112, 148),
					rumo,
					t: 0,
					acertou: false
				};
				this.som("corrente");
			};
			const L = [
				[
					"tent",
					"garra",
					"tent",
					"mar"
				],
				[
					"ecos",
					"tent",
					"olhar",
					"garras",
					"mar2"
				],
				[
					"clava",
					"tent",
					"ecos",
					"clava",
					"olhar",
					"garras"
				]
			][p - 1], golpe = L[i % L.length];
			this.som("aviso");
			if (golpe === "tent") tentaculos([
				2,
				3,
				3
			][p - 1]);
			else if (golpe === "garra") desce(perto);
			else if (golpe === "garras") {
				desce(perto);
				desce(outra, .65);
			} else if (golpe === "mar") mar(1);
			else if (golpe === "mar2") mar(2);
			else if (golpe === "ecos") ecos();
			else if (golpe === "olhar") olha();
			else clava();
		}
		brota(dt) {
			const f = this.f;
			this.nasce = this.nasce.filter((q) => {
				if ((q.t -= dt) > 0) return true;
				const n = this.tentaculos.length, a = n * 2.1 + this.c.seq, longe = n % 3 ? 52 : 30;
				const x = limita(f.x + Math.cos(a) * longe, 34, 286), y = limita(f.y + Math.sin(a) * longe / 1.8, 104, 154);
				this.tentaculos.push({
					x,
					y,
					lado: 0,
					vida: CTHULHU.tentaculo.vida,
					impacto: 0,
					flash: 0,
					raio: 9,
					pesado: true,
					estado: "avisa",
					t: 0,
					mira: 0,
					golpes: 0,
					fase: a
				});
				this.som("estaca", x, y);
				return false;
			});
		}
		tentaculo(q, dt) {
			const f = this.f, T = CTHULHU.tentaculo, vai = (s) => {
				q.estado = s;
				q.t = 0;
			}, dx = f.x - q.x, dy = (f.y - q.y) * 1.8;
			q.t += dt;
			q.flash -= dt;
			if (f.estado === "morto" && q.estado !== "some" && q.estado !== "cortado") vai("some");
			switch (q.estado) {
				case "avisa":
					if (q.t < T.avisa) break;
					this.tremor = 4;
					this.som("pancada", q.x, q.y);
					if (Math.hypot(dx, dy) < T.raio) this.bate(T.danoErgue, q.x);
					vai("ergue");
					break;
				case "ergue":
					if (q.t > .35) vai("espia");
					break;
				case "espia":
					if (q.t < .55 || Math.hypot(dx, dy) > T.alcance + 30 && q.t < 2) break;
					q.mira = Math.atan2(dy, dx);
					vai("prepara");
					this.som("aviso", q.x, q.y);
					break;
				case "prepara":
					if (q.t < T.prepara - T.trava) q.mira = Math.atan2(dy, dx);
					if (q.t >= T.prepara) {
						const c = Math.cos(q.mira), s = Math.sin(q.mira), d = dx * c + dy * s;
						this.tremor = 4;
						this.som("varre", q.x, q.y);
						if (d > -6 && d < T.alcance && Math.abs(dy * c - dx * s) < T.largura) this.bate(T.dano, q.x);
						vai("bate");
					}
					break;
				case "bate":
					if (q.t > .16) vai("preso");
					break;
				case "preso": if (q.t > T.preso) vai(++q.golpes >= 3 ? "some" : "espia");
			}
		}
		garra(m, dt) {
			const f = this.f, G = CTHULHU.garra, casaX = 160 + m.casa * 92;
			m.t += dt;
			m.flash -= dt;
			if (f.estado === "morto" && m.estado !== "longe" && m.estado !== "sobe") {
				m.estado = "sobe";
				m.t = 0;
			}
			const rumo = (x, y, alt, v) => {
				const k = Math.min(1, v * dt);
				m.x += (x - m.x) * k;
				m.y += (y - m.y) * k;
				m.altura += (alt - m.altura) * k;
			};
			switch (m.estado) {
				case "longe":
					rumo(casaX, 96, G.altura, 4);
					break;
				case "mira":
					if (m.atraso > 0) {
						m.atraso -= dt;
						m.t = 0;
						break;
					}
					if (m.t < G.mira - G.trava) rumo(f.x, f.y, 62, 9);
					if (m.t >= G.mira) {
						m.estado = "cai";
						m.t = 0;
					}
					break;
				case "cai":
					m.altura = Math.max(0, 62 * (1 - m.t / G.cai));
					if (m.t < G.cai) break;
					this.tremor = 7;
					this.som("pancada", m.x, m.y);
					if (dist(f.x, f.y, m.x, m.y) < G.raio) this.bate(G.dano, m.x);
					m.estado = "pousada";
					m.t = 0;
					m.altura = 0;
					break;
				case "pousada":
					if (m.t >= G.fica) {
						m.estado = "sobe";
						m.t = 0;
					}
					break;
				case "sobe":
					rumo(casaX, 96, G.altura, 6);
					if (m.t >= .5) {
						m.estado = "longe";
						m.t = 0;
					}
			}
		}
		agua(dt) {
			const f = this.f;
			for (const q of this.ondasMar) {
				const antes = q.t;
				q.t += dt;
				if (q.t < 0) continue;
				if (antes < 0) this.som("jato");
				q.x += q.rumo * CTHULHU.mar.vel * dt;
				if (!q.passou && Math.abs(q.x - f.x) < 8) {
					q.passou = true;
					if (Math.abs(f.y - q.vao) > CTHULHU.mar.vao) this.bate(CTHULHU.mar.dano, q.x - q.rumo * 9);
				}
			}
			this.ondasMar = this.ondasMar.filter((q) => q.x > -20 && q.x < 340);
		}
		lembrancas(dt) {
			const f = this.f;
			for (const q of this.ecos) {
				const antes = q.t;
				q.t += dt;
				if (q.t < 0) continue;
				if (antes < 0 && q.real) this.som("varre", q.x, q.y);
				q.x += q.rumo * CTHULHU.eco.vel * dt;
				if (!q.passou && Math.abs(q.x - f.x) < 14) {
					q.passou = true;
					if (q.real && Math.abs(q.y - f.y) < CTHULHU.eco.faixa) this.bate(CTHULHU.eco.dano, q.x - q.rumo * 15);
				}
			}
			this.ecos = this.ecos.filter((q) => q.x > -50 && q.x < 370);
		}
		golpeDoFarol(dt) {
			const q = this.clava, F = CTHULHU.clava, f = this.f;
			if (!q) return;
			const antes = q.t;
			q.t += dt;
			if (antes < F.avisa && q.t >= F.avisa) this.som("varre");
			if (q.t >= F.avisa && !q.acertou) {
				this.tremor = Math.max(this.tremor, 4);
				const k = (q.t - F.avisa) / F.dura, x = q.rumo === 1 ? -30 + k * 380 : 350 - k * 380;
				if (Math.abs(x - f.x) < 24 && Math.abs(q.y - f.y) < F.faixa) {
					q.acertou = true;
					this.bate(F.dano, x - q.rumo * 25);
				}
			}
			if (q.t > F.avisa + F.dura) this.clava = null;
		}
		reage(r) {
			const c = this.c;
			let dano = CHEIA - r.vida;
			if ("golpes" in r) {
				const q = r;
				if (q.vida > 0 || q.estado === "cortado") return;
				q.estado = "cortado";
				q.t = 0;
				this.cortes++;
				dano = CTHULHU.tentaculo.corta;
				this.som("caiu", q.x, q.y);
			} else r.vida = CHEIA;
			const piso = [
				CTHULHU.vida * 2 / 3,
				CTHULHU.vida / 3,
				0
			][this.fase - 1];
			c.vida = Math.max(piso, c.vida - dano);
			c.flash = .12;
			if (c.vida <= piso) {
				this.recolhe();
				this.loucura = Math.min(this.loucura, .3);
				this.som("rugido");
				this.som("pancada");
				if (this.fase < 3) {
					this.vai("ruge");
					this.msg = "O cais inteiro treme.";
				} else {
					this.vai("agonia");
					this.msg = "Ele está fraco, mas aço não o mata. Aperte F: lance a sua chama!";
				}
			} else if (this.cortes >= 3 && c.estado !== "tomba") {
				this.cortes = 0;
				this.recolhe();
				this.tremor = 8;
				this.som("caiu", FACE.x, FACE.y);
				this.som("pancada", FACE.x, FACE.y);
				this.vai("tomba");
				this.msg = "A cabeça dele tombou no cais. Ataque!";
			}
		}
		prende(o) {
			o.x = limita(o.x, ARENA.x0, ARENA.x1);
			o.y = limita(o.y, ARENA.y0 + 4, ARENA.y1);
			if (!this.garras || o !== this.f || this.f.salto) return;
			const solidos = this.garras.filter((m) => m.estado === "pousada").map((m) => ({
				x: m.x,
				y: m.y,
				raio: 18
			}));
			for (const q of this.tentaculos ?? []) if (![
				"avisa",
				"some",
				"cortado"
			].includes(q.estado)) solidos.push({
				x: q.x,
				y: q.y,
				raio: 9
			});
			if (this.c.estado === "tomba") solidos.push({
				...FACE,
				raio: 28
			});
			for (const q of solidos) {
				const d = dist(o.x, o.y, q.x, q.y) || 1;
				if (d < q.raio) {
					o.x = limita(q.x + (o.x - q.x || 1) / d * q.raio, ARENA.x0, ARENA.x1);
					o.y = limita(q.y + (o.y - q.y || 1) / d * q.raio, ARENA.y0 + 4, ARENA.y1);
				}
			}
		}
	};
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
	/** Farol arrancado, desenhado em qualquer ângulo: base em (x, y), topo na direção a. */
	function farolSolto(b, x, y, a, aceso, k = 1) {
		const c = Math.cos(a), s = Math.sin(a), L = 88 * k;
		for (let u = -3; u < L; u += .6) for (let v = -13; v <= 13; v += .6) {
			const f = u / L, w = u < 0 ? 12 - H(Math.round(v), 3) * 5 : f < .74 ? 11 - f * 5 : f < .78 ? 10 : f < .9 ? 6 : 8 * (1 - f) * 10;
			if (Math.abs(v) > w + 1) continue;
			const X = x + c * u - s * v, Y = y + s * u + c * v;
			if (Math.abs(v) > w) b.p(X, Y, "ink");
			else b.p(X, Y, f < .74 ? Math.floor(f * 7) % 3 === 1 ? "rust" : "stone" : f < .78 ? "bronze" : f < .9 ? Math.abs(v) > 5 ? "bronze" : aceso ? "fire" : "ink" : "rust", 1.1 - v / 11 * (c >= 0 ? -.8 : .8));
		}
	}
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
	// src/desenhoCthulhu.ts
	const fundoCthulhu = caisFinal(new Buf(320, 180), 0);
	const semFarol = caisFinal(new Buf(320, 180), 0, true);
	const amanhecer = caisFinal(new Buf(320, 180), 1, true);
	const ALTO = {
		x: 160,
		y: 52
	};
	const LEMBRANCAS = [
		(q, t) => sineira(q, t),
		(q, t) => naufragador(q, t, {
			cab: [45, -86],
			anda: t * 12,
			luz: "eye"
		}),
		(q, t) => aguadeiro(q, t, {
			viga: -1.45,
			furos: 1,
			anda: t * 12
		}),
		(q, t) => viuva(q, t, {
			vento: -.8,
			bracos: 1
		})
	];
	let baixa = 0;
	let olhos = 1;
	let abre = .4;
	const braco = (b, casa, x, y) => membro(b, [
		[160 + casa * 66, 98],
		[x + casa * 14 + (160 + casa * 66 - x) * .45, Math.min(56, y - 32)],
		[x, y]
	], 11, 8);
	/** Devolve a luz ambiente, o brilho da lanterna e o facho do olhar. */
	function desenhaCthulhu(w, b, coisas, luzes, t) {
		const c = w.c, e = c.estado, morto = e === "morto", caido = e === "tomba" || e === "agonia", arrancou = w.fase === 3 || w.fase === 2 && e === "ruge" && c.t > 1;
		if (arrancou) b.copy(semFarol);
		if (w.fase >= 2 && !morto) ceuDeOlhos(w, b, t, w.f.x, w.f.y);
		baixa += ((caido ? 1 : 0) - baixa) * (caido ? .14 : .06);
		olhos += ((e === "agonia" && w.lance > CTHULHU.lance * .8 ? 0 : e === "tomba" ? .45 : 1) - olhos) * .08;
		abre += ((e === "ruge" || e === "olhar" || w.ondasMar.length ? 1 : .45) - abre) * .05;
		const treme = e === "ruge" ? Math.round(Math.sin(t * 50)) : 0, afunda = morto ? c.t * c.t * 7 : 0, X = ALTO.x + treme, Y = ALTO.y + Math.sin(t * .8) * 1.5 * (1 - baixa) + baixa * 30 + afunda;
		if (morto) {
			for (let y = 0, k = Math.max(0, c.t - .8) / 4; y < 180; y++) for (let x = 0; x < 320; x++) if (BAY[(y & 3) * 4 + (x & 3)] + .5 < k * 1.6 - Math.abs(x - 96) / 320 * .6) {
				const i = y * 320 + x;
				b.m[i] = amanhecer.m[i];
				b.b[i] = amanhecer.b[i];
			}
		}
		const visivel = !morto || c.t < 3.6, mira = Math.max(-1, Math.min(1, (w.f.x - 160) / 90)), p = {
			fase: w.fase,
			olhos: morto ? 0 : olhos,
			mira,
			claro: (c.flash > 0 ? 1.2 : 0) - baixa * .3,
			falha: morto ? c.t / 3.6 : 0,
			espalha: baixa
		};
		if (visivel) {
			asas(b, 160 + treme, 44 + afunda, t, abre);
			tronco(b, 160, afunda);
			if (baixa > .15 && !morto) coisas.push([FACE.y - 2, () => {
				b.shade(FACE.x, 114, 62, 13, -1.2 * baixa);
				cabeca(b, X, Y, t, {
					...p,
					soltos: true
				});
			}]);
			else cabeca(b, X, Y, t, {
				...p,
				corte: 87,
				soltos: !morto
			});
			luzes.push([
				X,
				Math.max(0, Y - 12),
				118,
				(w.fase === 3 ? .42 : .5) - baixa * .2
			], [
				X,
				Y + 10,
				44,
				.12 + olhos * .2
			], [
				70,
				26,
				90,
				.2
			], [
				250,
				26,
				90,
				.2
			]);
		}
		for (const q of w.tentaculos) {
			const s = q.estado, T = CTHULHU.tentaculo, C = Math.cos(q.mira), S = Math.sin(q.mira) / 1.8;
			if (s === "avisa") {
				const k = q.t / T.avisa;
				coisas.push([-1, () => {
					b.shade(q.x, q.y, 10 + Math.round(k * 5), 6, -1.2);
					anel(b, q.x, q.y, T.raio, "ember", .5 - k * .45, t);
					for (let i = 0; i < 9; i++) b.p(q.x + (H(i, 1) - .5) * 26, q.y - H(i, Math.floor(t * 12)) * 10 * k, "stone", 2);
				}]);
				continue;
			}
			if (s === "prepara") {
				const trava = q.t > T.prepara - T.trava;
				coisas.push([-1, () => {
					for (let d = 10; d < T.alcance; d += trava ? 2 : 4) for (const l of [-T.largura, T.largura]) {
						const y = q.y + S * d + C * l / 1.8;
						if (y > 88) b.p(q.x + C * d - Math.sin(q.mira) * l, y, trava ? "fire" : "ember");
					}
				}]);
			}
			const alto = s === "ergue" ? Math.min(1, q.t / .35) : s === "some" ? Math.max(0, 1 - q.t / .5) : 1, bate = s === "bate" ? Math.min(1, q.t / .12) : s === "preso" ? Math.max(0, 1 - Math.max(0, q.t - T.preso + .25) * 4) : 0, recua = s === "prepara" ? Math.min(1, q.t / .4) : 0, toco = s === "cortado";
			const pts = (u) => {
				const h = toco ? 14 : 64 * alto, ex = q.x + Math.sin(u * 4 + t * 2.2 + q.fase) * 9 * u - C * recua * 34 * u * u, ey = q.y - h * u + Math.max(0, u - .8) * 34 * alto, gx = q.x + C * T.alcance * u, gy = q.y + S * T.alcance * u - Math.sin(u * 3.14) * 7;
				return [ex + (gx - ex) * bate, ey + (gy - ey) * bate];
			};
			coisas.push([q.y, () => {
				if (toco && q.t > .5) return;
				b.shade(q.x, q.y + 1, 14, 5);
				for (let i = 0; i < 11; i++) {
					const a = i * .571;
					b.ell(q.x + Math.cos(a) * 12, q.y + Math.sin(a) * 5, 2 + H(i, 8), 1.6, "stone", .6);
				}
				tentaculo(b, pts, 8, toco ? 7 : 1.6, {
					claro: q.flash > 0 ? 2 : 0,
					lado: C < 0 ? 1 : -1
				});
				if (toco) {
					b.ell(pts(1)[0], pts(1)[1], 6, 3, "rust", 1);
					tentaculo(b, (u) => [q.x + C * (14 + u * 44), q.y + S * (14 + u * 44) - 4 + Math.sin(u * 9 + t * 30) * 5 * (1 - q.t * 2)], 6, 1.2, {});
				}
			}]);
			luzes.push([
				q.x,
				q.y - 26,
				46,
				.24
			]);
		}
		for (const o of w.ondasMar) if (o.t < 0 && o.t > -CTHULHU.mar.aviso) coisas.push([-1, () => {
			for (let x = 4; x < 316; x += 3) for (const s of [-1, 1]) b.p((x + t * 40 * o.rumo + 320) % 320, o.vao + s * (CTHULHU.mar.vao + 3), "eye");
			for (let y = 92; y < 170; y += 2) if (Math.abs(y - o.vao) > CTHULHU.mar.vao) b.rect(o.rumo === 1 ? 1 : 313, y, 5 + Math.sin(t * 9 + y) * 2, 1, "ember");
		}]);
		else if (o.t >= 0) {
			luzes.push([
				o.x,
				130,
				60,
				.3
			]);
			for (let y = 90; y < 178; y += 3) if (Math.abs(y - o.vao) > CTHULHU.mar.vao) coisas.push([y, () => {
				const h = 24 + Math.sin(y * .3 + t * 8) * 4;
				for (let j = 0; j < h; j++) {
					const k = j / h, x = o.x + o.rumo * (k * k * 11) + Math.sin(y * .2 + t * 6) * 2, l = 10 * (1 - k * .7);
					for (let i = -l; i <= l; i++) {
						const f = i * o.rumo / l;
						b.p(x + i - o.rumo * (1 - k) * 4, y - j, k > .86 || f > .8 ? "hot" : f > .45 ? "eye" : "mar", 1.1 + f - k * .3 + ((i + j * 2 + y) % 7 === 0 ? .8 : 0));
					}
				}
			}]);
		}
		for (const q of w.ecos) {
			const chega = Math.min(1, (q.t + CTHULHU.eco.aviso) / .5), x = q.x + (q.t < 0 ? Math.sin(t * 30) * Math.max(0, q.t + .4) * 4 : 0);
			if (q.real) coisas.push([-1, () => {
				b.shade(x, q.y + 1, 36, 8, -2.4 * chega);
				if (q.t < 0) for (let i = 4; i < 316; i += 4) for (const l of [-1, 1]) b.p(i, q.y + l * CTHULHU.eco.faixa, "ember");
			}]);
			coisas.push([q.y, () => b.spr(x, q.y, (s) => LEMBRANCAS[q.qual](s, t), {
				grande: true,
				flip: q.rumo === -1,
				falha: (q.real ? .25 : .5) + (1 - chega) * .5,
				sy: .72
			})]);
			luzes.push([
				x,
				q.y - 34,
				54,
				q.real ? .4 : .26
			]);
		}
		const K = w.clava, F = CTHULHU.clava, golpe = K ? Math.max(0, (K.t - F.avisa) / F.dura) : 0;
		if (K) {
			const x = K.rumo === 1 ? -30 + golpe * 380 : 350 - golpe * 380, k = Math.min(1, K.t / F.avisa);
			if (K.t < F.avisa) coisas.push([-1, () => {
				for (let i = 3; i < 317; i += 2) for (const l of [-1, 1]) b.p(i, K.y + l * F.faixa, k > .6 ? "fire" : "ember");
			}]);
			coisas.push([K.y + F.faixa, () => {
				const a = K.rumo === 1 ? Math.PI : 0, px = K.t < F.avisa ? K.rumo === 1 ? 4 - 40 * (1 - k) : 316 + 40 * (1 - k) : x;
				b.shade(px + (K.rumo === 1 ? -20 : 20), K.y, 50, F.faixa - 4, -1.2);
				farolSolto(b, px + K.rumo * 14, K.y - 10, a, true);
				for (let i = 0; i < 24; i++) if (golpe) b.p(px + K.rumo * (16 + H(i, Math.floor(t * 20)) * 16), K.y + (H(i, 3) - .5) * 34, i % 2 ? "stone" : "hot", 2);
			}]);
			luzes.push([
				x,
				K.y - 10,
				70,
				.6
			]);
		}
		if (visivel) for (const m of w.garras) {
			const s = m.estado, chao = s === "pousada", porta = arrancou && m.casa === 1 && !K && !caido && !morto && s === "longe", x = m.x + (K && m.casa === 1 ? 60 : 0), y = m.y - m.altura + (s === "longe" ? Math.sin(t * 1.1 + m.casa) * 4 : 0) + afunda;
			if (s === "mira" || s === "cai") {
				const k = s === "cai" ? 1 : m.t / CTHULHU.garra.mira;
				coisas.push([-1, () => {
					b.shade(x, m.y, 14 + Math.round(k * 12), 7 + Math.round(k * 7), -1.1);
					anel(b, x, m.y, CTHULHU.garra.raio, "ember", .55 - k * .5, t);
				}]);
			}
			coisas.push([chao || s === "mira" || s === "cai" ? m.y : 89, () => {
				if (chao) b.shade(x, m.y + 1, 32, 9);
				if (porta) farolSolto(b, x + 4, y + 26, -1.35, Math.sin(t * 13) > -.6);
				braco(b, m.casa, x, y - (chao ? 17 : porta ? 16 : 30));
				b.spr(x, y + 2, garra(chao ? 1 : porta ? 2 : 0), {
					flip: m.casa === 1,
					claro: c.flash > 0 && chao ? 1.5 : s === "cai" ? .6 : 0
				});
			}]);
			luzes.push([
				x,
				y - 14,
				50,
				chao ? .42 : .28
			]);
		}
		if (e === "agonia") coisas.push([-1, () => anel(b, w.f.x, w.f.y, 16 + Math.sin(t * 6) * 2, "fire", .2, t)]);
		if (w.lance >= 0 && e === "agonia") {
			const k = Math.min(1, w.lance / CTHULHU.lance), em = (k) => [w.lanceDe.x + (X - w.lanceDe.x) * k, w.lanceDe.y + (Y + 8 - w.lanceDe.y) * k - Math.sin(k * 3.14) * 34], [fx, fy] = em(k);
			luzes.push([
				fx,
				fy,
				70 + k * 90,
				.9
			]);
			coisas.push([300, () => {
				for (let i = 0; i < 40; i++) {
					const [x, y] = em(Math.max(0, k - i * .009));
					b.ell(x + (H(i, Math.floor(t * 20)) - .5) * i * .3, y, Math.max(.5, 5 - i * .12), Math.max(.5, 5 - i * .12), i < 8 ? "hot" : i < 22 ? "fire" : "ember");
				}
			}]);
		}
		if (morto && c.t < 1.6) {
			luzes.push([
				160,
				90,
				260,
				1.2 - c.t * .7
			]);
			coisas.push([300, () => {
				for (const k of [
					0,
					5,
					11
				]) anel(b, 160, 88, 20 + c.t * 190 - k, k ? "fire" : "hot", .1 + c.t * .5, t);
			}]);
		}
		const O = CTHULHU.olhar, feixe = e === "olhar" ? {
			x: OLHOS.x,
			y: OLHOS.y,
			a: w.olhar,
			w: O.abre,
			f: c.t < O.prepara ? .25 : .75
		} : void 0;
		if (e === "olhar") coisas.push([-1, () => {
			for (const l of [-O.abre, O.abre]) for (let d = 40; d < 330; d += 3) {
				const y = OLHOS.y + Math.sin(w.olhar + l) * d / 1.8;
				if (y > 90) b.p(OLHOS.x + Math.cos(w.olhar + l) * d, y, "ember");
			}
		}]);
		if (morto && c.t > 1.4) {
			const sobe = fase$1(c.t / 4.5, .3, 1);
			coisas.push([-1, () => {
				const topo = 180 - sobe * 26;
				for (let y = Math.floor(topo); y < 180; y++) for (let x = 0; x < 320; x++) {
					const onda = Math.sin(x * .09 + t * 2 + y * .3) * 1.5;
					if (y > topo + onda) b.p(x, y, "mar", .2 + (y - topo) * -.03 + (H(x, y, Math.floor(t * 3)) > .97 ? 1.4 : 0));
				}
			}]);
		}
		if (morto && c.t >= MORTE.dura && !w.pegou) desenhaPeca(b, coisas, luzes, w.reliquia?.x ?? 160, w.reliquia?.y ?? 148, "concha", t);
		const raio = !morto && H(Math.floor(t * 9), 77) > .975 ? .35 : 0;
		return {
			ambiente: morto ? 1 + Math.min(1, c.t / 4) * 1.3 : [
				1.15,
				.9,
				.35
			][w.fase - 1] + raio,
			brilho: w.fase === 3 && !morto ? .85 : 1,
			feixe
		};
	}
	let quadro$1 = null;
	const calma = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
	/** A loucura entorta a tela em faixas e deixa um fantasma da imagem. */
	function enlouquece(g, k, t) {
		if (k < .12 || calma) return;
		const W = g.canvas.width;
		if (!quadro$1 || quadro$1.width !== W) {
			quadro$1 = document.createElement("canvas");
			quadro$1.width = W;
			quadro$1.height = 180;
		}
		quadro$1.getContext("2d").drawImage(g.canvas, 0, 0);
		g.save();
		g.setTransform(1, 0, 0, 1, 0, 0);
		for (let y = 0; y < 180; y += 2) {
			const d = Math.round(Math.sin(y * .07 + t * 3) * k * 6 + Math.sin(y * .31 - t * 5) * k * 2);
			if (d) g.drawImage(quadro$1, 0, y, W, 2, d, y, W, 2);
		}
		g.globalAlpha = k * .3;
		g.drawImage(quadro$1, Math.round(Math.sin(t * 2) * k * 9), 0);
		g.restore();
	}
	// src/desenho.ts
	const fundo = rua();
	const estreito = new Buf(320, 180);
	let largo = new Buf(320, 180);
	let b$1 = estreito;
	/** chao: onde o pedaço para e fica (os restos); sem chao, a faísca some no ar. */
	let faiscas = [];
	/** Manchas no chão onde alguém caiu: somem devagar. */
	let manchas = [];
	let cortes = [];
	let entrePo = 0;
	let emEsquiva = false;
	let rastro = [];
	let achou = 0;
	let ultimo$1;
	/** Passa o que está vestido para o desenho do faroleiro. */
	function trajes(M, casaco) {
		const pano = {
			oleado: "oil",
			rede: "cloth",
			cracas: "stone"
		}[casaco];
		Object.assign(G, {
			coat: pano,
			hat: M.chapeu,
			boot: {
				couro: "wood",
				feltro: "cloth",
				chumbo: "stone"
			}[M.botas],
			lamp: {
				latao: "bronze",
				lente: "rust",
				cega: "wood"
			}[M.lanterna]
		});
		return pano;
	}
	let penumbra = 0;
	function desenha(g, w, t, dt, cinema = {}) {
		const bairro = w instanceof Bairro ? w : null, cam = bairro ? Math.round(bairro.cam) : 0;
		const f = w.f, A = w.arca, vida = f.chama / FAROLEIRO.chama;
		const treme = (ls) => ls.map(([x, y, r, k], i) => [
			x,
			y,
			r + Math.sin(t * 6 + i * 2) * 1.5,
			k
		]);
		const luzes = treme(LUZES.rua);
		const coisas = [];
		if (largo.w !== vista.w) largo = new Buf(vista.w, 180);
		const MG = vista.m;
		b$1 = bairro ? largo : estreito;
		const T0 = g.getTransform();
		g.setTransform(1, 0, 0, 1, 0, 0);
		b$1.ox = (bairro ? MG : 0) - cam;
		const clima = bairro && desenhaBairro(bairro, b$1, coisas, luzes, t);
		if (!bairro) b$1.copy(w instanceof Arena ? w.fase2 || w.s.estado === "morta" ? fundoProfano : fundoArena : w instanceof CemiterioDeNavios ? fundoCemiterio : w instanceof Cisterna ? fundoCisterna : w instanceof Salina ? fundoSalina : w instanceof FimDoMundo ? fundoCthulhu : fundo);
		if (w instanceof Arena) {
			luzes.length = 0;
			luzes.push(...treme(LUZES.nave));
			desenhaArena(w, b$1, coisas, luzes, t);
		}
		let feixe, escuro = 1, brilho = 1;
		if (clima) {
			escuro = clima.escuro;
			brilho = clima.brilho;
			penumbra += ((w.coberta ? 1 : 0) - penumbra) * Math.min(1, dt * 7);
			brilho *= 1 - penumbra * .65;
			escuro *= 1 - penumbra * .45;
		}
		if (bairro) escuro *= 1 + relampago(bairro.def.id, t) * 3;
		if (w instanceof CemiterioDeNavios) {
			luzes.length = 0;
			luzes.push(...LUZES.lama);
			feixe = desenhaNaufragador(w, b$1, coisas, luzes, t);
			if (w.abafada) brilho = .4;
			escuro = w.fase2 ? .35 : 1;
		}
		if (w instanceof Cisterna) {
			luzes.length = 0;
			luzes.push(...LUZES.cisterna);
			desenhaAguadeiro(w, b$1, coisas, luzes, t);
			if (w.apagada > 0) brilho = 1 - Math.min(1, w.apagada) * .6;
		}
		if (w instanceof Salina) {
			luzes.length = 0;
			desenhaSalina(w, b$1, coisas, luzes, t);
			brilho = .5;
			escuro = w.fase2 ? 2 : 2.4;
		}
		if (w instanceof FimDoMundo) {
			luzes.length = 0;
			const q = desenhaCthulhu(w, b$1, coisas, luzes, t);
			escuro = q.ambiente;
			brilho = q.brilho;
			feixe = q.feixe;
		}
		desenhaPerigos(w, b$1, coisas, luzes, t);
		desenhaPassagens(w, b$1, coisas, luzes, t);
		if (!bairro) coisas.push([A.y, () => {
			b$1.shade(A.x + 2, A.y, 25, 5);
			b$1.spr(A.x, A.y, arca(A.aberta));
		}]);
		const novo = bairro?.pontos.filter((p) => p.nova).at(-1);
		if (novo !== ultimo$1) {
			ultimo$1 = novo;
			achou = 0;
		}
		if (novo) {
			if (achou < 2.5) {
				achou += dt;
				luzes.push([
					novo.x,
					novo.y - 40,
					46,
					.6
				]);
				coisas.push([200, () => b$1.spr(novo.x, novo.y - 42 - Math.min(6, achou * 12), ITENS[novo.item])]);
			}
		} else if (!A.aberta || bairro) achou = 0;
		else if (achou < 2.5) {
			achou += dt;
			luzes.push([
				A.x,
				A.y - 40,
				46,
				.6
			]);
			coisas.push([200, () => b$1.spr(A.x, A.y - 40 - Math.min(6, achou * 12), colete)]);
		}
		for (const q of w.frascos) {
			luzes.push([
				q.x,
				q.y - 5,
				24,
				.5
			]);
			coisas.push([q.y, () => {
				b$1.shade(q.x, q.y, 6, 2);
				b$1.spr(q.x, q.y + Math.round(Math.sin(t * 4)), frasco);
			}]);
		}
		for (const r of w.redeiros) {
			const morto = r.estado === "morto";
			if (morto && r.t > 1.2) continue;
			const k = r.estado === "prepara" ? r.t / REDEIRO[r.ataque].prepara : 0, treme = r.estado === "atordoado" ? Math.round(Math.sin(t * 40)) : 0;
			const agacha = r.estado === "prepara" && r.ataque === "bote" ? .86 : 1;
			coisas.push([r.y, () => {
				b$1.shade(r.x, r.y + 1, 17, 4);
				b$1.spr(r.x + treme, r.y, (q) => redeiro(q, t * (r.estado === "persegue" ? 4 : 1) + r.x, r.estado, k), {
					flip: r.lado === 1,
					claro: r.flash > 0 ? 3 : 0,
					sy: morto ? Math.max(.12, 1 - r.t) : agacha,
					falha: morto ? r.t * .8 : 0
				});
			}]);
			if (k > .6) luzes.push([
				r.x + r.lado * 12,
				r.y - 24,
				26,
				.45
			]);
			else if (!morto) luzes.push([
				r.x,
				r.y - 16,
				30,
				.12
			]);
		}
		for (const q of w.moreias) {
			const morta = q.estado === "morto";
			if (morta && q.t > 1) continue;
			const k = q.estado === "prepara" ? q.t / MOREIA.prepara : 0, bote = q.estado === "bote", s = q.estado === "atordoado" ? Math.round(Math.sin(t * 40)) : 0;
			coisas.push([q.y, () => {
				b$1.shade(q.x, q.y + 1, 20, 3);
				b$1.spr(q.x + s - k * 5 * q.lado, q.y - (bote ? 4 : 0), (z) => moreia(z, t * (q.estado === "ronda" ? 7 : 3) + q.angulo, bote ? 1 : k, bote ? 1 : 0), {
					flip: q.lado === 1,
					claro: q.flash > 0 ? 3 : 0,
					sy: morta ? Math.max(.2, 1 - q.t) : 1 - k * .2,
					falha: morta ? q.t * .9 : 0
				});
			}]);
			if (k > .45) luzes.push([
				q.x + q.lado * 16,
				q.y - 11,
				26,
				.5
			]);
			else if (!morta) luzes.push([
				q.x,
				q.y - 10,
				30,
				.14
			]);
		}
		const M = w.mochila, pano = trajes(M, f.casaco);
		Object.assign(G, { passo: f.andando ? t * 12 : 0 });
		const esq = f.estado === "esquiva";
		const salto = f.salto && f.golpe ? Math.sin(Math.max(0, Math.min(1, (f.t - f.golpe.prepara) / f.golpe.ativo)) * Math.PI) * 34 : 0;
		const semArma = esq || f.estado === "morto" || f.estado === "bebendo" || f.estado === "abrindo";
		const cinto = f.arma === "gancho";
		Object.assign(G, { solto: semArma });
		const corpo = (q) => {
			keeper(q, cinto ? "cinto" : "bare", vida, t);
			if (!semArma) {
				if (f.arma === "arpao" || cinto) arma(q, f);
				else armaNova(q, f, pano, t);
			}
		};
		const altura = esq ? .7 : f.estado === "morto" ? Math.max(.3, 1 - f.t * 1.5) : f.estado === "abrindo" ? .88 + Math.sin(t * 18) * .03 : 1;
		rastro = esq ? [...rastro, {
			x: f.x,
			y: f.y,
			lado: f.lado
		}].slice(-9) : [];
		coisas.push([f.y + (salto ? 20 : 0), () => {
			b$1.shade(f.x, f.y + 1, 13, 4);
			for (let i = 0; i < rastro.length - 2; i += 4) b$1.spr(rastro[i].x, rastro[i].y, corpo, {
				flip: rastro[i].lado === -1,
				sy: .7,
				falha: .7
			});
			b$1.spr(f.x, f.y - salto, corpo, {
				falha: cinema.oculto ?? 0,
				flip: f.lado === -1,
				claro: f.estado === "dor" && f.t < .1 ? 3 : 0,
				sy: altura
			});
		}]);
		const chao = clima ? clima.chao : w instanceof Cisterna ? "water" : w instanceof Salina ? "sal" : w instanceof CemiterioDeNavios ? "mud" : "cobble";
		const solta = (n, v) => {
			for (let i = 0; i < n; i++) faiscas.push({
				x: f.x - f.lado * 4 + Math.random() * 6 - 3,
				y: f.y,
				vx: (Math.random() - .5) * v,
				vy: -10 - Math.random() * v * .6,
				t: .18 + Math.random() * .16,
				m: chao
			});
		};
		if (esq && !emEsquiva) solta(9, 46);
		emEsquiva = esq;
		if (f.andando && (entrePo -= dt) <= 0) {
			entrePo = .24;
			solta(2, 18);
		}
		cinema.extra?.(b$1, coisas, luzes);
		coisas.sort((p, q) => p[0] - q[0]).forEach((c) => c[1]());
		manchas = manchas.filter((m) => {
			m.t += dt;
			const k = Math.min(1, m.t * 4), some = Math.max(0, (m.t - 3) / 2);
			for (let y = -3; y <= 3; y++) for (let x = -m.r; x <= m.r; x++) {
				if ((x / m.r) ** 2 + (y / 3) ** 2 > k || H(x + 40, y + 9, Math.floor(m.x)) < some) continue;
				b$1.p(m.x + x, m.y + y, m.m, -.4);
			}
			return m.t < 5;
		});
		faiscas = faiscas.filter((p) => {
			p.t -= dt;
			if (p.chao !== void 0 && p.y >= p.chao && p.vy > 0) {
				p.y = p.chao;
				p.vx *= .6;
				p.vy = p.vy > 40 ? -p.vy * .25 : 0;
			}
			if (p.vy !== 0 || p.chao === void 0) {
				p.x += p.vx * dt;
				p.y += p.vy * dt;
				p.vy += (p.g ?? 120) * dt;
			}
			if (p.t > .5 || H(Math.floor(p.x), Math.floor(p.t * 20)) < p.t * 2) b$1.p(p.x, p.y, p.m, p.b ?? 2);
			return p.t > 0;
		});
		cortes = cortes.filter((c) => {
			c.t += dt;
			const k = c.t / .13, r = 6 + k * 11, dx = Math.cos(c.a) * r, dy = Math.sin(c.a) * r;
			b$1.line(c.x - dx, c.y - dy, c.x + dx, c.y + dy, k < .5 ? 2 : 1, k < .6 ? "hot" : "fire");
			luzes.push([
				c.x,
				c.y,
				40,
				.5 * (1 - k)
			]);
			return c.t < .13;
		});
		luzes.push([
			f.x - f.lado * (cinto ? 8 : 12),
			f.y - (cinto ? 5 : 9) - salto,
			(42 + vida * 108) * brilho * w.ef.luz + Math.sin(t * 7) * 2,
			f.estado === "morto" ? .12 : (.42 + vida * .55) * (brilho + 1) / 2 * (1 - (cinema.oculto ?? 0))
		]);
		if (M.lanterna === "lente" && f.estado !== "morto") for (let i = 1; i < 6; i++) luzes.push([
			f.x + f.lado * i * 24,
			f.y - 8,
			24 + i * 3,
			.26 * brilho * (1 - i / 8) * (.4 + vida * .6)
		]);
		if (w.sinal > 0) escuro += 3.2 * Math.min(1, w.sinal);
		b$1.ox = bairro ? MG : 0;
		for (const l of luzes) l[0] += MG - cam;
		if (bairro) frenteDoBairro(b$1, bairro, t);
		else {
			largo.cola(b$1, MG);
			largo.estende(MG);
		}
		paint(g, largo, (.1 + vida * .12 * brilho) * escuro, luzes, feixe && MG ? {
			...feixe,
			x: feixe.x + MG
		} : feixe);
		const s = opcoes.tremor ? Math.round(w.tremor) : 0;
		if (s) g.drawImage(g.canvas, Math.round((H(t * 60, 1) - .5) * s), Math.round((H(t * 60, 2) - .5) * s));
		g.setTransform(vista.w / 320, 0, 0, 1, 0, 0);
		if (bairro) {
			neblina(g, bairro.def.id, t, cam);
			arDoBairro(g, bairro, t);
			desenhaRaio(g, bairro.def.id, t);
		} else if (w instanceof Salina) arDaSalina(g, w, t);
		else if (w instanceof Arena && w.fase2) peliculaDeSangue(g, w, t);
		else if (w instanceof Arena) poeira(g, t);
		else if (w instanceof CemiterioDeNavios && w.fase2) {
			peliculaAfogada(g, w, t);
			rain(g, t, 110, 320, 180, CHUVA_DE_SANGUE);
		} else rain(g, t, w instanceof Cisterna ? 12 : w instanceof FimDoMundo ? w.venceu ? 0 : 110 : 60, 320, 180);
		if (w instanceof Cisterna && w.fase2) peliculaDeFebre(g, w, t);
		else if (w instanceof Salina && w.fase2 && w.v.estado !== "morto") peliculaDeSal(g, w, t);
		else if (w instanceof FimDoMundo && w.fase >= 2 && w.c.estado !== "morto") peliculaDoAbismo(g, w, t);
		if (vida < .3 && f.estado !== "morto") {
			const a = (.3 - vida) / .3 * .5 + .2 + Math.sin(t * 6) * .08;
			g.fillStyle = "#7c321d";
			for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
				const d = Math.min(x, y, 319 - x, 179 - y);
				if (d > 13) {
					if (y > 13 && y < 166) x = Math.max(x, 305);
					continue;
				}
				if (BAY[(y & 3) * 4 + (x & 3)] + .5 < a * (1 - d / 14)) g.fillRect(x, y, 1, 1);
			}
		}
		g.setTransform(1, 0, 0, 1, MG, 0);
		if (f.estado === "abrindo") {
			g.fillStyle = "#060a0f";
			g.fillRect(f.x - cam - 13, f.y - 42, 26, 4);
			g.fillStyle = "#f2c94c";
			g.fillRect(f.x - cam - 12, f.y - 41, 24 * Math.min(1, f.t / FAROLEIRO.abrirArca), 2);
		}
		const letraE = (x, y) => {
			if (TOQUE) {
				const s = Math.round(Math.sin(t * 5));
				for (const [c, o] of [["#060a0f", 1], ["#ffc64a", 0]]) {
					g.fillStyle = c;
					for (let i = 0; i < 5; i++) g.fillRect(x - cam - 4 + i - o, y - 42 + i + s - o, 9 - i * 2 + o * 2, 1 + o * 2);
				}
				return;
			}
			g.fillStyle = "#060a0f";
			g.fillRect(x - cam - 5, y - 42, 11, 11);
			g.fillStyle = "#efe4bf";
			g.fillRect(x - cam - 2, y - 40, 1, 7);
			for (const q of [
				40,
				37,
				34
			]) g.fillRect(x - cam - 2, y - q, 5, 1);
		};
		if (bairro) {
			for (const p of bairro.premios) if (Math.abs(p.x - cam - 160) < 180 + MG) desenhaPremio(g, cam, p.x, p.y, p.item, t);
			if (bairro.pegando) desenhaPremio(g, cam, f.x, f.y, bairro.pegando.item, t, bairro.pegando.t / PEGA);
		}
		if (f.estado === "livre") {
			const p = bairro?.ponto, pr = bairro?.premioPerto;
			if (pr) letraE(pr.x, pr.y - 4);
			else if (p) letraE(p.x, p.y - (p.tipo === "nicho" ? 22 : p.tipo === "emPe" || p.tipo === "cofre" ? 6 : 0));
			else if (w.pertoDaArca) letraE(A.x, A.y);
			else if (bairro?.sopro) letraE(bairro.sopro.x, bairro.sopro.y - 22);
			else if (bairro && (bairro.pertoDoFarolete || bairro.noDescanso)) letraE(bairro.def.farolete.x, bairro.def.farolete.y - 38);
			else if (bairro?.pertoDaPagina) letraE(bairro.def.pagina.x, bairro.def.pagina.y + 14);
		}
		if (!w.chefeCaiu && w instanceof Arena) vidaChefe(g, "A SINEIRA", w.s.vida / SINEIRA.vida);
		if (!w.chefeCaiu && w instanceof CemiterioDeNavios) vidaChefe(g, "O NAUFRAGADOR", w.n.vida / NAUFRAGADOR.vida);
		if (!w.chefeCaiu && w instanceof Cisterna) vidaChefe(g, "O AGUADEIRO", w.a.vida / AGUADEIRO.vida);
		if (!w.chefeCaiu && w instanceof Salina) vidaChefe(g, "A VIUVA DO SAL", w.v.vida / VIUVA.vida);
		const louco = w instanceof FimDoMundo ? w.loucura : 0;
		enlouquece(g, louco, t);
		if (w instanceof FimDoMundo && !w.venceu) vidaChefe(g, "CTHULHU", w.c.vida / CTHULHU.vida, 3);
		if (!cinema.semPainel) hud(g, louco > .45 ? Math.abs(Math.sin(t * 1.7)) : vida, t, f.folego / FAROLEIRO.folego, f.recuperavel / FAROLEIRO.chama, f);
		if (cinema.semPainel) return g.setTransform(T0);
		if (bairro?.aviso) avisoNoPainel(g, bairro.aviso.item, bairro.aviso.qtd, bairro.aviso.t / AVISO);
		if (f.arma !== "arpao" && f.arma !== "gancho") {
			g.fillStyle = "#060a0f";
			g.fillRect(30, 20, 20, 14);
			g.fillStyle = "#1d343c";
			g.fillRect(31, 21, 16, 12);
			g.drawImage(tela$1(f.arma), 3, 4, 16, 14, 31, 20, 16, 14);
		}
		const n = M.cinto[M.usa], x0 = 52 + Math.min(6, f.frascos) * 7;
		g.fillStyle = "#060a0f";
		g.fillRect(x0, 20, 23, 14);
		g.fillStyle = "#1d343c";
		g.fillRect(x0 + 1, 21, 15, 12);
		g.globalAlpha = n ? 1 : .35;
		g.drawImage(tela$1(M.usa), 3, 5, 16, 12, x0 + 1, 21, 15, 12);
		g.globalAlpha = 1;
		text(g, String(Math.min(9, n)), x0 + 18, 25, n ? "#efe4bf" : "#4f5f56");
		if (w.caiu && (w.caiu.t += dt) < 1.4) g.drawImage(tela$1(w.caiu.q), Math.round(f.x - cam - 11), Math.round(f.y - 66 - w.caiu.t * 8));
		if (bairro?.temChave) {
			g.fillStyle = "#060a0f";
			g.fillRect(x0 + 25, 20, 11, 14);
			g.fillStyle = "#e0803a";
			g.fillRect(x0 + 28, 22, 5, 4);
			g.fillRect(x0 + 30, 26, 1, 6);
			g.fillRect(x0 + 31, 29, 2, 1);
			g.fillRect(x0 + 31, 31, 2, 1);
			g.fillStyle = "#060a0f";
			g.fillRect(x0 + 30, 23, 1, 2);
		}
		g.setTransform(T0);
	}
	// src/introducao.ts
	const FRASES = [
		"Por cem anos, o farol nunca dormiu.",
		"Numa noite ele se apagou. E o mar foi embora.",
		"Os que desceram ao lodo para procurá-lo voltaram diferentes.",
		"Alguns tentaram trazer o mar de volta. Nenhum conseguiu.",
		"Resta uma chama. E quem cuidava dela."
	];
	const DURA = [
		6,
		7.5,
		7,
		7.5,
		7
	];
	const CHEGADA = FRASES.length;
	const PORTA = -168;
	const VEL = 46;
	const SAI = 1.5;
	const ANDA = 228 / VEL;
	const TITULO = 4.856521739130434;
	const DURA_CHEGADA = 9.056521739130435;
	const SONS = [
		[[.1, "ondas"], [2.9, "ondas"]],
		[
			[.1, "ondas"],
			[1.7, "lente"],
			[2.4, "agua"],
			[3.6, "jato"],
			[5.2, "vento"]
		],
		[
			[.2, "vento"],
			[3.2, "vento"],
			[5, "aviso"]
		],
		[
			[.7, "sino"],
			[2, "corrente"],
			[3.3, "agua"],
			[4.6, "pranto"]
		],
		[
			[.3, "vento"],
			[1.6, "troca"],
			[2.1, "querosene"]
		],
		[
			[.4, "arca"],
			[3.1, "estaca"],
			[2.6, "vento"],
			[7.656521739130435, "sino"]
		]
	];
	const entre$1 = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
	const suave$1 = (v) => {
		const k = entre$1(v);
		return k * k * (3 - 2 * k);
	};
	let dia;
	let noite;
	let b;
	let quadro;
	var Introducao = class {
		calma;
		quadro = 0;
		k = 0;
		fim = false;
		mundo = new RuaDoPorto();
		tocados = 0;
		constructor(calma = false) {
			this.calma = calma;
			this.poe();
		}
		get texto() {
			return this.quadro < CHEGADA && this.k > .5 && this.k < DURA[this.quadro] - .35 ? FRASES[this.quadro] : "";
		}
		get titulo() {
			return this.quadro === CHEGADA && this.k > this.t0(TITULO) && this.k < this.dura - .9;
		}
		t0(v) {
			return this.calma ? .2 : v;
		}
		get dura() {
			return this.quadro < CHEGADA ? DURA[this.quadro] : this.calma ? 4 : DURA_CHEGADA;
		}
		avanca() {
			if (this.k < .25) return;
			if (this.quadro === CHEGADA) this.fim = true;
			else this.vai(this.quadro + 1);
		}
		vai(q) {
			this.quadro = q;
			this.k = 0;
			this.tocados = 0;
		}
		passo(dt) {
			this.k += dt;
			if (this.k >= this.dura) {
				if (this.quadro === CHEGADA) {
					this.fim = true;
					this.k = this.dura;
				} else this.vai(this.quadro + 1);
			}
			if (this.quadro === CHEGADA) this.poe();
			const s = [], l = SONS[this.quadro];
			while (this.tocados < l.length && this.k >= l[this.tocados][0]) s.push(l[this.tocados++][1]);
			return s;
		}
		/** Coloca o faroleiro e a câmera no ponto certo da chegada. No fim, é o mesmo lugar em que a rua começa. */
		poe() {
			const f = this.mundo.f, a = this.calma ? 1 : entre$1((this.k - SAI) / ANDA);
			f.x = PORTA + 228 * a;
			f.y = 92 + 48 * suave$1(a * 1.5);
			f.andando = a > 0 && a < 1;
			this.mundo.cam = -320 * (1 - suave$1(a * 1.05 - .05));
		}
		/** O quadro de pixels em que todas as cenas pintam. */
		get tela() {
			return b;
		}
		get noite() {
			return noite;
		}
		get dia() {
			return dia;
		}
		preparaArte() {
			dia ??= porto(false);
			noite ??= porto(true);
			b ??= new Buf(320, 180);
		}
		desenha(g, t, dt) {
			this.preparaArte();
			const { quadro: q } = this, k = this.calma ? 5.6 : this.k, tv = this.calma ? 1 : t;
			if (q === CHEGADA) this.chegada(g, t, dt);
			else [
				this.vivo,
				this.apaga,
				this.lodo,
				this.sombras,
				this.chama
			][q].call(this, g, k, tv);
			const some = q === CHEGADA ? 1 - this.k * 1.6 : Math.max(1 - this.k * 1.8, (this.k - this.dura + .55) * 1.9);
			if (some > 0) {
				g.fillStyle = `rgba(6,10,15,${Math.min(1, some)})`;
				g.fillRect(-vista.m, 0, vista.w, 180);
			}
			const f = Math.round(14 * (q === CHEGADA ? entre$1((this.dura - this.k) / .8) : 1));
			if (q < CHEGADA) for (let i = 0; i < 5; i++) {
				g.fillStyle = "rgba(6,10,15,0.22)";
				g.fillRect(0, 136 + i * 4, 320, 44);
			}
			g.fillStyle = "#060a0f";
			g.fillRect(-vista.m, 0, vista.w, f);
			g.fillRect(-vista.m, 180 - f, vista.w, f);
		}
		agua(t, ate, tom) {
			for (let y = 104; y < 180; y++) for (let x = 0; x < 320; x++) {
				if (b.m[y * 320 + x] && y < 112 && x > 204) continue;
				const beira = ate + Math.sin(x * .05) * 3 + H(x >> 2, 4) * 2;
				if (y > beira) {
					const s = Math.sin(x * .04 + y * .5) + Math.sin(x * .013 - y * .21);
					b.p(x, y, s > 1.1 ? "water" : "mud", s > 1.1 ? .6 : H(x >> 2, y, 2) * .7 - .1);
					continue;
				}
				const p = (y - 100) / 80, o = Math.sin(x * .09 / (.4 + p) + t * 1.4 + y * .9) + Math.sin(x * .03 - t * .8 + y * .37);
				b.p(x, y, "mar", tom + (o > 1.25 ? 1.5 : o > .7 ? .5 : 0) + (y > beira - 2 && ate < 178 ? 1.6 : 0));
			}
		}
		farol(t, forca, luzes) {
			if (forca <= 0) return;
			b.rect(257, 22, 11, 9, "fire");
			b.rect(260, 24, 5, 6, "hot");
			for (const x of [
				256,
				262,
				268
			]) b.rect(x, 21, 1, 11, "bronze", .8);
			luzes.push([
				262,
				26,
				70,
				.8 * forca
			]);
			const a = Math.PI + .12 + Math.sin(t * .5) * .16;
			for (let i = 1; i < 9; i++) luzes.push([
				262 + Math.cos(a) * i * 26,
				26 - Math.sin(a) * i * 26,
				18 + i * 3,
				.3 * forca * (1 - i / 11)
			]);
		}
		barcos(t, seco) {
			for (const [x, y, v] of [
				[
					60,
					128,
					1
				],
				[
					148,
					146,
					-1
				],
				[
					206,
					126,
					1
				]
			]) {
				const caido = entre$1(seco * 2 - (170 - y) / 45), X = x + (this.calma ? 0 : Math.sin(t * .14 + x) * 10 * (1 - caido));
				b.shade(X, y + 1, 17, 3);
				b.spr(X, y + Math.sin(t * 1.5 + x) * 1.5 * (1 - caido) + caido * 3, (q) => {
					if (caido < .5) return veleiro(q);
					q.poly([
						[-15, -8],
						[14, -2],
						[10, 1],
						[-12, -1]
					], "wood", .2);
					q.line(0, -5, 17, -22, 1, "wood", .6);
					q.poly([
						[4, -8],
						[17, -21],
						[19, -6]
					], "bone", -.6);
				}, { flip: v < 0 });
			}
		}
		vivo(g, _k, t) {
			const l = [];
			b.copy(dia);
			this.agua(t, 190, .1);
			this.barcos(t, 0);
			this.farol(t, 1, l);
			for (let i = 0; i < 5; i++) {
				const x = (i * 53 + t * (5 + i)) % 340 - 10, y = 34 + i * 7 + Math.sin(t + i) * 3, a = Math.sin(t * 6 + i) > 0 ? 1 : -1;
				b.p(x, y, "bone", 1);
				b.p(x - 1, y - a, "bone", 1);
				b.p(x + 1, y - a, "bone", 1);
				b.p(x - 2, y - a, "bone", .6);
				b.p(x + 2, y - a, "bone", .6);
			}
			paint(g, b, .46, [[
				60,
				60,
				150,
				.24
			], ...l]);
		}
		apaga(g, k, t) {
			const l = [], luz = k < 1 ? 1 : k < 1.7 ? Number(H(k * 14 | 0, 5) > .45) * .8 : 0, foi = suave$1((k - 2.2) / 3.4);
			b.copy(noite);
			this.agua(t, 190 - foi * 78, -.4);
			this.barcos(t, foi);
			this.farol(t, luz, l);
			const olho = Math.max(0, 1 - Math.abs(k - 4.2) / .7);
			if (olho > 0 && !this.calma) {
				for (const x of [96, 112]) for (let i = -4; i < 5; i++) if (Math.abs(i) < 5 * olho) b.p(x + i, 107 + (Math.abs(i) < 3 ? 0 : 1), "win");
				l.push([
					104,
					108,
					46,
					.5 * olho
				]);
			}
			paint(g, b, .2, [[
				96,
				24,
				90,
				.3
			], ...l]);
		}
		lodo(g, k, t) {
			const l = [[
				232,
				18,
				74,
				.4
			]];
			b.copy(fundoCemiterio);
			for (let i = 0; i < 6; i++) {
				const x = -24 + i * 34 + k * 17, y = 112 + i * 8 + Math.sin(i * 2) * 5, torto = k > 3 + i * .55;
				b.shade(x, y + 1, 8, 2);
				b.spr(x, y, gente(torto, torto ? 0 : t + i));
				if (!torto) l.push([
					x + 8,
					y - 9,
					34,
					.75
				]);
				else l.push([
					x,
					y - 10,
					16,
					.18
				]);
			}
			paint(g, b, .13, l);
			rain(g, t, 50, 320, 180);
		}
		sombras(g, k, t) {
			for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
				const n = Math.sin(x * .02 + t * .2 + Math.sin(y * .07) * 1.6) * Math.sin(y * .06 - t * .12);
				b.p(x, y, y > 150 ? "mud" : "sky", y > 150 ? -1.2 : .3 + n * .8 + y * .008);
			}
			const corpos = [
				[40, (q) => sineira(q, t)],
				[118, (q) => naufragador(q, t, {
					cab: [45, -86],
					luz: "eye"
				})],
				[206, (q) => aguadeiro(q, t, {
					viga: -1.45,
					furos: 0
				})],
				[284, (q) => viuva(q, t, { vento: -.5 })]
			];
			corpos.forEach(([x, f], i) => {
				const a = entre$1((k - .6 - i * 1.3) / .8);
				if (a > 0) b.spr(x, 154, f, {
					grande: true,
					flip: i > 1,
					claro: -7,
					falha: 1 - a
				});
			});
			paint(g, b, .34, corpos.map(([x], i) => [
				x,
				70,
				90,
				.36 * entre$1((k - .6 - i * 1.3) / .8)
			]));
		}
		chama(g, k, t) {
			b.rect(0, 0, 320, 180, "ink");
			const acesa = entre$1((k - 2.1) / 1.4), l = [];
			if (acesa > 0) {
				for (let y = 100; y < 180; y++) for (let x = 60; x < 260; x++) b.p(x, y, "cobble", (y - 100) % 6 === 5 || (x + ((y - 100) / 6 | 0) % 2 * 5) % 10 === 9 ? -1.2 : (H(x / 10 | 0, y / 6 | 0) - .5) * .9);
				b.shade(160, 121, 13, 4);
				b.spr(160, 120, (q) => keeper(q, "idle", 1, t));
				l.push([
					172,
					112,
					8 + suave$1(acesa) * 74 + Math.sin(t * 7) * 2,
					.95
				]);
			} else for (const s of [1.6, 1.85]) if (k > s && k < s + .12) for (let i = 0; i < 7; i++) b.p(172 + (H(i, s * 99) - .5) * 9, 112 + (H(i, s * 77) - .5) * 9, i % 2 ? "hot" : "fire");
			quadro ??= Object.assign(document.createElement("canvas"), {
				width: 320,
				height: 180
			});
			paint(quadro.getContext("2d"), b, 0, l);
			const z = k < 4 ? 5 : 3, w = 320 / z, h = 180 / z, x = k < 4 ? 172 : 162, y = k < 4 ? 110 : 104;
			g.imageSmoothingEnabled = false;
			g.drawImage(quadro, Math.round(x - w / 2), Math.round(y - h / 2), w, h, 0, 0, 320, 180);
		}
		chegada(g, t, dt) {
			const k = this.calma ? 99 : this.k, abre = entre$1((k - .4) / .6) * (1 - entre$1((k - SAI - 1) / .6));
			desenha(g, this.mundo, t, dt, {
				semPainel: this.dura - this.k > .5,
				oculto: k < 1 ? 1 : 1 - entre$1((k - 1) / .4),
				extra: (b, coisas, luzes) => {
					coisas.push([0, () => b.spr(PORTA, 88, portaFarol(abre))]);
					if (abre > 0) luzes.push([
						PORTA,
						74,
						50,
						.8 * abre
					]);
					luzes.push([
						PORTA,
						10,
						90,
						.2
					]);
				}
			});
		}
	};
	// src/final.ts
	/** Cada cena: quanto dura, as frases (de, até, texto) e os sons (segundo, som). */
	const CENAS = [
		{
			dura: 7,
			frases: [[
				.6,
				6.6,
				"Ele afundou, e o mar voltou de uma vez, como quem volta para casa."
			]],
			sons: [
				[.2, "ondas"],
				[1.4, "agua"],
				[3, "ondas"],
				[4.6, "jato"]
			]
		},
		{
			dura: 6.5,
			frases: [[
				.6,
				6.1,
				"No alto, sem que ninguém subisse, o farol acendeu."
			]],
			sons: [
				[1.2, "lente"],
				[2.1, "querosene"],
				[3.4, "ondas"]
			]
		},
		{
			dura: 7,
			frases: [[
				.6,
				6.6,
				"E, pela primeira vez em muito tempo, amanheceu sobre o porto."
			]],
			sons: [[.4, "vento"], [3.2, "ondas"]]
		},
		{
			dura: 6.5,
			frases: [[
				.6,
				6.1,
				"O sino da Sineira rachou e ficou mudo. Na Rua do porto, as janelas voltaram a acender."
			]],
			sons: [[.5, "sino"], [2.2, "vento"]]
		},
		{
			dura: 6.5,
			frases: [[
				.6,
				6.1,
				"O farol falso do Naufragador apagou de vez. Os barcos da Doca voltaram a sair à noite."
			]],
			sons: [[.5, "corrente"], [2.4, "ondas"]]
		},
		{
			dura: 6.5,
			frases: [[
				.6,
				6.1,
				"A água que o Aguadeiro guardava voltou ao aqueduto, e as bicas da cidade correram."
			]],
			sons: [[.5, "agua"], [2.6, "jato"]]
		},
		{
			dura: 6.5,
			frases: [[
				.6,
				6.1,
				"O sal que cobria a Viúva voltou ao mar. Na Estrada, os moinhos giram com o vento novo."
			]],
			sons: [[.5, "vento"], [3, "vento"]]
		},
		{
			dura: 7.5,
			frases: [[
				.8,
				7,
				"O faroleiro apagou a lanterna. Já não precisava dela."
			]],
			sons: [[.3, "vento"], [3.4, "troca"]]
		},
		{
			dura: 36,
			frases: [],
			sons: []
		},
		{
			dura: 15,
			frases: [
				[
					1.4,
					5.4,
					"Bem longe, no fundo, alguma coisa ainda sonha."
				],
				[
					6.2,
					9.4,
					"Ele nunca foi o pior. Só guardava a porta."
				],
				[
					10,
					14.2,
					"Não está morto o que pode dormir para sempre."
				]
			],
			sons: [
				[.4, "ondas"],
				[3.8, "aviso"],
				[7.4, "pranto"],
				[12.8, "aviso"]
			]
		}
	];
	const OUTROS = [
		[
			40,
			40,
			26
		],
		[
			286,
			52,
			22
		],
		[
			70,
			150,
			18
		],
		[
			258,
			150,
			24
		],
		[
			118,
			28,
			14
		],
		[
			206,
			30,
			16
		]
	];
	const entre = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
	const suave = (v) => {
		const k = entre(v);
		return k * k * (3 - 2 * k);
	};
	const CHEFES = [
		[
			fundoArena,
			(q, t) => sineira(q, t),
			"badalo"
		],
		[
			fundoCemiterio,
			(q, t) => naufragador(q, t, {
				cab: [45, -86],
				luz: "eye"
			}),
			"lanterna"
		],
		[
			fundoCisterna,
			(q, t) => aguadeiro(q, t, {
				viga: -1.45,
				furos: 0
			}),
			"odre"
		],
		[
			fundoSalina,
			(q, t) => viuva(q, t, { vento: -.5 }),
			"alianca"
		]
	];
	var Final = class extends Introducao {
		cena = 0;
		s = 0;
		acabou = false;
		soou = 0;
		perto;
		constructor(calma = false) {
			super(calma);
		}
		get texto() {
			const f = CENAS[this.cena]?.frases.find(([a, b]) => this.s > a && this.s < b);
			return f ? f[2] : "";
		}
		get titulo() {
			return false;
		}
		/** Quanto dos créditos já passou, de 0 a 1; -1 fora deles. */
		get rolagem() {
			return this.cena === 8 ? entre((this.s - 1.5) / (CENAS[8].dura - 3)) : -1;
		}
		avanca() {
			if (this.s < .25) return;
			if (this.cena === 9) this.acabou = this.fim = true;
			else this.irPara(this.cena + 1);
		}
		irPara(c) {
			this.cena = c;
			this.s = 0;
			this.soou = 0;
		}
		passo(dt) {
			this.s += dt;
			const c = CENAS[this.cena];
			if (this.s >= c.dura) {
				if (this.cena === 9) {
					this.acabou = this.fim = true;
					this.s = c.dura;
				} else this.irPara(this.cena + 1);
			}
			const s = [], l = CENAS[this.cena].sons;
			while (this.soou < l.length && this.s >= l[this.soou][0]) s.push(l[this.soou++][1]);
			return s;
		}
		desenha(g, t) {
			this.preparaArte();
			const c = this.cena, k = this.calma ? CENAS[c].dura * .7 : this.s, tv = this.calma ? 1 : t;
			if (c === 0) this.volta(g, k, tv);
			else if (c === 1) this.acende(g, k, tv);
			else if (c === 2) this.amanhece(g, k, tv);
			else if (c < 7) this.epilogo(g, c - 3, k, tv);
			else if (c === 7) this.descansa(g, k, tv);
			else if (c === 8) this.calmo(g, k, tv);
			else this.sonha(g, k, tv);
			const d = CENAS[c].dura, some = c === 9 ? Math.max(1 - (k - .2) * .8, (k - d + 1.2) * 1) : Math.max(1 - k * 1.8, (k - d + .55) * 1.9);
			if (some > 0) {
				g.fillStyle = `rgba(6,10,15,${Math.min(1, some)})`;
				g.fillRect(-vista.m, 0, vista.w, 180);
			}
			if (c !== 8) for (let i = 0; i < 5; i++) {
				g.fillStyle = "rgba(6,10,15,0.22)";
				g.fillRect(0, 136 + i * 4, 320, 44);
			}
			g.fillStyle = "#060a0f";
			g.fillRect(-vista.m, 0, vista.w, 14);
			g.fillRect(-vista.m, 166, vista.w, 14);
		}
		/** O mar sobe do lodo e os barcos voltam a boiar. */
		volta(g, k, t) {
			const b = this.tela, sobe = suave((k - .6) / 4.6);
			b.copy(this.noite);
			this.agua(t, 112 + sobe * 78, -.4);
			this.barcos(t, 1 - sobe);
			paint(g, b, .2, [[
				96,
				24,
				90,
				.3
			], [
				160,
				112 + sobe * 40,
				120,
				.12 * (1 - sobe)
			]]);
		}
		/** Pisca, falha e firma. */
		acende(g, k, t) {
			const b = this.tela, l = [], luz = k < 1.2 ? 0 : k < 2.3 ? Number(H(k * 12 | 0, 9) > .5) * .7 : suave((k - 2.3) / 1.2);
			b.copy(this.noite);
			this.agua(t, 190, -.35 + luz * .2);
			this.barcos(t, 0);
			this.farol(t, luz, l);
			paint(g, b, .2 + luz * .06, [[
				96,
				24,
				90,
				.3
			], ...l]);
		}
		/** A noite vira dia em pontilhado, da esquerda para a direita. */
		amanhece(g, k, t) {
			const b = this.tela, l = [], a = suave((k - .4) / 5);
			b.copy(this.noite);
			const dia = this.dia;
			for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) if (BAY[(y & 3) * 4 + (x & 3)] + .5 < a * 1.7 - (320 - x) / 320 * .7) {
				const i = y * 320 + x;
				b.m[i] = dia.m[i];
				b.b[i] = dia.b[i];
			}
			this.agua(t, 190, -.4 + a * .5);
			this.barcos(t, 0);
			this.farol(t, 1 - a * .6, l);
			this.aves(t, a);
			paint(g, b, .2 + a * .26, [[
				60,
				60,
				150,
				.24 * a
			], ...l]);
		}
		aves(t, quantas) {
			const b = this.tela;
			for (let i = 0; i < 5 * quantas; i++) {
				const x = (i * 53 + t * (5 + i)) % 340 - 10, y = 34 + i * 7 + Math.sin(t + i) * 3, a = Math.sin(t * 6 + i) > 0 ? 1 : -1;
				b.p(x, y, "bone", 1);
				for (const d of [-1, 1]) b.p(x + d, y - a, "bone", 1);
			}
		}
		/** O lugar do chefe, já claro; a figura se desfaz e sobra o que ela deixou. */
		epilogo(g, i, k, t) {
			const b = this.tela, [fundo, figura, peca] = CHEFES[i], some = suave((k - .8) / 3.2);
			b.copy(fundo);
			if (some < 1) {
				b.shade(160, 155, 30 * (1 - some), 5);
				b.spr(160, 154, (q) => figura(q, t * .4), {
					grande: true,
					flip: i > 1,
					claro: -some * 4,
					falha: some
				});
			}
			for (let j = 0; j < 40 * some * (1 - some) * 4; j++) {
				const u = H(j, i), sobe = (k * 18 + j * 7) % 90;
				b.p(130 + u * 60 + Math.sin(t + j) * 4, 150 - sobe, j % 3 ? "bone" : "hot", 2.4 - sobe / 50);
			}
			if (some > .5) {
				b.shade(160, 155, 10, 2);
				b.spr(160, 150, ITENS[peca], {});
				const r = 2 + Math.round(Math.sin(t * 3) * 1.5 + 1.5);
				for (const [dx, dy] of [
					[1, 0],
					[-1, 0],
					[0, 1],
					[0, -1]
				]) for (let j = 1; j <= r; j++) b.p(168 + dx * j, 141 + dy * j, "hot", 3 - j * .5);
			}
			paint(g, b, .36 + some * .12, [
				[
					60,
					10,
					200,
					.28
				],
				[
					160,
					110,
					110,
					.4 * (1 - some)
				],
				[
					160,
					146,
					40,
					.45 * suave((k - 2.6) / 1.4)
				]
			]);
		}
		/** A lanterna se apaga devagar enquanto o dia clareia a rua. */
		descansa(g, k, t) {
			const b = this.tela, apaga = suave((k - 2.6) / 2.4), l = [];
			for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) b.p(x, y, y < 96 ? "aurora" : "cobble", y < 96 ? -.3 + y / 96 * 2 : (y - 96) % 6 === 5 || (x + ((y - 96) / 6 | 0) % 2 * 5) % 10 === 9 ? -1.2 : (H(x / 10 | 0, y / 6 | 0) - .5) * .9);
			b.ell(196, 82, 9, 9, "hot");
			b.shade(160, 121, 13, 4);
			b.spr(160, 120, (q) => keeper(q, "idle", 1, t));
			if (apaga < 1) l.push([
				172,
				112,
				10 + 60 * (1 - apaga) + Math.sin(t * 7) * 2 * (1 - apaga),
				.95 * (1 - apaga)
			]);
			if (apaga > .2 && apaga < 1) for (let j = 0; j < 6; j++) {
				const s = (k * 10 + j * 5) % 26;
				b.p(172 + Math.sin(j + k * 2) * 2, 108 - s, "bone", 1.4 - s / 26);
			}
			const z = 2.5, w = 320 / z, h = 180 / z;
			this.perto ??= Object.assign(document.createElement("canvas"), {
				width: 320,
				height: 180
			});
			paint(this.perto.getContext("2d"), b, .18 + apaga * .3, [[
				196,
				82,
				140,
				.3 * apaga
			], ...l]);
			g.imageSmoothingEnabled = false;
			g.drawImage(this.perto, Math.round(166 - w / 2), Math.round(102 - h / 2), w, h, 0, 0, 320, 180);
		}
		/** O mar calmo, de dia, com o farol baixinho: fundo dos créditos. */
		calmo(g, _k, t) {
			const b = this.tela, l = [];
			b.copy(this.dia);
			this.agua(t * .6, 190, .1);
			this.barcos(t * .6, 0);
			this.farol(t, .4, l);
			this.aves(t, 1);
			paint(g, b, .42, [[
				60,
				60,
				150,
				.22
			], ...l]);
			const v = g.createLinearGradient(40, 0, 280, 0);
			for (const [p, a] of [
				[0, 0],
				[.25, .5],
				[.75, .5],
				[1, 0]
			]) v.addColorStop(p, `rgba(6,10,15,${a})`);
			g.fillStyle = v;
			g.fillRect(40, 0, 240, 180);
		}
		/** O fundo. O corpo de Cthulhu afunda, pequeno, na frente de um olho de predador do tamanho do mar; depois abrem-se outros, e todos olham para cima, para o farol. */
		sonha(g, k, t) {
			const b = this.tela, bate = Math.max(0, Math.sin(k % 1.6 / 1.6 * Math.PI * 2)) ** 6;
			for (let y = 0; y < 180; y++) for (let x = 0; x < 320; x++) {
				const n = Math.sin(x * .03 + t * .15 + Math.sin(y * .05) * 2) * Math.sin(y * .04 - t * .1);
				const membro = Math.abs(Math.sin(x * .012 + y * .02 - t * .07) * 60 + Math.sin(x * .03 - t * .2) * 14 - (y - 90)) < 10;
				b.p(x, y, "abismo", -.6 + n * .6 - (membro ? .9 : 0) + bate * .35 + (y > 150 ? -.6 : 0));
			}
			for (let j = 0; j < 30; j++) {
				const x = H(j, 3) * 320, y = (H(j, 4) * 180 - t * (3 + H(j, 5) * 4)) % 180;
				b.p(x, y < 0 ? y + 180 : y, "nacar", 1.2);
			}
			const facho = suave((k - 8.6) / 1.6) * (k > 14.3 && k < 14.5 ? .2 : 1);
			if (facho > 0) for (let y = 0; y < 150; y++) {
				const w = 6 + y * .18, c = 160 + Math.sin(y * .05 + t * .4) * 4;
				for (let x = Math.floor(c - w); x <= c + w; x++) if (BAY[(y & 3) * 4 + (x & 3)] + .5 < facho * (1 - y / 150) * (1 - Math.abs(x - c) / w) * 1.4) b.p(x, y, "nacar", 1.4 - y / 150);
			}
			const fecha = (a) => 1 - suave((k - a) / .5), sobe = suave((k - 9.6) / 1.4);
			const segue = Math.sin(k * .45) * .25 * (1 - sobe);
			const passa = (k - 7.8) / .9;
			this.olho(160, 104, 150, 44, Math.min(suave((k - 3.6) / 1.8), fecha(13.4)), sobe, t, true, segue, bate, facho, passa >= 0 && passa <= 1 ? passa : -1);
			OUTROS.forEach(([x, y, r], i) => this.olho(x, y, r, r * .34, Math.min(suave((k - 7 - i * .35) / .5), fecha(12.6 + i * .1)), sobe, t + i, false, (H(Math.floor(k * 1.7 + i * .3), i) - .5) * .7 * (1 - sobe), bate, facho));
			const desce = (k - .2) / 8.4;
			for (let j = 0; j < 14 && desce < 1.1; j++) {
				const sob = (k * 22 + j * 13) % 70, x = 160 + Math.sin(j * 2.3 + k) * 26 + Math.sin(sob * .2 + j) * 2, y = -40 + desce * 270 - 30 - sob;
				b.p(x, y, "nacar", 2 - sob / 50);
				if (j % 3 === 0) {
					b.p(x + 1, y, "nacar", 1.6 - sob / 50);
					b.p(x, y - 1, "nacar", 1.6 - sob / 50);
				}
			}
			if (desce < 1) cabeca(b, 160 + Math.sin(k * .7) * 6, -40 + desce * 270, t * .2, {
				fase: 1,
				olhos: 0,
				mira: 0,
				claro: -5.5,
				falha: 0,
				espalha: 0
			});
			const abre = suave((k - 3.6) / 1.8) * fecha(13.4);
			paint(g, b, .1 + bate * .04, [
				[
					160,
					104,
					150,
					.4 * abre
				],
				[
					160,
					180,
					160,
					.06
				],
				[
					160,
					0,
					120,
					.25 * facho
				]
			]);
		}
		/** Dentro da fenda: um poço preto com fundo, não um buraco chapado. u vai de -1 a 1 na largura; v, de -1 a 1 na altura. */
		pupila(x, y, u, v, luz, t, grande) {
			const b = this.tela, au = Math.abs(u), ruido = H(x, y, 11) * .3;
			const reflexo = grande && Math.abs(u + .38 + v * .1) < .14 && v > -.75 && v < -.05 && H(Math.floor(v * 30), 12) > .25;
			const fundo = grande ? Math.max(0, 1 - Math.hypot(u * 1.4, (v - .3) * 2.2)) : 0;
			if (reflexo) b.p(x, y, "nacar", .4 + luz * 1.1 - Math.abs(v + .4) * 1.8 + ruido);
			else if (fundo > 0 && BAY[(y & 3) * 4 + (x & 3)] + .5 < fundo * (.55 + Math.sin(t * 1.3) * .15)) b.p(x, y, "afogado", -.4 + fundo * 1.2);
			else if (au > .62) b.p(x, y, "abismo", -.9 + (au - .62) * 2.4 + ruido);
			else b.p(x, y, "ink", -1.4 + au * .8 + ruido + Math.abs(v) * .3);
		}
		/** Um olho de predador: só íris, violeta e fibrosa, com a pupila em fenda; a fenda abre a cada batida e fecha na luz. Uma membrana passa por cima, de lado. */
		olho(cx, cy, L, A0, abre, sobe, t, grande, olha = 0, bate = 0, luz = 0, membrana = -1) {
			if (abre <= 0) return;
			const b = this.tela, A = A0 * abre, py = -sobe * A0 * .3, px = olha * L * .3;
			const fenda = L * (grande ? .09 : .05) * (1 + bate * .5) * (1 - luz * .35) + .6, frente = -L + membrana * L * 2.8;
			for (let y = -Math.ceil(A0); y <= A0; y++) for (let x = -L; x <= L; x++) {
				const borda = A * (1 - (x / L) ** 2);
				if (Math.abs(y) > borda || cx + x < 0 || cx + x >= 320 || cy + y < 0 || cy + y >= 180) continue;
				const dx = x - px, dy = y - py, e = Math.hypot(dx / L, dy / A0), ang = Math.atan2(dy / A0, dx / L), palpebra = Math.abs(y) > borda - (grande ? 3 : 1.5);
				const largura = fenda * (1 + (H(Math.floor(dy / 2), 7) - .5) * .3) * Math.max(0, 1 - (dy / (A0 * .98)) ** 2), naFenda = Math.abs(dx) < largura;
				const franja = !naFenda && Math.abs(dx) < largura + (grande ? 2.2 + H(Math.floor(dy), 8) * 1.6 : 1), colar = grande && Math.abs(dy) < A0 * .7 && Math.abs(Math.abs(dx) - largura - 7 - Math.sin(dy * .5) * 2) < 1;
				const fibra = Math.sin(ang * (grande ? 60 : 30) + Math.sin(e * 9) * 1.5) * .5 + H(Math.floor(ang * 40), Math.floor(e * 6)) * .6;
				const brilho = grande && Math.hypot(dx + L * .22, dy + A0 * .5) < 2.6;
				if (palpebra) b.p(cx + x, cy + y, "flesh", .3 - Math.abs(x) / L);
				else if (brilho) b.p(cx + x, cy + y, "bone", 3.4);
				else if (naFenda) this.pupila(cx + x, cy + y, dx / Math.max(1, largura), dy / A0, luz, t, grande);
				else if (franja) b.p(cx + x, cy + y, H(x, y, 9) > .5 ? "flesh" : "abismo", .2 + H(Math.floor(dy), 10) * 1.1);
				else if (colar) b.p(cx + x, cy + y, "abismo", 4.4);
				else b.p(cx + x, cy + y, "abismo", 2.5 - Math.abs(e - .3) * 2.6 + fibra * 1.1 + Math.sin(e * 14 - t * 1.2) * .25 - (Math.abs(y) > borda - (grande ? 8 : 3) ? 1.1 : 0));
				const atras = (frente - (dy / A0) ** 2 * L * .35 - x) / (L * 1.2);
				if (membrana >= 0 && atras > 0 && atras < 1 && BAY[(cy + y & 3) * 4 + (cx + x & 3)] + .5 < .32 * Math.min(1, atras * 6) * (1 - atras)) b.p(cx + x, cy + y, "afogado", 1.4 - atras);
			}
		}
	};
	// mock/final.ts
	const q = new URLSearchParams(location.search);
	const fixo = q.has("cena");
	const $ = (id) => document.getElementById(id);
	const NOMES = [
		"O mar volta",
		"O farol acende",
		"Amanhece",
		"A Sineira",
		"O Naufragador",
		"O Aguadeiro",
		"A Viúva do Sal",
		"O faroleiro",
		"Créditos",
		"Depois dos créditos"
	];
	const CHAVE = [
		4.5,
		4,
		3.6,
		2.2,
		4.6,
		2.4,
		4.6,
		4,
		12,
		10.8
	];
	const grade = $("grade");
	CENAS.forEach((c, i) => {
		const cv = Object.assign(document.createElement("canvas"), {
			width: 320,
			height: 180
		}), f = new Final();
		f.irPara(i);
		f.s = CHAVE[i];
		f.desenha(cv.getContext("2d"), 3 + i);
		const fig = document.createElement("figure"), txt = c.frases.map((x) => x[2]).join(" ");
		fig.append(cv);
		fig.insertAdjacentHTML("beforeend", `<figcaption><b>${i + 1}. ${NOMES[i]}</b> <span class="dur">${c.dura} s</span>${txt ? `<br>${txt}` : i === 8 ? "<br>Os nomes sobem devagar sobre o mar calmo, com a música dos créditos." : ""}</figcaption>`);
		grade.append(fig);
	});
	const cv = $("tela");
	cv.width = 320;
	cv.height = 180;
	let f = new Final();
	let parado = false;
	let comSom = false;
	let ultimo = performance.now() / 1e3;
	if (fixo) {
		f.irPara(Number(q.get("cena")));
		f.s = Number(q.get("s") ?? 3);
	}
	const lista = $("cenas");
	NOMES.forEach((n, i) => {
		const b = document.createElement("button");
		b.textContent = `${i + 1}. ${n}`;
		b.addEventListener("click", () => {
			f.irPara(i);
			f.fim = f.acabou = false;
		});
		lista.append(b);
	});
	const frase = $("frase");
	const rolo = $("rolo");
	const creditos = $("creditos");
	function roda() {
		const agora = performance.now() / 1e3, dt = Math.min(.05, agora - ultimo);
		ultimo = agora;
		if (!parado && !fixo) {
			const sons = f.passo(dt);
			if (comSom) {
				for (const s of sons) toca(s);
				trilha(f.cena === 8 ? 11 : f.cena === 9 ? 12 : -1, 0);
			}
		}
		if (f.acabou) f = new Final();
		f.desenha(cv.getContext("2d"), fixo ? 3 : agora);
		const t = f.texto;
		if (t) frase.textContent = t;
		frase.classList.toggle("some", !t);
		const r = f.rolagem;
		creditos.hidden = r < 0;
		if (r >= 0) rolo.style.transform = `translateY(${(1 - r) * creditos.clientHeight - r * rolo.offsetHeight}px)`;
		for (const [i, b] of [...lista.children].entries()) b.setAttribute("aria-pressed", String(i === f.cena));
		if (!fixo) requestAnimationFrame(roda);
	}
	roda();
	$("pausa").addEventListener("click", (e) => {
		parado = !parado;
		e.target.textContent = parado ? "Continuar" : "Pausar";
	});
	$("som").addEventListener("click", (e) => {
		liga();
		comSom = !comSom;
		if (!comSom) trilha(-1, 0);
		e.target.setAttribute("aria-pressed", String(comSom));
	});
})();
