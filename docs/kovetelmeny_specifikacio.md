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