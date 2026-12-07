// Données extraites de langues&public.txt, sujet.txt, structure.txt et script_video.docx

window.TIKTOK_DATA = {
  langues: [
    {
      id: 1,
      name: "Anglais",
      nativeName: "English",
      bcp47: "en-US",
      flag: "🇬🇧",
      defaultPublic: "Chrétiens, hindous, athées, etc.",
      voices: [
        { id: "en-US-AndrewNeural", label: "Andrew (Homme • US Naturel)" },
        { id: "en-US-AriaNeural", label: "Aria (Femme • US Expressif)" },
        { id: "en-GB-RyanNeural", label: "Ryan (Homme • UK)" }
      ]
    },
    {
      id: 2,
      name: "Mandarin (chinois)",
      nativeName: "中文 (普通话)",
      bcp47: "zh-CN",
      flag: "🇨🇳",
      defaultPublic: "Bouddhistes, athées, religions traditionnelles",
      voices: [
        { id: "zh-CN-YunxiNeural", label: "Yunxi (Homme • Mandarin)" },
        { id: "zh-CN-XiaoxiaoNeural", label: "Xiaoxiao (Femme • Mandarin)" }
      ]
    },
    {
      id: 3,
      name: "Espagnol",
      nativeName: "Español",
      bcp47: "es-ES",
      flag: "🇪🇸",
      defaultPublic: "Principalement chrétiens",
      voices: [
        { id: "es-ES-AlvaroNeural", label: "Álvaro (Homme • Espagne)" },
        { id: "es-ES-ElviraNeural", label: "Elvira (Femme • Espagne)" },
        { id: "es-MX-JorgeNeural", label: "Jorge (Homme • Mexique)" }
      ]
    },
    {
      id: 4,
      name: "Hindi",
      nativeName: "हिन्दी",
      bcp47: "hi-IN",
      flag: "🇮🇳",
      defaultPublic: "Principalement hindous",
      voices: [
        { id: "hi-IN-MadhurNeural", label: "Madhur (Homme • Hindi)" },
        { id: "hi-IN-SwaraNeural", label: "Swara (Femme • Hindi)" }
      ]
    },
    {
      id: 5,
      name: "Russe",
      nativeName: "Русский",
      bcp47: "ru-RU",
      flag: "🇷🇺",
      defaultPublic: "Principalement chrétiens orthodoxes",
      voices: [
        { id: "ru-RU-DmitryNeural", label: "Dmitry (Homme • Russe)" },
        { id: "ru-RU-SvetlanaNeural", label: "Svetlana (Femme • Russe)" }
      ]
    },
    {
      id: 6,
      name: "Portugais",
      nativeName: "Português",
      bcp47: "pt-BR",
      flag: "🇧🇷",
      defaultPublic: "Principalement chrétiens",
      voices: [
        { id: "pt-BR-AntonioNeural", label: "Antônio (Homme • Brésil)" },
        { id: "pt-BR-FranciscaNeural", label: "Francisca (Femme • Brésil)" }
      ]
    },
    {
      id: 7,
      name: "Japonais",
      nativeName: "日本語",
      bcp47: "ja-JP",
      flag: "🇯🇵",
      defaultPublic: "Bouddhistes, shintoïstes, athées",
      voices: [
        { id: "ja-JP-KeitaNeural", label: "Keita (Homme • Japonais)" },
        { id: "ja-JP-NanamiNeural", label: "Nanami (Femme • Japonais)" }
      ]
    },
    {
      id: 8,
      name: "Français",
      nativeName: "Français",
      bcp47: "fr-FR",
      flag: "🇫🇷",
      defaultPublic: "Chrétiens, athées et autres",
      voices: [
        { id: "fr-FR-HenriNeural", label: "Henri (Homme • France)" },
        { id: "fr-FR-DeniseNeural", label: "Denise (Femme • France)" },
        { id: "fr-CA-AntoineNeural", label: "Antoine (Homme • Canada)" }
      ]
    },
    {
      id: 9,
      name: "Allemand",
      nativeName: "Deutsch",
      bcp47: "de-DE",
      flag: "🇩🇪",
      defaultPublic: "Chrétiens et athées",
      voices: [
        { id: "de-DE-ConradNeural", label: "Conrad (Homme • Allemand)" },
        { id: "de-DE-KatjaNeural", label: "Katja (Femme • Allemand)" }
      ]
    },
    {
      id: 10,
      name: "Coréen",
      nativeName: "한국어",
      bcp47: "ko-KR",
      flag: "🇰🇷",
      defaultPublic: "Chrétiens, bouddhistes et athées",
      voices: [
        { id: "ko-KR-InJoonNeural", label: "InJoon (Homme • Coréen)" },
        { id: "ko-KR-SunHiNeural", label: "SunHi (Femme • Coréen)" }
      ]
    }
  ],

  publics: [
    "Chrétiens, hindous, athées, etc.",
    "Bouddhistes, athées, religions traditionnelles",
    "Principalement chrétiens",
    "Principalement hindous",
    "Principalement chrétiens orthodoxes",
    "Bouddhistes, shintoïstes, athées",
    "Chrétiens, athées et autres",
    "Chrétiens et athées",
    "Chrétiens, bouddhistes et athées",
    "Athées et agnostiques",
    "Jeunes curieux de spiritualité (18-35 ans)",
    "Chercheurs de vérité et penseurs rationnels"
  ],

  sujets: [
    "لماذا يؤمن أكثر من ملياري مسلم بعيسى عليه السلام ويحبونه؟",
    "هل المسلمون يحبون عيسي عليه السلام ام لا",
    "هل يحب المسلمين السيده مريم العذراء عليها السلام",
    "إذا كان الله واحدًا... فما الرسالة المشتركة بين جميع الأنبياء؟",
    "لماذا يقرأ آلاف المسيحيين القرآن ثم يعتنقون الإسلام؟",
    "ماذا يقول القرآن عن السيدة مريم ولماذا خصها بسورة كاملة؟",
    "هل كان عيسى يدعو الناس لعبادة نفسه أم لعبادة الله؟",
    "لماذا لم يُحرِّف القرآن رسالة عيسى كما يعتقد المسلمون؟",
    "ما الفرق بين محبة عيسى في الإسلام ومحبة عيسى في العقيدة المسيحية؟",
    "إذا قرأت الإنجيل والقرآن معًا... ما الرسائل التي ستجدها متشابهة؟",
    "لماذا يُعد الإسلام الامتداد الطبيعي لرسالة إبراهيم وموسى وعيسى عليهم السلام؟",
    "ما الذي يكتشفه معظم غير المسلمين عندما يقرأون القرآن لأول مرة",
    "لماذا التوحيد هو رسالة جميع الأنبياء؟",
    "من هو عيسى عليه السلام في الإسلام؟",
    "هل دعا عيسى إلى عبادة نفسه أم إلى عبادة الله؟",
    "هل الله واحد أم ثلاثة؟ ماذا كانت دعوة الأنبياء جميعًا؟",
    "هل الكتاب المقدس الذي بين أيدينا هو نفسه الوحي الأصلي؟",
    "لماذا أرسل الله نبيًا بعد عيسى عليه السلام؟",
    "كيف يثبت القرآن أنه وحي من عند الله؟",
    "لماذا حفظ الله القرآن ولم تُحفظ الكتب السابقة؟",
    "ما هي البشارة بمحمد ﷺ في الكتب السابقة؟",
    "هل الخلاص يكون بالإيمان فقط أم بالإيمان والعمل؟",
    "لماذا لا يحمل الإنسان ذنب غيره؟",
    "لماذا يحتاج البشر إلى الأنبياء أصلًا؟",
    "لماذا الإسلام هو الامتداد الطبيعي لرسالة إبراهيم وموسى وعيسى؟",
    "كيف يكرم الإسلام عيسى ومريم أكثر مما يتوقع كثير من غير المسلمين؟",
    "لماذا لا يعبد المسلمون محمدًا ﷺ؟",
    "من الذي يستحق العبادة؟ النبي أم الله الذي أرسله؟",
    "هل الدين الحقيقي يجب أن يكون عالميًا لكل البشر؟",
    "لماذا تختلف عقيدة المسيحيين الأوائل عن كثير من العقائد التي ظهرت لاحقًا؟",
    "هل العقائد الأساسية تُؤخذ من كلام الأنبياء أم من المجامع الكنسية؟",
    "ما معنى أن يكون الله كاملًا لا يحتاج إلى أحد؟",
    "لماذا لا يقبل الإسلام عبادة أي مخلوق مهما علت منزلته؟",
    "هل يمكن أن تتغير رسالة الله أم أن الذي يتغير هو فهم الناس لها؟",
    "لماذا كان جميع الأنبياء يدعون إلى السجود لله وحده؟",
    "ما الذي يميز القرآن عن أي كتاب ديني آخر؟",
    "ماذا يحدث عندما يقرأ الإنسان القرآن لأول مرة بعقل منفتح؟",
    "لماذا يعتنق آلاف المسيحيين الإسلام كل عام بعد دراسة القرآن؟",
    "هل يمكن الجمع بين محبة عيسى واتباع الإسلام؟",
    "ماذا يعني أن الإسلام هو دين جميع الأنبياء؟",
    "كيف يجيب الإسلام عن أكبر أسئلة الحياة: من خلقنا؟ ولماذا؟ وإلى أين المصير؟",
    "إذا كان الله أرسل الأنبياء جميعًا، فلماذا لا نتبع آخر رسالة منه؟",
    "هل التوحيد هو العقيدة التي دعا إليها جميع الأنبياء؟",
    "من هو عيسى عليه السلام حقًا؟ وما الذي قاله عن نفسه؟",
    "هل دعا عيسى إلى عبادة نفسه أم إلى عبادة الله؟ (تحليل تاريخي)",
    "هل عقيدة الثالوث موجودة بوضوح في كلام عيسى؟",
    "كيف وصل الكتاب المقدس إلى صورته الحالية؟ وتاريخ المخطوطات والاختلافات النصية.",
    "كيف حُفظ القرآن عبر التاريخ مقارنة بالكتب السابقة؟",
    "البشارات بالنبي محمد ﷺ في الكتب السابقة كما يفهمها علماء المسلمين.",
    "السيرة النبوية لمحمد ﷺ: هل يمكن أن يكون مدعي نبوة؟",
    "لماذا بقي القرآن محفوظًا حرفيًا عبر القرون؟",
    "هل الإسلام هو الامتداد الطبيعي لدعوة إبراهيم وموسى وعيسى؟",
    "لماذا لا توجد وساطة بين الإنسان وربه في الإسلام؟",
    "مفهوم العدل الإلهي في الإسلام: لماذا لا يحمل أحد ذنب غيره؟",
    "لماذا يجمع الإسلام بين الإيمان والعمل؟",
    "مكانة مريم عليها السلام في القرآن.",
    "مكانة عيسى عليه السلام في الإسلام.",
    "مفهوم الفطرة: لماذا يميل الإنسان إلى الإيمان بإله واحد؟",
    "لماذا يرفض الإسلام عبادة أي مخلوق؟",
    "هل يمكن أن يكون القرآن من تأليف محمد ﷺ؟",
    "التحدي القرآني بالإتيان بمثله.",
    "تأثير القرآن في غير المسلمين عند قراءته لأول مرة.",
    "لماذا يعتنق قساوسة ورجال دين مسيحيون الإسلام؟",
    "قصص المسلمين الجدد: ما السؤال الذي غيّر حياتهم؟",
    "لماذا ينتشر الإسلام في دول غير إسلامية رغم الصورة السلبية عنه؟",
    "هل يمكن أن يكون جميع الأنبياء قد جاءوا برسالة واحدة؟",
    "ماذا لو قرأت القرآن لأول مرة دون أحكام مسبقة؟"
  ],

  structures: [
    { id: 1, title: "هيكل الفضول الذهبي (Golden Curiosity)", flow: "Hook → Open Loop → Value → Pay-off → CTA" },
    { id: 2, title: "هيكل فجوة الفضول", flow: "هوك → فجوة فضول → 3 حقائق → المفاجأة → CTA" },
    { id: 3, title: "هيكل الصدمة", flow: "هوك → صدمة → تفسير → دليل → CTA" },
    { id: 4, title: "هيكل الاعتقاد الشائع", flow: "هوك → اعتقاد شائع → الحقيقة → الدليل → CTA" },
    { id: 5, title: "هيكل الاكتشاف التدريجي", flow: "هوك → اكتشاف تدريجي → CTA" },
    { id: 6, title: "هيكل الفضول المتدرج", flow: "Hook → Open Loop 1 → معلومة → Open Loop 2 → معلومة → Open Loop 3 → النتيجة" },
    { id: 7, title: "هيكل الدليل الأقوى", flow: "Hook → أقوى دليل → دعم بدليلين → النتيجة" },
    { id: 8, title: "هيكل المفاجأة", flow: "Hook → صدمة → تفسير → دليل → النتيجة → CTA" },
    { id: 9, title: "هيكل كشف الحقيقة", flow: "اعتقاد منتشر → \"لكنه خاطئ\" → الأدلة → الحقيقة → CTA" },
    { id: 10, title: "هيكل الأسطورة والحقيقة", flow: "Myth → Fact → Proof → Conclusion" },
    { id: 11, title: "هيكل القصة", flow: "Hook → الشخصية → المشكلة → الصراع → الحل → الدرس → CTA" },
    { id: 12, title: "هيكل القصة الواقعية", flow: "Hook → بداية القصة → نقطة التحول → النهاية → الدرس" },
    { id: 13, title: "هيكل قصة قصيرة", flow: "هوك → قصة → الدرس → CTA" },
    { id: 14, title: "هيكل السؤال", flow: "سؤال قوي → فضول → الإجابة بالأدلة → الخلاصة → CTA" },
    { id: 15, title: "هيكل سؤال وجواب", flow: "هوك → سؤال → جواب → دليل → CTA" },
    { id: 16, title: "هيكل الاعتراض والرد", flow: "هوك → اعتراض → الرد → الدليل → CTA" },
    { id: 17, title: "هيكل \"ماذا لو؟\"", flow: "What if...? → تخيل → الأدلة → النتيجة" },
    { id: 18, title: "هيكل \"لماذا؟\"", flow: "لماذا؟ → السبب الأول → الثاني → الثالث → الخلاصة" },
    { id: 19, title: "هيكل \"كيف؟\"", flow: "كيف؟ → الخطوات → النتيجة" },
    { id: 20, title: "هيكل الأدلة", flow: "ادعاء → الدليل الأول → الثاني → الثالث → النتيجة" },
    { id: 21, title: "هيكل المقارنة", flow: "أ vs ب → الفروق → الأدلة → الاستنتاج ثم دعوة للتواصل" },
    { id: 22, title: "هيكل السبب والنتيجة", flow: "السبب → التأثير → الدليل → الحل ثم دعوة للتواصل" },
    { id: 23, title: "هيكل قبل وبعد", flow: "قبل → نقطة التحول → بعد → الدرس → CTA" },
    { id: 24, title: "هيكل المشكلة والحل", flow: "المشكلة → لماذا تحدث؟ → الحل → النتيجة → CTA" },
    { id: 25, title: "هيكل العد التنازلي", flow: "Hook → 3 نقاط → 2 → 1 → الخاتمة" },
    { id: 26, title: "هيكل المفاجآت", flow: "Hook → Surprise 1 → Surprise 2 → Surprise 3 → النهاية" },
    { id: 27, title: "هيكل الأسئلة المتتالية", flow: "سؤال → سؤال → سؤال → الإجابة النهائية" },
    { id: 28, title: "هيكل الاعتراف", flow: "كنت أعتقد... → ماذا اكتشفت → الدليل → النتيجة" },
    { id: 29, title: "هيكل التحدي", flow: "Challenge → محاولة → النتيجة" },
    { id: 30, title: "هيكل الخطوات", flow: "الخطوة 1 → 2 → 3 → النتيجة" },
    { id: 31, title: "هيكل الخطأ الشائع", flow: "الخطأ → لماذا هو خطأ → الطريقة الصحيحة" },
    { id: 32, title: "هيكل الصدمة العاطفية", flow: "Hook → موقف مؤثر → الدليل → الرسالة النهائية" }
  ],

  defaultPromptTemplate: `بصفتك خبيرًا دعويًا وخبيرًا في صناعة فيديوهات TikTok وReels الناجحة، أريد منك صناعة فيديو دعوي احترافي وقوي جدًا لإقناع غير المسلمين بالإسلام.

الموضوع: [sujet]
الجمهور المستهدف: [public]
أريد الفيديو باللغة: [langue]
الهيكل / البنية المطلوبة للسيناريو: [structure]
المدة: من دقيقة ونصف إلى دقيقتين ونصف

الهدف:
- جذب الانتباه من أول ثانية بهوك صادم جدًا
- كسر الصورة النمطية عن الإسلام
- إثارة الفضول لمعرفة المزيد عن الإسلام
- دفع المشاهد للتواصل معنا لاعتناق الإسلام

الشروط:
- يبدأ الفيديو مباشرة بهوك قوي جدًا دون أي عنوان أو تمهيد لجذب المشاهد
- التزم بدقة بتسلسل الهيكل المحدد أعلاه: ([structure])
- لا تكتب آيات قرآنية حرفيًا بل تكلم من باب الإخبار مثل: أخبرنا الله في القرآن الكريم أن كذا وكذا...
- لا تهاجم ولا تسخر من أي معتقد، هدفنا دعوة غير المسلمين إلى الإسلام بحكمة وذكاء
- استخدم لغة محترمة ومؤثرة ومناسبة تمامًا للجمهور المستهدف
- حافظ على عنصر التشويق حتى آخر ثانية
- اعتمد على حقائق ثابتة فقط وصحيحة
- يُمنع تمامًا ظهور البشر أو الحيوانات أو الطيور في الصور أو المشاهد البصرية أو الفيديو (اعتمد فقط على الطبيعة، العمارة، الفضاء، الكتب، الضوء والخط العربي)
- يُمنع تمامًا استخدام أي موسيقى خلفية أو مؤثرات موسيقية (الصوت يقتصر على التعليق الصوتي فقط)
- يكون الفيديو إما انطلاقًا من صورة واحدة، أو عدة صور، أو مولّدًا بالكامل بالذكاء الاصطناعي دون بشر أو حيوانات أو طيور أو موسيقى
- اختم بدعوة قوية للتواصل معنا لمعرفة المزيد عن الإسلام، مثل: تابعني وتواصل معي لمعرفة المزيد حول دين الإسلام

مطلوب المخرج النهائي:
1. النص المنطوق الكامل (Voiceover) جاهز للقراءة باللغة [langue] مقسم إلى مشاهد قصيرة متوافقة مع TikTok (9:16).
2. مقترحات سريعة للمشاهد البصرية (B-Roll) خالية تمامًا من البشر والحيوانات والطيور ومن أي موسيقى، والنصوص التي تظهر على الشاشة.`,

  aiScriptWriters: [
    {
      id: "chatgpt",
      name: "ChatGPT (Gratuit)",
      badge: "Pré-rempli auto",
      description: "Ouvre ChatGPT avec votre prompt complet déjà inséré dans la zone de texte.",
      buildUrl: (prompt) => `https://chatgpt.com/?q=${encodeURIComponent(prompt)}`,
      color: "#10a37f"
    },
    {
      id: "claude",
      name: "Claude AI (Gratuit)",
      badge: "Très naturel & nuancé",
      description: "Idéal pour un style respectueux et fluide dans les 10 langues.",
      buildUrl: (prompt) => `https://claude.ai/new?q=${encodeURIComponent(prompt)}`,
      color: "#d97757"
    },
    {
      id: "gemini",
      name: "Google Gemini (Gratuit)",
      badge: "Copié + Ouverture",
      description: "Copie le prompt dans le presse-papiers et ouvre Gemini directement.",
      buildUrl: () => `https://gemini.google.com/app`,
      color: "#4285f4"
    }
  ],

  // LA MEILLEURE PLATEFORME GRATUITE POUR TIKTOK SANS API
  bestPlatform: {
    id: "capcut",
    name: "CapCut Web — « Script to Video »",
    badge: "🏆 LA MEILLEURE PLATEFORME (100% SANS API)",
    tier: "100% Gratuit • Sans filigrane • Aucun API",
    url: "https://www.capcut.com/tools/ai-video-generator",
    editorUrl: "https://www.capcut.com/editor",
    format: "Fichier vidéo MP4 (1080p Full HD vertical 9:16)",
    whyBest: "Développé directement par ByteDance (propriétaire de TikTok). C'est l'outil officiel n°1 au monde pour convertir un texte en vidéo TikTok MP4 sans payer et sans avoir besoin d'API.",
    keyPoints: [],
    simpleSteps: [
      {
        step: 1,
        title: "Copier le texte parlé",
        desc: "Générez votre texte avec ChatGPT ou Claude (Étape 2) ou chargez un exemple, puis copiez-le."
      },
      {
        step: 2,
        title: "Ouvrir CapCut (Script to Video)",
        desc: "Cliquez sur le bouton ci-dessous pour ouvrir directement l'outil CapCut 'Script to Video'."
      },
      {
        step: 3,
        title: "Coller le texte & Choisir 9:16",
        desc: "Collez votre texte, choisissez 9:16, sélectionnez 1 image, plusieurs images ou une vidéo IA sans humains/animaux/oiseaux, et désactivez la musique de fond."
      },
      {
        step: 4,
        title: "Exporter en MP4",
        desc: "Cliquez sur 'Exporter' puis 'Télécharger' : vous obtenez directement votre vidéo au format .mp4 !"
      }
    ]
  },

  sampleScripts: {
    "Français": `Vous pensez peut-être que les musulmans ne croient pas en Jésus ?
La réalité va vous surprendre.
Plus de deux milliards de musulmans aiment profondément Jésus et le respectent comme l'un des plus grands prophètes de Dieu.
Dans le Coran, Dieu nous informe qu'une sourate entière porte le nom de sa mère, la Vierge Marie, et qu'elle est honorée au-dessus de toutes les femmes.
Jésus lui-même appelait les gens à adorer le Dieu unique, le Créateur de l'univers, sans aucun intermédiaire.
Si tous les prophètes ont transmis exactement le même message d'amour, de justice et d'adoration du Dieu unique... pourquoi ne pas découvrir ce que dit vraiment le dernier message de Dieu ?
Suivez-moi et envoyez-moi un message si vous voulez découvrir l'Islam avec un esprit ouvert.`,
    "Anglais": `Wait — did you know that over two billion Muslims deeply love and honor Jesus?
Most people are shocked when they hear this for the first time.
In the Quran, God tells us about the miraculous birth of Jesus and dedicates an entire chapter to his mother, the Virgin Mary.
Muslims believe Jesus was a mighty messenger of the One True God, calling humanity to worship the Creator alone.
If Abraham, Moses, Jesus, and Muhammad all shared the exact same core message... what happens if you read God's final message with an open mind?
Follow and message me today to discover the truth about Islam.`,
    "Espagnol": `¿Sabías que más de dos mil millones de musulmanes aman y respetan profundamente a Jesús?
La mayoría de la gente se sorprende al descubrir esto.
En el Corán, Dios nos informa sobre el nacimiento milagroso de Jesús y dedica un capítulo entero a honrar a la Virgen María.
Jesús invitó a la humanidad a adorar únicamente al Creador del universo.
Si todos los profetas trajeron el mismo mensaje de verdad y paz... ¿qué descubrirías si leyeras el Corán sin prejuicios?
Sígueme y escríbeme un mensaje para conocer más sobre el Islam.`
  }
};
