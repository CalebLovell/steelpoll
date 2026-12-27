import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { chromium } from "@playwright/test";

/**
 * Draws the social preview image and every icon from the real logo, public/icon.svg.
 * Run with `yarn icons` after changing the logo, name or tagline, and commit the output.
 */

const PUBLIC_DIR = path.resolve("public");
// Android crops a maskable icon to any shape, but never inside the middle 80%
const MASKABLE_LOGO_SHARE = 0.6;

const logo = await readFile(path.join(PUBLIC_DIR, "icon.svg"), "utf8");
const font = await readFile(path.join(PUBLIC_DIR, "fonts/inter-latin.woff2"));
const logoUrl = `data:image/svg+xml;base64,${Buffer.from(logo).toString("base64")}`;

const previewCard = `<!doctype html><style>
	@font-face { font-family: Inter; font-weight: 100 900; src: url(data:font/woff2;base64,${font.toString("base64")}); }
	* { margin: 0; box-sizing: border-box; }
	body { width: 1200px; height: 630px; background: #111827; font-family: Inter;
		display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 36px; }
	h1 { display: flex; align-items: center; gap: 36px; font-size: 148px; font-weight: 700; letter-spacing: -0.03em; color: #a2b4c3; }
	h1 img { width: 168px; }
	h1 b { font-weight: inherit; color: transparent; background: linear-gradient(90deg, #0ea5e9, #6678d9); background-clip: text; }
	p { font-size: 40px; color: #d1d5db; }
</style>
<h1><img src="${logoUrl}" alt=""><span>Steel<b>Poll</b></span></h1>
<p>Create polls and get robust results instantly</p>`;

const icon = (logoShare: number, background: string) => `<!doctype html><style>
	* { margin: 0; }
	body { height: 100vh; display: grid; place-items: center; background: ${background}; }
	img { width: ${logoShare * 100}vw; }
</style><img src="${logoUrl}" alt="">`;

const IMAGES = [
	{ file: "og-image.png", width: 1200, height: 630, html: previewCard },
	{ file: "apple-touch-icon.png", width: 180, html: icon(0.82, "#fff") },
	{ file: "icon-192.png", width: 192, html: icon(1, "transparent") },
	{ file: "icon-512.png", width: 512, html: icon(1, "transparent") },
	{
		file: "icon-maskable-512.png",
		width: 512,
		html: icon(MASKABLE_LOGO_SHARE, "#fff"),
	},
	{ file: "favicon.ico", width: 32, html: icon(1, "transparent") },
];

/** An .ico file is a PNG with a short header in front */
const toIco = (png: Buffer, size: number) => {
	const header = Buffer.alloc(22);
	header.writeUInt16LE(1, 2); // It's an icon
	header.writeUInt16LE(1, 4); // with one image
	header.writeUInt8(size, 6);
	header.writeUInt8(size, 7);
	header.writeUInt16LE(1, 10); // color planes
	header.writeUInt16LE(32, 12); // bits per pixel
	header.writeUInt32LE(png.byteLength, 14);
	header.writeUInt32LE(header.byteLength, 18);
	return Buffer.concat([header, png]);
};

const browser = await chromium.launch();
try {
	for (const { file, width, height = width, html } of IMAGES) {
		const page = await browser.newPage({ viewport: { width, height } });
		await page.setContent(html, { waitUntil: "networkidle" });
		await page.evaluate(() => document.fonts.ready);
		const png = await page.screenshot({ omitBackground: true });
		await writeFile(
			path.join(PUBLIC_DIR, file),
			file.endsWith(".ico") ? toIco(png, width) : png,
		);
		await page.close();
		console.log(`${file}: ${Math.round(png.byteLength / 1024)} KB`);
	}
} finally {
	await browser.close();
}
