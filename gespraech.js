// Sprechtraining (Version 11): Rettungssätze und Gespräche für jeden Tag.
// Eine Situation: warm = Wendungen zum Aufwärmen, turns = Fragen (a), Aufgabe (hint) und mögliche Antworten (b), v = zweite Runde mit kleinen Änderungen
const RETTUNG = [
  ['Atsiprašau, aš nesupratau.', 'Entschuldigung, ich habe nicht verstanden.'], ['Gal galėtum pakartoti?', 'Könntest du das wiederholen?'], ['Kalbėk lėčiau, prašau.', 'Sprich bitte langsamer.'],
  ['Gal gali pasakyti paprasčiau?', 'Kannst du es einfacher sagen?'], ['Ką reiškia šis žodis?', 'Was bedeutet dieses Wort?'], ['Kaip lietuviškai pasakyti šitą?', 'Wie sagt man das auf Litauisch?'],
  ['Palauk, man reikia pagalvoti.', 'Warte, ich muss nachdenken.'], ['Pamiršau žodį.', 'Ich habe das Wort vergessen.'], ['Aš dar tik mokausi.', 'Ich lerne noch.'],
  ['Ar teisingai tave supratau?', 'Habe ich dich richtig verstanden?'], ['Suprantu ne viską, bet daug.', 'Ich verstehe nicht alles, aber vieles.'], ['Pataisyk mane, jei suklystu.', 'Korrigiere mich, wenn ich Fehler mache.']];
const GESPR = (() => {
  const P = s => s.split('=').map(x => x.trim()), L = s => s.trim().split('\n').map(x => P(x)), T = s => s.trim().split(/\n\s*\n/).map(b => { const [a, h, ...r] = b.trim().split('\n').map(x => x.trim()); return { a: P(a), hint: h, b: r.map(P) }; });
  const G = (id, title, lt, level, fig, bg, intro, warm, turns, vsit, v, vfig) => ({ id, title, lt, level, fig, bg, intro, warm: L(warm), turns: T(turns), vsit, v: T(v), vfig: vfig || fig });
  return [
  G('dg1', 'Sich kennenlernen', 'Susipažinkime', 'A1', 'freundin', 'fest', 'Auf einem Fest in Vilnius spricht dich Rasa an.', `Malonu susipažinti. = Freut mich, dich kennenzulernen.
    Aš esu iš Austrijos. = Ich bin aus Österreich.
    Aš mokausi lietuvių kalbos. = Ich lerne Litauisch.
    Man čia labai patinka. = Mir gefällt es hier sehr.
    O tu? = Und du?`, `
    Labas! Aš Rasa. O koks tavo vardas? = Hallo! Ich bin Rasa. Und wie heißt du?
    Grüß zurück und sag deinen Namen: „Mano vardas …“.
    Labas, Rasa! Malonu susipažinti. = Hallo, Rasa! Freut mich.
    Sveika, Rasa! Kaip sekasi? = Hallo, Rasa! Wie geht’s?

    Iš kur tu esi? = Woher bist du?
    Sag, woher du kommst.
    Aš esu iš Austrijos. = Ich bin aus Österreich.
    Esu iš Austrijos, o tu? = Ich bin aus Österreich, und du?
    Atvažiavau iš Austrijos. = Ich bin aus Österreich gekommen.

    Kaip gerai tu kalbi lietuviškai! = Wie gut du Litauisch sprichst!
    Bedank dich für das Lob.
    Ačiū, aš dar tik mokausi. = Danke, ich lerne noch.
    Labai ačiū! Mokausi kiekvieną dieną. = Vielen Dank! Ich lerne jeden Tag.
    Ačiū, bet man dar sunku. = Danke, aber es fällt mir noch schwer.

    Kodėl mokaisi lietuvių kalbos? = Warum lernst du Litauisch?
    Nenn einen Grund.
    Man labai patinka ši kalba. = Mir gefällt diese Sprache sehr.
    Noriu kalbėtis su žmonėmis Lietuvoje. = Ich möchte mich mit Menschen in Litauen unterhalten.
    Nes man patinka Lietuva. = Weil mir Litauen gefällt.

    Ar tau patinka Lietuva? = Gefällt dir Litauen?
    Sag Ja und nenn etwas, das dir gefällt.
    Taip, labai patinka, ypač jūra. = Ja, sehr, besonders das Meer.
    Taip, čia labai gražu. = Ja, hier ist es sehr schön.
    Taip, žmonės čia labai malonūs. = Ja, die Menschen hier sind sehr nett.`, 'Jetzt spricht dich ein älterer Herr an. Er siezt dich.', `
    Laba diena! Ar jūs čia pirmą kartą? = Guten Tag! Sind Sie zum ersten Mal hier?
    Grüß höflich und antworte.
    Laba diena! Taip, pirmą kartą. = Guten Tag! Ja, zum ersten Mal.
    Ne, jau antrą kartą. = Nein, schon zum zweiten Mal.
    Ne, čia jau buvau. = Nein, ich war schon hier.

    Iš kur jūs atvykote? = Woher sind Sie gekommen?
    Sag, woher du kommst.
    Atvykau iš Austrijos. = Ich bin aus Österreich gekommen.
    Iš Austrijos. O jūs čia gyvenate? = Aus Österreich. Und wohnen Sie hier?

    Ar ilgai čia būsite? = Bleiben Sie lange hier?
    Sag, wie lange du bleibst.
    Dar tris dienas. = Noch drei Tage.
    Tik savaitę. = Nur eine Woche.
    Deja, rytoj jau išvykstu. = Leider reise ich morgen schon ab.`, 'gast'),
  G('dg2', 'Wenn du nicht mitkommst', 'Kai nesupranti', 'A1', 'freundin', 'tisch', 'Rasa erzählt eine Geschichte, und zwar schnell. Deine Aufgabe: nachfragen, nicht aufgeben.', `Atsiprašau, nesupratau. = Entschuldigung, das habe ich nicht verstanden.
    Gal gali pakartoti? = Kannst du das wiederholen?
    Palauk, kalbėk lėčiau, prašau. = Warte, sprich bitte langsamer.
    Ačiū, dabar supratau. = Danke, jetzt habe ich es verstanden.
    Gal gali man tai parašyti? = Kannst du mir das schreiben?`, `
    Klausyk, vakar nutiko toks keistas dalykas! = Hör zu, gestern ist etwas ganz Seltsames passiert!
    Das ging zu schnell. Bitte Rasa, langsamer zu sprechen.
    Palauk, kalbėk lėčiau, prašau. = Warte, sprich bitte langsamer.
    Atsiprašau, nesupratau. = Entschuldigung, das habe ich nicht verstanden.
    Gal gali pakartoti? = Kannst du das wiederholen?

    Vakar mano katinas pabėgo pro langą. = Gestern ist mein Kater durchs Fenster entwischt.
    Frag nach einem Wort, oder prüf, ob du richtig verstanden hast.
    Ką reiškia „pabėgo“? = Was bedeutet „pabėgo“?
    Kas yra „katinas“? = Was ist ein „katinas“?
    Ar teisingai supratau, tavo katinas pabėgo? = Habe ich richtig verstanden, dein Kater ist weggelaufen?

    Taip! Bet dabar jis jau namie. = Ja! Aber jetzt ist er schon wieder zu Hause.
    Zeig, dass du es verstanden hast.
    Ačiū, dabar supratau. = Danke, jetzt habe ich es verstanden.
    Kaip gerai, kad jis namie! = Wie gut, dass er zu Hause ist!
    Puiku! O kur jis buvo? = Super! Und wo war er?

    Kaimynė jį rado savo virtuvėje. = Die Nachbarin hat ihn in ihrer Küche gefunden.
    Reagiere, oder bitte um einfachere Worte.
    Virtuvėje? Kaip juokinga! = In der Küche? Wie lustig!
    Gal gali pasakyti paprasčiau? = Kannst du es einfacher sagen?
    Pamiršau, ką reiškia „kaimynė“. = Ich habe vergessen, was „kaimynė“ bedeutet.

    Tu tikrai daug supranti! = Du verstehst wirklich viel!
    Bedank dich und sag, was dir hilft.
    Ačiū, bet kalbėk lėtai. = Danke, aber sprich langsam.
    Suprantu ne viską, bet daug. = Ich verstehe nicht alles, aber vieles.
    Ačiū! Pataisyk mane, jei klystu. = Danke! Korrigiere mich, wenn ich mich irre.`, 'Jetzt telefoniert ihr, und die Verbindung ist schlecht.', `
    Alio, ar girdi mane? = Hallo, hörst du mich?
    Sag, wie gut du Rasa hörst.
    Girdžiu, bet blogai. = Ich höre dich, aber schlecht.
    Taip, girdžiu tave gerai. = Ja, ich höre dich gut.
    Ne, pakartok, prašau. = Nein, sag es bitte noch einmal.

    Susitinkam penkiolika po septynių. = Wir treffen uns um Viertel nach sieben.
    Prüf die Uhrzeit nach.
    Palauk, kelintą valandą? = Warte, um wie viel Uhr?
    Penkiolika po septynių, teisingai? = Viertel nach sieben, richtig?
    Gal gali man tai parašyti? = Kannst du mir das schreiben?

    Gerai, parašysiu tau žinutę. = Gut, ich schreibe dir eine Nachricht.
    Bedank dich und verabschiede dich.
    Ačiū, taip bus lengviau. = Danke, so ist es leichter.
    Puiku, lauksiu. = Super, ich warte darauf.
    Ačiū, iki! = Danke, bis dann!`),
  G('dg3', 'Im Café', 'Kavinėje', 'A1', 'kellner', 'tisch', 'Du sitzt in einem Café in der Altstadt. Die Bedienung kommt.', `Norėčiau kavos su pienu. = Ich hätte gern einen Kaffee mit Milch.
    O ką jūs rekomenduojate? = Und was empfehlen Sie?
    Kortele, prašau. = Mit Karte, bitte.
    Tai viskas, ačiū. = Das ist alles, danke.
    Prašom sąskaitą. = Die Rechnung, bitte.`, `
    Laba diena! Ko norėtumėte? = Guten Tag! Was hätten Sie gern?
    Bestell etwas zu trinken.
    Laba diena! Norėčiau kavos su pienu. = Guten Tag! Ich hätte gern einen Kaffee mit Milch.
    Vieną arbatą, prašau. = Einen Tee, bitte.
    Gal turite ko nors šalto? = Haben Sie vielleicht etwas Kaltes?

    Ar norėtumėte ko nors valgyti? = Möchten Sie etwas essen?
    Bestell etwas, lehn ab oder frag nach einer Empfehlung.
    Taip, norėčiau gabalėlio pyrago. = Ja, ich hätte gern ein Stück Kuchen.
    Ne, ačiū, tik kavos. = Nein, danke, nur Kaffee.
    O ką jūs rekomenduojate? = Und was empfehlen Sie?

    Turime šviežio obuolių pyrago. = Wir haben frischen Apfelkuchen.
    Nimm ein Stück, oder lehn freundlich ab.
    Skamba puikiai, paimsiu. = Klingt super, den nehme ich.
    Gerai, vieną gabalėlį, prašau. = Gut, ein Stück, bitte.
    Ne, ačiū, gal kitą kartą. = Nein, danke, vielleicht ein andermal.

    Ar viskas skanu? = Schmeckt alles?
    Sag, wie es dir schmeckt.
    Taip, labai skanu, ačiū. = Ja, sehr gut, danke.
    Taip, pyragas nuostabus! = Ja, der Kuchen ist wunderbar!
    Kava, deja, šalta. = Der Kaffee ist leider kalt.

    Ar mokėsite kortele, ar grynais? = Zahlen Sie mit Karte oder bar?
    Sag, wie du zahlst.
    Kortele, prašau. = Mit Karte, bitte.
    Grynais, prašau. = Bar, bitte.
    Kortele, jei galima. = Mit Karte, wenn es geht.`, 'Am nächsten Tag bist du wieder da, und es ist fast alles aus.', `
    Atsiprašau, kavos šiandien nebeturime. = Entschuldigung, Kaffee haben wir heute keinen mehr.
    Bestell etwas anderes, oder frag, was es gibt.
    Nieko tokio, tada arbatos, prašau. = Macht nichts, dann einen Tee, bitte.
    Gaila. O ką turite? = Schade. Und was haben Sie?
    Gerai, tada vandens, prašau. = Gut, dann Wasser, bitte.

    Ar dar ko nors norėsite? = Möchten Sie noch etwas?
    Sag, ob du noch etwas möchtest.
    Ne, ačiū, tai viskas. = Nein, danke, das ist alles.
    Taip, gabalėlio pyrago, prašau. = Ja, ein Stück Kuchen, bitte.
    Dar nežinau, palaukite, prašau. = Ich weiß noch nicht, warten Sie bitte.

    Mokėsite kartu ar atskirai? = Zahlen Sie zusammen oder getrennt?
    Du bist zu zweit. Entscheide.
    Kartu, prašau. = Zusammen, bitte.
    Atskirai, prašau. = Getrennt, bitte.
    Kartu, šiandien vaišinu aš. = Zusammen, heute lade ich ein.`),
  G('dg4', 'Sich verabreden', 'Susitarkime', 'A1', 'freundin', 'gasse', 'Du triffst eine Freundin auf der Straße. Ihr wollt euch bald sehen.', `Ką veiksim? = Was machen wir?
    Man tinka. = Das passt mir.
    Deja, rytoj negaliu. = Leider kann ich morgen nicht.
    Susitinkam prie katedros. = Treffen wir uns bei der Kathedrale.
    Atleisk, truputį vėluoju. = Entschuldige, ich bin etwas spät dran.`, `
    Ar turi laiko rytoj vakare? = Hast du morgen Abend Zeit?
    Sag zu, oder sag freundlich ab.
    Taip, turiu. Ką veiksim? = Ja, habe ich. Was machen wir?
    Deja, rytoj negaliu. = Leider kann ich morgen nicht.
    Taip, po šeštos valandos. = Ja, nach sechs Uhr.

    O gal geriau penktadienį? = Oder vielleicht besser am Freitag?
    Sag, ob dir Freitag passt.
    Penktadienį man tinka. = Freitag passt mir.
    Taip, penktadienį galiu. = Ja, am Freitag kann ich.
    Penktadienį irgi negaliu. = Am Freitag kann ich auch nicht.

    Kur susitinkam? = Wo treffen wir uns?
    Schlag einen Ort vor.
    Susitinkam prie katedros. = Treffen wir uns bei der Kathedrale.
    Gal kavinėje senamiestyje? = Vielleicht in einem Café in der Altstadt?
    Kur tau patogiau? = Wo ist es für dich praktischer?

    Kelintą valandą? = Um wie viel Uhr?
    Nenn eine Uhrzeit.
    Septintą valandą. = Um sieben Uhr.
    Pusę aštuonių. = Um halb acht.
    Gal šeštą? = Vielleicht um sechs?

    Gerai, sutarta. Iki! = Gut, abgemacht. Bis dann!
    Verabschiede dich.
    Iki! Labai laukiu. = Bis dann! Ich freue mich sehr darauf.
    Puiku, iki susitikimo! = Super, bis zum Treffen!
    Iki! Parašyk, jei vėluosi. = Bis dann! Schreib, wenn du zu spät kommst.`, 'Freitagabend: Sie ist schon da und ruft dich an.', `
    Labas, kur tu? Aš jau čia. = Hallo, wo bist du? Ich bin schon da.
    Sag, wo du bist.
    Atleisk, truputį vėluoju. = Entschuldige, ich bin etwas spät dran.
    Jau einu, būsiu po penkių minučių. = Ich komme schon, bin in fünf Minuten da.
    Aš irgi čia. Kur tu stovi? = Ich bin auch hier. Wo stehst du?

    Stoviu prie įėjimo. = Ich stehe beim Eingang.
    Reagiere.
    Gerai, tuoj ateinu. = Gut, ich komme gleich.
    Matau tave! = Ich sehe dich!
    Prie kurio įėjimo? = Bei welchem Eingang?

    Ar nori ko nors valgyti? = Möchtest du etwas essen?
    Sag, ob du Hunger hast.
    Taip, labai noriu. = Ja, sehr gern.
    Truputį. O tu? = Ein bisschen. Und du?
    Ne, ką tik pavalgiau. = Nein, ich habe gerade gegessen.`),
  G('dg5', 'Übers Wetter reden', 'Apie orą', 'A2', 'gastin', 'gasse', 'Eine Nachbarin bleibt stehen und plaudert. Beim Wetter kennst du dich aus.', `Ko gero, lis. = Wahrscheinlich regnet es.
    Manau, kad snigs. = Ich glaube, es wird schneien.
    Rytoj bus šilčiau. = Morgen wird es wärmer.
    Žiūrėjau orų prognozę. = Ich habe die Wettervorhersage angeschaut.
    Man patinka, kai sninga. = Ich mag es, wenn es schneit.`, `
    Kaip šiandien šalta! = Wie kalt es heute ist!
    Stimm zu, oder sieh es positiv.
    Taip, tikrai labai šalta. = Ja, wirklich sehr kalt.
    Užtat šviečia saulė. = Dafür scheint die Sonne.
    O man tai patinka! = Mir gefällt das aber!

    Ar rytoj lis? = Regnet es morgen?
    Gib eine Vorhersage ab.
    Ne, rytoj bus sausa. = Nein, morgen bleibt es trocken.
    Ko gero, lis po pietų. = Wahrscheinlich regnet es am Nachmittag.
    Manau, kad snigs. = Ich glaube, es wird schneien.

    Iš kur tu tai žinai? = Woher weißt du das?
    Erklär, woher du es weißt.
    Dirbu meteorologijos srityje. = Ich arbeite in der Meteorologie.
    Žiūrėjau orų prognozę. = Ich habe die Wettervorhersage angeschaut.
    Matau tai iš debesų. = Das sehe ich an den Wolken.

    Kaip įdomu! Ar prognozės visada teisingos? = Wie interessant! Stimmen die Vorhersagen immer?
    Antworte ehrlich.
    Deja, ne visada. = Leider nicht immer.
    Dažniausiai taip. = Meistens ja.
    Rytojaus prognozė beveik visada teisinga. = Die Vorhersage für morgen stimmt fast immer.

    Koks oras tau labiausiai patinka? = Welches Wetter gefällt dir am besten?
    Sag, was du magst.
    Man labiausiai patinka audros. = Mir gefallen Stürme am besten.
    Man patinka, kai sninga. = Ich mag es, wenn es schneit.
    Man patinka saulė ir lengvas vėjas. = Ich mag Sonne und leichten Wind.`, 'Jetzt ist Sommer, und ihr seid am Meer.', `
    Kaip karšta! Ar eisime maudytis? = Wie heiß es ist! Gehen wir baden?
    Sag, ob du Lust hast.
    Taip, einam! = Ja, gehen wir!
    Vanduo man per šaltas. = Das Wasser ist mir zu kalt.
    Gal truputį vėliau. = Vielleicht etwas später.

    Žiūrėk, kokie tamsūs debesys! = Schau, was für dunkle Wolken!
    Sag, was gleich passiert.
    Tuoj bus audra, eime vidun. = Gleich kommt ein Unwetter, gehen wir hinein.
    Taip, greitai lis. = Ja, bald regnet es.
    Nebijok, jie praeis pro šalį. = Keine Angst, sie ziehen vorbei.

    Ar turi skėtį? = Hast du einen Schirm?
    Antworte.
    Taip, turiu. = Ja, habe ich.
    Ne, palikau namie. = Nein, ich habe ihn zu Hause gelassen.
    Turiu, bet labai mažą. = Ja, aber einen sehr kleinen.`),
  G('dg6', 'Gestern und am Wochenende', 'Vakar ir savaitgalį', 'A2', 'freundin', 'tisch', 'Beim Frühstück fragt dich eine Freundin aus.', `Vakar buvau namie. = Gestern war ich zu Hause.
    Susitikau su draugais. = Ich habe mich mit Freunden getroffen.
    Žiūrėjau filmą. = Ich habe einen Film geschaut.
    Buvo labai smagu. = Es war sehr lustig.
    Dar nežinau. = Ich weiß es noch nicht.`, `
    Ką vakar veikei? = Was hast du gestern gemacht?
    Erzähl, was du gemacht hast.
    Vakar buvau namie. = Gestern war ich zu Hause.
    Susitikau su draugais. = Ich habe mich mit Freunden getroffen.
    Nieko ypatingo, ilsėjausi. = Nichts Besonderes, ich habe mich ausgeruht.

    O ką veikei vakare? = Und was hast du am Abend gemacht?
    Erzähl vom Abend.
    Vakare žiūrėjau filmą. = Am Abend habe ich einen Film geschaut.
    Gaminau vakarienę. = Ich habe Abendessen gekocht.
    Anksti nuėjau miegoti. = Ich bin früh schlafen gegangen.

    Ar buvo smagu? = War es lustig?
    Sag, wie es war.
    Taip, buvo labai smagu. = Ja, es war sehr lustig.
    Taip, gerai pailsėjau. = Ja, ich habe mich gut erholt.
    Šiaip sau. = Es ging so.

    O ką veiksi savaitgalį? = Und was machst du am Wochenende?
    Erzähl von deinen Plänen.
    Važiuosiu prie jūros. = Ich fahre ans Meer.
    Dar nežinau. O tu? = Ich weiß es noch nicht. Und du?
    Noriu tiesiog pailsėti. = Ich will mich einfach ausruhen.

    Gal susitinkam šeštadienį? = Treffen wir uns vielleicht am Samstag?
    Sag zu, oder schlag etwas anderes vor.
    Mielai! Kelintą valandą? = Gern! Um wie viel Uhr?
    Puiki mintis! = Super Idee!
    Šeštadienį negaliu, gal sekmadienį? = Samstag kann ich nicht, vielleicht am Sonntag?`, 'Jetzt kommst du gerade aus dem Urlaub zurück.', `
    Kaip praėjo atostogos? = Wie war der Urlaub?
    Sag, wie es war.
    Puikiai, ačiū! = Super, danke!
    Labai gerai, bet per trumpai. = Sehr gut, aber zu kurz.
    Gerai, tik daug lijo. = Gut, nur hat es viel geregnet.

    Kur buvai? = Wo warst du?
    Nenn einen Ort.
    Buvau Nidoje. = Ich war in Nida.
    Keliavau po Lietuvą. = Ich bin durch Litauen gereist.
    Buvau kalnuose Austrijoje. = Ich war in den Bergen in Österreich.

    Kas tau labiausiai patiko? = Was hat dir am besten gefallen?
    Such dir etwas aus.
    Labiausiai patiko gamta. = Am besten hat mir die Natur gefallen.
    Labiausiai patiko maistas. = Am besten hat mir das Essen gefallen.
    Labiausiai patiko žmonės. = Am besten haben mir die Menschen gefallen.`),
  G('dg7', 'Von der Familie erzählen', 'Apie šeimą', 'A2', 'gastin', 'tisch', 'Ihr sitzt gemütlich zusammen und redet über die Familie. Du darfst dir alles ausdenken.', `Turiu seserį ir brolį. = Ich habe eine Schwester und einen Bruder.
    Mano šeima gyvena Austrijoje. = Meine Familie lebt in Österreich.
    Matomės per šventes. = Wir sehen uns an Feiertagen.
    Man čia gera. = Mir geht es hier gut.
    Ačiū už kvietimą! = Danke für die Einladung!`, `
    Ar turi brolių ar seserų? = Hast du Geschwister?
    Antworte.
    Taip, turiu seserį. = Ja, ich habe eine Schwester.
    Turiu vieną brolį. = Ich habe einen Bruder.
    Ne, neturiu. = Nein, habe ich nicht.

    Kur gyvena tavo šeima? = Wo lebt deine Familie?
    Sag, wo sie wohnt.
    Mano šeima gyvena Austrijoje. = Meine Familie lebt in Österreich.
    Tėvai gyvena kaime. = Die Eltern leben auf dem Land.
    Visi gyvename netoli. = Wir wohnen alle in der Nähe.

    Ar dažnai matotės? = Seht ihr euch oft?
    Sag, wie oft.
    Taip, beveik kiekvieną savaitę. = Ja, fast jede Woche.
    Deja, ne taip dažnai. = Leider nicht so oft.
    Matomės per šventes. = Wir sehen uns an Feiertagen.

    Ar pasiilgsti namų? = Hast du Heimweh?
    Sag, wie es dir geht.
    Kartais, bet man čia gera. = Manchmal, aber mir geht es hier gut.
    Taip, truputį. = Ja, ein bisschen.
    Ne, čia jaučiuosi kaip namie. = Nein, hier fühle ich mich wie zu Hause.

    O ką mėgsta tavo šeima? = Und was mag deine Familie?
    Erzähl etwas.
    Mes mėgstame keliauti. = Wir reisen gern.
    Mes mėgstame kartu valgyti. = Wir essen gern zusammen.
    Visi mėgsta slidinėti. = Alle fahren gern Ski.`, 'Jetzt bist du bei einer litauischen Familie zum Abendessen eingeladen.', `
    Sveiki atvykę! Prašom užeiti. = Herzlich willkommen! Kommen Sie bitte herein.
    Grüß und bedank dich.
    Labas vakaras! Ačiū už kvietimą! = Guten Abend! Danke für die Einladung!
    Ačiū! Štai jums maža dovanėlė. = Danke! Hier ist ein kleines Geschenk für Sie.

    Gal norite dar cepelinų? = Möchten Sie noch Cepelinai?
    Nimm noch etwas, oder lehn höflich ab.
    Taip, mielai, labai skanu! = Ja, gern, sehr lecker!
    Tik vieną mažą, prašau. = Nur einen kleinen, bitte.
    Ačiū, daugiau nebegaliu. = Danke, ich kann nicht mehr.

    Ar jums patiko vakaras? = Hat Ihnen der Abend gefallen?
    Bedank dich zum Abschied.
    Buvo nuostabu, ačiū! = Es war wunderbar, danke!
    Labai patiko, ačiū už viską. = Es hat mir sehr gefallen, danke für alles.
    Taip, buvo labai jauku. = Ja, es war sehr gemütlich.`, 'freundin'),
  G('dg8', 'Im Taxi', 'Taksi', 'A2', 'gast', 'gasse', 'Du steigst in Vilnius in ein Taxi. Der Fahrer redet gern.', `Į oro uostą, prašau. = Zum Flughafen, bitte.
    Kiek moku? = Was bekommen Sie?
    Ne, neskubu. = Nein, ich habe es nicht eilig.
    Ar galiu mokėti kortele? = Kann ich mit Karte zahlen?
    Čia, prašau. = Hier, bitte.`, `
    Laba diena! Kur važiuosime? = Guten Tag! Wohin fahren wir?
    Nenn dein Ziel.
    Į senamiestį, prašau. = In die Altstadt, bitte.
    Į oro uostą, prašau. = Zum Flughafen, bitte.
    Prie katedros, prašau. = Zur Kathedrale, bitte.

    Ar jūs skubate? = Haben Sie es eilig?
    Antworte.
    Ne, neskubu. = Nein, ich habe es nicht eilig.
    Taip, truputį skubu. = Ja, ich habe es ein bisschen eilig.
    Taip, turiu būti ten šeštą. = Ja, ich muss um sechs dort sein.

    Ar pirmą kartą Vilniuje? = Zum ersten Mal in Vilnius?
    Antworte.
    Taip, pirmą kartą. = Ja, zum ersten Mal.
    Ne, čia jau buvau. = Nein, ich war schon hier.
    Ne, dažnai čia būnu. = Nein, ich bin oft hier.

    Ir kaip jums patinka miestas? = Und wie gefällt Ihnen die Stadt?
    Sag deine Meinung.
    Labai gražus, ypač senamiestis. = Sehr schön, besonders die Altstadt.
    Man labai patinka. = Mir gefällt sie sehr.
    Patinka, bet šiandien šalta. = Sie gefällt mir, aber heute ist es kalt.

    Štai ir atvažiavome. = So, da sind wir.
    Zahl und verabschiede dich.
    Ačiū! Kiek moku? = Danke! Was bekommen Sie?
    Ar galiu mokėti kortele? = Kann ich mit Karte zahlen?
    Ačiū, geros dienos! = Danke, einen schönen Tag!`, 'Am nächsten Tag steht ihr im Stau.', `
    Čia didelė spūstis. Važiuosime kitu keliu? = Hier ist ein großer Stau. Fahren wir einen anderen Weg?
    Entscheide, oder frag nach.
    Taip, prašau. = Ja, bitte.
    Gerai, kaip jums atrodo geriau. = Gut, wie es Ihnen besser scheint.
    Ar taip bus greičiau? = Geht es so schneller?

    Taip, bet kaina ta pati. = Ja, aber der Preis bleibt gleich.
    Reagiere.
    Puiku, tada važiuojam. = Super, dann fahren wir.
    Gerai, ačiū. = Gut, danke.

    Kur jums sustoti? = Wo soll ich halten?
    Sag, wo du aussteigen willst.
    Čia, prašau. = Hier, bitte.
    Prie įėjimo, prašau. = Beim Eingang, bitte.
    Ten, už kampo. = Dort, um die Ecke.`),
  G('dg9', 'Basketball', 'Krepšinis', 'A2', 'gast', 'fest', 'Ein Fan im grün-weißen Schal spricht dich an.', `Labai mėgstu krepšinį. = Ich mag Basketball sehr.
    Geros rungtynės! = Ein gutes Spiel!
    Kada pradžia? = Wann geht es los?
    Sunku pasakyti. = Schwer zu sagen.
    Kitą kartą laimėsime. = Nächstes Mal gewinnen wir.`, `
    Ar mėgsti krepšinį? = Magst du Basketball?
    Antworte.
    Taip, labai mėgstu. = Ja, sehr.
    Dar ne, bet noriu pamatyti. = Noch nicht, aber ich möchte es sehen.
    Man labiau patinka futbolas. = Mir gefällt Fußball besser.

    Čia krepšinis kaip religija! = Hier ist Basketball wie eine Religion!
    Reagiere.
    Žinau, visi apie jį kalba. = Ich weiß, alle reden darüber.
    Tai man labai patinka. = Das gefällt mir sehr.
    Pas mus taip yra su slidinėjimu. = Bei uns ist das beim Skifahren so.

    Ar jau buvai „Žalgirio“ arenoje? = Warst du schon in der Žalgirio arena?
    Antworte.
    Dar ne, bet labai norėčiau. = Noch nicht, aber ich würde sehr gern.
    Taip, buvo neįtikėtina. = Ja, es war unglaublich.
    Ne. Gal eisime kartu? = Nein. Gehen wir vielleicht zusammen?

    Šiandien žaidžia „Žalgiris“. Gal žiūrim kartu? = Heute spielt Žalgiris. Schauen wir zusammen?
    Sag zu oder ab.
    Mielai! Kada pradžia? = Gern! Wann geht es los?
    Puiku, aš atnešiu alaus. = Super, ich bringe Bier mit.
    Deja, šiandien negaliu. = Leider kann ich heute nicht.

    Kaip manai, kas laimės? = Was glaubst du, wer gewinnt?
    Gib einen Tipp ab.
    Žinoma, „Žalgiris“! = Natürlich Žalgiris!
    Sunku pasakyti. = Schwer zu sagen.
    Tikiuosi, kad mes. = Ich hoffe, wir.`, 'Nach dem Spiel: Es war knapp, aber verloren.', `
    Kaip gaila, pralaimėjome. = Wie schade, wir haben verloren.
    Tröste ihn.
    Nieko tokio, kitą kartą laimėsime. = Macht nichts, nächstes Mal gewinnen wir.
    Bet rungtynės buvo geros. = Aber das Spiel war gut.
    Trūko tik dviejų taškų. = Es haben nur zwei Punkte gefehlt.

    Ar tau vis tiek patiko? = Hat es dir trotzdem gefallen?
    Sag, was dir gefallen hat.
    Taip, atmosfera buvo nuostabi. = Ja, die Stimmung war wunderbar.
    Taip, sirgaliai fantastiški. = Ja, die Fans sind fantastisch.
    Taip, labai patiko. = Ja, sehr.

    Ar ateisi ir kitą kartą? = Kommst du auch nächstes Mal?
    Antworte.
    Būtinai! = Unbedingt!
    Taip, jei gausime bilietų. = Ja, wenn wir Karten bekommen.
    Taip, bet kitą kartą su šaliku. = Ja, aber nächstes Mal mit Schal.`),
  G('dg10', 'Über die Arbeit reden', 'Apie darbą', 'A2', 'gastin', 'studio', 'Jemand will wissen, was du beruflich machst.', `Dirbu meteorologijos srityje. = Ich arbeite in der Meteorologie.
    Man patinka mano darbas. = Ich mag meine Arbeit.
    Dirbame pamainomis. = Wir arbeiten in Schichten.
    Savaitgaliais nedirbu. = Am Wochenende arbeite ich nicht.
    Nelengva, bet įdomu. = Nicht leicht, aber interessant.`, `
    Kuo tu dirbi? = Was machst du beruflich?
    Sag, was du arbeitest.
    Dirbu meteorologijos srityje. = Ich arbeite in der Meteorologie.
    Dirbu su orų prognozėmis. = Ich arbeite mit Wettervorhersagen.
    Dirbu biure. = Ich arbeite in einem Büro.

    Skamba įdomiai! Ką ten darai? = Klingt interessant! Was machst du dort?
    Erzähl von deinem Alltag.
    Stebiu orus ir rašau prognozes. = Ich beobachte das Wetter und schreibe Vorhersagen.
    Žiūriu žemėlapius ir radarą. = Ich schaue auf Karten und aufs Radar.
    Daug dirbu kompiuteriu. = Ich arbeite viel am Computer.

    Ar tau patinka tavo darbas? = Magst du deine Arbeit?
    Sag deine Meinung.
    Taip, labai patinka. = Ja, sehr.
    Dažniausiai taip. = Meistens ja.
    Taip, kiekviena diena kitokia. = Ja, jeder Tag ist anders.

    Ar dirbi ir savaitgaliais? = Arbeitest du auch am Wochenende?
    Antworte.
    Kartais, dirbame pamainomis. = Manchmal, wir arbeiten in Schichten.
    Ne, savaitgaliais nedirbu. = Nein, am Wochenende arbeite ich nicht.
    Taip, oras niekada nesiilsi. = Ja, das Wetter ruht nie.

    Ar sunku viso to išmokti? = Ist es schwer, das alles zu lernen?
    Sag, wie es ist.
    Nelengva, bet įdomu. = Nicht leicht, aber interessant.
    Taip, reikia daug fizikos. = Ja, man braucht viel Physik.
    Reikia daug kantrybės. = Man braucht viel Geduld.`, 'Jetzt fragt dich eine Kollegin in der Pause.', `
    Ar jau gėrei kavos? = Hast du schon Kaffee getrunken?
    Antworte.
    Dar ne, einam kartu. = Noch nicht, gehen wir zusammen.
    Taip, bet galiu dar vieną. = Ja, aber einer geht noch.
    Ačiū, aš geriu arbatą. = Danke, ich trinke Tee.

    Kada baigi darbą? = Wann hast du Feierabend?
    Nenn eine Zeit.
    Penktą valandą. = Um fünf Uhr.
    Šiandien vėlai. = Heute spät.
    Po valandos. = In einer Stunde.

    Ar rytoj dirbi? = Arbeitest du morgen?
    Antworte.
    Taip, nuo ryto. = Ja, ab dem Morgen.
    Ne, rytoj laisva diena. = Nein, morgen ist frei.
    Taip, bet tik iki pietų. = Ja, aber nur bis Mittag.`, 'freundin'),
  G('dg11', 'Durch Litauen reisen', 'Kelionė po Lietuvą', 'A2', 'freundin', 'bus', 'Du erzählst von deiner Reise und holst dir Tipps.', `Norėčiau pamatyti Nidą. = Ich würde gern Nida sehen.
    Važiuoju autobusu. = Ich fahre mit dem Bus.
    Kaip ten nuvažiuoti? = Wie kommt man dorthin?
    Ką tu man patartum? = Was würdest du mir raten?
    Būtinai sugrįšiu! = Ich komme auf jeden Fall wieder!`, `
    Kur jau buvai Lietuvoje? = Wo warst du in Litauen schon?
    Erzähl, wo du warst.
    Buvau Vilniuje ir Trakuose. = Ich war in Vilnius und Trakai.
    Buvau prie jūros. = Ich war am Meer.
    Dar tik Vilniuje. = Bisher nur in Vilnius.

    O kur dar norėtum nuvažiuoti? = Und wohin würdest du noch gern fahren?
    Nenn ein Ziel, oder bitte um einen Rat.
    Norėčiau pamatyti Nidą. = Ich würde gern Nida sehen.
    Į Kauną, į krepšinio rungtynes. = Nach Kaunas, zu einem Basketballspiel.
    Ką tu man patartum? = Was würdest du mir raten?

    Būtinai nuvažiuok į Nidą! = Fahr unbedingt nach Nida!
    Frag nach.
    Kaip ten nuvažiuoti? = Wie kommt man dorthin?
    Ar ten gražu ir žiemą? = Ist es dort auch im Winter schön?
    Ačiū, gera mintis. = Danke, gute Idee.

    Kaip keliauji, mašina ar autobusu? = Wie reist du, mit dem Auto oder mit dem Bus?
    Antworte.
    Važiuoju autobusu. = Ich fahre mit dem Bus.
    Išsinuomojau mašiną. = Ich habe ein Auto gemietet.
    Traukiniu, tai labai patogu. = Mit dem Zug, das ist sehr praktisch.

    Ar dar sugrįši į Lietuvą? = Kommst du noch einmal nach Litauen?
    Antworte.
    Būtinai sugrįšiu! = Ich komme auf jeden Fall wieder!
    Taip, vasarą. = Ja, im Sommer.
    Tikiuosi, kad greitai. = Ich hoffe, bald.`, 'Du sitzt im Bus, und ein Mann steigt zu.', `
    Atsiprašau, ar čia laisva? = Entschuldigung, ist hier frei?
    Biete den Platz an, oder sag, dass er besetzt ist.
    Taip, prašom sėstis. = Ja, setzen Sie sich bitte.
    Taip, čia laisva. = Ja, hier ist frei.
    Deja, čia užimta. = Leider ist hier besetzt.

    Kur važiuojate? = Wohin fahren Sie?
    Nenn dein Ziel.
    Važiuoju į Klaipėdą. = Ich fahre nach Klaipėda.
    Į Palangą. O jūs? = Nach Palanga. Und Sie?

    Ar dar ilgai važiuosite? = Fahren Sie noch lange?
    Antworte.
    Dar dvi valandas. = Noch zwei Stunden.
    Ne, tuoj išlipsiu. = Nein, ich steige gleich aus.
    Taip, bet man patinka važiuoti. = Ja, aber ich fahre gern.`, 'gast'),
  G('dg12', 'Abschied nach einem schönen Abend', 'Atsisveikinimas', 'A2', 'freundin', 'gasse', 'Es ist spät geworden. Ihr verabschiedet euch vor dem Lokal.', `Ačiū už gražų vakarą. = Danke für den schönen Abend.
    Jau labai vėlu. = Es ist schon sehr spät.
    Greitai vėl susitiksim. = Wir treffen uns bald wieder.
    Gerai, parašysiu. = Gut, ich schreibe dir.
    Geros nakties! = Gute Nacht!`, `
    Kaip greitai praėjo laikas! = Wie schnell die Zeit vergangen ist!
    Stimm zu.
    Taip, jau labai vėlu. = Ja, es ist schon sehr spät.
    Nes buvo labai smagu. = Weil es sehr lustig war.
    Tikrai! Kiek dabar valandų? = Wirklich! Wie spät ist es?

    Ar tau patiko vakaras? = Hat dir der Abend gefallen?
    Bedank dich.
    Taip, ačiū už gražų vakarą. = Ja, danke für den schönen Abend.
    Labai patiko! = Es hat mir sehr gefallen!
    Taip, seniai tiek nesijuokiau. = Ja, ich habe lange nicht so viel gelacht.

    Kaip grįši namo? = Wie kommst du nach Hause?
    Sag, wie du heimkommst.
    Eisiu pėsčiomis. = Ich gehe zu Fuß.
    Išsikviesiu taksi. = Ich rufe mir ein Taxi.
    Važiuosiu autobusu. = Ich fahre mit dem Bus.

    Kada vėl susitiksim? = Wann treffen wir uns wieder?
    Schlag etwas vor.
    Gal kitą savaitę? = Vielleicht nächste Woche?
    Kai tik turėsi laiko. = Sobald du Zeit hast.
    Greitai, pažadu! = Bald, versprochen!

    Parašyk, kai grįši! = Schreib, wenn du zu Hause bist!
    Versprich es und wünsch eine gute Nacht.
    Gerai, parašysiu. Geros nakties! = Gut, ich schreibe dir. Gute Nacht!
    Būtinai! Iki! = Auf jeden Fall! Bis dann!
    Gerai. Saldžių sapnų! = Gut. Träum süß!`, 'Ein paar Tage später am Flughafen: Du reist ab.', `
    Negaliu patikėti, kad jau išvažiuoji. = Ich kann nicht glauben, dass du schon fährst.
    Sag, wie es dir geht.
    Man irgi liūdna. = Ich bin auch traurig.
    Bet aš greitai sugrįšiu. = Aber ich komme bald wieder.
    Laikas praėjo per greitai. = Die Zeit ist zu schnell vergangen.

    Ar nieko nepamiršai? = Hast du nichts vergessen?
    Antworte.
    Ne, viską turiu. = Nein, ich habe alles.
    Tikiuosi, kad ne. = Ich hoffe nicht.
    Oi, kur mano pasas? = Oh, wo ist mein Pass?

    Gero skrydžio! Pasiilgsiu tavęs. = Guten Flug! Du wirst mir fehlen.
    Verabschiede dich.
    Ačiū už viską! = Danke für alles!
    Aš tavęs irgi. = Du mir auch.
    Iki greito pasimatymo! = Bis bald!`)];
})();
