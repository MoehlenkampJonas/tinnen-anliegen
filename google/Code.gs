/**
 * Anliegen-Briefkasten Ortsvorsteher Tinnen – Empfang über Google Apps Script
 * Jedes Anliegen wird eine Zeile im Blatt "Anliegen", Fotos landen in Google Drive,
 * und du bekommst eine E-Mail. Einrichtung: siehe ANLEITUNG.md im Repo.
 */
const BLATT = 'Anliegen';
const FOTO_ORDNER = 'Anliegen Tinnen – Fotos';
const LOESCHEN_NACH_TAGEN = 90; // erledigte Anliegen werden danach gelöscht (Funktion aufraeumen)
const STATUS = ['neu', 'in Arbeit', 'an Stadt weitergegeben', 'erledigt'];
const KOPF = ['Eingang', 'Nr.', 'Status', 'Kategorie', 'Kurz', 'Beschreibung', 'Ort', 'Fotos',
              'Rückmeldung', 'Name', 'Kontakt', 'Notiz', 'Erledigt am'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.website) return antwort({ ok: true, nr: '–' }); // Spam-Falle
    const sh = blatt();
    const jahr = new Date().getFullYear();
    const props = PropertiesService.getScriptProperties();
    const zaehler = Math.max(Number(props.getProperty('zaehler_' + jahr) || 0), 0) + 1;
    props.setProperty('zaehler_' + jahr, String(zaehler));
    const nr = 'T-' + jahr + '-' + String(zaehler).padStart(3, '0');

    const links = [];
    (d.fotos || []).slice(0, 3).forEach((url, i) => {
      const m = String(url).match(/^data:(image\/(jpeg|png));base64,(.+)$/);
      if (!m) return;
      const blob = Utilities.newBlob(Utilities.base64Decode(m[3]), m[1], nr + '-' + (i + 1) + '.jpg');
      links.push(ordner().createFile(blob).getUrl());
    });

    const zeile = [new Date(), nr, 'neu', t(d.kategorie, 60), t(d.betreff, 200), t(d.text, 5000),
                   t(d.ort, 300), links.join('\n'), d.rueckmeldung ? 'ja' : 'nein',
                   t(d.name, 100), t(d.kontakt, 150), '', ''];
    sh.appendRow(zeile);

    const kontakt = t(d.kontakt, 150);
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'Neues Anliegen ' + nr + ': ' + t(d.kategorie, 60) + (d.betreff ? ' – ' + t(d.betreff, 80) : ''),
      replyTo: /@/.test(kontakt) ? kontakt : undefined,
      body: [
        'Kategorie: ' + t(d.kategorie, 60),
        'Kurz: ' + t(d.betreff, 200),
        '', t(d.text, 5000), '',
        'Ort: ' + (t(d.ort, 300) || '–'),
        'Fotos: ' + (links.length ? '\n' + links.join('\n') : '–'),
        'Rückmeldung: ' + (d.rueckmeldung ? 'ja – ' + t(d.name, 100) + ', ' + kontakt : 'nein (anonym)'),
        '', 'Zur Liste: ' + SpreadsheetApp.getActiveSpreadsheet().getUrl()
      ].join('\n')
    });
    return antwort({ ok: true, nr: nr });
  } catch (err) {
    console.error(err);
    return antwort({ ok: false, error: 'Serverfehler' });
  } finally {
    lock.releaseLock();
  }
}

/** Einmal von Hand ausführen: legt das Blatt an und fragt die Berechtigungen ab. */
function einrichten() {
  blatt(); ordner();
  MailApp.getRemainingDailyQuota();
}

/** Löscht erledigte Anliegen (und ihre Fotos) nach LOESCHEN_NACH_TAGEN. Als täglichen Trigger einrichten. */
function aufraeumen() {
  const sh = blatt();
  const werte = sh.getDataRange().getValues();
  const grenze = Date.now() - LOESCHEN_NACH_TAGEN * 864e5;
  for (let r = werte.length - 1; r >= 1; r--) {
    const [, , status, , , , , fotos, , , , , erledigt] = werte[r];
    if (status === 'erledigt' && erledigt instanceof Date && erledigt.getTime() < grenze) {
      String(fotos).split('\n').forEach(u => {
        const id = (u.match(/[-\w]{25,}/) || [])[0];
        if (id) try { DriveApp.getFileById(id).setTrashed(true); } catch (_) {}
      });
      sh.deleteRow(r + 1);
    }
  }
}

/** Trägt "Erledigt am" automatisch ein, wenn der Status auf "erledigt" gesetzt wird. */
function onEdit(e) {
  const r = e.range;
  if (r.getSheet().getName() !== BLATT || r.getColumn() !== 3 || r.getRow() < 2) return;
  r.offset(0, 10).setValue(e.value === 'erledigt' ? new Date() : '');
}

function blatt() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(BLATT);
  if (!sh) {
    sh = ss.insertSheet(BLATT);
    sh.appendRow(KOPF);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, KOPF.length).setFontWeight('bold').setBackground('#1f4d33').setFontColor('#ffffff');
    sh.getRange('C2:C').setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(STATUS, true).build());
    sh.getRange('A2:A').setNumberFormat('dd.MM.yyyy HH:mm');
    sh.getRange('M2:M').setNumberFormat('dd.MM.yyyy');
    sh.setColumnWidth(6, 360);
  }
  return sh;
}

function ordner() {
  const it = DriveApp.getFoldersByName(FOTO_ORDNER);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FOTO_ORDNER);
}

/** Text kürzen und vor Formel-Einschleusung schützen. */
function t(v, max) {
  let s = String(v == null ? '' : v).trim().slice(0, max);
  if (/^[=+\-@]/.test(s)) s = "'" + s;
  return s;
}

function antwort(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
