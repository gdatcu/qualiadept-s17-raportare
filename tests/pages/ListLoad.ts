import { type Page, type Locator } from '@playwright/test';

// Starea încărcării listei (S16): spinner-ul devine mesaj de eroare
export class ListLoad {
  readonly page: Page;
  readonly status: Locator;
  readonly loadError: Locator;
  readonly promoDismiss: Locator;

  constructor(page: Page) {
    this.page = page;
    this.status = page.getByTestId('loading-spinner');
    this.loadError = page.getByText('Eroare la aducerea datelor!', {
      exact: true,
    });
    this.promoDismiss = page.getByRole('button', { name: 'Nu, mulțumesc' });
  }

  // Deschide pagina FĂRĂ să aștepte lista (erori, cereri „în aer").
  // Nu o folosi în același test cu tracker.goto().
  async open() {
    await this.page.addLocatorHandler(this.promoDismiss, async (buton) => {
      await buton.click();
    });
    await this.page.goto('/');
  }
}
