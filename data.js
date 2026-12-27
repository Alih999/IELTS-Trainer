// Fixed practice material, all original. Claude writes more on request.
const SK = { L: 'Listening', R: 'Reading', W: 'Writing', S: 'Speaking' };
// Approximate marks out of 40 needed for each band. Real tests vary by a mark or two.
const MARKS = {
  L: [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]],
  RA: [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]],
  RG: [[40, 9], [39, 8.5], [37, 8], [36, 7.5], [34, 7], [32, 6.5], [30, 6], [27, 5.5], [23, 5], [19, 4.5], [15, 4]]
};
const SPEAK = {
  p1: ['What do you do, and what do you enjoy most about it?', 'How do you usually get to work?', 'Do you prefer studying in the morning or in the evening?', 'What did you do last weekend?'],
  cue: { topic: 'Describe a time when you solved a difficult problem at work or in your studies.', points: ['what the problem was', 'who was involved', 'how you solved it', 'and explain how you felt afterwards'] },
  p3: ['Why do some people solve problems better in a group than alone?', 'Should schools spend more time teaching practical skills? Why?', 'How might technology change the way people work together in the future?']
};
const TASKS = {
  A1: [
    { text: 'The chart shows the percentage of electricity produced from three sources in one country in 2005, 2015 and 2025. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.', chart: { unit: '%', series: ['Coal', 'Gas', 'Renewables'], rows: [['2005', [52, 38, 10]], ['2015', [35, 41, 24]], ['2025', [14, 33, 53]]] } },
    { text: 'The chart shows the average hours per week that adults in three age groups spent on three free-time activities in one city. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.', chart: { unit: 'h', series: ['Screen time', 'Sport', 'Reading'], rows: [['18 to 30', [21, 6, 3]], ['31 to 50', [15, 4, 4]], ['Over 50', [18, 3, 8]]] } }
  ],
  G1: [
    { text: 'You recently moved into a rented flat and the heating does not work properly. Write a letter to the landlord. In your letter:\n- describe the problem\n- explain how it affects you\n- say what you would like the landlord to do' },
    { text: 'A colleague helped you finish an important project while you were ill. Write a letter to this colleague. In your letter:\n- thank them\n- explain what happened with the project\n- invite them to do something together' }
  ],
  T2: [
    { text: 'Some people believe that engineers and scientists have a duty to help society in a crisis without being paid. Others think that professional work should always be paid. Discuss both views and give your own opinion.' },
    { text: 'In many countries, people work longer hours than they did in the past. What problems does this cause, and what could be done about it?' },
    { text: 'Artificial intelligence will soon make many medical decisions better than doctors can. To what extent do you agree or disagree?' }
  ]
};
