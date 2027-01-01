import { test, expect } from '@playwright/test';

// Suita B: UI Testing Playground, pagina /ajax. DEPINDE DE SITE:
// adresa cererii (/ajaxdata) și textele, verificate la rulare (ian. 2027).
// Dacă adresa diferă, o vezi cu page.on('request') și schimbi AJAX.

const AJAX = '**/ajaxdata';
const BUTON = 'Button Triggering AJAX Request';
const TEXT_SIMULAT = 'Date simulate de QualiAdept';

test(
  'ajax: răspunsul simulat apare imediat',
  async ({ page }, testInfo) => {
    await test.step('Simulez răspunsul cererii AJAX', async () => {
      await page.route(AJAX, async (route) => {
        await route.fulfill({
          contentType: 'text/plain',
          body: TEXT_SIMULAT,
        });
      });
    });

    await test.step('Deschid pagina și apăs butonul', async () => {
      await page.goto('/ajax');
      await page.getByRole('button', { name: BUTON }).click();
    });

    await test.step('Verific textul simulat', async () => {
      // Timeout implicit 5 s: serverul real ar avea nevoie de ~15 s
      await expect(
        page.getByText(TEXT_SIMULAT),
        'textul simulat ar trebui să apară fără să aștepte serverul',
      ).toBeVisible();
    });

    // Captura intră în raport și când testul trece
    await testInfo.attach('pagina-ajax.png', {
      body: await page.screenshot(),
      contentType: 'image/png',
    });
  },
);

test('ajax: cererea anulată nu afișează nimic', async ({ page }) => {
  await test.step('Anulez cererea AJAX', async () => {
    await page.route(AJAX, async (route) => {
      await route.abort();
    });
  });

  await test.step('Deschid pagina /ajax', async () => {
    await page.goto('/ajax');
  });

  const cerere = await test.step('Apăs și aștept eșecul', async () => {
    // Pornești așteptarea ÎNAINTE de click, ca să nu pierzi evenimentul
    const esec = page.waitForEvent('requestfailed', (candidat) =>
      candidat.url().endsWith('/ajaxdata'),
    );
    await page.getByRole('button', { name: BUTON }).click();
    return await esec;
  });

  await test.step('Verific că nu apare niciun text', async () => {
    expect(cerere.failure(), 'cererea ar trebui să fie anulată')
      .not.toBeNull();
    await expect(
      page.getByText(TEXT_SIMULAT),
      'fără răspuns, textul simulat nu apare',
    ).toBeHidden();
  });
});
