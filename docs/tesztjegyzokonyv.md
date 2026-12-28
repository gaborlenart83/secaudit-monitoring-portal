# Tesztjegyzőkönyv – SecAudit Weboldal-biztonsági és Uptime Monitoring Portál

| Dokumentum tulajdonság | Érték |
| :--- | :--- |
| **Verzió** | 2.0.0 |
| **Tesztelő (QA & Lead-Dev)** | Lénárt Gábor |
| **Tesztelt rendszerverzió** | `v1.0` alkalmazáskód + `v2.0` CI és QA finomítás (`main` ág) |
| **Tesztelési dátum** | 2026. december |
| **Tesztkörnyezet** | Docker Compose (`Frontend:3000`, `Backend:5000`, `MySQL 8.0:3306`), Node.js 20 LTS, Jest, GitHub Actions CI, Chrome/Firefox (1920×1080, 1366×768, 375 px) |
| **Státusz** | Elfogadva – Átadásra alkalmas |

---

## 1. Tesztelési cél, hatókör és dokumentációs elvek

Jelen tesztjegyzőkönyv igazolja, hogy a **SecAudit** rendszer teljesíti a Követelményspecifikációban (`KÖV-01`–`KÖV-07`, `NFK-01`–`NFK-06`), a Funkcionális specifikációban (`UC-01`–`UC-06`) és a Rendszertervben rögzített funkcionális, biztonsági és nemfunkcionális elvárásokat.

**Tesztelési szintek:**
1. **Automatizált egységtesztek (Unit Testing) és CI:** A kritikus üzleti logika (`securityScorer.js`, `urlValidator.js`) ellenőrzése `Jest` keretrendszerrel és `GitHub Actions` folyamatos integrációval.
2. **Funkcionális és REST API tesztelés (`TC-01`–`TC-14`):** A felhasználói munkafolyamatok, jogosultsági határok (`RBAC`, `IDOR`), `SSRF`-szűrés, incidenskezelés és `Swagger UI` (`/api-docs`) végpontok ellenőrzése.
3. **Nemfunkcionális, reszponzivitási és adatintegritási tesztek (`NFT-01`–`NFT-05`):** Válaszidő, 5 másodperces időtúllépés, három kijelzőméret, konténerizált indítás, `bcrypt` tárolás és `onDelete: Cascade` ellenőrzése.

*(Megjegyzés: Az RFT/AFP dokumentációs elveknek megfelelően a sikeresen lefutott tesztesetekhez nem csatolunk képernyőképeket; képi bizonyíték kizárólag nyitott vagy reprodukálásra váró hibajegy esetén készülne.)*

---

## 2. Automatizált egységtesztek (Jest) és CI eredmények

Az automatizált tesztek helyben (`npm run test:coverage`) és minden Pull Requestnél a `.github/workflows/ci.yml` munkafolyamatban automatikusan lefutnak.

| Tesztfájl | Tesztelt modul | Futtatott tesztek | Eredmény |
| :--- | :--- | :---: | :---: |
| `backend/tests/securityScorer.test.js` | `securityScorer.js` (0–100 pontozás, A–F osztályzat, elérhetetlenség, lassú válaszidő) | Minden teszt sikeres | **PASS** |
| `backend/tests/urlValidator.test.js` | `urlValidator.js` (publikus URL-ek, tiltott protokollok, `localhost`, privát/belső IPv4 és IPv6 SSRF-szűrés) | Minden teszt sikeres | **PASS** |
| **Összesen** | **Kritikus üzleti modulok (`src/utils`)** | **43 / 43** | **100% PASS** |

### Kódlefedettségi (Coverage) mutatók (`NFK-05`)

| Metrika | Elvárt küszöb (`NFK-05`) | Mért érték | Minősítés |
| :--- | :---: | :---: | :---: |
| **Statements (Utasítások)** | ≥ 90% | **93,12%** | Megfelelt |
| **Lines (Kódsorok)** | ≥ 90% | **97,91%** | Megfelelt |
| **GitHub Actions CI állapot** | Zöld build minden PR-nél | **Zöld (`Passing`)** | Megfelelt |

---

## 3. Funkcionális és REST API tesztesetek (`TC-01`–`TC-14`)

| Teszt ID | Kapcsolódó UC / KÖV | Teszteset és végrehajtott lépések | Elvárt eredmény | Tényleges eredmény | Státusz |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **TC-01** | `UC-01`, `KÖV-01` | **Sikeres regisztráció:** `/register` felületen érvényes e-mail, név és 8+ karakteres jelszó megadása (`POST /api/auth/register`). | Új `USER` rekord létrejön (`201 Created`), magyar nyelvű sikeres visszajelzés jelenik meg. | A fiók létrejött, a felhasználó bejelentkezhetett. | **PASS** |
| **TC-02** | `UC-01`, `KÖV-01`, `NFK-02` | **Túl rövid jelszó elutasítása:** Regisztrációs kísérlet 7 karakteres jelszóval (határérték-teszt). | A rendszer elutasítja a kérést (`400 Bad Request`), magyar nyelvű hibaüzenet jelzi a minimum 8 karakteres követelményt. | Regisztráció blokkolva, pontos magyar nyelvű hibaüzenet jelent meg. | **PASS** |
| **TC-03** | `UC-01`, `KÖV-01` | **Duplikált e-mail regisztráció:** Már regisztrált e-mail címmel ismételt fióklétrehozás. | A rendszer elutasítja a regisztrációt (`409 Conflict` / `400`), nem jön létre duplikált rekord. | Foglalt e-mail hibaüzenet jelent meg, az adatbázis változatlan maradt. | **PASS** |
| **TC-04** | `UC-01`, `KÖV-01`, `NFK-02` | **Bejelentkezés helyes és hibás jelszóval:** `/login` felületen előbb hibás, majd helyes jelszóval (`POST /api/auth/login`). | Hibás jelszónál `401` és általános hibaüzenet; helyes adatoknál `JWT` token kiadása és átirányítás az Irányítópultra. | Hibás belépés elutasítva; helyes belépés után megnyílt a Dashboard. | **PASS** |
| **TC-05** | `UC-06`, `KÖV-02` | **Új nyilvános weboldal felvétele:** Irányítópulton név és `https://example.com` rögzítése (`POST /api/sites`). | Új `MONITORED_SITE` rekord létrejön a bejelentkezett `userId`-hoz, azonnal megjelenik a saját listában (`GET /api/sites`). | A weboldal mentésre került és megjelent a táblázatban. | **PASS** |
| **TC-06** | `UC-06`, `KÖV-03`, `NFK-02` | **SSRF-védelem (tiltott címek):** Felvételi kísérlet `http://localhost:5000`, `http://127.0.0.1`, `http://192.168.1.1`, `http://[::1]` és `file:///etc/passwd` címekkel. | Minden tiltott protokoll és belső/privát IPv4/IPv6 cím 100%-ban elutasítva (`400 Bad Request`), magyar hibaüzenettel. | Valamennyi tiltott cím blokkolva lett, mentés nem történt. | **PASS** |
| **TC-07** | `UC-02`, `KÖV-04` | **Azonnali vizsgálat publikus HTTPS oldalra:** „Vizsgálat indítása” gomb (`POST /api/sites/:id/scan`). | Passzív lekérdezés lefut, mentésre kerül a `SECURITY_SCAN` rekord (státuszkód, válaszidő, `HTTPS`/`HSTS`/`CSP`/`X-Frame-Options`, `0–100` pont, `A–F` osztályzat). | Pontszám, osztályzat-jelvény és válaszidő azonnal frissült a felületen. | **PASS** |
| **TC-08** | `UC-02`, `KÖV-05`, `NFK-01`, `NFK-05` | **Elérhetetlen vagy 5xx hibás oldal vizsgálata:** Nem válaszoló vagy `503` státuszú tesztcím vizsgálata. | Max. 5 mp-en belül lezárul a kérés, rendszerleállás nélkül `0/100 (F)` mérés rögzül, és automatikusan nyitott (`isResolved = false`) rekord jön létre az `INCIDENT_LOG` táblában. | Timeouton belül lefutott, `F` értékelés és új nyitott incidens keletkezett. | **PASS** |
| **TC-09** | `UC-03`, `KÖV-06` | **Vizsgálati előzmények megtekintése:** Weboldal részletező nézet megnyitása (`GET /api/sites/:id/history`). | Időrendben megjelennek a korábbi `SECURITY_SCAN` mérések a 4 biztonsági fejléc állapotával és az `INCIDENT_LOG` bejegyzésekkel együtt. | Az összes korábbi mérés és fejléc-állapot pontosan megjelent. | **PASS** |
| **TC-10** | `UC-04`, `KÖV-05` | **Nyitott incidens feloldása:** Részletező nézeten a nyitott incidens melletti „Megoldva” gomb megnyomása (`PATCH /api/incidents/:id/resolve`). | Az incidens `isResolved = true` állapotra vált, a felületen „Megoldva” jelzéssel jelenik meg. | Az állapot azonnal frissült és újratöltés után is megmaradt. | **PASS** |
| **TC-11** | `UC-06`, `KÖV-02`, `NFK-06` | **Saját weboldal törlése:** Irányítópulton „Törlés” gomb megnyomása és megerősítése (`DELETE /api/sites/:id`). | A weboldal eltűnik a listából, a kapcsolódó `SECURITY_SCAN` és `INCIDENT_LOG` rekordok kaszkádoltan törlődnek. | A weboldal és minden kapcsolódó rekord maradéktalanul törlődött. | **PASS** |
| **TC-12** | `UC-05`, `NFK-02` | **Jogosultság- és IDOR-védelem:** Hitelesítés nélküli API-hívás; sima `USER` próbálja elérni `/api/admin/overview`-t vagy másik felhasználó `:id` erőforrását. | Vendégnek `401 Unauthorized`; sima `USER`-nek `403 Forbidden` (admin végpontra) vagy `403`/`404` (idegen weboldalra/incidensre). | Minden jogosulatlan kérés elutasításra került, idegen adat nem szivárgott ki. | **PASS** |
| **TC-13** | `UC-05`, `KÖV-07`, `NFK-06` | **Admin műszerfal és moderáció:** `ADMIN` fiókkal `/admin` megnyitása (`GET /api/admin/overview`) és idegen tesztoldal törlése (`DELETE /api/admin/sites/:id`). | Megjelennek a globális statisztikák és az összes weboldal; moderációs törlés után a weboldal és kapcsolódó naplói eltűnnek, a számlálók frissülnek. | Statisztikák betöltődtek, a moderációs törlés hibátlanul lefutott. | **PASS** |
| **TC-14** | Rendszerterv `7.2` | **Swagger UI ellenőrzése:** `http://<host>:5000/api-docs` megnyitása böngészőben. | Betöltődik az interaktív OpenAPI dokumentáció a végpontok listájával. | A Swagger UI hibamentesen megjelent és a végpontok kipróbálhatók voltak. | **PASS** |

---

## 4. Nemfunkcionális és reszponzivitási tesztek (`NFT-01`–`NFT-05`)

| Teszt ID | Kapcsolódó NFK | Vizsgált szempont és mérési mód | Elvárt küszöbérték | Mért / Tapasztalt eredmény | Státusz |
| :--- | :--- | :--- | :--- | :--- | :---: |
| **NFT-01** | `NFK-01` | **Válaszidő és időtúllépés:** Irányítópult és előzmények betöltési ideje DevTools Network fülön; nem válaszoló célpont vizsgálata. | Belső műveletek ≤ 2 mp; külső vizsgálat timeout ≤ 5 mp. | Belső API válaszok 50–250 ms között; elérhetetlen célpontnál 5 mp-nél lezárult a kérés. | **PASS** |
| **NFT-02** | `NFK-04` | **Reszponzivitás és magyar felület:** Minden fő képernyő ellenőrzése `1920×1080`, `1366×768` és `375 px` (mobil) nézetben. | Teljes magyar szövegezés, olvasható elrendezés vízszintes görgetés nélkül, szín + szöveg alapú osztályzatjelzés. | Mindhárom nézetben rendezett elrendezés, nincs kilógó elem, minden hibaüzenet magyar nyelvű. | **PASS** |
| **NFT-03** | `NFK-03` | **Konténerizált telepítés és hordozhatóság:** Tiszta indítás `docker compose up -d --build` paranccsal és `npx prisma migrate deploy` futtatása. | Mindhárom konténer (`frontend`, `backend`, `db`) hiba nélkül elindul Linux/Docker környezetben. | A három szolgáltatás stabilan elindult és kommunikált egymással. | **PASS** |
| **NFT-04** | `NFK-06` | **Kaszkádolt adattörlés adatbázis-szinten:** Weboldal törlése után direkt SQL / Prisma ellenőrzés a `SECURITY_SCAN` és `INCIDENT_LOG` táblákon. | 0 árva rekord marad a törölt `siteId` hivatkozással. | Egyetlen árva rekord sem maradt, az `onDelete: Cascade` szabály érvényesült. | **PASS** |
| **NFT-05** | `NFK-02` | **Jelszóvédelem adatbázis-szinten:** `USER.password` mező ellenőrzése regisztráció után. | Nyílt szövegű jelszó nem szerepelhet; `bcrypt` (`$2b$` / `$2a$`) hash tárolódik. | Minden felhasználónál sózott `bcrypt` hash szerepelt a táblában. | **PASS** |

---

## 5. Feltárt eltérések és javítási napló (Alpha → Beta / `v2.0` QA)

| Azonosító | Feltárt eltérés / hiányosság | Prioritás | Elvégzett javítás és igazolás | Állapot |
| :--- | :--- | :---: | :--- | :---: |
| **QA-01** | Az `urlValidator.js` és `securityScorer.js` határérték- és IPv6-tesztjei nem érték el a 90%-os kódlefedettséget, és nem volt automatikus CI ellenőrzés. | Magas | Új `Jest` tesztesetek hozzáadása (43/43 PASS, 93,12% Stmts, 97,91% Lines) és `.github/workflows/ci.yml` bevezetése (`#26`). | **Lezárva** |
| **QA-02** | Korábbi dokumentációkban eltérés mutatkozott a jelszó minimális hosszában (6 vs. 8 karakter) és az elméleti vs. valós API-útvonalakban. | Közepes | Egységesítés 8 karakteres jelszóminimumra és a tényleges REST végpontokra (`/api/sites`, `/api/admin/overview`) minden specifikációban (`#27`–`#36`). | **Lezárva** |
| **QA-03** | A tesztjegyzőkönyv korábbi változata sikeres tesztesetekről készült képernyőképeket tartalmazott, amelyek az RFT irányelvek szerint szükségtelenek. | Alacsony | Sikeres tesztképek eltávolítva, a jegyzőkönyv egységesített `TC-01`–`TC-14` és `NFT-01`–`NFT-05` szerkezetre átállítva (`#37`). | **Lezárva** |

---

## 6. Összesített tesztelési értékelés és átadási javaslat

* **Összes futtatott automatizált egységteszt:** `43 / 43` sikeres (`100%`), kódlefedettség: `93,12%` Statements / `97,91%` Lines.
* **Összes manuális funkcionális és API teszt (`TC-01`–`TC-14`):** `14 / 14` sikeres (`100%`).
* **Összes nemfunkcionális teszt (`NFT-01`–`NFT-05`):** `5 / 5` sikeres (`100%`).
* **Nyitott kritikus vagy blokkoló hiba:** `0`.

**Minősítés:** A SecAudit rendszer valamennyi `v1.0` funkcionális és nemfunkcionális követelményt igazoltan teljesíti, a kódbázis stabil és automatizált CI-ellenőrzéssel védett. A rendszer **átadásra alkalmas**.