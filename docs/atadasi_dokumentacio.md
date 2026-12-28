# Átadási dokumentáció – SecAudit Weboldal-biztonsági és Uptime Monitoring Portál

| Dokumentum tulajdonság | Érték |
| :--- | :--- |
| **Projekt neve** | SecAudit – Weboldal-biztonsági és Uptime Monitoring Portál |
| **Verzió** | 2.0.0 (`v1.0` alkalmazás + `v2.0` dokumentáció, CI és QA finomítás) |
| **Készítette (Lead-Dev & QA)** | Lénárt Gábor (`gaborlenart83`) |
| **Átadás dátuma** | 2026. december |
| **Forráskód-tárhely** | `https://github.com/gaborlenart83/secaudit-monitoring-portal` |
| **Állapot** | Átadásra kész (43/43 Jest PASS, 93,12% coverage, zöld GitHub Actions CI) |

---

## 1. Az átadási csomag tartalma és vezetői összefoglaló

A **SecAudit** egy konténerizált, háromrétegű webalkalmazás, amely kiváltja a webüzemeltetéssel foglalkozó kisvállalkozások kézi, táblázatos weboldal-nyilvántartását. A rendszer böngészőből, telepítés nélkül biztosít egykattintásos elérhetőségi és passzív biztonsági ellenőrzést (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`), közérthető `0–100` pontos (`A–F`) minősítést, automatikus incidensnaplózást, többszintű `SSRF`-védelmet és adminisztrátori moderációt.

### 1.1. Átadott összetevők leltára

| Összetevő | Hely a repóban / Elérés | Rövid tartalom |
| :--- | :--- | :--- |
| **Forráskód (Frontend)** | `frontend/` (`React 18`, `Vite`, `Bootstrap 5`, `Axios`) | Reszponzív magyar nyelvű SPA felhasználói felület (`port 3000`). |
| **Forráskód (Backend)** | `backend/` (`Node.js 20`, `Express`, `Prisma`, `JWT`, `bcrypt`) | REST API, passzív scanner, `securityScorer.js`, `urlValidator.js` (`port 5000`). |
| **Adatbázis-séma** | `backend/prisma/schema.prisma` (`MySQL 8.0`) | 3NF adatmodell (`USER`, `MONITORED_SITE`, `SECURITY_SCAN`, `INCIDENT_LOG`), `onDelete: Cascade`. |
| **Konténerizáció** | `docker-compose.yml` és `Dockerfile`-ok | Egyparancsos többkonténeres indítás (`frontend`, `backend`, `db`). |
| **Automatizált tesztek és CI** | `backend/tests/`, `.github/workflows/ci.yml` | 43 `Jest` egységteszt (93,12% Stmts / 97,91% Lines), automatikus CI minden PR-nél. |
| **Interaktív API dok.** | `http://<szerver-ip>:5000/api-docs` | Beépített `Swagger UI` (OpenAPI) végpont-specifikáció és tesztelő felület. |
| **Követelményspecifikáció** | `docs/kovetelmeny_specifikacio.md` | Megrendelői igények, üzleti folyamatok, `KÖV-01`–`KÖV-10`, `NFK-01`–`NFK-06`, riportok. |
| **Funkcionális specifikáció** | `docs/funkcionalis_specifikacio.md` | Végfelhasználói működés, UML Use-Case diagram, `UC-01`–`UC-06`, képernyőtervek, mátrix. |
| **Rendszerterv** | `docs/rendszerterv.md` | Architektúra, ER-diagram, API-k, pontozó algoritmus, HITL napló, telepítési és karbantartási terv. |
| **Tesztjegyzőkönyv** | `docs/tesztjegyzokonyv.md` | `TC-01`–`TC-14`, `NFT-01`–`NFT-05`, `Jest`/CI mérési jegyzőkönyv és QA lezárás. |
| **Átadási dokumentáció** | `docs/atadasi_dokumentacio.md` | Jelen felhasználói kézikönyv, üzemeltetői útmutató és átvételi záradék. |

---

## 2. Felhasználói kézikönyv (Kezelési útmutató)

A SecAudit használatához kizárólag egy modern böngésző (Google Chrome, Mozilla Firefox, Microsoft Edge vagy Safari) szükséges. A felület teljes egészében magyar nyelvű, és automatikusan alkalmazkodik asztali, laptop és mobil kijelzőkhöz.

### 2.1. Regisztráció és bejelentkezés (Vendég)
1. Nyisd meg a portál címét a böngészőben (`http://<szerver-ip>:3000`).
2. Új fiók létrehozásához válts a **Regisztráció** felületre (`/register`).
3. Add meg a neved, egy érvényes, még nem regisztrált e-mail címet, valamint egy **legalább 8 karakter hosszú** jelszót, majd kattints a regisztráció gombra.
4. A sikeres regisztráció után a **Bejelentkezés** képernyőn (`/login`) az e-mail címeddel és jelszavaddal léphetsz be.

### 2.2. Saját weboldalak felvétele és törlése (Regisztrált felhasználó)
1. Bejelentkezés után a **Felhasználói irányítópult (Dashboard)** töltődik be, amelyen a saját felügyelt weboldalaid listája látható.
2. **Új weboldal felvétele:** Az oldal tetején lévő űrlapon add meg a weboldal nevét (pl. *Céges Főoldal*) és a teljes, nyilvános `http://` vagy `https://` URL-jét (pl. `https://pelda.hu`), majd kattints a **Hozzáadás** gombra.
   * *Biztonsági szabály:* A rendszer biztonsági okból (SSRF-védelem) elutasítja a helyi és belső hálózati címeket (`localhost`, `127.0.0.1`, `192.168.x.x`, `10.x.x.x`, belső IPv6 címek), valamint a nem webes protokollokat (`ftp://`, `file://`).
3. **Weboldal törlése:** A lista sorában a **Törlés** gombra kattintva és a megerősítő ablakot elfogadva a weboldal véglegesen törlődik az összes korábbi mérésével és incidensével együtt.

### 2.3. Azonnali biztonsági vizsgálat (Scan) és eredmények értelmezése
1. Az irányítópulton vagy a weboldal részletező felületén kattints a **Vizsgálat indítása (Scan)** gombra.
2. A rendszer néhány másodpercen belül (legfeljebb 5 másodperces időkorláttal) passzívan lekérdezi a célweboldalt, és kiszámítja a `0–100` pontos biztonsági pontszámot, valamint az **A–F osztályzatot**:
   * **A (90–100 pont):** Kiváló beállítások és gyors válaszidő.
   * **B (75–89 pont):** Jó védelem, egy-két javítható biztonsági fejléc.
   * **C (60–74 pont):** Közepes állapot, több fontos fejléc hiányzik.
   * **D (40–59 pont):** Gyenge védelem (pl. hiányzó HTTPS vagy fejlécek).
   * **F (0–39 pont):** Kritikus állapot, vagy a weboldal nem elérhető / 5xx szerverhibát adott.
3. A **Részletek / Előzmények** nézeten időrendben visszanézheted az összes korábbi vizsgálatot, a HTTP státuszkódot, a válaszidőt (`ms`), valamint tételesen a négy vizsgált biztonsági elemet (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`).

### 2.4. Incidensek kezelése és feloldása
* Ha egy vizsgálat során a célweboldal nem válaszol vagy `5xx` szerverhibát ad, a rendszer automatikusan új **Nyitott** incidenst rögzít a weboldal részletező oldalán.
* Miután a webszerver hibáját elhárítottad (és opcionálisan egy új vizsgálattal meggyőződtél a helyreállásról), kattints az incidens melletti **Megoldva** gombra. Az incidens állapota lezártra vált, így a hibajegyek története átláthatóan visszakövethető marad.

### 2.5. Adminisztrátori műszerfal és moderáció (Adminisztrátor)
* `ADMIN` jogosultsággal a felső navigációs sávban megjelenik az **Admin** menüpont (`/admin`).
* A műszerfalon láthatók a rendszerszintű statisztikák és az összes regisztrált felhasználó által felvett weboldal listája.
* Szabálytalan, hibás vagy felesleges bejegyzés esetén az adminisztrátor a sor végén lévő **Törlés** gombbal (megerősítés után) moderációs joggal eltávolíthatja a weboldalt és a hozzá tartozó naplókat.

---

## 3. Gyakori hibajelzések és elhárításuk (Felhasználói GYIK)

| Megjelenő hibaüzenet / Jelenség | Ok | Megoldás |
| :--- | :--- | :--- |
| **A jelszó túl rövid (min. 8 karakter)** | Regisztrációnál 8 karakternél rövidebb jelszó lett megadva. | Adj meg legalább 8 karakter hosszú, erős jelszót. |
| **Hibás e-mail cím vagy jelszó** | Elgépelt belépési adat vagy még nem regisztrált e-mail cím. | Ellenőrizd az adatokat, vagy hozz létre új fiókot a Regisztráció oldalon. |
| **Tiltott / nem engedélyezett URL** | Helyi (`localhost`), privát IP-cím vagy nem `http://`/`https://` cím megadása. | Adj meg érvényes, nyilvánosan elérhető `http://` vagy `https://` címet. |
| **0 pont / F osztályzat és új incidens** | A célweboldal nem érhető el, 5 mp-en belül nem válaszolt, vagy 5xx szerverhibát adott. | Ellenőrizd a célweboldal szerverét, majd a hiba elhárítása után futtass új vizsgálatot és zárd le az incidenst. |
| **Hozzáférés megtagadva (`/admin`)** | A fiók `USER` szerepkörrel rendelkezik, nem `ADMIN`. | Az adminisztrátori felület csak `ADMIN` jogosultságú fiókkal érhető el. |