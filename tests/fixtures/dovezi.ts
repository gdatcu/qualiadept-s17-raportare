import type { ConsoleMessage, Request, Response } from '@playwright/test';
import { test as baza, expect } from './api';

// O cerere către API, așa cum ajunge în raport la eșec
export type CerereApi = {
  metoda: string;
  url: string;
  status: number | null; // null = cererea a căzut (abort, rețea)
  eroare?: string;
};

type DoveziFixtures = { dovezi: CerereApi[] };

// Doar cererile aplicației către serverul de date
const eApi = (url: string): boolean =>
  url.includes('jsonplaceholder.typicode.com');

export const test = baza.extend<DoveziFixtures>({
  // auto: true = pornește în FIECARE test, chiar dacă nu îl ceri
  dovezi: [
    async ({ page }, use, testInfo) => {
      const cereri: CerereApi[] = [];
      const consola: string[] = [];

      page.on('response', (raspuns: Response) => {
        const cerere = raspuns.request();
        if (!eApi(cerere.url())) return;
        cereri.push({
          metoda: cerere.method(),
          url: cerere.url(),
          status: raspuns.status(),
        });
      });
      page.on('requestfailed', (cerere: Request) => {
        if (!eApi(cerere.url())) return;
        cereri.push({
          metoda: cerere.method(),
          url: cerere.url(),
          status: null,
          eroare: cerere.failure()?.errorText ?? 'necunoscut',
        });
      });
      page.on('console', (mesaj: ConsoleMessage) => {
        if (mesaj.type() === 'error' || mesaj.type() === 'warning') {
          consola.push(`[${mesaj.type()}] ${mesaj.text()}`);
        }
      });
      page.on('pageerror', (eroare) => {
        consola.push(`[pageerror] ${eroare.message}`);
      });

      await use(cereri);

      // Doar la eșec: dovezile ajung în raportul HTML
      if (testInfo.status !== testInfo.expectedStatus) {
        await testInfo.attach('cereri-api.json', {
          body: JSON.stringify(cereri, null, 2),
          contentType: 'application/json',
        });
        await testInfo.attach('consola.txt', {
          body: consola.length > 0 ? consola.join('\n') : '(fără mesaje)',
          contentType: 'text/plain',
        });
      }
    },
    { auto: true },
  ],
});

export { expect };
