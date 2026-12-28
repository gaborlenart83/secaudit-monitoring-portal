# Funkcionális specifikáció – SecAudit Weboldal-biztonsági és Uptime Monitoring Portál

**Verzió:** 2.0.0  
**Készítette:** Rendszerszervező / Elemző csapat  
**Dátum:** 2026. december  

---

## 1. A rendszer céljai és nem céljai

### 1.1. A rendszer céljai
A **SecAudit** egy böngészőből elérhető weboldal-felügyeleti és passzív biztonsági ellenőrző rendszer, amely a megrendelői igények alapján az alábbi célokat valósítja meg az **1.0-s verzióban**:

* **Központi weboldal-nyilvántartás:** A regisztrált felhasználók egyetlen webes felületen vehetik fel, tekinthetik át és törölhetik a felügyelt weboldalaikat a korábbi kézi táblázatok kiváltásával.
* **Egykattintásos elérhetőségi és biztonsági vizsgálat (Scan):** A rendszer manuális indítással, passzív módon ellenőrzi a célweboldal elérhetőségét, válaszidejét, a titkosított kapcsolat (HTTPS) használatát, valamint a három alapvető biztonsági fejléc (`HSTS`, `CSP`, `X-Frame-Options`) meglétét.
* **Közérthető értékelés és előzmények:** A mérés eredményét a nem technikai felhasználók számára is egyértelmű **0–100 pontos** értékelésként és **A–F osztályzatként** jeleníti meg, és időrendi előzményként tárolja.
* **Automatikus incidensnyitás és lezárás:** Ha egy vizsgált weboldal nem elérhető vagy szerverhibával válaszol, a rendszer automatikusan nyitott hibajegyet (incidenst) rögzít, amelyet a felhasználó a hiba elhárítása után megoldottnak jelölhet.
* **Biztonságos, szerepkörönként elkülönített működés:** Három szerepkör (Vendég, Felhasználó, Adminisztrátor) szigorú szétválasztása, a felhasználók adatainak egymástól való elszigetelése, valamint a belső/privát hálózati címek ellenőrzésének tiltása (SSRF-védelem).
* **Adminisztrátori áttekintés és moderáció:** Rendszerszintű összesítő nézet és weboldal-moderációs lehetőség biztosítása az adminisztrátorok számára.

### 1.2. A rendszer nem céljai (tudatos korlátozások az 1.0-s verzióban)
Az 1.0-s átadás hatókörének tiszta lehatárolása érdekében a rendszer **nem** valósítja meg az alábbi funkciókat:

* **Aktív sérülékenység-vizsgálat és port-szkennelés:** A rendszer jogi és biztonsági okokból nem végez port-szkennelést, terheléses próbát, jelszópróbálgatást vagy aktív behatolásvizsgálatot; kizárólag nyilvános HTTP/HTTPS válaszadatokat elemez.
* **Ütemezett háttérvizsgálat és e-mail értesítés (`v2.0`):** Az időzített (pl. 5–15 percenkénti) automatikus háttérellenőrzés és az incidensekről küldött e-mailes/SMS-es riasztás nem része az 1.0-s kiadásnak.
* **Weboldal-adatok szerkesztése és felügyelet szüneteltetése (`v2.0`):** A felvett weboldal nevének/URL-jének utólagos módosítása és a figyelés átmeneti inaktiválása nem tartozik az 1.0-s verzióhoz (módosítás helyett a weboldal törölhető és újra felvehető).
* **Felhasználói fiókok adminisztrátori kezelése (`v2.0`):** Az adminisztrátor az 1.0-s verzióban a statisztikákat látja és a weboldalakat moderálhatja; a regisztrált felhasználók külön listázása, szerepkör-módosítása vagy felfüggesztése későbbi verzió feladata.
* **Elfelejtett jelszó e-mailes visszaállítása és kétfaktoros hitelesítés:** Az 1.0-s verzió külső levelezőszerver-integráció nélkül működik.

---

## 2. Jelenlegi helyzet leírása

A megrendelő webüzemeltetéssel foglalkozó kisvállalkozása jelenleg kézi módszerekkel és szétszórt eszközökkel tartja nyilván és ellenőrzi az ügyfelek weboldalait. A felügyelt webcímek listája megosztott táblázatkezelőben, a korábbi hibajelzések pedig különálló e-mailekben szerepelnek, ami gyorsan elavul és nehezen áttekinthető.

A weboldalak elérhetőségét a munkatársak böngészőben, egyenként ellenőrzik, a biztonsági beállítások (HTTPS, biztonsági HTTP-fejlécek) meglétéhez pedig külön böngészős fejlesztői eszközöket vagy parancssori segédprogramokat kell használniuk. Ennek következtében a szerverleállások gyakran csak ügyfélpanasz után derülnek ki, a hibák időtartama és feloldása nincs egységesen naplózva, az ügyfelek pedig nem kapnak könnyen értelmezhető, egységes visszajelzést weboldaluk biztonsági állapotáról.

---

## 3. Jelenlegi üzleti folyamatok modellje

A követelményspecifikációban feltárt jelenlegi működés az alábbi kézi folyamatokra épül:

* **Ügyféloldal nyilvántartásba vétele:** Megrendelés beérkezése => webüzemeltető megnyitja a megosztott táblázatot => rögzíti a weboldal nevét, URL-jét és az ügyfél adatait => mentés.
* **Kézi elérhetőség- és biztonságellenőrzés:** Webüzemeltető böngészőben egyesével megnyitja a táblázatban lévő oldalakat => szemrevételezi a betöltést és a válaszidőt => fejlesztői eszközzel ellenőrzi a HTTPS-t és a biztonsági fejléceket => kötetlen feljegyzést készít.
* **Üzemzavar (incidens) kezelése:** Ügyfél jelzi a leállást => munkatárs ellenőrzi és elhárítja a hibát => e-mailben visszajelez, központi hibanyilvántartás és lezárási időbélyeg nélkül.
* **Weboldal kivezetése:** Szerződés lejárta => sor törlése a táblázatból => a kapcsolódó e-mailek szétszórtan megmaradnak.

---

## 4. Igényelt üzleti folyamatok modellje

A SecAudit rendszer a fenti munkafolyamatokat egységes, böngészőből használható folyamatokra cseréli, pontosítva a felhasználói interakciókat és a rendszer válaszait:

* **Regisztráció és bejelentkezés (Vendég):** A látogató a portál megnyitásakor a bejelentkező vagy a regisztrációs képernyőre érkezik => regisztrációnál érvényes e-mail címet és legalább 8 karakteres jelszót ad meg => érvényes adatoknál a rendszer létrehozza a fiókot és belépésre készen jelzi vissza; bejelentkezéskor a szerepkörének megfelelő irányítópult töltődik be.
* **Weboldal felvétele (Felhasználó):** A bejelentkezett felhasználó az irányítópulton megadja a weboldal megnevezését és nyilvános HTTP/HTTPS címét => a rendszer azonnal ellenőrzi a formátumot és kiszűri a belső/helyi hálózati címeket => érvényes cím esetén a weboldal megjelenik a felhasználó saját listájában.
* **Azonnali vizsgálat indítása (Felhasználó):** A felhasználó kiválaszt egy saját weboldalt és elindítja a vizsgálatot => a rendszer passzívan lekérdezi a céloldalt (legfeljebb 5 másodperces időkorláttal) => rögzíti a státuszkódot, a válaszidőt, a HTTPS és a biztonsági fejlécek állapotát => kiszámítja a 0–100 pontos értékelést és az A–F osztályzatot => megjeleníti az eredményt a listában és elmenti az előzmények közé.
* **Incidens automatikus megnyitása és feloldása (Rendszer + Felhasználó):** Ha a vizsgálat során a céloldal nem elérhető vagy 5xx szerverhibát ad, a rendszer automatikusan nyitott incidenst rögzít => a felhasználó látja a nyitott incidenst a weboldal részleteinél => a hiba külső elhárítása után a „Megoldva” művelettel lezárja az incidenst, amelyhez a rendszer lezárási időpontot ment.
* **Előzmények megtekintése és weboldal törlése (Felhasználó):** A felhasználó a weboldal részletező felületén időrendben áttekintheti a korábbi vizsgálatokat és a fejlécek részleteit; ha egy weboldalra már nincs szükség, megerősítés után törölheti azt az összes hozzá tartozó előzménnyel és incidenssel együtt.
* **Rendszeráttekintés és moderáció (Adminisztrátor):** Az adminisztrátor az admin műszerfalon látja az összesített rendszerstatisztikákat és az összes felhasználó által felvett weboldal listáját, valamint egy lépésben törölheti a szabálytalan vagy felesleges weboldalakat.

---

## 5. Pontosított követelménylista

Az alábbi követelménylista a követelményspecifikációból átemelt, az **1.0-s kiadásban megvalósítandó** funkcionális és nemfunkcionális elvárásokat rögzíti. *(A `KÖV-08`, `KÖV-09` és `KÖV-10` jelű `v2.0` igények az 1.2-es pontnak megfelelően későbbi verzióba ütemezettek.)*

### 5.1. Megvalósítandó funkcionális követelmények (`v1.0`)

| ID | Név | Felhasználói elvárás (pontosított tartalom) |
| :--- | :--- | :--- |
| **KÖV-01** | Regisztráció és bejelentkezés | E-mail cím és minimum 8 karakteres jelszó alapú fióklétrehozás és bejelentkezés; hibás adatok, foglalt e-mail cím vagy rövid jelszó esetén magyar nyelvű hibaüzenet. |
| **KÖV-02** | Saját weboldalak kezelése | Új weboldal felvétele (név + URL), saját weboldalak listázása a legutóbbi állapottal/osztályzattal, valamint saját weboldal és kapcsolódó előzményeinek/incidenseinek törlése. |
| **KÖV-03** | URL-validáció és SSRF-védelem | Kizárólag publikus `http://` és `https://` címek engedélyezése; a `localhost`, a belső/privát IPv4 és IPv6 tartományok, valamint a tiltott protokollok elutasítása érthető hibaüzenettel. |
| **KÖV-04** | Azonnali biztonsági és elérhetőségi scan | Egykattintásos vizsgálat, amely rögzíti a HTTP státuszkódot, a válaszidőt (ms), a HTTPS-t, a `HSTS`, `CSP` és `X-Frame-Options` fejléceket, és kiszámítja a 0–100 pontos értékelést (A–F osztályzat). |
| **KÖV-05** | Incidensgenerálás és feloldás | Elérhetetlenség vagy 5xx hiba esetén automatikus nyitott incidens rögzítése; felhasználói „Megoldva” művelettel történő lezárás időbélyeggel. |
| **KÖV-06** | Vizsgálati előzmények | A kiválasztott weboldalhoz tartozó korábbi vizsgálatok és biztonsági fejléc-eredmények időrendi listázása. |
| **KÖV-07** | Admin műszerfal és moderáció | Kizárólag adminisztrátor által elérhető összesített statisztika és globális weboldallista moderációs törlési lehetőséggel. |

### 5.2. Megvalósítandó nemfunkcionális követelmények (`v1.0`)

| ID | Név | Mérhető elvárás |
| :--- | :--- | :--- |
| **NFK-01** | Válaszidő és időtúllépés | Felületi és adatlekérdezési műveletek ≤ 2 másodperc alatt válaszolnak; külső weboldal vizsgálata legfeljebb 5 másodperces időtúllépéssel fut. |
| **NFK-02** | Hozzáférés- és adatvédelem | Minimum 8 karakteres, visszafejthetetlenül tárolt jelszavak; jogosulatlan vagy hitelesítetlen kérések, illetve belső hálózati URL-ek 100%-os elutasítása. |
| **NFK-03** | Platformfüggetlenség | Linux alapú szerverkörnyezetben konténerizáltan futtatható, modern asztali és mobil böngészőkből telepítés nélkül elérhető. |
| **NFK-04** | Magyar nyelvű, reszponzív felület | Teljesen magyar nyelvű felület, vízszintes görgetés nélküli megjelenés asztali (1920×1080), laptop (1366×768) és mobil (375 px) kijelzőkön. |
| **NFK-05** | Hibatűrés és tesztelhetőség | Elérhetetlen céloldal nem okoz rendszerhibát; a pontozási és URL-ellenőrzési logika ≥ 90%-os automatizált egységteszt-lefedettséggel bír. |
| **NFK-06** | Adatkonzisztencia | Weboldal törlésekor az összes hozzá tartozó vizsgálati előzmény és incidens automatikusan, maradéktalanul törlődik. |

---

## 6. Használati esetek

### 6.1. Szerepkörök (Aktorok)

A rendszer három, egymástól egyértelműen elkülönített szerepkört kezel:

* **Vendég (nem bejelentkezett látogató):** A portál nyilvános belépési felületét látja; új felhasználói fiókot regisztrálhat és meglévő fiókjával bejelentkezhet. A felügyelt weboldalakhoz és vizsgálati adatokhoz belépés nélkül nem fér hozzá.
* **Regisztrált felhasználó (Üzemeltető):** Hitelesítés után kizárólag a saját fiókjához tartozó weboldalakat kezelheti: új oldalakat vehet fel, azonnali vizsgálatokat indíthat, visszanézheti a vizsgálati előzményeket, lezárhatja a nyitott incidenseket, illetve törölheti saját oldalait.
* **Adminisztrátor:** Rendelkezik a regisztrált felhasználók minden jogosultságával, emellett eléri az adminisztrátori műszerfalat, ahol rendszerszintű statisztikákat láthat és moderálhatja (törölheti) a rendszerben rögzített bármely weboldalt.

### 6.2. Használatieset-diagram (UML Use-Case)

Az alábbi diagram bemutatja a szerepkörök és a rendszer fő használati esetei közötti kapcsolatokat, valamint a kötelező (`«include»`) és feltételes (`«extend»`) részfolyamatokat:

```mermaid
flowchart LR
    Vendeg["Vendég<br/>(Nem bejelentkezett)"]
    User["Regisztrált felhasználó<br/>(Üzemeltető)"]
    Admin["Adminisztrátor"]

    Admin -. "örökli jogosultságait" .-> User

    subgraph SecAudit ["SecAudit Rendszer (v1.0)"]
        UC01(["UC-01: Regisztráció és bejelentkezés"])
        UC06(["UC-06: Saját weboldal felvétele, listázása és törlése"])
        UC02(["UC-02: Azonnali biztonsági és elérhetőségi vizsgálat"])
        UC03(["UC-03: Vizsgálati előzmények megtekintése"])
        UC04(["UC-04: Nyitott incidens feloldása"])
        UC05(["UC-05: Admin műszerfal és weboldal-moderáció"])
        INC_URL(["URL-ellenőrzés és SSRF-védelem"])
        EXT_INC(["Automatikus incidensnyitás"])
    end

    Vendeg --> UC01
    User --> UC06
    User --> UC02
    User --> UC03
    User --> UC04
    Admin --> UC05

    UC06 -. "«include»" .-> INC_URL
    UC02 -. "«include»" .-> INC_URL
    EXT_INC -. "«extend»" .-> UC02
```

**Az ábra szöveges magyarázata:** A **Vendég** kizárólag a regisztrációt és a bejelentkezést (`UC-01`) kezdeményezheti. A **Regisztrált felhasználó** a saját weboldalai kezeléséhez (`UC-06`), az azonnali biztonsági vizsgálathoz (`UC-02`), az előzmények megtekintéséhez (`UC-03`) és a nyitott incidensek feloldásához (`UC-04`) fér hozzá. Az **Adminisztrátor** örökli a regisztrált felhasználó valamennyi jogosultságát, és kiegészítő jogosultságként eléri az admin műszerfalat és moderációt (`UC-05`). Mind a weboldal felvétele (`UC-06`), mind a vizsgálat indítása (`UC-02`) kötelezően magában foglalja (`«include»`) az URL-ellenőrzést és a belső hálózati címek tiltását (SSRF-védelem). Amennyiben a vizsgálat során a célweboldal elérhetetlen vagy szerverhibát ad vissza, a folyamat feltételesen (`«extend»`) kiegészül egy automatikus incidens megnyitásával.

### 6.3. Részletes használatieset-leírások

#### UC-01 – Regisztráció és bejelentkezés
* **Kapcsolódó követelmények:** `KÖV-01`, `NFK-02`
* **Elsődleges szereplő:** Vendég
* **Rövid leírás:** A látogató új felhasználói fiókot hoz létre, vagy meglévő e-mail címével és jelszavával belép a rendszerbe.
* **Előfeltételek:** A felhasználó nincs bejelentkezve, és megnyitotta a SecAudit portált böngészőjében.
* **Normál lefutás (Regisztráció):**
  1. A vendég a belépési oldalról átvált a **Regisztráció** felületre.
  2. Megadja érvényes e-mail címét és egy legalább **8 karakter hosszú** jelszót, majd elküldi az űrlapot.
  3. A rendszer ellenőrzi az e-mail cím formátumát, egyediségét és a jelszó minimális hosszát.
  4. A rendszer elmenti az új fiókot (a jelszót visszafejthetetlen formában tárolva), és sikeres regisztrációs visszajelzést jelenít meg.
* **Normál lefutás (Bejelentkezés):**
  1. A vendég a **Bejelentkezés** felületen megadja e-mail címét és jelszavát, majd megnyomja a Belépés gombot.
  2. A rendszer ellenőrzi a megadott belépési adatokat.
  3. Sikeres azonosítás után a rendszer betölti a felhasználó szerepkörének megfelelő irányítópultot.
* **Alternatív / kivételes ágak:**
  * *Túl rövid jelszó vagy hibás e-mail formátum:* A rendszer elutasítja a regisztrációt, és magyar nyelvű hibaüzenetben jelzi a javítandó mezőt (pl. „A jelszónak legalább 8 karakter hosszúnak kell lennie”).
  * *Már foglalt e-mail cím:* A rendszer figyelmezteti a felhasználót, hogy a megadott e-mail címmel már létezik fiók.
  * *Hibás bejelentkezési adatok:* A rendszer megtagadja a belépést, és általános hibaüzenetet jelenít meg („Hibás e-mail cím vagy jelszó”) anélkül, hogy felfedné, melyik adat volt helytelen.
* **Utófeltételek:** Regisztráció esetén létrejön az új felhasználói fiók; bejelentkezés esetén aktív felhasználói munkamenet nyílik, és a felhasználó hozzáfér a szerepköréhez tartozó felületekhez.

---

#### UC-02 – Azonnali biztonsági és elérhetőségi vizsgálat (Scan)
* **Kapcsolódó követelmények:** `KÖV-03`, `KÖV-04`, `KÖV-05`, `NFK-01`, `NFK-05`
* **Elsődleges szereplő:** Regisztrált felhasználó (vagy Adminisztrátor)
* **Rövid leírás:** A felhasználó egy kattintással elindítja a kiválasztott weboldal elérhetőségi és passzív biztonsági ellenőrzését.
* **Előfeltételek:** A felhasználó be van jelentkezve, és rendelkezik legalább egy felvett weboldallal.
* **Normál lefutás:**
  1. A felhasználó az irányítópulton vagy a weboldal részletező nézetén megnyomja a **Vizsgálat indítása (Scan)** gombot a kiválasztott weboldalnál.
  2. A rendszer a művelet idejére folyamatjelzést mutat, és újból ellenőrzi, hogy a weboldal címe továbbra is publikus, engedélyezett URL-e (SSRF-védelem).
  3. A rendszer passzív HTTP/HTTPS lekérdezést küld a célweboldalnak legfeljebb 5 másodperces időkorláttal.
  4. A rendszer kiértékeli a HTTP státuszkódot, a válaszidőt (ms), a HTTPS meglétét, valamint a `HSTS`, `CSP` és `X-Frame-Options` biztonsági fejléceket.
  5. A rendszer kiszámítja a 0–100 pontos biztonsági pontszámot és az A–F osztályzatot, elmenti a mérést az előzmények közé, és frissíti a weboldal kártyáján/sorában megjelenő jelvényt.
* **Alternatív / kivételes ágak:**
  * *A célweboldal elérhetetlen, időtúllépés történik vagy 5xx szerverhiba érkezik:* A rendszer `0` pontot és `F` osztályzatot rögzít a vizsgálati előzményekbe, a felület hibamentesen továbbműködik, és a rendszer automatikusan új **Nyitott** incidenst hoz létre (feltéve, hogy a weboldalhoz még nincs nyitott incidens vagy új hibaeseményként rögzítendő).
  * *Tiltott belső hálózati cím észlelése:* A rendszer megtagadja a lekérdezést és biztonsági hibaüzenetet jelenít meg.
* **Utófeltételek:** Az új vizsgálati eredmény elmentésre és megjelenítésre kerül; elérhetetlenség vagy 5xx hiba esetén nyitott incidens keletkezik.

---

#### UC-03 – Vizsgálati előzmények és fejléc-részletek megtekintése
* **Kapcsolódó követelmények:** `KÖV-06`, `NFK-01`, `NFK-04`
* **Elsődleges szereplő:** Regisztrált felhasználó (vagy Adminisztrátor)
* **Rövid leírás:** A felhasználó megtekinti egy kiválasztott weboldal korábbi vizsgálati naplóját és a biztonsági fejlécek részletes állapotát.
* **Előfeltételek:** A felhasználó be van jelentkezve, és rendelkezik legalább egy felvett weboldallal.
* **Normál lefutás:**
  1. A felhasználó az irányítópulton kiválaszt egy saját weboldalt a **Részletek** (vagy a weboldal neve) megnyitásával.
  2. A rendszer betölti a weboldal részletező felületét, amelyen időrendben (legfrissebbel elöl) megjelennek a korábbi vizsgálatok.
  3. A felhasználó áttekinti az egyes mérések időpontját, HTTP státuszkódját, válaszidejét (ms), pontszámát, A–F osztályzatát, valamint a HTTPS, HSTS, CSP és X-Frame-Options beállítások meglétét vagy hiányát.
* **Alternatív / kivételes ágak:**
  * *A weboldalon még nem történt vizsgálat:* A rendszer üres állapotú tájékoztató üzenetet jelenít meg, és felajánlja az első azonnali vizsgálat elindítását.
  * *Más felhasználó weboldalának megnyitási kísérlete:* A rendszer megtagadja a hozzáférést, az idegen oldal adatai nem jelennek meg.
* **Utófeltételek:** A felhasználó teljes körű képet kap a weboldal korábbi mérési eredményeiről és hiányzó biztonsági beállításairól.

---

#### UC-04 – Nyitott incidens feloldása
* **Kapcsolódó követelmények:** `KÖV-05`, `NFK-02`
* **Elsődleges szereplő:** Regisztrált felhasználó (vagy Adminisztrátor)
* **Rövid leírás:** A felhasználó egy automatikusan megnyitott elérhetőségi hibajegyet (incidenst) a probléma elhárítása után megoldottnak jelöl.
* **Előfeltételek:** A felhasználó be van jelentkezve, és valamely saját weboldalánál legalább egy **Nyitott** státuszú incidens szerepel.
* **Normál lefutás:**
  1. A felhasználó megnyitja az érintett weboldal részleteit vagy az incidensek listáját.
  2. Azonosítja a nyitott incidenst (hiba oka, keletkezés időpontja).
  3. A hiba elhárítása után megnyomja az incidens mellett található **Megoldva** gombot.
  4. A rendszer átállítja az incidens állapotát **Megoldva** státuszra, rögzíti a lezárás időpontját, és azonnal frissíti a listát.
* **Alternatív / kivételes ágak:**
  * *Már lezárt incidens:* A „Megoldva” művelet nem jelenik meg vagy nem hajtható végre újra, a rendszer a lezárás időpontját mutatja.
  * *Jogosulatlan módosítási kísérlet:* Más felhasználó incidensének lezárását a rendszer elutasítja.
* **Utófeltételek:** Az incidens állapota lezárt (`Megoldva`) lesz a rögzített időbélyeggel együtt, a nyitott incidensek számlálója csökken.

---

#### UC-05 – Adminisztrátori műszerfal és weboldal-moderáció
* **Kapcsolódó követelmények:** `KÖV-07`, `NFK-02`, `NFK-06`
* **Elsődleges szereplő:** Adminisztrátor
* **Rövid leírás:** Az adminisztrátor áttekinti a teljes rendszer összesített statisztikáit és a felhasználók által felvett összes weboldalt, valamint szükség esetén moderációs céllal törölhet weboldalakat.
* **Előfeltételek:** A felhasználó **Adminisztrátor** szerepkörrel be van jelentkezve.
* **Normál lefutás:**
  1. Az adminisztrátor a navigációs menüből megnyitja az **Admin műszerfal** felületet.
  2. A rendszer megjeleníti az összesített mutatókat (regisztrált felhasználók, felügyelt weboldalak, végrehajtott vizsgálatok és nyitott incidensek száma), valamint az összes felvett weboldal globális táblázatát (tulajdonos e-mail címével együtt).
  3. Szabálytalan, hibás vagy felesleges bejegyzés esetén az adminisztrátor megnyomja az adott sor melletti **Törlés** gombot és megerősíti a műveletet.
  4. A rendszer eltávolítja a kiválasztott weboldalt az összes hozzá tartozó vizsgálati előzménnyel és incidenssel együtt, majd frissíti a táblázatot és a statisztikákat.
* **Alternatív / kivételes ágak:**
  * *Sima felhasználó vagy vendég próbálja elérni az admin felületet:* A rendszer megtagadja a hozzáférést, a felület és a globális adatok nem töltődnek be (jogosultsági hiba / visszairányítás).
  * *Törlés megszakítása:* Ha az adminisztrátor a megerősítő ablakban a Mégse opciót választja, semmilyen adat nem törlődik.
* **Utófeltételek:** Az adminisztrátor naprakész képet kap a rendszer állapotáról; moderáció esetén a kiválasztott weboldal és kapcsolódó adatai véglegesen törlődnek.

---

#### UC-06 – Saját weboldal felvétele, listázása és törlése
* **Kapcsolódó követelmények:** `KÖV-02`, `KÖV-03`, `NFK-02`, `NFK-06`
* **Elsődleges szereplő:** Regisztrált felhasználó (vagy Adminisztrátor)
* **Rövid leírás:** A felhasználó új felügyelendő weboldalt ad hozzá saját listájához, áttekinti a meglévő oldalait, illetve törli a már nem szükséges bejegyzéseket.
* **Előfeltételek:** A felhasználó be van jelentkezve a rendszerbe.
* **Normál lefutás (Weboldal felvétele és listázása):**
  1. A felhasználó az irányítópulton kitölti az **Új weboldal hozzáadása** űrlapot (megnevezés és nyilvános `http://` vagy `https://` URL).
  2. Megnyomja a **Hozzáadás** gombot.
  3. A rendszer ellenőrzi a mezők kitöltöttségét, az URL formátumát és lefuttatja a belső hálózati címek elleni szűrést (SSRF-védelem).
  4. Érvényes cím esetén a rendszer elmenti a weboldalt a felhasználó fiókjához, és azonnal megjeleníti a saját weboldalak listájában.
* **Normál lefutás (Saját weboldal törlése):**
  1. A felhasználó a saját weboldalainak listájában kiválasztja a törölni kívánt oldalt, és megnyomja a **Törlés** gombot.
  2. A megjelenő megerősítő párbeszédablakban jóváhagyja a törlést.
  3. A rendszer véglegesen törli a weboldalt, valamint a hozzá tartozó összes vizsgálati előzményt és incidenst, majd frissíti a listát.
* **Alternatív / kivételes ágak:**
  * *Tiltott protokoll vagy belső/helyi cím megadása (pl. `localhost`, privát IP-cím, `ftp://`, `file://`):* A rendszer elutasítja a mentést, és egyértelmű magyar nyelvű hibaüzenetben jelzi a tiltás okát.
  * *Hiányzó név vagy érvénytelen URL formátum:* A rendszer validációs hibaüzenetet jelenít meg, mentés nem történik.
  * *Törlés megszakítása:* A felhasználó visszalép a megerősítő ablakban, a weboldal és előzményei változatlanok maradnak.
* **Utófeltételek:** Felvétel esetén az új weboldal megjelenik a felhasználó listájában és vizsgálhatóvá válik; törlés esetén a weboldal és minden kapcsolódó rekordja maradéktalanul eltűnik a rendszerből.

---

## 7. Képernyőtervek

Az alábbi vázlatok a SecAudit portál négy fő képernyőjének elrendezését és felhasználói felületi elemeit mutatják be. A felület minden képernyőn magyar nyelvű, és automatikusan alkalmazkodik asztali, laptop és mobil kijelzőkhöz.

### 7.1. Bejelentkezés és regisztráció képernyő (Vendég)

```text
+-------------------------------------------------------------------+
|  SecAudit – Weboldal-biztonsági és Uptime Monitoring Portál       |
+-------------------------------------------------------------------+
|                                                                   |
|                +-----------------------------------+              |
|                |  [ Bejelentkezés ]  [ Regisztráció ]             |
|                |                                   |              |
|                |  E-mail cím:                      |              |
|                |  [ pelda@ceg.hu                 ] |              |
|                |                                   |              |
|                |  Jelszó (min. 8 karakter):        |              |
|                |  [ ••••••••••••                 ] |              |
|                |                                   |              |
|                |  [!] Hibaüzenet sáv (ha hibás)    |              |
|                |                                   |              |
|                |         [   Belépés   ]           |              |
|                +-----------------------------------+              |
|                                                                   |
+-------------------------------------------------------------------+
```

* **Cél és hozzáférés:** Nem bejelentkezett látogatók (vendégek) belépési pontja (`UC-01`).
* **Fő elemek:** Váltógomb a **Bejelentkezés** és **Regisztráció** nézet között, e-mail cím és jelszó beviteli mezők, kiemelt magyar nyelvű hibaüzenet-sáv (pl. túl rövid, 8 karakternél kevesebb jelszó, már foglalt e-mail cím vagy hibás belépési adatok esetén), valamint a küldés gomb.

---

### 7.2. Felhasználói irányítópult (Dashboard)

```text
+-------------------------------------------------------------------+
| SecAudit   [ Irányítópult ]  [ Admin* ]       pelda@ceg.hu [Kilép]|
+-------------------------------------------------------------------+
|  Új weboldal hozzáadása                                           |
|  Megnevezés: [ Céges Főoldal    ]  URL: [ [https://pelda.hu](https://pelda.hu)      ] |
|  [ + Hozzáadás ]   (i) Csak nyilvános http:// vagy https:// cím   |
+-------------------------------------------------------------------+
|  Saját felügyelt weboldalaim                                      |
|  +-------------------------------------------------------------+  |
|  | Weboldal         | Állapot  | Osztályzat | Válaszidő | Műv. |  |
|  |------------------+----------+------------+-----------+------|  |
|  | Céges Főoldal    | Elérhető |  A (95/100)|   184 ms  | [S]  |  |
|  | [https://pelda.hu](https://pelda.hu) |  200 OK  |            |           | [R]  |  |
|  |                  |          |            |           | [T]  |  |
|  |------------------+----------+------------+-----------+------|  |
|  | Teszt Portál     | HIBA     |  F (0/100) |    —      | [S]  |  |
|  | [https://rossz.hu](https://rossz.hu) |  503 / 0 |  1 nyitott |           | [R]  |  |
|  |                  |          |  incidens  |           | [T]  |  |
|  +-------------------------------------------------------------+  |
|  Jelmagyarázat: [S] Vizsgálat (Scan) | [R] Részletek | [T] Törlés |
+-------------------------------------------------------------------+
  *Az "Admin" menüpont kizárólag Adminisztrátor szerepkörrel látható.
```

* **Cél és hozzáférés:** Bejelentkezett felhasználók fő munkafelülete (`UC-02`, `UC-06`).
* **Fő elemek:**
  * **Felső navigációs sáv:** Aktív felhasználó azonosítása, kijelentkezés, illetve adminisztrátori jogosultság esetén átjárás az Admin műszerfalra.
  * **Új weboldal űrlap:** Megnevezés és nyilvános URL megadása. Helyi vagy privát cím (pl. `localhost`, belső IP) megadásakor azonnal magyar nyelvű biztonsági hibaüzenet jelenik meg.
  * **Weboldalak listája:** Minden oldalhoz megjeleníti a nevet, URL-t, utolsó HTTP státuszt, a színkódolt és szöveggel is ellátott A–F osztályzat-jelvényt, a válaszidőt, az esetleges nyitott incidens jelzését, valamint a három fő műveletet (**Vizsgálat indítása**, **Részletek**, **Törlés** megerősítéssel).

---

### 7.3. Weboldal részletező képernyő (Előzmények és incidensek)

```text
+-------------------------------------------------------------------+
| SecAudit   [ <- Vissza az irányítópultra ]    pelda@ceg.hu [Kilép]|
+-------------------------------------------------------------------+
|  Céges Főoldal ([https://pelda.hu](https://pelda.hu))           [ Azonnali vizsgálat ]|
+-------------------------------------------------------------------+
|  Incidensek                                                       |
|  +-------------------------------------------------------------+  |
|  | Kezdet           | Hiba oka               | Állapot / Műv.  |  |
|  |------------------+------------------------+-----------------|  |
|  | 2026-12-20 09:14 | Szerverhiba (HTTP 503) | Nyitott [Megold]|  |
|  | 2026-12-15 18:02 | Oldal nem elérhető     | Megoldva 18:30  |  |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
|  Vizsgálati előzmények (legfrissebb elöl)                         |
|  +-------------------------------------------------------------+  |
|  | Időpont      | Kód | Válasz | Pont / Jegy | HTTPS|HSTS|CSP|XFO|
|  |--------------+-----+--------+-------------+------+----+---+---|
|  | 12-20 10:05  | 200 | 184 ms | 100  [ A ]  |  OK  | OK |OK |OK |
|  | 12-20 09:14  | 503 |   —    |   0  [ F ]  |  OK  | —  | — | — |
|  | 12-19 14:22  | 200 | 310 ms |  65  [ C ]  |  OK  | ❌ |❌ |OK |
|  +-------------------------------------------------------------+  |
+-------------------------------------------------------------------+
```

* **Cél és hozzáférés:** Egy kiválasztott saját weboldal előzményeinek és hibajegyeinek részletes nézete (`UC-02`, `UC-03`, `UC-04`).
* **Fő elemek:**
  * **Fejléc és gyorsvizsgálat:** A kiválasztott weboldal neve, kattintható URL-je és egy helyben indítható **Azonnali vizsgálat** gomb.
  * **Incidensek blokk:** A felmerült elérhetőségi hibák listája (nyitás időpontja, hiba leírása, aktuális állapot). A nyitott incidensek mellett megjelenik a **Megoldva** gomb, lezárás után pedig a megoldás időbélyege látható.
  * **Vizsgálati előzmények táblázat:** Időrendi napló minden korábbi mérésről, külön oszlopban feltüntetve a HTTPS, HSTS, CSP és X-Frame-Options biztonsági elemek meglétét vagy hiányát.

---

### 7.4. Adminisztrátori műszerfal (Admin Dashboard)

```text
+-------------------------------------------------------------------+
| SecAudit   [ Irányítópult ]  [ *Admin* ]     admin@ceg.hu [Kilép] |
+-------------------------------------------------------------------+
|  Rendszerszintű áttekintés                                        |
|  +-------------+  +-------------+  +-------------+  +-----------+ |
|  | Felhasználók|  | Weboldalak  |  | Vizsgálatok |  |  Nyitott  | |
|  |      12     |  |      34     |  |     248     |  | incidens:2| |
|  +-------------+  +-------------+  +-------------+  +-----------+ |
+-------------------------------------------------------------------+
|  Összes felügyelt weboldal (Moderáció)                            |
|  +-------------------------------------------------------------+  |
|  | Weboldal         | URL                  | Tulajdonos  | Műv. | |
|  |------------------+----------------------+-------------+------| |
|  | Céges Főoldal    | [https://pelda.hu](https://pelda.hu)     | peter@...   | [T]  | |
|  | Webshop Béta     | [https://shop.hu](https://shop.hu)      | eva@...     | [T]  | |
|  | Régi Tesztoldal  | [http://teszt.hu](http://teszt.hu)      | bela@...    | [T]  | |
|  +-------------------------------------------------------------+  |
|  [T] Moderációs törlés (megerősítő ablakkal, kapcsolódó adatokkal)|
+-------------------------------------------------------------------+
```

* **Cél és hozzáférés:** Kizárólag **Adminisztrátor** szerepkörrel elérhető rendszerszintű nézet (`UC-05`).
* **Fő elemek:** Négy összesítő statisztikai kártya (felhasználók, weboldalak, futtatott vizsgálatok és nyitott incidensek száma), valamint a teljes rendszerben szereplő weboldalak táblázata a tulajdonos e-mail címével és a moderációs **Törlés** gombbal.

---

## 8. Forgatókönyvek (Scenariók)

Az alábbi életszerű használati történetek bemutatják, hogyan zajlik a rendszer napi használata a különböző szerepkörök szemszögéből.

### 8.1. Regisztráció, új ügyféloldal felvétele és sikeres biztonsági vizsgálat
**Szereplő:** Péter, webüzemeltető munkatárs (először Vendég, majd Regisztrált felhasználó).

Péter új ügyfél weboldalát veszi át üzemeltetésre. Megnyitja böngészőjében a SecAudit portált, és a **Regisztráció** fülre kattint. Megadja céges e-mail címét és egy 10 karakteres jelszót (amely megfelel a minimum 8 karakteres követelménynek), majd elküldi az űrlapot. A sikeres regisztráció után bejelentkezik, és megérkezik az üres **Irányítópultra**.

A felső űrlapon megadja az ügyfél weboldalának nevét (*„Alfa Webáruház”*) és címét (`https://alfa-shop.hu`), majd a **Hozzáadás** gombra kattint. A weboldal megjelenik a listában. Péter rákattint a **Vizsgálat indítása** gombra: néhány száz ezredmásodperc múlva a rendszer megjeleníti a **85/100 – B** jelvényt és a `215 ms` válaszidőt. Péter megnyitja a **Részletek** nézetet, ahol azonnal látja, hogy a HTTPS, a CSP és az X-Frame-Options rendben van, de a **HSTS** fejléc még hiányzik — ezt feljegyzi a következő karbantartási feladatai közé.

### 8.2. Tiltott belső hálózati cím elutasítása (SSRF-védelem)
**Szereplő:** Péter, regisztrált felhasználó.

Péter véletlenül a saját gépén futó fejlesztői címet (`http://localhost:8080`) vagy egy belső irodai szerver címét (`http://192.168.1.10`) próbálja felvenni az irányítópulton. A **Hozzáadás** gomb megnyomásakor a rendszer azonnal blokkolja a kérést, nem menti el a címet, és egyértelmű piros hibaüzenetben jelzi, hogy a helyi és belső hálózati címek ellenőrzése biztonsági okból tiltott. Péter kijavítja a címet a nyilvános domainre, amelyet a rendszer már hiba nélkül elfogad.

### 8.3. Szerverleállás észlelése, automatikus incidens és feloldás
**Szereplő:** Péter, regisztrált felhasználó.

Egy későbbi ellenőrzéskor az egyik ügyfél webszervere átmenetileg nem válaszol (vagy `503` szerverhibát ad). Amikor Péter elindítja a vizsgálatot, a rendszer legfeljebb 5 másodperc elteltével lezárja a várakozást, `0/100 – F` eredményt rögzít a vizsgálati előzményekbe, és a felület hibamentes működése mellett automatikusan létrehoz egy **Nyitott** incidenst.

Péter újraindítja az érintett webszervert, majd visszatér a SecAudit felületre, és újra lefuttatja a vizsgálatot, amely már `200 OK` eredménnyel zárul. Ezután a weboldal **Részletek** oldalán a nyitott incidens mellett megnyomja a **Megoldva** gombot. Az incidens státusza azonnal **Megoldva** állapotra vált a lezárás pontos időpontjával együtt, így a kimaradás és a helyreállítás utólag is visszakereshető marad.

### 8.4. Adminisztrátori ellenőrzés és moderáció
**Szereplő:** Anna, üzemeltetési vezető (Adminisztrátor).

Anna az adminisztrátori fiókjával belépve megnyitja a felső menüből az **Admin műszerfal** nézetet. A statisztikai kártyákról leolvassa az aktuális felhasználó-, weboldal-, vizsgálat- és nyitott incidensszámot. A globális weboldallistában észreveszi, hogy egy korábbi, már megszűnt projekt tesztoldala még mindig bent maradt az egyik kolléga fiókjában. A sor végén a **Törlés** gombra kattint, megerősíti a felugró párbeszédablakban a törlést, mire a rendszer eltávolítja a weboldalt az összes kapcsolódó mérésével és incidensével együtt, és azonnal frissíti az összesítő számlálókat.

---

## 9. Funkció – Követelmény megfeleltetési táblázat

Az alábbi nyomonkövethetőségi mátrix igazolja, hogy a követelményspecifikációból átvett valamennyi **1.0-s verziójú** funkcionális és nemfunkcionális követelmény maradéktalanul le van fedve a használati esetekben és a felhasználói felületen.

### 9.1. Funkcionális követelmények megfeleltetése (`v1.0`)

| Követelmény ID | Követelmény neve | Kapcsolódó használati eset | Érintett képernyő / funkció | Státusz (`v1.0`) |
| :--- | :--- | :--- | :--- | :---: |
| **KÖV-01** | Felhasználói regisztráció és bejelentkezés | `UC-01` | Bejelentkezés és Regisztráció képernyő (`7.1`), 8 karakteres jelszóvalidáció | Megvalósított |
| **KÖV-02** | Saját weboldalak nyilvántartása (felvétel, listázás, törlés) | `UC-06` | Felhasználói irányítópult (`7.2`) – űrlap, saját lista, törlés megerősítéssel | Megvalósított |
| **KÖV-03** | URL-ellenőrzés és SSRF-védelem | `UC-06`, `UC-02` | Új weboldal felvétele (`7.2`) és vizsgálat indítása – belső/privát IP és tiltott protokoll szűrése | Megvalósított |
| **KÖV-04** | Azonnali biztonsági és elérhetőségi vizsgálat (Scan) | `UC-02` | Irányítópult (`7.2`) és Részletező (`7.3`) – Vizsgálat gomb, 0–100 pont és A–F jelvény | Megvalósított |
| **KÖV-05** | Automatikus incidensgenerálás és incidensfeloldás | `UC-02`, `UC-04` | Weboldal részletező (`7.3`) – Incidensek blokk, „Megoldva” művelet időbélyeggel | Megvalósított |
| **KÖV-06** | Vizsgálati előzmények megtekintése | `UC-03` | Weboldal részletező (`7.3`) – Vizsgálati előzmények táblázat fejléc-részletekkel | Megvalósított |
| **KÖV-07** | Adminisztrátori műszerfal és weboldal-moderáció | `UC-05` | Adminisztrátori műszerfal (`7.4`) – statisztikai kártyák, globális lista, moderációs törlés | Megvalósított |

*(Megjegyzés: A `KÖV-08`, `KÖV-09` és `KÖV-10` követelmények a `1.2.` fejezet szerint tudatosan a `v2.0` fejlesztési fázisba ütemezettek.)*

### 9.2. Nemfunkcionális követelmények megfeleltetése (`v1.0`)

| Követelmény ID | Követelmény neve | Lefedettség a funkcionális működésben |
| :--- | :--- | :--- |
| **NFK-01** | Válaszidő és vizsgálati időtúllépés | Az irányítópult és részletező nézetek ≤ 2 mp alatt töltenek be; az `UC-02` vizsgálat legfeljebb 5 másodperces időkorláttal fut. |
| **NFK-02** | Adatvédelem, hozzáférés- és SSRF-védelem | Minimum 8 karakteres jelszó (`UC-01`), szerepkör- és tulajdonos-alapú elszigetelés (`UC-03`–`UC-06`), 100%-os SSRF-szűrés (`UC-02`, `UC-06`). |
| **NFK-03** | Platformfüggetlenség és könnyű üzemeltetés | Böngészőből telepítés nélkül elérhető webes felület, konténerizált Linux-kompatibilis szerveroldallal. |
| **NFK-04** | Magyar nyelvű, reszponzív felhasználói felület | Mind a négy képernyő (`7.1`–`7.4`) teljes egészében magyar nyelvű, asztali és mobil nézetre optimalizált, szöveges visszajelzésekkel. |
| **NFK-05** | Hibatűrés és automatizált tesztelhetőség | Elérhetetlen célweboldal esetén szabályozott `F` értékelés és incidensnyitás (`UC-02`); a pontozási és URL-szűrő logika ≥ 90% egységteszt-lefedettséggel igazolt. |
| **NFK-06** | Kaszkádolt adattörlés és adatkonzisztencia | Saját (`UC-06`) és adminisztrátori (`UC-05`) weboldaltörléskor minden kapcsolódó vizsgálati előzmény és incidens is automatikusan törlődik. |

---

## 10. Fogalomszótár

* **Állapotjelző (Osztályzat A–F):** A biztonsági és elérhetőségi vizsgálat 0–100 pontos eredményének betűjeles összefoglalása (`A`: 90–100, `B`: 75–89, `C`: 60–74, `D`: 40–59, `F`: 0–39 vagy elérhetetlen oldal).
* **CSP (Content-Security-Policy):** Biztonsági HTTP-fejléc, amely meghatározza, milyen forrásokból tölthet be a böngésző szkripteket és tartalmakat a vizsgált weboldalon.
* **HSTS (HTTP Strict-Transport-Security):** Biztonsági HTTP-fejléc, amely előírja a böngészőnek, hogy kizárólag titkosított HTTPS kapcsolatot használjon az adott weboldallal.
* **Incidens:** Elérhetetlenség vagy 5xx szerverhiba esetén automatikusan megnyíló hibajegy, amely „Nyitott” állapotból a felhasználó jóváhagyásával „Megoldva” állapotba állítható.
* **Irányítópult (Dashboard):** A bejelentkezett felhasználó fő képernyője, ahol a saját felügyelt weboldalait, azok legutóbbi értékelését és a gyors műveleteket látja.
* **Moderáció:** Adminisztrátori jogosultság, amely lehetővé teszi bármely felhasználó által felvett szabálytalan vagy felesleges weboldal eltávolítását a rendszerből.
* **Passzív vizsgálat (Scan):** Olyan ellenőrzés, amely nem módosítja és nem támadja a célweboldalt, csupán egy szabványos böngészőkéréshez hasonlóan lekérdezi annak válaszidejét, státuszkódját és HTTP-fejléceit.
* **SSRF-védelem:** Biztonsági szűrés, amely megakadályozza, hogy a felhasználó a szerver belső vagy helyi hálózatán lévő címeket (`localhost`, privát IP-tartományok) ellenőriztessen a rendszerrel.
* **Szerepkör:** A felhasználó jogosultsági szintje a rendszerben (Vendég, Regisztrált felhasználó vagy Adminisztrátor).
* **X-Frame-Options:** Biztonsági HTTP-fejléc, amely megvédi a weboldalt attól, hogy más oldalak észrevétlenül beágyazzák (kattintáseltérítés elleni védelem).