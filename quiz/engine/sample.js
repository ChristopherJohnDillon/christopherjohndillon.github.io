// A short quiz that uses every kind of question, so there's something to run on day one.
const img = (src, alt) => ({ src: 'demo/' + src, kind: 'image', alt, phones: true });
const clip = (src, kind) => ({ src: 'demo/' + src, kind, phones: false });

export const SAMPLE = {
  format: 'boole-quiz-1',
  title: 'Sample quiz',
  joker: true,
  rounds: [
    {
      title: 'General knowledge', intro: 'Six questions. You can change your answers until the round closes.', show: 'step', lock: 'round', seconds: 0,
      questions: [
        { type: 'text', text: 'Which planet in our solar system has the shortest day?', accept: ['Jupiter'], category: 'Science', fact: 'One turn takes just under ten hours.' },
        { type: 'choice', text: 'George Boole, of true-or-false fame, was a professor in which Irish city?', options: ['Dublin', 'Cork', 'Galway', 'Belfast'], correct: 1, category: 'History', fact: 'He took the maths chair at Queen’s College, Cork in 1849.' },
        { type: 'number', text: 'How many keys does a standard piano have?', value: 88, mode: 'exact', category: 'Music', fact: '52 white and 36 black.' },
        { type: 'text', text: 'Which element has the chemical symbol W?', accept: ['Tungsten', 'Wolfram'], category: 'Science', fact: 'The W is for wolfram.' },
        { type: 'list', text: 'Name three noble gases.', items: [['Helium'], ['Neon'], ['Argon'], ['Krypton'], ['Xenon'], ['Radon'], ['Oganesson']], count: 3, category: 'Science', fact: 'One point each.' },
        { type: 'order', text: 'Put these mountains in order, lowest first.', items: ['Slieve Donard', 'Ben Nevis', 'Mont Blanc', 'Kilimanjaro', 'Everest'], points: 2, category: 'Geography', fact: 'Slieve Donard is 850 metres. Everest is 8,849.' },
      ],
    },
    {
      title: 'Flags', intro: 'Four flags at once. Name the country. Work through them in any order.', show: 'all', lock: 'round', seconds: 120,
      questions: [
        { type: 'text', text: 'Which country’s flag is this?', accept: ['Estonia'], media: img('flag-1.png', 'Three horizontal bands: blue, black and white'), category: 'Geography' },
        { type: 'text', text: 'Which country’s flag is this?', accept: ['Jamaica'], media: img('flag-2.png', 'A gold diagonal cross with green above and below, black either side'), category: 'Geography' },
        { type: 'text', text: 'Which country’s flag is this?', accept: ['Finland'], media: img('flag-3.png', 'A blue cross on white, set left of centre'), category: 'Geography' },
        { type: 'text', text: 'Which country’s flag is this?', accept: ['Botswana'], media: img('flag-4.png', 'Light blue with a black band across the middle, edged in white'), category: 'Geography' },
      ],
    },
    {
      title: 'Look and listen', intro: 'Three tunes and a clip, all on the big screen.', show: 'step', lock: 'round', seconds: 0,
      questions: [
        { type: 'text', text: 'What is this tune called?', accept: ['Ode to Joy', 'Beethoven’s Ninth', 'Symphony No 9'], media: clip('tune-1.mp3', 'audio'), category: 'Music', fact: 'From Beethoven’s ninth symphony, first performed in 1824.' },
        { type: 'text', text: 'And this one?', accept: ['Für Elise', 'Bagatelle No 25'], media: clip('tune-2.mp3', 'audio'), category: 'Music', fact: 'Beethoven again.' },
        { type: 'text', text: 'And this?', accept: ['In the Hall of the Mountain King', 'Hall of the Mountain King'], media: clip('tune-3.mp3', 'audio'), category: 'Music', fact: 'Edvard Grieg, for Ibsen’s play Peer Gynt.' },
        { type: 'number', text: 'How many times does the ball hit the floor?', value: 7, mode: 'exact', media: clip('ball.mp4', 'video'), category: 'Observation' },
      ],
    },
    {
      title: 'Against the clock', intro: 'Twenty seconds each. Once the time’s up, the answer’s locked.', show: 'step', lock: 'question', seconds: 20,
      questions: [
        { type: 'choice', text: 'Which of these is not a prime number?', options: ['51', '53', '59', '61'], correct: 0, category: 'Maths', fact: '51 is 3 × 17.' },
        { type: 'choice', text: 'True or false: you can see the Great Wall of China from the Moon with the naked eye.', options: ['True', 'False'], correct: 1, category: 'Science' },
        { type: 'text', text: 'What does the L in “laser” stand for?', accept: ['Light'], category: 'Science', fact: 'Light amplification by stimulated emission of radiation.' },
      ],
    },
    {
      title: 'Dingbats', intro: 'What everyday phrase does each one show? Dip in whenever you like until the quizmaster closes it.', side: true, auto: true,
      questions: [
        { type: 'text', text: 'Say what you see.', accept: ['I understand'], media: img('ding-1.png', 'The word STAND with the letter I underneath it'), category: 'Dingbats' },
        { type: 'text', text: 'Say what you see.', accept: ['Head over heels', 'Head over heels in love'], media: img('ding-2.png', 'The word HEAD directly above the word HEELS'), category: 'Dingbats' },
        { type: 'text', text: 'Say what you see.', accept: ['Reading between the lines', 'Read between the lines'], media: img('ding-3.png', 'The word READING with a line above it and a line below it'), category: 'Dingbats' },
        { type: 'text', text: 'Say what you see.', accept: ['Man overboard'], media: img('ding-4.png', 'The word MAN directly above the word BOARD'), category: 'Dingbats' },
        { type: 'text', text: 'Say what you see.', accept: ['Tricycle'], media: img('ding-5.png', 'The word CYCLE written three times'), category: 'Dingbats' },
        { type: 'text', text: 'Say what you see.', accept: ['In between jobs', 'Between jobs'], media: img('ding-6.png', 'The word JOB, then the word IN, then the word JOB'), category: 'Dingbats' },
      ],
    },
    {
      title: 'Tie-break', intro: 'Nearest answer wins.', show: 'step', lock: 'question', seconds: 45, tiebreak: true,
      questions: [
        { type: 'number', text: 'How tall is the Eiffel Tower, in metres, including its aerials?', value: 330, mode: 'nearest', unit: 'metres', category: 'Geography' },
      ],
    },
  ],
};
