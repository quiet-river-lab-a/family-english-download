// משחק העיר: העלילה והטקסטים הכתובים של ששת הימים הראשונים.
// כל משפט באנגלית כתוב בשלושה גבהים: מילים קצרות, משפט פשוט ופסקה קצרה. מה שהשחקן צריך לדעת בכל גובה כתוב גם בעברית, בשדה he
(function (root, make) { if (typeof module !== 'undefined') module.exports = make(); else root.CityStory = make(); })(this, function () {
  const PEOPLE = {
    ben: { n: 'בן', en: 'Ben', job: 'האופה' }, gold: { n: 'גברת גולד', en: 'Mrs. Gold', f: 1, job: 'בעלת המכולת' }, sam: { n: 'סם', en: 'Sam', job: 'הנגר' },
    finn: { n: 'מר פין', en: 'Mr. Finn', job: 'סוחר מעבר לים' }, dan: { n: 'דן הזקן', en: 'Old Dan', job: 'שומר המגדלור' }, farmer: { n: 'החקלאי', en: 'the farmer', job: 'מוכר בשוק' },
    captain: { n: 'הקברניט', en: 'the captain', job: 'מהאונייה הגדולה' }, miller: { n: 'הטוחן', en: 'the miller', job: 'מוכר בשוק' }
  };
  // סצנה: רשימת שורות. בשורה עם pick השחקן בוחר מה לענות. fx: מה קורה אחרי התשובה, no: תשובה שלא הבינה את הטקסט, ו-soft: סירוב שאינו טעות
  const DAYS = {
    1: {
      open: [
        { at: 'houses', he: 'סבא השאיר לך מפתח ישן ופתק: "הרחוב הראשון שליד הנמל שייך לך עכשיו". כבר עשרים שנה שכל החנויות שם סגורות, והמגדלור כבוי.' },
        { who: 'ben', en: ['Hello! I am Ben. This is my shop. It is very old.', 'Hello! My name is Ben, and I am a baker. This was my shop. Now the roof is broken and the oven is cold.', 'Welcome! My name is Ben. I baked bread in this shop until the day everybody left. The roof is broken and the oven has been cold for twenty years, but I never gave away the key.'] },
        { who: 'ben', en: ['Can you help me? I need ten coins. We can fix the shop.', 'Can you help me? It costs ten coins to fix the shop. Then we can bake bread together.', 'If you pay ten coins for a new roof, I will do the rest of the work myself. We can share the money we make.'], pick: [
          { en: ['Yes! Here are ten coins.', 'Yes, I will help you. Here are ten coins.', 'It is a deal. Take the ten coins and start with the roof.'], fx: 'bakery' },
          { en: ['Not now. Maybe tomorrow.', 'I am sorry, not today. Maybe tomorrow.', 'I am sorry, but I would rather keep my money for now.'], soft: 1, no: 'בן נאנח. "אני מבין. אבל בלי המאפייה הרחוב לא יחזור לחיים." אולי כדאי לחשוב על זה שוב.' },
          { en: ['Thank you! Ten coins for me!', 'Thank you for giving me ten coins.', 'First you pay me ten coins, and then I will think about it.'], no: 'בן נראה מבולבל. הוא ביקש ממך עשרה מטבעות כדי לתקן את החנות.' }] }
      ],
      close: [
        { he: 'בן מנקה את התנור הישן, ופתאום מגלה מאחוריו פתק מקופל שהצהיב עם השנים.' },
        { who: 'ben', paper: 1, en: ['We go now. It is night. The big light is off.', 'We are leaving tonight. The big light is off, and no ship can find us. Do not wait for us.', 'We are leaving tonight, like everyone else on this street. Since the lighthouse went dark, no ship has come. Please do not ask who turned it off.'] },
        { who: 'ben', he: 'בן לא רוצה לדבר על זה. הוא רק מסתכל לכיוון המגדלור.', en: ['I do not know. Ask Mrs. Gold.', 'I do not know who wrote this. Mrs. Gold knows everyone. Ask her.', 'I have never seen this before. If anyone knows who wrote it, it is Mrs. Gold.'] }
      ]
    },
    2: {
      open: [
        { who: 'gold', en: ['Good morning! I am Mrs. Gold. Your bread is good!', 'Good morning! I am Mrs. Gold. I could smell the bread from my window. It is wonderful!', 'Good morning! I am Mrs. Gold, from the house at the corner. I woke up because of the smell of fresh bread. That has not happened to me for twenty years!'] },
        { who: 'gold', he: 'המכולת של גברת גולד נמצאת בהמשך הרחוב, והיא סגורה כבר שנים.', en: ['I want to open my shop. Twenty coins, please.', 'I want to open my shop again. I need twenty coins for new shelves. Then you can sell apples, tea and soap.', 'I would like to open my shop again. Twenty coins will pay for the shelves, and then you can sell my apples, tea and soap at your table.'], build: 'grocery' }
      ],
      close: [
        { who: 'gold', he: 'הראית לגברת גולד את הפתק.', en: ['All the shops closed. In one week!', 'All the shops closed in one week. My father said that a man came with a big paper.', 'You will not believe it, but all the shops on this street closed in one single week. My father told me about a man who came with a long contract and a nice smile.'] },
        { who: 'gold', en: ['Old Dan knows. He is in the lighthouse.', 'Old Dan knows more. He lives in the lighthouse, but he does not talk to people.', 'If you want to know more, speak to Old Dan. He is the only one who stayed in the lighthouse, although he has not talked to anyone for years.'], pick: [
          { en: ['I will go to Old Dan.', 'Then I will go and talk to Old Dan.', 'In that case, I will visit Old Dan at the lighthouse.'], fx: 'dan1' },
          { en: ['I will go to your father.', 'Then I will ask your father to talk to me.', 'In that case, I will ask your father to show me the contract.'], no: 'גברת גולד מחייכת בעצב. אבא שלה כבר לא חי, אבל יש מישהו אחר שיודע מה קרה.' }] },
        { who: 'dan', he: 'דן הזקן פותח את הדלת רק מעט.', en: ['No! Go home.', 'Go home, please. I do not want to talk.', 'Leave me alone, please. I have nothing to say, and it is getting late.'] }
      ]
    },
    3: {
      open: [
        { who: 'sam', en: ['I am Sam. I make chairs. Good chairs.', 'My name is Sam. I am a carpenter. I do not talk much. I work.', 'Sam. Carpenter. I measure twice and cut once, and I do not like long talks.'] },
        { who: 'sam', en: ['Thirty coins. I open the shop. You sell chairs.', 'Give me thirty coins and I will open my shop. You bring wood, and I make chairs and boxes.', 'Thirty coins will open my workshop. You bring me the wood, we build chairs and boxes, and we share the money.'], build: 'carpentry' }
      ],
      close: [
        { at: 'carpentry', he: 'בפינה של הנגרייה סם מוצא שנים עשר כיסאות יפים, מכוסים באבק. על אחד מהם תלויה תווית.' },
        { who: 'sam', paper: 1, en: ['Twelve chairs. For the big day. Monday.', 'Twelve chairs for the big meeting on Monday. Please hurry.', 'Twelve chairs for the meeting on Monday evening. The guest from across the sea will bring the contract, and everyone must sign it.'] },
        { who: 'sam', en: ['No one came to take the chairs.', 'My father made these chairs, but nobody came to take them.', 'My father finished them on time, but nobody ever came to take them. After that Monday, people only wanted boxes for moving.'] }
      ]
    },
    4: {
      open: [
        { at: 'market', he: 'גשם כבד יורד מהבוקר. מתוך הערפל נכנסת לנמל סירה קטנה עם מפרש ירוק.' },
        { who: 'finn', en: ['Hello, my friend! I am Finn. I sell. It is very cheap!', 'Hello, my friend! I am Mr. Finn. I sell many things, and everything is cheap. You do not need to read, just pay!', 'My dear friend! Finn is the name. My prices are the lowest you will ever see. Do not worry about the last line, nobody reads it!'] },
        { who: 'gold', he: 'גברת גולד לוחשת לך באוזן.', en: ['Read it all. To the end!', 'Be careful with him. Always read to the end before you pay.', 'He is not a thief, but he hides things in the last line. Read everything to the end before you pay him.'], pick: [
          { en: ['Thank you. I will read it all.', 'Thank you. I will read everything first.', 'Thank you for telling me. I will not pay before I read the last line.'], fx: 'wise' },
          { en: ['Good. I will pay now.', 'Good. Then I do not need to read.', 'Wonderful, so I can pay him right now without checking.'], no: 'גברת גולד מנידה בראשה. היא ביקשה שקודם נקרא הכול עד הסוף ורק אז נשלם.' }] }
      ],
      close: [
        { at: 'light', he: 'בלילה הגשם נחלש. פתאום נדלק במגדלור אור קטן, רק לרגע אחד.' },
        { who: 'ben', en: ['Look! A light! Who is there?', 'Look at the lighthouse! There is a light in the window. Dan is awake.', 'Did you see that? Somebody lit a lamp in the lighthouse. Dan has not done that since the day the street closed.'] },
        { who: 'dan', he: 'דן עומד בפתח, רטוב מהגשם, ומצמיד לחזה ספר ישן.', en: ['Your bread is good. Come again.', 'Someone left bread at my door. It was good bread. You can come again.', 'Somebody has been leaving bread at my door every evening. I did not say thank you. Perhaps you may come again, when the rain stops.'] }
      ]
    },
    5: {
      open: [
        { at: 'market', he: 'צפירה ארוכה נשמעת מהים. לראשונה זה עשרים שנה אונייה גדולה עוגנת מול הרחוב.' },
        { who: 'captain', en: ['I am the captain. We are hungry! Can you help?', 'I am the captain of this ship. My men are hungry and we leave this evening. Can you help us?', 'I am the captain of the ship behind me. We lost our food in the storm, and we must leave this evening. They told me this street was empty. Can you help us?'], pick: [
          { en: ['Yes! We have good bread.', 'Yes, of course. We can bake bread for your men.', 'Of course we can. Tell us what you need, and it will be ready before you leave.'], fx: 'ship' },
          { en: ['No. We have no ship.', 'No, thank you. We do not need a ship.', 'I am afraid we do not want to buy any food today.'], no: 'הקברניט מבולבל. הוא לא מנסה למכור לך אונייה. הצוות שלו רעב, והוא מבקש עזרה.' }] }
      ],
      close: [
        { who: 'captain', en: ['Thank you! The bread is very good.', 'Thank you. This was the best bread we had this year.', 'Thank you, my friend. My men have not eaten so well since we left home.'] },
        { who: 'captain', paper: 1, he: 'הקברניט מוציא מהכיס מכתב ישן.', en: ['My father has a letter: "Do not come. No light."', 'My father was a captain too. He got this letter: "Do not come here. The harbour is closed."', 'My father used to sail here every month, until he received this letter: "The harbour is closed from today, as the city agreed in the contract." He never understood why.'] },
        { who: 'gold', en: ['We did not close it!', 'But we did not close the harbour! Nobody here wanted that.', 'But nobody here wanted to close the harbour! Somebody must have written that without asking us.'] }
      ]
    },
    6: {
      open: [
        { at: 'houses', he: 'היום חוגגים את פתיחת הרחוב מחדש. הרחוב מקושט, האורחים מגיעים וכולם עסוקים. דווקא עכשיו מופיע מר פין עם חוזה ביד.' },
        { who: 'finn', paper: 1, en: ['I give you: forty coins. You give me: the shops. All of them!', 'I will give you forty coins today. We will be good friends. And from tomorrow all the shops are mine.', 'Mr. Finn will pay forty coins today and will help the street with great joy. In return, from tomorrow morning, all the shops on the street will belong to Mr. Finn.'] },
        { who: 'finn', en: ['Good, yes? Write your name here!', 'It is a very good deal! Just write your name here.', 'A wonderful deal, is it not? Just sign here, at the bottom, and take the money.'], pick: [
          { en: ['No. The shops are not for you.', 'No, thank you. The shops are ours, not yours.', 'No, thank you. I read the last line, and we are not giving our shops to anyone.'], fx: 'nosign' },
          { en: ['Yes! Forty coins for me!', 'Yes, forty coins is a lot of money. I will sign.', 'What a generous offer! Give me the pen and I will sign at once.'], no: 'גברת גולד עוצרת אותך ברגע האחרון. לפי החוזה, ממחר כל החנויות יהיו של מר פין.' },
          { en: ['Yes, we want your shop.', 'Yes, I am happy that you give us your shops.', 'Thank you for giving us all your shops for only forty coins.'], no: 'מר פין צוחק. הוא לא נותן לך חנויות. לפי החוזה, החנויות שלך עוברות אליו.' }] }
      ],
      close: [
        { at: 'light', he: 'המוזיקה נפסקה והאורחים הלכו הביתה. דן הזקן עומד בקצה הרחוב ומחזיק את הספר הישן.' },
        { who: 'dan', en: ['You read it. All of it. Good.', 'I saw you with Mr. Finn. You read everything to the end. We did not do that.', 'I watched you today. You read the paper to its very last line before you answered. Twenty years ago, none of us did that.'] },
        { who: 'dan', paper: 1, he: 'הוא נותן לך את הדף הראשון מתוך יומן המגדלור.', en: ['Monday. The man came. They wrote their names. No one read it!', 'Monday. The man from across the sea came with a paper in English. Everyone signed it. Nobody could read it.', 'Monday evening. The guest from across the sea put the contract on the table. It was in English. Everyone signed, everyone smiled, and nobody said that they could not read one line of it.'] },
        { who: 'dan', en: ['The paper is in the market.', 'I think the paper is still here, in the old market. Open the market, and we will find it.', 'I believe the contract is still in the city, somewhere behind the closed gates of the old market. Open those gates, and I will tell you the rest.'] },
        { at: 'houses', he: 'הרחוב הראשון חזר לחיים. החוזה הישן עדיין חבוי בשוק, אבל שער השוק נעול. בינתיים יש לך רחוב לנהל. בכל בוקר יחכו לך לקוחות חדשים והזמנות חדשות.' }
      ]
    }
  };
  // משפט הפתיחה והסיבה של כל מזמין, בגובה השני והשלישי
  const ASK = {
    gold: { hi: ['Hello, this is Mrs. Gold.', 'Good morning, my dear, this is Mrs. Gold.'], why: ['My family is coming today.', 'All my grandchildren are coming to visit me today, and they are always hungry.'] },
    ben: { hi: ['Hi, it is Ben.', 'Good morning, partner, it is Ben.'], why: ['My cousin is here.', 'My cousin and his seven children arrived last night without telling me.'] },
    sam: { hi: ['Sam here.', 'Sam here, and I will be short.'], why: ['I have a big job today.', 'I am working on the old school all day, and I cannot leave.'] },
    teacher: { hi: ['Hello, I am the teacher.', 'Good morning, I teach in the small school behind the hill.'], why: ['We have a party at school.', 'My class finished a very long book, so we are going to celebrate.'] },
    captain: { hi: ['This is the captain.', 'This is the captain of the ship in the harbour.'], why: ['My men are hungry.', 'We lost most of our food in the storm, and we leave this evening.'] },
    dan: { hi: ['This is Dan.', 'This is Dan, from the lighthouse.'], why: ['I do not go out in the rain.', 'I do not like to walk among people, so please leave it at my door.'] },
    nurse: { hi: ['Hello, I am the nurse.', 'Good afternoon, I am the nurse from the little hospital.'], why: ['We have new people here.', 'We have several new patients, and the kitchen is not ready yet.'] }
  };
  Object.assign(PEOPLE, { teacher: { n: 'המורה', en: 'the teacher', f: 1, job: 'מבית הספר' }, nurse: { n: 'האחות', en: 'the nurse', f: 1, job: 'מבית החולים' } });
  const SIGNS = {
    bread: [['We have fresh bread', 'יש לנו לחם טרי'], ['Do not go home without bread', 'אל תלכו הביתה בלי לחם'], ['Our bread was in the oven ten minutes ago', 'הלחם שלנו יצא מהתנור לפני עשר דקות']],
    applecake: [['We have good apple cake', 'יש לנו עוגת תפוחים טובה'], ['Come in and try our apple cake', 'היכנסו ונסו את עוגת התפוחים שלנו'], ['Buy two cakes and get the third one free', 'קונים שתי עוגות ומקבלים את השלישית חינם']],
    honeycake: [['The honey cake is sweet', 'עוגת הדבש מתוקה'], ['This cake is made with real honey', 'העוגה הזאת עשויה מדבש אמיתי'], ['You will never forget the taste of our honey cake', 'את הטעם של עוגת הדבש שלנו לא תשכחו לעולם']],
    tea: [['We have hot tea', 'יש לנו תה חם'], ['Come in for a cup of hot tea', 'בואו לשתות כוס תה חם'], ['When it rains outside there is hot tea inside', 'כשיורד גשם בחוץ, יש תה חם בפנים']],
    apple: [['Our apples are red', 'התפוחים שלנו אדומים'], ['Eat an apple every day', 'אכלו תפוח בכל יום'], ['These apples were still on the tree this morning', 'הבוקר התפוחים האלה עוד היו על העץ']],
    soap: [['Good soap for your hands', 'סבון טוב לידיים שלכם'], ['Wash your hands with our soap', 'רחצו את הידיים בסבון שלנו'], ['Even a carpenter can have clean hands with this soap', 'עם הסבון הזה, אפילו לנגר יהיו ידיים נקיות']],
    chair: [['Sit on a new chair', 'שבו על כיסא חדש'], ['Our chairs are strong and never break', 'הכיסאות שלנו חזקים ואף פעם לא נשברים'], ['Your grandchildren will sit on the chair you buy today', 'גם הנכדים שלכם עוד ישבו על הכיסא שתקנו היום']]
  };
  // רמזים לגובה השלישי בדוכן: הלקוח לא אומר את שם המוצר
  const HINTS = {
    bread: 'I want to make sandwiches for my children, but there is nothing to put the cheese on.', applecake: 'I would like something sweet from the oven, but please, nothing with honey.', honeycake: 'I am looking for a cake, but my wife does not eat apples.',
    tea: 'It is cold outside, and I need something hot to drink.', apple: 'I would like some fresh fruit for my way home.', soap: 'I worked in the garden all day, and my hands are very dirty.', honey: 'I need something sweet to put on my bread. The bees make it.', box: 'I am moving to a new house, and I have nowhere to put my books.', chair: 'My father comes to visit me, and he has nowhere to sit.'
  };
  // פירושים שהמאגר לא מכיר, או שיש להם כאן משמעות מסוימת
  const GLOSS = {
    loaf: 'כיכר לחם', loaves: 'כיכרות לחם', jar: 'צנצנת', bar: 'חפיסת סבון', bars: 'חפיסות סבון', coin: 'מטבע', deal: 'עסקה', trader: 'סוחר', harbour: 'נמל', contract: 'חוזה', miller: 'טוחן', bag: 'שק', bags: 'שקים', piece: 'חתיכה', pieces: 'חתיכות', order: 'הזמנה', broken: 'שבור', left: 'עזבו', last: 'אחרון', line: 'שורה', sign: 'לחתום', signed: 'חתמו', light: 'אור', lit: 'הדליק', off: 'כבוי', dark: 'חשוך', street: 'רחוב', oven: 'תנור', back: 'בחזרה', time: 'שעה', by: 'עד', 'o\'clock': 'השעה', apiece: 'כל אחד', partner: 'שותף', dear: 'יקר', once: 'פעם אחת', twice: 'פעמיים', fee: 'תשלום נוסף',
    mrs: 'גברת', mr: 'מר', gold: 'גולד', ben: 'בן', sam: 'סם', dan: 'דן', finn: 'פין', monday: 'יום שני', table: 'שולחן', made: 'עשוי', make: 'לעשות', makes: 'עושה', wood: 'עץ', free: 'חינם', own: 'של עצמו', men: 'אנשים', job: 'עבודה', watch: 'להסתכל', watched: 'הסתכלתי', mine: 'שלי', yours: 'שלך', ours: 'שלנו', none: 'אף אחד', rather: 'מעדיף', since: 'מאז', until: 'עד', although: 'למרות ש', except: 'חוץ מ', nowhere: 'בשום מקום', somebody: 'מישהו', someone: 'מישהו', anyone: 'מישהו', nobody: 'אף אחד', everybody: 'כולם', everyone: 'כולם', everything: 'הכול', nothing: 'שום דבר', something: 'משהו', myself: 'בעצמי', himself: 'בעצמו', perhaps: 'אולי', may: 'יכול', might: 'אולי', must: 'חייב', lowest: 'הנמוך ביותר', best: 'הטוב ביותר', else: 'אחר', used: 'נהג', still: 'עדיין', latest: 'לכל המאוחר',
    a: 'אחד, כלשהו', an: 'אחד, כלשהו', am: 'צורה של הפועל להיות. בדרך כלל לא מתרגמים אותה', be: 'להיות', been: 'היה', has: 'יש לו', will: 'מציין עתיד', would: 'היה רוצה', seen: 'ראיתי', done: 'עשה', eaten: 'אכלו', written: 'כתב', out: 'החוצה', as: 'כמו', lot: 'הרבה', cannot: 'לא יכול', hi: 'היי', workshop: 'בית מלאכה', worry: 'לדאוג', sail: 'להפליג', joy: 'שמחה', belong: 'להיות שייך', english: 'אנגלית', dusty: 'מאובק', grandchildren: 'נכדים', neighbour: 'שכן', little: 'קטן, מעט', naturally: 'כמובן',
    rest: 'השאר', break: 'להישבר', course: 'כמובן (of course)', end: 'סוף', single: 'אחד בלבד', turned: 'כיבה (turned off)', right: 'ממש', raining: 'יורד גשם', rains: 'יורד גשם', saw: 'ראה, ראיתי', things: 'דברים', well: 'טוב, היטב', took: 'לקח', fair: 'הוגן', cheapest: 'הזול ביותר', yesterday: 'אתמול'
  };
  return { PEOPLE, DAYS, ASK, SIGNS, HINTS, GLOSS };
});
