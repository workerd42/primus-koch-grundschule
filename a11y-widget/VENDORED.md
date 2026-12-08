# Mitgelieferte Kopie

Dieser Ordner ist eine Kopie des eigenständigen Plugins **a11y-widget**,
Version 1.1.0.

Die Dateien liegen hier physisch, damit die Webseite ohne Build-Schritt
und ohne Submodul per FTP auf den Server der Schule hochgeladen werden
kann. Änderungen gehören nicht hierher, sondern in das Plugin-Repository;
anschließend wird diese Kopie ersetzt.

Aktualisieren:

```bash
rm -rf a11y-widget
cp -R ../a11y-widget .
rm -rf a11y-widget/.git a11y-widget/node_modules
```

Danach `a11y-widget/VENDORED.md` wieder anlegen und die Versionsnummer
oben anpassen.
