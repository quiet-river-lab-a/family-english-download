// הטקסטים של ארבע הארצות שמעבר לעיר: נמל, יער, מעבר ההרים והספרייה. רץ גם בבדיקות ובבניית ההקלטות
(root => {
  'use strict';
  // ---------- הנמל: שלבים 4 ו-5 ----------
  // הזמנות הטענה. כל חלק: צבע, גודל, חפץ, ואיפה. המשפט נבנה מהנתונים, כדי שתמיד יתאים למה שבודקים
  const PLACE = { ontable: 'on the table', undertable: 'under the table', ladder: 'next to the ladder', onchair: 'on the chair', barrel: 'behind the barrel' };
  const load = [
    { n: 4, p: [['red', 'box', 'ontable']], more: [['blue', 'box']] }, { n: 4, p: [['blue', 'book', 'onchair']], more: [['blue', 'jug'], ['red', 'book']] }, { n: 4, p: [['green', 'sack', 'undertable']], more: [['green', 'blanket'], ['yellow', 'sack']] }, { n: 4, p: [['yellow', 'lantern', 'ladder']], more: [['yellow', 'umbrella'], ['red', 'lantern']] },
    { n: 5, p: [['blue', 'blanket', 'onchair'], ['', 'bell', 'ontable']], more: [['red', 'blanket'], ['blue', 'flag']] }, { n: 5, p: [['red', 'umbrella', 'undertable'], ['green', 'jug', 'ontable']], more: [['green', 'umbrella'], ['red', 'jug']] }, { n: 5, p: [['yellow', 'rope', 'barrel'], ['blue', 'kettle', 'onchair']], more: [['blue', 'rope'], ['yellow', 'kettle']] },
    { n: 5, p: [['green', 'flag', 'ladder'], ['red', 'sack', 'barrel']], more: [['red', 'flag'], ['green', 'sack']] }, { n: 5, p: [['', 'fish basket', 'undertable'], ['yellow', 'blanket', 'ontable']], more: [['yellow', 'box'], ['green', 'blanket']] }, { n: 5, p: [['blue', 'lantern', 'barrel'], ['green', 'book', 'onchair']], more: [['green', 'lantern'], ['blue', 'book']] }
  ];
  const name = ([c, w]) => `the ${c ? c + ' ' : ''}${w}`, order = o => { const [a, b] = o.p; return b ? `Put ${name(a)} ${PLACE[a[2]]}, and put ${name(b)} ${PLACE[b[2]]}.` : `Put ${name(a)} ${PLACE[a[2]]}.`; };
  // משפטים שבונים. he: מה רב החובל רוצה לומר. x: מילים מיותרות
  const sails = [
    { n: 4, he: 'הספינה הגדולה שלי מוכנה', en: 'My big ship is ready.', x: ['are'] }, { n: 4, he: 'הרוח חזקה היום', en: 'The wind is strong today.', x: ['has'] }, { n: 4, he: 'יש לנו שני דגלים כחולים', en: 'We have two blue flags.', x: ['has'] }, { n: 4, he: 'הסירה הזאת לא ישנה', en: 'This boat is not old.', x: ['are'] },
    { n: 5, he: 'יש שלוש חביות על הספינה', en: 'There are three barrels on the ship.', x: ['is'] }, { n: 5, he: 'הוא מנקה את הסיפון כל בוקר', en: 'He cleans the deck every morning.', x: ['clean'] }, { n: 5, he: 'אתם רוצים לבוא איתנו?', en: 'Do you want to come with us?', x: ['does'] }, { n: 5, he: 'אנחנו אף פעם לא מפליגים בלילה', en: 'We never sail at night.', x: ['not'] }, { n: 5, he: 'היא יכולה לראות את המגדלור', en: 'She can see the lighthouse.', x: ['sees'] }, { n: 5, he: 'איפה המפה הישנה שלי?', en: 'Where is my old map?', x: ['are'] }
  ];
  // רשימת מטען: מה יש על הרציף, ושורה אחת שלא נכונה. bad: מספר השורה
  const cargo = [
    { n: 4, on: [['red', 'box', 'ontable'], ['blue', 'sack', 'undertable'], ['', 'bell', 'onchair']], t: ['The red box is on the table.', 'The bell is on the chair.', 'The blue sack is on the ladder.'], bad: 2 },
    { n: 4, on: [['green', 'umbrella', 'ladder'], ['yellow', 'jug', 'ontable'], ['yellow', 'book', 'ontable']], t: ['The jug and the book are yellow.', 'The umbrella is under the table.', 'The book is on the table.'], bad: 1 },
    { n: 5, on: [['red', 'blanket', 'onchair'], ['blue', 'lantern', 'ontable'], ['blue', 'kettle', 'undertable'], ['', 'fish basket', 'ladder']], t: ['There is a blanket on the chair.', 'There are two blue things here.', 'The kettle is next to the lantern.', 'You can find fish next to the ladder.'], bad: 2 },
    { n: 5, on: [['green', 'sack', 'undertable'], ['green', 'flag', 'ladder'], ['red', 'rope', 'onchair']], t: ['The sack is under the table.', 'There is nothing on the table.', 'The sack and the flag have the same color.', 'There is a green rope on the chair.'], bad: 3 },
    { n: 5, on: [['blue', 'jug', 'ontable'], ['red', 'jug', 'undertable'], ['yellow', 'lantern', 'ladder'], ['blue', 'blanket', 'onchair']], t: ['There are two jugs.', 'Both jugs are on the table.', 'The blanket is blue.', 'The lantern is not red.'], bad: 1 },
    { n: 5, on: [['yellow', 'umbrella', 'onchair'], ['', 'bell', 'undertable'], ['green', 'box', 'ladder'], ['green', 'book', 'ontable']], t: ['The book is green, and the box is green too.', 'Nobody can sit on the chair now.', 'The bell is on the floor.', 'There is a yellow box here.'], bad: 3 }
  ];
  // ספינות קוראות מהים. התשובה הנכונה ראשונה
  const calls = [
    { n: 4, q: 'Hello! What is the name of this place?', o: ['This is Star Harbor.', 'I am twelve.', 'It is a red flag.'] }, { n: 4, q: 'Is the water cold today?', o: ['Yes, it is very cold.', 'Yes, I do.', 'The water is on the table.'] }, { n: 5, q: 'Where can we leave our boat?', o: ['Next to the lighthouse, please.', 'At six o\'clock.', 'Because it is big.'] },
    { n: 5, q: 'There is a hole in our boat! Can you help?', o: ['Yes, bring it to the beach.', 'Yes, I am.', 'It has two flags.'] }, { n: 5, q: 'How many ships are there in the harbor?', o: ['There are three.', 'They are brown.', 'It is Monday.'] }, { n: 5, q: 'When does the market open?', o: ['Every morning at eight.', 'Near the big crane.', 'With my brother.'] },
    { n: 5, q: 'I can\'t see the lighthouse! Why is it dark?', o: ['The lamp is broken, but we can help you.', 'It has a white door.', 'I see it on Sundays.'] }, { n: 5, q: 'Whose yellow boat is that?', o: ['It is my grandfather\'s.', 'It is behind you.', 'He likes boats.'] }, { n: 5, q: 'We found a bottle with an old map in it. Can you read it?', o: ['Let me see. It shows an island!', 'It is in the bottle.', 'Yes, I read every evening.'] }
  ];
  // ---------- היער: שלבים 6 ו-7 ----------
  // פתק על עמוד השילוט, ושלושה שבילים. ask: מה הרועה שואל. הנכון ראשון. no: מה קורה בשביל הלא נכון
  const paths = [
    { n: 6, t: 'Yesterday we slept at the inn. Now we are crossing the bridge. Tomorrow we will climb the hill.', ask: 'איפה הם עכשיו?', o: ['The bridge', 'The inn', 'The hill'], no: 'אין פה אף אחד. לפי הפתק הם במקום אחר עכשיו' },
    { n: 6, t: 'I was near the lake in the morning, but it was too cold. I am sitting in the old mill and drinking tea.', ask: 'איפה כותב הפתק יושב?', o: ['The old mill', 'The lake', 'The cold river'], no: 'קר, ריק, ורק עקבות ישנים' },
    { n: 6, t: 'Don\'t look for me at the big rock. I waited there for an hour and went home. I\'m going to meet you at the well tonight.', ask: 'לאן ללכת הערב?', o: ['The well', 'The big rock', 'The empty house'], no: 'חיכינו, ואף אחד לא בא' },
    { n: 7, t: 'The lambs ran away when the thunder started. At first they hid under the bridge, but the water came up, so they moved to the cave.', ask: 'איפה הטלאים?', o: ['The cave', 'The bridge', 'The field'], no: 'רק צמר רטוב. הם כבר המשיכו' },
    { n: 7, t: 'If it rains, I\'ll take the sheep to the barn. If it is sunny, we\'ll stay on the hill until evening. Look up: there isn\'t a cloud in the sky.', ask: 'איפה העדר היום?', o: ['The hill', 'The barn', 'The market'], no: 'הדלת סגורה, ואין אף כבשה' },
    { n: 7, t: 'My brother wanted to go by boat, and my sister wanted to go through the forest. We couldn\'t agree, so in the end we took the road past the farm.', ask: 'באיזו דרך הם הלכו?', o: ['The farm road', 'The river', 'The forest path'], no: 'הדרך הזאת הייתה רק רעיון. הם לא הלכו בה' }
  ];
  // מובילים את הטלה בלילה: הרועה רואה מלמעלה ואומר מה קורה, והשחקן מרכיב פקודה. MAP: לאן כל צירוף מוביל בציור, באחוזים, ובאיזה גודל. צירוף שלא מופיע פה הוא בלתי אפשרי
  // ok: המקומות הנכונים, ליד כל אחד הפעלים שמתאימים, או * לכולם. eye: איפה הזאב. bad: מה קורה במקום לא נכון
  const VERB = ['walk', 'run', 'jump'], PREP = ['to', 'behind', 'under', 'over', 'next to'], MAP = {
    'the tree': { to: [28, 57, 11], behind: [16, 43, 7], under: [36, 53, 10], 'next to': [17, 53, 10] },
    'the rock': { to: [13, 63, 12], behind: [4, 50, 8], over: [6, 54, 10], 'next to': [16, 61, 12] },
    'the sign': { to: [53, 65, 12], behind: [62, 60, 9], 'next to': [67, 65, 12] },
    'the bridge': { to: [77, 40, 6], under: [86, 52, 7], over: [84, 36, 6], 'next to': [96, 45, 7] },
    'the fence': { to: [83, 62, 10], behind: [87, 51, 7], over: [86, 50, 7], 'next to': [92, 58, 9] },
    'the flowers': { to: [37, 62, 11], behind: [33, 51, 8], over: [30, 63, 12], 'next to': [42, 60, 11] }
  };
  const night = [
    { n: 6, t: 'The wolf is coming down the path! The sign is too thin, and the flowers are too low. Hide behind something big.', ok: { 'behind the tree': '*', 'behind the rock': '*' }, eye: [47, 46], bad: 'שם הזאב רואה אותו' },
    { n: 6, t: 'It is raining hard, and the leaves are full of water. Nobody gets wet under the bridge.', ok: { 'under the bridge': '*' }, eye: [10, 40], bad: 'גם שם יורד גשם' },
    { n: 6, t: 'The wolf is asleep next to the sign. If you run or jump, he will wake up. Go to the flowers, but be very quiet.', ok: { 'to the flowers': ['walk'], 'next to the flowers': ['walk'], 'behind the flowers': ['walk'] }, eye: [64, 62], bad: 'העיניים נפקחו לרגע' },
    { n: 6, t: 'The fence is in your way, and there is no gate. You have strong legs, so use them!', ok: { 'over the fence': ['jump'] }, eye: [30, 48], bad: 'הגדר עדיין חוסמת את הדרך' },
    { n: 7, t: 'The wolf has left the tree, and now he is sitting on the bridge. He can see the rock and the sign from there. The old tree will hide you.', ok: { 'behind the tree': '*', 'under the tree': '*' }, eye: [84, 34], bad: 'מהגשר רואים הכול' },
    { n: 7, t: 'I left a lantern for you. It isn\'t behind the rock, and it isn\'t under the bridge. Look next to the thing that shows people the way.', ok: { 'next to the sign': '*', 'to the sign': '*' }, eye: [18, 42], bad: 'חשוך שם, ואין אף פנס' },
    { n: 7, t: 'The river is too high tonight, so nobody can go under the bridge. But the bridge is still strong, and the wolf is very close. Be fast!', ok: { 'over the bridge': ['run'] }, eye: [56, 60], bad: 'הזאב התקרב עוד צעד' },
    { n: 7, t: 'Wolves can climb rocks and walk through flowers, but this one has never jumped over the fence. Get to the other side of it before he sees you.', ok: { 'over the fence': '*', 'behind the fence': '*' }, eye: [40, 60], bad: 'לשם הוא דווקא כן מגיע' }
  ];
  const go = (v, p, o) => v[0].toUpperCase() + v.slice(1) + ' ' + p + ' ' + o + '.', fits = (x, v, k) => !!x.ok[k] && (x.ok[k] === '*' || x.ok[k].includes(v));
  // מה קרה קודם. הסדר כאן הוא הסדר הנכון
  const trail = [
    { n: 6, he: 'הטלה הקטן', t: ['One morning, a little lamb found an open gate.', 'He went out and followed a butterfly into the forest.', 'Soon it was dark, and he didn\'t know the way back.', 'Then he heard the shepherd\'s flute and ran home.'] },
    { n: 6, he: 'המרק של הפונדק', t: ['The cook wanted to make soup, but the pot was empty.', 'So he put some water and one onion in it.', 'Every guest added something: a carrot, some beans, a little salt.', 'In the end, everybody ate the best soup in the forest.'] },
    { n: 7, he: 'הגשר השבור', t: ['A storm broke the old rope bridge last winter.', 'For weeks, nobody could cross the river, and the inn was empty.', 'Finally, the villagers decided to build a new one together.', 'When it was ready, the first person who crossed it was the cook.'] },
    { n: 7, he: 'האורח בלילה', t: ['We were sitting by the fire when somebody knocked.', 'My father opened the door, but there was nobody outside.', 'Then he looked down and saw a small, wet fox.', 'We gave it some food, and it has come back every night since then.'] }
  ];
  // המילה שנמחקה מהאבן. הנכונה ראשונה
  const runes = [
    { n: 6, t: 'Yesterday the wolf ___ very close to the inn.', o: ['came', 'comes', 'will come'] }, { n: 6, t: 'Listen! The wind ___ in the trees.', o: ['is singing', 'sang', 'sing'] }, { n: 6, t: 'Tomorrow we ___ the road to the mountains.', o: ['will take', 'took', 'taking'] }, { n: 6, t: 'She ___ the sheep every evening.', o: ['counts', 'count', 'counting'] },
    { n: 7, t: 'He didn\'t ___ the sign, so he went the wrong way.', o: ['see', 'saw', 'seen'] }, { n: 7, t: 'I was sleeping when the owl ___ me up.', o: ['woke', 'wakes', 'waking'] }, { n: 7, t: 'Take a lantern, ___ it is dark under the trees.', o: ['because', 'but', 'until'] }, { n: 7, t: 'We were tired, ___ we kept walking.', o: ['but', 'because', 'if'] }, { n: 7, t: 'You ___ wake the bear. It\'s dangerous!', o: ['mustn\'t', 'must', 'can'] }
  ];
  // ---------- מעבר ההרים: שלבים 8 ו-9 ----------
  // תחנת הרכבל. חלקים: red, blue (ידיות), wheel, bell, lamp, brake. do: הסדר הנכון. lamp: האם המנורה דולקת בהתחלה
  const panel = [
    { n: 8, t: 'First, ring the bell. Then pull the blue lever.', do: ['bell', 'blue'] }, { n: 8, t: 'Turn the wheel, but before that, let go of the brake.', do: ['brake', 'wheel'] }, { n: 8, t: 'Pull both levers, starting with the red one. After that, ring the bell.', do: ['red', 'blue', 'bell'] },
    { n: 9, t: 'If the lamp is on, turn the wheel. If it is off, switch the lamp on first and then pull the red lever.', lamp: 0, do: ['lamp', 'red'] }, { n: 9, t: 'Don\'t touch the wheel until the bell has rung. When you have turned the wheel, let go of the brake.', do: ['bell', 'wheel', 'brake'] }, { n: 9, t: 'The red lever has been broken since the storm, so use the other one. As soon as you have pulled it, switch off the lamp.', lamp: 1, do: ['blue', 'lamp'] },
    { n: 9, t: 'Unless the lamp is already on, don\'t ring the bell. It is on now, so ring it, let go of the brake and pull the blue lever.', lamp: 1, do: ['bell', 'brake', 'blue'] }
  ];
  // יונים עם מכתבים. to: למי. לכל סבב ארבעה תאים
  const mail = [
    { n: 8, to: ['The baker', 'The doctor', 'The teacher', 'The builder'], l: [['Your bread was still warm when it reached us. Could you send twenty more loaves?', 0], ['My son has had a fever for two days. Please come as soon as you can.', 1], ['The roof is leaking again, and the snow is getting heavier.', 3], ['Our daughter won\'t be in class this week because the road is closed.', 2], ['The new wall is higher than the old one, but I think it is leaning a little.', 3]] },
    { n: 9, to: ['Someone who is lost', 'Someone who is waiting', 'Someone who is angry', 'Someone who has a birthday'], l: [['Stay where you are and light a fire. We can see the smoke from the station.', 0], ['I\'m sorry I haven\'t written for so long. I\'ll be with you before the snow melts.', 1], ['You were right, and I should have asked before I borrowed your sled.', 2], ['I can\'t believe you are already thirteen! Open the box carefully.', 3], ['Follow the river down until you see a red roof, and don\'t leave the path.', 0]] },
    { n: 9, to: ['The guide', 'The cook', 'The night guard', 'The musician'], l: [['We have never crossed the pass before. How long does it take on foot?', 0], ['Has anybody tried to open the gate since midnight?', 2], ['If you play at the wedding, bring warm gloves. The hall is freezing.', 3], ['The soup would be better with less salt and more potatoes.', 1], ['Somebody left footprints near the store while everyone was asleep. Did you hear anything?', 2]] }
  ];
  // בוחרים דרך. need: מה חשוב הפעם. הנכון ראשון
  const routes = [
    { n: 8, t: 'The north road is the shortest, but it is icy. The river road is longer and much safer. The old tunnel is dark, and it is closed on Fridays.', need: 'העגלה מלאה בזכוכית. הדבר הכי חשוב הוא להגיע בשלום', o: ['The river road', 'The north road', 'The old tunnel'] },
    { n: 8, t: 'The cable car is faster than the bridge, but it can\'t carry animals. The bridge is strong enough for two carts. The steps are only for people who aren\'t afraid of heights.', need: 'צריך להעביר שני סוסים', o: ['The bridge', 'The cable car', 'The steps'] },
    { n: 9, t: 'Those who left early took the upper path and saw the sunrise. The lower path hasn\'t been cleared yet. You could also wait for the sled, which leaves at noon.', need: 'עכשיו עשר בבוקר, ורוצים להגיע בלי ללכת ברגל', o: ['The sled', 'The upper path', 'The lower path'] },
    { n: 9, t: 'The stone hut used to be the warmest place on the mountain, but its chimney has collapsed. The wooden hut is smaller, although it has a good stove. The guard\'s tower has a wonderful view and no door.', need: 'איפה ישנים הלילה בלי לקפוא?', o: ['The wooden hut', 'The stone hut', 'The tower'] }
  ];
  const replies = [
    { n: 8, he: 'הדרך הזאת ארוכה יותר אבל בטוחה יותר', en: 'This road is longer but safer.', x: ['more', 'than'] }, { n: 8, he: 'אנחנו הולכים לתקן את הגשר מחר', en: 'We are going to fix the bridge tomorrow.', x: ['will'] }, { n: 8, he: 'זה ההר הכי גבוה בממלכה', en: 'It is the highest mountain in the kingdom.', x: ['higher'] },
    { n: 9, he: 'כבר שלחתי שלושה מכתבים היום', en: 'I have already sent three letters today.', x: ['send'] }, { n: 9, he: 'אם יירד שלג, נישאר כאן', en: 'If it snows, we will stay here.', x: ['snowed'] }, { n: 9, he: 'היא מחכה לך מאז הבוקר', en: 'She has been waiting for you since morning.', x: ['is', 'for'] }, { n: 9, he: 'אף פעם לא ראיתי כל כך הרבה שלג', en: 'I have never seen so much snow.', x: ['many'] }
  ];
  // ---------- הספרייה: שלבים 10 עד 12 ----------
  // עמוד שחסר בו משפט. ___ הוא המקום. הנכון ראשון
  const pages = [
    { n: 10, h: 'The Clockmaker', t: 'Every clock in the village showed a different time, and nobody seemed to mind. ___ On the first morning she went from house to house, listening. By evening, every clock had been set to the same hour. The next day, for the first time in years, everyone arrived at the market together, and there was no room to stand.', o: ['Then a clockmaker moved into the empty shop by the bridge.', 'The clockmaker was sad because everybody was late again.', 'In the evening, she had already finished her work.'] },
    { n: 10, h: 'The Honest Map', t: 'My grandfather drew maps for travelers. Unlike other mapmakers, he left empty spaces wherever he had not been himself. ___ "An empty space keeps people careful," he used to say. "A wrong road gets them lost." His maps never became popular, but those who used them always came home.', o: ['Customers complained that his maps looked unfinished.', 'He filled every corner with beautiful roads.', 'He had visited every village on the map.'] },
    { n: 11, h: 'The Silent Bridge', t: 'The bridge had always hummed when the wind blew through its cables, and the people who lived below it had stopped noticing. ___ They lay awake, wondering what was wrong, until a child said that the bridge had stopped singing. In the morning the engineers found a cable that was about to break. Had it not been for the silence, nobody would have looked.', o: ['One night, however, the whole valley woke up at the same moment.', 'As a result, they decided to paint it blue.', 'The wind was usually stronger in the summer months.'] },
    { n: 12, h: 'On Borrowing Books', t: 'A library that never loses a book is probably not lending enough of them. Books are meant to travel: to kitchens, to trains, to the bottom of schoolbags. ___ A returned book with a coffee stain on page forty has at least been to page forty. The spotless ones worry me far more.', o: ['Naturally, some of them come back damaged, and I have learned not to mind.', 'For this reason, visitors should not be allowed to touch the shelves.', 'Coffee, on the other hand, is grown in warm countries.'] }
  ];
  // משפט אחד התגנב מספר אחר. bad: איזה
  const strangers = [
    { n: 10, t: ['The lighthouse keeper climbed the stairs at sunset, as he had done for forty years.', 'He cleaned the glass and lit the lamp.', 'The train was so crowded that she had to stand all the way.', 'Far below, the last fishing boats turned towards the light.', 'He counted them one by one, and smiled when he reached seven.'], bad: 2 },
    { n: 10, t: ['It had not rained for three months, and the well was almost dry.', 'The villagers agreed that each family could take one bucket a day.', 'Nobody checked, because nobody thought it was necessary.', 'Because the river had flooded the fields again, they moved to higher ground.', 'When the rain finally came, there was still water at the bottom.'], bad: 3 },
    { n: 11, t: ['The two brothers had not spoken since they divided their father\'s orchard.', 'Each of them was sure that the other had received the better half.', 'One spring they were forced to swap, because the fence had been put in the wrong place.', 'By the following autumn, both were complaining again, about the half they used to praise.', 'The committee therefore recommends that the museum should open on Sundays.'], bad: 4 },
    { n: 12, t: ['Silence is often mistaken for agreement.', 'In meetings, the person who says nothing is counted among those who said yes.', 'Add the flour slowly, stirring all the time, until the mixture is smooth.', 'Yet there are many reasons for keeping quiet, and approval is only one of them.', 'A wise leader learns to ask twice, and to wait after the second question.'], bad: 2 }
  ];
  // סיפור שלם ושאלות עליו. הנכון ראשון
  const tales = [
    { n: 10, h: 'The Lamp-Lighter\'s Apprentice', t: ['Dina was the youngest lamp-lighter in the city, and the only one who was afraid of the dark. She never told anyone. She simply walked faster on the streets where the lamps had not been lit yet.', 'One winter evening the old lamp-lighter noticed. He did not laugh. "I have been afraid for fifty years," he said. "Why do you think I chose this job?"', 'After that they walked the darkest street together, and Dina always lit the first lamp.'],
      q: [{ q: 'Why did Dina walk faster on some streets?', o: ['Because they were still dark', 'Because she was cold', 'Because she was late'] }, { q: 'What did Dina learn about the old man?', o: ['He was afraid of the dark too', 'He wanted to leave his job', 'He thought her fear was funny'] }] },
    { n: 11, h: 'The Weather Seller', t: ['There was once a man who claimed that he could sell good weather. For a small coin he would promise you a sunny day, and if it rained, he gave the coin back.', 'People laughed at him, yet they kept buying. A farmer worked out that the man could not lose: when the sun shone he kept the money, and when it rained he had lost nothing.', '"You are right," the man admitted. "But look at them. A person who has paid for a sunny day gets up early, puts on a good shirt and goes out to look for it. Most of them find it."'],
      q: [{ q: 'What happened when it rained?', o: ['The customers got their money back', 'The man promised a sunnier day', 'The farmer had to pay'] }, { q: 'What had the farmer understood?', o: ['The man risked nothing', 'The man could control the weather', 'The coins were not real'] }, { q: 'What does the man believe he really sells?', o: ['A reason to go out and look for a good day', 'A cheap coin', 'A shirt for rainy weather'] }] },
    { n: 12, h: 'The Unfinished Tower', t: ['Visitors to the capital are always shown the unfinished tower, and always ask the same question. The guides have three answers ready: the money ran out, the builder died, the ground was too soft. All of them are believable, and none of them is true.', 'The documents, which anyone may read, tell a duller story. The council voted to stop at the ninth floor because, from there, one could already see everything worth seeing.', 'It is a pity that nobody tells the visitors. A city that knew when it had enough would be a far rarer sight than a tower without a top.'],
      q: [{ q: 'Why was the building really stopped?', o: ['The council felt it was high enough', 'There was no money left', 'The ground could not hold it'] }, { q: 'How does the writer feel about the guides\' answers?', o: ['They hide a more interesting truth', 'They are too difficult to understand', 'They should be written on the tower'] }, { q: 'What does the writer admire?', o: ['Knowing when to stop', 'Building without a plan', 'Visiting famous places'] }] }
  ];
  // הסיפור של הממלכה עצמה. שלושה סופים, כולם נכונים, ולכל אחד המשך משלו
  const own = { n: 10, h: 'The Lost Kingdom', t: ['Long ago there was a kingdom that could write everything: names, promises and secrets. But some people used words to hurt each other, and one tired writer decided to take all the letters away.', 'For a hundred years nobody could read a sign or send a letter. Then a small light came to the gate, and somebody followed it.', 'The letters returned. The words found each other. And tonight the last page is still empty.'],
    ends: [
      { t: 'The writer opened a school, and taught the children to use words with care.', then: ['On the first day only one child came. On the second day she brought her brothers.', 'Today there is a lamp in every window, and under every lamp there is a book.'] },
      { t: 'The writer gave the last page to the one who had followed the light.', then: ['"It has always been yours," he said. "I was only keeping it safe."', 'The page is not empty any more, but it is not full either. There is room for tomorrow.'] },
      { t: 'The people agreed to write one kind word on every door in the kingdom.', then: ['It took them a whole summer, because nobody wanted to choose the wrong word.', 'If you walk through the city at night, you can still read them by the light of the windows.'] }
    ], last: { n: 10, he: 'והממלכה לא שכחה שוב אף מילה', en: 'And the kingdom never forgot a word again.', x: ['forget'] } };
  const D = root.LandsText = { PLACE, load, order, name, sails, cargo, calls, paths, night, MAP, VERB, PREP, go, fits, trail, runes, panel, mail, routes, replies, pages, strangers, tales, own,
    // כל מה שנשמע בקול. טקסט ארוך נשמע משפט אחרי משפט
    texts: () => { const s = new Set(), a = x => s.add(x); load.forEach(o => a(order(o))); [...sails, ...replies, own.last].forEach(x => a(x.en)); cargo.forEach(c => c.t.forEach(a)); calls.forEach(c => { a(c.q); a(c.o[0]); }); for (const x of [...paths, ...panel, ...routes]) D.cut(x.t).forEach(a); night.forEach(x => D.cut(x.t).forEach(a)); for (const o in MAP) for (const p in MAP[o]) VERB.forEach(v => a(go(v, p, o))); trail.forEach(x => x.t.forEach(a)); runes.forEach(x => a(x.t.replace('___', x.o[0]))); mail.forEach(m => m.l.forEach(l => D.cut(l[0]).forEach(a))); pages.forEach(p => D.cut(p.t.replace('___', p.o[0])).forEach(a)); strangers.forEach(x => x.t.forEach((l, i) => i !== x.bad && a(l))); for (const x of [...tales, own]) x.t.forEach(p => D.cut(p).forEach(a)); tales.forEach(x => x.q.forEach(q => { a(q.q); })); own.ends.forEach(e => { a(e.t); e.then.forEach(p => D.cut(p).forEach(a)); }); return [...s]; },
    cut: t => { const out = []; for (const m of t.match(/[^.!?]+[.!?]+["”]?\s*|[^.!?]+$/g) || []) { const v = m.trim(); if (!v) continue; if (out.length && (/^[a-z]/.test(v) || out[out.length - 1].length < 14)) out[out.length - 1] += ' ' + v; else out.push(v); } return out; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = D;
})(typeof globalThis !== 'undefined' ? globalThis : this);
