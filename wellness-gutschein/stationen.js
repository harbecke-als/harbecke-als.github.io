// Inhalte des Rundgangs. x/z = Platz in der frei gestalteten 3D-Szene, ry = Blickrichtung.
// pics: Dateien in img/. src: deutsche Elaisa-Seite, mit Anker zum jeweiligen Abschnitt.
const SA='https://www.elaisawellness.com/de/angebot/saunen/',BA='https://www.elaisawellness.com/de/angebot/baeder/',AV='https://www.elaisawellness.com/de/angebot/elaisa-avalon/',ST='https://www.elaisawellness.com/de/uber-elaisa/stimmungsbilder/';
const PI=Math.PI;
const STATIONS=[
{id:'haus',k:'alle',n:'Elaisa Energetic Wellness',t:'',x:2,z:22,ry:PI,d:'So liegt Elaisa am Wasser: ein heller Steinbau mit großem Fenster zum See, dahinter der bewaldete Hügel. Abends spiegeln sich die Lichter im Wasser.',src:'https://www.elaisawellness.com/de/',pics:['haus-see.jpg','haus-abend.jpg','haus-herbst.jpg','haus-eingang.jpg']},
{id:'sunset',k:'sauna',n:'Sunset-Sauna',t:'75 °C',x:-11,z:-6,ry:PI,d:'Die größte Sauna der Anlage. Panoramablick über den See, abends mit Sonnenuntergang, dazu ein zwölf Meter langer Ofen für Aufgüsse.',src:SA+'#sunset-sauna',pics:['sunset.jpg']},
{id:'avalon',k:'sauna',n:'Avalon-Sauna',t:'85 °C',x:14,z:-6.5,ry:PI,d:'Die Wände sind mit Tausenden Weidenzweigen ausgekleidet. Vor dem Fenster liegt der See mit der Statue der Dame am Wasser.',src:SA+'#avalon-sauna',pics:['avalon1.jpg','avalon2.jpg','av031.jpg','av054.jpg','av083.jpg']},
{id:'avatar',k:'sauna',n:'Avatar-Sauna',t:'80 °C',x:-26,z:10,ry:PI*.75,d:'Naturstein, ein grünes Dach und ein Eingang aus einer echten Baumwurzel.',src:SA+'#avatar-sauna',pics:['avatar.jpg']},
{id:'zeremonie',k:'sauna',n:'Zeremonie-Sauna',t:'80 °C',x:-23,z:-1,ry:PI*.9,d:'Den fünf Elementen gewidmet: Wasser, Erde, Luft, Feuer und Äther. Außen herum führt ein warmes Fußbad.',src:SA+'#ceremony-sauna',pics:['zerem.jpg']},
{id:'rosen',k:'sauna',n:'Rosenquarz-Sauna',t:'70 °C',x:-17,z:13.5,ry:PI*.8,d:'Die mildere Variante unter den heißen Saunen, benannt nach dem rosafarbenen Kristall.',src:SA+'#rose-quartz-sauna',pics:['rosen.jpg']},
{id:'chakra',k:'sauna',n:'Chakra-Saunen',t:'60, 70 und 90 °C',x:14,z:13,ry:PI,d:'Vier kleine Saunen, abgestimmt auf die sieben Chakren. In jeder liegen ein oder zwei besondere Kristalle.',src:SA+'#chakra-balancerende-sauna',pics:['chakra.jpg']},
{id:'lehm',k:'sauna',n:'Lehmsauna',t:'60 °C',x:26,z:13,ry:-PI*.75,d:'Sanfte Wärme zwischen Lehmwänden, mit einer großen Citrin-Druse im Raum.',src:SA+'#clay-sauna',pics:['lehm.jpg']},
{id:'lakonium',k:'sauna',n:'Lakonium',t:'40 °C',x:5.5,z:-2.5,ry:PI,d:'Ein runder Raum unter dem ägyptischen Tierkreis von Dendera, in der Mitte ein großes Becken aus weißem Marmor. Der Klang darin ist außergewöhnlich.',src:SA+'#laconium',pics:['lakon.jpg']},
{id:'dampf',k:'sauna',n:'Dampfbad',t:'mild und feucht',x:-6.5,z:13,ry:PI*.95,d:'Niedrigere Temperatur, dafür dichter Dampf. Angenehm zum Durchatmen.',src:SA+'#stoombaden',pics:['dampf.jpg']},
{id:'mineral',k:'bad',n:'Mineralbad',t:'31 °C',x:2,z:23.5,ry:PI,d:'Das Innenbecken liegt unter einem acht Meter hohen Dodekaeder. Unter Wasser hörst du Delfine und Wale, regelmäßig gibt es Klavierkonzerte.',src:BA+'#energetic-mineral-bath',pics:['min04.jpg','dodeka.jpg']},
{id:'infinity',k:'bad',n:'Infinity-Whirlpool',t:'37 °C',x:-1.5,z:-8.5,ry:PI,d:'Halbmondförmig und nach Westen ausgerichtet, ganz ohne lautes Blubbern. Der Platz für den Sonnenuntergang.',src:BA+'#infinity-whirlpool',pics:['inf.jpg','aussen.jpg']},
{id:'aussen',k:'bad',n:'Außenbecken',t:'32 °C',x:11,z:4,ry:PI,d:'Beheizt, weich und geruchlos, mit Blick in den Nationalpark Hoge Kempen.',src:BA+'#outdoor-pool',pics:['b13.jpg']},
{id:'saeulen',k:'bad',n:'Säulenbad',t:'32 °C',x:-12.5,z:4.5,ry:PI,d:'Ein Schwimmbecken im Freien zwischen hohen Mauern und sechs Säulen, in der Mitte eine Marmorstatue.',src:BA+'#swimming-pool',pics:['b19.jpg']},
{id:'fuss',k:'bad',n:'Fußbad',t:'38 °C',x:-23,z:-1,ry:PI,d:'Ein Rundweg im warmen Wasser um die Zeremonie-Sauna. Wärmt dich langsam auf, bevor es in die Hitze geht.',src:BA+'#footbath',pics:['fuss.jpg']},
{id:'tauch',k:'bad',n:'Tauchbecken',t:'37 und 11 °C',x:3.5,z:12,ry:PI,d:'Zwei Becken nebeneinander, heiß und kalt, nach dem Prinzip von Yin und Yang. Zum Wechseln nach der Sauna.',src:BA+'#wisselbaden',pics:['tauch.jpg']},
{id:'eis',k:'bad',n:'Eisbad',t:'8 °C',x:21,z:-3,ry:PI,d:'Für Mutige: kurz untertauchen, direkt nach der Avalon-Sauna.',src:BA+'#cold%20bath',pics:['eis.jpg','av046.jpg']},
{id:'dom',k:'ruhe',n:'Avalon Dôme',t:'',x:25,z:4,ry:-PI*.8,d:'Eine Kuppel zum Stillwerden mit einem Wasserfall aus Kristallen. Hier findet auch die Meditation statt.',src:AV+'#dome',pics:['dome1.jpg','dome7.jpg']},
{id:'relax',k:'ruhe',n:'Ruheräume',t:'',x:-14,z:23,ry:PI,d:'Alle Relax- und Meditationsräume gehören zum Tageseintritt. Hinlegen, zudecken, nichts tun.',src:ST,pics:['relax.jpg']}];
const PROGRAMM=[
{id:'p-auf',n:'Aufgüsse und Livemusik',w:'täglich in den Saunen'},
{id:'p-7',n:'7-Flammen-Meditation',w:'11:30 Uhr, 60 Minuten, im Avalon Dôme',s:'dom'},
{id:'p-honig',n:'Honig-Session',w:'11:30 Uhr, höchstens 24 Personen, Platz vor Ort sichern'},
{id:'p-chakra',n:'Chakra-Balance',w:'dienstags, 60 Minuten mit Klang, Farbe und Duft'},
{id:'p-banja',n:'Banja-Ritual',w:'Termine vor Ort'},
{id:'p-mantra',n:'Mantra-Singen',w:'Termine vor Ort'},
{id:'p-tee',n:'Teezeremonie',w:'Termine vor Ort'},
{id:'p-konzert',n:'Livekonzerte',w:'Termine vor Ort'}];
