# Guntamatic

Biomassekessel: Temperaturen Ihres Guntamatic-Kessels lokal auslesen.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Guntamatic** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist.

## Konfiguration

Geben Sie im Tab **Konfiguration** die **IP-Adresse** Ihres Kessels ein (seine integrierte Weboberfläche muss von Gladys aus erreichbar sein) und das Aktualisierungsintervall (mindestens eine Minute). Mit **Verbindung testen** prüfen Sie die Eingaben. Alles bleibt lokal: kein Konto, keine Cloud.

## Verwendung

Die vom Kessel gemeldeten Temperatur- (°C) und Füllstandssensoren (%) erscheinen im Tab Entdeckung: fügen Sie sie Ihren Dashboards hinzu. Sie sind schreibgeschützt. Die Sensoren hängen von Modell und Firmware ab; nicht verbaute Sensoren (-20 oder -9) werden ignoriert, andere Einheiten werden noch nicht angeboten.

## Szenen und Dashboards

**Auslöser**: _Kessel nicht erreichbar_ und _Kessel wieder erreichbar_.  
**Aktion**: _Kessel aktualisieren_ (Ausgaben `reachable` und `sensors`).  
**Widget**: _Kessel_ zeigt Live-Temperaturen, den Verbindungsstatus und eine Schaltfläche zum Aktualisieren.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-guntamatic/issues).
