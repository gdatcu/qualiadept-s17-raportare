// Sesiunea 17 – Raportare & Debugging: teste care se explică singure în raport și în Trace Viewer.
// Completează TODO-urile 6–14. Șterge toate TODO-urile înainte de Submit!

// TODO 6: importă test și expect din '@playwright/test'

// Datele trimise în locul serverului la reîncercare (aceeași formă ca la jsonplaceholder)
const TASKURI_SIMULATE = [
  { userId: 1, id: 1, title: 'Task simulat: verificare login', completed: false },
  { userId: 1, id: 2, title: 'Task simulat: raport de bug', completed: false },
  { userId: 1, id: 3, title: 'Task simulat: test de regresie', completed: false },
];

// TODO 7: în test.beforeEach închide automat pop-up-ul promo (addLocatorHandler, butonul „Nu, mulțumesc”).
//         Fără goto aici: testul instabil își pune ruta înainte să deschidă pagina.

test('adăugarea unui task, pas cu pas', async ({ page }, testInfo) => {
  // TODO 8: împarte testul în 3 pași cu await test.step('...', async () => { ... }):
  //         deschide aplicația, adaugă un task cu prioritatea high, verifică task-ul nou
  // TODO 9: dă un mesaj verificărilor: expect(rand, 'task-ul nou apare în listă').toBeVisible()
  // TODO 10: atașează o captură de ecran la raport (testInfo.attach, contentType 'image/png')
});

test.describe('Lista – eroare temporară de server (flaky intenționat)', () => {
  // TODO 11: dă testelor din acest grup 2 reîncercări (test.describe.configure)

  // TODO 12: marchează testul cu tag-ul '@flaky' și o adnotare { type: 'issue', description: '...' }
  test('lista se încarcă după o eroare temporară', async ({ page }, testInfo) => {
    // TODO 13: la prima încercare (testInfo.retry === 0) lista primește 500, la reîncercare TASKURI_SIMULATE;
    //          deschide pagina și verifică cele 3 rânduri simulate
  });
});

// TODO 14: fără pauze fixe, pause(), .only, test.skip / test.fixme sau verificări „fotografie”
