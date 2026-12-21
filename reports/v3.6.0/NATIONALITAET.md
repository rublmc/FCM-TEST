# Nationalitätsdaten

Die Trainingsprojektion 3.5.0 lieferte keinen Ländercode an die bereits vorhandene Flaggenkomponente. Sie reicht in 3.6.0 dasselbe gespeicherte Feld wie Kader, Verträge und Spielerprofil weiter. Fehlende und unbekannte Codes erhalten weiterhin einen neutralen Platzhalter.

Der ältere persistierte Datenbank-Snapshot schrieb Spieler als verkürzte Tupel ohne das importierte Feld nat. Nach dem Wiederladen war die Quellangabe dadurch nicht mehr verfügbar. Das Feld steht künftig am Ende des Tupels. Ältere Tupel lassen sich weiter einlesen, und die vorhandene Spielstandserialisierung bleibt gleich. Die UI errät keine Herkunft. Legacy-Nationalteam-Migration und Berechnungen wurden nicht geändert.

Eine deutsche Flagge für Kauã Santos im Kader bedeutet, dass die Karriere einen gültigen DE-Code an die Flaggenkomponente übergibt. Es liegt kein betroffener Originalspielstand und kein dazu passendes privates Datenpaket vor. Daher ist nicht belegt, ob der DE-Wert bereits im Paket stand oder bei früherer Initialisierung nach Verlust eines fehlenden nat-Feldes gesetzt wurde. Ein bestehender DE-Wert wird nicht anhand des Namens überschrieben. Ein explizit importierter BR-Code wird im Snapshot erhalten.
