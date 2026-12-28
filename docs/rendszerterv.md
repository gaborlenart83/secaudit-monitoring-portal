# Rendszerterv – SecAudit Weboldal-biztonsági és Uptime Monitoring Portál

**Verzió:** 2.0.0  
**Készítette:** Fejlesztői és rendszerszervezői csapat  
**Dátum:** 2026. december  

---

## 1. A rendszer célja

A **SecAudit** rendszer célja egy könnyen üzemeltethető, platformfüggetlen, háromrétegű webes alkalmazás műszaki megvalósítása, amely kiváltja a megrendelő kézi, táblázatos weboldal-nyilvántartását és manuális biztonsági ellenőrzéseit.

A megvalósítás központi műszaki célkitűzései az **1.0-s kiadásban**:
* **Konténerizált, platformfüggetlen architektúra:** A kliensoldal (`React 18` + `Bootstrap 5`), a szerveroldali REST API (`Node.js` + `Express`) és a relációs adatbázis (`MySQL 8` + `Prisma ORM`) `Docker Compose` segítségével Linux alapú szerverkörnyezetben (Oracle Cloud Infrastructure VPS) és helyi fejlesztői gépeken egyaránt reprodukálható módon futtatható.
* **Passzív biztonsági és elérhetőségi vizsgáló motor:** A backend szerveroldali HTTP/HTTPS kéréssel (legfeljebb 5 másodperces időkorláttal) méri a célweboldal elérhetőségét, válaszidejét és biztonsági fejléceit (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`), majd determinisztikus pontozó modullal (`securityScorer.js`) 0–100 pontos értékelést és A–F osztályzatot állít elő.
* **Szigorú védelmi mechanizmusok:** `bcrypt` jelszó-hashelés, `JWT` (JSON Web Token) alapú állapotmentes hitelesítés, szerepkör- és tulajdonos-alapú jogosultság-ellenőrzés (`RBAC`), valamint többszintű `SSRF`-szűrés (`urlValidator.js`) a helyi és privát IPv4/IPv6 címek tiltására.
* **Automatizált minőségbiztosítás:** A kritikus üzleti logika (`securityScorer.js`, `urlValidator.js`) `Jest` egységtesztekkel (≥ 90% lefedettséggel) és minden Pull Requestnél automatikusan lefutó `GitHub Actions` CI munkafolyamattal biztosított.

**Nem célok az 1.0-s kiadásban:** A rendszer nem végez aktív sérülékenység-vizsgálatot vagy port-szkennelést. Az időzített háttér-ellenőrzés és e-mail riasztás (`KÖV-08`), a weboldalak utólagos szerkesztése/szüneteltetése (`KÖV-09`), valamint a felhasználók adminisztrátori kezelése (`KÖV-10`) a későbbi `v2.0` fejlesztési iteráció részei.

---

## 2. Projektterv

### 2.1. Projekt szerepkörök és felelősségek

A projekt megvalósítása agilis, iteratív módszertannal (Kanban tábla, `GitHub Projects`, mérföldkövek és atomi Pull Requestek alkalmazásával) történik. A fejlesztés során ellátott szerepkörök és felelősségi körök az alábbiak:

| Szerepkör | Felelősségi kör és fő feladatok |
| :--- | :--- |
| **Projektvezető / Scrum Master** | Ütemterv, mérföldkövek (`v1.0`, `v2.0`) és Kanban tábla karbantartása, Issue-k bontása, verziókezelési és Pull Request szabályok betartatása. |
| **Rendszerszervező / Elemző** | Követelményspecifikáció, Funkcionális specifikáció és Rendszerterv elkészítése, az üzleti igények leképezése műszaki és adatbázis-tervekre. |
| **Backend & Adatbázis fejlesztő** | `Node.js`/`Express` REST API, `Prisma` séma és `MySQL` migrációk, `JWT`/`bcrypt` hitelesítés, `securityScorer` és `urlValidator` (SSRF-védelem) implementálása. |
| **Frontend fejlesztő** | `React 18` + `Bootstrap 5` reszponzív, magyar nyelvű felhasználói felület, állapotkezelés, űrlapvalidáció, irányítópult, részletező és admin nézet megvalósítása. |
| **QA / Tesztelő és DevOps felelős** | `Jest` unit tesztek és lefedettségmérés, `GitHub Actions` CI pipeline üzemeltetése, `Docker Compose` konténerizáció, VPS telepítés és manuális tesztjegyzőkönyv készítése. |

### 2.2. Projekt ütemterv és mérföldkövek

| Mérföldkő / Fázis | Időszak | Fő elvégzett feladatok és kimenetek | Állapot |
| :--- | :--- | :--- | :---: |
| **1. Tervezés és alapozás (`v1.0`)** | 2026. november 1–2. hét | Igényfelmérés, repó és GitHub Projects Kanban beállítása, kezdeti Követelményspecifikáció, Funkcionális specifikáció és Rendszerterv elkészítése. | Kész |
| **2. Backend és adatbázis fejlesztés (`v1.0`)** | 2026. november 2–3. hét | `MySQL` + `Prisma` séma (`User`, `Website`, `SecurityScan`, `Incident`), hitelesítés (`JWT`, `bcrypt`), weboldal CRUD, scanner motor, `SSRF`-szűrő, admin végpontok. | Kész |
| **3. Frontend és konténerizáció (`v1.0`)** | 2026. november 3–4. hét | `React 18` + `Bootstrap 5` felületek elkészítése, `Docker Compose` összeállítás, éles/demó telepítés OCI VPS-re, kezdeti tesztelés. | Kész |
| **4. Dokumentáció, CI és QA finomítás (`v2.0`)** | 2026. december – 2027. jan. 3. | `GitHub Actions` CI bevezetése, `Jest` lefedettség növelése 93,12%-ra (43 teszt), RFT-szabványú Kövspec, Funcspec, Rendszerterv, tesztjegyzőkönyv és átadási dokumentáció véglegesítése. | Folyamatban |

### 2.3. Fejlesztési és verziókezelési munkafolyamat

* **Branch-stratégia:** A `main` ág mindig stabil, működő állapotot tartalmaz. Minden új funkció, javítás vagy dokumentációs egység külön dedikált munkaágon készül (`1 Issue = 1 Branch = 1 Pull Request`).
* **Atomi commitok:** Minden commit egyetlen logikai változtatást foglal össze, `Conventional Commits` konvencióval (pl. `feat(...)`, `fix(...)`, `test(...)`, `ci:`, `docs(...)`).
* **Automatizált ellenőrzés (CI):** Minden Pull Request megnyitásakor és frissítésekor automatikusan lefut a `GitHub Actions` munkafolyamat (`npm run test:coverage`); kód vagy dokumentáció csak zöld ellenőrzés után kerülhet beolvasztásra (`Merge`) a `main` ágba.

---

## 3. Üzleti folyamatok modellje (rendszerszintű leképezés)

A követelményspecifikációban és a funkcionális specifikációban meghatározott üzleti folyamatok a SecAudit rendszerben az alábbi kliens–szerver–adatbázis adatfolyamokra képeződnek le:

* **Hitelesítési folyamat (`UC-01`):** A `React` kliens elküldi a regisztrációs vagy bejelentkezési adatokat a backend hitelesítő végpontjának => a backend ellenőrzi az e-mail formátumot és a legalább 8 karakteres jelszót => regisztrációnál `bcrypt` hash-sel rögzíti a felhasználót a `MySQL` adatbázisban, bejelentkezésnél `JWT` tokent állít ki a szerepkör (`USER` / `ADMIN`) megjelölésével.
* **Weboldal-kezelési folyamat (`UC-06`):** A kliens `Authorization: Bearer <token>` fejléccel küldi a kérést => a hitelesítési middleware azonosítja a felhasználót => új weboldal felvételekor az `urlValidator.js` kiszűri a tiltott protokollokat és belső/privát IPv4/IPv6 címeket (`SSRF`-védelem) => a `Prisma ORM` elmenti vagy kaszkádoltan törli a rekordot.
* **Biztonsági vizsgálati és incidensfolyamat (`UC-02`, `UC-03`, `UC-04`):** A felhasználó vizsgálatot indít => a backend újrafuttatja az URL-ellenőrzést, majd max. 5 mp-es időkorláttal HTTP/HTTPS kérést indít a célweboldalra => a `securityScorer.js` kiszámítja a 0–100 pontszámot és A–F osztályzatot => a mérés a `SecurityScan` táblába kerül => elérhetetlenség vagy 5xx válasz esetén automatikusan új `OPEN` rekord keletkezik az `Incident` táblában, amelyet a felhasználó később `RESOLVED` állapotba zárhat `resolvedAt` időbélyeggel.
* **Adminisztrátori moderációs folyamat (`UC-05`):** A szerepkör-ellenőrző middleware kizárólag `ADMIN` jogosultsággal engedi tovább a kéréseket => a backend aggregált statisztikákat és teljes weboldallistát ad vissza => moderációs törléskor a weboldal az összes kapcsolódó `SecurityScan` és `Incident` rekorddal együtt törlődik.

```mermaid
flowchart LR
    Kliens["React 18 + Bootstrap 5<br/>(Böngésző)"]
    API["Node.js + Express REST API<br/>(JWT + RBAC + SSRF + Scorer)"]
    DB[("MySQL 8 + Prisma ORM<br/>(User, Website, Scan, Incident)")]
    Cel["Külső célweboldal<br/>(Nyilvános HTTP/HTTPS)"]

    Kliens -- "JSON / HTTPS + JWT" --> API
    API -- "SQL / Prisma lekérdezések" --> DB
    API -- "Passzív HTTP/HTTPS kérés (max. 5s)" --> Cel
    Cel -. "Státusz, válaszidő, fejlécek" .-> API
```

**Az ábra szöveges magyarázata:** A felhasználói műveletek kizárólag a böngészőben futó `React` kliensen keresztül, `JWT` tokennel hitelesített REST API-hívások formájában jutnak el a `Node.js/Express` szerverhez. A szerver végzi az üzleti logikát, a jogosultság-ellenőrzést, az `SSRF`-szűrést és a biztonsági pontozást, a perzisztens adatokat a `Prisma ORM`-en keresztül a `MySQL` adatbázisban tárolja, míg a külső célweboldalak felé kizárólag passzív, időkorlátos HTTP/HTTPS lekérdezést indít.

---

## 4. Követelmények műszaki összegzése

### 4.1. Funkcionális követelmények műszaki megfeleltetése (`v1.0`)

| ID | Követelmény | Műszaki megvalósítási elemek |
| :--- | :--- | :--- |
| **KÖV-01** | Regisztráció és bejelentkezés | `POST /api/auth/register`, `POST /api/auth/login`, `bcrypt` jelszó-hash, min. 8 karakteres validáció, `JWT` munkamenet. |
| **KÖV-02** | Saját weboldalak nyilvántartása | `GET/POST /api/websites`, `DELETE /api/websites/:id`, tulajdonosi jogosultság-ellenőrzés (`userId`), kaszkádolt törlés. |
| **KÖV-03** | URL-ellenőrzés és SSRF-védelem | `urlValidator.js` (`validateUrl`, `isBlockedIp`): protokoll-, `localhost`- és privát IPv4/IPv6 CIDR-tiltás felvételkor és vizsgálatkor. |
| **KÖV-04** | Azonnali biztonsági és elérhetőségi vizsgálat | `POST /api/websites/:id/scan`, 5000 ms timeout, `HTTPS`/`HSTS`/`CSP`/`X-Frame-Options` kiértékelés, `securityScorer.js` (0–100 pont, A–F). |
| **KÖV-05** | Automatikus incidensnyitás és feloldás | `Incident` tábla, automatikus `OPEN` rekord 0 vagy >= 500 státuszkódnál, lezárás `PATCH /api/incidents/:id/resolve` végponttal. |
| **KÖV-06** | Vizsgálati előzmények megtekintése | `GET /api/websites/:id/scans` (és részletező végpont), időrendi (`createdAt DESC`) listázás a fejléc-státuszokkal együtt. |
| **KÖV-07** | Admin műszerfal és moderáció | `requireAdmin` middleware, `GET /api/admin/stats`, `GET /api/admin/websites`, `DELETE /api/admin/websites/:id`. |

### 4.2. Nemfunkcionális követelmények és szabványok teljesülése (`v1.0`)

| ID | Követelmény | Műszaki garancia és ellenőrzési mód |
| :--- | :--- | :--- |
| **NFK-01** | Válaszidő (≤ 2 s) és vizsgálati timeout (≤ 5 s) | Indexelt `MySQL` kulcsok, aszinkron `Express` kezelők, explicit 5000 ms-os `AbortController`/timeout a külső HTTP-lekérdezéseknél. |
| **NFK-02** | Adatvédelem, jogosultság- és SSRF-védelem | `bcrypt` sózott hash (GDPR/Infotv.), `JWT` + `RBAC` middleware-ek, `urlValidator.js` egységtesztekkel igazolt 100%-os szűrése (Btk. 423. § és OWASP). |
| **NFK-03** | Platformfüggetlenség | `Docker` konténerek (`node:20-alpine`, `mysql:8`, `nginx`/frontend), OS-független `docker-compose.yml`, W3C HTML5/CSS3 szabványos böngészős kliens. |
| **NFK-04** | Magyar nyelvű, reszponzív felület | `Bootstrap 5` reszponzív rácsrendszer (1920px, 1366px, 375px), teljes magyar lokalizáció, szöveges + színkódolt osztályzatok (WCAG 2.1). |
| **NFK-05** | Hibatűrés és ≥ 90% tesztlefedettség | Kivételkezelés (`try/catch`) külső hálózati hibáknál, `Jest` unit tesztek (43/43 PASS, 93,12% Stmts, 97,91% Lines) és `GitHub Actions` CI. |
| **NFK-06** | Kaszkádolt adattörlés és adatkonzisztencia | `Prisma` relációkon beállított `onDelete: Cascade` szabály a `Website` → `SecurityScan` és `Website` → `Incident` kapcsolatokon. |