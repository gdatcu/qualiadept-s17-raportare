// QA Task Tracker v1.3 (S15) – autentificare demo, doar în browser.
// Sesiunea stă în localStorage („tt-session”) ȘI într-un cookie („tt_session”), ca un login real:
// storageState din Playwright le salvează pe amândouă și le poate reîncărca în alt test.
(function () {
    const CONT_DEMO = { email: 'qa@qualiadept.eu', parola: 'Playwright2026!' };
    const CHEIE = 'tt-session';
    const COOKIE = 'tt_session';
    const DURATA_ORE = 8;

    const citesteCookie = () => {
        const gasit = document.cookie.split('; ').find((c) => c.startsWith(COOKIE + '='));
        return gasit ? decodeURIComponent(gasit.slice(COOKIE.length + 1)) : null;
    };

    const citesteSesiunea = () => {
        try {
            const sesiune = JSON.parse(window.localStorage.getItem(CHEIE) || 'null');
            if (!sesiune || typeof sesiune.token !== 'string' || typeof sesiune.email !== 'string') return null;
            if (Date.now() > sesiune.expiresAt) return null;
            return sesiune;
        } catch {
            return null;
        }
    };

    // Valid doar dacă tokenul din localStorage coincide cu cel din cookie
    const sesiuneValida = () => {
        const sesiune = citesteSesiunea();
        return Boolean(sesiune) && citesteCookie() === sesiune.token;
    };

    const autentifica = (email, parola) => {
        if (email !== CONT_DEMO.email || parola !== CONT_DEMO.parola) return false;
        const token = 'tt-' + Math.random().toString(36).slice(2) + Date.now().toString(36);
        const createdAt = Date.now();
        const sesiune = { email, token, createdAt, expiresAt: createdAt + DURATA_ORE * 3600 * 1000 };
        window.localStorage.setItem(CHEIE, JSON.stringify(sesiune));
        document.cookie = COOKIE + '=' + encodeURIComponent(token) + '; path=/; max-age=' + DURATA_ORE * 3600 + '; SameSite=Lax';
        return true;
    };

    const deconecteaza = () => {
        window.localStorage.removeItem(CHEIE);
        document.cookie = COOKIE + '=; path=/; max-age=0; SameSite=Lax';
    };

    window.TaskTrackerAuth = { autentifica, citesteSesiunea, sesiuneValida, deconecteaza };
})();
