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