# SecAudit – Weboldal-biztonsági és Uptime Monitoring Portál

![CI Status](https://github.com/gaborlenart83/secaudit-monitoring-portal/actions/workflows/ci.yml/badge.svg)

A **SecAudit** egy konténerizált, háromrétegű webalkalmazás, amellyel a felhasználók egyetlen magyar nyelvű felületen tarthatják nyilván weboldalaikat, egy kattintással passzív biztonsági és elérhetőségi vizsgálatot (`Scan`) indíthatnak, követhetik a `0–100` pontos (`A–F`) minősítéseket, és kezelhetik az elérhetetlenségből adódó incidenseket.

---

## Fő funkciók (`v1.0`)

* **Hitelesítés és szerepkörök (`RBAC`):** Regisztráció (minimum 8 karakteres jelszó, `bcrypt` hash) és `JWT` alapú bejelentkezés három szerepkörrel (`Vendég`, `USER`, `ADMIN`).
* **Weboldalak nyilvántartása és `SSRF`-védelem:** Saját weboldalak felvétele, listázása és kaszkádolt törlése. A `urlValidator.js` kiszűri a tiltott protokollokat (`file://`, `ftp://` stb.), a `localhost` címeket és a belső/privát IPv4/IPv6 tartományokat.
* **Passzív biztonsági vizsgálat (`securityScorer.js`):** Legfeljebb 5 másodperces időkorláttal méri a HTTP státuszkódot, a válaszidőt (`ms`), a `HTTPS`, `HSTS`, `CSP` és `X-Frame-Options` meglétét, majd kiszámítja a `0–100` pontos értékelést és az `A–F` osztályzatot.
* **Automatikus incidenskezelés:** Elérhetetlenség vagy `5xx` szerverhiba esetén automatikus nyitott incidens (`INCIDENT_LOG`) keletkezik, amely a hiba elhárítása után megoldottnak jelölhető.
* **Adminisztrátori műszerfal:** Rendszerszintű statisztikák és globális weboldal-moderáció (`/api/admin/overview`, `/api/admin/sites/:id`).

---

## Technológiai stack és portok

| Réteg | Technológiák | Port |
| :--- | :--- | :---: |
| **Frontend** | React 18 (Vite), React Router v6, Bootstrap 5, Axios | `3000` |
| **Backend** | Node.js 20 LTS, Express.js, Prisma ORM, JWT, bcrypt, Swagger UI (`/api-docs`) | `5000` |
| **Adatbázis** | MySQL 8.0 (`onDelete: Cascade` relációs integritás) | `3306` |
| **DevOps & QA** | Docker, Docker Compose, Jest (43 teszt, 93,12% coverage), GitHub Actions CI | — |

---

## Gyors indítás (Docker Compose)

1. **Klónozás és környezeti változók beállítása:**
   ```bash
   git clone [https://github.com/gaborlenart83/secaudit-monitoring-portal.git](https://github.com/gaborlenart83/secaudit-monitoring-portal.git)
   cd secaudit-monitoring-portal
   ```
   A minta fájl alapján hozd létre a `.env` konfigurációt (`DATABASE_URL`, `JWT_SECRET`, MySQL jelszavak).

2. **Szolgáltatások indítása és adatbázis-migráció:**
   ```bash
   docker compose up -d --build
   docker compose exec backend npx prisma migrate deploy
   ```

3. **Elérési pontok:**
   * **Webes felület:** `http://localhost:3000`
   * **Swagger API dokumentáció:** `http://localhost:5000/api-docs`

---

## Automatizált tesztek futtatása

```bash
cd backend
npm install
npm run test:coverage
```

* **Mért eredmény:** `43 / 43 PASS` (`93,12%` Statements, `97,91%` Lines).
* A `.github/workflows/ci.yml` minden `main` push és Pull Request esetén automatikusan ellenőrzi a tesztek lefutását.

---

## Projekt dokumentáció (`docs/`)

| Dokumentum | Leírás |
| :--- | :--- |
| [Követelményspecifikáció](docs/kovetelmeny_specifikacio.md) | Megrendelői igények, üzleti folyamatok, verziózott `KÖV-01`–`KÖV-10`, mérhető `NFK-01`–`NFK-06`, riportok. |
| [Funkcionális specifikáció](docs/funkcionalis_specifikacio.md) | Végfelhasználói működés, UML Use-Case diagram, `UC-01`–`UC-06`, képernyőtervek, forgatókönyvek, mátrix. |
| [Rendszerterv](docs/rendszerterv.md) | 3-rétegű architektúra, REST API-k, Mermaid ER-diagram, pontozó algoritmus, HITL napló, telepítési és karbantartási terv. |
| [Tesztjegyzőkönyv](docs/tesztjegyzokonyv.md) | `Jest`/CI eredmények, `TC-01`–`TC-14` funkcionális és `NFT-01`–`NFT-05` nemfunkcionális tesztesetek. |
| [Átadási dokumentáció](docs/atadasi_dokumentacio.md) | Felhasználói kézikönyv, GYIK, Docker/VPS üzemeltetői útmutató, korlátozások és átvételi záradék. |