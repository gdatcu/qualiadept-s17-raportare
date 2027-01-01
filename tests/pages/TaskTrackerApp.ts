import { type Page, type Locator } from '@playwright/test';
import { TaskTrackerPage } from './TaskTrackerPage';
import { RaportPage } from './RaportPage';
import { GhidRapid } from './GhidRapid';

export class TaskTrackerApp extends TaskTrackerPage {
  readonly reportLink: Locator;
  readonly ghid: GhidRapid;

  constructor(page: Page) {
    super(page);
    this.reportLink = page.getByRole('link', { name: 'Raport' });
    this.ghid = new GhidRapid(page);
  }

  async openReport(): Promise<RaportPage> {
    const popupPromise = this.page.waitForEvent('popup');
    await this.reportLink.click();
    const popup = await popupPromise;
    await popup.waitForLoadState();
    return new RaportPage(popup);
  }
}
