# Követelményspecifikáció – SecAudit Weboldal-biztonsági és Uptime Monitoring Portál

**Verzió:** 2.0.0  
**Készítette:** Megrendelői oldal (webüzemeltetői igények alapján)  
**Dátum:** 2026. december  

---

## 1. Vezetői összefoglaló (Áttekintés)

Webfejlesztéssel és ügyféloldalak üzemeltetésével foglalkozó kisvállalkozásunk több tucat üzleti weboldal, bemutatkozó portál és webáruház folyamatos működéséért felel. Feladatunk, hogy ügyfeleink weboldalai megbízhatóan elérhetők legyenek, gyorsan válaszoljanak, és alapvető webes biztonsági beállításaik (titkosított kapcsolat, biztonsági HTTP-fejlécek) megfeleljenek a modern elvárásoknak.

Jelen dokumentum célja egy olyan, internetböngészőből elérhető weboldal-felügyeleti és biztonsági ellenőrző rendszer (**SecAudit**) megrendelői követelményeinek rögzítése, amely kiváltja a jelenlegi kézi ellenőrzést és táblázatos nyilvántartást, központi felületet ad az üzemeltetőknek és ügyfeleknek, valamint naplózza a felmerülő elérhetőségi hibákat (incidenseket).

---

## 2. Jelenlegi helyzet leírása

Vállalkozásunk jelenleg nem rendelkezik egységes, célzott weboldal-monitoring és biztonsági ellenőrző rendszerrel. A felügyelt ügyféloldalak nyilvántartása és ellenőrzése ad-hoc, manuális módon történik:

* **Töredezett nyilvántartás:** Az üzemeltetett weboldalak listáját, a felelős kapcsolattartókat és a korábbi hibákat egy megosztott táblázatkezelő fájlban és e-mailekben vezetjük. Ez a nyilvántartás gyorsan elavul, és nem ad azonnali képet arról, mely oldalak működnek éppen hibásan.
* **Kézi elérhetőség-ellenőrzés:** A munkatársak reggelenként vagy ügyfélpanasz után böngészőben, egyesével nyitják meg a weboldalakat annak ellenőrzésére, hogy az oldal betöltődik-e és megfelelő-e a válaszideje. Gyakran csak akkor értesülünk egy szerverleállásról vagy 500-as hibáról, amikor már maga az ügyfél telefonál.
* **Biztonsági beállítások nehézkes vizsgálata:** Annak ellenőrzése, hogy egy weboldal használ-e HTTPS titkosítást, illetve küldi-e az alapvető védelmi fejléceket (például a kattintáseltérítés vagy adatlopás elleni beállításokat), jelenleg csak böngészős fejlesztői eszközökkel vagy parancssori segédprogramokkal történik. Ezek eredményét nem tudjuk érthető, egységes értékelésként megmutatni a nem informatikus ügyfeleknek.
* **Követhetetlen hibakezelés:** Ha egy weboldal átmenetileg elérhetetlenné válik, a hiba kezdetének és elhárításának időpontja nem kerül automatikusan rögzítésre, így utólag nehéz visszakeresni, melyik ügyféloldalnál fordultak elő visszatérő kimaradások.
* **Költséges alternatívák:** A piacon elérhető nagyvállalati felügyeleti szolgáltatások havi előfizetési díja magas, kezelőfelületük túl összetett egy kis csapat vagy KKV számára, és sok esetben csak az elérhetőséget nézik, a webes biztonsági fejléceket nem értékelik egy közös pontrendszerben.

---

## 3. Vágyálomrendszer leírása

Vállalkozásunk egy egyszerűen kezelhető, átlátható, interneten keresztül bárhonnan elérhető webes alkalmazást szeretne, amely egy helyen egyesíti az elérhetőség-ellenőrzést (uptime monitoring), az alapvető webes biztonsági fejlécek vizsgálatát és a hibák (incidensek) nyilvántartását.

A megrendelt rendszerrel szembeni fő elvárásaink a következők:

* **Önkiszolgáló weboldal-nyilvántartás és biztonsági vizsgálat:** A regisztrált felhasználók saját fiókjukba belépve felvehessék a felügyelni kívánt weboldalaikat, törölhessék a már nem aktuális oldalakat, és egyetlen kattintással azonnali ellenőrzést indíthassanak.
* **Közérthető biztonsági értékelés:** A rendszer minden ellenőrzéskor vizsgálja a weboldal elérhetőségét, válaszidejét, a HTTPS használatát és a legfontosabb biztonsági fejlécek meglétét, majd az eredményt egy **0–100 pontos skálán és A–F iskolai osztályzattal** foglalja össze, hogy az ügyfelek és vezetők számára is egy pillantással érthető legyen az oldal állapota.
* **Vizsgálati napló és incidenskezelés:** Minden ellenőrzés eredménye maradjon meg visszakereshető előzményként. Ha egy vizsgált weboldal elérhetetlen vagy szerverhibát ad vissza, a rendszer automatikusan nyisson meg egy nyitott hibajegyet (incidenst), amelyet a felhasználó a hiba elhárítása után megoldottnak jelölhet.
* **Szerepkörök elkülönítése:** A látogatók (vendégek) a rendszerbe belépés nélkül csak a bejelentkezési és regisztrációs felületet érjék el. A regisztrált felhasználók kizárólag a saját weboldalaikat láthassák és kezelhessék, míg az adminisztrátorok átfogó képet kapjanak a rendszer egészéről és jogosultak legyenek a felvett weboldalak moderálására.
* **Platformfüggetlenség és könnyű üzemeltethetőség:** A rendszer szabványos webes technológiákkal készüljön, ne függjön kereskedelmi operációs rendszertől (nem elfogadható kizárólag Microsoft Windows környezetben futtatható megoldás). A felhasználói felület legyen reszponzív, így asztali számítógépen, tableten és okostelefonon is kényelmesen használható legyen.
* **Jövőbeli bővíthetőség (vágyálom funkciók):** A későbbi verziókban szeretnénk, ha a rendszer időzítetten, a háttérben automatikusan is ellenőrizné a weboldalakat (például 5–15 percenként), e-mailben értesítést küldene leállás esetén, lehetővé tenné a felvett weboldalak adatainak módosítását és átmeneti szüneteltetését, valamint az adminisztrátorok külön felületen kezelhetnék a regisztrált felhasználói fiókokat is.

---

## 4. A rendszerre vonatkozó törvények, rendeletek, szabványok és ajánlások

A rendszer tervezése, megvalósítása és üzemeltetése során az alábbi jogszabályi előírásokat, biztonsági ajánlásokat és műszaki szabványokat kell betartani:

### Jogszabályi előírások
* **Az Európai Parlament és a Tanács (EU) 2016/679 rendelete (GDPR):** A rendszer felhasználók személyes adatait (e-mail cím, felhasználói fiókadatok) kezeli, ezért biztosítani kell az adatminimalizálást, a jelszavak visszafejthetetlen tárolását, valamint a jogosulatlan hozzáférés elleni védelmet.
* **2011. évi CXII. törvény (Infotv.):** Az információs önrendelkezési jogról és az információszabadságról szóló hazai adatvédelmi szabályozás betartása a felhasználói nyilvántartás során.
* **2012. évi C. törvény (Btk.) 423. § – Információs rendszer vagy adat megsértése:** A biztonsági ellenőrző funkció kizárólag nyilvános HTTP/HTTPS válaszfejlécek passzív lekérdezését végezheti. Szigorúan tilos a célrendszerek jogosulatlan port-szkennelése, terheléses támadása vagy aktív sérülékenység-kihasználása, továbbá meg kell akadályozni, hogy a rendszer belső vagy helyi hálózati címeket kérdezzen le (SSRF-védelem).

### Szabványok és szakmai ajánlások
* **OWASP Secure Headers Project és OWASP Top 10 ajánlások:** A weboldalak értékelése során ellenőrzött biztonsági fejlécek (`Strict-Transport-Security`, `Content-Security-Policy`, `X-Frame-Options`) és maga a monitoring portál védelme (hitelesítés, jogosultságkezelés, SSRF elleni szűrés) az OWASP irányelveire épül.
* **W3C webes szabványok (HTML5, CSS3) és RFC 9110 (HTTP/1.1):** A webes felhasználói felület és a weboldal-ellenőrző modul szabványos, böngészőfüggetlen technológiákra támaszkodjon.
* **WCAG 2.1 (A/AA szintű ajánlások):** A kezelőfelület legyen jól olvasható, megfelelő kontrasztú, és az állapotjelzések (A–F osztályzatok, hibajelzések) ne csak színnel, hanem szöveges felirattal is megkülönböztethetők legyenek.

---

## 5. Jelenlegi üzleti folyamatok modellje

### Üzleti szereplők (szervezeten kívüli)
* **Ügyfél (weboldal-tulajdonos):** Megbízó, aki weboldala elérhetőségének és alapvető biztonsági állapotának felügyeletét igényli, és hiba esetén panaszt vagy visszajelzést küld.
* **Külső célweboldal (webszerver):** A felügyelt nyilvános internetes felület, amelynek válaszát és biztonsági fejléceit ellenőrizni kell.

### Üzleti munkatársak (szervezeten belüli)
* **Webüzemeltető munkatárs:** A weboldalak napi szintű ellenőrzését, a hibák feljegyzését és elhárítását végző dolgozó.
* **Üzemeltetési vezető (adminisztrátor):** Az ügyféloldalak összességét felügyelő vezető, aki a nyilvántartás rendben tartásáért felel.

### Üzleti entitások
* **Weboldal-nyilvántartó táblázat:** Megosztott táblázatkezelő fájl a felügyelt URL-ekkel és kapcsolattartókkal.
* **Ügyfél-weboldal:** A felügyelet alá vont nyilvános webcím.
* **E-mailes hibanapló:** Kézzel írt levelek és üzenetek a korábbi leállásokról.
* **Biztonsági ellenőrzési jegyzet:** Böngészős fejlesztői eszközökkel vagy parancssorral kinyert, kötetlen formátumú feljegyzések.

### Jelenlegi üzleti folyamatok
* **5.1. Új ügyféloldal nyilvántartásba vétele:** Ügyfél megrendeli a weboldal felügyeletét => Webüzemeltető munkatárs megnyitja a megosztott táblázatot => rögzíti a weboldal nevét, URL-jét és az ügyfél elérhetőségét => elmenti a fájlt.
* **5.2. Weboldal elérhetőségének és biztonságának kézi ellenőrzése:** Webüzemeltető munkatárs megnyitja a böngészőt => egyesével betölti a táblázatban szereplő webcímeket => szemrevételezi, hogy az oldal elérhető-e és gyorsan tölt-e be => fejlesztői eszközzel egyenként ellenőrzi a HTTPS-t és a biztonsági fejléceket => eredményt kézzel feljegyzi vagy szóban közli.
* **5.3. Üzemzavar (incidens) észlelése és kezelése:** Ügyfél telefonon vagy e-mailben jelzi, hogy a weboldal nem elérhető => Webüzemeltető munkatárs manuálisan ellenőrzi a hibát => elhárítja a problémát => e-mailben visszajelez az ügyfélnek, de a leállás időpontja és lezárása nem kerül központi naplóba.
* **5.4. Weboldal kivezetése a felügyeletből:** Szerződés lejárta esetén az üzemeltetési vezető vagy munkatárs megnyitja a táblázatot => kitörli a weboldal sorát => a korábbi hibákra vonatkozó levelek szétszórtan megmaradnak a postafiókokban.

---

## 6. Igényelt üzleti folyamatok modellje

Az új rendszer egységesíti és központosítja a fenti folyamatokat, szerepkörönként elkülönített hozzáféréssel.

### Online folyamatok vendégek (nem bejelentkezett látogatók) számára
* **6.1. Regisztráció:** Vendég megnyitja a portált => Regisztráció felület kiválasztása => e-mail cím és legalább 8 karakteres jelszó megadása => adatok ellenőrzése => felhasználói fiók létrehozása és visszajelzés.
* **6.2. Bejelentkezés:** Vendég megnyitja a Bejelentkezés felületet => e-mail cím és jelszó megadása => jogosultság ellenőrzése => szerepkörnek megfelelő irányítópult betöltése.

### Online folyamatok regisztrált felhasználók (üzemeltetők) számára
* **6.3. Új weboldal felvétele:** Bejelentkezés => Weboldal hozzáadása űrlap kitöltése (megnevezés, nyilvános HTTP/HTTPS URL) => rendszer ellenőrzi az URL formátumát és tiltja a belső/helyi hálózati címeket => érvényes cím esetén mentés a felhasználó saját listájába.
* **6.4. Azonnali biztonsági és elérhetőségi vizsgálat (Scan):** Bejelentkezés => saját weboldal kiválasztása => Azonnali vizsgálat indítása => rendszer lekérdezi a célweboldalt => kiértékeli a válaszidőt, a HTTPS meglétét és a biztonsági fejléceket => kiszámítja a 0–100 pontos értékelést és az A–F osztályzatot => eredmény mentése az előzményekbe => elérhetetlenség vagy 5xx szerverhiba esetén automatikus nyitott incidens létrehozása.
* **6.5. Vizsgálati előzmények megtekintése:** Bejelentkezés => adott weboldal részleteinek megnyitása => korábbi mérések időrendi listájának, pontszámainak, válaszidejeinek és fejléc-állapotainak áttekintése.
* **6.6. Incidens kezelése és feloldása:** Bejelentkezés => nyitott incidensek listájának megtekintése => hiba elhárítása a célrendszeren => „Megoldva” gomb megnyomása => incidens státuszának lezárása időbélyeggel.
* **6.7. Saját weboldal törlése:** Bejelentkezés => weboldal kiválasztása => törlés kezdeményezése és megerősítése => weboldal és a hozzá tartozó összes vizsgálati előzmény, valamint incidens törlése.

### Online folyamatok adminisztrátorok számára
* **6.8. Rendszerszintű áttekintés:** Adminisztrátori bejelentkezés => Admin műszerfal megnyitása => összesített rendszerstatisztikák és a rendszerben rögzített valamennyi weboldal áttekintése.
* **6.9. Weboldal moderálása:** Adminisztrátori bejelentkezés => Admin műszerfal => szabálytalan vagy inaktív weboldal kiválasztása => törlés végrehajtása a kapcsolódó naplóadatokkal együtt.

### Igényelt üzleti folyamat lefutása (úszósávos aktivitásdiagram)

Az alábbi úszósávos aktivitásdiagram a rendszer központi üzleti folyamatát — az azonnali biztonsági és elérhetőségi vizsgálatot, valamint az esetleges incidens feloldását — mutatja be a résztvevő szereplők felelősségi körei szerint:

```mermaid
flowchart TD
    subgraph Felhasznalo ["Felhasználó (Üzemeltető)"]
        Start((Kezdet))
        U1["Weboldal kiválasztása és vizsgálat indítása"]
        U2["Eredmény (0–100 pont, A–F) és fejlécek megtekintése"]
        U3["Hiba elhárítása után incidens megoldottnak jelölése"]
        End((Vége))
    end

    subgraph Rendszer ["SecAudit Rendszer"]
        S1{"URL érvényes és publikus?"}
        S_Err["Tiltott vagy hibás cím elutasítása, hibaüzenet"]
        S2["Válaszidő, HTTPS és biztonsági fejlécek értékelése"]
        S3["0–100 pont és A–F osztályzat mentése az előzményekbe"]
        S4{"Az oldal elérhető? (HTTP < 500)"}
        S5["Nyitott incidens automatikus rögzítése"]
        S6["Incidens lezárása (Megoldva státusz)"]
    end

    subgraph Celoldal ["Külső célweboldal"]
        C1["Passzív HTTP/HTTPS kérés fogadása és válaszadás"]
    end

    Start --> U1
    U1 --> S1
    S1 -- "[Nem]" --> S_Err
    S_Err --> End
    S1 -- "[Igen]" --> C1
    C1 --> S2
    S2 --> S3
    S3 --> S4
    S4 -- "[Igen]" --> U2
    U2 --> End
    S4 -- "[Nem]" --> S5
    S5 --> U3
    U3 --> S6
    S6 --> End
```

**Az ábra szöveges magyarázata:** A folyamat három úszósávra oszlik: a **Felhasználó (Üzemeltető)** indítja el a vizsgálatot, a **SecAudit Rendszer** végzi az ellenőrzést és az adattárolást, a **Külső célweboldal** pedig a vizsgált webszerver. A rendszer első lépésben ellenőrzi, hogy a megadott URL érvényes és nyilvános internetes cím-e (a belső/privát hálózati címeket biztonsági okból elutasítja). Érvényes cím esetén lekérdezi a célweboldalt, kiértékeli a válaszidőt, a HTTPS-t és a biztonsági fejléceket, majd rögzíti az eredményt. Ha az oldal elérhető (HTTP státuszkód < 500), a felhasználó azonnal megtekintheti az osztályzatot és a részleteket; ha az oldal nem elérhető vagy szerverhibát ad, a rendszer automatikusan nyitott incidenst hoz létre, amelyet a felhasználó a hiba kijavítása után megoldottnak jelölhet.

---

## 7. Követelménylista

### 7.1. Rendszerszerepkörök

A rendszer három, egymástól egyértelműen elkülönített szerepkört kezel:

* **Vendég (nem hitelesített látogató):** Belépés nélkül kizárólag a bejelentkezési és a regisztrációs felületet érheti el; a védett adatokhoz és vizsgálati funkciókhoz nincs hozzáférése.
* **Regisztrált felhasználó (Üzemeltető):** Bejelentkezés után saját fiókjában weboldalakat vehet fel és törölhet, azonnali biztonsági és elérhetőségi vizsgálatot indíthat, megtekintheti saját oldalai vizsgálati előzményeit, valamint megoldottnak jelölheti a hozzá tartozó nyitott incidenseket. Más felhasználók adataihoz és az adminisztrátori felülethez nem fér hozzá.
* **Adminisztrátor:** Rendelkezik a regisztrált felhasználók összes jogosultságával, emellett hozzáfér az adminisztrátori műszerfalhoz, ahol megtekintheti a rendszerszintű statisztikákat, láthatja a rendszerben rögzített összes weboldalt, és moderációs céllal törölheti a szabálytalan vagy inaktív oldalakat.

### 7.2. Funkcionális követelmények

Az alábbi táblázat a rendszer funkcionális követelményeit sorolja fel modulonként és verziószám szerint elkülönítve (`1.0`: jelenlegi átadás kötelező elemei; `2.0`: későbbi fejlesztési / vágyálom funkciók).

| Modul | ID | Név | V. | Kifejtés |
| :--- | :--- | :--- | :---: | :--- |
| Hitelesítés | **KÖV-01** | Felhasználói regisztráció és bejelentkezés | 1.0 | A vendég érvényes e-mail címmel és legalább 8 karakteres jelszóval új felhasználói fiókot regisztrálhat, majd e-mail címmel és jelszóval bejelentkezhet. Hibás adatok vagy túl rövid jelszó esetén a rendszer érthető magyar nyelvű hibaüzenetet ad, és megakadályozza a hozzáférést. |
| Weboldal-kezelés | **KÖV-02** | Saját weboldalak nyilvántartása (felvétel, listázás, törlés) | 1.0 | A bejelentkezett felhasználó felvehet új felügyelendő weboldalt (megnevezés és nyilvános HTTP/HTTPS URL), megtekintheti saját weboldalainak listáját a legutóbbi állapottal együtt, valamint törölheti saját oldalait (a hozzájuk tartozó összes előzménnyel és incidenssel együtt). |
| Biztonság / Scanner | **KÖV-03** | URL-ellenőrzés és belső hálózati címek tiltása (SSRF-védelem) | 1.0 | A rendszer csak szabványos, nyilvános `http://` és `https://` címeket fogadhat el. Minden helyi, belső vagy privát hálózati címet (`localhost`, belső IPv4/IPv6 tartományok, nem engedélyezett protokollok) kötelezően el kell utasítania mind felvételkor, mind vizsgálat indításakor. |
| Biztonság / Scanner | **KÖV-04** | Azonnali biztonsági és elérhetőségi vizsgálat (Scan) és értékelés | 1.0 | A felhasználó egy kattintással azonnali vizsgálatot indíthat saját weboldalára. A rendszer passzívan lekérdezi a célweboldalt, rögzíti a HTTP státuszkódot, a válaszidőt (ms), a HTTPS meglétét, valamint a fő biztonsági fejlécek (`HSTS`, `CSP`, `X-Frame-Options`) meglétét, majd ezekből kiszámítja a 0–100 pontos biztonsági értéket és az A–F osztályzatot. |
| Incidenskezelés | **KÖV-05** | Automatikus incidensgenerálás és incidensfeloldás | 1.0 | Ha egy vizsgálat során a célweboldal nem elérhető vagy 5xx szerverhibát ad vissza, a rendszer automatikusan nyitott hibaeseményt (incidenst) hoz létre időbélyeggel. A felhasználó a hiba elhárítása után a felületen megoldottnak jelölheti az incidenst, amelynek lezárási időpontját a rendszer rögzíti. |
| Monitoring | **KÖV-06** | Vizsgálati előzmények megtekintése | 1.0 | A felhasználó minden saját weboldalához időrendi listában visszanézheti a korábbi vizsgálatok eredményeit (időpont, státuszkód, válaszidő, pontszám, osztályzat és az egyes biztonsági fejlécek állapota). |
| Adminisztráció | **KÖV-07** | Adminisztrátori műszerfal és weboldal-moderáció | 1.0 | Az adminisztrátor külön felületen áttekintheti a rendszer összesített mutatóit (felhasználók, felügyelt weboldalak, futtatott vizsgálatok, nyitott incidensek száma), listázhatja az összes felhasználó által felvett weboldalt, és törölheti a szabálytalan vagy felesleges bejegyzéseket. Sima felhasználók számára ez a felület tiltott. |
| Monitoring | **KÖV-08** | Ütemezett háttérvizsgálat és e-mail értesítés | 2.0 | A rendszer felhasználói beavatkozás nélkül, beállítható időközönként (pl. 5–15 percenként) automatikusan ellenőrzi a felvett weboldalakat, és új incidens keletkezésekor e-mailben értesíti az oldal tulajdonosát. |
| Weboldal-kezelés | **KÖV-09** | Weboldal adatainak szerkesztése és felügyelet szüneteltetése | 2.0 | A felhasználó módosíthatja a már felvett weboldalak nevét vagy URL-jét, valamint átmenetileg inaktívra állíthatja a felügyeletet (pl. tervezett karbantartás idejére) a korábbi adatok törlése nélkül. |
| Adminisztráció | **KÖV-10** | Felhasználói fiókok adminisztrációja | 2.0 | Az adminisztrátor külön listában megtekintheti a regisztrált felhasználókat, módosíthatja szerepkörüket, illetve indokolt esetben felfüggesztheti a hozzáférésüket. |

### 7.3. Nemfunkcionális követelmények

| Modul | ID | Név | V. | Kifejtés |
| :--- | :--- | :--- | :---: | :--- |
| Teljesítmény | **NFK-01** | Válaszidő és vizsgálati időtúllépés | 1.0 | A felhasználói felület és a belső adatlekérdezések normál hálózati körülmények között legfeljebb 2 másodpercen belül válaszolnak. A külső célweboldalak ellenőrzése legfeljebb 5 másodperces időtúllépéssel (timeout) fut, így egy nem válaszoló szerver nem blokkolja a rendszert. |
| Biztonság | **NFK-02** | Adatvédelem, hozzáférés- és SSRF-védelem | 1.0 | A felhasználói jelszavak legalább 8 karakteresek és kizárólag visszafejthetetlen formában tárolhatók. Hitelesítés nélküli vagy szerepkörön kívüli kérések 100%-át el kell utasítani. A belső/privát IPv4 és IPv6 címekre, valamint tiltott protokollokra irányuló vizsgálati próbálkozások 100%-át blokkolni kell. |
| Hordozhatóság | **NFK-03** | Platformfüggetlenség és könnyű üzemeltetés | 1.0 | A rendszer nem függhet kereskedelmi operációs rendszertől (nem lehet kizárólag Microsoft Windows környezethez kötött). Linux alapú szerverkörnyezetben konténerizáltan, reprodukálható módon telepíthetőnek kell lennie, kliensoldalon pedig szabványos modern böngészőkből (pl. Chrome/Edge, Firefox) telepítés nélkül használható. |
| Használhatóság | **NFK-04** | Magyar nyelvű, reszponzív felhasználói felület | 1.0 | A kezelőfelület teljesen magyar nyelvű, átlátható, és automatikusan alkalmazkodik asztali (1920×1080), laptop (1366×768) és mobil (375 px szélesség) kijelzőméretekhez vízszintes görgetés nélkül. Minden felhasználói műveletről egyértelmű, szöveges visszajelzést ad. |
| Megbízhatóság | **NFK-05** | Hibatűrés és automatizált tesztelhetőség | 1.0 | Egy célweboldal hibás válasza, lejárt tanúsítványa vagy elérhetetlensége nem okozhatja az alkalmazás leállását. A kritikus üzleti logika (biztonsági pontozás és URL-ellenőrzés) legalább 90%-os automatizált egységteszt-lefedettséggel és automatikus integrációs ellenőrzéssel rendelkezik. |
| Adatintegritás | **NFK-06** | Kaszkádolt adattörlés és adatkonzisztencia | 1.0 | Egy felügyelt weboldal törlésekor a rendszer automatikusan és maradéktalanul eltávolítja a hozzá tartozó összes korábbi vizsgálati rekordot és incidenst is, megelőzve az árva vagy inkonzisztens adatok felhalmozódását. |

---

## 8. Irányított és szabad szöveges riportok szövege

A követelmények pontos feltárása érdekében kétlépcsős egyeztetés történt a megrendelő képviselőjével: először kötetlen, szabad riportban hangzottak el az alapigények, majd irányított kérdőívvel számszerűsítettük a nemfunkcionális elvárásokat és a verzióhatárokat.

### 8.1. Szabad riport kivonata

**Kérdező:** *Hogyan kellene működnie az új rendszernek, és milyen napi problémát oldjon meg?*

**Megrendelő:**  
> „Jelenleg több ügyfélweboldalt tartunk karban, és elegünk van abból, hogy minden reggel kézzel nyitogatjuk meg őket böngészőben, meg Excelben vezetjük, hogy kinek melyik oldala hol fut. Egy olyan egyszerű, webes portált szeretnénk, ahová a kollégáink — vagy akár később az ügyfeleink is — be tudnak regisztrálni és belépni. Belépés után mindenki fel tudja venni a saját weboldalait, és egy gombnyomással meg tudja nézni, hogy elérhető-e az oldal, mennyire gyors, van-e rajta HTTPS, és rendben vannak-e az alapvető biztonsági fejlécei.  
> Fontos, hogy ne csak nyers technikai adatokat kapjunk, hanem egy érthető, 0-tól 100-ig terjedő pontszámot és egy A-tól F-ig tartó osztályzatot, mert ezt az ügyfelek is azonnal megértik. A korábbi ellenőrzéseket vissza lehessen nézni, ha pedig egy oldal nem elérhető vagy szerverhibát dob, akkor nyíljon róla egy hibaesemény, amit később megoldottnak tudunk pipálni. Kell egy admin felület is, ahol az üzemeltetési vezető látja az összes felvett oldalt és le tudja törölni a hibás vagy felesleges bejegyzéseket. Később jó lenne, ha a rendszer magától, időzítve is ellenőrizne és e-mailt küldene, de első körben a megbízható manuális vizsgálat és hibanyilvántartás a legfontosabb.”

### 8.2. Irányított riport (kérdőív és válaszok)

| Kérdés | Megrendelői válasz |
| :--- | :--- |
| **1. Hány szerepkört kell kezelnie a rendszernek?** | Három szerepkört: nem bejelentkezett látogató (vendég), regisztrált felhasználó (üzemeltető), valamint rendszeradminisztrátor. |
| **2. Milyen erősségű jelszót várnak el a regisztrációnál?** | A felhasználói fiókok védelme érdekében a jelszó legyen legalább 8 karakter hosszú, és a rendszer ne tárolja olvasható szövegként. |
| **3. Milyen gyorsan reagáljon a felület és egy vizsgálat?** | A felhasználói felület és az adatok lekérdezése normál hálózati körülmények között 2 másodpercen belül válaszoljon; egy weboldal vizsgálata legfeljebb 5 másodperces időtúllépéssel (timeout) fusson le, hogy egy leállt szerver ne fagyassza le az alkalmazást. |
| **4. Milyen eszközökön és környezetben fogják használni?** | Böngészőből, Windows, Linux és mobil/tablet eszközökről egyaránt; a szerveroldal ne legyen Windows-hoz kötött, legyen könnyen telepíthető és üzemeltethető. |
| **5. Milyen biztonsági korlátozások szükségesek a vizsgálónál?** | Szigorúan tilos port-szkennelést vagy támadást végezni; a rendszer csak nyilvános HTTP/HTTPS oldalakat kérdezhet le, a belső vagy helyi hálózati címeket (pl. `localhost`, privát IP-k) mindenképp blokkolni kell. |
| **6. Mi kerüljön az 1.0-s átadásba, és mi maradhat későbbi verzióra (2.0)?** | Az 1.0-s verzió tartalmazza a regisztrációt/belépést, a weboldalak felvételét/listázását/törlését, az azonnali vizsgálatot, az előzményeket, az incidenskezelést és az admin moderációt. Az időzített háttérvizsgálat, az e-mail értesítés, a weboldal-szerkesztés/szüneteltetés és a felhasználók adminisztrációs listázása a 2.0-s verzióba kerülhet. |

---

## 9. Fogalomszótár

* **Uptime (Rendelkezésre állás):** Annak mérőszáma, hogy egy weboldal vagy webszerver elérhető-e és hibamentesen kiszolgálja-e a beérkező kéréseket.
* **HTTPS (Hypertext Transfer Protocol Secure):** Titkosított kommunikációs protokoll a felhasználó böngészője és a webszerver között, amely védi az átvitt adatokat a lehallgatás és módosítás ellen.
* **HSTS (HTTP Strict-Transport-Security):** Biztonsági HTTP-fejléc, amely arra utasítja a böngészőt, hogy a weboldallal kizárólag titkosított HTTPS kapcsolaton keresztül kommunikáljon.
* **CSP (Content-Security-Policy):** Biztonsági HTTP-fejléc, amely korlátozza, hogy a weboldal milyen forrásokból tölthet be szkripteket, stíluslapokat vagy egyéb tartalmakat, csökkentve a kódinjekciós (XSS) támadások kockázatát.
* **X-Frame-Options:** Biztonsági HTTP-fejléc, amely megakadályozza, hogy a weboldalt más, rosszindulatú oldalak beágyazott keretben (*iframe*) jelenítsék meg (kattintáseltérítés / *clickjacking* elleni védelem).
* **HTTP státuszkód:** A webszerver által visszaadott háromjegyű válaszszám (pl. `200` sikeres betöltés, `404` nem található oldal, `500`/`503` szerveroldali hiba).
* **Válaszidő (Response Time):** A weboldal ellenőrzésére küldött kérés és a szerver válaszának megérkezése között eltelt idő ezredmásodpercben (`ms`).
* **Scan (Biztonsági és elérhetőségi vizsgálat):** A megadott weboldal automatikus lekérdezése, amely rögzíti az elérhetőséget, a válaszidőt és a biztonsági fejlécek meglétét, majd kiszámítja a 0–100 pontos értékelést és az A–F osztályzatot.
* **Incidens:** A rendszer által automatikusan rögzített hibaesemény, amely akkor keletkezik, ha egy felügyelt weboldal nem elérhető vagy súlyos szerverhibát (5xx státuszkód) ad vissza.
* **SSRF (Server-Side Request Forgery):** Olyan támadási forma, amely során egy rosszindulatú felhasználó a szervert belső, nem nyilvános hálózati címek (pl. helyi szerver vagy privát IP-tartomány) lekérdezésére próbálja rávenni.
* **Szerepkör-alapú jogosultságkezelés (RBAC):** Hozzáférés-szabályozási elv, amelyben a felhasználók a hozzájuk rendelt szerepkör (Vendég, Felhasználó, Adminisztrátor) alapján eltérő funkciókat érhetnek el.
* **Reszponzív felület:** Olyan webes kialakítás, amely automatikusan alkalmazkodik a kijelző méretéhez, így asztali gépen, tableten és okostelefonon is jól használható marad.
* **GDPR:** Az Európai Unió általános adatvédelmi rendelete, amely a természetes személyek személyes adatainak kezelését és védelmét szabályozza.