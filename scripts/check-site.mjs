// Checks that automationexercise.com answers this machine before the tests run.
// The site sits behind Cloudflare and blocks some networks (GitHub-hosted runners
// get HTTP 403), so fail fast with a clear message instead of 9 timed-out tests.
const paths = ['/', '/api/productsList'];

for (const path of paths) {
  const res = await fetch(`https://automationexercise.com${path}`);
  console.log(`${path} -> HTTP ${res.status}`);
  if (res.status !== 200) {
    console.log(
      `::error::automationexercise.com answered HTTP ${res.status} for ${path}. ` +
        'The site blocks this network, so the tests cannot run here.',
    );
    process.exit(1);
  }
}
