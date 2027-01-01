import { type Page, type Locator, type FrameLocator } from '@playwright/test';

export class GhidRapid {
  readonly frame: FrameLocator;
  readonly heading: Locator;
  readonly ackButton: Locator;
  readonly status: Locator;

  constructor(page: Page) {
    this.frame = page.getByTitle('Ghid rapid').contentFrame();
    this.heading = this.frame.getByRole('heading', { name: 'Ghid rapid' });
    this.ackButton = this.frame.getByRole('button', { name: 'Am înțeles' });
    this.status = this.frame.getByRole('status');
  }

  async acknowledge() {
    await this.ackButton.click();
  }
}
