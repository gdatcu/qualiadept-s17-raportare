import { type Page, type Locator } from '@playwright/test';

export type Priority = 'low' | 'medium' | 'high';

export class TaskTrackerPage {
  readonly page: Page;
  readonly taskInput: Locator;
  readonly prioritySelect: Locator;
  readonly saveButton: Locator;
  readonly errorMessage: Locator;
  readonly rows: Locator;
  readonly spinner: Locator;
  readonly promoDismiss: Locator;

  constructor(page: Page) {
    this.page = page;
    this.taskInput = page.getByPlaceholder('ex: Testare validare login...');
    this.prioritySelect = page.getByLabel('Prioritate', { exact: true });
    this.saveButton = page.getByRole('button', { name: 'Salvează', exact: true });
    this.errorMessage = page.getByText('Numele task-ului nu poate fi gol!');
    this.rows = page.getByRole('listitem');
    this.spinner = page.getByText('Se încarcă datele de la server...');
    this.promoDismiss = page.getByRole('button', { name: 'Nu, mulțumesc' });
  }

  async goto() {
    await this.page.addLocatorHandler(this.promoDismiss, async (buton) => {
      await buton.click();
    });
    await this.page.goto('/');
    await this.spinner.waitFor({ state: 'hidden' });
  }

  async addTask(name: string, priority: Priority = 'medium') {
    await this.taskInput.fill(name);
    await this.prioritySelect.selectOption(priority);
    await this.saveButton.click();
  }

  taskRow(name: string): Locator {
    return this.rows.filter({ hasText: name });
  }

  taskTitle(name: string): Locator {
    return this.taskRow(name).getByText(name);
  }

  async completeTask(name: string) {
    await this.taskRow(name).getByRole('checkbox').check();
  }

  async deleteTask(name: string) {
    await this.taskRow(name).getByRole('button', { name: 'Șterge' }).click();
  }
}
