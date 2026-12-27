// Listening and reading strategies, and two starter tests. Original material.
// Rules checked on ielts.org in December 2026.
const WHY = { vocabulary: 'I did not know a word', paraphrase: 'I missed the same idea in other words', spelling: 'Spelling, plural or word limit', timing: 'I ran out of time or lost my place', trap: 'I chose the wrong detail' };
const CURE = {
  vocabulary: 'Turn the unknown words from each test into phrases with "Add from my book", then review them on the bus.',
  paraphrase: 'After each test, write the question words next to the words in the text that mean the same. Ten pairs a week.',
  spelling: 'Check three things before you move on: plural s, spelling, word limit. Practise dictation with numbers and names.',
  timing: 'Give each reading passage 20 minutes and leave any question after 90 seconds. In listening, let a missed answer go and read the next one.',
  trap: 'The first number or name you hear is often corrected. Wait for the end of the sentence, and find proof for your answer.'
};
const SKILL = {
L: { name: 'Listening', intro: 'Four parts, 40 questions, about 30 minutes. You hear everything once. On computer you type answers as you listen, and have 2 minutes at the end to check.',
  rules: [
    ['Write what you hear', 'The official rule: answers are taken from the recording and you do not need to change them. Your job is to choose words that fit the gap.'],
    ['Let grammar warn you', 'Before the audio starts, decide what the gap needs: a noun, a plural, a number, a verb? "Three ____" tells you to listen for a plural.'],
    ['Read ahead', 'Always read the next two questions, not one. If you miss an answer, leave it at once.'],
    ['Expect other words', 'The question says "cheap", the speaker says "won\'t cost you much". Underline the key word and think of two ways to say it.'],
    ['Expect a correction', '"Tuesday... no, sorry, Wednesday." The second one is usually the answer.'],
    ['Respect the limit', '"No more than two words" means three words lose the mark. A hyphenated word counts as one. Wrong spelling loses the mark.']],
  types: [
    ['Form, note and table completion', 'Mostly Part 1 and Part 4. Predict the type of word for each gap. In Part 1, names are often spelled out.'],
    ['Multiple choice', 'Often Parts 2 and 3. All three options are usually mentioned. Listen for the one the speaker finally accepts.'],
    ['Matching', 'Listen for opinions, not names. Keep the option list in view and cross out what is used.'],
    ['Map or plan', 'Find the start point and the compass before the audio. Follow: opposite, next to, at the far end, just past.'],
    ['Sentence completion', 'The finished sentence must be correct grammar. Read it once more in the 2 minutes at the end.'],
    ['Short answers', 'Answer with a few words, never a sentence.']] },
R: { name: 'Reading', intro: '60 minutes, 40 questions, no extra time. Academic: three long texts. General Training: shorter everyday and work texts, then one long text.',
  rules: [
    ['Skim, then questions, then scan', 'Two minutes for the title, first sentences and last paragraph. Then read the questions, and go back to find the place.'],
    ['Copy exactly', 'In completion tasks, copy the word from the text, letter by letter. Do not change its form.'],
    ['Look for names, dates and numbers', 'They are not paraphrased, so they lead you to the right line quickly.'],
    ['Find proof', 'Put your finger on the sentence that proves the answer. If you cannot, it may be "Not given".'],
    ['20 minutes for each passage', 'The last text is the hardest. When the time is over, guess and move on. Wrong answers lose nothing.'],
    ['Know which tasks follow the text', 'Sentence completion and short answers follow the order of the text. Matching headings and matching information do not.']],
  types: [
    ['True, False, Not given', 'False: the text says the opposite. Not given: the text does not say. Watch all, some, only, always.'],
    ['Yes, No, Not given', 'The same idea, but about what the writer thinks.'],
    ['Matching headings', 'Read the paragraph first, then say its idea in five words, then look at the list. A repeated word is often a trap.'],
    ['Matching information', 'Do this last. By then you know where things are in the text.'],
    ['Summary and sentence completion', 'Decide what kind of word is missing, find the place, copy the exact word, check the limit.'],
    ['Multiple choice', 'Answer it in your own words before you read the options. One option is often true but not what was asked.'],
    ['Sentence endings', 'Use grammar first to remove impossible endings, then check the meaning.']] }
};
const START = {
listen: { title: 'Booking a workshop room', lines: [
  ['A', 'Good morning, Riverside Workshops, Helen speaking. How can I help?'],
  ['B', 'Hi. I would like to book a room for a small training course. We are teaching people how to repair household electronics.'],
  ['A', 'That sounds useful. Could I take your name first, please?'],
  ['B', 'Yes, it is Martin Kessler. That is K, E, double S, L, E, R.'],
  ['A', 'Thank you. And which day were you thinking of?'],
  ['B', 'We had planned to do it on Saturday the fourteenth, but one of our trainers is away, so it will have to be Sunday the fifteenth.'],
  ['A', 'Sunday the fifteenth. That is fine, we are open until six. How many people will there be?'],
  ['B', 'Eighteen people have signed up, and there are two trainers, so twenty altogether.'],
  ['A', 'Right. In that case the garden room is too small. It only takes sixteen. I would suggest the upper hall. It has good daylight, and there are enough sockets along the walls.'],
  ['B', 'Great. We do need electricity at every table. What does it cost?'],
  ['A', 'It is normally ninety five pounds a day, but for educational groups there is a reduction, so you would pay seventy.'],
  ['B', 'Perfect. Is there any equipment we can use?'],
  ['A', 'There is a projector in the room, and we can lend you extension cables. What we cannot provide is tools, so you will have to bring those yourselves.'],
  ['B', 'No problem, everyone brings their own. What about lunch?'],
  ['A', 'The café is closed on Sundays, I am afraid. But there is a small kitchen next to the hall, and most groups order pizza. Just take the rubbish with you when you leave.'],
  ['B', 'OK. And where can people park?'],
  ['A', 'Not in front of the building, please, because that is for deliveries. Use the car park behind the library. It is free at weekends.'],
  ['B', 'Excellent. Do you need a deposit?'],
  ['A', 'Yes, twenty pounds, and you can pay it online. I will send you the link by email.']].map(([who, text]) => ({ who, text })),
  questions: [
    { q: 'Surname of the customer: ____', answers: ['Kessler'], why: 'He spells it: K, E, double S, L, E, R.' },
    { q: 'Day of the course: ____ 15th', answers: ['Sunday'], why: 'Saturday the 14th was the first plan. A trainer is away, so it moves to Sunday.' },
    { q: 'Total number of people: ____', answers: ['20', 'twenty'], why: 'Eighteen learners and two trainers make twenty.' },
    { q: 'Which room will the group use?', options: ['The garden room', 'The upper hall', 'The library'], a: 1, why: 'The garden room takes only sixteen people.' },
    { q: 'Price for the day: £ ____', answers: ['70', 'seventy'], why: 'Ninety five is the normal price. Educational groups pay seventy.' },
    { q: 'The group must bring its own ____ (one word)', answers: ['tools'], why: '"What we cannot provide is tools." The projector and cables are provided.' },
    { q: 'Where should people park?', options: ['In front of the building', 'Next to the café', 'Behind the library'], a: 2, why: 'The front is for deliveries.' },
    { q: 'The customer will receive a ____ by email. (one word)', answers: ['link'], why: 'The deposit is paid online, and she sends the link by email.' }] },
read: { title: 'Why bridges sing', paragraphs: [
  'A. On windy days, some bridges produce a low, steady note that can be heard several kilometres away. Residents have compared it to a distant choir, a swarm of bees or, less kindly, a broken refrigerator. The sound is not a sign that the structure is weak. It is caused by air passing over thin parts of the bridge, such as railings, at just the right speed.',
  'B. The mechanism is well understood. When wind meets a long, narrow object, it does not flow smoothly around it. Small whirlpools form behind the object, first on one side and then on the other, in a regular rhythm. Each one gives the object a tiny push. If the rhythm of these pushes matches the natural frequency of the railing, the metal starts to vibrate strongly, much as a child on a swing goes higher when pushed at the right moment. The vibrating metal then moves the surrounding air, and a note is heard.',
  'C. Engineers have known about this effect for more than a century, and they generally design the large parts of a bridge to avoid it. Railings, however, are often changed late in a project or replaced decades after the bridge was opened. In several cases a bridge that had been silent for years began to sing after new, slimmer railings were fitted to reduce the pressure of the wind on the deck. The change made the bridge safer in storms, yet nobody had tested the railings themselves for noise.',
  'D. Curing the problem is usually cheap in terms of material but expensive in terms of labour. The most common method is to attach small metal clips or strips to the edges of the railings, which breaks up the regular pattern of whirlpools. A long bridge may need more than ten thousand of them, each fixed by hand. Another solution, rubber dampers, absorbs the vibration instead of preventing it, but rubber ages in sunlight and has to be replaced.',
  'E. Not everyone wants silence. When repairs were proposed for one coastal bridge, a group of local musicians objected. They had recorded the note, tuned their instruments to it and performed a concert on the shore. The authority went ahead with the work, but agreed to leave one short section untouched. Tourists now stop there on windy afternoons, and the bridge that once kept people awake appears on the town\'s postcards.'],
  questions: [
    { q: 'The singing sound means that a bridge is in poor condition.', options: ['True', 'False', 'Not given'], a: 1, why: 'Paragraph A: the sound "is not a sign that the structure is weak".' },
    { q: 'Whirlpools form on both sides of a railing at the same moment.', options: ['True', 'False', 'Not given'], a: 1, why: 'Paragraph B: "first on one side and then on the other".' },
    { q: 'Residents have asked for money because of the noise.', options: ['True', 'False', 'Not given'], a: 2, why: 'The text mentions people who were kept awake, but never says that they asked for money.' },
    { q: 'New railings were fitted on some bridges to make them safer in strong wind.', options: ['True', 'False', 'Not given'], a: 0, why: 'Paragraph C: slimmer railings reduce the pressure of the wind, and made the bridge "safer in storms".' },
    { q: 'Which heading fits paragraph D best?', options: ['The hidden cost of rubber', 'Simple parts, slow work', 'Why older bridges stay silent', 'A design mistake explained'], a: 1, why: 'The main idea is that the material is cheap but fixing thousands of clips by hand takes labour.' },
    { q: 'Clips work because they disturb the regular ____ of whirlpools. (one word)', answers: ['pattern'], why: 'Paragraph D: "breaks up the regular pattern of whirlpools".' },
    { q: 'Rubber dampers must be replaced because the material ages in ____. (one word)', answers: ['sunlight'], why: 'Paragraph D: "rubber ages in sunlight".' },
    { q: 'What did the authority decide about the coastal bridge?', options: ['To cancel the repairs', 'To repair all of it at night', 'To leave part of it as it was', 'To pay for a concert'], a: 2, why: 'Paragraph E: it agreed "to leave one short section untouched".' }] }
};
