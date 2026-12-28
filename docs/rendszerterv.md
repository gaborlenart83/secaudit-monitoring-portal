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