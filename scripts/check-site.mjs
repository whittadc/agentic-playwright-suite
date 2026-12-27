// CI runs this before the tests: stop early with a clear message if a site
// under test cannot be reached from this runner.
const checks = [
  { url: 'https://www.saucedemo.com/', expect: 200 },
  // restful-booker answers its health check with 201 Created.
  { url: 'https://restful-booker.herokuapp.com/ping', expect: 201 },
];
for (const { url, expect } of checks) {
  const res = await fetch(url);
  console.log(`${url} -> HTTP ${res.status}`);
  if (res.status !== expect) {
    console.log(`::error::${url} answered HTTP ${res.status} (expected ${expect}), so the tests cannot run here.`);
    process.exit(1);
  }
}
