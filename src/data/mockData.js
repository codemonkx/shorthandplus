export const INITIAL_USER = {
  id: 28,
  name: "Shadab Khan",
  email: "shadabca@gmail.com",
  rollNo: "SP-2026-084",
  state: "Bihar",
  role: "admin",
  language: "English",
  subscription: {
    plan: "12 Month Unlimited (Shorthand + Typing)",
    status: "Active",
    daysRemaining: 248,
    expiryDate: "2027-06-15",
    isPaid: true
  },
  stats: {
    totalTestsTaken: 42,
    highestSpeed: 96,
    avgSpeed: 78,
    avgAccuracy: 92.4,
    currentStreak: 14,
    wordsTranscribed: 26850
  }
};

export const PRICING_PLANS = [
  {
    id: "plan-1day",
    seriesTitle: "Skill Test series",
    name: "1-Day Skill Sprint",
    price: 30,
    originalPrice: 49,
    duration: "1 Day Unlimited",
    badge: "Trial Pass",
    description: "Full 24-hour unlimited pass for Shorthand & Typing Skill Tests.",
    features: [
      "24-Hour Complete Access",
      "Live & Archived Audio Dictations",
      "Algorithmic Keystroke & Transcription Evaluation",
      "Instant Batch Rank & Official Scorecard",
      "English & Hindi (Kruti Dev / Mangal) Engines"
    ],
    popular: false
  },
  {
    id: "plan-1mo",
    seriesTitle: "Skill Test series",
    name: "1-Month Test Series",
    price: 350,
    originalPrice: 499,
    duration: "1 Month",
    badge: "Most Popular",
    description: "Complete 1-Month access for Shorthand & Typing Skill Tests.",
    features: [
      "30 Days Full Access to Shorthand & Typing Tests",
      "Daily Live Dictations + Recordings Archive",
      "English + Hindi Kruti Dev / Mangal Support",
      "Detailed Word-by-Word Error Breakdown",
      "Priority WhatsApp & Faculty Mentorship"
    ],
    popular: true
  },
  {
    id: "plan-6mo",
    seriesTitle: "Skill Test series",
    name: "6-Month Pro Scholar",
    price: 1100,
    originalPrice: 1499,
    duration: "6 Months",
    badge: "Best Value",
    description: "Comprehensive 6-Month preparation for High Court & SSC aspirants.",
    features: [
      "180 Days Unlimited High Court & SSC Mock Tests",
      "Full Archive Access to Live Dictation Audio Vault",
      "Strict Backspace Lock Exam Simulations",
      "Detailed Speed & Accuracy Trajectory Analytics",
      "Verified Certificate of Completion"
    ],
    popular: false
  },
  {
    id: "plan-12mo",
    seriesTitle: "Skill Test series",
    name: "12-Month Annual Master",
    price: 2000,
    originalPrice: 2999,
    duration: "12 Months",
    badge: "Ultimate Value",
    description: "Complete 1-Year Master Pass with unlimited tests & course archives.",
    features: [
      "365 Days Complete Unlimited Access",
      "Patna & Jharkhand High Court Dictations",
      "Basic & Advanced Pitman Course Material",
      "All Hindi (Kruti Dev + Mangal) + English Tests",
      "Official Shorthand Proficiency Certificate"
    ],
    popular: false
  },
  {
    id: "plan-patna-hc",
    seriesTitle: "High Court Special",
    name: "Patna High Court Special",
    price: 700,
    originalPrice: 999,
    duration: "1 Month",
    badge: "High Court",
    description: "Patna High Court specialized live dictation & legal transcription.",
    features: [
      "1-Month Complete Judicial Pass",
      "Patna High Court Live Dictation Sessions",
      "Authentic Criminal & Civil Judgment Audio",
      "Strict High Court Exam Simulation HUD",
      "80 & 100 WPM Judicial Passages",
      "Daily Homework Corrections & Error Analysis"
    ],
    popular: false
  },
  {
    id: "plan-jharkhand-hc",
    seriesTitle: "High Court Special",
    name: "Jharkhand High Court Special",
    price: 700,
    originalPrice: 999,
    duration: "1 Month",
    badge: "High Court",
    description: "Jharkhand High Court specialized live dictation & legal transcription.",
    features: [
      "1-Month Complete Judicial Pass",
      "Jharkhand High Court Live Dictation Sessions",
      "Civil & District Court Legal Passages",
      "Dual Hindi Engine: Kruti Dev 010 & Mangal",
      "Strict Backspace Lock & Mechanical Scoring",
      "Weekly Solved High Court Dictations"
    ],
    popular: false
  },
  {
    id: "plan-pitman",
    seriesTitle: "Basic Pitman Course",
    name: "Basic Pitman Course",
    price: 4500,
    originalPrice: 6000,
    duration: "3 to 4 Months",
    badge: "Complete Course",
    description: "Complete Pitman shorthand textbook with live classes, recordings, and daily homework corrections.",
    features: [
      "3 to 4 Months Guided Curriculum",
      "Complete Pitman Shorthand Textbook",
      "Daily Live Classes with Archived Recordings",
      "Daily Homework & Outline Correction",
      "Stroke Outlines, Grammalogues & Phraseography",
      "Speed Development: 50, 60, 80 & 100 WPM"
    ],
    popular: false
  }
];

export const TARGET_EXAMINATIONS = [
  {
    id: "exam-ssc-steno",
    title: "SSC Stenographer Grade C & D",
    category: "National Level Exam",
    badge: "Staff Selection Commission",
    badgeColor: "amber",
    speed: "80 & 100 WPM",
    language: "English & Hindi",
    description: "Skill test preparation with parliamentary debates, 5-minute reading clock, and full/half mistake formula scoring."
  },
  {
    id: "exam-sc-steno",
    title: "Supreme Court Stenographer",
    category: "Apex Court Bench",
    badge: "Supreme Court of India",
    badgeColor: "emerald",
    speed: "100 & 120 WPM",
    language: "English Legal",
    description: "High-speed legal judgment dictations, constitutional bench orders, legal vocabulary, and precision accuracy."
  },
  {
    id: "exam-sc-spa",
    title: "Supreme Court SPA",
    category: "Judicial Officer Level",
    badge: "Senior Personal Assistant",
    badgeColor: "emerald",
    speed: "110 & 120 WPM",
    language: "English Legal",
    description: "Advanced judicial dictations, courtroom transcription drills, and high-speed English shorthand outlines."
  },
  {
    id: "exam-delhi-hc-pa-spa",
    title: "Delhi High Court PA / SPA",
    category: "High Court Bench",
    badge: "Personal Assistant & SPA",
    badgeColor: "blue",
    speed: "100 & 110 WPM",
    language: "English Legal",
    description: "Specialized Delhi High Court judgment transcripts, commercial division orders, and timed computer transcription."
  },
  {
    id: "exam-patna-hc-steno",
    title: "Patna High Court Stenographer",
    category: "High Court Bench",
    badge: "Patna High Court Special",
    badgeColor: "emerald",
    speed: "80 & 100 WPM",
    language: "English & Hindi",
    description: "Authentic criminal & civil appeals, legal terminology, strict backspace lock simulation, and daily evaluation."
  },
  {
    id: "exam-jharkhand-hc-steno",
    title: "Jharkhand High Court Stenographer",
    category: "High Court & Civil Courts",
    badge: "Jharkhand HC & Civil Courts",
    badgeColor: "emerald",
    speed: "80 & 100 WPM",
    language: "Hindi (Kruti Dev/Mangal) & English",
    description: "Dual Hindi font engine (Kruti Dev 010 & Mangal Inscript) and English legal judgment transcription."
  },
  {
    id: "exam-bsf-steno",
    title: "BSF Stenographer",
    category: "Paramilitary Forces",
    badge: "Border Security Force",
    badgeColor: "amber",
    speed: "80 WPM",
    language: "Hindi & English",
    description: "Paramilitary steno skill test drills, official gazette passages, and strict transcription accuracy benchmarks."
  },
  {
    id: "exam-crpf-steno",
    title: "CRPF Stenographer",
    category: "Paramilitary Forces",
    badge: "Central Reserve Police Force",
    badgeColor: "amber",
    speed: "80 WPM",
    language: "Hindi & English",
    description: "ASI (Steno) recruitment preparation with timed audio dictations and computer typing examination tests."
  },
  {
    id: "exam-other-state-steno",
    title: "Other State Government Stenographer Exams",
    category: "State Secretariats & Courts",
    badge: "BSSC, UPSSSC, Vidhan Sabha & Courts",
    badgeColor: "stone",
    speed: "60 - 100 WPM",
    language: "Hindi & English",
    description: "Comprehensive skill test preparation for State Secretariats, Legislative Assemblies, High Courts, and Subordinate Civil Courts."
  }
];

export const TEACHING_METHODOLOGY = [
  {
    step: "01",
    title: "Step-by-Step Learning Process",
    hindi: "चरणबद्ध सीखने की प्रक्रिया",
    desc: "Systematic step-by-step guidance starting from initial Pitman shorthand theory, consonants, vowels, grammalogues, and phraseography up to 140 WPM.",
    icon: "Layers"
  },
  {
    step: "02",
    title: "Practical Demonstration",
    hindi: "व्यावहारिक प्रदर्शन",
    desc: "Interactive on-screen board demonstrations of stroke curvature, light/heavy line pressure, phrase connections, and proper keyboard touch typing finger positioning.",
    icon: "Tv"
  },
  {
    step: "03",
    title: "Daily Practice Sessions",
    hindi: "दैनिक अभ्यास सत्र",
    desc: "Structured daily shorthand outlines and typing drills designed to build muscle memory, finger agility, and high-speed mechanical reflexes.",
    icon: "Calendar"
  },
  {
    step: "04",
    title: "Audio Dictation",
    hindi: "ऑडियो डिक्टेशन",
    desc: "Graded studio-quality audio dictations across parliamentary speeches, legal judgments, and editorial passages from 50 to 140 WPM.",
    icon: "Headphones"
  },
  {
    step: "05",
    title: "Regular Revision",
    hindi: "नियमित पुनरावृत्ति",
    desc: "Continuous scheduled revision cycles for high-frequency contractions, special outlines, legal terminologies, and previous examination dictation audio.",
    icon: "RotateCcw"
  },
  {
    step: "06",
    title: "Individual Doubt Clearing",
    hindi: "व्यक्तिगत शंका समाधान",
    desc: "Personalized notebook checks and one-on-one doubt resolution sessions with experienced faculty Shadab Sir to fix individual student flaws.",
    icon: "Users"
  },
  {
    step: "07",
    title: "Performance Tracking",
    hindi: "प्रदर्शन ट्रैकिंग",
    desc: "AI-based algorithmic evaluation tracking individual speed (WPM), accuracy %, full vs. half mistake breakdown, and batch percentile rank.",
    icon: "Cpu"
  },
  {
    step: "08",
    title: "Exam Pattern-Based Practice",
    hindi: "परीक्षा पैटर्न आधारित अभ्यास",
    desc: "Simulated exam environments with official 5-minute shorthand reading room, audio bells, backspace locking, and exact SSC/High Court marking formulas.",
    icon: "ShieldCheck"
  }
];

export const OFFICIAL_FAQS = [
  {
    id: 1,
    q: "What is the duration of the shorthand course?",
    a: "The duration of the shorthand course depends on the student's learning speed and practice level. We provide systematic training from basic to advanced levels, focusing on speed, accuracy, and exam preparation."
  },
  {
    id: 2,
    q: "Can beginners join shorthand classes?",
    a: "Yes! Beginners are welcome. No prior knowledge of shorthand is required. We start from the basics and gradually develop students' skills through regular practice and guidance."
  },
  {
    id: 3,
    q: "Is English shorthand taught from the basic level?",
    a: "Yes. English shorthand is taught from the absolute beginner level, covering basic strokes, consonants, vowels, word formation, phrases, and advanced dictation practice."
  },
  {
    id: 4,
    q: "Do you provide Hindi shorthand classes?",
    a: "Yes. We provide Hindi shorthand training, starting from the fundamentals and progressing towards higher speed and accuracy through regular dictation and practical exercises."
  },
  {
    id: 5,
    q: "Is typing practice included in the shorthand course?",
    a: "Yes. Typing practice is an important part of our training. We provide both English and Hindi typing practice to help students prepare for competitive examinations."
  },
  {
    id: 6,
    q: "Are demo classes available?",
    a: "Yes! We offer 3 demo classes so that students can experience our teaching methodology, classroom environment, and practice facilities before enrolling."
  },
  {
    id: 7,
    q: "Which government examinations are covered?",
    a: "We provide preparation for various stenographer and personal assistant examinations, including:\n• SSC Stenographer Grade C and D\n• Patna High Court Stenographer\n• Jharkhand High Court Stenographer\n• Delhi High Court PA/SPA\n• Supreme Court SPA/Stenographer\n• BSF and CRPF Stenographer\n• Other Central and State Government Stenographer Examinations"
  },
  {
    id: 8,
    q: "Do you provide online typing practice?",
    a: "Yes. We provide online typing practice software for both English and Hindi, allowing students to improve their typing speed and accuracy. Students can practice according to competitive examination patterns."
  },
  {
    id: 9,
    q: "How can I enroll in Gaya Shorthand Classes?",
    a: "You can enroll by visiting our institute or contacting us directly by phone. You can also attend 3 demo classes before taking admission.\n\nContact Numbers: 7870377214 / 9204123453"
  },
  {
    id: 10,
    q: "Where is Gaya Shorthand Classes located?",
    a: "Gaya Shorthand Classes is conveniently located at:\n\nGaya College More, Opposite Cyber Thana, Gaya, Bihar – 823001.\n\nYou are welcome to visit our institute for course details, counselling, and demo classes."
  }
];

export const STENO_TESTS = [
  {
    id: 534,
    title: "OCT 6 BENCH - Election Expenditure & Reforms",
    category: "SSC Steno Grade C & D",
    date: "09-10-2026",
    speed: "80 WPM",
    speedWpm: 80,
    language: "English",
    duration: "10 Mins",
    totalWords: 437,
    audioUrl: "/assets/sample-dictation.mp3",
    audioDuration: 320,
    attempts: 412,
    difficulty: "Medium",
    passageText: `At the same time this is also opposed by some people who say that it will not reduce the election expenditure and will be an additional burden on the Government Exchequer. In Europe, in some countries like Germany, France and also in Japan this State funding system has been successfully implemented but in my opinion, instead of giving it in cash it can be paid in kind. For example, in the form of voter's slips, election propaganda material, posters or petrol coupons. It can be given in kind so that it cannot be misused and at the same time it will help the candidates who are honest and who do not have enough money to contest elections. Now I come to the question of holding simultaneous elections to the Lok Sabha and the State Assemblies. This is also a very important issue which requires national consensus. Frequent elections throughout the year disrupt the normal developmental activities of the Government. The administrative machinery remains busy in conducting elections. It also leads to massive expenditure by the political parties as well as the Election Commission. If elections to Parliament and the State Legislative Assemblies are held together once in five years, it will save a huge amount of public money and also provide stability to the governance. Therefore, the Government should initiate serious consultations with all political parties to evolve a practical mechanism for holding simultaneous elections in the near future. Finally, I would like to emphasize that the integrity of our democratic institutions depends upon the purity of our electoral process.`
  },
  {
    id: 535,
    title: "Patna High Court Legal Dictation - Criminal Appeal No. 412",
    category: "Patna High Court",
    date: "10-10-2026",
    speed: "100 WPM",
    speedWpm: 100,
    language: "English",
    duration: "10 Mins",
    totalWords: 520,
    audioUrl: "/assets/sample-dictation.mp3",
    audioDuration: 312,
    attempts: 328,
    difficulty: "Hard",
    passageText: `This criminal appeal is directed against the judgment of conviction and order of sentence passed by the learned Additional Sessions Judge, whereby the appellants have been found guilty for the commission of offences punishable under Sections 302 and 34 of the Indian Penal Code. The prosecution case in brief is that on the fateful day the informant along with his brother was returning from the agricultural field when the accused persons intercepted them armed with lethal weapons. Learned senior counsel appearing on behalf of the appellants has strenuously argued that the medical evidence on record is completely inconsistent with the ocular testimony of the interested witnesses. It has been further contended that there was considerable unexplained delay in dispatching the First Information Report to the jurisdictional magistrate, which casts serious suspicion on the bona fides of the investigating agency. On the contrary, learned Additional Public Prosecutor supported the impugned judgment contending that the testimony of the eyewitnesses is consistent and natural, and minor discrepancies do not shake the substratum of the prosecution case.`
  },
  {
    id: 536,
    title: "झारखंड उच्च न्यायालय - दैनिक डिक्टेशन अभ्यास (Hindi Kruti Dev)",
    category: "Jharkhand High Court",
    date: "10-10-2026",
    speed: "80 WPM",
    speedWpm: 80,
    language: "Hindi (Kruti Dev)",
    duration: "10 Mins",
    totalWords: 410,
    audioUrl: "/assets/sample-dictation-hindi.mp3",
    audioDuration: 305,
    attempts: 284,
    difficulty: "Medium",
    passageText: `न्यायालय के समक्ष विचारणीय मुख्य प्रश्न यह है कि क्या अभियोजन पक्ष अभियुक्त के विरुद्ध लगाए गए आरोपों को संदेह से परे प्रमाणित करने में सफल रहा है। वर्तमान मामले के सभी साक्ष्यों का समग्र रूप से परिशीलन करने पर यह स्पष्ट होता है कि घटना स्थल पर स्वतंत्र गवाहों की उपस्थिति के बावजूद किसी भी तटस्थ व्यक्ति का बयान दर्ज नहीं किया गया। विधि का यह सुस्थापित सिद्धांत है कि अभियोजन पक्ष को अपने पैरों पर खड़ा होना पड़ता है और वह अभियुक्त की कमजोरियों का लाभ उठाकर दोषसिद्धि की मांग नहीं कर सकता।`
  },
  {
    id: 537,
    title: "Parliamentary Debate - Economic Policy & Industrial Growth",
    category: "Parliament Reporter",
    date: "08-10-2026",
    speed: "120 WPM",
    speedWpm: 120,
    language: "English",
    duration: "10 Mins",
    totalWords: 605,
    audioUrl: "/assets/sample-dictation.mp3",
    audioDuration: 300,
    attempts: 189,
    difficulty: "Hard",
    passageText: `Mr. Speaker, Sir, I rise to participate in this crucial discussion regarding the economic trajectory of our manufacturing sector. Over the past five years, our nation has made substantial strides in modernizing core infrastructure, enhancing domestic productivity, and attracting foreign direct investments across high-tech domains. However, we cannot remain oblivious to the persistent challenges encountered by micro, small, and medium enterprises. These decentralized industrial clusters represent the true backbone of our employment ecosystem. Unless we streamline the regulatory compliance mechanism and provide seamless credit access at concessional interest rates, we cannot attain our targeted economic potential.`
  },
  {
    id: 538,
    title: "Allahabad High Court Stage II - Civil Jurisdiction Appeal",
    category: "Allahabad High Court",
    date: "07-10-2026",
    speed: "80 WPM",
    speedWpm: 80,
    language: "English",
    duration: "10 Mins",
    totalWords: 440,
    audioUrl: "/assets/sample-dictation.mp3",
    audioDuration: 330,
    attempts: 375,
    difficulty: "Medium",
    passageText: `This civil revision petition arises out of an interlocutory order passed by the learned trial court rejecting the application under Order VII Rule 11 of the Code of Civil Procedure for rejection of the plaint. The principal contention advanced by the revisionist is that the underlying suit for declaration and partition is barred by the statutory period of limitation and fails to disclose a coherent cause of action. Having heard learned counsel for both contesting parties and examined the trial court record, we find that the question of limitation in the present dispute is an intricately mixed question of law and fact requiring oral and documentary evidence during trial.`
  },
  {
    id: 539,
    title: "SSC Stenographer Grade C - Ministry of External Affairs Protocol",
    category: "SSC Steno Grade C & D",
    date: "06-10-2026",
    speed: "100 WPM",
    speedWpm: 100,
    language: "English",
    duration: "10 Mins",
    totalWords: 510,
    audioUrl: "/assets/sample-dictation.mp3",
    audioDuration: 306,
    attempts: 298,
    difficulty: "Hard",
    passageText: `The bilateral consultative summit between the delegations concluded today with the signing of three comprehensive strategic memorandums of understanding concerning maritime domain awareness, green energy transmission, and regional disaster relief cooperation. Both sovereign governments reaffirmed their enduring commitment to international law and maritime freedom across navigational corridors. In the joint press communique, both ministers highlighted the imperative of diversifying semiconductor supply chains, encouraging student academic exchanges, and implementing counter-terrorism intelligence sharing protocols.`
  }
];

export const TYPING_TESTS = [
  { 
    id: 101, 
    name: "Exercise 75 - Business Letters & Office Memorandums", 
    language: "English", 
    words: 350, 
    time: "10 Mins", 
    difficulty: "Easy",
    difficultyDots: 1,
    authority: "SSC CGL / CHSL Tier-II",
    category: "Official Memorandum",
    targetSpeed: "35 WPM",
    avgAccuracy: "97.4%",
    completedCount: 1420,
    passageText: "To all Zonal Managers and Departmental Directors. Subject: Compliance guidelines regarding statutory expenditure audits and financial accounting protocols. In accordance with the recent executive directives issued by the Administrative Committee, all operating regional divisions are hereby instructed to submit their comprehensive quarterly expenditure statements within fifteen calendar days from the conclusion of the active reporting cycle. The internal audit committee has observed recurrent disparities in the allocation of discretionary contingency reserves. It is imperative that every disbursement exceeding the threshold of fifty thousand rupees must be supported by certified vouchers and authorized by the respective controlling officer. Non-compliance with these financial oversight instructions will attract immediate administrative inquiry. Furthermore, all procurement contracts negotiated during the preceding two quarters must be uploaded to the centralized enterprise resource portal for public transparency. Management relies upon your utmost dedication to uphold fiscal integrity and meticulous administrative discipline across every functional jurisdiction."
  },
  { 
    id: 102, 
    name: "Exercise 74 - High Court Judicial Precedents", 
    language: "English", 
    words: 420, 
    time: "10 Mins", 
    difficulty: "Medium",
    difficultyDots: 2,
    authority: "High Court Judicial Assistant",
    category: "Legal Judgment",
    targetSpeed: "42 WPM",
    avgAccuracy: "96.1%",
    completedCount: 980,
    passageText: "The primary question for determination before this constitutional bench pertains to the scope and operational ambit of statutory appeal provisions under administrative tribunal jurisdictions. Learned counsel appearing for the petitioner vigorously contends that procedural irregularities committed during the preliminary fact-finding inquiry went to the very root of natural justice, thereby rendering the subsequent dismissal order untenable in the eyes of law. Conversely, the learned Senior Counsel representing the respondent state submits that the administrative inquiry strictly adhered to statutory service regulations, providing the delinquent officer adequate opportunity to inspect the evidentiary records and cross-examine material witnesses. Having scrupulously evaluated the rival submissions and examined the records transmitted from the appellate tribunal, we are of the considered opinion that mere procedural lapse cannot vitiate an otherwise transparent departmental proceeding unless demonstrable prejudice is established on affidavit."
  },
  { 
    id: 103, 
    name: "Exercise 73 - Banking Regulations & Monetary Reforms", 
    language: "English", 
    words: 400, 
    time: "10 Mins", 
    difficulty: "Medium",
    difficultyDots: 2,
    authority: "RBI & Banking Clerical",
    category: "Fiscal Policy",
    targetSpeed: "40 WPM",
    avgAccuracy: "96.8%",
    completedCount: 1150,
    passageText: "Monetary policy formulation in emerging developing economies demands an intricate equilibrium between price stabilization mandates and sustainable macroeconomic credit expansion. Central banking authorities have consistently recognized that unregulated liquidity expansion without corresponding capital asset formation invariably triggers inflationary pressures across essential consumer commodity baskets. To insulate the commercial banking apparatus against systemic solvency risks, prudential capital adequacy standards have been revised upwards in alignment with international regulatory covenants. Commercial scheduled banks are mandated to fortify their risk evaluation metrics, accelerate prompt resolution of non-performing asset portfolios, and expand concessional microfinance credit avenues towards prioritized agricultural sectors. Digital payment ecosystems and real-time settlement platforms have substantially augmented transactional velocity, thereby reducing operating overheads and fostering comprehensive financial inclusion across rural and semi-urban demographic zones."
  },
  { 
    id: 104, 
    name: "Exercise 72 - हिंदी कृतिदेव अभ्यास - सामान्य प्रशासनिक पत्र", 
    language: "Hindi (Kruti Dev)", 
    words: 300, 
    time: "10 Mins", 
    difficulty: "Medium",
    difficultyDots: 2,
    authority: "State Secretariat & DSSSB",
    category: "Administrative Circular",
    targetSpeed: "30 WPM",
    avgAccuracy: "95.5%",
    completedCount: 890,
    passageText: "सभी विभागाध्यक्षों एवं क्षेत्रीय अधिकारियों को निर्देशित किया जाता है कि वे अपने कार्यालयों में लंबित मामलों के त्वरित निष्पादन हेतु विशेष अभियान संचालित करें। लोक सेवा के अधिकार अधिनियम के अंतर्गत प्राप्त सभी आवेदनों का निस्तारण निर्धारित समय सीमा के भीतर अनिवार्य रूप से सुनिश्चित किया जाए। किसी भी स्तर पर अनावश्यक विलंब को अनुशासनहीनता माना जाएगा तथा दोषी कर्मियों के विरुद्ध प्रशासनिक कार्रवाई की जाएगी। सभी कार्यालयों में स्वच्छता एवं अभिलेखों के सुव्यवस्थित रखरखाव पर विशेष ध्यान दिया जाना चाहिए।"
  },
  { 
    id: 105, 
    name: "Exercise 71 - हिंदी मंगल इनस्क्रिप्ट - न्यायिक निर्णय", 
    language: "Hindi (Mangal)", 
    words: 320, 
    time: "10 Mins", 
    difficulty: "Hard",
    difficultyDots: 3,
    authority: "Patna & Allahabad High Court",
    category: "Judicial Decision",
    targetSpeed: "32 WPM",
    avgAccuracy: "94.8%",
    completedCount: 760,
    passageText: "प्रस्तुत याचिका में विचारणीय मुख्य प्रश्न यह है कि क्या अधीनस्थ न्यायालय द्वारा पारित आदेश विधि सम्मत एवं प्राकृतिक न्याय के सिद्धांतों के अनुकूल है। अभिलेखों के सूक्ष्म परीक्षण से यह स्पष्ट होता है कि याचिकाकर्ता को अपना पक्ष प्रस्तुत करने का समुचित अवसर प्रदान नहीं किया गया था। ऐसी स्थिति में विवादित आदेश निरस्त किए जाने योग्य है तथा मामले को पुनर्विचार हेतु संबंधित न्यायालय को प्रतिप्रेषित किया जाना न्यायोचित होगा।"
  },
  { 
    id: 106, 
    name: "Exercise 70 - Constitutional Assembly Debates", 
    language: "English", 
    words: 450, 
    time: "10 Mins", 
    difficulty: "Hard",
    difficultyDots: 3,
    authority: "Parliamentary Reporter Bench",
    category: "Constitutional Debate",
    targetSpeed: "45 WPM",
    avgAccuracy: "95.2%",
    completedCount: 1310,
    passageText: "The debate on the distribution of legislative competencies between the Union and the federated states reflects the profound wisdom of the framers of our republican charter. When we deliberated upon the three comprehensive legislative lists, our paramount concern was the preservation of national territorial unity without strangling the organic autonomy necessary for regional governance. It was recognized that matters encompassing national defense, external diplomacy, interstate commerce, and fiscal currency must irrevocably vest within the sovereign jurisdiction of the Union Parliament. Concurrently, public health, local administration, police machinery, and provincial agrarian reforms were appropriately assigned to state legislatures to foster responsible democratic accountability."
  },
  {
    id: 107,
    name: "Warmup Sprint - 60-Second Keystroke Cadence",
    language: "English",
    words: 85,
    time: "1 Min",
    difficulty: "Easy",
    difficultyDots: 1,
    authority: "Daily Warmup Drill",
    category: "Speed Calibration",
    targetSpeed: "40 WPM",
    avgAccuracy: "98.5%",
    completedCount: 3410,
    passageText: "Speed and rhythmic consistency are the bedrock of examination success. Maintain an upright posture with fingers resting lightly over the home row keys. Press each letter with decisive cadence without glancing downward at the keyboard. Daily repetitive drills transform conscious thought into effortless muscle memory."
  }
];

export const MOCK_LEADERBOARD = [
  { rank: 1, name: "Vishnupriya S.", rollNo: "SP-2026-005", typed: 437, speed: "84.58 WPM", correct: 426, errors: 11, marks: "97.48%", badge: "Gold" },
  { rank: 2, name: "Sagar Kumar Singh", rollNo: "SP-2026-009", typed: 432, speed: "81.20 WPM", correct: 418, errors: 14, marks: "96.75%", badge: "Silver" },
  { rank: 3, name: "Ananya Rathore", rollNo: "SP-2026-018", typed: 428, speed: "79.40 WPM", correct: 410, errors: 18, marks: "95.79%", badge: "Bronze" },
  { rank: 4, name: "Amit Sharma", rollNo: "SP-2026-024", typed: 425, speed: "77.10 WPM", correct: 402, errors: 23, marks: "94.58%", badge: null },
  { rank: 5, name: "Pooja Verma", rollNo: "SP-2026-033", typed: 419, speed: "75.80 WPM", correct: 395, errors: 24, marks: "94.27%", badge: null },
  { rank: 6, name: "Shadab Khan (You)", rollNo: "SP-2026-084", typed: 422, speed: "78.00 WPM", correct: 392, errors: 30, marks: "92.89%", badge: null }
];

export const ANNOUNCEMENTS = [
  {
    id: 1,
    title: "Patna High Court Stenographer Recruitment 2026 Notification Out",
    date: "10 Oct 2026",
    tag: "High Court",
    description: "Patna High Court has announced 129 vacancies for English & Hindi Court Reporters. Daily specialized dictations at 80 and 100 WPM are now live in the Steno Tests room."
  },
  {
    id: 2,
    title: "SSC Stenographer Grade C & D Skill Test Batch Starting",
    date: "08 Oct 2026",
    tag: "SSC Steno",
    description: "New full-length dictation series with strictly enforced backspace lock mode and automated SSC error calculation now available every morning at 8:00 AM."
  },
  {
    id: 3,
    title: "Govt-Recognized Computer Diplomas & Shorthand Certificates",
    date: "05 Oct 2026",
    tag: "Certification",
    description: "Enroll for DCA, ADCA, TALLY, and PGDCA diplomas along with verified Shorthand Speed Proficiency Certificates (valid for all Central & State government job verifications)."
  }
];

export const ONLINE_CLASSES_DATA = [
  {
    id: 'class-live-1',
    title: 'SSC Stenographer Grade C & D — 80 WPM Live Speed Dictation & Transcription Lab',
    courseId: 'course-ssc',
    courseName: 'SSC Stenographer Grade C & D',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '8:30 AM',
    durationMins: 60,
    shift: 'Morning Core Batch',
    time: '8:30 AM (60m)',
    instructor: 'Shadab Sir',
    instructorRole: 'Faculty Director • stenoplus.in@gmail.com',
    speed: '80 WPM Standard',
    attendees: 142,
    status: 'live',
    isLive: true,
    tag: '🔴 GOOGLE MEET LIVE CALL ACTIVE',
    badgeClass: 'badge-live',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'stenoplus-live',
    zoomMeetingId: 'stenoplus-live',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Interactive Google Meet Video Call: Real-time 5-minute parliamentary dictation, instant stroke correction on digital whiteboard, live audio feedback, and strict transcription grading.',
    todayTopic: 'Parliamentary Motion on State Infrastructure & Expenditure Audit',
    passageSnippet: "Mr. Speaker Sir, the motion was introduced in the House concerning national infrastructure expenditure and audited revenue accounts for the fiscal year 2025-2026. The state government along with the Auditor General presented a comprehensive assessment of capital allocations...",
    roomNo: 'Google Meet Room #01 (Studio Live)',
    mode: 'Google Meet Live Call + Shorthand Whiteboard + Typing Lab',
    difficulty: 'Intermediate',
    keyOutlines: [
      { stroke: 'P-R-L-M-T', phrase: 'Parliamentary Motion', rule: 'Contraction • P on line with Ray loop', path: [[40, 60], [70, 30], [110, 45], [140, 25], [170, 60]] },
      { stroke: 'S // G-V', phrase: 'State Government', rule: 'Intersected Stroke • S circle crossing Gay', path: [[60, 40], [90, 70], [80, 50], [100, 50]] },
      { stroke: 'K-S-P-N-D', phrase: 'Expenditure & Revenue', rule: 'Advanced Phraseography • Halving principle', path: [[30, 40], [70, 40], [100, 70], [130, 70]] },
      { stroke: 'D-T-R // J-N', phrase: 'Auditor General', rule: 'Compound phrase • Light vowel position', path: [[50, 20], [50, 70], [90, 40], [120, 60]] }
    ]
  },
  {
    id: 'class-theory-2',
    title: 'Basic Pitman Shorthand Theory: Vowel Positions, Circles & Hook Formations',
    courseId: 'course-pitman',
    courseName: 'English Shorthand (Pitman)',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '6:00 AM',
    durationMins: 60,
    shift: 'Morning Early Bird',
    time: '6:00 AM (60m)',
    instructor: 'Shadab Sir',
    instructorRole: 'Faculty Director • stenoplus.in@gmail.com',
    speed: 'Beginners (0 - 60 WPM)',
    attendees: 98,
    status: 'completed',
    isLive: false,
    tag: "COMPLETED",
    badgeClass: 'badge-completed',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-theory-am',
    zoomMeetingId: 'gsc-theory-am',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Comprehensive consonant joinings, light/heavy vowels, diphthongs, and initial R and L hooks with daily outline verification over Google Meet.',
    todayTopic: 'Chapter 14: Compound Consonants & Intersected Words',
    passageSnippet: "The student of shorthand must practice light and heavy strokes with careful pen pressure. Light strokes represent voiceless consonants while heavy strokes denote voiced consonants...",
    roomNo: 'Google Meet Room #02 (Theory Hall)',
    mode: 'Google Meet Recorded Session + Outline Check',
    difficulty: 'Beginner',
    keyOutlines: [
      { stroke: 'B-R-K-S', phrase: 'Book-keeper & Secretary', rule: 'Vowel placement at 3rd place', path: [[40, 30], [40, 70], [80, 70], [110, 40]] },
      { stroke: 'M-N-S-T-R', phrase: 'Honorable Minister', rule: 'Large loop representation', path: [[30, 50], [70, 50], [100, 30], [120, 60]] },
      { stroke: 'K-M-P-N', phrase: 'Joint Stock Company', rule: 'Intersected K stroke', path: [[40, 40], [80, 40], [70, 20], [70, 60]] }
    ]
  },
  {
    id: 'class-judiciary-3',
    title: 'High Court Judicial Speed Bench: Criminal Appeals & Judgment Phrases',
    courseId: 'course-court',
    courseName: 'High Court Judicial Speed Bench',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '3:00 PM',
    durationMins: 90,
    shift: 'Afternoon Judicial Series',
    time: '3:00 PM (90m)',
    instructor: 'Shadab Sir',
    instructorRole: 'Faculty Director • stenoplus.in@gmail.com',
    speed: '100 WPM Judicial',
    attendees: 115,
    status: 'upcoming',
    isLive: false,
    tag: 'UPCOMING',
    badgeClass: 'badge-upcoming',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-court-pm',
    zoomMeetingId: 'gsc-court-pm',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Authentic criminal appeals, civil revisions, and high-frequency legal Latin maxims calibrated strictly for High Court exams with live Google Meet courtroom simulation.',
    todayTopic: 'Patna High Court Cr. Appeal 412/2025 Bench Dictation',
    passageSnippet: "In the High Court of Judicature at Patna, Criminal Appeal Number 412 of 2025. Heard the learned counsel for the appellant as well as the learned Additional Public Prosecutor for the State...",
    roomNo: 'Google Meet Room #03 (Judicial Bench)',
    mode: 'Live Google Meet Video Call + Audio Vault',
    difficulty: 'Advanced',
    keyOutlines: [
      { stroke: 'H-G-H // K-R-T', phrase: "Hon'ble High Court", rule: 'Legal standard phrase', path: [[40, 70], [60, 30], [90, 50], [120, 30]] },
      { stroke: 'K-R-M // P-L', phrase: 'Criminal Appeal', rule: 'Joined phraseology', path: [[30, 40], [70, 40], [100, 70], [120, 30]] },
      { stroke: 'P-R-S-K-T-N', phrase: 'Learned Prosecution Counsel', rule: 'Contraction with medially halved stroke', path: [[40, 30], [40, 70], [80, 50], [120, 50]] }
    ]
  },
  {
    id: 'class-reporter-4',
    title: 'Parliament & Legislative Assembly Reporter 120+ WPM Elite Masterclass',
    courseId: 'course-ssc',
    courseName: 'SSC Stenographer Grade C & D',
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '5:30 PM',
    durationMins: 60,
    shift: 'Evening Executive Bench',
    time: '5:30 PM (60m)',
    instructor: 'Shadab Sir',
    instructorRole: 'Faculty Director • stenoplus.in@gmail.com',
    speed: '120 - 140 WPM Elite',
    attendees: 64,
    status: 'upcoming',
    isLive: false,
    tag: 'UPCOMING',
    badgeClass: 'badge-upcoming',
    googleMeetUrl: 'https://meet.google.com/new',
    meetUrl: 'https://meet.google.com/new',
    meetCode: 'gsc-assembly-eve',
    zoomMeetingId: 'gsc-assembly-eve',
    zoomPasscode: 'OPEN',
    zoomDirectUrl: 'https://meet.google.com/new',
    zoomAppUrl: 'https://meet.google.com/new',
    zoomWebUrl: 'https://meet.google.com/new',
    description: 'Rapid speech phraseography, advanced parliamentary contractions, and high-speed multi-speaker debate capture conducted in exclusive Google Meet cohort.',
    todayTopic: 'Lok Sabha Finance Bill Clause-by-Clause Rapid Dictation',
    passageSnippet: "The Finance Bill was taken up for consideration in the Lok Sabha. Several amendments moved by the Hon'ble members from both Treasury and Opposition benches were examined clause by clause...",
    roomNo: 'Google Meet Room #04 (Executive Chamber)',
    mode: 'Elite Google Meet Live Call + Rapid Transcription',
    difficulty: 'Elite',
    keyOutlines: [
      { stroke: 'F-N-N-S // B-L', phrase: 'Finance Bill', rule: 'Intersected standard legal phrase', path: [[40, 30], [70, 70], [90, 50], [120, 30]] },
      { stroke: 'L-K // S-B-H', phrase: 'Lok Sabha', rule: 'Capitalized parliamentary symbol', path: [[30, 40], [70, 40], [100, 70], [120, 30]] },
      { stroke: 'T-R-Z-R // B-N-CH', phrase: 'Treasury Benches', rule: 'Double length principle', path: [[40, 30], [80, 50], [110, 50], [140, 70]] }
    ]
  }
];

export const INITIAL_TRANSACTIONS = [
  { id: "TXN-98421", student: "Shadab Khan", rollNo: "SP-2026-084", plan: "Monthly Test Series (Auto-Renews)", amount: 350, mode: "UPI (Paytm)", date: "Today, 14:20", billingCycle: "Monthly Subscription", status: "Auto-Verified" },
  { id: "TXN-98420", student: "Vishnupriya S.", rollNo: "SP-2026-005", plan: "12-Month Annual Career Master", amount: 2000, mode: "UPI (GPay)", date: "Today, 11:05", billingCycle: "Annual", status: "Auto-Verified" },
  { id: "TXN-98419", student: "Rakesh Ranjan", rollNo: "SP-2026-092", plan: "Monthly Test Series", amount: 350, mode: "Debit Card", date: "Yesterday, 19:40", billingCycle: "Monthly Subscription", status: "Auto-Verified" },
  { id: "TXN-98418", student: "Pooja Verma", rollNo: "SP-2026-033", plan: "High Court Judicial Speed Series", amount: 700, mode: "UPI (PhonePe)", date: "Yesterday, 16:15", billingCycle: "Monthly Course", status: "Auto-Verified" },
  { id: "TXN-98417", student: "Sagar Kumar Singh", rollNo: "SP-2026-009", plan: "6-Month Pro Scholar", amount: 1100, mode: "Net Banking", date: "09 Oct 2026", billingCycle: "6-Month", status: "Auto-Verified" },
  { id: "TXN-98416", student: "Vikramaditya Roy", rollNo: "SP-2026-041", plan: "1-Day Skill Sprint", amount: 30, mode: "UPI (BHIM)", date: "08 Oct 2026", billingCycle: "1-Day Pass", status: "Auto-Verified" }
];

export const INITIAL_ACADEMY_COURSES = [
  {
    id: 'course-pitman',
    title: 'English Shorthand (Pitman Shorthand)',
    category: 'Shorthand Course (English)',
    badge: 'SSC & High Court Special',
    tagColor: 'badge-blue',
    speedTarget: '60, 80, 100 & 120 WPM',
    duration: '3 to 4 Months',
    fee: '₹4,500 (Complete)',
    description: 'Learn English Shorthand from Basic to Advanced Level with systematic guidance and practical training. This course is specially designed for students preparing for SSC Stenographer, High Court Stenographer, Personal Assistant (PA), Private Secretary (PS) and other government stenographer examinations.',
    syllabus: [
      'Basic to Advanced Shorthand Training',
      'Pitman Shorthand Theory (Consonants & Vowels)',
      'Grammalogues and Phraseography',
      'Short Forms and Special Rules',
      'Word Formation and Sentence Practice',
      'Daily Dictation Practice',
      'Speed Development: 60, 80, 100 and 120 WPM',
      'Transcription Practice & Accuracy Improvement Techniques',
      'Exam-Oriented Mock Tests (SSC, High Court, PA/PS)'
    ],
    mode: 'Classroom (Gaya Center) + Online Audio Portal Access',
    popular: true
  },
  {
    id: 'course-hindi-steno',
    title: 'Hindi Shorthand (हिंदी आशुलिपि)',
    category: 'Shorthand Course (Hindi)',
    badge: 'Hindi Steno & Court Special',
    tagColor: 'badge-amber',
    speedTarget: '50, 80, 100 & 120+ WPM',
    duration: '3 to 6 Months',
    fee: '₹6,000 (Complete)',
    description: 'Learn Hindi Shorthand from Basic to Advanced Level through practical classes, regular dictation and transcription practice. This course is designed for students preparing for Hindi Stenographer, Court Stenographer and various government recruitment examinations.',
    syllabus: [
      'Basic Hindi Shorthand Theory',
      'Hindi Shorthand Signs and Symbols',
      'Vowels and Consonants (स्वर एवं व्यंजन)',
      'Word Formation and Sentence Writing',
      'Shorthand Rules and Principles',
      'Daily Hindi Dictation Practice',
      'Speed Practice (50, 80, 100 & 120 WPM)',
      'Reading and Transcription (Kruti Dev 010 & Mangal)',
      'Accuracy Improvement Techniques',
      'Exam-Oriented Practice Tests'
    ],
    mode: 'Classroom (Gaya Center) + Online Audio Portal Access',
    popular: true
  },
  {
    id: 'course-english-typing',
    title: 'English Typing & Computer Typing Skills',
    category: 'Typing Course (English)',
    badge: 'Speed & Accuracy Mastery',
    tagColor: 'badge-purple',
    speedTarget: '30, 35, 40, 50 & 60+ WPM',
    duration: '1 to 3 Months',
    fee: '₹1,500 (Complete)',
    description: 'Develop professional English typing skills with proper finger placement, keyboard techniques and regular practical exercises. This course focuses on typing speed, accuracy and computer-based typing examination preparation.',
    syllabus: [
      'Keyboard Introduction',
      'Home Row and Finger Placement',
      'Touch Typing Techniques',
      'Word and Sentence Practice',
      'Paragraph Typing',
      'Speed Building Exercises',
      'Accuracy Improvement',
      'Online Typing Software Practice',
      'Computer-Based Typing Tests',
      'Speed Target: 30, 35, 40, 50 and 60+ WPM'
    ],
    mode: 'Classroom (Gaya Center) + Online Typing Software Access',
    popular: true
  },
  {
    id: 'course-hindi-typing',
    title: 'Hindi Typing & Hindi Computer Typing',
    category: 'Typing Course (Hindi)',
    badge: 'Kruti Dev & Mangal Special',
    tagColor: 'badge-amber',
    speedTarget: '30 → 50+ WPM',
    duration: '1 to 3 Months',
    fee: '₹1,500 (Complete)',
    description: 'Learn Hindi typing with practical keyboard training and regular typing exercises. This course is designed for students preparing for government typing examinations and office-related computer work.',
    syllabus: [
      'Hindi Keyboard Introduction',
      'Kruti Dev 010 Typing Mastery',
      'Mangal Font Typing (Inscript Layout)',
      'Remington (GAIL / CBI) Keyboard Layout',
      'Word and Sentence Practice',
      'Paragraph Typing Exercises',
      'Speed and Accuracy Development',
      'Online Hindi Typing Software Practice',
      'Government Exam-Oriented Practice Tests'
    ],
    mode: 'Classroom (Gaya Center) + Online Typing Software Access',
    popular: true
  },
  {
    id: 'course-bilingual-typing',
    title: 'English & Hindi Typing',
    category: 'Typing Course (Bilingual)',
    badge: 'Dual-Language Mastery',
    tagColor: 'badge-blue',
    speedTarget: '30 → 60+ WPM (Both Languages)',
    duration: '2 to 3 Months',
    fee: '₹2,500 (Complete)',
    description: 'Master both English (QWERTY) and Hindi (Kruti Dev 010 & Mangal Inscript) typing in a single comprehensive course. Specially designed for students preparing for High Court, Civil Court, BSSC, and Central/State government clerk examinations requiring bilingual typing proficiency.',
    syllabus: [
      'English QWERTY Touch Typing Mastery',
      'Hindi Keyboard Training (Kruti Dev 010 Layout)',
      'Hindi Mangal Inscript Unicode Font Mastery',
      'Remington (GAIL / CBI) Standard Keyboard Layout',
      'Bilingual Word, Sentence & Paragraph Practice',
      'Dual-Language Speed Building Exercises (30 to 60+ WPM)',
      'Real-Time Accuracy Improvement & Error Reduction',
      'Online Bilingual Typing Software Practice',
      'Court & Government Examination Simulated Tests'
    ],
    mode: 'Classroom (Gaya Center) + Online Typing Software Access',
    popular: true
  },
  {
    id: 'course-court',
    title: 'High Court Judicial Speed & Legal Series',
    category: 'Judicial Bench',
    badge: 'Patna & Jharkhand HC',
    tagColor: 'badge-emerald',
    speedTarget: '80 → 110 WPM',
    duration: '2 to 3 Months',
    fee: '₹700 / Month',
    description: 'Specialized courtroom transcription batch designed specifically for Patna High Court, Jharkhand Civil Courts, and State Judiciary Stenographer exams.',
    syllabus: [
      'Authentic High Court Criminal & Civil Judgment Audio',
      'Legal Phrasing, Latin Maxims & Judicial Nomenclature',
      'Enforced 5-Minute Shorthand Reading Room Clock',
      'Strict Backspace Lock & Mechanical Keyboard Simulation',
      'Previous 10 Years Solved High Court Dictations'
    ],
    mode: 'Dual Mode: Offline Gaya Center or Online Portal',
    popular: false
  },
  {
    id: 'course-ssc',
    title: 'SSC Stenographer Grade C & D Crash Batch',
    category: 'Central Govt',
    badge: 'SSC Grade C & D',
    tagColor: 'badge-amber',
    speedTarget: '80 & 100 WPM',
    duration: '3 Months Intensive',
    fee: '₹350 / Month (Pass)',
    description: 'Targeted preparation for Staff Selection Commission Grade C and D skill tests with real exam audio speed fluctuations and automated error calculation.',
    syllabus: [
      'Parliamentary Speeches & Government Budget Passages',
      'SSC Strict Mistake Formula (Full & Half Mistake Evaluation)',
      'Daily 8:00 AM & 5:00 PM Live Speed Benchmark Tests',
      'All-India Batch Rank & Percentile Scorecards',
      'Kruti Dev 010 & Mangal Inscript Hindi Transcription'
    ],
    mode: 'Daily Live Dictation + Unlimited Audio Archive',
    popular: false
  },
  {
    id: 'course-diplomas',
    title: 'Computer Diplomas & Certified Typing (DCA / ADCA)',
    category: 'Govt Diplomas',
    badge: 'Govt. Recognized',
    tagColor: 'badge-purple',
    speedTarget: '30 → 50+ WPM Typing',
    duration: '6 to 12 Months',
    fee: 'Nominal Registration',
    description: 'The institute provides highly practical courses in Shorthand, Typing, and Advanced Diploma in Computer Applications (ADCA), DCA, TALLY etc., designed to help students build speed, accuracy, and efficiency for career growth in Government and private sectors. Alongside shorthand and typing, the ADCA program covers essential computer skills such as MS Office, Internet Applications, Tally, and more.',
    syllabus: [
      'ADCA (1 Year) & DCA (6 Months) Complete Computer Syllabus',
      'MS Office Suite (Word, Excel, PowerPoint) & Internet Applications',
      'Tally Prime with GST Invoicing & Accounting',
      'English QWERTY & Hindi (Kruti Dev / Mangal) Typing Speed Studio',
      'Career-Oriented Training for Steno, Data Entry & Clerical Roles',
      'Certificate Verification System with Official QR Code'
    ],
    mode: 'Gaya Offline Lab & Document Verification Support',
    popular: false
  }
];

