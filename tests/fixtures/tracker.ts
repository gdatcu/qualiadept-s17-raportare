import { test as base, expect } from '@playwright/test';
import { TaskTrackerPage, type Priority } from '../pages/TaskTrackerPage';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';
import type { RaportPage } from '../pages/RaportPage';

export type EtichetaPrioritate = 'Scăzută' | 'Medie' | 'Ridicată';

export interface OptiuniVerificare {
  prioritate?: EtichetaPrioritate;
  finalizat?: boolean;
}

export type Verifica = (
  nume: string,
  optiuni?: OptiuniVerificare,
) => Promise<void>;

type TrackerFixtures = {
  tracker: TaskTrackerPage;
  app: TaskTrackerApp;
  raport: RaportPage;
  verifica: Verifica;
};

const VALOARE: Record<EtichetaPrioritate, Priority> = {
  Scăzută: 'low',
  Medie: 'medium',
  Ridicată: 'high',
};

export const test = base.extend<TrackerFixtures>({
  tracker: async ({ page }, use, testInfo) => {
    const tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await use(tracker);
    // Curățare utilă: la eșec, lista ajunge în raport
    if (testInfo.status !== testInfo.expectedStatus) {
      const randuri = await tracker.rows.allInnerTexts();
      await testInfo.attach('lista-taskuri.txt', {
        body: randuri.join('\n'),
        contentType: 'text/plain',
      });
    }
  },

  app: async ({ tracker }, use) => {
    // Pagina e deja deschisă de tracker: nu navigăm a doua oară
    await use(new TaskTrackerApp(tracker.page));
  },

  raport: async ({ app }, use) => {
    const raport = await app.openReport();
    await use(raport);
    await raport.close();
  },

  verifica: async ({ tracker }, use) => {
    await use(async (nume, optiuni = {}) => {
      await base.step(`Verific task-ul „${nume}”`, async () => {
        const rand = tracker.taskRow(nume);
        const titlu = tracker.taskTitle(nume);

        await expect(rand, `Un singur rând „${nume}”`).toHaveCount(1);
        await expect(titlu).toBeVisible();

        if (optiuni.prioritate !== undefined) {
          await expect(rand).toHaveAttribute(
            'data-priority',
            VALOARE[optiuni.prioritate],
          );
          await expect(rand).toContainText(optiuni.prioritate);
        }

        if (optiuni.finalizat === true) {
          await expect(titlu).toContainClass('completed');
        } else if (optiuni.finalizat === false) {
          await expect(titlu).not.toContainClass('completed');
        }
      });
    });
  },
});

export { expect };
