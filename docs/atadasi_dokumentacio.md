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
---

## 4. Üzemeltetői és telepítési kézikönyv

### 4.1. Infrastruktúra-igény és előfeltételek
* **Operációs rendszer:** Ubuntu 22.04 / 24.04 LTS (pl. Oracle Cloud Always Free VPS) vagy bármely `Docker`-kompatibilis Linux / macOS / Windows WSL2 rendszer.
* **Minimális erőforrás:** 1 vCPU, 1 GB RAM, 10 GB szabad lemezterület.
* **Előtelepített eszközök:** `Git`, `Docker Engine` (24+), `Docker Compose` v2 (`docker compose`).
* **Használt portok:** `3000` (Frontend), `5000` (Backend REST API és Swagger UI), `3306` (MySQL 8.0 – kizárólag belső Docker hálózaton ajánlott).

### 4.2. Telepítés és indítás lépésről lépésre

1. **Forráskód klónozása:**
   ```bash
   git clone [https://github.com/gaborlenart83/secaudit-monitoring-portal.git](https://github.com/gaborlenart83/secaudit-monitoring-portal.git)
   cd secaudit-monitoring-portal
   ```

2. **Környezeti változók beállítása (`.env`):**  
   A minta konfiguráció (`.env.example`) alapján hozd létre a `.env` fájlt erős jelszavakkal és egyedi `JWT_SECRET` kulccsal (a `.env` fájl a `.gitignore` miatt nem kerül verziókezelésbe):
   ```env
   MYSQL_ROOT_PASSWORD=<eros_root_jelszo>
   MYSQL_DATABASE=secaudit
   MYSQL_USER=secaudit_user
   MYSQL_PASSWORD=<eros_db_jelszo>
   DATABASE_URL="mysql://secaudit_user:<eros_db_jelszo>@db:3306/secaudit"
   JWT_SECRET=<hosszu_veletlenszeru_titkos_kulcs>
   PORT=5000
   ```

3. **Konténerek felépítése és indítása:**
   ```bash
   docker compose up -d --build
   ```

4. **Adatbázis-migrációk futtatása:**
   ```bash
   docker compose exec backend npx prisma migrate deploy
   ```

5. **Üzembe helyezés ellenőrzése (Smoke Test):**
   * Konténerek állapota: `docker compose ps` (mindhárom szolgáltatás futó állapotban).
   * Frontend: `http://<szerver-ip>:3000`
   * Backend Swagger UI: `http://<szerver-ip>:5000/api-docs`
   * Egységtesztek és lefedettség ellenőrzése:
     ```bash
     docker compose exec backend npm run test:coverage
     ```

### 4.3. Adminisztrátori szerepkör beállítása
Az új fiókok biztonsági okból alapértelmezetten `USER` szerepkörrel jönnek létre. Az első rendszergazdai fiók regisztrációja után a szerepkör az adatbázisban állítható `ADMIN` értékre:
```bash
docker compose exec db mysql -u secaudit_user -p secaudit \
  -e "UPDATE User SET role='ADMIN' WHERE email='admin@pelda.hu';"
```
*(A pontos táblanév a `schema.prisma` `@@map` beállításától függően `User` vagy `USER`; a változtatás után az adminisztrátornak újra be kell jelentkeznie az új `JWT` token igényléséhez.)*

### 4.4. Napi üzemeltetés, naplók, mentés és visszaállítás

* **Naplók megtekintése (hibakereséshez):**
  ```bash
  docker compose logs -f backend
  docker compose logs -f frontend
  docker compose logs -f db
  ```
* **Alkalmazás frissítése újabb `main` verzióra:**
  ```bash
  git pull origin main
  docker compose up -d --build
  docker compose exec backend npx prisma migrate deploy
  ```
* **Adatbázis biztonsági mentése (`mysqldump`):**
  ```bash
  docker compose exec db mysqldump -u secaudit_user -p secaudit > secaudit_backup_$(date +%F).sql
  ```
* **Adatbázis visszaállítása mentésből:**
  ```bash
  docker compose exec -T db mysql -u secaudit_user -p secaudit < secaudit_backup_YYYY-MM-DD.sql
  ```
* **Tűzfal és HTTPS ajánlás éles VPS-en:** A `3306`-os MySQL portot tűzfallal (`ufw` / OCI Security List) el kell zárni a nyilvános internet elől. Éles domain használata esetén javasolt `Nginx` reverse proxy és `Let's Encrypt` SSL/TLS tanúsítvány beállítása a `80`/`443` portokon.

---

## 5. Ismert korlátozások és `v2.0` továbbfejlesztési javaslatok

Az `1.0`-s átadás hatókörének megfelelően a rendszer szándékosan az alábbi korlátozásokkal működik, amelyek a következő fejlesztési mérföldkőben bővíthetők:

* **Kizárólag passzív vizsgálat:** Jogi és biztonsági okokból a rendszer nem végez port-szkennelést vagy aktív behatolásvizsgálatot.
* **Manuális vizsgálatindítás (`KÖV-08` – `v2.0`):** Az időzített (cron) háttérvizsgálat és az incidensekről küldött e-mailes riasztás a `v2.0` funkciólistában szerepel.
* **Weboldal-szerkesztés és szüneteltetés (`KÖV-09` – `v2.0`):** A meglévő `MONITORED_SITE.isActive` adatbázis-mező már elő van készítve a későbbi felületi szüneteltető és szerkesztő funkcióhoz; addig módosításhoz a weboldal törölhető és újra felvehető.
* **Felhasználók adminisztrátori kezelése (`KÖV-10` – `v2.0`):** Az admin felület jelenleg a globális statisztikákat és a weboldal-moderációt kezeli; a felhasználói fiókok listázása és felfüggesztése későbbi fejlesztési elem.

---

## 6. Átadás-átvételi záradék

A fejlesztői csapat igazolja, hogy a **SecAudit** rendszer forráskódja, konténerizált telepítő környezete, automatizált `Jest` egységteszt-készlete (`43/43 PASS`, `93,12%` lefedettség), `GitHub Actions` CI munkafolyamata és teljes RFT/AFP szabványú dokumentációs csomagja (`Kövspec`, `Funcspec`, `Rendszerterv`, `Tesztjegyzőkönyv`, `Átadási dokumentáció`) maradéktalanul elkészült és a `main` ágon elérhető.

| Szerepkör | Név | Dátum | Státusz |
| :--- | :--- | :--- | :--- |
| **Átadó (Vezető fejlesztő & QA)** | Lénárt Gábor | 2026. december | Ellenőrizve / Átadva |
| **Átvevő (Megrendelő / Oktató)** | ........................................ | 2026. .............. | Átvételre vár |