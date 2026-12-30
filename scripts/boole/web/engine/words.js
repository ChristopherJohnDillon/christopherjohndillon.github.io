// Turning what people type into something comparable.

// No prototype on lookup tables: a team is free to answer "constructor".
export const table = (o) => Object.assign(Object.create(null), o);
const set = (s) => new Set(s.split(/\s+/).filter(Boolean));

const ONES = table(Object.fromEntries('zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ').map((w, i) => [w, i])));
const TENS = table({ twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 });
const BIG = table({ hundred: 100, thousand: 1e3, million: 1e6, billion: 1e9 });
const ORDINAL = table({ first: '1', second: '2', third: '3', fourth: '4', fifth: '5', sixth: '6', seventh: '7', eighth: '8', ninth: '9', tenth: '10', eleventh: '11', twelfth: '12', thirteenth: '13', fourteenth: '14', fifteenth: '15', sixteenth: '16', eighteenth: '18', twentieth: '20' });
const ROMAN = table(Object.fromEntries('ii iii iv vi vii viii ix xi xii xiii xiv xv xvi xvii xviii xix xx xxi xxii xxiii'.split(' ').map((r, i) => [r, String([2, 3, 4, 6, 7, 8, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23][i])])));
const SHORT = table({ mt: 'mount', dr: 'doctor', mr: 'mister', sgt: 'sergeant', capt: 'captain', n: 'and', vs: 'versus', v: 'versus' });

// "one hundred and one" becomes 101. Leaves every other word alone.
export function joinNumbers(words) {
  const out = [];
  for (let i = 0; i < words.length;) {
    let j = i, total = 0, part = 0, any = false;
    if (['a', 'an'].includes(words[j]) && words[j + 1] in BIG) { part = 1; j++; any = true; }
    for (; j < words.length; j++) {
      const w = words[j];
      if (w in ONES && part % 10 === 0 && !(any && part % 100 === 10) && (part % 100 === 0 || ONES[w] < 10) && !(any && part === 0 && total === 0)) { part += ONES[w]; any = true; }
      else if (w in TENS && part % 100 === 0) { part += TENS[w]; any = true; }
      else if (w === 'hundred' && any && part > 0 && part < 100) part *= 100;
      else if (w in BIG && w !== 'hundred' && any && part > 0) { total += part * BIG[w]; part = 0; }
      else if (w === 'and' && any && j + 1 < words.length && (words[j + 1] in ONES || words[j + 1] in TENS) && ['hundred', 'thousand', 'million'].includes(words[j - 1])) continue;
      else break;
    }
    if (any) { out.push(String(total + part)); i = j; } else out.push(words[i++]);
  }
  return out;
}

export function plain(s) {
  return String(s ?? '').normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/ß/g, 'ss').replace(/æ/g, 'ae').replace(/ø/g, 'o').replace(/œ/g, 'oe').replace(/ł/g, 'l').replace(/ð/g, 'd').replace(/þ/g, 'th');
}

export function norm(s) {
  let t = plain(s);
  t = t.replace(/(?<=\p{L})!(?=\p{L})/gu, 'i').replace(/(?<=\p{L})\$|\$(?=\p{L})/gu, 's'); // P!nk, Ke$ha, A$AP
  t = t.replace(/&/g, ' and ').replace(/(\d)[,](?=\d{3}\b)/g, '$1').replace(/['’‘`´.]/g, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  t = t.replace(/\bww ?(1|2|i{1,2})\b/g, 'world war $1');
  let w = joinNumbers(t.split(' ').filter(Boolean));
  w = w.map((x, i) => {
    if (i > 0 && x in ROMAN) return ROMAN[x];
    if (i > 0 && i === w.length - 1 && 'ivx'.includes(x) && x.length === 1) return { i: '1', v: '5', x: '10' }[x]; // Elizabeth I, Henry V
    if (x === 'st' && i < w.length - 1) return 'saint';
    if (x in SHORT && w.length > 1) return SHORT[x];
    return ORDINAL[x] ?? x.replace(/^(\d+)(st|nd|rd|th)$/, '$1');
  });
  w = w.filter((x, i) => !(x === 'the' && w.length > 1 && (i === 0 || /^\d+$/.test(w[i + 1] ?? '')))); // The Beatles, Henry the 8th
  return w.join(' ');
}

// How a word sounds, roughly: Steven and Stephen, Katherine and Catherine,
// Freddy and Freddie, Carribean and Caribbean all come out the same.
export function sound(w) {
  if (!/^[a-z]+$/.test(w)) return w;
  return w.replace(/ph/g, 'f').replace(/sch/g, 'sh').replace(/ck/g, 'k').replace(/qu/g, 'ku').replace(/q/g, 'k').replace(/x/g, 'ks')
    .replace(/c(?=[eiy])/g, 's').replace(/ch/g, '9').replace(/c/g, 'k').replace(/z/g, 's').replace(/(?<=[aeiouj])h(?![aeiouy])/g, '').replace(/^j?ohn$/, 'jon')
    .replace(/(ie|ey|ee|y)$/, 'i').replace(/y/g, 'i').replace(/(?<=[b-df-hj-np-tv-z9])e$/, '').replace(/^joh?n$/, 'jon').replace(/(.)\1+/g, '$1').replace(/ven$/, 'fen');
}

// Real answers in their own right. If a team writes one of these and the answer
// was something else, that's a wrong answer that happens to look close, not a typo.
export const KNOWN = set(`
afghanistan albania algeria andorra angola argentina armenia australia austria azerbaijan bahamas bahrain bangladesh barbados belarus belgium belize benin bhutan bolivia bosnia botswana brazil brunei bulgaria burundi cambodia cameroon canada chad chile china colombia comoros congo croatia cuba cyprus czechia denmark djibouti dominica ecuador egypt england eritrea estonia eswatini ethiopia fiji finland france gabon gambia georgia germany ghana greece grenada guatemala guinea guyana haiti honduras hungary iceland india indonesia iran iraq ireland israel italy jamaica japan jordan kazakhstan kenya kiribati kosovo kuwait kyrgyzstan laos latvia lebanon lesotho liberia libya liechtenstein lithuania luxembourg madagascar malawi malaysia maldives mali malta mauritania mauritius mexico micronesia moldova monaco mongolia montenegro morocco mozambique myanmar namibia nauru nepal netherlands nicaragua niger nigeria norway oman pakistan palau palestine panama paraguay peru philippines poland portugal qatar romania russia rwanda samoa scotland senegal serbia seychelles singapore slovakia slovenia somalia spain sudan suriname sweden switzerland syria taiwan tajikistan tanzania thailand togo tonga tunisia turkey turkmenistan tuvalu uganda ukraine uruguay uzbekistan vanuatu venezuela vietnam wales yemen zambia zimbabwe
alabama alaska arizona arkansas california colorado connecticut delaware florida hawaii idaho illinois indiana iowa kansas kentucky louisiana maine maryland massachusetts michigan minnesota mississippi missouri montana nebraska nevada ohio oklahoma oregon pennsylvania tennessee texas utah vermont virginia washington wisconsin wyoming
amsterdam ankara athens baghdad bangkok beijing beirut belfast belgrade berlin bern bogota bratislava brussels bucharest budapest cairo canberra caracas copenhagen dakar delhi dhaka doha dublin edinburgh hanoi harare havana helsinki islamabad jakarta jerusalem kabul kampala kathmandu khartoum kiev kingston kinshasa lima lisbon ljubljana london luanda lusaka madrid manila maputo minsk montevideo moscow muscat nairobi nassau nicosia oslo ottawa paris prague pretoria quito reykjavik riga rome santiago sarajevo seoul skopje sofia stockholm tallinn tehran tirana tokyo tripoli tunis ulaanbaatar vaduz valletta vienna vilnius warsaw wellington yerevan zagreb sydney melbourne perth milan venice verona vienna geneva zurich
hydrogen helium lithium beryllium boron carbon nitrogen oxygen fluorine neon sodium magnesium aluminium silicon phosphorus sulphur chlorine argon potassium calcium scandium titanium vanadium chromium manganese iron cobalt nickel copper zinc gallium germanium arsenic selenium bromine krypton rubidium strontium yttrium zirconium niobium molybdenum technetium ruthenium rhodium palladium silver cadmium indium tin antimony tellurium iodine xenon caesium barium lanthanum cerium praseodymium neodymium samarium europium gadolinium terbium dysprosium holmium erbium thulium ytterbium lutetium hafnium tantalum tungsten rhenium osmium iridium platinum gold mercury thallium lead bismuth polonium astatine radon francium radium actinium thorium uranium neptunium plutonium americium curium berkelium einsteinium fermium
mars venus earth jupiter saturn uranus neptune pluto callisto calypso europa titan titania
adam alan alice andrew anna anthony arthur barbara benjamin brian carol caroline charles charlie charlotte christine christopher daniel david diana donald dorothy edward edwin eleanor elizabeth ellen emily emma eric ethan evelyn francis frank franklin frederick george georgina gerald gordon grace graham gregory hannah harold harriet harrison harry harvey helen helena henry herbert howard hugh isaac isabella jackson jacob james jamie janet jason jenny jeremy jessica joan joanna johnson jonathan jones joseph joshua julia julian julie justin karen keith kenneth kevin laura lauren laurence leonard lewis linda louis louise lucy malcolm margaret maria marie marilyn marion mark martha martin mary matthew megan michael michelle morris nancy natalie nathan neil nicholas nicole norman oliver olivia oscar patricia patrick paula pauline peter philip rachel ralph raymond rebecca richard robert robin roger ronald rosemary russell samuel sandra sarah simon smith sophie stanley stephen stewart stuart susan theresa thomas timothy tracey trevor valerie vanessa veronica vincent violet virginia walter wendy william wilson winston
monet manet titian tintoretto raphael rubens rembrandt renoir rodin apollo athena ares artemis aphrodite hera hermes hades hercules hector poseidon perseus persephone theseus orpheus odysseus
violin viola cello trombone trumpet clarinet cornet hockey cricket croquet squash rugby caterpillar butterfly turtle tortoise alligator crocodile
january february march april june july august september october november december monday tuesday wednesday thursday friday saturday sunday
`);
