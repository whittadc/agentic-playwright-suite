// Checks that the site under test answers this machine before the tests run,
// so an outage fails fast with a clear message instead of every test timing out.
const site = 'https://www.saucedemo.com';
const paths = ['/'];

for (const path of paths) {
  const res = await fetch(`${site}${path}`);
  console.log(`${path} -> HTTP ${res.status}`);
  if (res.status !== 200) {
    console.log(`::error::${site} answered HTTP ${res.status} for ${path}, so the tests cannot run here.`);
    process.exit(1);
  }
}
