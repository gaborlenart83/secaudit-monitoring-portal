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