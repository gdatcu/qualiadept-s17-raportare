import { type Page, type Locator } from '@playwright/test';

export class RaportPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly total: Locator;
  readonly done: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Raport task-uri' });
    this.total = page.getByText(/^Total: /);
    this.done = page.getByText(/^Finalizate: /);
  }

  async close() {
    await this.page.close();
  }
}
