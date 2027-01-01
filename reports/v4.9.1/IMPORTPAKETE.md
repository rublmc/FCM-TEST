# Vier neutrale ZIPs
Anleitung im Kapitel „Eigene Importpakete erstellen“. Quelle fixtures/v2.3.0/neutral-*.zip, Grafik ohne Spielerbild. Stadion per python3 reports/v4.8.0/stadium.py /tmp/st48.zip erzeugen, anschließend samples.py. Zuordnung neutral-0. Nur die vier separaten ZIPs unter muster-v4901/ bereitstellen. Keine Einbindung in Offline-Cache und Spielarchiv. Kompatibilität der 4900-Pakete explizit erhalten.

Chromium lud alle vier verlinkten Archive bytegleich herunter. Import über core.install, Audiodekodierung, Karriere mit Neutralstadt 1, Wappen 4 px und Stadion 960 px dekodiert, Speichern und Laden. Keine privaten Vorlagen.

WebKit bestand den gleichen Test. Das Tonbeispiel ist ein neutrales Testsignal. Die Muster werden weder automatisch installiert noch in die App-Shell aufgenommen. SHA-256 der Muster:
579be5b18cceecf19247ffd4f1448b7e39b9470ff1ae51e944a70d21c64c8edd  FCM_Muster_Datenbank.zip
0b6cca31843e30fa24ab3c3904d62025e0889de8af330ac905305b4d8ea4f0f2  FCM_Muster_Grafik.zip
a6b3bcd774173fbe5500d4877f7548ccc1e48d11b37ef9b02500ec2891fc6137  FCM_Muster_Sound.zip
a1365dd78576bf21a6920d72754e601c2351881fea2d51a81adf198060b49b99  FCM_Muster_Stadion.zip
