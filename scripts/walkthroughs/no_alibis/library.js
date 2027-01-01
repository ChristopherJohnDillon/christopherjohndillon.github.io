/* ---------- the stock ----------
   Real titles and authors, grouped the way the shop shelves them. The jackets are our own: type and pictures are drawn here in the browser, none copies a published cover. */
const LIB = {
crime: `Colin Bateman:Mystery Man;Divorcing Jack;The Day of the Jack Russell;Cycle of Violence
Benjamin Black:Christine Falls;The Silver Swan
Ken Bruen:The Guards;The Killing of the Tinkers;Priest
James M. Cain:Double Indemnity;Mildred Pierce
Andrea Camilleri:The Shape of Water;The Terracotta Dog
Truman Capote:In Cold Blood
Jane Casey:The Burning;The Cutting Place
Steve Cavanagh:Thirteen;The Defence;Fifty Fifty;The Plea
Raymond Chandler:The Big Sleep;Farewell, My Lovely;The High Window;The Lady in the Lake;The Long Goodbye
Agatha Christie:And Then There Were None;Death on the Nile;Endless Night;Murder on the Orient Express;The Murder of Roger Ackroyd
Wilkie Collins:The Moonstone;The Woman in White
Michael Connelly:The Black Echo;The Poet;Blood Work;The Lincoln Lawyer
John Connolly:Every Dead Thing;The Killing Kind;The Book of Lost Things;A Song of Shadows
S. A. Cosby:Blacktop Wasteland;Razorblade Tears;All the Sinners Bleed
Colin Dexter:Last Bus to Woodstock;The Jewel That Was Ours
Arthur Conan Doyle:A Study in Scarlet;The Sign of Four;The Hound of the Baskervilles
Umberto Eco:The Name of the Rose
James Ellroy:The Black Dahlia;L.A. Confidential;White Jazz;American Tabloid
Gillian Flynn:Sharp Objects;Gone Girl
Tana French:In the Woods;The Likeness;Faithful Place;Broken Harbour;The Searcher
Sue Grafton:A Is for Alibi;B Is for Burglar
Dashiell Hammett:Red Harvest;The Maltese Falcon;The Glass Key;The Thin Man
Jane Harper:The Dry;The Lost Man
Thomas Harris:The Silence of the Lambs
Mick Herron:Slow Horses;Dead Lions;Real Tigers;Spook Street
Patricia Highsmith:Strangers on a Train;The Talented Mr Ripley;Deep Water
Chester Himes:Cotton Comes to Harlem
Catherine Ryan Howard:The Nothing Man;56 Days
Declan Hughes:The Wrong Kind of Blood
P. D. James:Cover Her Face;A Taste for Death
Stieg Larsson:The Girl with the Dragon Tattoo
John le Carré:The Spy Who Came in from the Cold;Tinker Tailor Soldier Spy;Smiley's People
Dennis Lehane:Gone, Baby, Gone;Mystic River;Shutter Island
Donna Leon:Death at La Fenice
Elmore Leonard:Get Shorty;Rum Punch;Out of Sight
Ted Lewis:Get Carter
Attica Locke:Bluebird, Bluebird
Ross Macdonald:The Drowning Pool;The Galton Case
Henning Mankell:Faceless Killers;Sidetracked;One Step Behind
Ed McBain:Cop Hater
Val McDermid:The Mermaids Singing;The Wire in the Blood;A Place of Execution;1979
Brian McGilloway:Borderlands;Gallows Lane;Little Girl Lost;The Last Crossing
Claire McGowan:The Fall;The Lost
Adrian McKinty:The Cold Cold Ground;I Hear the Sirens in the Street;In the Morning I'll Be Gone;Gun Street Girl;Rain Dogs;The Chain
Eoin McNamee:Resurrection Man;The Blue Tango;Orchid Blue
Denise Mina:Garnethill;The Long Drop;Conviction
Walter Mosley:Devil in a Blue Dress
Jo Nesbø:The Bat;The Redbreast;The Snowman
Stuart Neville:The Twelve;Collusion;Ratlines;The Final Silence
Liz Nugent:Unravelling Oliver;Lying in Wait;Strange Sally Diamond
Richard Osman:The Thursday Murder Club
Sara Paretsky:Indemnity Only
David Peace:Nineteen Seventy-Four
George Pelecanos:The Big Blowdown;Hard Revolution
Ian Rankin:Knots and Crosses;Black and Blue;Set in Darkness;The Falls;Exit Music;Rather Be the Devil
Derek Raymond:I Was Dora Suarez
Ruth Rendell:A Judgement in Stone
Dorothy L. Sayers:Whose Body?;Strong Poison;Gaudy Night
Georges Simenon:Pietr the Latvian;The Yellow Dog
Mickey Spillane:I, the Jury;Kiss Me, Deadly
Josephine Tey:The Daughter of Time
Jim Thompson:The Killer Inside Me;Pop. 1280;The Grifters
Fred Vargas:Have Mercy on Us All
Don Winslow:The Power of the Dog;The Cartel`,
irish: `John Banville:The Book of Evidence;The Sea
Colin Barrett:Young Skins;Wild Houses
Kevin Barry:City of Bohane;Night Boat to Tangier
Sebastian Barry:The Secret Scripture;Days Without End;Old God's Time
Samuel Beckett:Murphy;Molloy
Anna Burns:No Bones;Milkman
Lucy Caldwell:Multitudes;Intimacies;These Days
Ciaran Carson:Belfast Confetti;The Star Factory
Jan Carson:The Fire Starters;The Raptures
Emma Donoghue:Room
Roddy Doyle:The Commitments;Paddy Clarke Ha Ha Ha
Anne Enright:The Gathering;The Green Road
Wendy Erskine:Sweet Home;Dance Move
Seamus Heaney:Death of a Naturalist;North;Field Work;Human Chain
James Joyce:Dubliners;Ulysses
Claire Keegan:Antarctica;Walk the Blue Fields;Foster;Small Things Like These
Louise Kennedy:Trespasses
Michael Longley:The Weather in Japan
Paul Lynch:Grace;Prophet Song
Bernard MacLaverty:Lamb;Cal;Grace Notes;Midwinter Break
Michael Magee:Close to Home
Derek Mahon:New Collected Poems
Eimear McBride:A Girl Is a Half-formed Thing
Patrick McCabe:The Butcher Boy
John McGahern:Amongst Women;That They May Face the Rising Sun
Lisa McInerney:The Glorious Heresies
Robert McLiam Wilson:Ripley Bogle;Eureka Street
Paul Muldoon:Quoof
Paul Murray:Skippy Dies;The Bee Sting
Edna O'Brien:The Country Girls
Flann O'Brien:At Swim-Two-Birds;The Third Policeman
Maggie O'Farrell:Hamnet;The Marriage Portrait
David Park:The Truth Commissioner;Travelling in a Strange Land
Glenn Patterson:The International;Where Are We Now?
Sally Rooney:Conversations with Friends;Normal People;Intermezzo
Donal Ryan:The Spinning Heart
Colm Tóibín:The Master;Brooklyn;Long Island
William Trevor:Felicia's Journey;Love and Summer`,
fiction: `Margaret Atwood:The Handmaid's Tale;Alias Grace
Jane Austen:Persuasion;Emma
Emily Brontë:Wuthering Heights
Albert Camus:The Outsider
Bernardine Evaristo:Girl, Woman, Other
Percival Everett:The Trees;James
Gabriel García Márquez:One Hundred Years of Solitude
Samantha Harvey:Orbital
Kazuo Ishiguro:The Remains of the Day;Never Let Me Go
Ursula K. Le Guin:The Left Hand of Darkness
Hilary Mantel:Wolf Hall;Bring Up the Bodies
Cormac McCarthy:Blood Meridian;The Road
Toni Morrison:Beloved;Jazz
Sarah Moss:Ghost Wall;Summerwater
Haruki Murakami:Norwegian Wood;Kafka on the Shore
George Orwell:Nineteen Eighty-Four
Orhan Pamuk:My Name Is Red;Nights of Plague
Sylvia Plath:The Bell Jar
Mary Shelley:Frankenstein
Zadie Smith:White Teeth;On Beauty;NW;Swing Time
Bram Stoker:Dracula
Douglas Stuart:Shuggie Bain;Young Mungo
Donna Tartt:The Secret History;The Little Friend;The Goldfinch
Amor Towles:A Gentleman in Moscow
Kurt Vonnegut:Slaughterhouse-Five
Irvine Welsh:Trainspotting
Virginia Woolf:Mrs Dalloway;To the Lighthouse`,
facts: `Viv Albertine:To Throw Away Unopened
Jonathan Bardon:A History of Ulster
Mary Beard:SPQR
Antony Beevor:Stalingrad
Tim Pat Coogan:Michael Collins;The Troubles
Marianne Elliott:Wolfe Tone
Diarmaid Ferriter:The Transformation of Ireland;The Border
R. F. Foster:Modern Ireland;Vivid Faces
Anna Funder:Stasiland
Yuval Noah Harari:Sapiens
Stephen Hawking:A Brief History of Time
Eric Hobsbawm:The Age of Extremes
Patrick Radden Keefe:Say Nothing;Empire of Pain
Naomi Klein:The Shock Doctrine;Doppelganger
Primo Levi:If This Is a Man
Robert Macfarlane:The Old Ways;Underland
Manchán Magan:Thirty-Two Words for Field
Susan McKay:Northern Protestants
Lyra McKee:Angels with Blue Faces;Lost, Found, Remembered
David McKittrick:Lost Lives;Making Sense of the Troubles
Ed Moloney:A Secret History of the IRA;Voices from the Grave
Kerri ní Dochartaigh:Thin Places
Fintan O'Toole:Heroic Failure;We Don't Know Ourselves
Carl Sagan:Cosmos;Pale Blue Dot
Patti Smith:Just Kids`,
kids: `David Almond:Skellig
J. M. Barrie:Peter Pan
Malorie Blackman:Noughts & Crosses
Frances Hodgson Burnett:The Secret Garden
Lewis Carroll:Alice's Adventures in Wonderland
Eoin Colfer:Artemis Fowl
Marita Conlon-McKenna:Under the Hawthorn Tree
Frank Cottrell-Boyce:Millions;Framed
Cressida Cowell:How to Train Your Dragon
Roald Dahl:Matilda;The BFG;The Witches
Siobhan Dowd:Bog Child;The London Eye Mystery
Kenneth Grahame:The Wind in the Willows
Oliver Jeffers:How to Catch a Star;Lost and Found;Stuck
Judith Kerr:The Tiger Who Came to Tea
Jon Klassen:I Want My Hat Back
Derek Landy:Skulduggery Pleasant
C. S. Lewis:The Magician's Nephew;The Lion, the Witch and the Wardrobe;Prince Caspian
Sam McBratney:Guess How Much I Love You
Patrick Ness:A Monster Calls
Philip Pullman:Northern Lights;The Subtle Knife
Michael Rosen:We're Going on a Bear Hunt
Katherine Rundell:Rooftoppers;The Explorer;Impossible Creatures
Louis Sachar:Holes
Maurice Sendak:Where the Wild Things Are
Anna Sewell:Black Beauty
Robert Louis Stevenson:Treasure Island
J. R. R. Tolkien:The Hobbit
Jessica Townsend:Nevermoor
E. B. White:Charlotte's Web
Jacqueline Wilson:The Story of Tracy Beaker` };
/* ---------- jackets: size, colours and type for each title, always the same for the same book ---------- */
const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; }, rng = s => { let a = s | 1; return () => { a = Math.imul(a ^ a >>> 15, 2246822519) + 0x6d2b79f5 | 0; let t = Math.imul(a ^ a >>> 13, 3266489917); return ((t ^ t >>> 16) >>> 0) / 4294967296; }; };
/* ground, ink, second colour, third colour */
const PALS = { dark: ['141518 f3ead8 c8322a 6b6f78', '1b2430 e9e2cf e0a63a 4f6a80', '0f1c22 f5f1e6 3f8f8b c9d2cf', '23150f f2d9a8 d6592a 7a4a2c', '191a1c ffd23f f6f3ea 6c6c70', '2a1216 f6e9df d8484a 8c6a62', '10202c ffffff f0802c 5a7a90', '1d2118 e8e6cf a9b64c 5c6648', '202024 ff5a3c ece7da 7b7b84', '121a33 f2e7c9 6f8fd8 c0a25a', '2b2b2b ffffff d9d1be 8b8578', '0e2a2a f7c948 e9efe6 3c7a72'],
  pale: ['f4efe4 1a1a1c c9372c 8a8f86', 'e9e4d6 20303c d98a2b 7d98a3', 'f7f4ee 222222 2c6e9e e4b23c', 'f1dfc8 3a1d16 b8452a 6c8a86', 'dfe7e4 15303a cf5a3c 7ba39d', 'fbfaf6 111111 e23d5a 3b3b6b', 'ece8dd 2c2a4a 7a5ca8 d6a544', 'e6ecf0 1c2c4c 3f78b8 e28a5a', 'f3e6d8 402a3a b0476a 4b7f78', 'f5f1de 23361e 5f8a3c d9a032'],
  loud: ['f2c12e 17171a d8352a ffffff', 'e4572e fff6e4 2b2d42 f6c667', '1f6fb2 ffffff f6d04d 0f3a66', 'e88fae 2a1a2e fff3ec c43a5f', '2f9e7e fff9ea f7c548 17513f', '6f4aa8 fff3d8 f29f3d 3b2466', 'd7263d ffffff 1b1b1e f6c9a8', '37b0c4 10243a fff2d0 f25f4c', 'f59a3c 33150c fdf3dd a83a1e', '4b6bd6 fdf6e6 ffcf56 22347a', 'b9cf4a 1d2b18 ffffff 4f7a2a', 'ee6c8a ffffff 32213a ffd166'] };
const FNT = [['Playfair', 700, 1], ['Bebas', 400, 1.18], ['Baskerville', 700, .86], ['Abril', 400, .96], ['Elite', 400, .86], ['Josefin', 700, .96], ['Gothic', 400, 1.3], ['Cormorant', 700, 1.1], ['Staat', 400, 1.12], ['OswaldB', 600, .98], ['DMSerif', 400, 1.02], ['ArchivoB', 600, .9]], KFNT = [['Fredoka', 600, 1], ['Lobster', 400, 1.02], ['Bebas', 400, 1.16], ['Abril', 400, .95], ['Josefin', 700, .96], ['Caveat', 700, 1.25]];
const BK = [], SEC = {}; for (const [sec, txt] of Object.entries(LIB)) { SEC[sec] = []; for (const l of txt.split('\n')) { const [a, ts] = l.split(':'), q = rng(hash(a)), fam = q(), fo = Math.floor(q() * 99), lay = Math.floor(q() * 5), up = q() < .45; for (const t of ts.split(';')) { const r = rng(hash(t + a)), kid = sec === 'kids', set = kid ? (r() < .6 ? 'loud' : r() < .6 ? 'pale' : 'dark') : sec === 'crime' ? (r() < .62 ? 'dark' : r() < .55 ? 'loud' : 'pale') : sec === 'facts' ? (r() < .4 ? 'dark' : 'pale') : (r() < .25 ? 'dark' : r() < .55 ? 'pale' : 'loud'), P = PALS[set], f = kid ? KFNT[(fo + Math.floor(r() * 3)) % KFNT.length] : FNT[fo % FNT.length];
  const hard = !kid && r() < .13, fmt = hard ? [.234, .153] : kid ? (r() < .3 ? [.27, .225] : [.198, .129]) : [[.198, .129], [.198, .129], [.216, .135], [.198, .129], [.178, .111]][Math.floor(r() * 5)], big = fmt[0] > .25, w = big ? .0095 + r() * .005 : hard ? .026 + r() * .018 : Math.min(.05, .0125 + r() * .016 + r() * r() * .014 + (/Ulysses|Lost Lives|Goldfinch|Wolf Hall|History of Ulster|Transformation|Secret History|Cartel|Bodies|Nights of Plague|Tabloid|Bee Sting/.test(t) ? .02 : 0)); BK.push({ i: BK.length, t, a, sec, kid, hard, big, h: fmt[0], d: fmt[1], w, col: P[Math.floor((kid ? r() : fam * .35 + r() * .65) * P.length)].split(' ').map(c => '#' + c), f, lay: r() < .7 ? lay : Math.floor(r() * 5), up, seed: hash(t + 'x'), gloss: r() < .45 ? .24 : .55, worn: r() < .3 }); SEC[sec].push(BK.length - 1); } } }
/* ---------- where each jacket sits on the sheet ---------- */
const BW = 4096, BH = 3392, SH = 300, CW = 176, CHH = 264; { let x = 2, y = 2; for (const b of BK) { const w = Math.max(13, Math.round(b.w / b.h * SH)); if (x + w + 3 > BW) { x = 2; y += SH + 3; } b.sp = [x, y, w, SH]; x += w + 3; } y += SH + 3; x = 2;
  const want = { crime: 62, irish: 34, fiction: 24, facts: 12, kids: 29 }, n = {}; for (const b of BK.slice().sort((p, q) => p.seed - q.seed)) { n[b.sec] = (n[b.sec] || 0) + 1; if (n[b.sec] > want[b.sec]) continue; if (x + CW + 2 > BW) { x = 2; y += CHH + 2; } b.cv = [x, y, CW, CHH]; x += CW + 2; } y += CHH + 2; BK.top = y; }
const COV = {}; for (const s of Object.keys(LIB)) COV[s] = SEC[s].filter(i => BK[i].cv); COV.mix = [...COV.crime, ...COV.irish, ...COV.fiction, ...COV.facts];
/* prints, cards, flags and labels share the sheet: name -> [x, y, w, h] */
const ART = {}; { let x = 2, y = BK.top; const add = (n, w, h) => { if (x + w > BW) { x = 2; y += 302; } ART[n] = [x, y, w, h]; x += w + 3; }; for (let i = 0; i < 8; i++) add('pr' + i, 220, 300); const col = (l, w, h, n) => l.forEach((k, i) => { if (i % n === 0 && i) x += w + 3; ART[k] = [x, y + (i % n) * (h + 3), w, h]; if (i === l.length - 1) x += w + 3; }); col([...Array(10)].map((_, i) => 'card' + i), 110, 66, 4); col(['STAFF PICKS', 'CRIME A–H', 'CRIME I–Z', 'FICTION', 'IRISH WRITING', 'IRISH HISTORY & POLITICS', "CHILDREN'S BOOKS", 'POETRY'], 300, 52, 5); col(['flag0', 'flag1', 'flag2', 'flag3', 'tee0', 'tee1', 'tote'], 124, 147, 2); add('brush', 620, 300); ART.end = y + 302; }
const bookCanvas = document.createElement('canvas'), bookTex = new T3.Texture(bookCanvas); bookTex.colorSpace = T3.SRGBColorSpace; bookTex.anisotropy = 8;
const aUV = r => [r[0] / BW, 1 - (r[1] + r[3]) / BH, r[2] / BW, r[3] / BH];
