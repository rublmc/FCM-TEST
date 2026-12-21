# Isolierter Update- und Rückfallplan für 4.0.0

1. Vor dem Test den bisherigen Kandidaten, seinen Commit und die ZIP-Prüfsumme festhalten. Jede Testkarriere separat als JSON exportieren und eine Kopie außerhalb des Browserprofils ablegen.
2. 4.0.0 in einem eigenen FCM-TEST-Pfad mit eigenem Service-Worker-Scope und neuem Speicherpräfix starten. Versions- und Speicherkennung bei Erstaufruf sowie beim erneuten Offline-Start prüfen.
3. Die JSON-Kopie in 4.0.0 importieren. Vor dem Weiterspielen Vereinszuordnung, Kalender, Kader, Taktik, Finanzen, Wettbewerbe und offene Entscheidungen mit dem referenzierten Export vergleichen. Nach einem Spieltag speichern, die App schließen und denselben Slot erneut laden.
4. Zum Rückfall den festen 3.6.0-Pfad bzw. das geprüfte ZIP öffnen. Den vorherigen 3.6.0-Slot oder dessen Originalexport verwenden. Daten aus 4.0.0 nur nach einem eigens geprüften Rückimport übernehmen.
5. Die Original- und Testspielstände mit getrennten Browserprofilen prüfen. Für einen Offline-Rückfall muss die jeweilige Version zuvor online vollständig geladen worden sein. Das Löschen von Website-Daten eines gemeinsam genutzten Origins kann auch andere Versionen betreffen.

Die Bereitstellung des Testpfads erfolgt ausschließlich in FCM-TEST. Eine Freigabe für 4.0.0 gehört in einen eigenen Auftrag.
