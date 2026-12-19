# Spielstände, Layouts und Datenpakete

Der veröffentlichte Ausgangsstand war Commit 1b27d1f6fcaba7a84fd05b313a4354d5a04cc8d4. Die Updateprüfung beginnt mit einer in 2.1.0 erstellten Karriere, drei in 2.1.0 installierten Paketen, einem alten Wappen und Kompaktlayout. Im Test bleiben aktiver Spielstand (bis auf die Versionsmarkierung), inaktiver Slot (bytegleich), Aufstellung, Layout und ursprüngliche Paket-IDs erhalten. Ein weiterer Cache-Wechsel und der anschließende Offline-Neustart wurden in Chromium ausgeführt.

Manifest-Schema 1 führt auch Pakete mit bisheriger 2.1.0-Kompatibilitätsangabe als unterstützt. Bestehende Spielerbildzuordnungen bleiben als Paketdaten erhalten und beim Export unverändert. Spielerprofile zeigen keine Bilder. Eine bekannte Grafik-ID wird aus dem aktiven Paket oder aus der alten Wappenmigration gewählt.

Alte Wappen werden aus ihrem lokalen Binärinhalt über einen nativen ZIP-Datensatz in das Grafikarchiv übertragen. Erst bei bestätigtem Schreibvorgang wird die alte Kopie freigegeben. Ein Lese-, Größen- oder Speicherfehler lässt diese Kopie benutzbar. Neuere aktive Pakete haben beim selben Verein Vorrang.

Das Backup bleibt eine einzelne JSON-Datei nach der bestehenden Konvention. Zwei Browser haben den vollständigen Wiedereinspieltest bestanden. Die neue Testvorschau nutzt IndexedDB fcm27-test-2200 samt separatem Paket- und Service-Worker-Scope. [Migrationsnachweis](migration.json)
