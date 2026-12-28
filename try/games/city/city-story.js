// משחק העיר: העלילה והטקסטים הכתובים: ששת הימים הראשונים, ושישה פרקים שבאים אחריהם.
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
  // ההמשך: שישה פרקים שמתחילים אחרי היום השישי, בקצב של השחקן. lock: מגירה שננעלה במילה, והמילה נבחרת מהמילים של הילד עצמו (Press.lock)
  // המגדלור דולק מהערב של היום השישי, ולכן בערב של הפרק האחרון עברו לפחות שבעה לילות
  const CHAPTER = [
    {
      open: [
        { at: 'market', who: 'dan', he: 'דן הזקן מחכה לך ליד שער השוק הישן, ובידו מפתח כבד.', en: ['This is the key. I had it for twenty years.', 'Here is the key to the old market. I kept it for twenty years.', 'This is the key to the old market. I have kept it in my coat for twenty years, and I was afraid to use it.'] },
        { at: 'press', he: 'השער נפתח בחריקה. מאחוריו, בין ארגזים ואבק, עומד בית דפוס ישן. בפתח שלו מופיע איש זקן, והידיים שלו כחולות מדיו.' },
        { who: 'jacob', en: ['I am Jacob. I print books and signs.', 'I am Jacob. My father was the printer of this street. He printed books, signs and stories.', 'Jacob is my name. My father printed everything on this street: books, signs, even school exams. When the street closed, our machine stopped too.'] },
        { who: 'jacob', he: 'יעקב מחפש מישהו שיודע לקרוא היטב. העיניים שלו כבר עייפות.', en: ['The machine is broken. Forty coins, please. Then we can print.', 'The old machine is broken. With forty coins we can fix it and print again.', 'The machine needs new parts, and they cost forty coins. After that, every word in this city can go through our hands.'], build: 'press' }
      ],
      close: [
        { at: 'press', he: 'המכונה הישנה שוב עובדת. כשיעקב מזיז אותה מהקיר, מתגלה מאחוריה ארון עם מגירות נעולות.' },
        { who: 'jacob', en: ['My father locked it with a word. Not with a key!', 'My father locked every drawer with a word, not with a key. Only people who can read can open them.', 'My father did not trust keys, because anyone can steal a key. He locked every drawer with a word, so that only people who can read would open it.'] },
        { lock: 1, at: 'press', who: 'jacob', he: 'על המגירה הראשונה יש רמז בעברית. המילה באנגלית פותחת אותה.' },
        { who: 'jacob', he: 'המגירה נפתחת. בתוכה מונח לוח מתכת כבד, מלא באותיות הפוכות.', en: ['Look! My father printed the contract. Here!', 'Look at this! My father printed the contract here, in this room.', 'I cannot believe it. The contract was printed in this very room, by my own father. But this is only the first page, and there must be more.'] },
        { who: 'dan', en: ['My light is on again. I write it in my book.', 'My light is on every night now. I write it in my book, every night.', 'My light is on again, and every night I write one line about it in my book. My father told me never to stop, but he did not say why.'] }
      ]
    },
    {
      open: [
        { at: 'market', who: 'travellers', he: 'סירה עמוסה הגיעה עם הזריחה. יורדת ממנה משפחה שלמה עם מזוודות, וכולם מדברים רק עברית.' },
        { who: 'gold', en: ['They are new here. They cannot read our signs.', 'This family is new here. They cannot read the signs on our street.', 'This family arrived this morning, and they cannot read one sign on our street. We all remember what happens to people who sign what they cannot read.'] },
        { at: 'press', who: 'jacob', en: ['We can help. We can print words for them!', 'We can help them. We will print cards with the word in English and in Hebrew.', 'Then let us help them. We will print cards with the English word on one side and the Hebrew word on the other.'], pick: [
          { en: ['Yes! We will print the cards today.', 'Good idea. Let us print the cards today.', 'That is a wonderful idea. Nobody should feel lost on our street.'] },
          { en: ['Good. They print the cards for us.', 'Good. They will print the cards for us.', 'Great, so the family will print some cards for us.'], no: 'יעקב מחייך. הם עוד לא יודעים לקרוא אנגלית. אנחנו נדפיס בשבילם, ולא הם בשבילנו.' },
          { en: ['We can print a big contract.', 'Good idea. We will give them a contract to sign.', 'That is a wonderful idea. Let them sign a new contract today.'], no: 'גברת גולד מחווירה. שום חוזה! יעקב הציע להדפיס להם כרטיסים עם מילים.' }] }
      ],
      close: [
        { at: 'houses', he: 'בערב תלויים כרטיסים על כל הדלתות ברחוב. הילדים של המשפחה החדשה רצים מדלת לדלת וקוראים אותם בקול.' },
        { at: 'press', who: 'jacob', en: ['My father wanted to help too. He had no time.', 'My father wanted to print the contract in Hebrew too. The man told him that there was no time.', 'Now I remember. My father asked to print the contract in Hebrew as well, so that everyone could understand it. The guest told him that there was no time for that.'] },
        { lock: 1, at: 'press', who: 'jacob', he: 'יעקב ניגש אל המגירה השנייה. גם עליה יש רמז.' },
        { who: 'jacob', paper: 'קורא מהחוזה', he: 'במגירה מחכה הדף השני של החוזה.', en: ['Page two: No light. No ships. No shops.', 'Page two: The big light must be off. No ship may come here. All the shops must close.', 'Page two: From today the lighthouse stays dark, no ship may enter the harbour, and every shop stays closed for as long as this contract lives.'] },
        { who: 'dan', en: ['So this is why we had no light! But where is the end?', 'So this is why my father turned the light off. But this is not the end of the contract.', 'So this is why they made my father turn the light off. But every contract has an end, and I do not see it on this page.'] }
      ]
    },
    {
      open: [
        { at: 'press', who: 'jacob', he: 'יעקב מחכה לך ליד ערמה גבוהה של נייר חלק.', en: ['Our newspaper is very small. We can make it big!', 'The Harbour News is only one small page. Now we can print stories in it too.', 'Until now, The Harbour News was one small page that the teacher wrote by hand. With our machine, we can print real stories in it.'] },
        { who: 'teacher', at: 'press', en: ['People read it. We can ask them about the contract!', 'Everybody reads the newspaper. We can ask the people about the old contract.', 'Everybody on this street reads the newspaper, so why not ask our readers about the old contract? Somebody must remember something.'], pick: [
          { en: ['Yes! We will ask the people.', 'Yes. We will ask the people what they remember.', 'You are right. One good question in the newspaper can open many doors.'] },
          { en: ['No. The people do not read it.', 'No. Nobody reads our newspaper.', 'It will not help, because nobody on this street reads the newspaper.'], no: 'המורה מתפלאת. היא בדיוק אמרה שכולם קוראים את העיתון. בגלל זה כדאי לשאול בו.' },
          { en: ['Yes! We will sell the contract.', 'Yes. We will sell the old contract in the newspaper.', 'You are right. Somebody will surely want to buy the old contract from us.'], no: 'יעקב צוחק. לא מוכרים את החוזה! המורה הציעה לשאול את הקוראים מה הם זוכרים.' }] }
      ],
      close: [
        { at: 'press', he: 'העיתון נחטף עד העותק האחרון. לפנות ערב מישהו משאיר מכתב מתחת לדלת של בית הדפוס.' },
        { who: 'jacob', paper: 'קורא מהמכתב', en: ['I know the man. He had a green boat. His name was Finn.', 'I remember the man with the contract. He had a boat with a green sail, and his name was Finn.', 'I was only a child, but I remember the man who brought the contract. He came in a small boat with a green sail, and everyone called him Finn.'] },
        { who: 'gold', en: ['Our Finn? No! He was a little boy.', 'Our Mr. Finn? That cannot be right. Twenty years ago he was a little boy.', 'Our Mr. Finn? But that is impossible. Twenty years ago he was still a little boy who sold apples with his father.'] },
        { who: 'ben', en: ['With his father? His father is Finn too!', 'He has a father. His father is Mr. Finn too.', 'He came here with his father, you say? Then there was another Mr. Finn before him.'] }
      ]
    },
    {
      open: [
        { at: 'press', he: 'בלילה הרוח שברה את החלון של בית הדפוס. הדפים עפו לכל עבר, והדיו נשפך על השולחן.' },
        { who: 'jacob', en: ['Oh no! There is ink on the words.', 'What a night! The wind broke the window, and now there is ink on the pages.', 'What a night! The wind broke the window, the pages flew everywhere, and half of the words are under the ink. We must save what we can.'] },
        { who: 'sam', at: 'press', en: ['I can fix the window. You can fix the pages.', 'I will fix the window. You can fix the pages.', 'Give me one hour for the window. The pages are your job, because I am better with wood than with words.'], pick: [
          { en: ['Good. I will fix the pages.', 'Thank you, Sam. I will fix the pages.', 'It is a deal. You save the window, and I will save the words.'] },
          { en: ['Good. I will fix the window.', 'Thank you, Sam. I will fix the window.', 'It is a deal. You save the pages, and I will work on the window.'], no: 'סם מרים גבה. הוא הנגר, והחלון הוא העבודה שלו. לך הוא השאיר את הדפים.' },
          { en: ['Good. You can fix it all.', 'Thank you, Sam. You can fix everything.', 'It is a deal. You can do both, and I will go home and sleep.'], no: 'סם מגרד בראש. הוא הציע לחלק את העבודה: חלק בשבילו וחלק בשבילך.' }] }
      ],
      close: [
        { at: 'press', he: 'כשסם מתקן את הקיר שליד החלון, נופלת ממנו קופסה קטנה. גם היא ננעלה במילה.' },
        { lock: 1, at: 'press', who: 'jacob', he: 'זה הכתב של אבא של יעקב. גם כאן הוא השאיר רמז.' },
        { who: 'jacob', paper: 'קורא מהחוזה', he: 'בקופסה מקופל דף אחד. כמעט כולו מכוסה בדיו.', en: ['Page three: This contract ends when the light...', 'Page three: This contract will end on the day when the light...', 'Page three: This contract will come to its end on the day when the light of the harbour...'] },
        { who: 'jacob', en: ['There is ink on the last words! I cannot read it.', 'And here the ink starts. I cannot read the end of the line.', 'And exactly here the ink begins. The most important words in the whole contract, and I cannot read even one of them.'] },
        { who: 'dan', en: ['The light? My light?', 'The light of the harbour? That is my light!', 'The light of the harbour? But that is my lighthouse! Somebody has to know how this line ends.'] }
      ]
    },
    {
      open: [
        { at: 'press', who: 'finn', he: 'מר פין עומד בפתח של בית הדפוס. הפעם הוא בא בלי סחורה, ובלי חיוך.', en: ['I read your newspaper. The man was my father.', 'I read your newspaper. The man with the contract was my father.', 'I read your newspaper three times. The man with the green sail was my father, and I did not want anyone to know it.'] },
        { who: 'finn', at: 'press', en: ['I am sorry. My father had this contract too. I will bring it.', 'I am sorry. My father kept the same contract in a box. I want to give it to you.', 'I cannot change what he did, but I can change what I do. My father kept a second contract in a box, and I want you to have it.'], pick: [
          { en: ['Thank you. Please bring it.', 'Thank you, Mr. Finn. Please bring us the box.', 'It is not easy to say that. Thank you, Mr. Finn, and please bring us the box.'] },
          { en: ['No. It costs too much.', 'No, thank you. We do not want to pay for it.', 'We know your prices, Mr. Finn. How much do you want for it this time?'], no: 'מר פין משפיל את העיניים. הפעם הוא לא מוכר כלום. הוא רוצה לתת לנו את החוזה של אבא שלו.' },
          { en: ['Good. Your father can come here.', 'Good. Then your father can come and open the box.', 'It will be nice to meet your father. When is he coming with the box?'], no: 'מר פין מניד בראשו. אבא שלו לא יבוא. מר פין עצמו יביא לנו את הקופסה.' }] }
      ],
      close: [
        { at: 'press', who: 'finn', he: 'מר פין מניח על השולחן קופסת ברזל קטנה.', en: ['My father locked it with a word too.', 'My father learned this from the printer. It opens with a word.', 'My father liked the idea of the old printer, so he locked his own box with a word as well.'] },
        { lock: 1, at: 'press', who: 'finn', he: 'על המכסה של הקופסה חרוט רמז.' },
        { at: 'press', he: 'הקופסה נפתחת. בפנים מונח החוזה כולו, שלושה דפים בלי כתם אחד.' },
        { who: 'jacob', en: ['Stop! We will read it together. All of us!', 'Stop! Let us not read it alone. Tomorrow we will all read it together.', 'Wait! Twenty years ago everyone signed and nobody read. This time we will do it the other way. Tomorrow we will sit together, and we will hear every line.'] },
        { who: 'sam', en: ['I have twelve chairs.', 'We can sit together. I have twelve chairs.', 'We will need a place to sit. As it happens, I have twelve chairs, and they have been waiting for a meeting for twenty years.'] }
      ]
    },
    {
      open: [
        { at: 'houses', who: 'gold', he: 'כל הרחוב מדבר על האספה של הערב.', en: ['We will read the contract tonight. Can you read it to us?', 'The meeting is tonight. We want you to read the contract to us.', 'The meeting is tonight, and we all agree on one thing: we would like you to read the contract to us.'], pick: [
          { en: ['Yes. I will read every line.', 'Yes, I will read it to you. Every line!', 'Yes, of course. I will read it slowly, from the first word to the last.'] },
          { en: ['Yes. I will write my name on it.', 'Yes, I will sign the contract tonight.', 'Yes, of course. Just show me where to sign.'], no: 'גברת גולד נבהלת. בפעם הקודמת כולם חתמו בלי לקרוא. הפעם מבקשים ממך לקרוא, לא לחתום.' },
          { en: ['Yes. You can read it to me.', 'Yes, I will listen when you read it.', 'Yes, of course. I will sit down and listen to you.'], no: 'גברת גולד מחייכת. לא היא תקרא הערב. כל הרחוב רוצה לשמוע את זה ממך.' }] }
      ],
      close: [
        { at: 'meeting', he: 'על שנים עשר הכיסאות של סם יושבים אנשי הרחוב. נהיה שקט, וכולם מסתכלים עליך. החוזה כבר פתוח, ונשאר רק הדף השלישי.' },
        { who: 'jacob', at: 'meeting', paper: 'קורא מהחוזה', en: ['Seven nights of light, and this contract ends.', 'If the light is on for seven nights, this contract ends.', 'If the light of the harbour shines for seven nights, one after the other, this contract comes to its end, and the street belongs to its people again.'] },
        { who: 'dan', at: 'meeting', he: 'דן קם פתאום מהכיסא ופותח את היומן שלו בידיים רועדות.', en: ['My light was on for seven nights! What does it say now?', 'I wrote it in my book. The light was on for seven nights! So what happens now?', 'It is all here in my book. The light has already been on for seven nights, one after the other! So tell us, what does this mean for our street?'], pick: [
          { en: ['The contract ends. The street is ours!', 'It means that the contract ends today. The street is ours!', 'It means that the contract has come to its end, and the street belongs to its people again.'] },
          { en: ['The light must be off now.', 'It means that we must turn the light off tonight.', 'It means that we have to turn the light off, because seven nights are enough.'], no: 'דן מחבק את היומן. לכבות את האור? כדאי לחזור לדף השלישי ולבדוק מה קורה אחרי שבעה לילות של אור.' },
          { en: ['We have no shops for seven nights.', 'It means that the shops must close for seven nights.', 'It means that all the shops have to stay closed for seven more nights.'], no: 'ברחוב מתחילים להתלחש. בדף השלישי לא כתוב לסגור שום דבר. כתוב בו מה קורה לחוזה אחרי שבעה לילות.' }] },
        { who: 'finn', at: 'meeting', he: 'כל הרחוב מוחא כפיים. רק מר פין נשאר לשבת.', en: ['I am happy. Can I sell here? It will be fair!', 'I am very happy for you. Can I still sell here? This time my prices will be fair.', 'I have never been so happy to lose a deal. Is there still room on this street for a trader who tells the truth?'] },
        { at: 'light', he: 'מאוחר בלילה דן עולה למגדלור, והאור שוטף את כל הנמל. החוזה הישן נגמר, והרחוב שוב שייך לאנשים שגרים בו. ולך.' }
      ]
    }
  ];
  // משפט הפתיחה והסיבה של כל מזמין, בגובה השני והשלישי
  const ASK = {
    gold: { hi: ['Hello, this is Mrs. Gold.', 'Good morning, my dear, this is Mrs. Gold.'], why: ['My family is coming today.', 'All my grandchildren are coming to visit me today, and they are always hungry.'] },
    ben: { hi: ['Hi, it is Ben.', 'Good morning, partner, it is Ben.'], why: ['My cousin is here.', 'My cousin and his seven children arrived last night without telling me.'] },
    sam: { hi: ['Sam here.', 'Sam here, and I will be short.'], why: ['I have a big job today.', 'I am working on the old school all day, and I cannot leave.'] },
    teacher: { hi: ['Hello, I am the teacher.', 'Good morning, I teach in the small school behind the hill.'], why: ['We have a party at school.', 'My class finished a very long book, so we are going to celebrate.'] },
    captain: { hi: ['This is the captain.', 'This is the captain of the ship in the harbour.'], why: ['My men are hungry.', 'We lost most of our food in the storm, and we leave this evening.'] },
    dan: { hi: ['This is Dan.', 'This is Dan, from the lighthouse.'], why: ['I do not go out in the rain.', 'I do not like to walk among people, so please leave it at my door.'] },
    jacob: { hi: ['Hello, this is Jacob.', 'Good morning, this is Jacob from the print shop.'], why: ['I work all day today.', 'I have a whole book to print by tomorrow, and I forgot to eat again.'] },
    nurse: { hi: ['Hello, I am the nurse.', 'Good afternoon, I am the nurse from the little hospital.'], why: ['We have new people here.', 'We have several new patients, and the kitchen is not ready yet.'] }
  };
  Object.assign(PEOPLE, { teacher: { n: 'המורה', en: 'the teacher', f: 1, job: 'מבית הספר' }, nurse: { n: 'האחות', en: 'the nurse', f: 1, job: 'מבית החולים' }, jacob: { n: 'יעקב', en: 'Jacob', job: 'המדפיס' }, travellers: { n: 'הנוסעים', en: 'the travellers', job: 'הגיעו בסירה' } });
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
    loaf: 'כיכר לחם', loaves: 'כיכרות לחם', jar: 'צנצנת', bar: 'חפיסת סבון', bars: 'חפיסות סבון', coin: 'מטבע', deal: 'עסקה', trader: 'סוחר', harbour: 'נמל', contract: 'חוזה', miller: 'טוחן', bag: 'שק', bags: 'שקים', piece: 'חתיכה', pieces: 'חתיכות', order: 'הזמנה', broken: 'שבור', left: 'עזבו', last: 'אחרון', line: 'שורה', sign: 'לחתום', signed: 'חתמו', light: 'אור', lit: 'הדליק', off: 'כבוי', dark: 'חשוך', street: 'רחוב', oven: 'תנור', back: 'בחזרה, גב', time: 'שעה', by: 'עד', 'o\'clock': 'השעה', apiece: 'כל אחד', partner: 'שותף', dear: 'יקר', once: 'פעם אחת', twice: 'פעמיים', fee: 'תשלום נוסף',
    mrs: 'גברת', mr: 'מר', gold: 'גולד', ben: 'בן', sam: 'סם', dan: 'דן', finn: 'פין', monday: 'יום שני', table: 'שולחן', made: 'עשוי', make: 'לעשות', makes: 'עושה', wood: 'עץ', free: 'חינם, פנוי', own: 'של עצמו', men: 'אנשים', job: 'עבודה', watch: 'להסתכל', watched: 'הסתכלתי', mine: 'שלי', yours: 'שלך', ours: 'שלנו', none: 'אף אחד', rather: 'מעדיף', since: 'מאז', until: 'עד', although: 'למרות ש', except: 'חוץ מ', nowhere: 'בשום מקום', somebody: 'מישהו', someone: 'מישהו', anyone: 'מישהו', nobody: 'אף אחד', everybody: 'כולם', everyone: 'כולם', everything: 'הכול', nothing: 'שום דבר', something: 'משהו', myself: 'בעצמי', himself: 'בעצמו', perhaps: 'אולי', may: 'יכול', might: 'אולי', must: 'חייב', lowest: 'הנמוך ביותר', best: 'הטוב ביותר', else: 'אחר', used: 'נהג', still: 'עדיין', latest: 'לכל המאוחר',
    a: 'אחד, כלשהו', an: 'אחד, כלשהו', am: 'צורה של הפועל להיות. בדרך כלל לא מתרגמים אותה', be: 'להיות', been: 'היה', has: 'יש לו', will: 'מציין עתיד', would: 'היה רוצה', seen: 'ראיתי', done: 'עשה', eaten: 'אכלו', written: 'כתב', out: 'החוצה', as: 'כמו', lot: 'הרבה', cannot: 'לא יכול', hi: 'היי', workshop: 'בית מלאכה', worry: 'לדאוג', joy: 'שמחה', belong: 'להיות שייך', english: 'אנגלית', dusty: 'מאובק', grandchildren: 'נכדים', neighbour: 'שכן', little: 'קטן, מעט', naturally: 'כמובן',
    rest: 'השאר', break: 'להישבר', course: 'כמובן (of course)', end: 'סוף', single: 'אחד בלבד', turned: 'כיבה (turned off)', right: 'ממש', raining: 'יורד גשם', rains: 'יורד גשם', things: 'דברים', well: 'טוב, היטב. גם: באר', took: 'לקח', fair: 'הוגן', cheapest: 'הזול ביותר', yesterday: 'אתמול',
    jacob: 'יעקב', parts: 'חלקים', cards: 'כרטיסים', let: 'לתת, בואו (let us)', readers: 'קוראים', oh: 'אוי', ink: 'דיו', belongs: 'שייך', plenty: 'הרבה, די והותר', present: 'מתנה', whatever: 'מה שלא', printer: 'מדפיס', sail: 'מפרש, להפליג', room: 'מקום, חדר', second: 'שני', locked: 'נעל, נעול', over: 'נגמר, מעל', turn: 'לכבות (turn off)', hotter: 'חם יותר', exam: 'מבחן', shelves: 'מדפים', dough: 'בצק', electric: 'חשמלי', saw: 'ראה, ראיתי, מסור', press: 'בית דפוס', travellers: 'נוסעים', bigger: 'גדול יותר', grocery: 'מכולת', note: 'פתק', notes: 'פתקים', excuse: 'סליחה (excuse me)', care: 'טיפול', given: 'נתן', colour: 'צבע', gone: 'נגמרו', cheer: 'לעודד', lets: 'נותנת', sight: 'ראייה', anywhere: 'באיזשהו מקום', handwriting: 'כתב יד', being: 'להיות', breaks: 'נשבר', hoped: 'קיוויתי', shopping: 'קניות', patient: 'סבלני', dressed: 'לבוש', building: 'בונה',
    leo: 'ליאו', cloth: 'בד', spice: 'תבלין', such: 'כזה', passed: 'עברתי', sounds: 'נשמע', harbours: 'נמלים', rings: 'מצלצל', lock: 'לנעול', hid: 'החביא', waste: 'לבזבז', leaves: 'יוצא', pot: 'סיר, כד', pots: 'סירים, כדים', square: 'כיכר', rose: 'רוז', earned: 'הרווחת'
  };
  return { PEOPLE, DAYS, CHAPTER, ASK, SIGNS, HINTS, GLOSS };
});
