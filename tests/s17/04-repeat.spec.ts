import { test, expect } from '../fixtures/dovezi';
import { serverCareCadeDinCandInCand } from '../helpers/instabil';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

// Verde în npm test. Cu npm run test:repeat (--repeat-each=6), local,
// fără retries, pică repetările 3 și 6: așa prinzi un test instabil.
test(
  'lista simulată sub --repeat-each',
  {
    tag: ['@repeat', '@flaky'],
    annotation: {
      type: 'issue',
      description: 'Serverul răspunde 500 la una din trei cereri',
    },
  },
  async ({ page, incarcare }, testInfo) => {
    // Lista depinde de repetare: ruta în test, apoi incarcare.open()
    await serverCareCadeDinCandInCand(page, testInfo);
    await incarcare.open();
    const tracker = new TaskTrackerPage(page);
    await expect(tracker.rows).toHaveCount(3, { timeout: 3_000 });
  },
);
