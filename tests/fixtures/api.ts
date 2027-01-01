import { test as baza, expect } from './tracker';
import { ListLoad } from '../pages/ListLoad';
import { LISTA, TODOS, type TaskApi } from '../api/date';

export type CererePost = Record<string, unknown>;

type ApiOptiuni = { taskuriInitiale: TaskApi[] | undefined };
type ApiFixtures = { incarcare: ListLoad; cereriPost: CererePost[] };

export const test = baza.extend<ApiOptiuni & ApiFixtures>({
  // Lista „trimisă de server”. undefined = serverul real
  taskuriInitiale: [undefined, { option: true }],

  // Ruta listei se pune pe pagină ÎNAINTE ca tracker să navigheze
  page: async ({ page, taskuriInitiale }, use) => {
    if (taskuriInitiale !== undefined) {
      await page.route(LISTA, async (route) => {
        await route.fulfill({ json: taskuriInitiale });
      });
    }
    await use(page);
  },

  incarcare: async ({ page }, use) => {
    await use(new ListLoad(page));
  },

  // Spion + server simulat pentru POST: reține corpul, răspunde 201
  cereriPost: async ({ page }, use) => {
    const cereri: CererePost[] = [];
    await page.route(TODOS, async (route) => {
      if (route.request().method() !== 'POST') {
        await route.fallback();
        return;
      }
      const corp = route.request().postDataJSON() as CererePost;
      cereri.push(corp);
      await route.fulfill({ status: 201, json: { ...corp, id: 201 } });
    });
    await use(cereri);
  },
});

export { expect };
