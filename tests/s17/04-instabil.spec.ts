import { test, expect } from '../fixtures/dovezi';
import { serverCareCadeOData } from '../helpers/instabil';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Instabilitate CONTROLATĂ: prima încercare primește 500, a doua date.
// Rezultat așteptat în npm test: testele grupului sunt „flaky”.
test.describe('lista care cade o dată', () => {
  // Cerința 11 din M17: retry-urile grupului vin din spec, nu din config
  test.describe.configure({ retries: 2 });

  test(
    'lista simulată apare la a doua încercare',
    {
      tag: '@flaky',
      annotation: {
        type: 'issue',
        description: 'Serverul răspunde uneori 500 la prima cerere',
      },
    },
    async ({ page, incarcare }, testInfo) => {
      await serverCareCadeOData(page, testInfo);
      await incarcare.open();
      const tracker = new TaskTrackerPage(page);
      await expect(tracker.rows).toHaveCount(3, { timeout: 3_000 });
    },
  );

  test(
    'reîncercarea își lasă o notă în raport',
    {
      tag: '@flaky',
      annotation: {
        type: 'issue',
        description: 'Serverul răspunde uneori 500 la prima cerere',
      },
    },
    async ({ page, incarcare }, testInfo) => {
      // Cerința 13: testInfo.retry e 0 la prima rulare, apoi 1, 2
      if (testInfo.retry > 0) {
        testInfo.annotations.push({
          type: 'reincercare',
          description: `Încercarea ${testInfo.retry + 1}, după un 500`,
        });
      }
      await serverCareCadeOData(page, testInfo);
      await incarcare.open();
      const tracker = new TaskTrackerPage(page);
      await expect(tracker.rows).toHaveCount(3, { timeout: 3_000 });
      await expect(incarcare.loadError).toBeHidden();
    },
  );
});

test.describe('grupul cu o singură reîncercare', () => {
  test.describe.configure({ retries: 1 });

  test(
    'atașează numărul încercării la fiecare rulare',
    {
      tag: '@flaky',
      annotation: {
        type: 'issue',
        description: 'Serverul răspunde uneori 500 la prima cerere',
      },
    },
    async ({ page, incarcare }, testInfo) => {
      await testInfo.attach('incercare.txt', {
        body: `testInfo.retry = ${testInfo.retry}`,
        contentType: 'text/plain',
      });
      await serverCareCadeOData(page, testInfo);
      await incarcare.open();
      const tracker = new TaskTrackerPage(page);
      await expect(tracker.rows).toHaveCount(3, { timeout: 3_000 });
    },
  );
});
