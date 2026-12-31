# Anliegen-Formular scharf schalten (ca. 10 Minuten)

Danach landet jedes Anliegen aus dem Formular (und damit aus der Tinnen-App) als Zeile in einer Google-Tabelle, Fotos in deinem Google Drive, und du bekommst sofort eine E-Mail an dein Google-Konto.

## 1. Tabelle anlegen
1. Öffne <https://sheets.new> (mit dem Google-Konto, auf dem die Anliegen ankommen sollen).
2. Nenne die Tabelle oben links **Anliegen Tinnen**.

## 2. Script einfügen
1. In der Tabelle: **Erweiterungen → Apps Script**.
2. Alles im Editor löschen und den kompletten Inhalt von [`google/Code.gs`](google/Code.gs) einfügen. Speichern (Diskette).
3. Oben in der Funktionsauswahl **einrichten** wählen und **Ausführen** klicken.
4. Google fragt nach Berechtigungen (Tabelle, Drive, E-Mail senden): **Berechtigungen prüfen → dein Konto → Erweitert → „Anliegen Tinnen“ öffnen (unsicher) → Zulassen**. Das „unsicher“ steht da, weil das Script von dir selbst ist und nicht von Google geprüft wurde.
5. In der Tabelle gibt es jetzt das Blatt **Anliegen** mit grüner Kopfzeile.

## 3. Als Web-App bereitstellen
1. Im Script-Editor oben rechts **Bereitstellen → Neue Bereitstellung**.
2. Zahnrad → Typ **Web-App**.
3. Beschreibung: `Anliegen-Formular`, **Ausführen als: Ich**, **Zugriff: Jeder**.
4. **Bereitstellen** und die **Web-App-URL** kopieren (endet auf `/exec`).
5. Diese URL an Claude schicken. Claude trägt sie ins Formular ein, dann ist es scharf.

## 4. Aufräumen automatisch (Datenschutz)
1. Im Script-Editor links auf die Uhr (**Trigger**) → **Trigger hinzufügen**.
2. Funktion **aufraeumen**, ereignisbasiert **Zeitgesteuert**, **Tagestimer**, z. B. 2–3 Uhr. Speichern.
3. Damit werden erledigte Anliegen samt Fotos 90 Tage nach „Erledigt am“ gelöscht.

## So arbeitest du damit
- Neue Anliegen haben den Status **neu**. Status per Auswahlliste ändern: *in Arbeit*, *an Stadt weitergegeben*, *erledigt*.
- Bei *erledigt* wird „Erledigt am“ automatisch eingetragen.
- In **Notiz** schreibst du, was du gemacht hast (z. B. „an Frau Schüer, FB Bauen, 05.01.“).
- Auf die E-Mail kannst du direkt antworten, wenn der Absender eine E-Mail-Adresse angegeben hat.
- Die Google-Tabellen-App aufs Handy, dann hast du die Liste immer dabei.

## Wenn du später etwas am Script änderst
**Bereitstellen → Bereitstellungen verwalten → Bearbeiten (Stift) → Version: Neue Version → Bereitstellen.** Die URL bleibt gleich.
