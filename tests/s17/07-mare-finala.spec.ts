import { type Route } from '@playwright/test';
import { test, expect, type CerereApi } from '../fixtures/dovezi';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';
import { LISTA, TASKURI_SIMULATE } from '../api/date';
import { serverCareCadeOData } from '../helpers/instabil';

// Marea finală S17: fiecare test lasă în raport un dosar complet.
// Testele sunt VERZI; incidentul instabil apare ca flaky.

const TITLU_NOU = 'Dosar: verific exportul lunar';

type DateBug = {
  titlu: string;
  incercare: number;
  asteptat: string;
  obtinut: string;
  cereri: CerereApi[];
};

// Bug report-ul, ca text simplu: îl citește oricine, fără unelte
const raportDeBug = (bug: DateBug): string => {
  const cereri =
    bug.cereri.length > 0
      ? bug.cereri.map(
          (c) => `  ${c.metoda} ${c.url} → ${c.status ?? c.eroare}`,
        )
      : ['  (nicio cerere înregistrată în această încercare)'];
  return [
    `Titlu: ${bug.titlu}`,
    `Încercarea: ${bug.incercare} (0 = prima rulare)`,
    `Așteptat: ${bug.asteptat}`,
    `Obținut: ${bug.obtinut}`,
    'Cereri observate:',
    ...cereri,
  ].join('\n');
};

type Defect = '500' | '503' | 'abort';

const DEFECTE: Defect[] = ['500', '503', 'abort'];

const DESCRIERE: Record<Defect, string> = {
  '500': 'serverul răspunde 500',
  '503': 'serverul răspunde 503',
  abort: 'serverul nu răspunde (abort)',
};

// Un singur loc care știe cum „cade” serverul
async function cuDefect(route: Route, defect: Defect): Promise<void> {
  if (defect === 'abort') {
    await route.abort('internetdisconnected');
    return;
  }
  await route.fulfill({
    status: Number(defect),
    body: `Eroare simulată ${defect}`,
  });
}

test.describe('Dosarul de incident', { tag: '@dosar' }, () => {
  test.describe('fluxul de adăugare', () => {
    test.use({ taskuriInitiale: [TASKURI_SIMULATE, { scope: 'test' }] });

    test('dosar · adăugarea unui task, pas cu pas', async (
      { page, tracker, cereriPost, dovezi },
      testInfo,
    ) => {
      await test.step('Verific lista de pornire', async () => {
        await expect(tracker.rows, 'lista simulată are 3 task-uri')
          .toHaveCount(3);
      });

      await test.step('Adaug un task cu prioritate ridicată', async () => {
        await tracker.addTask(TITLU_NOU, 'high');
        await expect(
          tracker.taskRow(TITLU_NOU),
          'rândul nou are insigna „Ridicată”',
        ).toContainText('Ridicată');
      });

      await test.step('Verific cererea POST', async () => {
        await expect
          .poll(() => cereriPost.length, {
            message: 'aplicația a trimis exact un POST',
          })
          .toBe(1);
        expect(cereriPost[0], 'corpul POST are titlul și prioritatea')
          .toMatchObject({ title: TITLU_NOU, priority: 'high' });
      });

      await test.step('Atașez dovezile dosarului', async () => {
        await testInfo.attach('dosar-ecran.png', {
          body: await page.screenshot(),
          contentType: 'image/png',
        });
        await testInfo.attach('dosar-cereri.json', {
          body: JSON.stringify(dovezi, null, 2),
          contentType: 'application/json',
        });
      });
    });
  });

  test.describe('incidentul instabil', () => {
    test.describe.configure({ retries: 2 });

    test(
      'dosar · lista vine abia la reîncercare',
      {
        tag: '@flaky',
        annotation: {
          type: 'issue',
          description: 'Serverul răspunde uneori 500 la prima cerere',
        },
      },
      async ({ page, incarcare, dovezi }, testInfo) => {
        await test.step('Pornesc serverul instabil', async () => {
          await serverCareCadeOData(page, testInfo);
        });

        await test.step('Deschid pagina fără să aștept', async () => {
          await incarcare.open();
        });

        const tracker = new TaskTrackerPage(page);
        await test.step('Aștept cele 3 task-uri simulate', async () => {
          await expect(tracker.rows, 'lista vine de la serverul simulat')
            .toHaveCount(3, { timeout: 3_000 });
        });

        await test.step('Atașez raportul de bug', async () => {
          testInfo.annotations.push({
            type: 'incercare-reusita',
            description: `a trecut la încercarea ${testInfo.retry}`,
          });
          await testInfo.attach('raport-bug.txt', {
            body: raportDeBug({
              titlu: 'Lista de task-uri nu se încarcă la prima cerere',
              incercare: testInfo.retry,
              asteptat: 'lista apare din prima încercare',
              obtinut: 'prima încercare: 500, reîncercarea: 3 task-uri',
              cereri: dovezi,
            }),
            contentType: 'text/plain',
          });
        });
      },
    );
  });

  test.describe('matricea erorilor la listă', () => {
    for (const defect of DEFECTE) {
      test(`matrice · ${DESCRIERE[defect]}`, async (
        { page, incarcare, dovezi },
        testInfo,
      ) => {
        await test.step(`Pregătesc ruta: ${defect}`, async () => {
          await page.route(LISTA, async (route) => {
            await cuDefect(route, defect);
          });
        });

        await test.step('Deschid pagina fără să aștept', async () => {
          await incarcare.open();
        });

        await test.step('Verific mesajul de eroare', async () => {
          await expect(incarcare.loadError, 'utilizatorul vede eroarea')
            .toBeVisible();
          const tracker = new TaskTrackerPage(page);
          await expect(tracker.rows, 'lista rămâne goală').toHaveCount(0);
        });

        await test.step('Atașez dovezile cazului', async () => {
          await testInfo.attach(`matrice-${defect}-ecran.png`, {
            body: await page.screenshot(),
            contentType: 'image/png',
          });
          await testInfo.attach(`matrice-${defect}-cereri.json`, {
            body: JSON.stringify(dovezi, null, 2),
            contentType: 'application/json',
          });
        });
      });
    }
  });
});
