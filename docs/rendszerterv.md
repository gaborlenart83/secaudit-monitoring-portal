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

---

## 5. Funkcionális terv

### 5.1. Rendszerszereplők és jogosultsági mátrix

A rendszer három szerepkört kezel, amelyeket a backend hitelesítési (`authMiddleware`) és szerepkör-ellenőrző (`requireAdmin`) rétege minden védett API-hívásnál kényszerít:

| Funkció / Modul | Vendég (nem hitelesített) | Regisztrált felhasználó (`USER`) | Adminisztrátor (`ADMIN`) |
| :--- | :---: | :---: | :---: |
| Regisztráció és bejelentkezés | Igen | — | — |
| Saját weboldalak felvétele és listázása | Nem | Igen | Igen |
| Azonnali biztonsági vizsgálat (Scan) indítása | Nem | Igen (saját) | Igen (saját) |
| Vizsgálati előzmények megtekintése | Nem | Igen (saját) | Igen (saját) |
| Nyitott incidensek feloldása (`RESOLVED`) | Nem | Igen (saját) | Igen (saját) |
| Saját weboldal törlése | Nem | Igen (saját) | Igen (saját) |
| Admin műszerfal és rendszerstatisztikák | Nem | Nem | Igen |
| Globális weboldallista és moderációs törlés | Nem | Nem | Igen |

### 5.2. Menühierarchia és képernyő-navigáció

A `React 18` alapú egyoldalas alkalmazás (SPA) kliensoldali útválasztása a bejelentkezési állapot és a szerepkör alapján szabályozza az elérhető nézeteket:

* **Nyilvános útvonalak (Vendég):**
  * `/login` – Bejelentkezés
  * `/register` – Regisztráció (minimum 8 karakteres jelszókövetelmény)
* **Védett felhasználói útvonalak (`USER` és `ADMIN`):**
  * `/` (Irányítópult / Dashboard) – Saját weboldalak listája, új weboldal felvétele űrlap, gyors vizsgálat indítása és törlés
  * `/websites/:id` (Weboldal részletező) – Incidensek listája és feloldása, időrendi vizsgálati előzmények, fejléc-bontás (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`)
* **Kiemelt adminisztrátori útvonal (`ADMIN`):**
  * `/admin` (Admin műszerfal) – Összesített rendszerstatisztikák és globális weboldal-moderációs táblázat
* **Állandó navigációs sáv (bejelentkezve):** Irányítópult hivatkozás, Admin hivatkozás (feltételesen, csak `ADMIN` szerepkörnél), aktuális felhasználó azonosítása és Kijelentkezés gomb (amely törli a kliensoldali tokent és visszairányít a `/login` oldalra).

---

## 6. Fizikai környezet

### 6.1. Szerveroldali futtatókörnyezet (Üzemeltetés és konténerizáció)

A rendszer platformfüggetlen, Linux alapú konténerizált környezetben futtatható (`Docker` és `Docker Compose`), így az éles/demó **Oracle Cloud Infrastructure (OCI) Ubuntu VPS** szerveren és helyi fejlesztői gépeken azonos konfigurációval telepíthető:

| Konténer / Szolgáltatás | Alap image / Futási környezet | Feladat | Hálózati elérés / Port |
| :--- | :--- | :--- | :--- |
| **Frontend (`frontend`)** | `React 18` build + `Nginx` (vagy fejlesztői Vite/CRA szerver) | Statikus webes felület kiszolgálása és API kérések továbbítása | Publikus HTTP/HTTPS (`80` / `443` vagy helyi `5173`/`3000`) |
| **Backend (`backend`)** | `Node.js 20` (`node:20-alpine`) + `Express` | REST API, hitelesítés (`JWT`), SSRF-védelem, biztonsági scanner | Belső konténerhálózat (`3001` / konfigurálható `PORT`) |
| **Adatbázis (`db`)** | `MySQL 8` | Perzisztens relációs adattárolás Docker volume-on | Csak belső Docker hálózaton (`3306`), kívülről nem publikált |

* **Minimális szerverigény:** 1 vCPU, 1 GB RAM, 10 GB tárhely, Linux operációs rendszer (pl. Ubuntu 22.04/24.04 LTS), `Docker Engine` és `Docker Compose` bővítmény.
* **Környezeti változók (`.env`):** Az érzékeny konfigurációs értékek (`DATABASE_URL`, `JWT_SECRET`, adatbázis jelszavak, portok) nem kerülnek verziókezelésbe; futtatáskor környezeti változókból töltődnek be.

### 6.2. Kliensoldali követelmények

* Bármely szabványos, JavaScript-et és HTML5/CSS3 szabványt támogató modern böngésző (Google Chrome, Mozilla Firefox, Microsoft Edge, Safari legfrissebb kiadásai).
* Kliensoldali telepítést nem igényel; asztali (1920×1080), laptop (1366×768) és mobil (375 px) kijelzőkön reszponzívan működik.

### 6.3. Fejlesztői és minőségbiztosítási eszközök

* **Fejlesztői környezet:** Visual Studio Code, Node.js 20 LTS, npm, Docker Desktop / Docker Engine.
* **Adatbázis-kezelés:** `Prisma ORM` (sémadefiníció, migrációk, Prisma Client).
* **Verziókezelés és projektmenedzsment:** Git, GitHub (Issues, Projects Kanban, Milestones, Pull Requests).
* **Tesztelés és CI:** `Jest` (egységtesztek és kódlefedettség-mérés), `GitHub Actions` (automatikus CI pipeline minden `main` push és PR esetén).

---

## 7. Architekturális terv

### 7.1. Rendszerarchitektúra és rétegek

A SecAudit klasszikus **háromrétegű (3-tier) webes architektúrát** követ, amely egyértelműen szétválasztja a megjelenítési, az üzleti logikai és az adattárolási réteget:

1. **Prezentációs réteg (Frontend):** `React 18` komponensalapú SPA alkalmazás `Bootstrap 5` stílusrendszerrel. Felelős a reszponzív megjelenítésért, a kliensoldali űrlapvalidációért, a `JWT` munkamenet tárolásáért és a REST API hívások lebonyolításáért.
2. **Alkalmazási / üzleti logikai réteg (Backend):** `Node.js` + `Express` alapú REST API, amely belsőleg moduláris szerkezetre tagolódik:
   * **Útválasztók (`routes`):** HTTP végpontok leképezése és middleware-ek láncolása.
   * **Middleware-ek (`middleware`):** `JWT` érvényesítés (`authMiddleware`), admin jogosultság ellenőrzése (`requireAdmin`), központi hibakezelés.
   * **Kontrollerek / Szolgáltatások (`controllers` / `services`):** Üzleti műveletek koordinálása, külső HTTP/HTTPS lekérdezés legfeljebb 5000 ms-os időkorláttal, automatikus incidenskezelés.
   * **Segédmodulok (`utils`):** Determinisztikus biztonsági pontozó (`securityScorer.js`) és többszintű `SSRF` URL/IP-ellenőrző (`urlValidator.js`).
3. **Adatelérési és perzisztencia réteg (Adatbázis):** `Prisma ORM` által kezelt `MySQL 8` relációs adatbázis, amely típusbiztos lekérdezéseket, séma-migrációkat és kaszkádolt törlést (`onDelete: Cascade`) biztosít.

```mermaid
flowchart TB
    subgraph Client ["Prezentációs réteg (Böngésző)"]
        UI["React 18 + Bootstrap 5 SPA<br/>(Auth, Dashboard, Details, Admin)"]
    end

    subgraph Backend ["Alkalmazási réteg (Node.js + Express REST API)"]
        MW["Middleware réteg<br/>(CORS, JSON Parser, JWT Auth, RBAC)"]
        Routes["REST Útválasztók és Kontrollerek<br/>(/api/auth, /api/websites, /api/incidents, /api/admin)"]
        Utils["Üzleti segédmodulok<br/>(urlValidator.js – SSRF | securityScorer.js – 0–100 / A–F)"]
        Prisma["Prisma Client ORM"]
    end

    subgraph Persistence ["Adatréteg"]
        MySQL[("MySQL 8 Adatbázis<br/>(User, Website, SecurityScan, Incident)")]
    end

    subgraph External ["Külső hálózat"]
        Target["Nyilvános célweboldalak<br/>(HTTP / HTTPS)"]
    end

    UI -- "HTTPS / JSON + Bearer JWT" --> MW
    MW --> Routes
    Routes --> Utils
    Routes --> Prisma
    Prisma -- "SQL (port 3306)" --> MySQL
    Routes -- "Passzív HTTP/HTTPS kérés (timeout: 5s)" --> Target
```

**Az ábra szöveges magyarázata:** A böngészőben futó `React` felület minden adatcserét `JSON` formátumban, `Bearer JWT` fejléccel hitelesítve küld az `Express` API-nak. A beérkező kéréseket először a middleware réteg ellenőrzi (hitelesítés és szerepkör), majd a kontrollerek bevonják az `urlValidator.js` és `securityScorer.js` modulokat a biztonságos célpont-ellenőrzéshez és pontozáshoz. A perzisztens adatműveletek kizárólag a `Prisma Client` rétegen keresztül jutnak el a belső hálózaton izolált `MySQL 8` adatbázishoz, a külső célweboldalak felé pedig kizárólag ellenőrzött, időkorlátos passzív lekérdezések indulnak.

### 7.2. REST API végpontok összefoglalása

| Modul | Metódus | Végpont | Szerepkör | Rövid leírás |
| :--- | :---: | :--- | :--- | :--- |
| Hitelesítés | `POST` | `/api/auth/register` | Vendég | Új felhasználó regisztrálása (e-mail + min. 8 karakteres jelszó, `bcrypt` hash). |
| Hitelesítés | `POST` | `/api/auth/login` | Vendég | Hitelesítés, sikeres belépéskor `JWT` token és felhasználói alapadatok visszaadása. |
| Weboldalak | `GET` | `/api/websites` | `USER`, `ADMIN` | Bejelentkezett felhasználó saját weboldalainak listázása a legutóbbi vizsgálattal. |
| Weboldalak | `POST` | `/api/websites` | `USER`, `ADMIN` | Új weboldal felvétele `urlValidator.js` (`SSRF`) ellenőrzéssel. |
| Weboldalak | `DELETE` | `/api/websites/:id` | `USER`, `ADMIN` | Saját weboldal és kapcsolódó vizsgálatainak/incidenseinek kaszkádolt törlése. |
| Vizsgálat (Scan) | `POST` | `/api/websites/:id/scan` | `USER`, `ADMIN` | Azonnali passzív vizsgálat futtatása (5s timeout), pontozás (`A–F`), hiba esetén incidensnyitás. |
| Előzmények | `GET` | `/api/websites/:id/scans` | `USER`, `ADMIN` | Kiválasztott saját weboldal korábbi vizsgálati eredményeinek és incidenseinek lekérdezése. |
| Incidensek | `PATCH` | `/api/incidents/:id/resolve` | `USER`, `ADMIN` | Saját weboldalhoz tartozó nyitott incidens lezárása (`RESOLVED` + `resolvedAt` időbélyeg). |
| Adminisztráció | `GET` | `/api/admin/stats` | `ADMIN` | Rendszerszintű aggregált statisztikák (felhasználók, weboldalak, vizsgálatok, nyitott incidensek). |
| Adminisztráció | `GET` | `/api/admin/websites` | `ADMIN` | Összes felhasználó által felvett weboldal listázása moderációhoz. |
| Adminisztráció | `DELETE` | `/api/admin/websites/:id` | `ADMIN` | Bármely weboldal moderációs törlése kaszkádoltan. |

### 7.3. Biztonsági architektúra és hibakezelési stratégia

* **Hitelesítés és munkamenet-kezelés:** A jelszavak kizárólag sózott `bcrypt` hash formában kerülnek tárolásra. A sikeres bejelentkezés után kiállított `JWT` token tartalmazza a felhasználó azonosítóját és szerepkörét, és lejárati idővel (`exp`) rendelkezik.
* **Tulajdonosi és szerepkör-ellenőrzés (IDOR-védelem):** Minden weboldal- és incidensműveletnél a backend adatbázis-szinten ellenőrzi, hogy az érintett erőforrás a bejelentkezett `userId`-hoz tartozik-e (kivéve az admin moderációs végpontokat, amelyek `ADMIN` szerepkörhöz kötöttek).
* **Többszintű SSRF-védelem (`urlValidator.js`):** A rendszer csak `http:` és `https:` protokollt engedélyez; tiltja a `localhost` hosztneveket, a privát/belső/link-local/multicast IPv4 (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`) és IPv6 (`::1`, `fc00::/7`, `fe80::/10`, `::ffff:...`, `64:ff9b::/96`) tartományokat mind a weboldal felvételekor, mind a vizsgálat indításakor.
* **Egységes hibakezelés és hibatűrés:** Az API szabványos HTTP státuszkódokkal válaszol (`400` validációs/SSRF hiba, `401` hiányzó vagy lejárt token, `403` jogosultsági hiba, `404` nem létező erőforrás, `409` foglalt e-mail, `500` váratlan belső hiba), magyar nyelvű JSON hibaüzenettel. Külső célweboldal elérhetetlensége, DNS-hibája vagy időtúllépése (`5000 ms`) esetén a kivétel elkapásra kerül: a rendszer nem áll le, hanem szabályozott `0` pontos (`F`) vizsgálati rekordot és nyitott incidenst rögzít.