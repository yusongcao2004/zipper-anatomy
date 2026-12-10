# Zipper anatomy

[English](README.md) · [简体中文](README.zh-CN.md) · Deutsch

Ich habe jeweils eine Kante von drei Reißverschlüssen gezeichnet, um zu zeigen, wie sich eine durchgehende Spirale von einzelnen Zähnen unterscheidet. Die Beschriftungen habe ich auf Chinesisch gelassen, damit ich die Zeichnungen den Begriffen in Produktbeschreibungen zuordnen kann.

## Die Seite öffnen

Ich öffne `index.html` direkt in einem Browser mit aktiviertem JavaScript. Die Datei enthält alle drei Zeichnungen und funktioniert offline. Auf einem breiten Bildschirm sehe ich sie nebeneinander. Auf einem schmalen Bildschirm lese ich sie von oben nach unten.

## Ein Beispiel lesen

Bei **螺旋齿** (Spirale) kann ich der grünen Linie zwei Windungen lang folgen und bleibe dabei auf einem Strang. Bei **注塑树脂齿** (spritzgegossener Kunststoff) muss ich eine Lücke überqueren, um zum nächsten Zahn zu kommen. Bei **金属齿** (Metall) sehe ich, wo jeder Zahn das Band greift.

Ich habe flache, vereinfachte Umrisse gezeichnet. Die andere Hälfte des Reißverschlusses und der Schieber sind nicht im Bild, daher kann es weder zeigen, wie die beiden Seiten ineinandergreifen, noch vorhersagen, welcher Reißverschluss länger hält.

[Desktop view](screenshots/desktop.png) · [Narrow view](screenshots/mobile.png)

## Die Zeichnungen prüfen

Ich habe diese Prüfungen im Verzeichnis des Repositorys mit Node.js 24 ausgeführt. Die Browser-Prüfung nutzt Playwright und das passende Chromium, wenn vorhanden. Unter macOS kann sie auch das WebKit des Systems verwenden. Auf anderen Plattformen braucht sie das Paket `playwright` und dessen Chromium-Installation.

```sh
node tests/check-zipper.cjs
node --test tests/checker.test.cjs
```

Ich prüfe Beschriftungen, Filament, Zähne und Layout, während ich dieselbe Seite von 780 auf 360 auf 140 Pixel und zurück auf 780 verkleinere bzw. vergrößere. Der zweite Befehl testet, wie der Checker mit einer falsch geschriebenen Option und einem unterbrochenen Screenshot-Update umgeht. Wenn ich das optionale Flag `--screenshots` verwende, braucht der Checker Playwright und Chromium.
