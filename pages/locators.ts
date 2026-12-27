import { errors, test, type Locator } from '@playwright/test';

// Self-reporting fallback: use `main`, or `backup` if the site changed and `main`
// matches nothing. Using the backup is never silent: it is recorded on the running
// test and printed to the log, so someone can fix the main locator.
export async function withFallback(
  main: Locator,
  backup: Locator,
  name: string,
  { timeout = 10_000 } = {},
): Promise<Locator> {
  try {
    // Wait until either one has rendered before deciding which to use.
    await main.or(backup).first().waitFor({ state: 'visible', timeout });
  } catch (error) {
    if (!(error instanceof errors.TimeoutError)) throw error;
    throw new Error(
      `${name}: neither main locator ${main} nor backup locator ${backup} appeared within ${timeout} ms`,
      { cause: error },
    );
  }

  if ((await main.count()) > 0) return main;

  const description = `${name}: main locator ${main} matched nothing; used backup ${backup}`;
  test.info().annotations.push({ type: 'locator-fallback', description });
  console.warn(`locator-fallback: ${description}`);
  return backup;
}
