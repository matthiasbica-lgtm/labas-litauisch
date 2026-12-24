// Zusätzliche Etappen (Version 10): Texte, Bilder, Fähre, die vier alten Hauptstädte. Quellen stehen bei jedem Ort.
const WP = (l, t) => [`Wikipedia: ${t}`, `https://${l}.wikipedia.org/wiki/${encodeURIComponent(t.replace(/ /g, '_'))}`];
Object.assign(HALTE, {
  'Nida': { lt: 'Nida', img: 'pf-leuchtturm', text: [
    'Auf dem Hügel Urbo kalnas steht der rot-weiße Leuchtturm von Nida. Der erste begann 1874 zu leuchten. 1944, am Ende des Krieges, wurde er gesprengt und später wieder aufgebaut. Das Licht liegt 79 Meter über dem Meer und ist rund 40 Kilometer weit zu sehen.',
    'Im Sommer klingt Nida nach Musik. Im Juli gibt es das Thomas-Mann-Festival mit Konzerten, Literatur und Filmen. Ende Juli folgt Nida Jazz, im August das Kammermusikfestival der Kurischen Nehrung. Der Schriftsteller Thomas Mann hatte hier ab 1930 ein Sommerhaus.'],
    ltText: ['Ant Urbo kalno stovi raudonai ir baltai dryžuotas Nidos švyturys. Pirmasis švyturys čia pradėjo šviesti 1874 metais. 1944 metais, karo pabaigoje, jis buvo susprogdintas, o vėliau atstatytas. Šviesa yra 79 metrų aukštyje virš jūros ir matoma maždaug už 40 kilometrų.',
      'Vasarą Nidoje skamba muzika. Liepą vyksta Thomo Manno festivalis su koncertais, literatūra ir filmais. Liepos pabaigoje būna džiazo festivalis „Nida Jazz“, o rugpjūtį – Kuršių nerijos kamerinės muzikos festivalis. Rašytojas Thomas Mannas nuo 1930 metų čia turėjo vasarnamį.'],
    feste: ['Sommer in Nida', [['Juli', 'Thomo Manno festivalis', 'Musik, Literatur, Kino. 2026 vom 11. bis 18. Juli'], ['Juli', 'Nida Jazz', 'Jazz an drei Abenden. 2027 vom 29. bis 31. Juli'], ['August', 'Kuršių nerijos festivalis', 'Kammermusik in Nida und Juodkrantė. 2026 vom 5. bis 29. August']]],
    see: [['Nidos švyturys', 'der Leuchtturm auf dem Urbo-Hügel'], ['Parnidžio kopa', 'große Düne mit Sonnenuhr und Blick über Haff und Meer'], ['Tomo Mano muziejus', 'Sommerhaus des Schriftstellers, heute Museum']],
    src: [WP('lt', 'Nidos švyturys'), ['Thomas-Mann-Kulturzentrum: Festival 2026', 'https://www.mann.lt/wp-content/uploads/2026/06/TM-festivalis-LT-2026.pdf'], ['Nida Jazz', 'https://www.nidajazz.lt/en/about-the-project/'], ['Nationalphilharmonie: Curonian Spit Festival 2026', 'https://filharmonija.lt/en/festivals/curonian-spit-festival/373/curonian-spit-festival-2026:538']] },
  'Smiltynė': { lt: 'Smiltynė', reg: 'kl', img: 'pf-smiltyne', img2: 'pf-sonne', text: [
    'Smiltynė liegt am Nordende der Kurischen Nehrung, gehört aber zur Stadt Klaipėda. Von der alten Fähre gehst du durch den Kiefernwald bis zum Strand. Der Sand ist hell und sauber, und der Strand wurde mit der Blauen Flagge ausgezeichnet.',
    'Am schönsten ist es am Abend. Der Strand schaut nach Westen, und die Sonne versinkt direkt in der Ostsee. Ende Juni geht sie erst nach 22 Uhr unter. Schau aber vorher nach, wann die letzte Fähre zurückfährt!'],
    ltText: ['Smiltynė yra šiauriniame Kuršių nerijos gale, bet priklauso Klaipėdos miestui. Nuo senosios perkėlos iki paplūdimio eini per pušyną. Smėlis čia šviesus ir švarus, o paplūdimys yra gavęs Mėlynąją vėliavą.',
      'Gražiausia čia vakare. Paplūdimys žiūri į vakarus, ir saulė leidžiasi tiesiai į Baltijos jūrą. Birželio pabaigoje ji nusileidžia tik po dešimtos valandos vakaro. Bet pirma pasitikrink, kada plaukia paskutinis keltas atgal!'],
    see: [['Smiltynės paplūdimys', 'der Strand für den Sonnenuntergang'], ['Lietuvos jūrų muziejus', 'Meeresmuseum an der Nordspitze'], ['Smiltynės perkėla', 'die Fähre hinüber nach Klaipėda']],
    src: [WP('lt', 'Smiltynė'), ['Touristeninfo Klaipėda', 'https://klaipedatravel.lt/en/place/smiltyne-beach-a-sanctuary-of-nature-accessible-to-everyone']] },
  'Kukuliškiai': { lt: 'Kukuliškiai', reg: 'kl', img: 'pf-kukuliskiai', text: [
    'Kukuliškiai ist ein kleines Dorf im Wald nördlich von Klaipėda, gleich an der Küste. 2016 fand man hier einen Burghügel. Menschen lebten dort schon in der späten Bronzezeit, etwa von 800 bis 400 vor Christus. Unter dem feuchten Sand blieben sogar Holz, Leder und Stoff erhalten.',
    'Vielleicht handelten die Leute hier schon mit Bernstein, sicher ist das aber nicht. Heute führt der Naturpfad „Litorina“ vorbei. Ein Stück weiter nördlich liegt die Steilküste Olando kepurė.'],
    ltText: ['Kukuliškiai yra mažas kaimas miške į šiaurę nuo Klaipėdos, prie pat jūros. 2016 metais čia rastas piliakalnis. Žmonės jame gyveno jau vėlyvajame bronzos amžiuje, maždaug nuo aštuntojo iki penktojo amžiaus prieš Kristų. Po drėgnu smėliu išliko net medis, oda ir audiniai.',
      'Galbūt čia gyvenę žmonės jau prekiavo gintaru, bet tai nėra tikra. Dabar pro piliakalnį eina pažintinis takas „Litorina“. Šiek tiek toliau į šiaurę yra status krantas – Olando kepurė.'],
    see: [['Kukuliškių piliakalnis', 'Burghügel aus der Bronzezeit'], ['Litorinos takas', 'Naturpfad durch den Küstenwald'], ['Olando kepurė', 'Steilküste mit weitem Blick aufs Meer']],
    src: [WP('lt', 'Kukuliškių piliakalnis'), WP('lt', 'Kukuliškiai'), ['Universität Klaipėda: Ausgrabungen', 'https://www.ku.lt/en/news/ku-archaeologists-are-collecting-the-legacy-of-late-bronze-age-people-on-kukuliskiai-hillfort']] },
  'Palangos botanikos parkas': { lt: 'Palangos botanikos parkas', reg: 'kl', img: 'pf-park', text: [
    'Der Botanische Park von Palanga ist rund 100 Hektar groß und reicht bis ans Meer. Die Grafen Tiškevičius ließen ihn Ende des 19. Jahrhunderts anlegen. Geplant hat ihn der Franzose Édouard André. Er ließ viele Laubbäume fällen, damit man die schönen Kiefern sieht, und pflanzte Bäume aus fernen Ländern dazu.',
    'Im Schloss ist heute das Bernsteinmuseum mit rund 28 000 Stücken. In vielen stecken Insekten oder Pflanzen. Der Wald rund um den Birutė-Hügel galt als heilig. Die Leute aus Palanga wollten dort keine Bäume fällen, darum holte man Arbeiter von anderswo.'],
    ltText: ['Palangos botanikos parkas užima apie 100 hektarų ir siekia jūrą. XIX amžiaus pabaigoje jį įkūrė grafai Tiškevičiai. Parką suprojektavo prancūzas Eduardas Andrė. Jis liepė iškirsti daug lapuočių, kad matytųsi gražios pušys, ir pasodino medžių iš tolimų kraštų.',
      'Rūmuose dabar veikia gintaro muziejus. Daugelyje gintarų matyti vabzdžiai arba augalai. Miškas prie Birutės kalno buvo laikomas šventu. Palangos gyventojai nenorėjo ten kirsti medžių, todėl darbininkus samdė iš kitur.'],
    see: [['Gintaro muziejus', 'Bernsteinmuseum im Schloss'], ['Birutės kalnas', 'alte Düne mit Kapelle, nah am Meer'], ['Parko tvenkiniai', 'Teiche, wo früher Sumpf war']],
    src: [WP('lt', 'Palangos botanikos parkas'), WP('en', 'Palanga Amber Museum')] },
  'Šeimyniškėliai': { lt: 'Šeimyniškėliai', reg: 'ut', img: 'pf-voruta', text: [
    'Auf diesem Burghügel bei Anykščiai stand im 13. Jahrhundert eine starke Holzburg. Manche Forscher halten sie für Voruta, die Burg von König Mindaugas. 1251 verteidigte er sich in Voruta gegen seinen Rivalen Tautvilas. Ob Voruta wirklich hier lag, ist umstritten.',
    'Voruta wird manchmal als allererste Hauptstadt Litauens bezeichnet. Archäologen haben die ganze Fläche oben auf dem Hügel untersucht.'],
    ltText: ['Ant šio piliakalnio prie Anykščių XIII amžiuje stovėjo stipri medinė pilis. Kai kurie tyrėjai mano, kad tai buvo Voruta, karaliaus Mindaugo pilis. 1251 metais Vorutoje jis apsigynė nuo savo varžovo Tautvilo. Ar Voruta tikrai buvo čia, mokslininkai dar ginčijasi.',
      'Kartais Voruta vadinama pačia pirmąja Lietuvos sostine. Archeologai ištyrė visą piliakalnio aikštelę.'],
    see: [['Šeimyniškėlių piliakalnis', 'der Burghügel, auch Voruta genannt'], ['Varelis', 'der Bach am Fuß des Hügels'], ['Medžių lajų takas', 'Baumwipfelpfad bei Anykščiai']],
    src: [WP('lt', 'Šeimyniškėlių piliakalnis'), WP('en', 'Voruta')] },
  'Žalgirio arena': { lt: 'Žalgirio arena', reg: 'kn', img: 'zalgiris-arena', szene: 'arena', sztext: 'Shaq hüpft mit den Fans von Žalgiris, rechts steht Arvydas Sabonis. Gezeichnet nach dem Abend vom 29. September 2026.', text: [
    'Basketball ist in Litauen fast eine Religion, und das hier ist der Tempel. Die Žalgirio arena steht seit 2011 auf einer Insel in der Nemunas. Bei Basketballspielen passen 15 415 Menschen hinein, sie ist die größte Halle im Baltikum. Hier spielt Žalgiris Kaunas in Grün und Weiß.',
    'Am 29. September 2026 saß Shaquille O’Neal am Spielfeldrand. Der 2,16 Meter große NBA-Star hüpfte mit den Fans und rief mit ihnen „Žalia balta“, also „Grün, weiß“. Er traf auch Arvydas Sabonis wieder, seinen alten Gegner aus der NBA. Žalgiris verlor knapp mit 91 zu 93 gegen Olympiacos.'],
    ltText: ['Krepšinis Lietuvoje yra beveik religija, o čia – jos šventovė. „Žalgirio“ arena nuo 2011 metų stovi Nemuno saloje. Tai didžiausia arena Baltijos šalyse. Čia žaidžia žaliai balta komanda – Kauno „Žalgiris“.',
      '2026 metų rugsėjo 29 dieną prie aikštelės sėdėjo Šakilas O’Nilas. NBA žvaigždė šokinėjo kartu su sirgaliais ir šaukė „Žalia balta“. Jis vėl susitiko ir su Arvydu Saboniu, savo senu varžovu iš NBA. „Žalgiris“ pralaimėjo tik dviem taškais.'],
    see: [['Žalgirio arena', 'die Halle auf der Nemunas-Insel'], ['Mokslo sala', 'Wissenschaftsmuseum gleich daneben'], ['Žalia balta', 'der Ruf der Fans: grün, weiß']],
    src: [WP('en', 'Žalgirio Arena'), ['EuroLeague: Shaq in the house', 'https://www.euroleaguebasketball.net/en/euroleague/news/shaquille-oneal-courtside-zalgiris-olympiacos-kaunas/'], ['Sportajaunumi: Shaq hüpft mit den Fans', 'http://sportajaunumi.com/video-nba-legenda-sakils-onils-leka-kopa-ar-zalgiris-faniem-un-izbauda-kaunas-arenas-atmosferu']] },
  'Senieji Trakai': { lt: 'Senieji Trakai', reg: 'vl', img: 'pf-senieji', text: [
    'Bevor es die berühmte Burg im See gab, lag Trakai hier, ein paar Kilometer weiter südöstlich. Der Sage nach gründete Großfürst Gediminas die Stadt 1316 und machte sie zur Hauptstadt. 1323 wurde es dann Vilnius.',
    'Vermutlich kam hier um 1350 Vytautas der Große zur Welt. Später zog sein Vater Kęstutis in die neue Burg am Galvė-See. Auf dem alten Burgplatz stehen heute eine Kirche und ein früheres Kloster.'],
    ltText: ['Kai garsiosios pilies ežere dar nebuvo, Trakai buvo čia, už kelių kilometrų į pietryčius. Pasak legendos, didysis kunigaikštis Gediminas miestą įkūrė 1316 metais ir padarė jį sostine. 1323 metais sostine tapo Vilnius.',
      'Spėjama, kad čia gimė Vytautas Didysis. Vėliau jo tėvas Kęstutis persikėlė į naują pilį prie Galvės ežero. Senojoje piliavietėje dabar stovi bažnyčia ir buvęs vienuolynas.'],
    see: [['Senųjų Trakų piliavietė', 'der alte Burgplatz mit Graben'], ['Benediktinų vienuolynas', 'früheres Kloster aus dem 15. Jahrhundert'], ['Vytauto Didžiojo kelias', 'Weg mit neun Holzfiguren von Trakai hierher']],
    src: [WP('lt', 'Senieji Trakai')] }
});
// Die vier alten Hauptstädte: Name, Zeit, Deutsch, Litauisch
const HAUPT = [
  ['Kernavė', '13. Jh.', 'Kernavė gilt als erste Hauptstadt Litauens. Im 13. Jahrhundert regierte hier Großfürst Traidenis.', 'Kernavė laikoma pirmąja Lietuvos sostine. XIII amžiuje čia valdė didysis kunigaikštis Traidenis.'],
  ['Senieji Trakai', 'ab 1316', 'Der Sage nach war das alte Trakai von 1316 bis 1323 die Hauptstadt von Großfürst Gediminas.', 'Pasak legendos, Senieji Trakai buvo didžiojo kunigaikščio Gedimino sostinė.'],
  ['Trakai', '14. Jh.', 'In Trakai lebte im 14. Jahrhundert Fürst Kęstutis. Die Stadt war neben Vilnius das wichtigste Zentrum im Land und wird darum oft alte Hauptstadt genannt.', 'XIV amžiuje Trakuose gyveno kunigaikštis Kęstutis. Miestas buvo svarbiausias centras šalia Vilniaus, todėl dažnai vadinamas senąja sostine.'],
  ['Kaunas', 'ab 1919', 'Zwischen den Weltkriegen war Kaunas die vorläufige Hauptstadt, weil Vilnius damals zu Polen gehörte.', 'Tarp dviejų pasaulinių karų Kaunas buvo laikinoji Lietuvos sostinė, nes Vilnius tada priklausė Lenkijai.']];
WEGE['Klaipėda'] = { art: 'faehre', km: 3, p: [[21.099, 55.7], [21.117, 55.703], [21.133, 55.7065], [21.14, 55.71]] };
