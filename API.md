# Schnittstelle für die Tinnen-App

Falls die App das Anliegen selbst verschickt (statt das Web-Formular zu öffnen):

**POST** an die Web-App-Adresse (`…/exec`, bei Jonas erfragen).
Body: JSON als Text, am besten mit `Content-Type: text/plain` (kein CORS-Preflight nötig). Google leitet einmal per 302 weiter, also Redirects folgen.

| Feld | Typ | Pflicht | Inhalt |
|---|---|---|---|
| `kategorie` | String | ja | Straße & Verkehr, Straßenbeleuchtung, Grünflächen & Spielplatz, Müll & Sauberkeit, Vereine & Feste, Idee für Tinnen, Sonstiges |
| `betreff` | String | ja* | ein Satz, max. 200 Zeichen |
| `text` | String | ja* | Beschreibung, max. 5000 Zeichen |
| `ort` | String | nein | Straße oder `GPS lat, lon` |
| `rueckmeldung` | Boolean | ja | `true`, wenn Rückmeldung gewünscht |
| `name` | String | nein | nur bei Rückmeldung |
| `kontakt` | String | nein | E-Mail oder Handynummer, nur bei Rückmeldung |
| `fotos` | String[] | nein | bis zu 3 Data-URLs `data:image/jpeg;base64,…`, am besten auf max. 1600 px verkleinert |
| `website` | String | nein | Spam-Falle, immer leer lassen |

\* `betreff` oder `text` muss gefüllt sein. Vorher Einwilligung zum [Datenschutzhinweis](https://moehlenkampjonas.github.io/tinnen-anliegen/datenschutz.html) abfragen.

**Antwort:** `{"ok": true, "nr": "T-2027-004"}` oder `{"ok": false, "error": "…"}`. Die Nummer der Person anzeigen.

Beispiel:
```bash
curl -L -H 'Content-Type: text/plain' \
  -d '{"kategorie":"Sonstiges","betreff":"Test aus der App","text":"Bitte löschen","rueckmeldung":false}' \
  'https://script.google.com/macros/s/…/exec'
```
