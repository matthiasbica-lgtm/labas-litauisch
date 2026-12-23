// Formen-Baukasten: beugt Nomen, Adjektive und Verben und bildet daraus immer neue Übungssätze.
const CASES = { N: 'Nominativ', G: 'Genitiv', D: 'Dativ', A: 'Akkusativ', I: 'Instrumental', L: 'Lokativ' };
const ENDS = { // Einzahl N G D A I L, dann Mehrzahl N G D A I L
  as: ['as','o','ui','ą','u','e','ai','ų','ams','us','ais','uose'],
  is: ['is','io','iui','į','iu','yje','iai','ių','iams','ius','iais','iuose'],
  ys: ['ys','io','iui','į','iu','yje','iai','ių','iams','ius','iais','iuose'],
  us: ['us','aus','ui','ų','umi','uje','ūs','ų','ums','us','umis','uose'],
  a: ['a','os','ai','ą','a','oje','os','ų','oms','as','omis','ose'],
  e: ['ė','ės','ei','ę','e','ėje','ės','ių','ėms','es','ėmis','ėse'] };
const soft = s => s.replace(/t$/, 'č').replace(/d$/, 'dž');
const joinEnd = (stem, e) => (/^i[ouųa]/.test(e) ? soft(stem) : stem) + e;
// [Wort, Typ, Deutsch, Artikel, Bedeutungsgruppe] · p Person, o Ort, t Ding, e Essen, f Fahrzeug
const NOUNS = [
  ['draugas','as','Freund','der','p'],['vaikas','as','Kind','das','p'],['gydytojas','as','Arzt','der','p'],['miestas','as','Stadt','die','o'],['miškas','as','Wald','der','o'],['bilietas','as','Ticket','das','t'],['raktas','as','Schlüssel','der','t'],['autobusas','as','Bus','der','f'],['lėktuvas','as','Flugzeug','das','f'],
  ['brolis','is','Bruder','der','p'],['sūris','is','Käse','der','e'],['viešbutis','is','Hotel','das','o'],['traukinys','ys','Zug','der','f'],['kambarys','ys','Zimmer','das','o'],['obuolys','ys','Apfel','der','e'],
  ['turgus','us','Markt','der','o'],['sūnus','us','Sohn','der','p'],
  ['knyga','a','Buch','das','t'],['kava','a','Kaffee','der','e'],['mokykla','a','Schule','die','o'],['mokytoja','a','Lehrerin','die','p'],
  ['draugė','e','Freundin','die','p'],['parduotuvė','e','Geschäft','das','o'],['kortelė','e','Karte','die','t'],['bažnyčia','a','Kirche','die','o'],['bulvė','e','Kartoffel','die','e'],
  ['žuvis',['žuvis','žuvies','žuviai','žuvį','žuvimi','žuvyje','žuvys','žuvų','žuvims','žuvis','žuvimis','žuvyse'],'Fisch','der','e'],
  ['stotis',['stotis','stoties','stočiai','stotį','stotimi','stotyje','stotys','stočių','stotims','stotis','stotimis','stotyse'],'Bahnhof','der','o'],
  ['pilis',['pilis','pilies','piliai','pilį','pilimi','pilyje','pilys','pilių','pilims','pilis','pilimis','pilyse'],'Burg','die','o'],
  ['sesuo',['sesuo','sesers','seseriai','seserį','seserimi','seseryje','seserys','seserų','seserims','seseris','seserimis','seseryse'],'Schwester','die','p']
].map(([lt, k, de, art, g]) => {
  let f = k;
  if (typeof k === 'string') { const stem = lt.slice(0, -ENDS[k][0].length); f = ENDS[k].map(e => joinEnd(stem, e)); if (lt.endsWith('jas')) f[5] = stem + 'uje'; }
  return { lt, f, de, art, g, fem: k === 'a' || k === 'e' || (Array.isArray(k)) };
});
const nounForm = (n, c, pl) => n.f['NGDAIL'.indexOf(c) + (pl ? 6 : 0)];

const ADJ_M = ['as','o','am','ą','u','ame','i','ų','iems','us','ais','uose'], ADJ_US = ['us','aus','iam','ų','iu','iame','ūs','ių','iems','ius','iais','iuose'];
const ADJ_F = ENDS.a, ADJ_FI = ['i','ios','iai','ią','ia','ioje','ios','ių','ioms','ias','iomis','iose'];
const ADJS = [['geras','gut'],['senas','alt'],['naujas','neu'],['mažas','klein'],['blogas','schlecht'],['gražus','schön'],['brangus','teuer'],['įdomus','interessant']]
  .map(([lt, de]) => { const u = lt.endsWith('us'), s = lt.slice(0, -2); return { lt, de, m: (u ? ADJ_US : ADJ_M).map(e => s + e), w: (u ? ADJ_FI : ADJ_F).map(e => s + e) }; });

// Verben aus den drei Lernformen. o: Ausnahmen
const PERS = ['aš','tu','jis / ji','mes','jūs'], TENSES = { pres: 'Gegenwart', past: 'Vergangenheit', freq: 'früher immer', fut: 'Zukunft', cond: 'würde-Form', imp: 'Aufforderung' };
const VERBS = [
  ['dirbti','dirba','dirbo','arbeiten'],['gerti','geria','gėrė','trinken'],['valgyti','valgo','valgė','essen'],['skaityti','skaito','skaitė','lesen'],['rašyti','rašo','rašė','schreiben'],['kalbėti','kalba','kalbėjo','sprechen'],['gyventi','gyvena','gyveno','wohnen, leben'],['turėti','turi','turėjo','haben'],['norėti','nori','norėjo','wollen'],['mylėti','myli','mylėjo','lieben'],['žinoti','žino','žinojo','wissen'],['matyti','mato','matė','sehen'],['eiti','eina','ėjo','gehen'],['važiuoti','važiuoja','važiavo','fahren'],['miegoti','miega','miegojo','schlafen'],['galėti','gali','galėjo','können'],['duoti','duoda','davė','geben'],['sakyti','sako','sakė','sagen'],['klausyti','klauso','klausė','zuhören'],['dainuoti','dainuoja','dainavo','singen'],
  ['pirkti','perka','pirko','kaufen',{ k: 'pir' }],['laukti','laukia','laukė','warten',{ k: 'lau' }],['suprasti','supranta','suprato','verstehen',{ fut: 'supra' }],
  ['būti','yra','buvo','sein',{ pres: ['esu','esi','yra','esame','esate'], fut3: 'bus' }]
].map(([inf, p3, a3, de, o = {}]) => {
  const st = inf.slice(0, -2), p = p3.slice(0, -1), a = a3.slice(0, -1), v = p3.slice(-1);
  const pres = o.pres || (v === 'o' ? ['au','ai','o','ome','ote'].map(e => p + e) : v === 'i' ? [soft(p) + 'iu', p + 'i', p + 'i', p + 'ime', p + 'ite'] : [p + 'u', p.replace(/i$/, '') + 'i', p3, p3 + 'me', p3 + 'te']);
  const past = a3.endsWith('ė') ? [soft(a) + 'iau', a + 'ei', a + 'ė', a + 'ėme', a + 'ėte'] : ['au','ai','o','ome','ote'].map(e => a + e);
  const fs = (o.fut || st) + 's', fut = [fs + 'iu', fs + 'i', o.fut3 || fs, fs + 'ime', fs + 'ite'];
  const freq = ['au','ai','o','ome','ote'].map(e => st + 'dav' + e);
  const cond = ['čiau','tum','tų','tume','tumėte'].map(e => st + e), k = (o.k || st) + 'k';
  return { inf, de, pres, past, freq, fut, cond, imp: [null, k, null, k + 'ime', k + 'ite'] };
});

// Satzmuster: G Fall, n erlaubte Bedeutungsgruppen, k Fall im Deutschen
const dative = n => n.art === 'die' ? 'der ' + n.de : 'dem ' + n.de, accus = n => (n.art === 'der' ? 'den ' : n.art + ' ') + n.de;
const contract = s => s.replace(/\bin (den|dem) Markt/, 'auf $1 Markt').replace(/\bin dem /, 'im ').replace(/\bin das /, 'ins ').replace(/\bbei dem /, 'beim ').replace(/\bzu dem /, 'zum ').replace(/\bzu der /, 'zur ');
const PATTERNS = [
  ['A','ptoef',n => `Aš matau ${n}.`, n => `Ich sehe ${accus(n)}.`],
  ['A','ptoe',n => `Mes kalbame apie ${n}.`, n => `Wir sprechen über ${accus(n)}.`],
  ['A','te',n => `Vakar ji pirko ${n}.`, n => `Gestern kaufte sie ${accus(n)}.`],
  ['A','o',n => `Rytoj mes eisime į ${n}.`, n => `Morgen gehen wir in ${accus(n)}.`],
  ['A','p',n => `Vakare einu pas ${n}.`, n => `Am Abend gehe ich zu ${dative(n)}.`],
  ['G','te',n => `Aš neturiu ${n}.`, n => `Ich habe ${n.art === 'der' ? 'keinen' : n.art === 'die' ? 'keine' : 'kein'} ${n.de}.`],
  ['G','ptoef',n => `Jis ieško ${n}.`, n => `Er sucht ${accus(n)}.`],
  ['G','pf',n => `Mes laukiame ${n}.`, n => `Wir warten auf ${accus(n)}.`],
  ['G','o',n => `Ji gyvena prie ${n}.`, n => `Sie wohnt bei ${dative(n)}.`],
  ['I','p',n => `Aš gyvenu su ${n}.`, n => `Ich wohne mit ${dative(n)} zusammen.`],
  ['I','f',n => `Mes važiuojame ${n}.`, n => `Wir fahren mit ${dative(n)}.`, ['autobusas','traukinys']],
  ['I','p',n => `Vakar kalbėjau su ${n}.`, n => `Gestern sprach ich mit ${dative(n)}.`],
  ['L','o',n => `Mes esame ${n}.`, n => `Wir sind in ${dative(n)}.`],
  ['L','of',n => `Vaikai yra ${n}.`, n => `Die Kinder sind in ${dative(n)}.`],
  ['D','p',n => `Aš duodu knygą ${n}.`, n => `Ich gebe ${dative(n)} ein Buch.`],
  ['D','p',n => `Jie padeda ${n}.`, n => `Sie helfen ${dative(n)}.`]
];
const patternSentences = c => PATTERNS.filter(p => c.includes(p[0])).flatMap(([k, g, lt, de, only]) => NOUNS.filter(n => g.includes(n.g) && (!only || only.includes(n.lt))).map(n => ({ lt: lt(nounForm(n, k)), de: contract(de(n)), c: k, n })));
