// Moteur automatique local (100% sans API) :
// 1. Génère le script TikTok structuré dans la langue choisie
// 2. Fournit simultanément sa traduction arabe exacte
// 3. Génère des prompts visuels respectueux et adaptés à chaque scène pour l'IA d'image gratuite

window.ScriptEngine = (function () {
  const ARABIC_THEMES = {
    jesus: [
      "هل تعلم أن أكثر من ملياري مسلم يحبون عيسى عليه السلام ويجلّونه بعمق؟",
      "كثيرون يجهلون أن عيسى عليه السلام من أعظم الأنبياء مكانة في الإسلام.",
      "أخبرنا الله في القرآن الكريم أن عيسى وُلد ولادة معجزة وأيّده الله بمعجزات عظيمة بإذنه.",
      "وقد دعا عيسى الناس إلى عبادة الله الواحد الخالق وحده دون شريك.",
      "إن الإسلام لا ينكر عيسى، بل يواصل ويحفظ رسالته الأصلية في السلام والتوحيد الخالص."
    ],
    mary: [
      "هل تعلم أن سورة كاملة في القرآن الكريم تحمل اسم السيدة مريم العذراء؟",
      "لم تُذكر أي امرأة باسمها في القرآن بمثل هذا التكريم والتبجيل كما ذُكرت مريم.",
      "أخبرنا الله في القرآن الكريم أنه اصطفاها وطهرها وفضلها على نساء العالمين.",
      "قصتها تعكس الطهارة والإيمان العميق والمكانة الرفيعة التي يوليها الإسلام لعيسى وأمه."
    ],
    monotheism: [
      "إذا كان الله واحدًا، فلماذا تتنوع المعتقدات اليوم حول العالم؟",
      "من إبراهيم وموسى إلى عيسى ومحمد عليهم السلام، ظل جوهر الرسالة واحدًا لم يتغير.",
      "كل نبي دعا البشرية إلى التوجه مباشرة إلى الخالق الواحد دون أي وساطة.",
      "يذكرنا الله في القرآن الكريم أنه الكامل الغني عن كل شيء، ويستجيب لمن يدعوه بصدق."
    ],
    quran: [
      "كيف بقي كتاب عمره أكثر من 1400 عام محفوظًا حرفًا بحرف دون أي تغيير؟",
      "ملايين البشر حول العالم يحفظون القرآن الكريم كاملًا عن ظهر قلب منذ الصغر.",
      "عندما يقرأ الإنسان القرآن لأول مرة بعقل منفتح، يلامس قلبه وضوحه واتساقه.",
      "أخبرنا الله في القرآن الكريم أن هذه الرسالة الخاتمة محفوظة هدايةً عالمية لكل البشر."
    ],
    justice: [
      "هل من العدل أن يتحمل إنسان ذنب إنسان آخر؟",
      "في الإسلام، يعلمنا الله أن كل نفس مسؤولة عن عملها فقط ولا تزر وازرة وزر أخرى.",
      "لا توجد حواجز أو وسطاء بينك وبين خالقك، فباب التوبة والرحمة مفتوح دائمًا للقلب الصادق.",
      "يجمع الإسلام بين الإيمان القلبي والعمل الصالح لبناء حياة مليئة بالمعنى والسكينة."
    ],
    converts: [
      "لماذا يقرأ آلاف الأشخاص، بمن فيهم باحثون ورجال دين، القرآن ثم يعتنقون الإسلام؟",
      "كثير منهم بدأ بسؤال بسيط عن معنى الحياة وحقيقة الخالق.",
      "عند قراءة المصادر الأصلية بعقل منفتح، يجدون عقيدة واضحة ومنطقية تمنح القلب طمأنينة.",
      "وماذا ستكتشف أنت لو فتحت القرآن الكريم ولو لمرة واحدة دون أحكام مسبقة؟"
    ]
  };
  const ARABIC_CLOSING = "تابعني وتواصل معي في الرسائل لمعرفة المزيد حول دين الإسلام.";

  const LANG_PACKS = {
    "Français": {
      hookBadge: "✨ Vérité méconnue",
      cta: "📩 Suivez-moi et écrivez-moi en privé pour découvrir l'Islam",
      themes: {
        jesus: [
          "Saviez-vous que plus de deux milliards de musulmans aiment et honorent Jésus ?",
          "Beaucoup ignorent que Jésus est l'un des prophètes les plus respectés en Islam.",
          "Dieu nous informe dans le Coran que Jésus est né miraculeusement et a accompli de grands miracles par Sa permission.",
          "Jésus lui-même appelait les gens à adorer le Dieu unique, le Créateur de l'univers.",
          "L'Islam ne rejette pas Jésus : il prolonge et préserve son message originel de paix et de monothéisme pur."
        ],
        mary: [
          "Saviez-vous qu'un chapitre entier du Coran porte le nom de la Vierge Marie ?",
          "Dans le Coran, aucune autre femme n'est citée par son nom avec autant d'honneur que Marie.",
          "Dieu nous informe dans le Coran qu'Il l'a choisie, purifiée et élevée au-dessus de toutes les femmes du monde.",
          "Son histoire rappelle la pureté, la foi absolue et le respect profond que l'Islam porte à la famille de Jésus."
        ],
        monotheism: [
          "Si Dieu est Unique, pourquoi existe-t-il autant de croyances différentes aujourd'hui ?",
          "Depuis Abraham et Moïse jusqu'à Jésus et Muhammad, le cœur du message n'a jamais changé.",
          "Chaque prophète a appelé l'humanité à se tourner directement vers le Créateur unique, sans intermédiaire.",
          "Dans le Coran, Dieu nous rappelle qu'Il est Parfait, autosuffisant, et qu'Il écoute quiconque L'invoque sincèrement."
        ],
        quran: [
          "Comment un livre vieux de plus de 1400 ans est-il resté intact lettre pour lettre ?",
          "Des millions de personnes à travers le monde le mémorisent entièrement dès l'enfance.",
          "Lorsque quelqu'un lit le Coran pour la première fois sans préjugés, sa clarté et sa cohérence bouleversent le cœur.",
          "Dieu nous informe dans le Coran que cette dernière révélation est une guidance universelle préservée pour toute l'humanité."
        ],
        justice: [
          "Est-il juste qu'une personne porte la faute d'une autre ?",
          "En Islam, Dieu nous enseigne que chaque âme est responsable uniquement de ses propres actes.",
          "Il n'y a aucune barrière ni intermédiaire entre vous et votre Créateur : le pardon est toujours accessible par un repentir sincère.",
          "L'Islam unit la foi du cœur et les bonnes actions pour bâtir une vie pleine de sens et de paix intérieure."
        ],
        converts: [
          "Pourquoi des milliers de personnes, y compris des chercheurs et des prêtres, lisent-ils le Coran et embrassent l'Islam ?",
          "Beaucoup ont commencé par une simple question sur le sens de la vie et la véritable nature de Dieu.",
          "En lisant les sources originales avec un esprit ouvert, ils découvrent une foi rationnelle, claire et apaisante.",
          "Et vous, que découvririez-vous si vous ouvriez le Coran ne serait-ce qu'une fois sans préjugés ?"
        ]
      },
      closing: "Suivez-moi et envoyez-moi un message dès aujourd'hui pour en savoir plus sur l'Islam."
    },

    "Anglais": {
      hookBadge: "✨ Surprising Truth",
      cta: "📩 Follow & DM me to learn more about Islam",
      themes: {
        jesus: [
          "Wait — did you know over two billion Muslims deeply love and honor Jesus?",
          "Most people are shocked to learn you cannot even be a Muslim without believing in Jesus.",
          "In the Quran, God tells us about the miraculous birth of Jesus and his mighty miracles by God's permission.",
          "Jesus himself called humanity to worship the One True Creator alone, without any partners.",
          "Islam continues and preserves the exact pure message taught by Abraham, Moses, and Jesus."
        ],
        mary: [
          "Did you know an entire chapter of the Quran is named after the Virgin Mary?",
          "No other woman is mentioned by name more honorably in the Quran than Mary.",
          "God informs us in the Quran that He chose her, purified her, and honored her above all women of the worlds.",
          "Her story shows the deep respect and reverence Islam holds for Mary and Jesus."
        ],
        monotheism: [
          "If God is One, why did all the prophets share the exact same core message?",
          "From Abraham and Moses to Jesus and Muhammad, every messenger called people to worship God alone.",
          "In the Quran, God tells us He is the Perfect Creator who needs no partner and hears every sincere prayer directly.",
          "Pure monotheism frees the human heart from worshipping anything created."
        ],
        quran: [
          "How has a book over 1,400 years old remained preserved word for word without a single change?",
          "Millions of people worldwide have memorized every single word of the Quran by heart.",
          "When people read the Quran for the first time with an open mind, its clarity and depth transform their perspective.",
          "God informs us in the Quran that this final message was preserved as a universal guide for all mankind."
        ],
        justice: [
          "Would a just God ever punish an innocent person for someone else's sin?",
          "In Islam, God tells us no soul ever carries the burden of another.",
          "You need no middleman to speak to God — direct forgiveness and mercy are always open to a sincere heart.",
          "Islam brings together pure belief and righteous action for true inner peace."
        ],
        converts: [
          "Why are thousands of people, including clergy and scholars, embracing Islam every year?",
          "Most of them simply started by reading the Quran for themselves with an open mind.",
          "Instead of stereotypes, they found clear answers to life's biggest questions: Who created us, and why are we here?",
          "What would happen if you explored the final message of God without preconceptions?"
        ]
      },
      closing: "Follow me and send a message today if you want to learn more about Islam."
    },

    "Espagnol": {
      hookBadge: "✨ Verdad Sorprendente",
      cta: "📩 Sígueme y escríbeme para conocer más sobre el Islam",
      themes: {
        jesus: [
          "¿Sabías que más de dos mil millones de musulmanes aman y honran profundamente a Jesús?",
          "Mucha gente se sorprende al descubrir que en el Islam es obligatorio creer en Jesús.",
          "En el Corán, Dios nos informa sobre su nacimiento milagroso y su noble misión como mensajero.",
          "Jesús invitó a la humanidad a adorar únicamente al Creador del universo.",
          "El Islam es la continuación natural del mismo mensaje puro de Abraham, Moisés y Jesús."
        ],
        mary: [
          "¿Sabías que todo un capítulo del Corán lleva el nombre de la Virgen María?",
          "En el Corán, Dios nos informa que la eligió, la purificó y la honró por encima de todas las mujeres.",
          "Su ejemplo de fe y pureza ocupa un lugar extraordinario en el corazón de cada musulmán."
        ],
        monotheism: [
          "Si Dios es Uno, ¿cuál fue el mensaje común de todos los profetas?",
          "Todos invitaron a adorar directamente al Creador único, sin intermediarios.",
          "En el Corán, Dios nos recuerda Su perfección y justicia infinita hacia toda la humanidad."
        ],
        quran: [
          "¿Cómo se ha conservado el Corán intacto letra por letra durante más de 1400 años?",
          "Millones de personas lo memorizan por completo, preservándolo generación tras generación.",
          "Quienes lo leen por primera vez sin prejuicios quedan asombrados por su claridad y paz."
        ],
        justice: [
          "En el Islam, Dios nos enseña que nadie carga con la culpa de otra persona.",
          "Existe una conexión directa entre tú y tu Creador, sin barreras ni intermediarios.",
          "La fe verdadera une la convicción del corazón con las buenas obras."
        ],
        converts: [
          "¿Por qué miles de personas abrazan el Islam cada año tras estudiar el Corán?",
          "Al dejar atrás los prejuicios, encuentran respuestas claras al propósito de la vida.",
          "¿Qué descubrirías si leyeras el Corán con la mente abierta?"
        ]
      },
      closing: "Sígueme y envíame un mensaje para descubrir mucho más sobre el Islam."
    },

    "Mandarin (chinois)": {
      hookBadge: "✨ 令人惊讶的真相",
      cta: "📩 关注我并私信了解更多关于伊斯兰教的信息",
      themes: {
        jesus: [
          "你知道全球超过二十亿穆斯林深深敬爱耶稣吗？",
          "很多人不知道，在伊斯兰教中，信仰并尊重耶稣是信仰的基本原则之一。",
          "真主在《古兰经》中告诉我们，耶稣是伟大的先知，他呼吁世人只崇拜独一的造物主。",
          "伊斯兰教延续了亚伯拉罕、摩西和耶稣一脉相承的纯净真理。"
        ],
        mary: [
          "你知道《古兰经》中有一整章是以圣母玛利亚命名的吗？",
          "真主在《古兰经》中告诉我们，玛利亚被拣选并受到至高的尊崇。",
          "她的纯洁与坚定信仰深受每一位穆斯林的敬仰。"
        ],
        monotheism: [
          "人类天生倾向于相信有一位至高无上的造物主。",
          "从古至今，所有先知传达的核心信息都是相同的：直接向独一的造物主祈祷。",
          "在伊斯兰教中，人与造物主之间没有任何中间障碍。"
        ],
        quran: [
          "一本书如何能在超过1400年的历史中一字不差地完整保存下来？",
          "全世界有数百万人能够完整背诵整部《古兰经》。",
          "当你放下成见第一次阅读《古兰经》时，你会发现它清晰地回答了生命的意义。"
        ],
        justice: [
          "真主在《古兰经》中教导我们：每个人只为自己的行为负责，没有人背负他人的罪过。",
          "真正的信仰将内心的信念与日常的善行结合在一起，带来内心的平静。"
        ],
        converts: [
          "为什么每年有成千上万的人在阅读《古兰经》后选择伊斯兰教？",
          "因为他们带着开放的心态找到了人生终极问题的清晰答案。"
        ]
      },
      closing: "关注我并给我发私信，一起以理性和开放的心态了解伊斯兰教。"
    },

    "Hindi": {
      hookBadge: "✨ अनजाना सच",
      cta: "📩 इस्लाम के बारे में और जानने के लिए मुझे फॉलो और मैसेज करें",
      themes: {
        jesus: [
          "क्या आप जानते हैं कि दुनिया भर में दो अरब से ज़्यादा मुसलमान ईसा (यीशु) से गहरा प्रेम और सम्मान रखते हैं?",
          "क़ुरआन में ईश्वर हमें बताता है कि ईसा एक महान पैगंबर थे जिन्होंने एक ही ईश्वर की इबादत का संदेश दिया।",
          "इस्लाम पिछले सभी पैगंबरों के सच्चे संदेश को आगे बढ़ाता है।"
        ],
        mary: [
          "क्या आप जानते हैं कि क़ुरआन में एक पूरा अध्याय मरियम (मदर मैरी) के नाम पर है?",
          "ईश्वर ने क़ुरआन में बताया है कि उन्हें दुनिया की सभी स्त्रियों में विशेष सम्मान दिया गया।"
        ],
        monotheism: [
          "जब ईश्वर एक है, तो सभी पैगंबरों का संदेश भी एक ही रहा है।",
          "इस्लाम सिखाता है कि इंसान और उसके रचने वाले के बीच कोई मध्यस्थ नहीं है।",
          "हर इंसान सीधे अपने सृष्टिकर्ता से जुड़ सकता है।"
        ],
        quran: [
          "1400 से अधिक वर्षों से क़ुरआन एक-एक अक्षर तक सुरक्षित कैसे रहा?",
          "दुनिया भर में लाखों लोगों को पूरा क़ुरआन कंठस्थ याद है।",
          "जब कोई बिना किसी पूर्वाग्रह के इसे पढ़ता है, तो जीवन के बड़े सवालों का स्पष्ट उत्तर मिलता है।"
        ],
        justice: [
          "क़ुरआन हमें सिखाता है कि कोई भी व्यक्ति दूसरे के पाप का बोझ नहीं उठाता।",
          "सच्चा विश्वास अच्छे कर्म और न्याय के साथ जुड़ा होता है।"
        ],
        converts: [
          "क्यों हर साल हज़ारों लोग क़ुरआन का अध्ययन करने के बाद इस्लाम को अपनाते हैं?",
          "क्योंकि उन्हें इसमें जीवन का उद्देश्य और मन की सच्ची शांति मिलती है।"
        ]
      },
      closing: "इस्लाम को करीब से जानने के लिए मुझे फॉलो करें और संदेश भेजें।"
    },

    "Russe": {
      hookBadge: "✨ Удивительная правда",
      cta: "📩 Подпишитесь и напишите мне, чтобы узнать больше об Исламе",
      themes: {
        jesus: [
          "Знали ли вы, что более двух миллиардов мусульман глубоко любят и почитают Иисуса?",
          "В Коране Бог сообщает нам о его чудесном рождении и великой миссии пророка.",
          "Иисус призывал людей поклоняться Единому Творцу без посредников.",
          "Ислам продолжает чистое послание Авраама, Моисея и Иисуса."
        ],
        mary: [
          "Знали ли вы, что целая глава в Коране названа в честь Девы Марии?",
          "Бог сообщает нам в Коране, что Он избрал её и возвысил над всеми женщинами миров."
        ],
        monotheism: [
          "Если Творец один, каково было общее послание всех пророков?",
          "Каждый пророк призывал к прямой связи с Единым Богом.",
          "В Исламе нет преград или посредников между человеком и его Создателем."
        ],
        quran: [
          "Как книга возрастом более 1400 лет сохранилась дословно без единого изменения?",
          "Миллионы людей во всём мире знают весь Коран наизусть.",
          "Читая его с открытым сердцем, человек находит ясные ответы на главные вопросы жизни."
        ],
        justice: [
          "В Коране Бог говорит нам, что никто не несёт бремя чужого греха.",
          "Истинная вера объединяет убеждённость сердца и добрые дела."
        ],
        converts: [
          "Почему тысячи людей во всём мире принимают Ислам после чтения Корана?",
          "Потому что они открывают для себя логичное, чистое и умиротворяющее послание."
        ]
      },
      closing: "Подпишитесь и напишите мне в личные сообщения, чтобы узнать больше об Исламе."
    },

    "Portugais": {
      hookBadge: "✨ Verdade Surpreendente",
      cta: "📩 Siga-me e envie uma mensagem para conhecer mais sobre o Islã",
      themes: {
        jesus: [
          "Você sabia que mais de dois bilhões de muçulmanos amam e honram profundamente Jesus?",
          "No Alcorão, Deus nos informa sobre o nascimento milagroso de Jesus e sua nobre missão.",
          "Jesus chamava a humanidade para adorar somente ao Criador Único.",
          "O Islã preserva e dá continuidade à mesma mensagem pura de Abraão, Moisés e Jesus."
        ],
        mary: [
          "Você sabia que um capítulo inteiro do Alcorão leva o nome da Virgem Maria?",
          "Deus nos informa no Alcorão que Ele a escolheu e a honrou acima de todas as mulheres."
        ],
        monotheism: [
          "Se Deus é Único, qual foi a mensagem central de todos os profetas?",
          "Todos ensinaram a conexão direta com o Criador, sem intermediários.",
          "O coração humano encontra paz quando adora apenas Aquele que o criou."
        ],
        quran: [
          "Como um livro de mais de 1.400 anos permaneceu intacto palavra por palavra?",
          "Milhões de pessoas no mundo inteiro memorizam o Alcorão completo.",
          "Quem o lê pela primeira vez sem preconceitos descobre clareza, lógica e paz."
        ],
        justice: [
          "No Islã, Deus ensina que ninguém carrega o pecado de outra pessoa.",
          "A fé verdadeira une crença sincera e boas ações no dia a dia."
        ],
        converts: [
          "Por que milhares de pessoas abraçam o Islã todos os anos após ler o Alcorão?",
          "Porque encontram respostas claras para as maiores perguntas da vida."
        ]
      },
      closing: "Siga-me e mande uma mensagem hoje para descobrir mais sobre o Islã."
    },

    "Japonais": {
      hookBadge: "✨ 知られざる真実",
      cta: "📩 フォローしてDMでイスラム教についてもっと知ろう",
      themes: {
        jesus: [
          "世界中の20億人以上のムスリムが、イエスを深く愛し尊敬していることをご存知ですか？",
          "クルアーンの中で、神はイエスの奇跡的な誕生と偉大な預言者としての使命を教えています。",
          "イスラム教はアブラハム、モーセ、イエスへと続く純粋な教えの延長線上にあります。"
        ],
        mary: [
          "クルアーンには、処女マリアの名を冠した章が丸ごと一つあることをご存知ですか？",
          "彼女の純粋さと信仰は、イスラム教の中で深く敬われています。"
        ],
        monotheism: [
          "なぜ人は自然な心（フィトラ）として、唯一の創造主を求めるのでしょうか？",
          "イスラム教では、人と神の間に仲介者は必要ありません。",
          "いつでも直接、創造主に祈り、心の平安を得ることができます。"
        ],
        quran: [
          "1400年以上前の書物が、なぜ一文字も変わらずに今日まで保たれているのでしょうか？",
          "世界中の何百万人もの人々がクルアーンの全文を暗記しています。",
          "先入観なしに開けば、人生の意味への明確な答えが見つかります。"
        ],
        justice: [
          "イスラム教では、誰も他人の罪を背負うことはないと教えられています。",
          "真の信仰は、心の誠実さと日々の善い行いを結びつけます。"
        ],
        converts: [
          "毎年何千人もの人々が、クルアーンを読んでイスラム教を選ぶのはなぜでしょうか？",
          "人生の根本的な問いに対する、理性的で温かい答えに出会うからです。"
        ]
      },
      closing: "ぜひフォローしてメッセージを送ってください。一緒に真理を探求しましょう。"
    },

    "Allemand": {
      hookBadge: "✨ Überraschende Wahrheit",
      cta: "📩 Folge mir und schreib mir für mehr Infos über den Islam",
      themes: {
        jesus: [
          "Wusstest du, dass über zwei Milliarden Muslime Jesus zutiefst lieben und ehren?",
          "Im Koran informiert uns Gott über die wundersame Geburt Jesu und seine Aufgabe als Prophet.",
          "Jesus rief die Menschen dazu auf, allein den einen Schöpfer anzubeten.",
          "Der Islam führt genau diese reine Botschaft von Abraham, Moses und Jesus fort."
        ],
        mary: [
          "Wusstest du, dass ein ganzes Kapitel im Koran nach der Jungfrau Maria benannt ist?",
          "Gott teilt uns im Koran mit, dass Er sie über alle Frauen der Welten geehrt hat."
        ],
        monotheism: [
          "Wenn Gott Einer ist, was war dann die gemeinsame Botschaft aller Propheten?",
          "Im Islam gibt es keinen Vermittler zwischen dem Menschen und seinem Schöpfer.",
          "Jeder Mensch kann sich direkt an Gott wenden."
        ],
        quran: [
          "Wie konnte ein über 1400 Jahre altes Buch Wort für Wort unverändert erhalten bleiben?",
          "Millionen Menschen weltweit kennen den gesamten Koran auswendig.",
          "Wer ihn ohne Vorurteile liest, entdeckt Klarheit und Antworten auf die großen Fragen des Lebens."
        ],
        justice: [
          "Im Islam trägt keine Seele die Schuld einer anderen Person.",
          "Echter Glaube verbindet innere Überzeugung mit guten Taten."
        ],
        converts: [
          "Warum nehmen jedes Jahr tausende Menschen den Islam an, nachdem sie den Koran gelesen haben?",
          "Weil sie eine klare, logische und friedvolle Antwort auf den Sinn des Lebens finden."
        ]
      },
      closing: "Folge mir und schreib mir gerne eine Nachricht, um mehr über den Islam zu erfahren."
    },

    "Coréen": {
      hookBadge: "✨ 놀라운 진실",
      cta: "📩 팔로우하고 메시지로 이슬람에 대해 더 알아보세요",
      themes: {
        jesus: [
          "전 세계 20억 명 이상의 무슬림이 예수를 깊이 사랑하고 존경한다는 사실을 아셨나요?",
          "꾸란에서 하나님은 예수의 기적적인 탄생과 위대한 선지자로서의 사명을 말씀하십니다.",
          "이슬람은 아브라함, 모세, 예수로 이어진 순수한 가르침의 연속입니다."
        ],
        mary: [
          "꾸란에는 성모 마리아의 이름을 딴 장이 통째로 있다는 사실을 아셨나요?",
          "그녀의 순수함과 믿음은 모든 무슬림에게 깊은 존경을 받습니다."
        ],
        monotheism: [
          "하나님이 한 분이시라면, 모든 선지자가 전한 공통된 메시지는 무엇일까요?",
          "이슬람에서는 사람과 창조주 사이에 어떤 중개자도 필요하지 않습니다.",
          "누구나 직접 창조주께 기도하고 마음의 평화를 찾을 수 있습니다."
        ],
        quran: [
          "1400년이 넘은 책이 어떻게 한 글자도 바뀌지 않고 그대로 보존되었을까요?",
          "전 세계 수많은 사람들이 꾸란 전체를 암기하여 대대로 전해왔습니다.",
          "편견 없이 처음 읽어보면 삶의 의미에 대한 명확한 답을 발견하게 됩니다."
        ],
        justice: [
          "이슬람에서 하나님은 누구도 다른 사람의 죄를 대신 짊어지지 않는다고 가르치십니다.",
          "진정한 믿음은 마음의 신념과 선한 행동을 함께 이룹니다."
        ],
        converts: [
          "왜 매년 수많은 사람들이 꾸란을 공부한 뒤 이슬람을 선택할까요?",
          "삶의 근본적인 질문에 대한 명쾌하고 평화로운 답을 찾기 때문입니다."
        ]
      },
      closing: "팔로우하시고 메시지를 보내주시면 이슬람에 대해 친절히 안내해 드리겠습니다."
    }
  };

  // Contraintes strictes : aucun être humain, aucun animal, aucun oiseau, aucune musique
  const NO_CREATURES_CONSTRAINT =
    "strictly no humans, no people, no person, no faces, no hands, no human silhouettes, no animals, no birds, no wildlife, no living creatures, unoccupied serene architecture and nature scenery only";
  const NO_MUSIC_CONSTRAINT = "silent visual, no background music, no musical instruments";
  const NEGATIVE_PROMPT =
    "humans, people, person, man, woman, child, crowd, face, body, hands, human silhouette, animals, birds, dove, eagle, cat, horse, fish, insects, wildlife, living creatures, background music, musical instruments, text, watermark, logo";

  // Prompts visuels cinématiques (9:16, sans humains, sans animaux, sans oiseaux) par catégorie & index de scène
  const SCENE_VISUAL_PROMPTS = {
    jesus: [
      "Ancient serene Jerusalem stone courtyard bathed in warm golden dawn sunlight, dramatic rays of light, cinematic vertical 9:16 photography, peaceful spiritual mood, no text",
      "Historic olive trees on rolling hills under a glowing twilight sky, soft golden atmosphere, peaceful contemplative scenery, vertical 9:16",
      "Warm sunlight streaming through ornate stone arches into a tranquil sanctuary, dust motes floating in golden light, vertical 9:16 cinematic",
      "Vast starry night sky over calm desert mountains, peaceful spiritual wonder, deep blue and gold tones, vertical 9:16",
      "Open ancient illuminated manuscript resting beside warm lantern light, serene scholarly atmosphere, vertical 9:16"
    ],
    mary: [
      "Pure white lilies blooming in soft morning light beside tranquil stone arches, gentle golden glow, peaceful vertical 9:16 photography",
      "Sunlight filtering through stained mosaic glass in a quiet historic courtyard, warm ethereal atmosphere, vertical 9:16",
      "Calm misty dawn over serene hills and cypress trees, peaceful spiritual reflection, golden hour vertical 9:16",
      "Warm glowing lantern in a serene traditional arched alcove at twilight, peaceful atmosphere, vertical 9:16"
    ],
    monotheism: [
      "Breathtaking Milky Way galaxy arching over calm desert dunes at night, awe-inspiring creation, deep indigo and gold, vertical 9:16",
      "Golden sunrise breaking over majestic mountain peaks above soft clouds, hopeful spiritual light, vertical 9:16",
      "Tranquil ocean horizon reflecting warm sunset light, peaceful solitude and reflection, vertical 9:16",
      "Sunbeams shining through ancient mosque courtyard arches onto geometric stone tiles, serene atmosphere, vertical 9:16"
    ],
    quran: [
      "Close-up of an open illuminated Arabic calligraphy book on a carved wooden stand bathed in warm golden sunbeams, cinematic vertical 9:16, no unreadable modern text",
      "Grand historic library filled with ancient leather-bound manuscripts and warm lantern light, peaceful wisdom atmosphere, vertical 9:16",
      "Golden hour sunlight illuminating intricate Islamic geometric marble arches, serene architectural beauty, vertical 9:16",
      "Calm glowing crescent moon over peaceful horizon at dusk, deep blue and warm gold palette, vertical 9:16"
    ],
    justice: [
      "Balanced golden sunlight shining through tall symmetrical arches casting clean geometric shadows, harmony and peace, vertical 9:16",
      "Clear calm mountain lake reflecting snow-capped peaks and blue sky, purity and clarity, vertical 9:16",
      "Open doorway leading from dark shadow into a warm sunlit garden courtyard, hope and renewal, vertical 9:16",
      "Gentle lantern glowing on a quiet stone terrace at dawn, tranquil spiritual atmosphere, vertical 9:16"
    ],
    converts: [
      "Sunlit ancient stone library desk with an open historic manuscript and warm brass lantern beside a tall arched window, contemplation and discovery, vertical 9:16",
      "Warm morning light opening across a quiet path through misty cypress trees, journey of truth, vertical 9:16",
      "Open historic book resting on a warm wooden desk beside soft golden morning window light, vertical 9:16",
      "Radiant sunset sky reflected in calm desert oasis water surrounded by palm trees, peace, vertical 9:16"
    ]
  };

  function detectTopicCategory(sujet) {
    const s = (sujet || "").toLowerCase();
    if (s.includes("مريم") || s.includes("العذراء") || s.includes("mary")) return "mary";
    // "converts" AVANT "jesus" : "المسيحيين" contient "المسيح" et faussait la détection
    if (/(يعتنق|قساوسة|المسلمين الجدد|ينتشر|يقرأ آلاف|convert|priest)/.test(s)) return "converts";
    if (/(عيسى|عيسي|jesus|الثالوث|المسيح)/.test(s)) return "jesus";
    if (/(القرآن|الكتاب المقدس|حفظ|المخطوطات|التحدي)/.test(s)) return "quran";
    if (/(العدل|ذنب|الخلاص|العمل|وساطة)/.test(s)) return "justice";
    return "monotheism";
  }

  const STRUCTURE_OPENERS = {
    "Français": {
      myth: "Beaucoup pensent une chose à ce sujet, mais la réalité est tout autre.",
      whatif: "Et si ce que vous pensiez savoir depuis toujours était incomplet ?",
      confession: "Pendant longtemps, j'entendais la même idée reçue — jusqu'au jour où j'ai vérifié par moi-même.",
      comparison: "Comparons deux visions très différentes sur cette question essentielle.",
      problem: "Pourquoi autant de personnes ressentent-elles un vide malgré tout ?",
      before: "Avant de lire les sources originales, tout paraissait flou et contradictoire.",
      countdown: "Voici 3 vérités essentielles à retenir en moins d'une minute.",
      objection: "On entend souvent une objection légitime sur ce sujet — voyons la réponse claire."
    },
    "Anglais": {
      myth: "Many people assume one thing about this, yet the real story is completely different.",
      whatif: "What if everything you heard about this topic was only half the picture?",
      confession: "For years, most people hear the exact same stereotype — until they look closely.",
      comparison: "Let's compare two very different perspectives on this important question.",
      problem: "Why do so many hearts feel restless even when everything seems fine on the surface?",
      before: "Before reading the original sources directly, everything seemed confusing.",
      countdown: "Here are 3 key truths you need to know in under a minute.",
      objection: "People often raise a fair question here — let's look at the clear answer."
    },
    "Espagnol": {
      myth: "Mucha gente cree algo sobre este tema, pero la realidad es muy distinta.",
      whatif: "¿Y si lo que siempre escuchaste fuera solo una parte de la verdad?",
      confession: "Durante mucho tiempo se repite la misma idea, hasta que alguien investiga por sí mismo.",
      comparison: "Comparemos dos visiones muy diferentes sobre esta cuestión fundamental.",
      problem: "¿Por qué tantas personas sienten un vacío interior hoy en día?",
      before: "Antes de leer las fuentes originales, todo parecía confuso.",
      countdown: "Aquí tienes 3 verdades clave que vale la pena descubrir hoy.",
      objection: "Es común escuchar una duda sobre esto; veamos la respuesta clara."
    },
    "Mandarin (chinois)": {
      myth: "很多人对此有一个常见误解，但事实却截然不同。",
      whatif: "如果真相与你以往听到的完全不同，会怎样？",
      confession: "过去许多人只听过片面的说法，直到亲自去了解才发现答案。",
      comparison: "让我们对比一下关于这个问题的两种不同视角。",
      problem: "为什么现代人常常感到内心迷茫？",
      before: "在阅读原始经典之前，一切似乎都模糊不清。",
      countdown: "接下来为你分享3个值得深思的关键事实。",
      objection: "面对常见的疑问，让我们看看清晰而理性的回答。"
    },
    "Hindi": {
      myth: "बहुत से लोग इस बारे में एक गलत धारणा रखते हैं, लेकिन सच्चाई बिल्कुल अलग है।",
      whatif: "क्या हो अगर आपने जो सुना है वह पूरी सच्चाई न हो?",
      confession: "अक्सर लोग बिना जाँचे पुरानी बातों को दोहराते हैं, जब तक वे खुद नहीं पढ़ते।",
      comparison: "आइए इस महत्वपूर्ण विषय पर दो अलग दृष्टिकोणों की तुलना करें।",
      problem: "आज इतने सारे लोग भीतर से बेचैनी क्यों महसूस करते हैं?",
      before: "मूल स्रोत पढ़ने से पहले सब कुछ अस्पष्ट लगता था।",
      countdown: "यहाँ 3 ज़रूरी बातें हैं जिन्हें जानना हर किसी के लिए महत्वपूर्ण है।",
      objection: "इस विषय पर एक आम सवाल उठता है — आइए इसका स्पष्ट उत्तर देखें।"
    },
    "Russe": {
      myth: "Многие привыкли думать об этом иначе, но реальность совершенно другая.",
      whatif: "А что, если то, что вы слышали раньше, — лишь часть правды?",
      confession: "Долгое время люди повторяют один и тот же миф, пока не проверят факты сами.",
      comparison: "Давайте сравним два разных взгляда на этот важный вопрос.",
      problem: "Почему сегодня так много людей ищут настоящий смысл и покой?",
      before: "До знакомства с первоисточниками многое казалось непонятным.",
      countdown: "Вот 3 главных факта, которые стоит узнать прямо сейчас.",
      objection: "На этот счёт часто возникает вопрос — давайте разберём ясный ответ."
    },
    "Portugais": {
      myth: "Muita gente acredita em uma ideia comum sobre isso, mas a realidade é bem diferente.",
      whatif: "E se o que você sempre ouviu sobre esse assunto fosse apenas metade da história?",
      confession: "Por muito tempo repete-se o mesmo mito, até o dia em que se busca a fonte original.",
      comparison: "Vamos comparar duas visões bem diferentes sobre essa questão.",
      problem: "Por que tantas pessoas sentem um vazio interior hoje em dia?",
      before: "Antes de ler as fontes originais, tudo parecia confuso.",
      countdown: "Aqui estão 3 verdades essenciais para descobrir em menos de um minuto.",
      objection: "Uma dúvida comum surge sobre esse tema — veja a resposta clara."
    },
    "Japonais": {
      myth: "多くの人が誤解していますが、実際の真実はまったく異なります。",
      whatif: "もし今まで聞いてきたことが、真実の一部にすぎなかったとしたら？",
      confession: "多くの人は先入観のまま語りますが、原典を調べると景色が一変します。",
      comparison: "この大切なテーマについて、2つの視点を比べてみましょう。",
      problem: "なぜ現代の多くの人が、心の奥に満たされない思いを抱えているのでしょうか？",
      before: "原典を読む前は、すべてが曖昧に見えていました。",
      countdown: "1分でわかる3つの重要なポイントをご紹介します。",
      objection: "よくある疑問に対して、明確な答えを見ていきましょう。"
    },
    "Allemand": {
      myth: "Viele glauben ein verbreitetes Klischee darüber, doch die Wahrheit sieht ganz anders aus.",
      whatif: "Was wäre, wenn das, was man dir erzählt hat, nur die halbe Wahrheit ist?",
      confession: "Lange hört man dieselbe Behauptung – bis man die ursprünglichen Quellen selbst prüft.",
      comparison: "Vergleichen wir zwei ganz unterschiedliche Sichtweisen auf diese Frage.",
      problem: "Warum fühlen sich heute so viele Menschen innerlich unruhig?",
      before: "Bevor man die Originalquellen liest, wirkt vieles unklar.",
      countdown: "Hier sind 3 entscheidende Fakten in weniger als einer Minute.",
      objection: "Oft wird genau dieser Einwand gestellt – hier ist die klare Antwort."
    },
    "Coréen": {
      myth: "많은 사람들이 오해하고 있지만, 실제 진실은 전혀 다릅니다.",
      whatif: "만약 그동안 들어온 이야기가 전체 진실의 일부에 불과하다면 어떨까요?",
      confession: "직접 원전을 확인하기 전까지는 누구나 똑같은 편견을 갖기 쉽습니다.",
      comparison: "이 중요한 질문에 대한 두 가지 관점을 비교해 봅시다.",
      problem: "왜 오늘날 많은 사람들이 마음의 공허함을 느낄까요?",
      before: "원전을 직접 읽기 전에는 모든 것이 모호해 보였습니다.",
      countdown: "1분 안에 핵심만 짚어주는 3가지 진실입니다.",
      objection: "자주 나오는 질문에 대해 명확한 답을 살펴보겠습니다."
    }
  };

  const ARABIC_STRUCT_OPENERS = {
    myth: "يعتقد الكثيرون أمرًا شائعًا حول هذا الموضوع، لكن الحقيقة مختلفة تمامًا.",
    whatif: "ماذا لو كان ما سمعته طوال حياتك مجرد جزء صغير من الحقيقة؟",
    confession: "لفترة طويلة تتكرر نفس الفكرة الخاطئة حتى يقرر الإنسان البحث بنفسه.",
    comparison: "دعنا نقارن بين نظرتين مختلفتين حول هذه القضية الجوهرية.",
    problem: "لماذا يشعر كثير من الناس اليوم بفراغ روحي رغم كل شيء؟",
    before: "قبل قراءة المصادر الأصلية بإنصاف، كانت الصورة تبدو مشوشة.",
    countdown: "إليك 3 حقائق جوهرية تستحق التأمل في أقل من دقيقة.",
    objection: "كثيرًا ما يُطرح هذا التساؤل المهم، وإليك الجواب الواضح."
  };

  function detectStructureArchetype(structure) {
    const combined = `${(structure && structure.title) || ""} ${(structure && structure.flow) || ""}`.toLowerCase();
    if (/(myth|أسطورة|خطأ|خاطئ|اعتقاد)/.test(combined)) return "myth";
    if (/(what if|ماذا لو)/.test(combined)) return "whatif";
    if (/(كنت أعتقد|اعتراف|confess)/.test(combined)) return "confession";
    if (/(vs|مقارنة|الفروق)/.test(combined)) return "comparison";
    if (/(مشكلة|السبب|problem)/.test(combined)) return "problem";
    if (/(قبل|بعد|before|after)/.test(combined)) return "before";
    if (/(3 نقاط|الخطوات|عد تنازلي|countdown|surprise 1)/.test(combined)) return "countdown";
    if (/(اعتراض|objection)/.test(combined)) return "objection";
    return "standard";
  }

  function estimateSpeechSeconds(lines, langue) {
    const arr = Array.isArray(lines) ? lines : String(lines || "").split(/\r?\n+/).filter(Boolean);
    if (arr.length === 0) return 0;
    const joined = arr.join(" ");
    const isCjk = /mandarin|chinois|japonais|coréen|coreen|中文|日本語|한국어/i.test(langue || "");
    const speechSec = isCjk
      ? joined.replace(/\s+/g, "").length / 4.2
      : joined.trim().split(/\s+/).filter(Boolean).length / 2.25;
    const pauseSec = Math.max(0, arr.length - 1) * 0.35;
    return speechSec + pauseSec;
  }

  function generateAutomaticScript({ langue, sujet, publicCible, structure }) {
    const pack = LANG_PACKS[langue] || LANG_PACKS["Français"];
    const category = detectTopicCategory(sujet);
    const linesPool = pack.themes[category] || pack.themes.monotheism;
    const arPool = ARABIC_THEMES[category] || ARABIC_THEMES.monotheism;
    const archetype = detectStructureArchetype(structure);

    const flowSteps = (structure && structure.flow ? structure.flow : "Hook → Value → CTA")
      .split("→")
      .map((x) => x.trim())
      .filter(Boolean);

    const scriptLines = [];
    const arabicLines = [];
    const pushPair = (loc, ar) => {
      if (loc && !scriptLines.includes(loc)) {
        scriptLines.push(loc);
        arabicLines.push(ar || loc);
      }
    };

    // 1. Hook / Ouverture adaptée à la structure
    pushPair(linesPool[0], arPool[0]);

    const openerPack = STRUCTURE_OPENERS[langue] || STRUCTURE_OPENERS["Français"];
    if (archetype !== "standard" && openerPack[archetype]) {
      pushPair(openerPack[archetype], ARABIC_STRUCT_OPENERS[archetype] || arPool[1] || arPool[0]);
    }

    // 2. Corps complet du thème principal
    for (let i = 1; i < linesPool.length; i++) {
      pushPair(linesPool[i], arPool[Math.min(i, arPool.length - 1)]);
    }

    // 3. Approfondissement depuis les autres thèmes complémentaires pour atteindre ≥ 90 secondes même hors-ligne
    const complementaryOrder = ["monotheism", "quran", "justice", "converts", "jesus", "mary"].filter((k) => k !== category);
    for (const key of complementaryOrder) {
      if (estimateSpeechSeconds(scriptLines, langue) >= 94) break;
      const extraLoc = pack.themes[key] || [];
      const extraAr = ARABIC_THEMES[key] || [];
      for (let i = 0; i < extraLoc.length; i++) {
        if (estimateSpeechSeconds(scriptLines, langue) >= 94) break;
        pushPair(extraLoc[i], extraAr[Math.min(i, extraAr.length - 1)]);
      }
    }

    // Ajouter d'autres accroches de structure si encore < 92s
    for (const [k, line] of Object.entries(openerPack)) {
      if (estimateSpeechSeconds(scriptLines, langue) >= 92) break;
      pushPair(line, ARABIC_STRUCT_OPENERS[k] || arPool[0]);
    }

    // 4. CTA / Conclusion
    scriptLines.push(pack.closing);
    arabicLines.push(ARABIC_CLOSING);

    return {
      text: scriptLines.join("\n"),
      arabicText: arabicLines.join("\n"),
      hookBadge: pack.hookBadge,
      ctaText: pack.cta,
      sceneCount: scriptLines.length,
      estimatedSeconds: Math.round(estimateSpeechSeconds(scriptLines, langue)),
      category,
      archetype,
      audience: publicCible,
      flowCount: flowSteps.length
    };
  }

  // Légendes + hashtags TikTok dans les 10 langues (catégorie détectée depuis le sujet)
  const CAPTION_PACK = {
    "Français": {
      jesus: "Pourquoi plus de 2 milliards de musulmans aiment et respectent Jésus ? Regardez jusqu'à la fin.",
      mary: "Un chapitre entier du Coran porte le nom de Marie. Voici pourquoi.",
      monotheism: "Un seul Créateur, un message universel transmis par tous les prophètes.",
      quran: "Comment un livre de plus de 1400 ans est-il resté intact lettre pour lettre ?",
      justice: "En Islam, personne ne porte la faute d'un autre. Un message de justice et de miséricorde.",
      converts: "Pourquoi tant de personnes lisent le Coran et y trouvent la paix intérieure ?"
    },
    "Anglais": {
      jesus: "Why do over 2 billion Muslims deeply love and honor Jesus? Watch till the end.",
      mary: "An entire chapter of the Quran is named after Mary. Here is why.",
      monotheism: "One Creator, one timeless message across all prophets.",
      quran: "How has the Quran remained preserved word for word for over 1,400 years?",
      justice: "In Islam, no soul bears the burden of another. A message of pure justice.",
      converts: "Why are so many people reading the Quran with an open mind today?"
    },
    "Espagnol": {
      jesus: "¿Por qué más de dos mil millones de musulmanes aman y respetan a Jesús? Mira hasta el final.",
      mary: "Un capítulo entero del Corán lleva el nombre de María.",
      monotheism: "Un solo Creador, un mensaje universal para toda la humanidad.",
      quran: "¿Cómo se conservó el Corán intacto durante más de 1400 años?",
      justice: "En el Islam nadie carga con la culpa de otro.",
      converts: "¿Por qué miles de personas descubren el Islam cada año?"
    },
    "Mandarin (chinois)": {
      jesus: "为什么全球超过20亿穆斯林深爱并尊敬耶稣？请看到最后。",
      mary: "《古兰经》中有一整章以玛利亚命名，这是为什么？",
      monotheism: "同一位造物主，所有先知传达的同一个信息。",
      quran: "一本1400多年的书，为何能一字不差地保存至今？",
      justice: "在伊斯兰教中，没有人需要背负他人的罪过。这是关于公正与慈悲的信息。",
      converts: "为什么越来越多的人读完《古兰经》后找到了内心的平静？"
    },
    "Hindi": {
      jesus: "दुनिया के 2 अरब से ज़्यादा मुसलमान ईसा (यीशु) से प्रेम और उनका सम्मान क्यों करते हैं? अंत तक देखें।",
      mary: "क़ुरआन का एक पूरा अध्याय मरियम के नाम पर क्यों है?",
      monotheism: "एक ही सृष्टिकर्ता, सभी पैगंबरों का एक ही संदेश।",
      quran: "1400 साल पुरानी किताब आज भी शब्द-दर-शब्द सुरक्षित कैसे है?",
      justice: "इस्लाम में कोई किसी दूसरे के पाप का बोझ नहीं उठाता। न्याय और दया का संदेश।",
      converts: "क़ुरआन पढ़कर इतने लोगों को मन की शांति क्यों मिलती है?"
    },
    "Russe": {
      jesus: "Почему более двух миллиардов мусульман любят и почитают Иисуса? Смотрите до конца.",
      mary: "Целая глава Корана названа в честь Марии. Почему?",
      monotheism: "Один Создатель — одно послание всех пророков.",
      quran: "Как книга возрастом более 1400 лет сохранилась слово в слово?",
      justice: "В Исламе никто не несёт бремя чужого греха. Послание справедливости и милосердия.",
      converts: "Почему столько людей читают Коран и находят душевный покой?"
    },
    "Portugais": {
      jesus: "Por que mais de 2 bilhões de muçulmanos amam e respeitam Jesus? Assista até o final.",
      mary: "Um capítulo inteiro do Alcorão leva o nome de Maria. Veja por quê.",
      monotheism: "Um só Criador, uma mensagem universal de todos os profetas.",
      quran: "Como um livro com mais de 1.400 anos permaneceu intacto palavra por palavra?",
      justice: "No Islã, ninguém carrega o pecado de outra pessoa. Uma mensagem de justiça e misericórdia.",
      converts: "Por que tantas pessoas leem o Alcorão e encontram paz interior?"
    },
    "Japonais": {
      jesus: "なぜ世界20億人以上のムスリムがイエスを愛し尊敬しているのか？最後までご覧ください。",
      mary: "クルアーンにマリアの名を冠した章があるのはなぜ？",
      monotheism: "唯一の創造主、すべての預言者に共通するメッセージ。",
      quran: "1400年以上前の書物が一字一句変わらず保たれているのはなぜ？",
      justice: "イスラムでは誰も他人の罪を背負いません。正義と慈悲のメッセージ。",
      converts: "クルアーンを読んで心の平安を見つける人が増えているのはなぜ？"
    },
    "Allemand": {
      jesus: "Warum lieben und ehren über 2 Milliarden Muslime Jesus? Schau bis zum Ende.",
      mary: "Ein ganzes Kapitel des Korans trägt den Namen Marias. Warum?",
      monotheism: "Ein Schöpfer, eine Botschaft aller Propheten.",
      quran: "Wie blieb ein über 1400 Jahre altes Buch Wort für Wort erhalten?",
      justice: "Im Islam trägt niemand die Schuld eines anderen. Eine Botschaft von Gerechtigkeit und Barmherzigkeit.",
      converts: "Warum lesen so viele Menschen den Koran und finden inneren Frieden?"
    },
    "Coréen": {
      jesus: "전 세계 20억 명 이상의 무슬림이 예수를 사랑하고 존경하는 이유는? 끝까지 보세요.",
      mary: "꾸란에 마리아의 이름을 딴 장이 있는 이유는?",
      monotheism: "한 분의 창조주, 모든 선지자의 같은 메시지.",
      quran: "1400년이 넘은 책이 한 글자도 바뀌지 않고 보존된 비결은?",
      justice: "이슬람에서는 누구도 다른 사람의 죄를 짊어지지 않습니다. 정의와 자비의 메시지.",
      converts: "꾸란을 읽고 마음의 평화를 찾는 사람이 늘어나는 이유는?"
    }
  };

  const HASHTAG_PACK = {
    "Français": {
      base: "#islam #foi #paix #verite #dawah",
      fyp: "#pourtoi #fyp",
      jesus: "#jesus #isa #prophete",
      mary: "#marie #maryam #coran",
      monotheism: "#dieu #createur #monotheisme",
      quran: "#coran #savoir #histoire",
      justice: "#justice #misericorde #sagesse",
      converts: "#decouverte #conversion #sensdelavie"
    },
    "Anglais": {
      base: "#islam #faith #truth #peace #dawah",
      fyp: "#fyp #foryou",
      jesus: "#jesus #prophet #isa",
      mary: "#mary #maryam #quran",
      monotheism: "#onegod #creator #monotheism",
      quran: "#quran #preservation #wisdom",
      justice: "#justice #mercy #purpose",
      converts: "#revert #journey #openmind"
    },
    "Espagnol": {
      base: "#islam #fe #verdad #paz #dawah",
      fyp: "#parati #fyp",
      jesus: "#jesus #profeta #isa",
      mary: "#maria #maryam #coran",
      monotheism: "#dios #creador #monoteismo",
      quran: "#coran #sabiduria #historia",
      justice: "#justicia #misericordia #proposito",
      converts: "#descubrimiento #reflexion #conversion"
    },
    "Mandarin (chinois)": {
      base: "#伊斯兰教 #信仰 #真理 #和平",
      fyp: "#fyp #推荐",
      jesus: "#耶稣 #先知",
      mary: "#玛利亚 #古兰经",
      monotheism: "#造物主 #独一神",
      quran: "#古兰经 #智慧",
      justice: "#公正 #慈悲",
      converts: "#探索 #内心平静"
    },
    "Hindi": {
      base: "#इस्लाम #आस्था #सच #शांति",
      fyp: "#fyp #foryou",
      jesus: "#ईसा #यीशु #पैगंबर",
      mary: "#मरियम #क़ुरआन",
      monotheism: "#एकेश्वर #सृष्टिकर्ता",
      quran: "#क़ुरआन #ज्ञान",
      justice: "#न्याय #दया",
      converts: "#खोज #मनकीशांति"
    },
    "Russe": {
      base: "#ислам #вера #истина #мир",
      fyp: "#рекомендации #fyp",
      jesus: "#иисус #пророк #иса",
      mary: "#мария #марьям #коран",
      monotheism: "#бог #создатель #единобожие",
      quran: "#коран #мудрость",
      justice: "#справедливость #милосердие",
      converts: "#открытие #смыслжизни"
    },
    "Portugais": {
      base: "#islam #fe #verdade #paz #dawah",
      fyp: "#fyp #paravoce",
      jesus: "#jesus #profeta #isa",
      mary: "#maria #maryam #alcorao",
      monotheism: "#deus #criador #monoteismo",
      quran: "#alcorao #sabedoria #historia",
      justice: "#justica #misericordia",
      converts: "#descoberta #reflexao"
    },
    "Japonais": {
      base: "#イスラム #信仰 #真実 #平和",
      fyp: "#fyp #おすすめ",
      jesus: "#イエス #預言者",
      mary: "#マリア #クルアーン",
      monotheism: "#創造主 #唯一神",
      quran: "#クルアーン #知恵",
      justice: "#正義 #慈悲",
      converts: "#発見 #心の平安"
    },
    "Allemand": {
      base: "#islam #glaube #wahrheit #frieden #dawah",
      fyp: "#fyp #fürdich",
      jesus: "#jesus #prophet #isa",
      mary: "#maria #maryam #koran",
      monotheism: "#gott #schöpfer #monotheismus",
      quran: "#koran #weisheit",
      justice: "#gerechtigkeit #barmherzigkeit",
      converts: "#entdeckung #sinndeslebens"
    },
    "Coréen": {
      base: "#이슬람 #믿음 #진실 #평화",
      fyp: "#fyp #추천",
      jesus: "#예수 #선지자",
      mary: "#마리아 #꾸란",
      monotheism: "#창조주 #유일신",
      quran: "#꾸란 #지혜",
      justice: "#정의 #자비",
      converts: "#발견 #마음의평화"
    }
  };

  function generateCaptionAndHashtags({ langue, sujet, category }) {
    const cat = category || detectTopicCategory(sujet);
    const caps = CAPTION_PACK[langue] || CAPTION_PACK["Anglais"];
    const tags = HASHTAG_PACK[langue] || HASHTAG_PACK["Anglais"];
    const caption = caps[cat] || caps.monotheism;
    const all = [tags[cat] || "", tags.base, tags.fyp].join(" ").split(/\s+/).filter(Boolean);
    const hashtags = [...new Set(all)].slice(0, 10).join(" ");
    return {
      caption,
      hashtags,
      fullCaption: `${caption}\n\n${hashtags}`
    };
  }

  function enforceSafeVisualPrompt(prompt, includeNoMusic = false) {
    const clean = (prompt || "").trim();
    const parts = [clean];
    if (!clean.toLowerCase().includes("no humans")) {
      parts.push(NO_CREATURES_CONSTRAINT);
    }
    if (includeNoMusic && !clean.toLowerCase().includes("no background music")) {
      parts.push(NO_MUSIC_CONSTRAINT);
    }
    return parts.filter(Boolean).join(", ");
  }

  function buildSubjectVisualContext(sujet, englishSubject, scenes) {
    const combined = `${sujet || ""} ${englishSubject || ""} ${(scenes || []).join(" ")}`.toLowerCase();
    const category = detectTopicCategory(sujet);
    const bank = SCENE_VISUAL_PROMPTS[category] || SCENE_VISUAL_PROMPTS.monotheism;

    let specificScene = bank[0];
    if (/(qur['’]?an|coran|scripture|manuscript|revelation|verse|surah|preserv|bible|gospel|القرآن|مصحف|وحي|الكتاب|المخطوطات)/.test(combined)) {
      specificScene =
        "Ornate historic wooden stand holding an open illuminated Arabic calligraphy manuscript inside a serene sunlit marble mosque hall, golden rays of dust and light drifting across geometric arches, vertical 9:16";
    } else if (/(mary|virgin|maryam|مريم|العذراء)/.test(combined)) {
      specificScene =
        "Pure white lilies swaying gently in soft golden dawn breeze beside tranquil historic stone arches and sunlit mosaic stained glass courtyard, vertical 9:16";
    } else if (/(jesus|isa|messiah|miracle|عيسى|عيسي|المسيح|معجز)/.test(combined)) {
      specificScene =
        "Ancient sunlit Jerusalem limestone courtyard and tranquil olive grove hills under warm golden dawn rays drifting across timeless stone arches, vertical 9:16";
    } else if (/(prophet|abraham|moses|muhammad|messenger|إبراهيم|موسى|محمد|أنبياء)/.test(combined)) {
      specificScene =
        "Vast golden desert dunes and ancient stone sanctuary arches under a clear twilight sky transitioning to glowing stars, serene timeless spiritual atmosphere, vertical 9:16";
    } else if (/(creator|universe|creation|one god|monotheism|fitrah|خالق|الكون|فطرة|التوحيد|واحد)/.test(combined)) {
      specificScene =
        "Breathtaking cosmic Milky Way night sky over tranquil desert mountains smoothly illuminating into a radiant golden sunrise above calm ocean waves, vertical 9:16";
    } else if (/(justice|sin|soul|forgiv|mercy|repent|العدل|ذنب|توبة|رحمة|العمل)/.test(combined)) {
      specificScene =
        "Warm golden sunlight streaming through tall symmetrical marble arches into a peaceful sunlit garden courtyard with a serene reflecting water fountain, vertical 9:16";
    } else if (/(convert|priest|clergy|read|open mind|discover|truth|يعتنق|قساوسة|المسلمين الجدد|اكتشف)/.test(combined)) {
      specificScene =
        "Quiet sunlit historic library desk with an open antique leather book and warm glowing brass lantern beside a tall arched window looking onto misty cypress hills, vertical 9:16";
    }

    const cleanTopicHint = (englishSubject || "")
      .replace(/[’‘]/g, "'")
      .replace(/[^\w\s,.'-]/g, " ")
      .replace(/\b(human|humans|people|person|man|woman|women|men|child|children|muslim|muslims|christian|christians|priest|priests|clergy|animal|animals|bird|birds)\b/gi, " ")
      .replace(/\s+/g, " ")
      .trim()
      .slice(0, 140);

    return { category, bank, specificScene, cleanTopicHint };
  }

  function buildImagePromptsForScenes(scenes, sujet, mode = "multi", englishSubject = "", maxImages = null) {
    const { bank, specificScene, cleanTopicHint } = buildSubjectVisualContext(sujet, englishSubject, scenes);
    const topicTag = cleanTopicHint ? `, visual atmosphere reflecting the theme: ${cleanTopicHint}` : "";

    if (mode === "single" || mode === "ai_single") {
      return [enforceSafeVisualPrompt(`${specificScene}${topicTag}`, false)];
    }

    const totalScenes = Math.max(1, scenes.length);
    const targetCount = maxImages && Number.isFinite(Number(maxImages)) && Number(maxImages) > 0
      ? Math.min(totalScenes, Math.max(1, Number(maxImages)))
      : totalScenes;

    const chosenIndices = [];
    if (targetCount >= totalScenes) {
      for (let i = 0; i < totalScenes; i++) chosenIndices.push(i);
    } else {
      for (let k = 0; k < targetCount; k++) {
        const idx = Math.min(totalScenes - 1, Math.round((k * (totalScenes - 1)) / Math.max(1, targetCount - 1)));
        if (!chosenIndices.includes(idx)) chosenIndices.push(idx);
      }
      for (let i = 0; chosenIndices.length < targetCount && i < totalScenes; i++) {
        if (!chosenIndices.includes(i)) chosenIndices.push(i);
      }
      chosenIndices.sort((a, b) => a - b);
    }

    return chosenIndices.map((sceneIdx, imgOrder) => {
      const sceneText = scenes[sceneIdx] || "";
      const base = imgOrder === 0 ? specificScene : bank[(imgOrder + sceneIdx) % bank.length];
      const lower = sceneText.toLowerCase();
      if (lower.includes("quran") || lower.includes("coran") || lower.includes("قرآن") || lower.includes("book") || lower.includes("livre")) {
        return enforceSafeVisualPrompt(
          `Illuminated historic Quran calligraphy manuscript in warm golden mosque sunlight${topicTag}, serene vertical 9:16, photorealistic, no watermark`,
          false
        );
      }
      if (lower.includes("follow") || lower.includes("suivez") || lower.includes("message") || lower.includes("dm") || lower.includes("تابع")) {
        return enforceSafeVisualPrompt(
          "Warm glowing golden lantern in an arched courtyard at twilight, welcoming peaceful spiritual atmosphere, vertical 9:16, photorealistic",
          false
        );
      }
      return enforceSafeVisualPrompt(`${base}${imgOrder === 0 ? topicTag : ""}`, false);
    });
  }

  function buildAiVideoPrompt(scenes, sujet, englishSubject = "") {
    const { specificScene, cleanTopicHint } = buildSubjectVisualContext(sujet, englishSubject, scenes);
    const topicTag = cleanTopicHint ? `, symbolic scenery illustrating: ${cleanTopicHint}` : "";
    const motionCue =
      "Slow smooth cinematic camera glide forward, drifting golden light rays, gentle shimmering water reflections, swaying trees and floating light particles, high detail 4K vertical 9:16";
    return {
      prompt: enforceSafeVisualPrompt(`${specificScene}${topicTag}, ${motionCue}`, true),
      negativePrompt: NEGATIVE_PROMPT,
      scenePrompts: buildImagePromptsForScenes(scenes, sujet, "multi", englishSubject)
    };
  }

  return {
    NO_CREATURES_CONSTRAINT,
    NO_MUSIC_CONSTRAINT,
    NEGATIVE_PROMPT,
    estimateSpeechSeconds,
    generateAutomaticScript,
    generateCaptionAndHashtags,
    buildImagePromptsForScenes,
    buildAiVideoPrompt,
    detectTopicCategory
  };
})();
