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

* **Hitelesítési folyamat (`UC-01`):** A `React` kliens (`Axios`) elküldi a regisztrációs vagy bejelentkezési adatokat a backend hitelesítő végpontjának => a backend ellenőrzi az e-mail formátumot és a legalább 8 karakteres jelszót => regisztrációnál `bcrypt` hash-sel rögzíti a felhasználót a `USER` táblában, bejelentkezésnél `JWT` tokent állít ki a szerepkör (`USER` / `ADMIN`) megjelölésével.
* **Weboldal-kezelési folyamat (`UC-06`):** A kliens `Authorization: Bearer <token>` fejléccel küldi a kérést => a hitelesítési middleware azonosítja a felhasználót => új weboldal felvételekor az `urlValidator.js` kiszűri a tiltott protokollokat és belső/privát IPv4/IPv6 címeket (`SSRF`-védelem) => a `Prisma ORM` elmenti vagy kaszkádoltan törli a `MONITORED_SITE` rekordot.
* **Biztonsági vizsgálati és incidensfolyamat (`UC-02`, `UC-03`, `UC-04`):** A felhasználó vizsgálatot indít => a backend újrafuttatja az URL-ellenőrzést, majd max. 5 mp-es időkorláttal HTTP/HTTPS kérést indít a célweboldalra => a `securityScorer.js` kiszámítja a 0–100 pontszámot és A–F osztályzatot => a mérés a `SECURITY_SCAN` táblába kerül => elérhetetlenség vagy 5xx válasz esetén automatikusan új rekord (`isResolved = false`) keletkezik az `INCIDENT_LOG` táblában, amelyet a felhasználó később megoldottnak (`isResolved = true`) jelölhet.
* **Adminisztrátori moderációs folyamat (`UC-05`):** A szerepkör-ellenőrző middleware kizárólag `ADMIN` jogosultsággal engedi tovább a kéréseket => a backend aggregált statisztikákat és teljes weboldallistát ad vissza (`/api/admin/overview`) => moderációs törléskor (`/api/admin/sites/:id`) a `MONITORED_SITE` az összes kapcsolódó `SECURITY_SCAN` és `INCIDENT_LOG` rekorddal együtt törlődik.

```mermaid
flowchart LR
    Kliens["React 18 (Vite) + Bootstrap 5<br/>(Böngésző – port 3000)"]
    API["Node.js 20 + Express REST API<br/>(JWT + RBAC + SSRF + Scorer – port 5000)"]
    DB[("MySQL 8.0 + Prisma ORM<br/>(USER, MONITORED_SITE, SECURITY_SCAN, INCIDENT_LOG)")]
    Cel["Külső célweboldal<br/>(Nyilvános HTTP/HTTPS)"]

    Kliens -- "JSON / Axios + Bearer JWT" --> API
    API -- "SQL / Prisma lekérdezések (port 3306)" --> DB
    API -- "Passzív HTTP/HTTPS kérés (max. 5s)" --> Cel
    Cel -. "Státusz, válaszidő, fejlécek" .-> API
```

**Az ábra szöveges magyarázata:** A felhasználói műveletek kizárólag a böngészőben futó `React` kliensen keresztül, `Axios` alapú, `JWT` tokennel hitelesített REST API-hívások formájában jutnak el a `Node.js/Express` szerverhez. A szerver végzi az üzleti logikát, a jogosultság-ellenőrzést, az `SSRF`-szűrést és a biztonsági pontozást, a perzisztens adatokat a `Prisma ORM`-en keresztül a `MySQL 8.0` adatbázisban tárolja, míg a külső célweboldalak felé kizárólag passzív, időkorlátos HTTP/HTTPS lekérdezést indít.

---

## 4. Követelmények műszaki összegzése

### 4.1. Funkcionális követelmények műszaki megfeleltetése (`v1.0`)

| ID | Követelmény | Műszaki megvalósítási elemek |
| :--- | :--- | :--- |
| **KÖV-01** | Regisztráció és bejelentkezés | `POST /api/auth/register`, `POST /api/auth/login`, `bcrypt` jelszó-hash, min. 8 karakteres validáció, `JWT` munkamenet. |
| **KÖV-02** | Saját weboldalak nyilvántartása | `GET /api/sites`, `POST /api/sites`, `DELETE /api/sites/:id`, tulajdonosi jogosultság-ellenőrzés (`userId`), kaszkádolt törlés. |
| **KÖV-03** | URL-ellenőrzés és SSRF-védelem | `urlValidator.js` (`validateUrl`, `isBlockedIp`): protokoll-, `localhost`- és privát IPv4/IPv6 CIDR-tiltás felvételkor és vizsgálatkor. |
| **KÖV-04** | Azonnali biztonsági és elérhetőségi vizsgálat | `POST /api/sites/:id/scan`, 5000 ms timeout, `HTTPS`/`HSTS`/`CSP`/`X-Frame-Options` kiértékelés, `securityScorer.js` (0–100 pont, A–F). |
| **KÖV-05** | Automatikus incidensnyitás és feloldás | `INCIDENT_LOG` tábla (`severity`, `message`, `isResolved`), automatikus rekord 0 vagy >= 500 státuszkódnál, lezárás `PATCH /api/incidents/:id/resolve` végponttal. |
| **KÖV-06** | Vizsgálati előzmények megtekintése | `GET /api/sites/:id/history`, a kiválasztott weboldal összes korábbi mérésének (`SECURITY_SCAN`) és incidensének (`INCIDENT_LOG`) lekérése. |
| **KÖV-07** | Admin műszerfal és moderáció | `ADMIN` jogosultsági middleware, `GET /api/admin/overview` (globális statisztikák + összes weboldal), `DELETE /api/admin/sites/:id`. |

### 4.2. Nemfunkcionális követelmények és szabványok teljesülése (`v1.0`)

| ID | Követelmény | Műszaki garancia és ellenőrzési mód |
| :--- | :--- | :--- |
| **NFK-01** | Válaszidő (≤ 2 s) és vizsgálati timeout (≤ 5 s) | Indexelt `MySQL 8.0` kulcsok, aszinkron `Express` kezelők, explicit 5000 ms-os timeout a külső HTTP-lekérdezéseknél. |
| **NFK-02** | Adatvédelem, jogosultság- és SSRF-védelem | `bcrypt` sózott hash (GDPR/Infotv.), `JWT` + `RBAC` middleware-ek, `urlValidator.js` egységtesztekkel igazolt 100%-os szűrése (Btk. 423. § és OWASP). |
| **NFK-03** | Platformfüggetlenség | `Docker` konténerek (`node:20`, `mysql:8.0`, frontend), OS-független `docker-compose.yml` (Oracle Cloud Always Free Ubuntu LTS VPS), W3C szabványos böngészős kliens. |
| **NFK-04** | Magyar nyelvű, reszponzív felület | `Bootstrap 5` reszponzív rácsrendszer (1920px, 1366px, 375px), teljes magyar lokalizáció, szöveges + színkódolt osztályzatok (WCAG 2.1). |
| **NFK-05** | Hibatűrés és ≥ 90% tesztlefedettség | Kivételkezelés (`try/catch`) külső hálózati hibáknál, `Jest` unit tesztek (43/43 PASS, 93,12% Stmts, 97,91% Lines) és `GitHub Actions` CI. |
| **NFK-06** | Kaszkádolt adattörlés és adatkonzisztencia | `Prisma` relációkon beállított `onDelete: Cascade` szabály a `MONITORED_SITE` → `SECURITY_SCAN` és `MONITORED_SITE` → `INCIDENT_LOG` kapcsolatokon. |

---

## 5. Funkcionális terv

### 5.1. Rendszerszereplők és jogosultsági mátrix

A rendszer három szerepkört kezel, amelyeket a backend `JWT` hitelesítési és `RBAC` szerepkör-ellenőrző middleware rétege minden védett API-hívásnál érvényesít:

| Funkció / Modul | Vendég (nem hitelesített) | Regisztrált felhasználó (`USER`) | Adminisztrátor (`ADMIN`) |
| :--- | :---: | :---: | :---: |
| Regisztráció és bejelentkezés | Igen | — | — |
| Saját weboldalak felvétele és listázása | Nem | Igen | Igen |
| Azonnali biztonsági vizsgálat (Scan) indítása | Nem | Igen (saját) | Igen (saját) |
| Vizsgálati előzmények és incidensek megtekintése | Nem | Igen (saját) | Igen (saját) |
| Nyitott incidensek feloldása (`isResolved = true`) | Nem | Igen (saját) | Igen (saját) |
| Saját weboldal törlése | Nem | Igen (saját) | Igen (saját) |
| Admin műszerfal (globális statisztika és lista) | Nem | Nem | Igen |
| Bármely weboldal moderációs törlése | Nem | Nem | Igen |

### 5.2. Menühierarchia és képernyő-navigáció

A `React 18` + `React Router v6` alapú egyoldalas alkalmazás (SPA) a bejelentkezési állapot és a szerepkör alapján szabályozza az elérhető nézeteket:

* **Nyilvános nézetek (Vendég):**
  * Bejelentkezés (`/login`)
  * Regisztráció (`/register` – e-mail, név és minimum 8 karakteres jelszó)
* **Védett felhasználói nézetek (`USER` és `ADMIN`):**
  * Irányítópult / Dashboard – Saját monitorozott weboldalak (`MONITORED_SITE`) listája a legutóbbi scan eredménnyel, új weboldal felvétele űrlap, gyors vizsgálat indítása és törlés
  * Weboldal előzmények és incidensek – Kiválasztott weboldal korábbi vizsgálati naplója (`SECURITY_SCAN`), biztonsági fejlécek részletezése (`HTTPS`, `HSTS`, `CSP`, `X-Frame-Options`), valamint a kapcsolódó incidensek (`INCIDENT_LOG`) listázása és feloldása
* **Kiemelt adminisztrátori nézet (`ADMIN`):**
  * Admin műszerfal – Rendszerszintű összesítő mutatók és az összes rögzített weboldal moderációs táblázata
* **Állandó navigációs sáv (bejelentkezve):** Irányítópult hivatkozás, Admin hivatkozás (csak `ADMIN` szerepkörnél), aktuális felhasználó megjelenítése és Kijelentkezés gomb (a tárolt `JWT` token törlése és visszairányítás a bejelentkezésre).

---

## 6. Fizikai környezet

### 6.1. Szerveroldali futtatókörnyezet és konténerizáció

A SecAudit háromrétegű, konténerizált architektúrája `Docker` és `Docker Compose` segítségével futtatható platformfüggetlenül, élesítésként **Oracle Cloud Always Free Ubuntu LTS VPS** szerveren, illetve fejlesztéskor helyi gépen:

| Konténer / Szolgáltatás | Technológia | Feladat | Port |
| :--- | :--- | :--- | :---: |
| **Frontend** | `React 18` (`Vite`), `React Router v6`, `Bootstrap 5`, `Axios` | Reszponzív magyar nyelvű SPA felület kiszolgálása | `3000` |
| **Backend** | `Node.js 20 LTS`, `Express.js`, `Prisma ORM`, `JWT`, `Bcrypt`, `Swagger UI` | REST API, hitelesítés, `SSRF`-védelem, biztonsági scanner, `/api-docs` | `5000` |
| **Adatbázis** | `MySQL 8.0` | Perzisztens relációs adattárolás dedikált Docker volume-on | `3306` |

* **Minimális szerverigény:** 1 vCPU, 1 GB RAM, 10 GB tárhely, Linux operációs rendszer (Ubuntu LTS), `Docker Engine` és `Docker Compose`.
* **Konfigurációkezelés (`.env`):** Az érzékeny beállítások (`DATABASE_URL`, `JWT_SECRET`, MySQL hitelesítő adatok) környezeti változókból töltődnek be, nem kerülnek be a Git repóba.

### 6.2. Kliensoldali követelmények

* Bármely modern, HTML5/CSS3 és ES6+ JavaScript szabványt támogató böngésző (Chrome, Firefox, Edge, Safari).
* Telepítést nem igényel; reszponzív elrendezéssel működik asztali (`1920×1080`), laptop (`1366×768`) és mobil (`375 px`) képernyőméreteken.

### 6.3. Fejlesztői és minőségbiztosítási eszközök

* **Fejlesztés:** Visual Studio Code, Node.js 20 LTS, npm, Docker / Docker Compose.
* **API dokumentáció:** Interaktív **Swagger UI** a backend `/api-docs` végpontján.
* **Verziókezelés és agilis menedzsment:** Git, GitHub (Issues, GitHub Projects Kanban, Milestones, Pull Requests).
* **Automatizált tesztelés és CI:** `Jest` (unit tesztek és coverage jelentés), `GitHub Actions` (automatikus CI workflow minden `main` push és PR esetén).

---

## 7. Architekturális terv

### 7.1. Rendszerarchitektúra és rétegek

A SecAudit háromrétegű, konténerizált mikro-architektúrára épül:

1. **Prezentációs réteg (Frontend – port `3000`):** `React 18` (`Vite`) SPA alkalmazás `React Router v6` útválasztással, `Bootstrap 5` reszponzív felülettel és `Axios` HTTP-klienssel. Kezeli a felhasználói munkamenetet (`JWT`), az űrlapvalidációt és a hibajelzések magyar nyelvű megjelenítését.
2. **Alkalmazási / üzleti logikai réteg (Backend – port `5000`):** `Node.js 20 LTS` + `Express.js` REST API, interaktív `Swagger UI` (`/api-docs`) dokumentációval:
   * **Middleware réteg:** `CORS`, `JSON` body parser, `JWT` token-ellenőrzés (`USER` és `ADMIN` szerepkör-védelem).
   * **Útválasztók és kontrollerek:** Hitelesítés (`/api/auth`), weboldal-kezelés és vizsgálat (`/api/sites`), incidensfeloldás (`/api/incidents`), adminisztráció (`/api/admin`).
   * **Üzleti segédmodulok (`src/utils`):** Passzív biztonsági pontozó (`securityScorer.js`) és `SSRF` URL/IP-szűrő (`urlValidator.js`).
3. **Adatelérési és perzisztencia réteg (Adatbázis – port `3306`):** `Prisma ORM` által kezelt `MySQL 8.0` relációs adatbázis, `onDelete: Cascade` relációs integritási szabályokkal.

```mermaid
flowchart TB
    subgraph Client ["Prezentációs réteg (Böngésző – port 3000)"]
        UI["React 18 (Vite) + React Router v6<br/>Bootstrap 5 + Axios"]
    end

    subgraph Backend ["Alkalmazási réteg (Node.js 20 + Express – port 5000)"]
        MW["Middleware réteg<br/>(CORS, JSON, JWT Auth, RBAC)"]
        Routes["REST API Végpontok<br/>(/api/auth, /api/sites, /api/incidents, /api/admin)"]
        Swagger["Swagger UI<br/>(/api-docs)"]
        Utils["Üzleti segédmodulok<br/>(urlValidator.js | securityScorer.js)"]
        Prisma["Prisma Client ORM"]
    end

    subgraph Persistence ["Adatréteg (port 3306)"]
        MySQL[("MySQL 8.0<br/>USER | MONITORED_SITE<br/>SECURITY_SCAN | INCIDENT_LOG")]
    end

    subgraph External ["Külső hálózat"]
        Target["Nyilvános célweboldalak<br/>(HTTP / HTTPS)"]
    end

    UI -- "JSON + Bearer JWT (Axios)" --> MW
    MW --> Routes
    Routes --> Utils
    Routes --> Prisma
    Routes -. "OpenAPI leírás" .- Swagger
    Prisma -- "SQL (port 3306)" --> MySQL
    Routes -- "Passzív HTTP/HTTPS lekérdezés (timeout: 5s)" --> Target
```

**Az ábra szöveges magyarázata:** A `React 18` kliens `Axios` segítségével, `Bearer JWT` fejléccel ellátott `JSON` kéréseket küld az `Express` REST API-nak. A middleware réteg érvényesíti a tokent és a szerepkört (`USER` vagy `ADMIN`), majd a végpontok a `urlValidator.js` (SSRF-védelem) és `securityScorer.js` (pontozás) modulok bevonásával hajtják végre az üzleti logikát. Az adatbázis-műveletek a `Prisma ORM`-en keresztül a `MySQL 8.0` konténer felé futnak, a fejlesztői és tesztelői API-kipróbálást pedig a `/api-docs` címen elérhető `Swagger UI` támogatja.

### 7.2. REST API végpontok specifikációja

| Metódus | Útvonal | Védelem | Leírás |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Publikus | Új felhasználó regisztrációja (e-mail, név, min. 8 karakteres jelszó `bcrypt` hash-sel). |
| `POST` | `/api/auth/login` | Publikus | Bejelentkezés, sikeres azonosítás esetén `JWT` token visszaadása. |
| `GET` | `/api/sites` | JWT (`USER`) | Bejelentkezett felhasználó saját weboldalainak listázása a legutóbbi scan eredménnyel. |
| `POST` | `/api/sites` | JWT (`USER`) | Új monitorozott weboldal felvétele (`urlValidator.js` SSRF és URL validációval). |
| `DELETE` | `/api/sites/:id` | JWT (`USER`) | Saját monitorozott weboldal és kapcsolódó rekordjainak kaszkádolt törlése. |
| `POST` | `/api/sites/:id/scan` | JWT (`USER`) | Azonnali biztonsági és uptime ellenőrzés futtatása (5s timeout), pontozás (`A–F`), hiba esetén incidensnyitás. |
| `GET` | `/api/sites/:id/history` | JWT (`USER`) | Egy adott saját weboldal összes korábbi mérésének (`SECURITY_SCAN`) és incidensének (`INCIDENT_LOG`) lekérése. |
| `PATCH` | `/api/incidents/:id/resolve` | JWT (`USER`) | Egy incidens „Megoldva” (`isResolved = true`) állapotba helyezése. |
| `GET` | `/api/admin/overview` | JWT (`ADMIN`) | Globális statisztikák és az összes rögzített weboldal listája. |
| `DELETE` | `/api/admin/sites/:id` | JWT (`ADMIN`) | Bármely weboldal adminisztrátori törlése (moderáció, kaszkádolt törléssel). |
| `GET` | `/api-docs` | Publikus | Interaktív OpenAPI / Swagger UI felület a végpontok dokumentálásához és teszteléséhez. |

### 7.3. Biztonsági architektúra és hibakezelési stratégia

* **Hitelesítés és jelszókezelés:** A jelszavak sózott `bcrypt` hash-ként kerülnek a `USER` táblába. A belépéskor kiállított `JWT` token hordozza a felhasználó azonosítóját és szerepkörét (`USER` / `ADMIN`).
* **Tulajdonosi és szerepkör-ellenőrzés (IDOR-védelem):** Minden `/api/sites/:id...` és `/api/incidents/:id/resolve` végpont ellenőrzi, hogy az erőforrás a bejelentkezett felhasználóhoz tartozik-e; a `/api/admin/*` útvonalak kizárólag `ADMIN` szerepkörrel érhetők el (`403 Forbidden` sima felhasználó esetén).
* **Többszintű SSRF-védelem (`urlValidator.js`):** Kizárólag publikus `http://` és `https://` címek engedélyezettek; blokkolja a `localhost` hosztneveket, a privát/belső/link-local/multicast IPv4 (`127.0.0.0/8`, `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`, `169.254.0.0/16`, `100.64.0.0/10`) és IPv6 (`::1`, `fc00::/7`, `fe80::/10`, `::ffff:...`, `64:ff9b::/96`) tartományokat.
* **Hibakezelés és hibatűrés:** Szabványos HTTP hibakódok (`400`, `401`, `403`, `404`, `409`, `500`) magyar nyelvű JSON válaszokkal. Külső céloldal elérhetetlensége, DNS-hibája vagy 5000 ms feletti időtúllépése esetén a rendszer elkapja a kivételt, `0` pontos (`F`) mérést rögzít, és automatikusan nyitott (`isResolved = false`) rekordot ment az `INCIDENT_LOG` táblába.

---

## 8. Adatbázis terv

### 8.1. Logikai adatmodell (Mermaid ER-Diagram)

A SecAudit perzisztens adattárolását `MySQL 8.0` relációs adatbázis végzi, amelyet a backend a `Prisma ORM` (`schema.prisma`) rétegen keresztül kezel. A rendszer négy fő entitás köré épül (`USER`, `MONITORED_SITE`, `SECURITY_SCAN`, `INCIDENT_LOG`):

```mermaid
erDiagram
    USER ||--o{ MONITORED_SITE : "owns"
    MONITORED_SITE ||--o{ SECURITY_SCAN : "has_scans"
    MONITORED_SITE ||--o{ INCIDENT_LOG : "triggers"

    USER {
        int id PK
        string email UK
        string password
        string name
        enum role "USER, ADMIN"
        datetime createdAt
    }

    MONITORED_SITE {
        int id PK
        int userId FK
        string name
        string url
        boolean isActive
        datetime createdAt
    }

    SECURITY_SCAN {
        int id PK
        int siteId FK
        int statusCode
        int responseTimeMs
        boolean hasHttps
        boolean hasHsts
        boolean hasCsp
        boolean hasXFrame
        int score
        enum grade "A, B, C, D, F"
        datetime scannedAt
    }

    INCIDENT_LOG {
        int id PK
        int siteId FK
        enum severity "WARNING, CRITICAL"
        string message
        boolean isResolved
        datetime createdAt
    }
```

**Az ábra szöveges magyarázata:** A rendszer adatmodellje szigorúan 3. normálformát (3NF) követ. Egy felhasználóhoz (`USER`) nulla vagy több monitorozott weboldal (`MONITORED_SITE`) tartozhat (`1:N` kapcsolat). Minden monitorozott weboldalhoz tetszőleges számú biztonsági és elérhetőségi vizsgálati eredmény (`SECURITY_SCAN`), valamint hiba esetén automatikusan generált incidensbejegyzés (`INCIDENT_LOG`) kapcsolódhat (`1:N` kapcsolatok).

### 8.2. Táblák és mezők részletes specifikációja

#### `USER` (Felhasználók)
| Mező | Típus / Megszorítás | Leírás |
| :--- | :--- | :--- |
| `id` | `INT`, `PK`, `AUTO_INCREMENT` | Felhasználó egyedi azonosítója. |
| `email` | `VARCHAR`, `UNIQUE`, `NOT NULL` | Bejelentkezési e-mail cím (egyedi kulcs). |
| `password` | `VARCHAR`, `NOT NULL` | `bcrypt` algoritmussal hashelt, sózott jelszó (soha nem nyílt szöveg). |
| `name` | `VARCHAR`, `NOT NULL` | A felhasználó megjelenítendő neve. |
| `role` | `ENUM('USER', 'ADMIN')`, default `'USER'` | Jogosultsági szerepkör az `RBAC` ellenőrzéshez. |
| `createdAt` | `DATETIME`, default `CURRENT_TIMESTAMP` | A regisztráció időpontja. |

#### `MONITORED_SITE` (Felügyelt weboldalak)
| Mező | Típus / Megszorítás | Leírás |
| :--- | :--- | :--- |
| `id` | `INT`, `PK`, `AUTO_INCREMENT` | Monitorozott weboldal egyedi azonosítója. |
| `userId` | `INT`, `FK` → `USER.id` (`ON DELETE CASCADE`) | A weboldal tulajdonosának azonosítója. |
| `name` | `VARCHAR`, `NOT NULL` | A weboldal felhasználó által megadott megnevezése. |
| `url` | `VARCHAR`, `NOT NULL` | A vizsgálandó nyilvános `http://` vagy `https://` URL. |
| `isActive` | `BOOLEAN`, default `true` | Jelzi, hogy a weboldal felügyelete aktív-e (előkészítve a `v2.0` `KÖV-09` szüneteltetéshez). |
| `createdAt` | `DATETIME`, default `CURRENT_TIMESTAMP` | A weboldal felvételének időpontja. |

#### `SECURITY_SCAN` (Biztonsági és elérhetőségi vizsgálatok)
| Mező | Típus / Megszorítás | Leírás |
| :--- | :--- | :--- |
| `id` | `INT`, `PK`, `AUTO_INCREMENT` | Vizsgálati rekord egyedi azonosítója. |
| `siteId` | `INT`, `FK` → `MONITORED_SITE.id` (`ON DELETE CASCADE`) | A vizsgált weboldal azonosítója. |
| `statusCode` | `INT`, `NOT NULL` | A célweboldal HTTP státuszkódja (`0`, ha nem elérhető / timeout). |
| `responseTimeMs` | `INT`, `NOT NULL` | A mért válaszidő ezredmásodpercben (`ms`). |
| `hasHttps` | `BOOLEAN`, `NOT NULL` | Titkosított HTTPS protokoll megléte. |
| `hasHsts` | `BOOLEAN`, `NOT NULL` | `Strict-Transport-Security` fejléc megléte. |
| `hasCsp` | `BOOLEAN`, `NOT NULL` | `Content-Security-Policy` fejléc megléte. |
| `hasXFrame` | `BOOLEAN`, `NOT NULL` | `X-Frame-Options` fejléc megléte. |
| `score` | `INT`, `NOT NULL` | Számított biztonsági pontszám (`0–100`). |
| `grade` | `ENUM('A', 'B', 'C', 'D', 'F')`, `NOT NULL` | A pontszámhoz tartozó betűjeles osztályzat. |
| `scannedAt` | `DATETIME`, default `CURRENT_TIMESTAMP` | A vizsgálat futtatásának időbélyege. |

#### `INCIDENT_LOG` (Incidensnapló)
| Mező | Típus / Megszorítás | Leírás |
| :--- | :--- | :--- |
| `id` | `INT`, `PK`, `AUTO_INCREMENT` | Incidens egyedi azonosítója. |
| `siteId` | `INT`, `FK` → `MONITORED_SITE.id` (`ON DELETE CASCADE`) | Az érintett weboldal azonosítója. |
| `severity` | `ENUM('WARNING', 'CRITICAL')`, `NOT NULL` | A hiba súlyossági szintje (pl. szerverhiba vagy teljes elérhetetlenség). |
| `message` | `VARCHAR`, `NOT NULL` | A hiba rövid, emberileg olvasható leírása. |
| `isResolved` | `BOOLEAN`, default `false` | `false`: nyitott incidens; `true`: felhasználó által megoldottnak jelölt incidens. |
| `createdAt` | `DATETIME`, default `CURRENT_TIMESTAMP` | Az incidens keletkezésének időpontja. |

### 8.3. Relációs integritás és kaszkádolt törlés (`NFK-06`)

Minden idegen kulcs (`MONITORED_SITE.userId`, `SECURITY_SCAN.siteId`, `INCIDENT_LOG.siteId`) adatbázis- és `Prisma` sémaszinten **`onDelete: Cascade`** szabállyal rendelkezik. Ennek eredményeként:
* Ha egy felhasználó vagy adminisztrátor töröl egy `MONITORED_SITE` rekordot (`DELETE /api/sites/:id` vagy `DELETE /api/admin/sites/:id`), a `MySQL` motor automatikusan és atomi módon eltávolítja az összes hozzá tartozó `SECURITY_SCAN` és `INCIDENT_LOG` sort is.
* Nem maradhatnak árva rekordok, így az `NFK-06` adatkonzisztencia-követelmény adatbázis-szinten garantált.

---

## 9. Implementációs terv

### 9.1. Alkalmazás-szerkezet és fő komponensek

A projekt monorepo-jellegű mappaszerkezetben különíti el a kliensoldalt, a szerveroldalt, a dokumentációt és a CI-konfigurációt:

```text
SecAudit/
├── .github/workflows/ci.yml      # GitHub Actions CI pipeline (Jest + coverage)
├── docker-compose.yml            # Frontend, Backend és MySQL 8.0 konténerek orchestrációja
├── docs/                         # Kövspec, Funcspec, Rendszerterv, Tesztjegyzőkönyv, Átadási dok.
├── backend/
│   ├── prisma/schema.prisma      # Adatbázis séma és kaszkádolt relációk
│   ├── src/
│   │   ├── middleware/           # JWT hitelesítés és ADMIN szerepkör-ellenőrzés
│   │   ├── routes/               # REST végpontok (/auth, /sites, /incidents, /admin)
│   │   ├── controllers/          # Üzleti műveletek, passzív scanner és incidenskezelés
│   │   └── utils/
│   │       ├── securityScorer.js # Determinisztikus 0–100 pontos értékelő algoritmus
│   │       └── urlValidator.js   # SSRF-védelem (protokoll, localhost, IPv4/IPv6 szűrés)
│   └── tests/                    # Jest unit tesztek (securityScorer.test.js, urlValidator.test.js)
└── frontend/
    └── src/
        ├── pages/                # Login, Register, Dashboard, SiteHistory, AdminDashboard
        ├── components/           # Navigációs sáv, osztályzat-jelvények, védett útvonalak
        └── services/             # Axios API kliens JWT interceptorral
```

### 9.2. A biztonsági pontozó algoritmus (`securityScorer.js`)

A pontozó modul egy tiszta, mellékhatásmentes függvény (`calculateSecurityScore(scanInput)`), amely **100 pontról** indul, és a hiányosságok alapján von le pontokat:

* **Nem elérhető oldal (`statusCode === 0` vagy `statusCode >= 500`):** Azonnali `0` pont, érdemjegy: `F` (további levonás nem szükséges).
* **HTTPS hiánya (`!hasHttps`):** `-40` pont.
* **Content-Security-Policy hiánya (`!hasCsp`):** `-20` pont.
* **Strict-Transport-Security hiánya (`!hasHsts`):** `-15` pont.
* **X-Frame-Options hiánya (`!hasXFrame`):** `-15` pont.
* **Lassú válaszidő (`responseTimeMs > 1000`):** `-10` pont.
* A pontszám alsó korlátja `0`, felső korlátja `100`.

**Osztályzatok (`Grade`) ponthatárai:**

| Pontszám tartomány | Osztályzat | Jelentés a felhasználói felületen |
| :---: | :---: | :--- |
| **90 – 100 pont** | `A` | Kiváló biztonsági beállítások és gyors elérhetőség |
| **75 – 89 pont** | `B` | Jó állapot, egy-két javítható biztonsági fejléc |
| **60 – 74 pont** | `C` | Közepes állapot, több fontos fejléc hiányzik |
| **40 – 59 pont** | `D` | Gyenge védelem (pl. hiányzó HTTPS vagy legtöbb fejléc) |
| **0 – 39 pont** | `F` | Kritikus állapot vagy elérhetetlen / 5xx hibás weboldal |

### 9.3. Az SSRF- és URL-validáló modul (`urlValidator.js`)

A `urlValidator.js` minden új weboldal rögzítésekor (`POST /api/sites`) és minden vizsgálat indításakor (`POST /api/sites/:id/scan`) lefut:

1. **Szintaktikai és protokoll-ellenőrzés:** A bemenetnek szabványos URL-nek kell lennie; kizárólag a `http:` és `https:` sémák engedélyezettek (a `file:`, `ftp:`, `javascript:`, `gopher:` stb. tiltottak).
2. **Hosztnév-szűrés:** Tiltja a `localhost`, `*.localhost` és egyéb helyi hurokcímeket.
3. **IPv4 és IPv6 tartomány-szűrés (`isBlockedIp`):** Megakadályozza a privát, loopback, link-local, CGNAT és fenntartott tartományok elérését:
   * **IPv4:** `0.0.0.0/8`, `10.0.0.0/8`, `100.64.0.0/10`, `127.0.0.0/8`, `169.254.0.0/16`, `172.16.0.0/12`, `192.168.0.0/16`, multicast/fenntartott tartományok.
   * **IPv6:** `::1` (loopback), `::` (unspecified), `fc00::/7` (ULA), `fe80::/10` (link-local), `ff00::/8` (multicast), valamint az IPv4-mapped (`::ffff:...`) és NAT64 (`64:ff9b::/96`) formák.

### 9.4. Prompt és Emberi Validációs Napló (HITL)

A tervezés és a finomítás során az AI által generált javaslatokat a projekt vezető fejlesztője (Lénárt Gábor – Lead-Dev & QA) minden fázisban felülvizsgálta és szükség esetén módosította:

* **1. Adatbázis-integritás (`v1.0` tervezés):**
  * *AI-Planner (Gemini) eredeti tervezet:* Az adatmodell tervezetében a `SECURITY_SCAN` és `INCIDENT_LOG` tábláknál nem szerepelt a törlési viselkedés meghatározása.
  * *Vezető Fejlesztő (Humán) korrekció:* A relációs integritás biztosítása érdekében tervezési előírásként rögzítve, hogy a `#4`-es feladatban készülő `Prisma` sémában minden idegen kulcshoz `onDelete: Cascade` szabályt kell alkalmazni, így egy weboldal törlésekor a hozzá tartozó mérések és incidensek is tisztán törlődnek.
* **2. Dokumentáció és implementáció szinkronizálása (`v2.0` QA felülvizsgálat):**
  * *Észlelés:* A `v2.0` dokumentációs átdolgozás során eltérés mutatkozott az elméleti erőforrásnevek (`/api/websites`, `Website`) és a tényleges backend implementáció (`/api/sites`, `/api/admin/overview`, `MONITORED_SITE`, `INCIDENT_LOG`, `Swagger UI /api-docs`), valamint a korábbi 6 és 8 karakteres jelszókövetelmény között.
  * *Vezető Fejlesztő (Humán) korrekció:* A teljes dokumentáció egységesítve lett a 8 karakteres jelszóminimumra és a tényleges kódbázis REST végpontjaira, portjaira (`3000`, `5000`, `3306`) és adatbázis-tábláira, a `urlValidator.js` és `securityScorer.js` modulok tesztlefedettsége pedig `Jest` segítségével `93,12%`-ra emelkedett `GitHub Actions` CI ellenőrzés mellett.

  ---

## 10. Tesztterv

A tesztelés célja annak igazolása, hogy a SecAudit rendszer a `KÖV-01`–`KÖV-07` és `NFK-01`–`NFK-06` követelményeknek megfelelően, hibamentesen, biztonságosan és reszponzívan működik. A minőségbiztosítás három egymásra épülő szintre tagolódik.

### 10.1. Automatizált egységtesztek (Unit Testing) és CI

* **Tesztkeretrendszer:** `Jest` (`backend/tests/`).
* **Tesztelt kritikus modulok:**
  * `securityScorer.test.js` – a `calculateSecurityScore()` függvény pontlevonási szabályai (HTTPS, CSP, HSTS, X-Frame-Options, lassú válaszidő > 1000 ms), határértékei (`A`–`F` ponthatárok) és hibás/elérhetetlen állapotai (`statusCode === 0` vagy `>= 500` → `0` pont / `F`).
  * `urlValidator.test.js` – az `SSRF`-szűrő pozitív és negatív esetei: publikus HTTP/HTTPS URL-ek elfogadása, tiltott protokollok (`file://`, `ftp://`, `javascript:`), `localhost` és privát/belső/link-local/CGNAT IPv4 és IPv6 címek blokkolása.
* **Elvárt és mért eredmények:**
  * Lefutó egységtesztek száma: **43 / 43 sikeres (`PASS`)**.
  * Kódlefedettség (`npm run test:coverage`): **93,12% Statements** és **97,91% Lines** (meghaladja az `NFK-05` által előírt ≥ 90%-os küszöbértéket).
* **Folyamatos integráció (CI):** A `.github/workflows/ci.yml` munkafolyamat minden `main` push és Pull Request esetén automatikusan telepíti a függőségeket és lefuttatja a `Jest` tesztcsomagot; piros CI-futással kód nem olvasztható be.

### 10.2. API és integrációs tesztelés

* **Eszközök:** Beépített interaktív **Swagger UI** (`/api-docs`), valamint HTTP-kliens tesztek az élő `Docker Compose` környezet ellen.
* **Vizsgált területek:**
  * Regisztrációs validáció (8 karakteres jelszóminimum, foglalt e-mail cím → `409 Conflict`).
  * Hitelesítés nélküli védett kérések elutasítása (`401 Unauthorized`).
  * Jogosultság- és IDOR-védelem: sima `USER` hozzáférési kísérlete `/api/admin/overview` vagy más felhasználó weboldala/incidense ellen (`403 Forbidden` / `404 Not Found`).
  * Kaszkádolt törlés (`DELETE /api/sites/:id`, `DELETE /api/admin/sites/:id`) után a kapcsolódó `SECURITY_SCAN` és `INCIDENT_LOG` sorok maradéktalan eltűnése (`NFK-06`).

### 10.3. Rendszer-, felületi (Alpha/Beta) és reszponzivitási tesztelés

* **Tesztelt folyamatok:** A Funkcionális specifikáció `UC-01`–`UC-06` használati eseteinek végigfuttatása valós böngészőben (asztali `1920×1080`, laptop `1366×768` és mobil `375 px` nézetben).
* **Hibatűrési próba:** Nem létező vagy 5xx hibát adó célweboldal szkennelése — elvárás a legfeljebb 5 másodperces lefutás, a szabályozott `0/100 (F)` eredmény és az automatikus `INCIDENT_LOG` rekord keletkezése rendszerleállás nélkül.
* **Dokumentálás:** A manuális tesztesetek részletes lépéseit, elvárt és tényleges eredményeit a `docs/tesztjegyzokonyv.md` dokumentum rögzíti.

---

## 11. Telepítési terv

A SecAudit konténerizált felépítése lehetővé teszi az azonos lépésekkel történő telepítést helyi fejlesztői gépen és Linux szerverkörnyezetben (pl. **Oracle Cloud Always Free Ubuntu LTS VPS**).

### 11.1. Rendszerkövetelmények és előfeltételek

* **Operációs rendszer:** Ubuntu 22.04 / 24.04 LTS (vagy bármely `Docker`-kompatibilis Linux / macOS / Windows WSL2 környezet).
* **Hardver:** Minimum 1 vCPU, 1 GB RAM, 10 GB szabad tárhely.
* **Szükséges szoftverek:** `Git`, `Docker Engine` (24+), `Docker Compose` v2 (`docker compose`).
* **Hálózati portok:** `3000` (Frontend), `5000` (Backend REST API és Swagger UI), `3306` (MySQL – kizárólag belső Docker hálózaton ajánlott, éles VPS-en kívülről tűzfallal zárandó).

### 11.2. Telepítés lépései

1. **Forráskód letöltése:**
   ```bash
   git clone [https://github.com/gaborlenart83/SecAudit.git](https://github.com/gaborlenart83/SecAudit.git)
   cd SecAudit
   ```

2. **Környezeti változók konfigurálása:**  
   A projekt gyökerében (illetve a `backend/` mappában a minta `.env.example` alapján) létre kell hozni a `.env` fájlt az adatbázis-kapcsolat és a `JWT` aláíró kulcs megadásával:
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

4. **Adatbázis séma és migrációk alkalmazása:**
   ```bash
   docker compose exec backend npx prisma migrate deploy
   ```
   *(Szükség esetén az első adminisztrátori fiók regisztráció után adatbázis-szinten vagy seed szkripttel `ADMIN` szerepkörre állítható.)*

5. **Működés ellenőrzése (Smoke Test):**
   * Konténerek állapota: `docker compose ps` (mindhárom szolgáltatás `Up` / `healthy`).
   * Frontend elérése böngészőben: `http://<szerver-ip>:3000`
   * Backend API dokumentáció (Swagger UI): `http://<szerver-ip>:5000/api-docs`
   * Egységtesztek ellenőrzése: `docker compose exec backend npm run test:coverage`

6. **Éles VPS biztonsági ajánlások (OCI Ubuntu LTS):**
   * Tűzfalon (`ufw` / OCI Security List) kizárólag a szükséges publikus portok (`80`/`443` reverse proxy mögött, vagy demó esetén `3000` és `5000`) engedélyezése; a `3306`-os MySQL port publikus elérésének tiltása.
   * Produkciós domain esetén HTTPS végpont biztosítása `Nginx` reverse proxy és `Let's Encrypt` tanúsítvány segítségével.

   ---

## 12. Karbantartási terv

A rendszer hosszú távú, biztonságos üzemeltetése és továbbfejlesztése az ISO/IEC 14764 szabvány szerinti négy karbantartási kategória mentén történik:

### 12.1. Hibajavító (Corrective) karbantartás
* Felhasználói visszajelzések vagy futásidejű naplók (`docker compose logs -f backend`) alapján feltárt hibák rögzítése GitHub Issue-ként (`bug` címkével).
* Javítás dedikált `fix/...` ágon, kötelezően új regressziós `Jest` teszttel (ha üzleti logikát érint) és zöld CI-ellenőrzéssel történő beolvasztással.

### 12.2. Adaptív (Adaptive) karbantartás
* A futtatókörnyezet (`Node.js 20 LTS`, `MySQL 8.0`, `React 18`, `Prisma ORM`) és az `npm` függőségek rendszeres biztonsági frissítése (`npm audit`, Docker alap-image frissítés).
* A biztonsági fejlécek értékelésének naprakészen tartása a változó **OWASP Secure Headers** ajánlásoknak és böngészőszabványoknak megfelelően.

### 12.3. Tökéletesítő (Perfective) karbantartás – `v2.0` fejlesztési irányok
A Követelményspecifikációban `v2.0`-ra ütemezett funkciók megvalósítása a meglévő architektúra bővítésével:
* **Ütemezett háttérvizsgálat és e-mail riasztás (`KÖV-08`):** Időzített feladatütemező (pl. `node-cron`) és SMTP értesítő modul integrálása a `MONITORED_SITE.isActive = true` rekordokra.
* **Weboldal szerkesztése és felügyelet szüneteltetése (`KÖV-09`):** `PATCH /api/sites/:id` végpont és felületi szerkesztő/kapcsoló hozzáadása a meglévő `isActive` mező kihasználásával.
* **Felhasználók adminisztrátori kezelése (`KÖV-10`):** Felhasználó-listázó, szerepkör-módosító és fiókfelfüggesztő végpontok az admin modulban.

### 12.4. Megelőző (Preventive) karbantartás
* **Adatbázis biztonsági mentés:** Rendszeres (napi/heti) logikai mentés ütemezése a `MySQL` konténerből (`mysqldump`), külön tárolóra mentve, periodikus visszaállítási próbával:
  ```bash
  docker compose exec db mysqldump -u secaudit_user -p secaudit > backup_$(date +%F).sql
  ```
* **Kódminőség és tesztlefedettség megőrzése:** A `GitHub Actions` CI workflow fenntartása, a ≥ 90%-os `Jest` kódlefedettség megtartása minden új üzleti modulnál.
* **Napló- és tárhelyfelügyelet:** A Docker konténernaplók méretkorlátozása (`json-file` log rotation) és az OCI VPS erőforrás-kihasználtságának időszakos ellenőrzése.

---

## 13. Fogalomszótár

* **3NF (Harmadik normálforma):** Relációs adatbázis-tervezési elv, amely kizárja az adatredundanciát és a tranzitív függőségeket, biztosítva az adatok konzisztenciáját.
* **Axios:** Ígéretalapú (`Promise`) HTTP-kliens könyvtár a `React` frontend számára a backend REST API hívások és `JWT` fejlécek kezeléséhez.
* **bcrypt:** Kriptográfiai jelszó-hashelő algoritmus beépített sózással (*salt*) és állítható számítási költséggel, amely visszafejthetetlenül tárolja a jelszavakat.
* **CI (Continuous Integration / Folyamatos integráció):** Automatizált ellenőrzési folyamat (`GitHub Actions`), amely minden kódmódosításnál lefuttatja a teszteket, megelőzve hibás kód beolvasztását a `main` ágba.
* **Docker / Docker Compose:** Konténerizációs platform és többkonténeres orchestrációs eszköz, amely a frontend, backend és adatbázis szolgáltatásokat egységes, reprodukálható környezetben futtatja.
* **HITL (Human-in-the-Loop):** Olyan fejlesztési és validációs gyakorlat, amelyben a mesterséges intelligencia által javasolt terveket vagy kódokat a felelős mérnök ellenőrzi, korrigálja és hagyja jóvá.
* **IDOR (Insecure Direct Object Reference):** Hozzáférés-vezérlési sérülékenység, amelynél egy felhasználó az erőforrás azonosítójának módosításával mások adataihoz férne hozzá; a SecAudit ezt tulajdonosi (`userId`) ellenőrzéssel előzi meg.
* **Jest:** JavaScript/Node.js egységtesztelő és kódlefedettség-mérő (*coverage*) keretrendszer.
* **JWT (JSON Web Token):** Digitálisan aláírt, kompakt tokenformátum állapotmentes (*stateless*) felhasználói hitelesítéshez és szerepkör-átadáshoz.
* **`onDelete: Cascade`:** Relációs adatbázis- és `Prisma` integritási szabály, amely egy szülőrekord (`MONITORED_SITE`) törlésekor automatikusan törli az összes hozzá hivatkozó gyermekrekordot (`SECURITY_SCAN`, `INCIDENT_LOG`).
* **ORM (Object-Relational Mapping / Prisma):** Adatelérési réteg, amely a relációs adatbázis tábláit és lekérdezéseit típusbiztos alkalmazáskódra képezi le.
* **RBAC (Role-Based Access Control):** Szerepkör-alapú hozzáférés-szabályozás (`USER`, `ADMIN`), amely a végpontok elérését a felhasználó szerepköréhez köti.
* **REST API:** HTTP-protokollra és szabványos metódusokra (`GET`, `POST`, `PATCH`, `DELETE`) épülő, JSON-formátumú kliens–szerver kommunikációs interfész.
* **SPA (Single Page Application):** Olyan egyoldalas webalkalmazás (`React 18` + `React Router v6`), amely teljes oldal-újratöltés nélkül, dinamikusan frissíti a nézeteket.
* **SSRF (Server-Side Request Forgery):** Olyan támadási mód, amely a szervert belső vagy privát hálózati címek lekérdezésére kényszerítené; ellene a `urlValidator.js` többszintű szűrője véd.
* **Swagger UI (OpenAPI):** Interaktív, böngészőben elérhető (`/api-docs`) API-dokumentációs és kipróbálási felület.