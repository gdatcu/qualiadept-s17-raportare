import { test, expect } from '@playwright/test';

// Suita B: UI Testing Playground, pagina /progressbar. DEPINDE DE SITE.
// Testele din S12, cu pași, mesaje și rezultatul atașat în raport.

const REZULTAT = /Result: \d, duration: \d+/;
const OPRIT_LA = /^(7[5-9]|8[0-4])$/; // 75–84: o marjă pentru click

test.beforeEach(async ({ page }) => {
  await page.goto('/progressbar');
});

test('progres: bara pornește de la 25%', async ({ page }) => {
  const bara = page.getByRole('progressbar');

  await test.step('Verific valoarea inițială', async () => {
    await expect(bara, 'bara ar trebui să pornească de la 25')
      .toHaveAttribute('aria-valuenow', '25');
    await expect(bara, 'bara ar trebui să afișeze 25%').toHaveText('25%');
  });
});

test('progres: oprești bara între 75 și 84', async ({ page }, testInfo) => {
  // Bara are nevoie de câteva secunde: timeout-ul testului, triplat
  test.slow();
  const bara = page.getByRole('progressbar');
  const rezultat = page.getByText(REZULTAT);

  await test.step('Pornesc bara', async () => {
    await page.getByRole('button', { name: 'Start', exact: true }).click();
  });

  await test.step('Aștept valoarea 75', async () => {
    await expect
      .poll(() => bara.evaluate((el) => Number(el.ariaValueNow)), {
        message: 'bara ar trebui să ajungă la 75',
        intervals: [100],
        timeout: 20_000,
      })
      .toBeGreaterThanOrEqual(75);
  });

  await test.step('Opresc bara și verific rezultatul', async () => {
    await page.getByRole('button', { name: 'Stop', exact: true }).click();
    await expect(rezultat, 'rezultatul ar trebui afișat').toBeVisible();
    await expect(bara, 'bara ar trebui oprită între 75 și 84')
      .toHaveAttribute('aria-valuenow', OPRIT_LA);
  });

  // innerText DOAR pentru atașament: verificarea e deja făcută mai sus
  const text = await rezultat.innerText();
  await testInfo.attach('rezultat-progres.txt', {
    body: text,
    contentType: 'text/plain',
  });
});
