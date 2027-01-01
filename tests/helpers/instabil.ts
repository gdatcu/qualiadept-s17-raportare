import type { Page, TestInfo } from '@playwright/test';
import { LISTA, TASKURI_SIMULATE } from '../api/date';

// Instabilitate CONTROLATĂ, doar pentru lecția S17. În teste reale
// nu construiești teste instabile: le găsești și le repari.

// Serverul cade o dată: 500 la prima încercare, date la reîncercare
export const serverCareCadeOData = async (
  page: Page,
  testInfo: TestInfo,
): Promise<void> => {
  await page.route(LISTA, async (route) => {
    if (testInfo.retry === 0) {
      await route.fulfill({ status: 500, body: 'Internal Server Error' });
    } else {
      await route.fulfill({ json: TASKURI_SIMULATE });
    }
  });
};

// Serverul cade la fiecare a treia repetare (--repeat-each), doar la
// prima încercare. Cu --repeat-each=6 pică repetările 3 și 6.
export const serverCareCadeDinCandInCand = async (
  page: Page,
  testInfo: TestInfo,
): Promise<void> => {
  const cade = testInfo.repeatEachIndex % 3 === 2 && testInfo.retry === 0;
  await page.route(LISTA, async (route) => {
    if (cade) {
      await route.fulfill({ status: 500, body: 'Internal Server Error' });
    } else {
      await route.fulfill({ json: TASKURI_SIMULATE });
    }
  });
};
