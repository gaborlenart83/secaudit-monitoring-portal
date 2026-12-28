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