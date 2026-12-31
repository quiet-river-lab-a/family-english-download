// שומר השער: הסיפור. בכל בוקר מחכה ליד השער קופסה קטנה, ובה חלק של שעון ופתק. אף אחד לא ראה מי משאיר אותה
// כל פתק בארבעה גבהים: מתחילים (עברית עם מילה אחת באנגלית), משפטים קצרים, משפטים שלמים, וטקסט מלא
'use strict';
(root => {
  const OPEN = [
    { who: 'captain', he: 'טוב שבאתם! אני הקפטן ריד, ויש לנו בעיה. שועל ערמומי מנסה להתגנב לעיר ולקחת את הפנסים שלה.' },
    { who: 'fox', he: 'הוא מתחפש כל כך טוב, שאי אפשר לזהות אותו לפי הפנים. אבל תמיד יש לו טעות קטנה במה שכתוב.' },
    { who: 'captain', he: 'אתם תשמרו על השער. בדקו כל מי שמגיע, מצאו את הטעות, ותפסו את השועל!' }
  ];
  const PARTS = [
    { p: 'case', he: 'מסגרת של שעון', n: [['בפתק כתובה מילה אחת:', 'box'], 'This box is for you. Open it.', 'This box is for the gatekeeper. Please keep it. More will come.', 'For the gatekeeper, whoever you are now. Keep this safe. It is of no use alone, but then few things are.'] },
    { p: 'gear1', he: 'גלגל שיניים גדול', n: [['בפתק כתוב:', 'big'], 'One big wheel. It is old. It is good.', 'This wheel is very old, but it still works. I cleaned it for you.', 'I made this wheel when I had two good hands and a bad temper. Now it is the other way round.'] },
    { p: 'gear2', he: 'גלגל שיניים קטן', n: [['בפתק כתוב:', 'two'], 'Now you have two. The small one helps the big one.', 'The small wheel turns the big one. Many people forget that.', 'Nobody ever looks at the small wheel. Take it out, however, and the big one is only a plate.'] },
    { p: 'ring', he: 'טבעת פליז', n: [['בפתק כתוב:', 'sun'], 'It is yellow like the sun. I can see your gate from my window.', 'Yesterday I saw your lamp from my window. I live outside the wall.', 'From my window I can count the lamps on your wall. I have counted them for twenty years.'] },
    { p: 'face', he: 'לוח של שעון, בלי מספרים', n: [['בפתק כתוב:', 'no'], 'It is a face, but it has no eyes. What is it?', 'It has a face but no eyes, and soon it will have hands but no fingers. What am I building?', 'A face that cannot see, and before long, hands that cannot hold. You must have guessed by now.'] },
    { p: 'marks', he: 'שנים עשר סימנים לשעות', n: [['בפתק כתוב:', 'ten'], 'Ten and two more. Put them on the face.', 'There are twelve of them, one for every hour. I have waited many hours at your gate.', 'Twelve marks, one for each hour that I once waited at your gate, holding a letter that nobody read to the end.'] },
    { p: 'pin', he: 'ציר דק', n: [['בפתק כתוב:', 'pin'], 'A small pin. The old gatekeeper knows me.', 'Ask the old gatekeeper about the winter of the long rain. He will remember me.', 'Ask Captain Reed about the winter of the long rain. If he looks at his shoes, he remembers.'], cap: 'הקפטן קרא את הפתק, והשתתק. "היה חורף אחד, והיה איש עם קופסת כלים. שלחתי אותו משם."' },
    { p: 'hour', he: 'המחוג הקטן', n: [['בפתק כתוב:', 'hand'], 'This hand is short. It is slow, but it gets there.', 'The short hand is slower than the long one, but without it nobody knows the hour.', 'The short hand seems not to move at all. I have learned a good deal from it.'] },
    { p: 'minute', he: 'המחוג הגדול', n: [['בפתק כתוב:', 'long'], 'This hand is long. I made a clock for your tower.', 'Twenty years ago I made a clock for your tower. They asked me to bring it, and I came.', 'The city had ordered a clock for the empty tower. I was the one who had been asked to build it, and I did come.'], cap: '"אז זה הוא," אמר הקפטן. "השען. המגדל ריק עד היום בגללי."' },
    { p: 'bell', he: 'פעמון קטן', n: [['בפתק כתוב:', 'bell'], 'A bell! It rings every hour.', 'My letter said: "Do not send this man away." The gatekeeper was tired, and he read: "Send this man away."', 'The letter said, "Do not, on any account, send this man away." It was dark, the ink was wet, and two small words were lost.'], cap: 'הקפטן קרא פעמיים. "שתי מילים," לחש. "זה כל מה שהיה חסר. שתי מילים."' },
    { p: 'glass', he: 'זכוכית', n: [['בפתק כתוב:', 'yes'], 'I am not angry. You read well. I see it.', 'I am not angry any more. I have watched you read, and you never hurry.', 'I stopped being angry long ago; it is heavy, and I have tools to carry. Besides, I have seen how you read.'] },
    { p: 'key', he: 'מפתח למתיחת השעון', n: [['זאת הקופסה האחרונה. בפתק כתוב:', 'key'], 'This is the key. I am coming to the gate.', 'This is the last piece. Tomorrow I am coming to your gate. Please read my letter.', 'Here is the key, and with it the last of my excuses. I shall be at your gate, with the same old letter. Read it as you read all the others.'] }
  ];
  // המבקר של היום השלושה עשר, ומה שקורה אחריו
  const LAST = { who: 'clock', name: 'Simon Bell', docs: [
    [{ k: 'letter', t: 'Letter', l: ['Do not send this man away.'] }], [{ k: 'letter', t: 'Letter', l: ['This is the clock man.', 'Do not send him away.'] }],
    [{ k: 'letter', t: 'From the mayor', l: ['This man made the clock for our tower.', 'Please do not send him away.', 'We are waiting for him.'] }],
    [{ k: 'letter', t: 'From the mayor', l: ['The bearer of this letter is the maker of our clock.', 'Do not, on any account, send this man away.', 'The tower has been empty long enough.'] }] ],
    say: ['Hello.', 'Hello. I am Simon.', 'Good morning. I have been here before.', 'Good morning. I believe you have something of mine, and I have something of yours.'], why: 'במכתב כתוב [[Do not send]], כלומר לא לשלוח אותו משם',
    end: ['הקפטן יצא אל השער בעצמו. "אני מצטער," אמר. "עשרים שנה."', 'השען לחץ לו את היד. "השעון עוד לא איחר," ענה. "הוא רק חיכה."', 'בערב צלצל הפעמון מהמגדל, בפעם הראשונה. וכל העיר הרימה את הראש.'], news: ['The clock is home.', 'The tower has a clock. Everybody can hear the bell.', 'Tonight the bell rang from the tower for the first time in twenty years.', 'At eight this evening the tower spoke for the first time in twenty years, and the whole city stopped to listen.'] };
  // אחרי הסיפור: שורה אחת בסוף כל יום
  const AFTER = ['הפעמון צלצל שמונה פעמים. עוד יום טוב בשער', 'השען השאיר על הדלפק כוס תה חמה', 'הקפטן ישב ליד החומה, והקשיב לשעון', 'מישהו תלה פנס חדש ליד השער', 'הילדים שואלים את השען מה בתוך המגדל', 'רוח מהים. מחר יגיעו אוניות חדשות'];
  const high = b => b < 3 ? 0 : b < 4 ? 1 : b < 6 ? 2 : 3;
  const texts = () => [...PARTS.flatMap(p => p.n.flatMap(x => Array.isArray(x) ? [x[1]] : [x])), ...LAST.docs.flatMap(d => d.flatMap(x => x.l)), ...LAST.say, ...LAST.news];
  // כל יום במקום אחר בעיר. night: דלפק ופנסים של לילה, rain: גשם
  const PLACES = [{ bg: 'gate-day', he: 'שער העיר' }, { bg: 'bg-harbour', he: 'הנמל' }, { bg: 'bg-market', he: 'השוק' }, { bg: 'bg-night', he: 'הנמל בלילה', night: 1 }, { bg: 'bg-street', he: 'הרחוב הראשי' }, { bg: 'bg-storm', he: 'השוק ביום סערה', rain: 1 }, { bg: 'bg-lights', he: 'הטיילת בערב', night: 1 }];
  // מה נשאר ביד אחרי שהשועל בורח. at: איפה זה יושב על הפנים שלו, [מהצד, מלמעלה, גודל, סיבוב] באחוזים
  const DISGUISE = [['glasses', 'משקפיים', [17, 24, 66, 0]], ['tophat', 'צילינדר', [15, -36, 70, -6]], ['scarf', 'צעיף', [20, 66, 60, 0]], ['cap', 'כובע מצחייה', [15, -28, 70, 5]], ['sun', 'משקפי שמש', [17, 24, 66, 0]], ['coat', 'מעיל', [66, 48, 60, 8]], ['womanhat', 'כובע קש', [9, -32, 82, -5]], ['case', 'תיק של סוחר', [66, 56, 52, 6]], ['goggles', 'משקפי צלילה', [14, 8, 72, 0]], ['fan', 'מניפה', [66, 44, 58, 0]], ['gradcap', 'כובע של פרופסור', [12, -30, 76, 0]], ['gloves', 'כפפות', [66, 50, 54, 0]], ['trumpet', 'חצוצרה', [62, 44, 60, 0]], ['tie', 'חליפה', [66, 48, 58, 0]], ['guitar', 'בנג\'ו', [62, 40, 64, 0]], ['crown', 'כתר', [18, -30, 64, 0]]];
  const CRY = ['אוף! כמעט הצלחתי!', 'איך ידעתם? עבדתי על זה כל הלילה!', 'טוב, טוב, אני הולך. אבל אחזור!', 'והייתי בטוח שאף אחד לא יקרא את זה!', 'בפעם הבאה אבדוק את האיות!', 'מי שם פה שומרים טובים כל כך?'];
  const Tale = { PLACES, DISGUISE, CRY, OPEN, PARTS, LAST, AFTER, high, texts }; root.GateTale = Tale; if (typeof module !== 'undefined') module.exports = Tale;
})(globalThis);
