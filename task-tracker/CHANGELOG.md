# Task Tracker – CHANGELOG

## v1.4 (ianuarie 2027, înainte de Sesiunea 16 – API Mocking)
- **Bug reparat TT-64:** titlul unui task (venit de la server la GET sau din răspunsul la POST) intra în pagină prin
  `innerHTML` fără escapare: un titlu ca `<b>Important</b>` apărea îngroșat, iar ghilimelele (`"`) rupeau `aria-label`
  („Finalizat: …”), deci `getByRole('checkbox', { name })` nu mai găsea rândul. Acum titlul, prioritatea și id-ul trec prin
  `escapeazaHtml()` și se afișează exact ca text. Bug-ul a fost găsit simulând răspunsul serverului cu `page.route` (S16).

### Neschimbat (intenționat)
- Doar `app.js` s-a schimbat. **index.html (inclusiv `data-app-version="1.2"`), style.css, ghid.html, raport.html,
  login.html, cont.html și auth.js sunt identice cu v1.3.** Pentru titlurile obișnuite (fără `& < > " '`) HTML-ul
  generat este identic cu v1.3, deci temele M10–M16 rămân valide.
- Neschimbat și comportamentul la erori: TT-61 (Salvează rămâne dezactivat după un POST eșuat), lista goală fără mesaj,
  un POST cu alt status decât 201 nu desenează nimic și nu afișează nimic.

## v1.3 (decembrie 2026, Sesiunea 15 – Global Setup & Authentication State)
- Pagina nouă **login.html**: titlul „Autentificare – QA Task Tracker”, h2 „Autentificare”, câmpurile cu etichetă
  „Email” (`login-email`) și „Parolă” (`login-password`), butonul „Autentificare” (`login-btn`) și mesajul de eroare
  „Email sau parolă greșită.” (`login-error`, `role="alert"`). Cont demo afișat pe pagină: `qa@qualiadept.eu` / `Playwright2026!`.
  Verificarea durează ~1,2 s (simulează serverul), ca să se vadă câștigul unui login făcut o singură dată.
- Pagina nouă protejată **cont.html**: h2 „Contul meu”, `account-email`, `session-created`, linkul „Înapoi la Task Tracker”
  și butonul „Deconectare” (`logout-btn`). Fără sesiune validă te trimite la `login.html?next=cont.html`.
- Fișierul nou **auth.js**: sesiunea stă în `localStorage` (`tt-session`) și într-un cookie (`tt_session`), cu același token;
  e validă doar dacă cele două coincid. Expiră după 8 ore. `storageState` din Playwright le salvează pe amândouă.
- Login-ul nu încarcă `app.js`: fără pop-up Chaos pe login.html și cont.html.

### Neschimbat (intenționat)
- **index.html, app.js, style.css, ghid.html și raport.html sunt identice cu v1.2.** Nu există niciun link nou în pagina
  principală, deci temele M10–M14 (link-ul Raport, cele 2 h2, cele 5 listitem, banner-ul) rămân valide.
  La login se ajunge direct, cu `page.goto('/login.html')`.

## v1.2 (decembrie 2026, Sesiunea 12 – Web-First Assertions)
- Link **Raport** (`data-testid="report-link"`) în secțiunea listei, deasupra spinner-ului. Se deschide într-un **tab nou**
  (`target="_blank"`) la `raport.html?total=N&finalizate=M`; adresa se actualizează la fiecare schimbare a listei
  (MutationObserver pe `#task-list`).
- Pagina nouă **raport.html**: titlul „Raport – QA Task Tracker”, h2 „Raport task-uri”, `report-total` („Total: N”),
  `report-done` („Finalizate: M”). Nu încarcă `app.js` (fără pop-up Chaos).
- **Ghidul rapid** într-un iframe same-origin (`<iframe title="Ghid rapid" data-testid="help-frame" src="ghid.html">`),
  într-un card nou sub listă, **fără h2** (numărul de titluri h2 din pagină rămâne 2).
- Pagina nouă **ghid.html**: h1 „Ghid rapid”, două paragrafe, butonul „Am înțeles” (`help-ack-btn`) și mesajul
  „Ghid citit ✓” (`help-status`, `role="status"`, ascuns cu `hidden` până la click; după click butonul devine dezactivat).
- `data-app-version="1.2"` pe `<body>` și `<meta name="app-version" content="1.2">`.

### Neschimbat (intenționat)
- Banner-ul (`header.navbar`) are același conținut: aria snapshot-ul din S11 rămâne valid.
- În pagina principală: 5 `listitem`, 2 titluri h2, butoanele și textele din v1.1. Elementele din iframe nu intră în
  `page.getByRole(...)`.
- Cele două `alert()` native (eroare la salvare / la ștergere) și bug-urile TT-58 (hover pe Șterge) și TT-61
  („Salvează” rămâne dezactivat după o eroare de rețea, deși câmpul are text) – folosite în S12.
- Niciun `confirm()` nou: Playwright închide automat dialogurile netratate, iar un confirm pe „Șterge” ar strica tema M11.

## v1.1 (noiembrie 2026, Sesiunea 10)
- Prioritate (`select-task-priority`), checkbox de finalizare (`checkbox-task-${id}`), `priority-${id}`.
