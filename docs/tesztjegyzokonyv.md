# Tesztelési Jegyzőkönyv – SecAudit Monitoring Portál

| Dokumentum tulajdonság | Érték |
| :--- | :--- |
| **Verzió** | 1.0.0 |
| **Tesztelő** | Lénárt Gábor (Lead-Dev & QA) |
| **Tesztelés dátuma** | 2026-11-29 |
| **Tesztkörnyezet** | Oracle Cloud Ubuntu 24.04 VPS (Docker Compose), `http://92.5.47.41:3000` és `http://92.5.47.41:5000` |
| **Státusz** | Minden teszteset sikeres (PASS) |

---

## 1. Automatizált egységtesztek (Jest Unit Tests)

A kritikus üzleti és biztonsági modulok (`securityScorer.js`, `urlValidator.js`) automatizált egységtesztekkel lettek ellenőrizve (`npm test` / `docker compose exec backend npm test`):
- **Pontozási algoritmus (`calculateSecurityScore`):** 100 pontos indulás, HTTPS (-40), CSP (-20), HSTS (-15), X-Frame-Options (-15), lassú válaszidő >1000 ms (-10), valamint 5xx/timeout esetén 0 pont (`F`) ellenőrzése.
- **SSRF URL-validátor (`urlValidator.js`):** Érvényes `http://` és `https://` címek elfogadása; `localhost`, `127.0.0.1`, `0.0.0.0`, `192.168.*`, `10.*` és hibás protokollok elutasítása.
- **Eredmény:** Minden tesztkészlet **PASS** eredménnyel futott le.

---

## 2. Manuális és funkcionális tesztesetek (Rendszerteszt)

| ID | Funkció / Követelmény | Előfeltétel | Tesztlépések | Elvárt eredmény | Kapott eredmény | Státusz |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **TC-01** | Frontend és API elérhetőség | VPS fut (`docker compose ps` Up) | `http://92.5.47.41:3000` és `http://92.5.47.41:5000/api-docs` megnyitása böngészőben | Betölt a bejelentkező felület és a Swagger UI | Mindkét felület hibamentesen betöltött | PASS |
| **TC-02** | Sikeres regisztráció (KÖV-01) | Vendég felhasználó | Regisztráció fülön érvényes név, egyedi e-mail és legalább 6 karakteres jelszó megadása | `201 Created`, felhasználó mentése bcrypt hashel, JWT token kiadása | Fiók létrejött, beléptetés sikeres | PASS |
| **TC-03** | Túl rövid jelszó elutasítása | Vendég felhasználó | Regisztráció indítása 6 karakternél rövidebb jelszóval | Validációs hibaüzenet, regisztráció megakadályozása | Rendszer elutasította a rövid jelszót | PASS |
| **TC-04** | Hibás bejelentkezés (KÖV-01) | Létező fiók | Bejelentkezés kísérlete helytelen jelszóval (`POST /api/auth/login`) | `401 Unauthorized` és hibaüzenet a felületen | Hibaüzenet megjelent, belépés elutasítva | PASS |
| **TC-05** | Sikeres belépés (`USER`) | Seedelt `user@secaudit.hu` | Bejelentkezés érvényes adatokkal | Átirányítás a Dashboardra, JWT mentése, saját oldalak listázása | Dashboard betöltött, saját kártyák látszanak | PASS |
| **TC-06** | Védett végpont token nélkül | Kijelentkezett állapot | Közvetlen `GET /api/sites` hívás `Authorization` fejléc nélkül | `401 Unauthorized` válasz az `authMiddleware`-től | Kérés blokkolva (`401`) | PASS |
| **TC-07** | Új weboldal felvétele (KÖV-02) | Bejelentkezett `USER` | Dashboard űrlapon név és `https://example.com` felvétele (`POST /api/sites`) | Új kártya megjelenik a listában, rekord mentve a `MONITORED_SITE` táblába | Kártya azonnal megjelent | PASS |
| **TC-08** | SSRF védelem – localhost (Biztonság) | Bejelentkezett `USER` | `http://127.0.0.1:5000` vagy `http://localhost:3306` felvétele | `400 Bad Request`, `urlValidator.js` blokkolja a belső címet | Felvétel megtagadva hibaüzenettel | PASS |
| **TC-09** | SSRF védelem – privát hálózat | Bejelentkezett `USER` | `http://192.168.1.1` vagy `http://10.0.0.1` felvétele | `400 Bad Request`, privát IP-tartomány elutasítása | Felvétel megtagadva hibaüzenettel | PASS |
| **TC-10** | Azonnali biztonsági scan (UC-02) | Rögzített publikus URL | „Scan Now” gomb megnyomása (`POST /api/sites/:id/scan`) | HTTP lekérés lefut, státuszkód, válaszidő (ms), 0–100 pont és A–F jelvény frissül | Pontszám, jelvény és válaszidő megjelent | PASS |
| **TC-11** | Vizsgálati történet (UC-03) | Legalább 1 lefutott scan | Kattintás a kártyán a „Részletek” gombra (`GET /api/sites/:id/history`) | `SiteDetailsPage` táblázatban mutatja az időbélyeget, HSTS/CSP/X-Frame állapotot és jegyet | Előzmények és fejléc-állapotok pontosan látszanak | PASS |
| **TC-12** | Automatikus incidensgenerálás (KÖV-05) | F osztályzatú vagy elérhetetlen oldal | Scan futtatása hibás/nem elérhető vagy `F` értékelésű céloldalra | Új rekord jön létre az `INCIDENT_LOG` táblában (`isResolved = false`) | Incidens megjelent a részletek oldalon | PASS |
| **TC-13** | Incidens feloldása (UC-04) | Legalább 1 nyitott incidens | „Megoldva” gomb megnyomása (`PATCH /api/incidents/:id/resolve`) | Incidens állapota `isResolved = true`-ra vált és frissül a felületen | Incidens lezárva, frissítés után is megmarad | PASS |
| **TC-14** | Weboldal és kapcsolódó adatok törlése | Saját rögzített weboldal | „Törlés” gomb megnyomása (`DELETE /api/sites/:id`) | Weboldal törlődik, `onDelete: Cascade` miatt a scanek és incidensek is törlődnek | Kártya eltűnt, nincs árva adatbázis-rekord | PASS |
| **TC-15** | RBAC tiltás sima felhasználónak | Bejelentkezett `USER` | Közvetlen `GET /api/admin/overview` kérés `USER` tokennel | `403 Forbidden` válasz a `requireAdmin` middleware-től | Hozzáférés megtagadva (`403`), Admin menü rejtve | PASS |
| **TC-16** | Admin műszerfal és moderáció (UC-05) | Bejelentkezett `ADMIN` (`admin@secaudit.hu`) | Admin pult megnyitása, statisztikák ellenőrzése, teszt oldal törlése (`DELETE /api/admin/sites/:id`) | Összesített számlálók és minden felhasználó oldala látható, moderáció működik | Statisztikák és törlés hibamentesen lefutott | PASS |
## Tesztelési bizonyítékok (Képernyőképek)

### TC-01 – Frontend és API elérhetőség
![TC-01 Frontend és Swagger UI betöltése](screenshots/TC-01.png)

### TC-02 – Sikeres regisztráció (KÖV-01)
![TC-02 Sikeres regisztráció](screenshots/TC-02_Sikeres_regisztracio.png)

### TC-03 – Túl rövid jelszó elutasítása
![TC-03 Rövid jelszó validációs hibaüzenet](screenshots/TC-03_Nem_megfelelo_jelszo.png)

### TC-04 – Hibás bejelentkezés (KÖV-01)
![TC-04 Hibás bejelentkezés 401 hibaüzenet](screenshots/TC-04_Bejelentkezes_helytelen_jelszoval.png)

### TC-05 – Sikeres belépés (USER)
![TC-05 Sikeres belépés és Dashboard](screenshots/TC-05_Sikeres_belepes.png)

### TC-06 – Védett végpont token nélkül
![TC-06 Védett végpont token nélkül 401 Unauthorized](screenshots/TC-06_401_unauthorized_sites.png)

### TC-07 – Új weboldal felvétele (KÖV-02)
![TC-07 Új weboldal felvétele](screenshots/TC-07_Weboldal_felveve.png)

### TC-08 – SSRF védelem – localhost (Biztonság)
![TC-08 SSRF védelem localhost blokkolása](screenshots/TC-08_localhost_biztonsag.png)
![TC-08 SSRF védelem Tiltott cím blokkolása](screenshots/TC-08_Tiltott_cim.png)

### TC-09 – SSRF védelem – privát hálózat
![TC-09 SSRF védelem privát IP blokkolása](screenshots/TC-09_Tiltott_cim.png)
![TC-09 SSRF védelem privát IP blokkolása](screenshots/TC-09_Tiltott_cim2.png)

### TC-10 – Azonnali biztonsági scan (UC-02)
![TC-10 Azonnali biztonsági scan előtt](screenshots/TC-10_Jelveny_nincs.png)
![TC-10 Azonnali biztonsági scan eredmény](screenshots/TC-10_Jelveny_megjelent.png)

### TC-11 – Vizsgálati történet (UC-03)
![TC-11 Vizsgálati történet és fejléc részletek](screenshots/TC-11_Meres_megtortent.png)

### TC-12 – Automatikus incidensgenerálás (KÖV-05)
![TC-12 Automatikus incidensgenerálás](screenshots/TC-12_Elerhetetlen_oldal.png)

### TC-13 – Incidens feloldása (UC-04)
![TC-13 Incidens Nincs Megoldva](screenshots/TC-13_Nincs_megoldva.png)
![TC-13 Incidens feloldása Megoldva státuszra](screenshots/TC-13_Megoldva.png)

### TC-14 – Weboldal és kapcsolódó adatok törlése
![TC-14 Weboldal és kapcsolódó adatok](screenshots/TC-14_Nincs_torolve.png)
![TC-14 Weboldal és kapcsolódó adatok törlése](screenshots/TC-14_Torolve.png)

### TC-15 – RBAC tiltás sima felhasználónak
![TC-15 Admin végpont tiltása 403 Forbidden](screenshots/TC-15_Forbidden.png)

### TC-16 – Admin műszerfal és moderáció (UC-05)
![TC-16 Admin főoldal](screenshots/TC-16_Admin_fooldal.png)
![TC-16 Admin műszerfal és moderáció](screenshots/TC-16_Admin_muszerfal.png)
![TC-16 Admin muszerfal torles frissites utan](screenshots/TC-16_Admin_muszerfal_torles_frissites_utan.png)
