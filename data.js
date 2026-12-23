// Inhalte der App. Neue Lektion: Block kopieren, eigene id vergeben.
// words: [Litauisch, Deutsch] · sentences: [Litauisch, Deutsch]
const LESSONS = [
{
  id: 'l1', title: 'Begrüßung', lt: 'Pasisveikinimas',
  words: [['labas','hallo'],['laba diena','guten Tag'],['labas rytas','guten Morgen'],['labas vakaras','guten Abend'],['labanakt','gute Nacht'],['viso gero','auf Wiedersehen'],['iki','tschüss'],['ačiū','danke'],['prašom','bitte'],['taip','ja'],['ne','nein'],['atsiprašau','Entschuldigung']],
  sentences: [['Labas, kaip sekasi?','Hallo, wie geht es dir?'],['Ačiū, labai gerai.','Danke, sehr gut.'],['Iki rytojaus!','Bis morgen!'],['Ne, ačiū.','Nein, danke.']],
  tip: { title: 'So spricht man es aus', text: ['Litauisch wird fast so gelesen, wie es geschrieben ist.','č = tsch, š = sch, ž = weiches sch wie in „Garage“','c = z wie in „Zeit“, z = weiches s wie in „Sonne“, v = w','ė = langes e wie in „See“, y = langes i, ū = langes u','ą, ę, į, ų sind heute einfach lange Vokale.'] },
  story: { title: 'Ein Land taucht auf', year: '1009', text: ['Der Name Litauens steht zum ersten Mal in einer deutschen Chronik: in den Quedlinburger Annalen, zum Jahr 1009.','Der Anlass war düster. Der Missionar Brun von Querfurt war losgezogen, um die Menschen im Baltikum zu bekehren. An der Grenze zwischen der Rus und „Litua“ wurde er mit seinen Begleitern getötet.','Aus dieser einen Zeile wurde ein nationales Datum: 2009 feierte Litauen tausend Jahre seines Namens, und Vilnius war im selben Jahr Kulturhauptstadt Europas.'], q: 'Wo wird Litauen zum ersten Mal erwähnt?', a: ['In einer deutschen Chronik','Auf einer Wikinger-Münze','In einem Brief des Papstes'] }
},
{
  id: 'l2', title: 'Sich vorstellen', lt: 'Susipažinimas',
  words: [['aš','ich'],['tu','du'],['jis','er'],['ji','sie (eine Frau)'],['mes','wir'],['vardas','Name'],['žmogus','Mensch'],['draugas','Freund'],['draugė','Freundin'],['kalba','Sprache'],['Lietuva','Litauen'],['Austrija','Österreich'],['Vokietija','Deutschland']],
  sentences: [['Mano vardas Jonas.','Mein Name ist Jonas.'],['Aš esu iš Austrijos.','Ich bin aus Österreich.'],['Aš mokausi lietuvių kalbos.','Ich lerne Litauisch.'],['Ar tu kalbi vokiškai?','Sprichst du Deutsch?']],
  tip: { title: 'Sein – und keine Artikel', text: ['Im Litauischen gibt es kein der, die, das und kein ein, eine. „Draugas“ heißt Freund, ein Freund oder der Freund.','aš esu – ich bin, tu esi – du bist','jis / ji yra – er / sie ist','mes esame – wir sind, jūs esate – ihr seid','jie yra – sie sind','Ja-Nein-Fragen beginnen meist mit „ar“.'] },
  story: { title: 'Der einzige König', year: '1253', text: ['Im 13. Jahrhundert war Litauen ein Flickenteppich verfeindeter Fürsten. Einer setzte sich durch: Mindaugas, mit Bündnissen, Heirat und Gewalt.','Als der Deutschritterorden von außen drückte, spielte er seinen besten Zug aus. Er ließ sich 1251 taufen und wurde 1253 mit dem Segen des Papstes zum König gekrönt.','Zehn Jahre später wurde er ermordet. Seine Nachfolger nannten sich Großfürsten, und so blieb er der einzige gekrönte König Litauens. Der 6. Juli ist bis heute sein Feiertag.'], q: 'Warum ist Mindaugas einzigartig?', a: ['Er war Litauens einziger gekrönter König','Er gründete Riga','Er regierte 60 Jahre lang'] }
},
{
  id: 'l3', title: 'Zahlen', lt: 'Skaičiai',
  words: [['vienas','eins'],['du','zwei'],['trys','drei'],['keturi','vier'],['penki','fünf'],['šeši','sechs'],['septyni','sieben'],['aštuoni','acht'],['devyni','neun'],['dešimt','zehn'],['dvidešimt','zwanzig'],['šimtas','hundert']],
  sentences: [['Kiek tai kainuoja?','Wie viel kostet das?'],['Tai kainuoja penkis eurus.','Das kostet fünf Euro.'],['Du bilietus, prašom.','Zwei Tickets, bitte.'],['Man dvidešimt metų.','Ich bin zwanzig Jahre alt.']],
  tip: { title: 'Zahlen verändern das Wort dahinter', text: ['1: vienas euras (Einzahl)','2 bis 9: du eurai, penki eurai (Mehrzahl)','10 bis 20 und volle Zehner: dešimt eurų (Genitiv Mehrzahl)','Bei weiblichen Wörtern ändert sich die Zahl: viena, dvi, keturios, penkios.'] },
  story: { title: 'Der eiserne Wolf', year: '1323', text: ['Der Sage nach jagte Großfürst Gediminas in den Hügeln an der Neris und schlief dort ein. Im Traum stand auf einem Berg ein Wolf aus Eisen und heulte, als wären es hundert Wölfe.','Der Priester Lizdeika deutete den Traum: Hier solle eine Stadt entstehen, deren Ruf in die ganze Welt dringt. So kam Vilnius zu seiner Gründungslegende.','Belegt ist etwas anderes: 1323 nennt Gediminas Vilnius in Briefen seine Stadt. Darin lud er Kaufleute und Handwerker aus deutschen Städten ein, sich in seinem Land niederzulassen.'], q: 'Was sah Gediminas im Traum?', a: ['Einen heulenden Wolf aus Eisen','Einen brennenden Turm','Einen weißen Ritter'] }
},
{
  id: 'l4', title: 'Essen und Trinken', lt: 'Maistas ir gėrimai',
  words: [['duona','Brot'],['vanduo','Wasser'],['pienas','Milch'],['kava','Kaffee'],['arbata','Tee'],['alus','Bier'],['sūris','Käse'],['mėsa','Fleisch'],['žuvis','Fisch'],['bulvė','Kartoffel'],['obuolys','Apfel'],['sriuba','Suppe']],
  sentences: [['Norėčiau kavos, prašom.','Ich hätte gern Kaffee, bitte.'],['Aš geriu vandenį.','Ich trinke Wasser.'],['Sąskaitą, prašom.','Die Rechnung, bitte.'],['Sriuba labai skani.','Die Suppe ist sehr lecker.']],
  tip: { title: 'Der Akkusativ: wen oder was?', text: ['Was du isst, trinkst oder siehst, bekommt eine neue Endung.','-as wird -ą: pienas, pieną','-a wird -ą: kava, kavą','-ė wird -ę: bulvė, bulvę','-is wird -į: sūris, sūrį','Für „etwas Kaffee“ nimmt man den Genitiv: kavos.'] },
  story: { title: 'Ein Luftschiff auf dem Teller', year: '20. Jh.', text: ['Litauens berühmtestes Gericht hat einen deutschen Namen: Cepelinai, also Zeppeline. Es sind große Kartoffelklöße, meist mit Fleisch gefüllt, dazu Sauerrahm und Speck.','Früher hießen sie schlicht „didžkukuliai“, große Klöße. Als die Luftschiffe des Grafen Zeppelin Anfang des 20. Jahrhunderts berühmt wurden, war die Ähnlichkeit zu gut, um sie zu ignorieren.','Dabei ist die Kartoffel ein später Gast. Durchgesetzt hat sie sich in Litauen erst im 18. und 19. Jahrhundert. Viel älter ist die Liebe zum dunklen Roggenbrot, das man traditionell nie achtlos wegwarf.'], q: 'Woher haben die Cepelinai ihren Namen?', a: ['Von den Luftschiffen des Grafen Zeppelin','Von einem Koch aus Kaunas','Von einem Dorf an der Küste'] }
},
{
  id: 'l5', title: 'Familie', lt: 'Šeima',
  words: [['šeima','Familie'],['motina','Mutter'],['tėvas','Vater'],['brolis','Bruder'],['sesuo','Schwester'],['sūnus','Sohn'],['dukra','Tochter'],['vaikas','Kind'],['vyras','Mann'],['moteris','Frau'],['žmona','Ehefrau'],['močiutė','Oma'],['senelis','Opa']],
  sentences: [['Tai mano šeima.','Das ist meine Familie.'],['Aš turiu brolį ir seserį.','Ich habe einen Bruder und eine Schwester.'],['Mano sesuo gyvena Vilniuje.','Meine Schwester wohnt in Vilnius.'],['Ar tu turi vaikų?','Hast du Kinder?']],
  tip: { title: 'Ein Nachname, drei Formen', text: ['Traditionell verrät der Nachname, wer jemand ist.','Kazlauskas: der Mann','Kazlauskienė: die Ehefrau','Kazlauskaitė: die unverheiratete Tochter','Heute können Frauen auch neutrale Formen wie Kazlauskė wählen.','Besitz steht im Genitiv davor: Jono brolis – Jonas’ Bruder.'] },
  story: { title: 'Eine Hochzeit verändert Europa', year: '1386', text: ['Im 14. Jahrhundert war Litauen riesig und der letzte heidnische Staat Europas. Man verehrte Perkūnas, den Donnergott, und heilige Haine.','Dann bot Polen dem Großfürsten Jogaila eine Krone an. Der Preis: Er musste sich taufen lassen und die junge polnische Königin Hedwig heiraten, die erst etwa zwölf Jahre alt war. 1385 willigte er ein, 1386 folgten Taufe und Hochzeit.','1387 folgte die Taufe Litauens, das westliche Žemaitija kam erst ab 1413 dazu. Die Verbindung mit Polen hielt rund 400 Jahre.'], q: 'Was war Litauen vor 1387?', a: ['Der letzte heidnische Staat Europas','Eine schwedische Provinz','Eine Republik'] }
},
{
  id: 'l6', title: 'Unterwegs', lt: 'Kelionė',
  words: [['miestas','Stadt'],['kaimas','Dorf'],['gatvė','Straße'],['stotis','Bahnhof'],['oro uostas','Flughafen'],['lėktuvas','Flugzeug'],['traukinys','Zug'],['autobusas','Bus'],['bilietas','Ticket'],['viešbutis','Hotel'],['į dešinę','nach rechts'],['į kairę','nach links'],['tiesiai','geradeaus']],
  sentences: [['Kur yra stotis?','Wo ist der Bahnhof?'],['Aš važiuoju į Kauną.','Ich fahre nach Kaunas.'],['Aš esu oro uoste.','Ich bin am Flughafen.'],['Kur yra mano viešbutis?','Wo ist mein Hotel?']],
  tip: { title: 'Wo? und wohin?', text: ['Für „wo“ braucht Litauisch kein eigenes Wort für „in“, die Endung reicht.','Vilnius: Vilniuje – in Vilnius','Kaunas: Kaune – in Kaunas','Lietuva: Lietuvoje – in Litauen','Für „wohin“ nimmt man į mit Akkusativ: į Vilnių, į Lietuvą.'] },
  story: { title: 'Die längste Menschenkette', year: '1989', text: ['Am 23. August 1989 stiegen Hunderttausende in Autos und Busse, fuhren an eine Landstraße und nahmen Fremde an der Hand.','Rund zwei Millionen Menschen bildeten eine Kette von Vilnius über Riga bis Tallinn, mehr als 600 Kilometer lang. Koordiniert wurde sie über das Radio. Wo eine Lücke war, fuhren Leute hin.','Das Datum war gewählt: Genau 50 Jahre zuvor hatten Hitler und Stalin im geheimen Zusatzprotokoll ihres Pakts Osteuropa aufgeteilt. Der „Baltische Weg“ blieb völlig friedlich.'], q: 'Welche Städte verband der Baltische Weg?', a: ['Vilnius, Riga und Tallinn','Vilnius, Warschau und Berlin','Kaunas, Minsk und Kyjiw'] }
},
{
  id: 'l7', title: 'Zeit und Wochentage', lt: 'Laikas',
  words: [['pirmadienis','Montag'],['antradienis','Dienstag'],['trečiadienis','Mittwoch'],['ketvirtadienis','Donnerstag'],['penktadienis','Freitag'],['šeštadienis','Samstag'],['sekmadienis','Sonntag'],['šiandien','heute'],['rytoj','morgen'],['vakar','gestern'],['dabar','jetzt'],['savaitė','Woche']],
  sentences: [['Šiandien yra pirmadienis.','Heute ist Montag.'],['Kiek dabar valandų?','Wie spät ist es jetzt?'],['Rytoj aš dirbu.','Morgen arbeite ich.'],['Vakar buvo sekmadienis.','Gestern war Sonntag.']],
  tip: { title: 'Die Woche wird gezählt', text: ['Die Wochentage sind einfach durchnummeriert.','pirmas (erster): pirmadienis','antras (zweiter): antradienis','trečias, ketvirtas, penktas, šeštas: genauso weiter','Für „am Montag“ steht der Akkusativ: pirmadienį.'] },
  story: { title: 'Die Bücherschmuggler', year: '1864–1904', text: ['Nach einem Aufstand verbot das Zarenreich litauische Bücher in lateinischer Schrift. Wer lesen wollte wie bisher, machte sich strafbar.','Also wurde gedruckt, wo der Zar nichts zu sagen hatte: jenseits der Grenze in Ostpreußen, etwa in Tilsit. Knygnešiai, Bücherträger, schleppten die Pakete nachts an den Grenzposten vorbei. Wer erwischt wurde, dem drohten Haft oder Verbannung nach Sibirien.','Zu Hause brachten Mütter ihren Kindern heimlich das Lesen bei. Nach 40 Jahren gab der Zar auf. Der 16. März, der Geburtstag des Schmugglers Jurgis Bielinis, ist heute der Tag der Bücherträger.'], q: 'Was schmuggelten die Knygnešiai?', a: ['Litauische Bücher','Bernstein','Salz'] }
},
{
  id: 'l8', title: 'Natur und Wetter', lt: 'Gamta ir oras',
  words: [['jūra','Meer'],['miškas','Wald'],['upė','Fluss'],['ežeras','See (Binnensee)'],['saulė','Sonne'],['lietus','Regen'],['sniegas','Schnee'],['vėjas','Wind'],['medis','Baum'],['gintaras','Bernstein'],['gandras','Storch'],['vasara','Sommer'],['žiema','Winter']],
  sentences: [['Šiandien šviečia saulė.','Heute scheint die Sonne.'],['Man labai šalta.','Mir ist sehr kalt.'],['Aš einu į mišką.','Ich gehe in den Wald.'],['Jūra yra graži.','Das Meer ist schön.']],
  tip: { title: 'Mir ist kalt', text: ['Wie im Deutschen steht die Person im Dativ, das „ist“ fällt weg.','Man šalta – mir ist kalt','Man karšta – mir ist heiß','Tau gera – dir geht es gut','Regnen und schneien brauchen kein „es“: lyja – es regnet, sninga – es schneit.'] },
  story: { title: 'Dörfer unter dem Sand', year: '18.–19. Jh.', text: ['Die Kurische Nehrung ist ein fast 100 Kilometer langer Sandstreifen zwischen Ostsee und Haff. Als man dort die Wälder abholzte, begannen die Dünen zu wandern und begruben ganze Dörfer unter sich.','Erst als man über Jahrzehnte Gras und Kiefern pflanzte, kam der Sand zur Ruhe. Der Schriftsteller Thomas Mann war so begeistert von der Landschaft, dass er sich in Nida ein Sommerhaus bauen ließ.','Und der Bernstein am Strand? Der Sage nach liebte die Meeresgöttin Jūratė den Fischer Kastytis. Der zornige Perkūnas zerschlug ihr Bernsteinschloss mit einem Blitz, und die Splitter werden bis heute angespült.'], q: 'Was begrub die Dörfer auf der Nehrung?', a: ['Wandernde Dünen','Eine Sturmflut','Ein Vulkan'] }
},
{
  id: 'l9', title: 'Wichtige Verben', lt: 'Veiksmažodžiai',
  words: [['eiti','gehen'],['valgyti','essen'],['gerti','trinken'],['miegoti','schlafen'],['dirbti','arbeiten'],['mokytis','lernen'],['kalbėti','sprechen'],['gyventi','leben, wohnen'],['skaityti','lesen'],['rašyti','schreiben'],['žinoti','wissen'],['norėti','wollen'],['mylėti','lieben']],
  sentences: [['Aš nesuprantu.','Ich verstehe nicht.'],['Ką tu veiki?','Was machst du?'],['Aš gyvenu Vienoje.','Ich wohne in Wien.'],['Aš noriu miegoti.','Ich will schlafen.'],['Aš tave myliu.','Ich liebe dich.']],
  tip: { title: 'Verneinen mit ne-', text: ['Hänge einfach ne- vorne an das Verb.','žinau – ich weiß, nežinau – ich weiß nicht','noriu – ich will, nenoriu – ich will nicht','Ausnahme: aus yra (ist) wird nėra (ist nicht).','Nach der Verneinung steht das Objekt im Genitiv: Aš neturiu laiko – ich habe keine Zeit.'] },
  story: { title: 'Das Buch, das selbst spricht', year: '1547', text: ['Das erste gedruckte Buch auf Litauisch erschien nicht in Litauen, sondern in Königsberg. Martynas Mažvydas schrieb 1547 einen Katechismus und legte gleich das ABC zum Lesenlernen bei.','Im Vorwort spricht das Buch selbst zu seinen Lesern. Es ruft sie als Brüder und Schwestern an und bittet darum, mitgenommen und gelesen zu werden.','Die Sprache fasziniert bis heute die Forschung: Litauisch hat besonders viele uralte indogermanische Züge bewahrt. „Sohn“ heißt sūnus, im jahrtausendealten Sanskrit heißt es sūnuḥ.'], q: 'Wo wurde das erste litauische Buch gedruckt?', a: ['In Königsberg','In Vilnius','In Krakau'] }
},
{
  id: 'l10', title: 'Eigenschaften', lt: 'Būdvardžiai',
  words: [['geras','gut'],['blogas','schlecht'],['didelis','groß'],['mažas','klein'],['gražus','schön'],['naujas','neu'],['senas','alt'],['greitas','schnell'],['brangus','teuer'],['laimingas','glücklich'],['pavargęs','müde'],['alkanas','hungrig']],
  sentences: [['Vilnius yra gražus miestas.','Vilnius ist eine schöne Stadt.'],['Tai per brangu.','Das ist zu teuer.'],['Man labai patinka Lietuva.','Mir gefällt Litauen sehr.'],['Mano draugas yra alkanas.','Mein Freund ist hungrig.']],
  tip: { title: 'Männlich oder weiblich', text: ['Das Eigenschaftswort richtet sich nach dem Hauptwort, auch nach „ist“.','geras draugas – guter Freund','gera draugė – gute Freundin','gražus miestas – schöne Stadt (miestas ist männlich)','graži gatvė – schöne Straße','Eine Frau sagt „aš pavargusi“, ein Mann „aš pavargęs“.'] },
  story: { title: 'Ein kleines Land sagt Nein', year: '1990', text: ['Am 11. März 1990 erklärte Litauen als erste Sowjetrepublik seine Unabhängigkeit wieder für gültig. Moskau antwortete mit einer Wirtschaftsblockade.','In der Nacht zum 13. Januar 1991 rückten Panzer in Vilnius vor. Unbewaffnete Menschen stellten sich ihnen singend entgegen. Die Truppen besetzten den Fernsehturm, vierzehn Menschen starben. Doch das Parlament, von Tausenden geschützt, fiel nicht.','Im Februar 1991 erkannte Island als erster westlicher Staat Litauen an. Eine Straße in Vilnius heißt zum Dank „Islandijos gatvė“, Islandstraße.'], q: 'Welcher westliche Staat erkannte Litauen als erster an?', a: ['Island','Frankreich','Finnland'] }
},
{
  id: 'l11', title: 'Einkaufen', lt: 'Apsipirkimas',
  words: [['parduotuvė','Geschäft'],['turgus','Markt'],['pinigai','Geld'],['kaina','Preis'],['pirkti','kaufen'],['parduoti','verkaufen'],['pigus','billig'],['kortelė','Karte'],['maišelis','Tüte'],['striukė','Jacke'],['batai','Schuhe'],['marškiniai','Hemd']],
  sentences: [['Ar galima mokėti kortele?','Kann man mit Karte zahlen?'],['Aš tik žiūriu.','Ich schaue nur.'],['Aš ieškau striukės.','Ich suche eine Jacke.'],['Kur yra turgus?','Wo ist der Markt?']],
  tip: { title: 'Womit? Der Instrumental', text: ['„Mit“ einem Mittel drückt nur die Endung aus.','kortelė: kortele – mit Karte','autobusas: autobusu – mit dem Bus','traukinys: traukiniu – mit dem Zug','Begleitung braucht dagegen su: su draugu – mit einem Freund.'] },
  story: { title: 'Die Schlacht mit drei Namen', year: '1410', text: ['Am 15. Juli 1410 trafen zwei der größten Heere des Mittelalters aufeinander: der Deutsche Orden gegen Polen und Litauen, geführt von Jogaila und seinem Vetter Vytautas.','Die litauischen Reiter zogen sich mitten im Kampf zurück. Ob es Flucht war oder eine Falle, ist umstritten. Am Ende war der Hochmeister tot und die Macht des Ordens gebrochen.','Die Deutschen nennen sie die Schlacht bei Tannenberg, die Polen Grunwald, die Litauer Žalgiris. Das bedeutet grüner Wald, und so heißt auch der berühmteste Basketballklub des Landes.'], q: 'Wie nennen die Litauer die Schlacht von 1410?', a: ['Žalgiris','Neringa','Trakai'] }
},
{
  id: 'l12', title: 'Freizeit', lt: 'Laisvalaikis',
  words: [['krepšinis','Basketball'],['komanda','Mannschaft'],['žaidimas','Spiel'],['žaisti','spielen'],['muzika','Musik'],['daina','Lied'],['dainuoti','singen'],['šokti','tanzen'],['knyga','Buch'],['filmas','Film'],['šventė','Fest'],['savaitgalis','Wochenende']],
  sentences: [['Aš mėgstu krepšinį.','Ich mag Basketball.'],['Ar nori šokti?','Willst du tanzen?'],['Ką veiki savaitgalį?','Was machst du am Wochenende?'],['Aš skaitau gerą knygą.','Ich lese ein gutes Buch.']],
  tip: { title: 'Mögen und gefallen', text: ['Für Hobbys und Vorlieben nimmt man mėgti.','aš mėgstu – ich mag, tu mėgsti – du magst','Oder wie im Deutschen „mir gefällt“: man patinka.','Man patinka muzika – mir gefällt Musik','mylėti ist stärker und meint echte Liebe.'] },
  story: { title: 'Bronze in Batik', year: '1992', text: ['Basketball gilt in Litauen als zweite Religion. Doch vor den Olympischen Spielen 1992 hatte das frisch unabhängige Land kaum Geld für ein Team.','Hilfe kam aus Kalifornien. Die Rockband Grateful Dead hörte von der Geschichte und half mit Geld und knallbunten Batik-Shirts in Gelb, Grün und Rot.','In Barcelona spielte Litauen um Bronze, ausgerechnet gegen die Mannschaft der ehemaligen Sowjetunion, und gewann 82:78. Zur Siegerehrung kamen die Spieler in den Batik-Shirts.'], q: 'Wer half dem Basketballteam 1992?', a: ['Die Band Grateful Dead','Die Band ABBA','Der FC Barcelona'] }
}];

// Kurze Fakten am Ende jeder Wiederholung
const FACTS = [
  'Um 1430 reichte das Großfürstentum Litauen fast von der Ostsee bis zum Schwarzen Meer.',
  'Der Berg der Kreuze bei Šiauliai wurde in der Sowjetzeit mehrmals niedergewalzt. Die Menschen stellten nachts neue Kreuze auf.',
  'Die Universität Vilnius wurde 1579 gegründet und ist eine der ältesten in Osteuropa.',
  'Kaunas war zwischen den Weltkriegen die vorläufige Hauptstadt Litauens, weil Vilnius zu Polen gehörte.',
  'Die Wasserburg Trakai steht auf einer Insel im Galvė-See. Großfürst Vytautas starb 1430 in Trakai.',
  'Vytautas holte Ende des 14. Jahrhunderts Karäer von der Krim nach Trakai. Ihre Teigtaschen, die Kibinai, isst man dort bis heute.',
  'Die Verfassung vom 3. Mai 1791, beschlossen von Polen-Litauen, gilt als erste moderne Verfassung Europas.',
  'Vilnius hieß wegen seiner großen jüdischen Gemeinde „Jerusalem des Nordens“. Sie wurde im Holocaust fast vollständig ermordet.',
  'Im Vilniusser Stadtteil Užupis riefen Künstler 1997 eine eigene Republik aus. Ihr Feiertag ist der 1. April.',
  'Am 16. Februar 1918 erklärte Litauen seine Unabhängigkeit. Ein Original der Urkunde wurde erst 2017 in einem Archiv in Berlin gefunden.',
  'Der Storch ist Litauens Nationalvogel. Ein Nest am Haus gilt als Glückszeichen.',
  'Das Wappen Litauens zeigt den Vytis, einen Ritter auf weißem Pferd. Er ist seit dem 14. Jahrhundert überliefert.'
];
