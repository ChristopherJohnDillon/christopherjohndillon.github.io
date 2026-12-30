// What teams actually type, and what a fair quizmaster would do with it.
//   y  give it     ?  ask, never decide alone     n  never give it silently
import test from 'node:test';
import assert from 'node:assert/strict';
import { markText } from '../web/engine/marking.js';
import { KNOWN } from '../web/engine/words.js';

const T = [
 ['Alien','Aliens','?'],['Cook','Coke','?'],['Tim','Time','?'],['Marie','Mary','?'],['Sergeant Pepper','Sgt Pepper','y'],['101 dalmations','One Hundred and One Dalmatians','y'],['nineteen sixty six','1966','y'],['1917','1971','n'],['oceans twelve','Ocean’s Eleven','n'],
 // plain typing on a phone in a pub
 ['jupiter ','Jupiter','y'],['Jupiter!','Jupiter','y'],['JUPITER','Jupiter','y'],['jupiter?','Jupiter','y'],['its jupiter','Jupiter','?'],['Jupiter (i think)','Jupiter','?'],
 ['Leonardo Di Caprio','Leonardo DiCaprio','y'],['leonardo dicaprio','Leonardo DiCaprio','y'],['Leo DiCaprio','Leonardo DiCaprio','?'],['dicaprio','Leonardo DiCaprio','?'],['Di Caprio','Leonardo DiCaprio','?'],
 ['Kylie','Kylie Minogue','?'],['Minogue','Kylie Minogue','?'],['Danni Minogue','Kylie Minogue','n'],['Dannii Minogue','Kylie Minogue','n'],
 ['Freddy Mercury','Freddie Mercury','y'],['Fredie Mercury','Freddie Mercury','y'],['Mercury','Freddie Mercury','?'],
 ['Beyonce','Beyoncé','y'],['beyoncee','Beyoncé','y'],['Bjork','Björk','y'],['Motorhead','Motörhead','y'],['ACDC','AC/DC','y'],['ac dc','AC/DC','y'],['Guns n roses',"Guns N' Roses",'y'],['guns and roses',"Guns N' Roses",'y'],['guns & roses',"Guns N' Roses",'y'],
 ['Rolling Stones','The Rolling Stones','y'],['the rolling stone','The Rolling Stones','y'],['stones','The Rolling Stones','?'],
 ['Mt Everest','Mount Everest','y'],['everest','Mount Everest','?'],['Mount Everest','Everest','?'],['St Petersburg','Saint Petersburg','y'],['Saint Petersberg','St Petersburg','y'],['Dr Who','Doctor Who','y'],['Mr Bean','Mister Bean','y'],
 ['Henry VIII','Henry 8th','y'],['henry the eighth','Henry VIII','y'],['Henry the 8th','Henry VIII','y'],['Henry 8','Henry VIII','y'],['Henry VII','Henry VIII','n'],['Elizabeth I','Elizabeth II','n'],['Elizabeth II','Elizabeth I','n'],['Queen Elizabeth II','Elizabeth II','?'],['World War 2','World War II','y'],['WW2','World War II','y'],['World War 1','World War II','n'],['Rocky 4','Rocky IV','y'],['Rocky III','Rocky IV','n'],['Malcolm X','Malcolm 10','y'],
 ['Netherlands','The Netherlands','y'],['Holland','The Netherlands','n'],['USA','United States','n'],['UK','United Kingdom','n'],['america','United States of America','?'],['united states','United States of America','?'],
 ['Kazakstan','Kazakhstan','y'],['Phillipines','Philippines','y'],['Phillippines','Philippines','y'],['Lichtenstein','Liechtenstein','y'],['Mauritania','Mauritius','n'],['Mauritius','Mauritania','n'],['Swaziland','Switzerland','n'],['Dominica','Dominican Republic','n'],['Guinea','Guinea-Bissau','?'],['Congo','DR Congo','?'],['Sweden','Switzerland','n'],['Slovenia','Slovakia','n'],['Columbia','Colombia','y'],['Equador','Ecuador','y'],['Libya','Lybia','y'],['Iceland','Ireland','n'],['Irland','Ireland','y'],['Budapest','Bucharest','n'],['Bucharest','Budapest','n'],
 ['Eminem','Eminem','y'],['Eminen','Eminem','y'],['M&Ms','Eminem','n'],['George Bush','George W Bush','?'],['George H W Bush','George W Bush','n'],['John Adams','John Quincy Adams','n'],
 ['Tolstoy','Leo Tolstoy','?'],['Dostoyevsky','Fyodor Dostoevsky','?'],['Tchaikovsky','Pyotr Ilyich Tchaikovsky','?'],['Tchaikovski','Tchaikovsky','y'],['Hemmingway','Hemingway','y'],['Shakespear','Shakespeare','y'],
 ['Jaws 2','Jaws','n'],['Toy Story','Toy Story 2','n'],['Toy Story 2','Toy Story','n'],['Star Wars','Star Trek','n'],['Star Trek','Star Wars','n'],
 ['hydrogen','Helium','n'],['Sodium','Podium','n'],['Phosphorous','Phosphorus','y'],['Aluminum','Aluminium','y'],['Sulfur','Sulphur','y'],['Magnesium','Manganese','n'],['Manganese','Magnesium','n'],['Flourine','Fluorine','y'],['Chlorine','Fluorine','n'],
 ['Not Paris','Paris','?'],['paris or london','Paris','?'],['Paris, France','Paris','?'],['paris/lyon','Paris','?'],
 ['Red','Red','y'],['Rde','Red','n'],['Bed','Red','n'],['Two','2','y'],['2','Two','y'],['two','to','n'],['100','One hundred','y'],['a hundred','100','y'],['one hundred','100','y'],['1,000','1000','y'],['a thousand','1000','y'],
 ['Wham','Wham!','y'],['Pink','P!nk','y'],['P!nk','Pink','y'],['Kesha','Ke$ha','y'],['The Who','Who','y'],['Who','The Who','y'],['The','The Who','n'],['A','The A Team','n'],['A-Team','The A-Team','y'],['Ateam','The A-Team','y'],
 ['grey','Gray','?'],['colour','color','?'],['aeroplane','airplane','n'],['catherine','Katherine','y'],['Stephen King','Steven King','y'],['Jon Snow','John Snow','y'],['Ann Boleyn','Anne Boleyn','y'],['Anne of Cleves','Anne Boleyn','n'],['Mary Shelly','Mary Shelley','y'],['Percy Shelley','Mary Shelley','n'],['George Micheal','George Michael','y'],['Tom Hanks','Tom Hardy','n'],['Tom Hardy','Tom Hanks','n'],['Will Smith','Matt Smith','n'],['Matt Smith','Will Smith','n'],['Sam Smith','Sam Smyth','y'],['Emma Watson','Emily Watson','n'],['Prince William','Prince Philip','n'],['Prince Harry','Prince Henry','n'],['Paul Simon','Paul Simonon','n'],['Jack White','Jack Black','n'],['Ed Sheeran','Ed Sheerin','y'],
 ['i understand','I understand','y'],['i under stand','I understand','y'],['Man over board','Man overboard','y'],['man overbored','Man overboard','?'],
];
const gives = (s) => s === 'right' || s === 'close';
test(`${T.length} pub answers are judged fairly`, () => {
  const off = T.filter(([given, wanted, fair]) => {
    const got = markText(given, [wanted]);
    return fair === 'y' ? !gives(got) : fair === '?' ? got !== 'check' : gives(got);
  }).map(([g, w, f]) => `“${g}” for “${w}” should be ${f}, got ${markText(g, [w])}`);
  assert.deepEqual(off, []);
});

test('no well-known answer ever scores as a different one', () => {
  const all = [...KNOWN], off = [];
  for (const a of all) for (const b of all) if (a !== b && gives(markText(a, [b]))) off.push(`${a} for ${b}`);
  assert.deepEqual(off, []);
});
