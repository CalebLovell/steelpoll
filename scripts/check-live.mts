/** Checks that the live site works after a deploy. It only reads pages, so it never adds polls or votes */

const SITE = "https://www.steelpoll.com";
const problems: string[] = [];

const check = async (path: string, expectedStatus = 200) => {
	const res = await fetch(SITE + path);
	const isRight = res.status === expectedStatus;
	console.log(`${isRight ? "ok  " : "FAIL"} ${res.status} ${path}`);
	if (!isRight) problems.push(path);
	return res.text();
};

const sitemap = await check("/sitemap.xml");
for (const [, url] of sitemap.matchAll(/<loc>(.*?)<\/loc>/g)) {
	await check(new URL(url).pathname);
}

// Poll pages are the only ones that read the database on every visit
const pollPath = (await check("/polls")).match(/href="\/?(poll\/[^"/]+)"/)?.[1];
if (pollPath) {
	await check(`/${pollPath}`);
	await check(`/${pollPath}/results`);
} else {
	problems.push("/polls lists no polls");
}

// Answering at all shows that the server's Firebase connection loads
await check("/api/account/delete", 405);
await check("/og-image.png");
await check("/not-a-page", 404);

if (problems.length > 0) {
	console.error(`\nNot working: ${problems.join(", ")}`);
	process.exit(1);
}
