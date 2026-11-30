/* =========================================================
   MEDIONTIME – COMPLETE CHATBOT JAVASCRIPT (10 LANGUAGES)
   Aarogya | English | Hindi | Marathi | Bengali | Tamil |
   Telugu | Gujarati | Kannada | Malayalam | Punjabi
   ========================================================= */
/* 1. BASIC SETUP */
const $ = s => document.querySelector(s);
const svg = $('#svg');
const stage = $('#stage');
const cap = $('#cap');
/* Order matters: every text array below follows this order. */
const LANGS = ['en', 'hi', 'mr', 'bn', 'ta', 'te', 'gu', 'kn', 'ml', 'pa'];
const I = Object.fromEntries(LANGS.map((c, i) => [c, i]));
const LC = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  gu: 'gu-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN'
};
/* Speech-RECOGNITION codes (Chrome needs a special one for Punjabi) */
const RL = { pa: 'pa-Guru-IN' };
const LNAME = {
  en: 'English',
  hi: 'हिंदी',
  mr: 'मराठी',
  bn: 'বাংলা',
  ta: 'தமிழ்',
  te: 'తెలుగు',
  gu: 'ગુજરાતી',
  kn: 'ಕನ್ನಡ',
  ml: 'മലയാളം',
  pa: 'ਪੰਜਾਬੀ'
};
const today = () => new Date().toDateString();
const mins = t => {
  const [a, b] = t.split(':');
  return Number(a) * 60 + Number(b);
};
/* ---------- 12-HOUR CLOCK ----------
   Times are stored as 24-hour "HH:MM" (safe for comparing),
   but everything the person sees or hears is 12-hour. */
const pad = n => String(n).padStart(2, '0');
function parts12(t) {
  const [h, m] = t.split(':').map(Number);
  return { h: h % 12 || 12, m, ap: h >= 12 ? 'PM' : 'AM' };
}
/* On screen: 8:00 AM */
const fmt12 = t => {
  const p = parts12(t);
  return p.h + ':' + pad(p.m) + ' ' + p.ap;
};
/* From the editor's three drop-downs back to "HH:MM" */
const to24 = (h, m, ap) => {
  let H = Number(h) % 12;
  if (ap === 'PM') H += 12;
  return pad(H) + ':' + pad(Number(m));
};
/* Spoken: English "8:00 AM", others "सुबह 8:00" (morning / afternoon / evening / night) */
const PERIOD = {
  hi: ['सुबह', 'दोपहर', 'शाम', 'रात'],
  mr: ['सकाळी', 'दुपारी', 'संध्याकाळी', 'रात्री'],
  bn: ['সকাল', 'দুপুর', 'বিকেল', 'রাত'],
  ta: ['காலை', 'மதியம்', 'மாலை', 'இரவு'],
  te: ['ఉదయం', 'మధ్యాహ్నం', 'సాయంత్రం', 'రాత్రి'],
  gu: ['સવારે', 'બપોરે', 'સાંજે', 'રાત્રે'],
  kn: ['ಬೆಳಿಗ್ಗೆ', 'ಮಧ್ಯಾಹ್ನ', 'ಸಂಜೆ', 'ರಾತ್ರಿ'],
  ml: ['രാവിലെ', 'ഉച്ചയ്ക്ക്', 'വൈകുന്നേരം', 'രാത്രി'],
  pa: ['ਸਵੇਰੇ', 'ਦੁਪਹਿਰ', 'ਸ਼ਾਮ', 'ਰਾਤ']
};
function fmtSay(t) {
  if (lang === 'en' || !PERIOD[lang]) return fmt12(t);
  const [H, M] = t.split(':').map(Number);
  const k = H >= 5 && H < 12 ? 0 : H >= 12 && H < 16 ? 1 : H >= 16 && H < 20 ? 2 : 3;
  return PERIOD[lang][k] + ' ' + (H % 12 || 12) + ':' + pad(M);
}
const def = {
  name: 'Dadi',
  sos: '112',
  sc: '',
  meds: [
    { n: 'BP tablet', t: '08:00', s: 30, tk: '' },
    { n: 'Sugar tablet', t: '14:00', s: 20, tk: '' },
    { n: 'Vitamin D', t: '20:00', s: 4, tk: '' }
  ]
};
let D;
try {
  D = JSON.parse(localStorage.getItem('mot'));
} catch (e) {
  D = null;
}
if (!D || !Array.isArray(D.meds)) {
  D = JSON.parse(JSON.stringify(def));
}
D.name ||= 'Dadi';
D.sos ||= '112';
D.tg = Object.assign({ token: '', ward: '', self: '', names: {} }, D.tg || {});
D.tg.names = D.tg.names || {};
D.meds = D.meds.map(m => ({
  n: String(m.n || 'Medicine'),
  t: /^\d{2}:\d{2}$/.test(m.t) ? m.t : '08:00',
  s: Math.max(0, Number(m.s) || 0),
  tk: m.tk || ''
}));
const save = () => {
  try {
    localStorage.setItem('mot', JSON.stringify(D));
  } catch (e) {
    console.error('Could not save medicine data:', e);
  }
};
/* Optional Sarvam AI voice (supports all 10 languages).
   Keep the key empty to use browser speech. */
const SARVAM = {
  key: '',
  model: 'bulbul:v2',
  speaker: 'anushka'
};
/* Preferred browser voice names (Windows/Edge/Chrome). Falls back to any voice. */
/* Telegram family alerts.
   token = from @BotFather. ward = family member's chat ID (gets alerts).
   self = the patient's own chat ID (optional, also gets the reminder).
   You can also type these in the settings (gear icon) instead. */
const TELEGRAM = {
  token: '',
  ward: '',
  self: ''
};
const VOICE_PREF = {
  en: /Neerja|Heera|Google/i,
  hi: /Swara|Kalpana|Google/i,
  mr: /Aarohi|Google/i,
  bn: /Tanishaa|Google/i,
  ta: /Pallavi|Google/i,
  te: /Shruti|Google/i,
  gu: /Dhwani|Google/i,
  kn: /Sapna|Google/i,
  ml: /Sobhana|Google/i,
  pa: /Google/i
};
/* 2. CHATBOT LANGUAGE CONTENT
   Order: en, hi, mr, bn, ta, te, gu, kn, ml, pa */
const T = {
  intro: [
    'Namaste! I am Aarogya. I will remind you about your medicines.',
    'नमस्ते! मैं आरोग्य हूँ। मैं आपको दवा का समय याद दिलाऊँगी।',
    'नमस्कार! मी आरोग्य आहे. मी तुम्हाला औषधांची आठवण करून देईन.',
    'নমস্কার! আমি আরোগ্য। আমি আপনাকে ওষুধের সময় মনে করিয়ে দেব।',
    'வணக்கம்! நான் ஆரோக்யா. உங்கள் மருந்துகளை நினைவூட்டுவேன்.',
    'నమస్కారం! నేను ఆరోగ్య. మీ మందులను గుర్తు చేస్తాను.',
    'નમસ્તે! હું આરોગ્ય છું. હું તમને દવાઓની યાદ અપાવીશ.',
    'ನಮಸ್ಕಾರ! ನಾನು ಆರೋಗ್ಯ. ನಿಮ್ಮ ಔಷಧಿಗಳನ್ನು ನೆನಪಿಸುತ್ತೇನೆ.',
    'നമസ്കാരം! ഞാൻ ആരോഗ്യ. നിങ്ങളുടെ മരുന്നുകൾ ഞാൻ ഓർമ്മിപ്പിക്കും.',
    'ਸਤ ਸ੍ਰੀ ਅਕਾਲ! ਮੈਂ ਆਰੋਗਯ ਹਾਂ। ਮੈਂ ਤੁਹਾਨੂੰ ਦਵਾਈਆਂ ਦੀ ਯਾਦ ਕਰਵਾਵਾਂਗੀ।'
  ],
  /* Spoken in Hindi + English; the screen also shows 10 language buttons. */
  ask: 'नमस्ते! आप कौन सी भाषा में बात करना चाहेंगे? Please say your language, or tap a button.',
  lok: [
    'Okay, let us talk in English.',
    'ठीक है, हिंदी में बात करते हैं।',
    'ठीक आहे, मराठीत बोलूया.',
    'ঠিক আছে, বাংলায় কথা বলি।',
    'சரி, தமிழில் பேசுவோம்.',
    'సరే, తెలుగులో మాట్లాడుకుందాం.',
    'ઠીક છે, ગુજરાતીમાં વાત કરીએ.',
    'ಸರಿ, ಕನ್ನಡದಲ್ಲಿ ಮಾತನಾಡೋಣ.',
    'ശരി, മലയാളത്തിൽ സംസാരിക്കാം.',
    'ਠੀਕ ਹੈ, ਪੰਜਾਬੀ ਵਿੱਚ ਗੱਲ ਕਰੀਏ।'
  ],
  hi: [
    'Hello!', 'हेलो!', 'हॅलो!', 'হ্যালো!', 'ஹலோ!',
    'హలో!', 'હેલો!', 'ಹಲೋ!', 'ഹലോ!', 'ਹੈਲੋ!'
  ],
  nm: [
    'Namaste!', 'नमस्ते!', 'नमस्कार!', 'নমস্কার!', 'வணக்கம்!',
    'నమస్కారం!', 'નમસ્તે!', 'ನಮಸ್ಕಾರ!', 'നമസ്കാരം!', 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ!'
  ],
  who: [
    'I am Aarogya, your medicine buddy.',
    'मैं आरोग्य हूँ, आपकी दवा की साथी।',
    'मी आरोग्य आहे, तुमची औषधांची सोबती.',
    'আমি আরোগ্য, আপনার ওষুধের সঙ্গী।',
    'நான் ஆரோக்யா, உங்கள் மருந்து தோழி.',
    'నేను ఆరోగ్య, మీ మందుల నేస్తాన్ని.',
    'હું આરોગ્ય છું, તમારી દવાની સાથી.',
    'ನಾನು ಆರೋಗ್ಯ, ನಿಮ್ಮ ಔಷಧಿಯ ಸಂಗಾತಿ.',
    'ഞാൻ ആരോഗ്യ, നിങ്ങളുടെ മരുന്നിന്റെ കൂട്ടുകാരി.',
    'ਮੈਂ ਆਰੋਗਯ ਹਾਂ, ਤੁਹਾਡੀ ਦਵਾਈ ਦੀ ਸਾਥਣ।'
  ],
  how: [
    'I am very well, thank you!',
    'मैं बिल्कुल ठीक हूँ, धन्यवाद!',
    'मी अगदी छान आहे, धन्यवाद!',
    'আমি খুব ভালো আছি, ধন্যবাদ!',
    'நான் நன்றாக இருக்கிறேன், நன்றி!',
    'నేను చాలా బాగున్నాను, ధన్యవాదాలు!',
    'હું બિલકુલ સારી છું, આભાર!',
    'ನಾನು ತುಂಬಾ ಚೆನ್ನಾಗಿದ್ದೇನೆ, ಧನ್ಯವಾದ!',
    'ഞാൻ വളരെ സുഖമായിരിക്കുന്നു, നന്ദി!',
    'ਮੈਂ ਬਿਲਕੁਲ ਠੀਕ ਹਾਂ, ਧੰਨਵਾਦ!'
  ],
  ok: [
    'Great! I have noted it.',
    'बहुत अच्छा! मैंने लिख लिया।',
    'छान! मी नोंद केली.',
    'দারুণ! আমি লিখে নিয়েছি।',
    'மிக நல்லது! குறித்துக்கொண்டேன்.',
    'చాలా బాగుంది! నోట్ చేసుకున్నాను.',
    'બહુ સરસ! મેં નોંધ કરી લીધી.',
    'ತುಂಬಾ ಒಳ್ಳೆಯದು! ಬರೆದುಕೊಂಡೆ.',
    'വളരെ നന്നായി! ഞാൻ കുറിച്ചു.',
    'ਬਹੁਤ ਵਧੀਆ! ਮੈਂ ਨੋਟ ਕਰ ਲਿਆ।'
  ],
  lat: [
    'Okay, I will ask again in ten minutes.',
    'ठीक है, मैं दस मिनट बाद फिर पूछूँगी।',
    'ठीक आहे, मी दहा मिनिटांनी पुन्हा विचारेन.',
    'ঠিক আছে, আমি দশ মিনিট পরে আবার জিজ্ঞেস করব।',
    'சரி, பத்து நிமிடம் கழித்து மீண்டும் கேட்கிறேன்.',
    'సరే, పది నిమిషాల తర్వాత మళ్ళీ అడుగుతాను.',
    'ઠીક છે, હું દસ મિનિટ પછી ફરી પૂછીશ.',
    'ಸರಿ, ಹತ್ತು ನಿಮಿಷಗಳ ನಂತರ ಮತ್ತೆ ಕೇಳುತ್ತೇನೆ.',
    'ശരി, പത്തു മിനിറ്റിനു ശേഷം വീണ്ടും ചോദിക്കാം.',
    'ਠੀਕ ਹੈ, ਮੈਂ ਦਸ ਮਿੰਟ ਬਾਅਦ ਫਿਰ ਪੁੱਛਾਂਗੀ।'
  ],
  none: [
    'No medicine is pending right now.',
    'अभी कोई दवा बाकी नहीं है।',
    'आत्ता कोणतेही औषध बाकी नाही.',
    'এখন কোনো ওষুধ বাকি নেই।',
    'இப்போது எந்த மருந்தும் மீதமில்லை.',
    'ఇప్పుడు ఏ మందూ మిగిలి లేదు.',
    'હમણાં કોઈ દવા બાકી નથી.',
    'ಈಗ ಯಾವುದೇ ಔಷಧಿ ಬಾಕಿ ಇಲ್ಲ.',
    'ഇപ്പോൾ ഒരു മരുന്നും ബാക്കിയില്ല.',
    'ਹੁਣ ਕੋਈ ਦਵਾਈ ਬਾਕੀ ਨਹੀਂ ਹੈ।'
  ],
  done: [
    'All doses are done today. Well done!',
    'आज की सारी दवाइयाँ हो गईं। शाबाश!',
    'आजची सर्व औषधे झाली. शाबास!',
    'আজকের সব ওষুধ খাওয়া হয়ে গেছে। চমৎকার!',
    'இன்றைய எல்லா மருந்துகளும் முடிந்தன. சபாஷ்!',
    'ఈ రోజు మందులన్నీ అయ్యాయి. భేష్!',
    'આજની બધી દવાઓ લેવાઈ ગઈ. શાબાશ!',
    'ಇಂದಿನ ಎಲ್ಲಾ ಔಷಧಿಗಳು ಆಯಿತು. ಶಭಾಷ್!',
    'ഇന്നത്തെ എല്ലാ മരുന്നുകളും കഴിഞ്ഞു. നന്നായി!',
    'ਅੱਜ ਦੀਆਂ ਸਾਰੀਆਂ ਦਵਾਈਆਂ ਹੋ ਗਈਆਂ। ਸ਼ਾਬਾਸ਼!'
  ],
  list: a => [
    'Today you need: ' + a + '.',
    'आज आपको ये दवाइयाँ लेनी हैं: ' + a + '।',
    'आज तुम्हाला ही औषधे घ्यायची आहेत: ' + a + '.',
    'আজ আপনাকে এই ওষুধগুলো খেতে হবে: ' + a + '।',
    'இன்று நீங்கள் இந்த மருந்துகளை எடுக்க வேண்டும்: ' + a + '.',
    'ఈ రోజు మీరు ఈ మందులు వేసుకోవాలి: ' + a + '.',
    'આજે તમારે આ દવાઓ લેવાની છે: ' + a + '.',
    'ಇಂದು ನೀವು ಈ ಔಷಧಿಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಬೇಕು: ' + a + '.',
    'ഇന്ന് നിങ്ങൾ ഈ മരുന്നുകൾ കഴിക്കണം: ' + a + '.',
    'ਅੱਜ ਤੁਹਾਨੂੰ ਇਹ ਦਵਾਈਆਂ ਲੈਣੀਆਂ ਹਨ: ' + a + '।'
  ],
  low: (n, s) => [
    'Only ' + s + ' ' + n + ' tablets left. Please order more.',
    n + ' की सिर्फ़ ' + s + ' गोलियाँ बची हैं। कृपया नई मँगवा लें।',
    n + ' च्या फक्त ' + s + ' गोळ्या उरल्या आहेत. कृपया नवीन मागवा.',
    n + '-এর মাত্র ' + s + 'টি ট্যাবলেট বাকি আছে। অনুগ্রহ করে নতুন আনিয়ে নিন।',
    n + ' மாத்திரைகள் ' + s + ' மட்டுமே உள்ளன. தயவுசெய்து புதியதை வாங்குங்கள்.',
    n + ' మాత్రలు ' + s + ' మాత్రమే మిగిలాయి. దయచేసి కొత్తవి తెప్పించండి.',
    n + 'ની માત્ર ' + s + ' ગોળીઓ બાકી છે. કૃપા કરીને નવી મંગાવો.',
    n + ' ಮಾತ್ರೆಗಳು ' + s + ' ಮಾತ್ರ ಉಳಿದಿವೆ. ದಯವಿಟ್ಟು ಹೊಸದನ್ನು ತರಿಸಿ.',
    n + ' ഗുളികകൾ ' + s + ' എണ്ണം മാത്രം ബാക്കിയുണ്ട്. ദയവായി പുതിയത് വാങ്ങുക.',
    n + ' ਦੀਆਂ ਸਿਰਫ਼ ' + s + ' ਗੋਲੀਆਂ ਬਚੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਨਵੀਆਂ ਮੰਗਵਾ ਲਓ।'
  ],
  rem: (p, m) => [
    p + ', did you take your ' + m + '?',
    p + ', ' + m + ' की दवा ले ली क्या?',
    p + ', ' + m + ' चे औषध घेतले का?',
    p + ', আপনি কি ' + m + ' ওষুধ খেয়েছেন?',
    p + ', ' + m + ' மருந்தை எடுத்துக்கொண்டீர்களா?',
    p + ', ' + m + ' మందు వేసుకున్నారా?',
    p + ', ' + m + 'ની દવા લીધી?',
    p + ', ' + m + ' ಔಷಧಿ ತೆಗೆದುಕೊಂಡಿರಾ?',
    p + ', ' + m + ' മരുന്ന് കഴിച്ചോ?',
    p + ', ' + m + ' ਦੀ ਦਵਾਈ ਲੈ ਲਈ?'
  ],
  sI: [
    'Let us check your tablets.',
    'चलिए, गोलियाँ गिनते हैं।',
    'चला, गोळ्या मोजूया.',
    'চলুন, ট্যাবলেট গুনে দেখি।',
    'வாங்க, மாத்திரைகளை எண்ணிப் பார்ப்போம்.',
    'రండి, మాత్రలు లెక్కిద్దాం.',
    'ચાલો, ગોળીઓ ગણીએ.',
    'ಬನ್ನಿ, ಮಾತ್ರೆಗಳನ್ನು ಎಣಿಸೋಣ.',
    'വരൂ, ഗുളികകൾ എണ്ണി നോക്കാം.',
    'ਚੱਲੋ, ਗੋਲੀਆਂ ਗਿਣੀਏ।'
  ],
  st: (n, s) => [
    n + ': ' + s + ' tablets left.',
    n + ': ' + s + ' गोलियाँ बाकी हैं।',
    n + ': ' + s + ' गोळ्या बाकी आहेत.',
    n + ': ' + s + 'টি ট্যাবলেট বাকি।',
    n + ': ' + s + ' மாத்திரைகள் மீதம்.',
    n + ': ' + s + ' మాత్రలు మిగిలాయి.',
    n + ': ' + s + ' ગોળીઓ બાકી છે.',
    n + ': ' + s + ' ಮಾತ್ರೆಗಳು ಉಳಿದಿವೆ.',
    n + ': ' + s + ' ഗുളികകൾ ബാക്കി.',
    n + ': ' + s + ' ਗੋਲੀਆਂ ਬਾਕੀ ਹਨ।'
  ],
  sos: [
    'I am here. Tap the red button to call for help.',
    'मैं यहाँ हूँ। मदद के लिए लाल बटन दबाइए।',
    'मी इथे आहे. मदतीसाठी लाल बटन दाबा.',
    'আমি আছি। সাহায্যের জন্য লাল বোতাম চাপুন।',
    'நான் இங்கே இருக்கிறேன். உதவிக்கு சிவப்பு பொத்தானை அழுத்துங்கள்.',
    'నేను ఇక్కడే ఉన్నాను. సహాయం కోసం ఎరుపు బటన్ నొక్కండి.',
    'હું અહીં છું. મદદ માટે લાલ બટન દબાવો.',
    'ನಾನು ಇಲ್ಲಿದ್ದೇನೆ. ಸಹಾಯಕ್ಕಾಗಿ ಕೆಂಪು ಬಟನ್ ಒತ್ತಿ.',
    'ഞാൻ ഇവിടെയുണ്ട്. സഹായത്തിന് ചുവന്ന ബട്ടൺ അമർത്തുക.',
    'ਮੈਂ ਇੱਥੇ ਹਾਂ। ਮਦਦ ਲਈ ਲਾਲ ਬਟਨ ਦਬਾਓ।'
  ],
  nt: [
    'Good night. Sleep well.',
    'शुभ रात्रि। आराम से सोइए।',
    'शुभ रात्री. छान झोपा.',
    'শুভ রাত্রি। ভালো করে ঘুমান।',
    'இனிய இரவு. நன்றாக தூங்குங்கள்.',
    'శుభ రాత్రి. హాయిగా నిద్రపోండి.',
    'શુભ રાત્રિ. આરામથી સૂઈ જાઓ.',
    'ಶುಭ ರಾತ್ರಿ. ಚೆನ್ನಾಗಿ ನಿದ್ರಿಸಿ.',
    'ശുഭരാത്രി. സുഖമായി ഉറങ്ങൂ.',
    'ਸ਼ੁਭ ਰਾਤ੍ਰੀ। ਆਰਾਮ ਨਾਲ ਸੌਂਵੋ।'
  ],
  again: [
    'Sorry, please say that again.',
    'माफ़ कीजिए, कृपया फिर से बोलिए।',
    'माफ करा, कृपया पुन्हा सांगा.',
    'দুঃখিত, অনুগ্রহ করে আবার বলুন।',
    'மன்னிக்கவும், தயவுசெய்து மீண்டும் சொல்லுங்கள்.',
    'క్షమించండి, దయచేసి మళ్ళీ చెప్పండి.',
    'માફ કરશો, કૃપા કરીને ફરી બોલો.',
    'ಕ್ಷಮಿಸಿ, ದಯವಿಟ್ಟು ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ.',
    'ക്ഷമിക്കണം, ദയവായി ഒന്നുകൂടി പറയൂ.',
    'ਮਾਫ਼ ਕਰਨਾ, ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਬੋਲੋ।'
  ],
  /* Medical-advice questions (dose, side effects, empty stomach...) */
  adv: [
    'I cannot advise on doses or side effects. Please ask your doctor or pharmacist.',
    'मैं खुराक या साइड इफेक्ट के बारे में सलाह नहीं दे सकती। कृपया अपने डॉक्टर या दवा विक्रेता से पूछिए।',
    'मी डोस किंवा दुष्परिणामांबद्दल सल्ला देऊ शकत नाही. कृपया तुमच्या डॉक्टरांना किंवा औषध विक्रेत्याला विचारा.',
    'আমি ডোজ বা পার্শ্বপ্রতিক্রিয়া নিয়ে পরামর্শ দিতে পারি না। অনুগ্রহ করে আপনার ডাক্তার বা ওষুধের দোকানদারকে জিজ্ঞেস করুন।',
    'மருந்தளவு அல்லது பக்க விளைவுகள் பற்றி நான் ஆலோசனை சொல்ல முடியாது. தயவுசெய்து உங்கள் மருத்துவர் அல்லது மருந்தாளரிடம் கேளுங்கள்.',
    'మోతాదు లేదా దుష్ప్రభావాల గురించి నేను సలహా ఇవ్వలేను. దయచేసి మీ డాక్టర్ లేదా ఫార్మసిస్ట్‌ను అడగండి.',
    'હું ડોઝ કે આડઅસર વિશે સલાહ આપી શકતી નથી. કૃપા કરીને તમારા ડૉક્ટર અથવા ફાર્માસિસ્ટને પૂછો.',
    'ಡೋಸ್ ಅಥವಾ ಅಡ್ಡ ಪರಿಣಾಮಗಳ ಬಗ್ಗೆ ನಾನು ಸಲಹೆ ನೀಡಲಾರೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವೈದ್ಯರನ್ನು ಅಥವಾ ಔಷಧಿಕಾರರನ್ನು ಕೇಳಿ.',
    'ഡോസിനെക്കുറിച്ചോ പാർശ്വഫലങ്ങളെക്കുറിച്ചോ എനിക്ക് ഉപദേശം നൽകാനാവില്ല. ദയവായി നിങ്ങളുടെ ഡോക്ടറോടോ ഫാർമസിസ്റ്റിനോടോ ചോദിക്കൂ.',
    'ਮੈਂ ਖੁਰਾਕ ਜਾਂ ਸਾਈਡ ਇਫੈਕਟ ਬਾਰੇ ਸਲਾਹ ਨਹੀਂ ਦੇ ਸਕਦੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਡਾਕਟਰ ਜਾਂ ਕੈਮਿਸਟ ਤੋਂ ਪੁੱਛੋ।'
  ],
  sent: [
    'I have sent an emergency message to your family.',
    'मैंने आपके परिवार को आपातकालीन संदेश भेज दिया है।',
    'मी तुमच्या कुटुंबाला आणीबाणीचा संदेश पाठवला आहे.',
    'আমি আপনার পরিবারকে জরুরি বার্তা পাঠিয়েছি।',
    'உங்கள் குடும்பத்தினருக்கு அவசரச் செய்தி அனுப்பியுள்ளேன்.',
    'మీ కుటుంబ సభ్యులకు అత్యవసర సందేశం పంపాను.',
    'મેં તમારા પરિવારને કટોકટીનો સંદેશ મોકલ્યો છે.',
    'ನಿಮ್ಮ ಕುಟುಂಬಕ್ಕೆ ತುರ್ತು ಸಂದೇಶ ಕಳುಹಿಸಿದ್ದೇನೆ.',
    'നിങ്ങളുടെ കുടുംബത്തിന് അടിയന്തര സന്ദേശം അയച്ചിട്ടുണ്ട്.',
    'ਮੈਂ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਨੂੰ ਐਮਰਜੈਂਸੀ ਸੁਨੇਹਾ ਭੇਜ ਦਿੱਤਾ ਹੈ।'
  ],
  /* Friendly hint when a sentence is not understood (no "sorry") */
  try: [
    'You can ask me: which medicine is next, how many tablets are left, or the time.',
    'आप पूछ सकते हैं: अगली दवा कौन सी है, कितनी गोलियाँ बची हैं, या समय क्या हुआ है।',
    'तुम्ही विचारू शकता: पुढचे औषध कोणते, किती गोळ्या उरल्या, किंवा किती वाजले.',
    'আপনি জিজ্ঞেস করতে পারেন: পরের ওষুধ কোনটি, কতগুলো ট্যাবলেট বাকি, বা এখন কটা বাজে।',
    'நீங்கள் கேட்கலாம்: அடுத்த மருந்து எது, எத்தனை மாத்திரைகள் மீதம், அல்லது இப்போது மணி என்ன.',
    'మీరు అడగవచ్చు: తదుపరి మందు ఏది, ఎన్ని మాత్రలు మిగిలాయి, లేదా సమయం ఎంత.',
    'તમે પૂછી શકો: આગળની દવા કઈ છે, કેટલી ગોળીઓ બાકી છે, અથવા કેટલા વાગ્યા.',
    'ನೀವು ಕೇಳಬಹುದು: ಮುಂದಿನ ಔಷಧಿ ಯಾವುದು, ಎಷ್ಟು ಮಾತ್ರೆಗಳು ಉಳಿದಿವೆ, ಅಥವಾ ಸಮಯ ಎಷ್ಟು.',
    'നിങ്ങൾക്ക് ചോദിക്കാം: അടുത്ത മരുന്ന് ഏതാണ്, എത്ര ഗുളികകൾ ബാക്കിയുണ്ട്, അല്ലെങ്കിൽ സമയം എത്ര.',
    'ਤੁਸੀਂ ਪੁੱਛ ਸਕਦੇ ਹੋ: ਅਗਲੀ ਦਵਾਈ ਕਿਹੜੀ ਹੈ, ਕਿੰਨੀਆਂ ਗੋਲੀਆਂ ਬਾਕੀ ਹਨ, ਜਾਂ ਸਮਾਂ ਕੀ ਹੋਇਆ ਹੈ।'
  ]
};
const U = {
  ls: [
    'Listening…', 'सुन रही हूँ…', 'ऐकत आहे…', 'শুনছি…', 'கேட்கிறேன்…',
    'వింటున్నాను…', 'સાંભળી રહી છું…', 'ಕೇಳುತ್ತಿದ್ದೇನೆ…', 'കേൾക്കുന്നു…', 'ਸੁਣ ਰਹੀ ਹਾਂ…'
  ],
  tk: [
    'Taken', 'ले ली', 'घेतली', 'খেয়েছি', 'எடுத்தேன்',
    'వేసుకున్నాను', 'લીધી', 'ತೆಗೆದುಕೊಂಡೆ', 'കഴിച്ചു', 'ਲੈ ਲਈ'
  ],
  lt: [
    'Later', 'बाद में', 'नंतर', 'পরে', 'பிறகு',
    'తర్వాత', 'પછી', 'ನಂತರ', 'പിന്നീട്', 'ਬਾਅਦ ਵਿੱਚ'
  ],
  sos: [
    '📞 Call for help',
    '📞 मदद के लिए कॉल',
    '📞 मदतीसाठी कॉल',
    '📞 সাহায্যের জন্য কল',
    '📞 உதவிக்கு அழைக்க',
    '📞 సహాయం కోసం కాల్',
    '📞 મદદ માટે કૉલ',
    '📞 ಸಹಾಯಕ್ಕಾಗಿ ಕರೆ',
    '📞 സഹായത്തിനായി വിളിക്കുക',
    '📞 ਮਦਦ ਲਈ ਕਾਲ'
  ]
};
/* 3. APPLICATION STATE */
let lang = 'hi';
let rl = 'hi-IN';
let state = 'start';
let want = false;
let running = false;
let speaking = false;
let denied = false;
let rec = null;
let sid = 0;
let pt;
let askT;
let tries = 0;
let lastT = '';
let lastN = 0;
let lastBad = 0;
let cardI = -1;
let rc = {};
/* ONE snooze length used by the timer AND the spoken sentence (the sentences say ten minutes) */
const SNOOZE_MIN = 10;
let lastAskI = -1;
let activeAudio = null;
let recognitionError = '';
let recognitionRetryAt = 0;
let lastSaid = null;
let replaying = false;
const g = (x, ...a) =>
  typeof x === 'function' ? x(...a)[I[lang]] : x[I[lang]];
const base = () => {
  const h = new Date().getHours();
  return h >= 22 || h < 5 ? 'sleep' : 'idle';
};
/* 4. CHARACTER ANIMATIONS */
function setPose(p, ms = 3500) {
  clearTimeout(pt);
  svg.setAttribute('data-p', p);
  stage.classList.toggle('sosg', p === 'sos');
  if (p !== 'idle' && p !== 'sleep') {
    pt = setTimeout(() => {
      svg.setAttribute('data-p', base());
      stage.classList.remove('sosg');
    }, ms);
  }
}
function applyUI() {
  document.documentElement.lang = lang;
  $('#chip').textContent = '🎙 ' + g(U.ls);
  $('#ctk').textContent = g(U.tk);
  $('#clt').textContent = g(U.lt);
  $('#sosb').textContent = g(U.sos);
}
/* 5. SPEECH RECOGNITION */
const SR =
  window.SpeechRecognition ||
  window.webkitSpeechRecognition;
function chip(on) {
  $('#chip').classList.toggle('on', on);
  stage.classList.toggle('listen', on);
}
function warn(on, message) {
  const el = $('#warn');
  el.style.display = on ? 'block' : 'none';
  if (message) {
    el.textContent = message;
  }
}
function stopRec() {
  const old = rec;
  rec = null;
  running = false;
  chip(false);
  if (old) {
    old.onstart = null;
    old.onresult = null;
    old.onerror = null;
    old.onend = null;
    try {
      old.abort();
    } catch (e) {
      console.log('Recognition stop:', e);
    }
  }
}
function startRec() {
  if (
    !SR ||
    !want ||
    speaking ||
    running ||
    denied ||
    state === 'busy' ||
    state === 'start'
  ) return;
  if (Date.now() < recognitionRetryAt) return;
  try {
    const r = new SR();
    rec = r;
    r.lang = rl;
    r.continuous = false;
    r.interimResults = false;
    r.maxAlternatives = 3;
    running = true;
    r.onstart = () => {
      if (rec !== r) return;
      running = true;
      chip(true);
      warn(false);
      console.log('Aarogya listening:', rl);
    };
    r.onresult = event => {
      if (rec !== r || speaking) return;
      const result =
        event.results[event.results.length - 1];
      if (!result || !result.isFinal) return;
      const text = result[0].transcript.trim();
      console.log('Recognized speech:', text);
      if (!text) return;
      const now = Date.now();
      if (text === lastT && now - lastN < 1500) return;
      lastT = text;
      lastN = now;
      handle(text.toLowerCase());
    };
    r.onerror = event => {
      if (rec !== r) return;
      recognitionError = event.error;
      console.error('Speech recognition error:', event.error);
      if (
        event.error === 'not-allowed' ||
        event.error === 'service-not-allowed'
      ) {
        denied = true;
        warn(
          true,
          'Microphone access is blocked. Allow microphone access in your browser settings.'
        );
      }
      else if (event.error === 'audio-capture') {
        warn(true, 'No working microphone was detected.');
      }
      else if (event.error === 'network') {
        denied = true;
        warn(
          true,
          'Speech service unavailable. Please check your connection and click here to retry.'
        );
        console.error(
          'Speech service is unreachable. Automatic retries stopped.'
        );
      }
      else if (event.error === 'language-not-supported') {
        warn(
          true,
          'This speech recognition language is not supported by your browser. Try Chrome or Edge.'
        );
      }
      else if (event.error === 'no-speech') {
        console.log('No speech detected. Listening again.');
      }
    };
    r.onend = () => {
      if (rec !== r) return;
      rec = null;
      running = false;
      chip(false);
      if (
        want &&
        !speaking &&
        !denied &&
        state !== 'busy' &&
        state !== 'start'
      ) {
        setTimeout(startRec, 800);
      }
    };
    r.start();
  } catch (error) {
    if (rec) rec = null;
    running = false;
    chip(false);
    console.error('Could not start speech recognition:', error);
    recognitionRetryAt = Date.now() + 3000;
  }
}
/* 6. SPEECH OUTPUT */
try {
  speechSynthesis.getVoices();
  speechSynthesis.onvoiceschanged = () => {
    speechSynthesis.getVoices();
  };
} catch (e) {
  console.log('Speech synthesis unavailable:', e);
}
function say(txt, l = lang, pose, ms) {
  return new Promise(resolve => {
    const id = ++sid;
    if (!replaying) lastSaid = { txt, l };
    cap.textContent = txt;
    if (pose) {
      setPose(pose, ms || 2500 + txt.length * 80);
    }
    stopRec();
    speechSynthesis.cancel();
    if (activeAudio) {
      activeAudio.pause();
      activeAudio = null;
    }
    speaking = true;
    svg.classList.add('talk');
    const u = new SpeechSynthesisUtterance(txt);
    const voices = speechSynthesis.getVoices();
    u.lang = LC[l];
    const same = voices.filter(
      v => v.lang.replace('_', '-') === LC[l]
    );
    const pref = VOICE_PREF[l] || /Google/i;
    const voice =
      same.find(v => pref.test(v.name)) ||
      same[0] ||
      voices.find(v => v.lang.toLowerCase().startsWith(l)) ||
      (l === 'mr'
        ? voices.find(v => v.lang.toLowerCase().startsWith('hi'))
        : null);
    if (voice) {
      u.voice = voice;
      u.lang = voice.lang;
    } else if (l === 'mr') {
      u.lang = 'hi-IN';
    }
    if (!voice && !SARVAM.key && l !== 'en' && l !== 'hi' && l !== 'mr') {
      console.warn('No browser voice installed for', LC[l], '- install it in device settings or add a Sarvam key.');
      cap.textContent = txt + '  🔇 (no ' + LNAME[l] + ' voice on this device)';
    }
    u.rate = 0.88;
    u.pitch = 1.08;
    let finished = false;
    let timeout;
    const end = () => {
      if (finished) return;
      finished = true;
      clearTimeout(timeout);
      if (id !== sid) {
        resolve(false);
        return;
      }
      speaking = false;
      svg.classList.remove('talk');
      setTimeout(() => {
        if (id === sid) startRec();
      }, 400);
      resolve(true);
    };
    u.onend = end;
    u.onerror = end;
    timeout = setTimeout(
      end,
      12000 + txt.length * 180
    );
    const browserSpeak = () => {
      if (id !== sid) return;
      try {
        speechSynthesis.speak(u);
      } catch (e) {
        console.error('Speech output error:', e);
        end();
      }
    };
    if (SARVAM.key) {
      fetch('https://api.sarvam.ai/text-to-speech', {
        method: 'POST',
        headers: {
          'api-subscription-key': SARVAM.key,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          text: txt,
          target_language_code: LC[l],
          speaker: SARVAM.speaker,
          model: SARVAM.model
        })
      })
        .then(response => {
          if (!response.ok) throw response.status;
          return response.json();
        })
        .then(data => {
          if (id !== sid) return;
          activeAudio = new Audio(
            'data:audio/wav;base64,' + data.audios[0]
          );
          activeAudio.onended = end;
          activeAudio.onerror = end;
          activeAudio.play().catch(error => {
            console.error('Audio playback error:', error);
            browserSpeak();
          });
        })
        .catch(error => {
          console.error('Sarvam error:', error);
          browserSpeak();
        });
    } else {
      setTimeout(browserSpeak, 100);
    }
  });
}
/* 7. LANGUAGE SELECTION */
/* Builds the 10 language buttons automatically (no HTML change needed).
   Uses your existing #langChoices element if present, else creates one. */
function langBox() {
  let box = $('#langChoices');
  if (!box) {
    box = document.createElement('div');
    box.id = 'langChoices';
    box.style.cssText =
      'position:fixed;left:0;right:0;bottom:0;z-index:50;padding:12px;background:rgba(15,61,58,.92)';
    document.body.appendChild(box);
  }
  if (!box.dataset.built) {
    box.dataset.built = '1';
    box.innerHTML = '';
    LANGS.forEach(code => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = LNAME[code];
      b.lang = code;
      b.style.cssText =
        'font:700 18px system-ui,sans-serif;padding:10px 16px;margin:4px;border:2px solid #000;border-radius:14px;background:#fbf3e0;color:#0f3d3a;cursor:pointer';
      b.onclick = () => {
        if (state === 'lang') setLang(code);
      };
      box.appendChild(b);
    });
  }
  return box;
}
function showLangBox(on) {
  const box = langBox();
  box.style.display = on ? 'flex' : 'none';
  box.style.flexWrap = 'wrap';
  box.style.justifyContent = 'center';
}
function askLang() {
  clearTimeout(askT);
  state = 'lang';
  lang = 'hi';
  rl = 'hi-IN';
  tries = 0;
  showLangBox(true);
  say(T.ask, 'hi', 'point', 8000);
}
function setLang(m) {
  if (!LANGS.includes(m)) return;
  clearTimeout(askT);
  lang = m;
  rl = RL[m] || LC[m];
  tries = 0;
  state = 'main';
  showLangBox(false);
  applyUI();
  return say(g(T.lok), lang, 'wave', 5000);
}
function langFail() {
  if (state !== 'lang') return;
  tries++;
  /* No apology: just ask again, the buttons are on screen too */
  askLang();
}
/* Language names in English, Hindi and each language's own script */
const LANG_WORDS = {
  en: /english|इंग्लिश|अंग्रेजी|अंग्रेज़ी|इंग्रजी|ইংরেজি|ஆங்கிலம்|ఇంగ్లీష్|ઇંગ્લિશ|અંગ્રેજી|ಇಂಗ್ಲಿಷ್|ഇംഗ്ലീഷ്|ਅੰਗਰੇਜ਼ੀ/,
  hi: /hindi|हिंदी|हिन्दी|हिंदुस्तानी|হিন্দি|ஹிந்தி|హిందీ|હિન્દી|ಹಿಂದಿ|ഹിന്ദി|ਹਿੰਦੀ/,
  mr: /marathi|मराठी|মারাঠি|மராத்தி|మరాఠీ|મરાઠી|ಮರಾಠಿ|മറാത്തി|ਮਰਾਠੀ/,
  bn: /bengali|bangla|बंगाली|बांग्ला|बंगला|বাংলা|বাঙালি|பெங்காலி|బెంగాలీ|બંગાળી|ಬಂಗಾಳಿ|ബംഗാളി|ਬੰਗਾਲੀ/,
  ta: /tamil|तमिल|तमिळ|தமிழ்|তামিল|తమిళ్|తమిళం|તમિલ|ತಮಿಳು|തമിഴ്|ਤਮਿਲ/,
  te: /telugu|तेलुगु|तेलुगू|తెలుగు|তেলুগু|தெலுங்கு|તેલુગુ|ತೆಲುಗು|തെലുങ്ക്|ਤੇਲਗੂ/,
  gu: /gujarati|गुजराती|ગુજરાતી|গুজরাটি|குஜராத்தி|గుజరాతీ|ಗುಜರಾತಿ|ഗുജറാത്തി|ਗੁਜਰਾਤੀ/,
  kn: /kannada|kannad|कन्नड़|कन्नड|ಕನ್ನಡ|কন্নড়|கன்னடம்|కన్నడ|કન્નડ|കന്നഡ|ਕੰਨੜ/,
  ml: /malayalam|मलयालम|മലയാളം|মালায়ালম|மலையாளம்|మలయాళం|મલયાલમ|ಮಲಯಾಳಂ|ਮਲਿਆਲਮ/,
  pa: /punjabi|panjabi|पंजाबी|ਪੰਜਾਬੀ|পাঞ্জাবি|பஞ்சாபி|పంజాబీ|પંજાબી|ಪಂಜಾಬಿ|പഞ്ചാബി/
};
function recognizeLanguage(t) {
  const spoken = t.toLowerCase().trim();
  for (const code of LANGS) {
    if (LANG_WORDS[code].test(spoken)) return code;
  }
  return null;
}
/* 8. ASSISTANT KNOWLEDGE */
const A = {
  cap: [
    'I can remind you about medicines and tell you your next dose, tablets left, the time and the date. Say help if you need assistance.',
    'मैं दवा याद दिला सकती हूँ, अगली दवा, बची गोलियाँ, समय और तारीख बता सकती हूँ। मदद के लिए मदद बोलिए।',
    'मी औषधांची आठवण करून देऊ शकते, पुढचे औषध, उरलेल्या गोळ्या, वेळ आणि तारीख सांगू शकते. मदतीसाठी मदत म्हणा.',
    'আমি ওষুধের কথা মনে করিয়ে দিতে পারি, পরের ওষুধ, বাকি ট্যাবলেট, সময় ও তারিখ বলতে পারি। সাহায্য দরকার হলে "সাহায্য" বলুন।',
    'நான் மருந்துகளை நினைவூட்டவும், அடுத்த மருந்து, மீதமுள்ள மாத்திரைகள், நேரம், தேதி சொல்லவும் முடியும். உதவி தேவையெனில் "உதவி" என்று சொல்லுங்கள்.',
    'నేను మందులు గుర్తు చేయగలను, తదుపరి మందు, మిగిలిన మాత్రలు, సమయం, తేదీ చెప్పగలను. సహాయం కావాలంటే "సహాయం" అనండి.',
    'હું દવાની યાદ અપાવી શકું, આગળની દવા, બાકી ગોળીઓ, સમય અને તારીખ કહી શકું. મદદ જોઈએ તો "મદદ" બોલો.',
    'ನಾನು ಔಷಧಿ ನೆನಪಿಸಬಲ್ಲೆ, ಮುಂದಿನ ಔಷಧಿ, ಉಳಿದ ಮಾತ್ರೆಗಳು, ಸಮಯ ಮತ್ತು ದಿನಾಂಕ ಹೇಳಬಲ್ಲೆ. ಸಹಾಯ ಬೇಕಾದರೆ "ಸಹಾಯ" ಎಂದು ಹೇಳಿ.',
    'എനിക്ക് മരുന്ന് ഓർമ്മിപ്പിക്കാം, അടുത്ത മരുന്ന്, ബാക്കിയുള്ള ഗുളികകൾ, സമയം, തീയതി എന്നിവ പറയാം. സഹായം വേണമെങ്കിൽ "സഹായം" എന്ന് പറയൂ.',
    'ਮੈਂ ਦਵਾਈ ਯਾਦ ਕਰਵਾ ਸਕਦੀ ਹਾਂ, ਅਗਲੀ ਦਵਾਈ, ਬਚੀਆਂ ਗੋਲੀਆਂ, ਸਮਾਂ ਅਤੇ ਤਾਰੀਖ਼ ਦੱਸ ਸਕਦੀ ਹਾਂ। ਮਦਦ ਚਾਹੀਦੀ ਹੋਵੇ ਤਾਂ "ਮਦਦ" ਬੋਲੋ।'
  ],
  thx: [
    'You are welcome!',
    'आपका स्वागत है!',
    'आपले स्वागत आहे!',
    'কোনো ব্যাপার না!',
    'பரவாயில்லை!',
    'ఫర్వాలేదు!',
    'તમારું સ્વાગત છે!',
    'ಪರವಾಗಿಲ್ಲ!',
    'സ്വാഗതം!',
    'ਕੋਈ ਗੱਲ ਨਹੀਂ!'
  ],
  bye: [
    'Goodbye! Take care.',
    'अलविदा! अपना ध्यान रखिए।',
    'निरोप! काळजी घ्या.',
    'বিদায়! নিজের যত্ন নেবেন।',
    'போய் வருகிறேன்! உடம்பைப் பார்த்துக்கொள்ளுங்கள்.',
    'సెలవు! జాగ్రత్తగా ఉండండి.',
    'આવજો! તમારું ધ્યાન રાખજો.',
    'ಹೋಗಿ ಬನ್ನಿ! ಜಾಗರೂಕರಾಗಿರಿ.',
    'വിട! ശ്രദ്ധിക്കണേ.',
    'ਅਲਵਿਦਾ! ਆਪਣਾ ਧਿਆਨ ਰੱਖਣਾ।'
  ],
  ill: [
    'I am sorry you feel unwell. I cannot give medical advice. Please tell your family or your doctor. Say help if you need help now.',
    'आपकी तबीयत ठीक नहीं है, यह सुनकर दुख हुआ। मैं चिकित्सा सलाह नहीं दे सकती। कृपया परिवार या डॉक्टर को बताइए। अभी मदद चाहिए तो मदद बोलिए।',
    'तुमची तब्येत बरी नाही हे ऐकून वाईट वाटले. मी वैद्यकीय सल्ला देऊ शकत नाही. कृपया कुटुंबाला किंवा डॉक्टरांना सांगा. आत्ता मदत हवी असल्यास मदत म्हणा.',
    'আপনি অসুস্থ বোধ করছেন শুনে দুঃখিত। আমি চিকিৎসা পরামর্শ দিতে পারি না। অনুগ্রহ করে পরিবার বা ডাক্তারকে জানান। এখন সাহায্য লাগলে "সাহায্য" বলুন।',
    'உங்களுக்கு உடல்நலமில்லை என்பது வருத்தமாக உள்ளது. நான் மருத்துவ ஆலோசனை வழங்க முடியாது. தயவுசெய்து குடும்பத்தினரிடமோ மருத்துவரிடமோ சொல்லுங்கள். இப்போது உதவி வேண்டுமெனில் "உதவி" என்று சொல்லுங்கள்.',
    'మీకు ఆరోగ్యం బాగోలేదని వినడం బాధగా ఉంది. నేను వైద్య సలహా ఇవ్వలేను. దయచేసి కుటుంబ సభ్యులకు లేదా డాక్టర్‌కు చెప్పండి. ఇప్పుడు సహాయం కావాలంటే "సహాయం" అనండి.',
    'તમારી તબિયત સારી નથી એ સાંભળીને દુઃખ થયું. હું તબીબી સલાહ આપી શકતી નથી. કૃપા કરીને પરિવાર અથવા ડૉક્ટરને જણાવો. હમણાં મદદ જોઈએ તો "મદદ" બોલો.',
    'ನಿಮಗೆ ಆರೋಗ್ಯ ಸರಿಯಿಲ್ಲ ಎಂದು ಕೇಳಿ ಬೇಸರವಾಯಿತು. ನಾನು ವೈದ್ಯಕೀಯ ಸಲಹೆ ನೀಡಲಾರೆ. ದಯವಿಟ್ಟು ಕುಟುಂಬದವರಿಗೆ ಅಥವಾ ವೈದ್ಯರಿಗೆ ತಿಳಿಸಿ. ಈಗ ಸಹಾಯ ಬೇಕಾದರೆ "ಸಹಾಯ" ಎಂದು ಹೇಳಿ.',
    'നിങ്ങൾക്ക് സുഖമില്ലെന്ന് കേട്ടതിൽ വിഷമമുണ്ട്. എനിക്ക് വൈദ്യോപദേശം നൽകാനാവില്ല. ദയവായി കുടുംബാംഗങ്ങളെയോ ഡോക്ടറെയോ അറിയിക്കൂ. ഇപ്പോൾ സഹായം വേണമെങ്കിൽ "സഹായം" എന്ന് പറയൂ.',
    'ਤੁਹਾਡੀ ਤਬੀਅਤ ਠੀਕ ਨਹੀਂ ਹੈ, ਇਹ ਸੁਣ ਕੇ ਦੁੱਖ ਹੋਇਆ। ਮੈਂ ਡਾਕਟਰੀ ਸਲਾਹ ਨਹੀਂ ਦੇ ਸਕਦੀ। ਕਿਰਪਾ ਕਰਕੇ ਪਰਿਵਾਰ ਜਾਂ ਡਾਕਟਰ ਨੂੰ ਦੱਸੋ। ਹੁਣੇ ਮਦਦ ਚਾਹੀਦੀ ਹੋਵੇ ਤਾਂ "ਮਦਦ" ਬੋਲੋ।'
  ],
  none: [
    'none',
    'कोई नहीं',
    'कोणतेही नाही',
    'কোনোটিই না',
    'எதுவும் இல்லை',
    'ఏదీ లేదు',
    'કોઈ નહીં',
    'ಯಾವುದೂ ಇಲ್ಲ',
    'ഒന്നുമില്ല',
    'ਕੋਈ ਨਹੀਂ'
  ],
  nn: [
    'No more medicines today.',
    'आज और कोई दवा नहीं है।',
    'आज आणखी औषध नाही.',
    'আজ আর কোনো ওষুধ নেই।',
    'இன்று இனி மருந்து எதுவும் இல்லை.',
    'ఈ రోజు ఇంకా మందులు లేవు.',
    'આજે હવે કોઈ દવા નથી.',
    'ಇಂದು ಇನ್ನು ಔಷಧಿ ಇಲ್ಲ.',
    'ഇന്ന് ഇനി മരുന്നുകളില്ല.',
    'ਅੱਜ ਹੋਰ ਕੋਈ ਦਵਾਈ ਨਹੀਂ ਹੈ।'
  ],
  nx: (m, t) => [
    'Your next medicine is ' + m + ' at ' + t + '.',
    'आपकी अगली दवा ' + m + ' है, समय ' + t + '।',
    'तुमचे पुढचे औषध ' + m + ' आहे, वेळ ' + t + '.',
    'আপনার পরের ওষুধ ' + m + ', সময় ' + t + '।',
    'உங்கள் அடுத்த மருந்து ' + m + ', நேரம் ' + t + '.',
    'మీ తదుపరి మందు ' + m + ', సమయం ' + t + '.',
    'તમારી આગળની દવા ' + m + ' છે, સમય ' + t + '.',
    'ನಿಮ್ಮ ಮುಂದಿನ ಔಷಧಿ ' + m + ', ಸಮಯ ' + t + '.',
    'നിങ്ങളുടെ അടുത്ത മരുന്ന് ' + m + ', സമയം ' + t + '.',
    'ਤੁਹਾਡੀ ਅਗਲੀ ਦਵਾਈ ' + m + ' ਹੈ, ਸਮਾਂ ' + t + '।'
  ],
  mi: m => {
    const YN = [
      ['yes', 'no'],
      ['हाँ', 'नहीं'],
      ['होय', 'नाही'],
      ['হ্যাঁ', 'না'],
      ['ஆம்', 'இல்லை'],
      ['అవును', 'లేదు'],
      ['હા', 'ના'],
      ['ಹೌದು', 'ಇಲ್ಲ'],
      ['ഉവ്വ്', 'ഇല്ല'],
      ['ਹਾਂ', 'ਨਹੀਂ']
    ];
    const tt = fmtSay(m.t);
    const y = YN[I[lang]][m.tk === today() ? 0 : 1];
    return [
      m.n + ' is at ' + tt + '. Taken today: ' + y + '. Tablets left: ' + m.s + '.',
      m.n + ' का समय ' + tt + ' है। आज ली: ' + y + '। बची गोलियाँ: ' + m.s + '।',
      m.n + ' ची वेळ ' + tt + ' आहे. आज घेतले: ' + y + '. उरलेल्या गोळ्या: ' + m.s + '.',
      m.n + ' এর সময় ' + tt + '। আজ খাওয়া হয়েছে: ' + y + '। বাকি ট্যাবলেট: ' + m.s + '।',
      m.n + ' நேரம் ' + tt + '. இன்று எடுத்தது: ' + y + '. மீதமுள்ள மாத்திரைகள்: ' + m.s + '.',
      m.n + ' సమయం ' + tt + '. ఈ రోజు వేసుకున్నారా: ' + y + '. మిగిలిన మాత్రలు: ' + m.s + '.',
      m.n + 'નો સમય ' + tt + ' છે. આજે લીધી: ' + y + '. બાકી ગોળીઓ: ' + m.s + '.',
      m.n + ' ಸಮಯ ' + tt + '. ಇಂದು ತೆಗೆದುಕೊಂಡಿದ್ದು: ' + y + '. ಉಳಿದ ಮಾತ್ರೆಗಳು: ' + m.s + '.',
      m.n + ' സമയം ' + tt + '. ഇന്ന് കഴിച്ചോ: ' + y + '. ബാക്കി ഗുളികകൾ: ' + m.s + '.',
      m.n + ' ਦਾ ਸਮਾਂ ' + tt + ' ਹੈ। ਅੱਜ ਲਈ: ' + y + '। ਬਚੀਆਂ ਗੋਲੀਆਂ: ' + m.s + '।'
    ];
  },
  sd: (a, b) => [
    'Taken today: ' + a + '. Not yet: ' + b + '.',
    'आज ली गईं: ' + a + '। अभी बाकी: ' + b + '।',
    'आज घेतली: ' + a + '. अजून बाकी: ' + b + '.',
    'আজ খাওয়া হয়েছে: ' + a + '। এখনও বাকি: ' + b + '।',
    'இன்று எடுத்தவை: ' + a + '. இன்னும் மீதம்: ' + b + '.',
    'ఈ రోజు వేసుకున్నవి: ' + a + '. ఇంకా మిగిలినవి: ' + b + '.',
    'આજે લીધેલી: ' + a + '. હજી બાકી: ' + b + '.',
    'ಇಂದು ತೆಗೆದುಕೊಂಡವು: ' + a + '. ಇನ್ನೂ ಬಾಕಿ: ' + b + '.',
    'ഇന്ന് കഴിച്ചവ: ' + a + '. ഇനിയും ബാക്കി: ' + b + '.',
    'ਅੱਜ ਲਈਆਂ: ' + a + '। ਹਾਲੇ ਬਾਕੀ: ' + b + '।'
  ],
  tm: t => [
    'The time is ' + t + '.',
    'अभी समय ' + t + ' है।',
    'आत्ता ' + t + ' वाजले आहेत.',
    'এখন সময় ' + t + '।',
    'இப்போது நேரம் ' + t + '.',
    'ఇప్పుడు సమయం ' + t + '.',
    'હમણાં સમય ' + t + ' છે.',
    'ಈಗ ಸಮಯ ' + t + '.',
    'ഇപ്പോൾ സമയം ' + t + '.',
    'ਹੁਣ ਸਮਾਂ ' + t + ' ਹੈ।'
  ],
  dt: d => [
    'Today is ' + d + '.',
    'आज ' + d + ' है।',
    'आज ' + d + ' आहे.',
    'আজ ' + d + '।',
    'இன்று ' + d + '.',
    'ఈ రోజు ' + d + '.',
    'આજે ' + d + ' છે.',
    'ಇಂದು ' + d + '.',
    'ഇന്ന് ' + d + '.',
    'ਅੱਜ ' + d + ' ਹੈ।'
  ]
};
let miss = 0;
const STOP = [
  'tablet', 'tablets', 'medicine', 'pill',
  'goli', 'dawai', 'dawa'
];
const findMed = t =>
  D.meds.find(m =>
    m.n.toLowerCase().split(/\s+/).some(w =>
      w.length > 1 &&
      !STOP.includes(w) &&
      t.includes(w)
    )
  );
/* Combine several regexes into one */
const or = (...r) => new RegExp(r.map(x => x.source).join('|'));
/* Voice command patterns: English + Hindi/Roman Hindi + Marathi,
   then bn, ta, te, gu, kn, ml, pa.
   (Short words in Gujarati/Punjabi use (^|\s) ... (\s|$) because \b
   does not work with non-English letters.) */
const RX = {
  cap: or(
    /what can you do|can you help|kya kar sak|क्या कर सक|काय करू शक/,
    /কী করতে পারো|কী করতে পারেন/,
    /என்ன செய்ய முடியும்/,
    /ఏం చేయగలవు|ఏం చేయగలరు/,
    /શું કરી શકો/,
    /ಏನು ಮಾಡಬಲ್ಲೆ|ಏನು ಮಾಡಬಹುದು/,
    /എന്ത് ചെയ്യാൻ കഴിയും/,
    /ਕੀ ਕਰ ਸਕਦੇ/
  ),
  thx: or(
    /thank|dhanyavad|shukriya|शुक्रिया|धन्यवाद|आभार/,
    /ধন্যবাদ/, /நன்றி/, /ధన్యవాదాలు|థాంక్స్/,
    /આભાર/, /ಧನ್ಯವಾದ/, /നന്ദി/, /ਧੰਨਵਾਦ|ਸ਼ੁਕਰੀਆ/
  ),
  bye: or(
    /\bbye\b|alvida|अलविदा|बाय|see you/,
    /বিদায়|বাই/, /போய் வருகிறேன்|பை/, /సెలవు|బై/,
    /આવજો|બાય/, /ಹೋಗಿ ಬರುತ್ತೇನೆ|ಬೈ/, /വിട|ബൈ/, /ਅਲਵਿਦਾ|ਬਾਏ/
  ),
  danger: or(
    /chest|seene|सीने|छाती|saans|सांस|श्वास|breath|behosh|बेहोश|faint|heart attack|हार्ट अटैक/,
    /বুকে ব্যথা|শ্বাস কষ্ট|শ্বাসকষ্ট|অজ্ঞান/,
    /நெஞ்சு வலி|நெஞ்சுவலி|மூச்சுத்திணறல்|மூச்சு விட|மயங்கி/,
    /ఛాతీ|ఊపిరి|స్పృహ తప్పి/,
    /છાતી|શ્વાસ|બેભાન/,
    /ಎದೆ ನೋವು|ಉಸಿರಾಟ|ಪ್ರಜ್ಞೆ/,
    /നെഞ്ചുവേദന|നെഞ്ച് വേദന|ശ്വാസം മുട്ട|ബോധം പോ/,
    /ਛਾਤੀ|ਸਾਹ ਨਹੀਂ|ਸਾਹ ਔਖਾ|ਬੇਹੋਸ਼/
  ),
  ill: or(
    /dizz|chakkar|चक्कर|headache|dard|दर्द|pain|fever|bukhar|बुखार|ताप|vomit|ulti|उलटी|उल्टी|weak|kamzor|कमज़ोर|कमजोर|not well|tabiyat|तबीयत|तबियत|बीमार|आजारी|दुखत/,
    /মাথা ঘুর|মাথাব্যথা|মাথা ব্যথা|ব্যথা|জ্বর|বমি|দুর্বল|অসুস্থ|শরীর খারাপ/,
    /தலை சுற்று|தலைவலி|வலி|காய்ச்சல்|வாந்தி|பலவீனம்|உடம்பு சரியில்லை|உடல்நிலை/,
    /తల తిరుగ|తలనొప్పి|నొప్పి|జ్వరం|వాంతి|నీరసం|బాగోలేదు/,
    /ચક્કર|માથું દુખ|દુખાવો|તાવ|ઉલટી|નબળાઈ|તબિયત/,
    /ತಲೆ ಸುತ್ತು|ತಲೆನೋವು|ನೋವು|ಜ್ವರ|ವಾಂತಿ|ನಿಶ್ಶಕ್ತಿ|ಆರೋಗ್ಯ ಸರಿಯಿಲ್ಲ/,
    /തലകറക്കം|തലവേദന|വേദന|പനി|ഛർദ്ദി|ക്ഷീണം|സുഖമില്ല/,
    /ਚੱਕਰ|ਸਿਰ ਦਰਦ|ਦਰਦ|ਬੁਖ਼ਾਰ|ਬੁਖਾਰ|ਉਲਟੀ|ਕਮਜ਼ੋਰੀ|ਤਬੀਅਤ/
  ),
  didI: or(
    /did i (take|have)|have i taken|maine (goli|dawai|dawa) li|मैंने (गोली|दवा|दवाई) (ली|खाई)|मी (गोळी|औषध) घेतले/,
    /আমি কি (ওষুধ|ট্যাবলেট) খেয়েছি/,
    /நான் (மருந்து|மாத்திரை) எடுத்தேனா/,
    /నేను (మందు|మాత్ర) వేసుకున్నానా/,
    /મેં (દવા|ગોળી) લીધી/,
    /ನಾನು (ಔಷಧಿ|ಮಾತ್ರೆ) ತೆಗೆದುಕೊಂಡೆನಾ/,
    /ഞാൻ (മരുന്ന്|ഗുളിക) കഴിച്ചോ/,
    /ਕੀ ਮੈਂ (ਦਵਾਈ|ਗੋਲੀ) ਲਈ/
  ),
  next: or(
    /next (medicine|tablet|dose|pill)|agli (goli|dawai|dawa)|अगली (गोली|दवा|दवाई)|पुढ(चे|ची) (औषध|गोळी)/,
    /পরের (ওষুধ|ট্যাবলেট|ডোজ)/,
    /அடுத்த (மருந்து|மாத்திரை)/,
    /తదుపరి (మందు|మాత్ర)|తర్వాత (మందు|మాత్ర)/,
    /આગળની (દવા|ગોળી)|હવે પછીની (દવા|ગોળી)/,
    /ಮುಂದಿನ (ಔಷಧಿ|ಮಾತ್ರೆ)/,
    /അടുത്ത (മരുന്ന്|ഗുളിക)/,
    /ਅਗਲੀ (ਦਵਾਈ|ਗੋਲੀ)/
  ),
  time: or(
    /what time|time kya|kitne baje|कितने बजे|अभी समय|किती वाजले|आता किती/,
    /কটা বাজে|সময় কত/,
    /நேரம் என்ன|மணி என்ன/,
    /టైమ్ ఎంత|సమయం ఎంత|ఎన్ని గంటలు/,
    /કેટલા વાગ્યા|સમય શું/,
    /ಸಮಯ ಎಷ್ಟು|ಎಷ್ಟು ಗಂಟೆ/,
    /സമയം എത്ര|എത്ര മണി/,
    /ਕਿੰਨੇ ਵਜੇ|ਸਮਾਂ ਕੀ/
  ),
  date: or(
    /\bdate\b|what day|tarikh|तारीख|तारिख|कौन सा दिन|कौनसा दिन|कोणता दिवस/,
    /তারিখ|আজ কী বার/,
    /தேதி|என்ன கிழமை/,
    /తేదీ|ఈ రోజు ఏ రోజు/,
    /તારીખ|કયો દિવસ/,
    /ದಿನಾಂಕ|ಯಾವ ದಿನ/,
    /തീയതി|ഏത് ദിവസം/,
    /ਤਾਰੀਖ਼|ਤਾਰੀਖ|ਕਿਹੜਾ ਦਿਨ/
  ),
  help: or(
    /madad|help|bachao|मदद|बचाओ|मदत/,
    /সাহায্য|বাঁচাও/, /உதவி|காப்பாற்று/, /సహాయం|కాపాడండి/,
    /મદદ|બચાવો/, /ಸಹಾಯ|ಕಾಪಾಡಿ/, /സഹായം|രക്ഷിക്കൂ/, /ਮਦਦ|ਬਚਾਓ/
  ),
  ward: or(
    /call ward|call ramesh|ward ko|ramesh|रमेश|वॉर्ड/,
    /রমেশ/, /ரமேஷ்/, /రమేష్/, /રમેશ/, /ರಮೇಶ್/, /രമേശ്/, /ਰਮੇਸ਼/
  ),
  night: or(
    /good ?night|shubh ?ratri|शुभ ?रात्र|गुड ?नाइट|गुड ?नाईट/,
    /শুভ রাত্রি|গুড নাইট/, /இனிய இரவு|குட் நைட்/, /శుభ రాత్రి|గుడ్ నైట్/,
    /શુભ રાત્રિ|ગુડ નાઇટ/, /ಶುಭ ರಾತ್ರಿ|ಗುಡ್ ನೈಟ್/, /ശുഭരാത്രി|ഗുഡ് നൈറ്റ്/, /ਸ਼ੁਭ ਰਾਤ|ਗੁੱਡ ਨਾਈਟ/
  ),
  namaste: or(
    /namaste|namaskar|नमस्ते|नमस्कार/,
    /নমস্কার/, /வணக்கம்/, /నమస్కారం/, /નમસ્તે/, /ನಮಸ್ಕಾರ/, /നമസ്കാരം/,
    /ਸਤ ਸ੍ਰੀ ਅਕਾਲ|ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ|ਨਮਸਤੇ/
  ),
  /* "later" */
  later: or(
    /le lung|later|baad mein|thodi der|बाद में|थोड़ी देर|ले लूँ|ले लूं|ले लुं|नंतर|घेईन/,
    /পরে খাব|একটু পরে|পরে নেব/,
    /பிறகு|கொஞ்ச நேரம் கழித்து/,
    /తర్వాత వేసుకుంటా|కాసేపటి తర్వాత|తర్వాత/,
    /પછી લઈશ|થોડી વાર|પછી/,
    /ನಂತರ|ಸ್ವಲ್ಪ ಹೊತ್ತು/,
    /പിന്നീട്|കുറച്ചു കഴിഞ്ഞ്/,
    /ਬਾਅਦ ਵਿੱਚ|ਬਾਅਦ|ਥੋੜ੍ਹੀ ਦੇਰ/
  ),
  /* "taken" */
  taken: or(
    /le li|lee li|maine li|ho gayi|\bhaan\b|\bha\b|\byes\b|\btaken\b|ले ली|ले लिया|मैंने ली|घेतली|घेतले|झाली|हाँ|हां|होय/,
    /খেয়েছি|খেয়ে নিয়েছি|হ্যাঁ/,
    /எடுத்துக்கொண்டேன்|சாப்பிட்டேன்|ஆம்/,
    /వేసుకున్నాను|వేసుకున్నా|అవును/,
    /લઈ લીધી|લીધી|(^|\s)હા(\s|$)/,
    /ತೆಗೆದುಕೊಂಡೆ|ಹೌದು/,
    /കഴിച്ചു|ഉവ്വ്/,
    /ਲੈ ਲਈ|ਖਾ ਲਈ|ਹਾਂ/
  ),
  /* question words (so "did I take it?" is not treated as "I took it") */
  question: or(
    /क्या|kya|did i|have i|when|kab|कब|कधी|\?|किती|कितनी/,
    /কখন|কতগুলো|কত/, /எப்போது|எத்தனை/, /ఎప్పుడు|ఎన్ని/,
    /શું|ક્યારે|કેટલી/, /ಯಾವಾಗ|ಎಷ್ಟು/, /എപ്പോൾ|എത്ര/,
    /ਕਦੋਂ|ਕਿੰਨੀਆਂ|(^|\s)ਕੀ(\s|$)/
  ),
  who: or(
    /kaun ho|kon ho|who are you|कौन हो|कौन हैं|कोण आहे|कोण आहात/,
    /তুমি কে|আপনি কে/, /நீ யார்|நீங்கள் யார்/, /నువ్వు ఎవరు|మీరు ఎవరు/,
    /તમે કોણ|તું કોણ/, /ನೀನು ಯಾರು|ನೀವು ಯಾರು/, /നീ ആരാണ്|നിങ്ങൾ ആരാണ്/, /ਤੁਸੀਂ ਕੌਣ|ਤੂੰ ਕੌਣ/
  ),
  how: or(
    /kaise ho|kaisi ho|how are you|कैसे हो|कैसी हो|कशी आहेस|कसे आहात|कशा आहात|कसा आहेस|कसा आहे/,
    /কেমন আছ/, /எப்படி இருக்கிறீ/, /ఎలా ఉన్నారు|ఎలా ఉన్నావు/,
    /કેમ છો|કેમ છે/, /ಹೇಗಿದ್ದೀರ|ಹೇಗಿದ್ದೀಯ/, /സുഖമാണോ|എങ്ങനെയുണ്ട്/, /ਕਿਵੇਂ ਹੋ|ਕੀ ਹਾਲ/
  ),
  many: or(
    /kitni goli|how many|कितनी|किती/,
    /কতগুলো|কয়টা/, /எத்தனை/, /ఎన్ని/, /કેટલી/, /ಎಷ್ಟು/, /എത്ര/, /ਕਿੰਨੀਆਂ/
  ),
  which: or(
    /kaunsi goli|kaun si|which (tablet|medicine)|aaj.*(goli|dawai)|कौनसी|कौन सी|आज.*(गोली|दवा)|आज.*(गोळी|औषध)|कोणती/,
    /কোন (ওষুধ|ট্যাবলেট)/, /எந்த (மருந்து|மாத்திரை)/, /ఏ (మందు|మాత్ర)/,
    /કઈ (દવા|ગોળી)/, /ಯಾವ (ಔಷಧಿ|ಮಾತ್ರೆ)/, /ഏത് (മരുന്ന്|ഗുളിക)/, /ਕਿਹੜੀ (ਦਵਾਈ|ਗੋਲੀ)/
  ),
  rest: or(
    /baki|baaki|बाकी/,
    /বাকি/, /மீதம்/, /మిగిలి/, /બાકી/, /ಉಳಿ|ಬಾಕಿ/, /ബാക്കി/, /ਬਾਕੀ|ਬਚੀ/
  ),
  /* plain "no" / "not yet" */
  no: or(
    /\bno\b|\bnot yet\b|\bnahi\b|\bnahin\b|नहीं|नाही|না|இல்லை|లేదు|(^|\s)ના(\s|$)|ಇಲ್ಲ|ഇല്ല|ਨਹੀਂ/
  ),
  hello: or(
    /\bhi\b|hello|hey|हेलो|हैलो|हॅलो|हाय/,
    /হ্যালো|হাই/, /ஹலோ|ஹாய்/, /హలో|హాయ్/, /હેલો|હાય/, /ಹಲೋ|ಹಾಯ್/, /ഹലോ|ഹായ്/, /ਹੈਲੋ|ਹਾਇ/
  )
};
/* 9. QUESTION ANSWERING */
function assist(t) {
  const h = r => r.test(t);
  const Y = f => {
    f();
    return true;
  };
  const S = (k, p, ms) =>
    Y(() => say(g(A[k]), lang, p, ms));
  if (h(RX.cap)) {
    return S('cap', 'point', 9000);
  }
  if (h(RX.thx)) {
    return S('thx', 'thumbs');
  }
  if (h(RX.bye)) {
    return S('bye', 'wave');
  }
  if (h(RX.danger)) {
    return Y(sos);
  }
  if (h(RX.ill)) {
    return S('ill', 'think', 9000);
  }
  const mm = findMed(t);
  if (mm && !h(RX.later)) {
    if (h(RX.taken) && !h(RX.question)) {
      return Y(() => taken(D.meds.indexOf(mm)));
    }
    return Y(() => say(g(A.mi, mm), lang, 'point', 7000));
  }
  if (h(RX.didI)) {
    const a =
      D.meds.filter(m => m.tk === today()).map(m => m.n).join(', ') ||
      g(A.none);
    const b =
      D.meds.filter(m => m.tk !== today()).map(m => m.n).join(', ') ||
      g(A.none);
    return Y(() => say(g(A.sd, a, b), lang, 'point', 7000));
  }
  if (h(RX.next)) {
    const n = new Date();
    const nm = n.getHours() * 60 + n.getMinutes();
    const c = D.meds
      .filter(m => m.tk !== today() && mins(m.t) >= nm)
      .sort((x, y) => mins(x.t) - mins(y.t))[0];
    return Y(() => say(
      c ? g(A.nx, c.n, fmtSay(c.t)) : g(A.nn),
      lang,
      'point',
      6000
    ));
  }
  if (h(RX.time)) {
    return Y(() => say(
      g(A.tm, new Date().toLocaleTimeString(LC[lang], {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true
      })),
      lang,
      'point',
      5000
    ));
  }
  if (h(RX.date)) {
    return Y(() => say(
      g(A.dt, new Date().toLocaleDateString(LC[lang], {
        weekday: 'long',
        day: 'numeric',
        month: 'long'
      })),
      lang,
      'point',
      6000
    ));
  }
  return false;
}
/* 10. SMART UNDERSTANDING ENGINE + MAIN COMMAND HANDLER
   The exact patterns (RX) run first. If none match, this engine
   scores the sentence against a big word list in all 10 languages,
   tolerates small spelling/recognition mistakes, and only then gives up.
   It never says "sorry" — it suggests what you can ask instead. */
/* ---- 10a. Text clean-up ---- */
const norm = s =>
  String(s)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u093C\u09BC\u0A3C\u0ABC\u0B3C\u200C\u200D]/g, '')
    .normalize('NFC')
    .replace(/\u0901/g, '\u0902')
    .replace(/\u0A81/g, '\u0A82')
    .replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
function lev(a, b) {
  if (a === b) return 0;
  const m = a.length;
  const n = b.length;
  if (!m || !n) return Math.max(m, n);
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    const cur = [i];
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(
        prev[j] + 1,
        cur[j - 1] + 1,
        prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)
      );
    }
    prev = cur;
  }
  return prev[n];
}
/* ---- 10b. Word lists (add more words here any time) ---- */
const INTENTS = {
  danger: [
    'chest pain', 'heart attack', 'seene', 'chhati', 'saans', 'cant breathe', 'can t breathe', 'breathless',
    'unconscious', 'fainted', 'seene mein dard', 'saans nahi', 'behosh',
    'सीने में दर्द', 'सीने मे दर्द', 'सांस नहीं', 'सांस लेने', 'बेहोश', 'हार्ट अटैक',
    'छातीत दुखत', 'छातीत दुखतंय', 'श्वास घेता येत नाही', 'चक्कर खाकर गिर',
    'বুকে ব্যথা', 'শ্বাস নিতে পারছি না', 'অজ্ঞান',
    'நெஞ்சு வலி', 'மூச்சு விட முடியவில்லை', 'மயங்கி விழ',
    'ఛాతీ నొప్పి', 'ఊపిరి ఆడ', 'స్పృహ తప్పి',
    'છાતીમાં દુખાવો', 'શ્વાસ લઈ શકતો નથી', 'શ્વાસ લઈ શકાતો નથી', 'બેભાન',
    'ಎದೆ ನೋವು', 'ಉಸಿರಾಡಲು', 'ಪ್ರಜ್ಞೆ ತಪ್ಪಿ',
    'നെഞ്ചുവേദന', 'നെഞ്ച് വേദന', 'ശ്വാസം കിട്ടുന്നില്ല', 'ബോധം പോയി',
    'ਛਾਤੀ ਵਿੱਚ ਦਰਦ', 'ਸਾਹ ਨਹੀਂ ਆ', 'ਬੇਹੋਸ਼'
  ],
  help: [
    'help me', 'help', 'save me', 'emergency', 'bachao', 'madad',
    'मदद', 'बचाओ', 'मुझे बचाओ', 'इमरजेंसी', 'मदत', 'वाचवा',
    'সাহায্য', 'বাঁচাও', 'জরুরি',
    'உதவி', 'காப்பாற்று', 'அவசரம்',
    'సహాయం', 'కాపాడండి', 'అత్యవసరం',
    'મદદ', 'બચાવો', 'કટોકટી',
    'ಸಹಾಯ', 'ಕಾಪಾಡಿ', 'ತುರ್ತು',
    'സഹായം', 'രക്ഷിക്കൂ', 'അടിയന്തരം',
    'ਮਦਦ', 'ਬਚਾਓ', 'ਐਮਰਜੈਂਸੀ'
  ],
  ill: [
    'not feeling well', 'feeling sick', 'i am sick', 'headache', 'dizzy', 'dizziness',
    'fever', 'vomiting', 'nausea', 'body pain', 'weakness', 'stomach pain', 'cold and cough',
    'tabiyat kharab', 'tabiyat theek nahi', 'sar dard', 'bukhar', 'chakkar', 'ulti',
    'kamzori', 'pet dard', 'badan dard', 'khansi',
    'तबीयत खराब', 'तबीयत ठीक नहीं', 'तबियत खराब', 'सिर दर्द', 'चक्कर आ', 'बुखार', 'उल्टी',
    'कमजोरी', 'पेट दर्द', 'बदन दर्द', 'खांसी', 'सर्दी जुकाम', 'थकान',
    'डोके दुखत', 'ताप आला', 'पोट दुखत', 'अशक्तपणा', 'खोकला', 'अंग दुखत', 'चक्कर येत',
    'অসুস্থ', 'শরীর ভালো নেই', 'মাথা ব্যথা', 'মাথা ঘুরছে', 'জ্বর', 'বমি', 'দুর্বল', 'পেট ব্যথা', 'কাশি', 'সর্দি',
    'உடம்பு சரியில்லை', 'தலை வலி', 'தலை சுற்று', 'காய்ச்சல்', 'வாந்தி', 'சோர்வு', 'வயிற்று வலி', 'இருமல்',
    'ఒంట్లో బాగాలేదు', 'ఆరోగ్యం బాగాలేదు', 'తల నొప్పి', 'తల తిరుగు', 'జ్వరం', 'వాంతులు', 'నీరసం', 'కడుపు నొప్పి', 'దగ్గు', 'జలుబు',
    'તબિયત ખરાબ', 'તબિયત સારી નથી', 'માથું દુખે', 'ચક્કર આવે', 'તાવ', 'ઉલટી', 'નબળાઈ', 'પેટમાં દુખાવો', 'ઉધરસ', 'શરદી',
    'ಆರೋಗ್ಯ ಸರಿಯಿಲ್ಲ', 'ತಲೆನೋವು', 'ತಲೆ ಸುತ್ತು', 'ಜ್ವರ', 'ವಾಂತಿ', 'ಸುಸ್ತು', 'ಹೊಟ್ಟೆ ನೋವು', 'ಕೆಮ್ಮು', 'ನೆಗಡಿ',
    'സുഖമില്ല', 'തലവേദന', 'തലകറക്കം', 'പനി', 'ഛർദ്ദി', 'ക്ഷീണം', 'വയറുവേദന', 'ചുമ', 'ജലദോഷം',
    'ਤਬੀਅਤ ਠੀਕ ਨਹੀਂ', 'ਸਿਰ ਦਰਦ', 'ਚੱਕਰ', 'ਬੁਖਾਰ', 'ਉਲਟੀ', 'ਕਮਜ਼ੋਰੀ', 'ਪੇਟ ਦਰਦ', 'ਖੰਘ', 'ਜ਼ੁਕਾਮ'
  ],
  adv: [
    'can i take two', 'double dose', 'extra tablet', 'empty stomach', 'after food', 'before food',
    'side effect', 'what is this medicine for', 'is it safe', 'overdose', 'missed dose',
    'khali pet', 'khane ke baad', 'khane se pehle', 'dawai ka asar',
    'दो गोली', 'एक साथ दो', 'खाली पेट', 'खाने के बाद', 'खाने से पहले', 'साइड इफेक्ट', 'दवा किसलिए',
    'खाल्ल्यानंतर', 'जेवणानंतर', 'रिकाम्या पोटी', 'दोन गोळ्या',
    'খালি পেটে', 'খাবারের পরে', 'দুটো ট্যাবলেট', 'পার্শ্বপ্রতিক্রিয়া',
    'வெறும் வயிற்றில்', 'சாப்பிட்ட பிறகு', 'இரண்டு மாத்திரை', 'பக்க விளைவு',
    'ఖాళీ కడుపు', 'భోజనం తర్వాత', 'రెండు మాత్రలు', 'దుష్ప్రభావం',
    'ખાલી પેટે', 'જમ્યા પછી', 'બે ગોળી', 'આડઅસર',
    'ಖಾಲಿ ಹೊಟ್ಟೆ', 'ಊಟದ ನಂತರ', 'ಎರಡು ಮಾತ್ರೆ', 'ಅಡ್ಡ ಪರಿಣಾಮ',
    'വെറും വയറ്റിൽ', 'ഭക്ഷണത്തിന് ശേഷം', 'രണ്ട് ഗുളിക', 'പാർശ്വഫലം',
    'ਖਾਲੀ ਪੇਟ', 'ਖਾਣੇ ਤੋਂ ਬਾਅਦ', 'ਦੋ ਗੋਲੀਆਂ', 'ਸਾਈਡ ਇਫੈਕਟ'
  ],
  taken: [
    'i took', 'i have taken', 'taken it', 'took it', 'finished', 'yes', 'le li', 'le liya',
    'kha li', 'kha liya', 'maine le li', 'ho gaya', 'ho gayi',
    'हाँ', 'हां', 'ले ली', 'ले लिया', 'खा ली', 'खा लिया', 'मैंने ले ली', 'हो गया', 'हो गई',
    'घेतली', 'घेतले', 'घेतलं', 'झाली', 'होय',
    'খেয়েছি', 'খেয়ে নিয়েছি', 'নিয়েছি', 'হ্যাঁ', 'হয়ে গেছে',
    'எடுத்துக்கொண்டேன்', 'எடுத்துக்கிட்டேன்', 'சாப்பிட்டேன்', 'போட்டுக்கொண்டேன்', 'ஆம்', 'முடிந்தது',
    'వేసుకున్నాను', 'వేసుకున్నా', 'తీసుకున్నాను', 'అవును', 'అయింది',
    'લીધી', 'લઈ લીધી', 'લીધું', 'હા', 'થઈ ગયું',
    'ತೆಗೆದುಕೊಂಡೆ', 'ತಗೊಂಡೆ', 'ಹೌದು', 'ಆಯಿತು',
    'കഴിച്ചു', 'കഴിച്ചിട്ടുണ്ട്', 'എടുത്തു', 'ഉവ്വ്', 'ആയി',
    'ਲੈ ਲਈ', 'ਖਾ ਲਈ', 'ਲੈ ਲਿਆ', 'ਹਾਂ', 'ਹੋ ਗਿਆ', 'ਹੋ ਗਈ'
  ],
  later: [
    'later', 'not now', 'after some time', 'in a while', 'wait', 'baad mein', 'abhi nahi',
    'thodi der baad',
    'रुको', 'बाद में', 'अभी नहीं', 'थोड़ी देर बाद', 'थोड़ी देर में',
    'नंतर', 'आत्ता नाही', 'थोड्या वेळाने', 'नंतर घेईन',
    'পরে', 'এখন না', 'একটু পরে', 'পরে খাব',
    'பிறகு', 'இப்போது வேண்டாம்', 'கொஞ்ச நேரம் கழித்து', 'அப்புறம்',
    'తర్వాత', 'ఇప్పుడు కాదు', 'కాసేపటి తర్వాత', 'తరువాత',
    'પછી', 'હમણાં નહીં', 'થોડી વાર પછી',
    'ಆಮೇಲೆ', 'ನಂತರ', 'ಈಗ ಬೇಡ', 'ಸ್ವಲ್ಪ ಹೊತ್ತಿನ ನಂತರ',
    'പിന്നീട്', 'ഇപ്പോൾ വേണ്ട', 'കുറച്ചു കഴിഞ്ഞ്',
    'ਬਾਅਦ ਵਿੱਚ', 'ਹੁਣੇ ਨਹੀਂ', 'ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ'
  ],
  next: [
    'next medicine', 'next tablet', 'next dose', 'what next', 'when is my next',
    'agli dawai', 'agli goli', 'next kab',
    'अगली दवा', 'अगली गोली', 'अगली दवाई', 'दवा कब', 'अगला डोज',
    'पुढचे औषध', 'पुढची गोळी', 'औषध कधी',
    'পরের ওষুধ', 'পরের ডোজ', 'ওষুধ কখন',
    'அடுத்த மருந்து', 'அடுத்த மாத்திரை', 'மருந்து எப்போது',
    'తదుపరి మందు', 'తర్వాత మందు', 'మందు ఎప్పుడు',
    'આગળની દવા', 'હવે પછીની દવા', 'દવા ક્યારે',
    'ಮುಂದಿನ ಔಷಧಿ', 'ಔಷಧಿ ಯಾವಾಗ',
    'അടുത്ത മരുന്ന്', 'മരുന്ന് എപ്പോൾ',
    'ਅਗਲੀ ਦਵਾਈ', 'ਦਵਾਈ ਕਦੋਂ'
  ],
  time: [
    'what time', 'time kya', 'kitne baje', 'samay kya', 'current time', 'tell me the time',
    'समय क्या', 'अभी क्या समय', 'कितने बजे', 'टाइम क्या', 'किती वाजले', 'वेळ काय',
    'কটা বাজে', 'সময় কত', 'এখন কত বাজে',
    'நேரம் என்ன', 'மணி என்ன', 'இப்போது மணி',
    'సమయం ఎంత', 'టైమ్ ఎంత', 'ఎన్ని గంటలు',
    'કેટલા વાગ્યા', 'સમય શું',
    'ಸಮಯ ಎಷ್ಟು', 'ಎಷ್ಟು ಗಂಟೆ',
    'സമയം എത്ര', 'എത്ര മണി',
    'ਕਿੰਨੇ ਵਜੇ', 'ਸਮਾਂ ਕੀ'
  ],
  date: [
    'what date', 'todays date', 'what day', 'which day', 'tarikh', 'tareekh', 'aaj kaun sa din',
    'तारीख', 'आज की तारीख', 'कौन सा दिन', 'आज कौन सा दिन', 'आज कोणता दिवस', 'तारीख काय',
    'তারিখ', 'আজ কী বার', 'আজ কত তারিখ',
    'தேதி', 'இன்று என்ன கிழமை', 'என்ன தேதி',
    'తేదీ', 'ఈ రోజు ఏ రోజు', 'ఏ తేదీ',
    'તારીખ', 'કયો દિવસ', 'આજે કઈ તારીખ',
    'ದಿನಾಂಕ', 'ಯಾವ ದಿನ',
    'തീയതി', 'ഇന്ന് ഏത് ദിവസം',
    'ਤਾਰੀਖ', 'ਅੱਜ ਕਿਹੜਾ ਦਿਨ'
  ],
  stock: [
    'how many tablets', 'tablets left', 'how many left', 'stock', 'kitni goli', 'kitni dawai',
    'kitni bachi', 'goli bachi', 'kitni', 'kitne tablet',
    'कितनी गोली', 'कितनी गोलियां', 'कितनी बची', 'गोलियां बची', 'स्टॉक',
    'किती गोळ्या', 'गोळ्या उरल्या',
    'কতগুলো ট্যাবলেট', 'ট্যাবলেট বাকি', 'কতটা বাকি',
    'எத்தனை மாத்திரை', 'மாத்திரை மீதம்',
    'ఎన్ని మాత్రలు', 'మాత్రలు మిగిలి',
    'કેટલી ગોળી', 'ગોળીઓ બાકી',
    'ಎಷ್ಟು ಮಾತ್ರೆ', 'ಮಾತ್ರೆ ಉಳಿ',
    'എത്ര ഗുളിക', 'ഗുളിക ബാക്കി',
    'ਕਿੰਨੀਆਂ ਗੋਲੀਆਂ', 'ਗੋਲੀਆਂ ਬਾਕੀ'
  ],
  which: [
    'which medicine today', 'what medicine today', 'todays medicines', 'today medicines',
    'my medicines', 'what do i take', 'aaj kaun si dawai', 'kaun si goli', 'aaj ki dawai',
    'आज कौन सी दवा', 'आज की दवा', 'कौन सी गोली', 'कौन सी दवा', 'आज कोणती औषधे', 'आजची औषधे',
    'কোন ওষুধ', 'আজকের ওষুধ',
    'எந்த மருந்து', 'இன்றைய மருந்து',
    'ఏ మందు', 'ఈ రోజు మందులు',
    'કઈ દવા', 'આજની દવા',
    'ಯಾವ ಔಷಧಿ', 'ಇಂದಿನ ಔಷಧಿ',
    'ഏത് മരുന്ന്', 'ഇന്നത്തെ മരുന്ന്',
    'ਕਿਹੜੀ ਦਵਾਈ', 'ਅੱਜ ਦੀ ਦਵਾਈ'
  ],
  who: [
    'who are you', 'what is your name', 'your name', 'tum kaun ho', 'aap kaun ho',
    'tumhara naam', 'aapka naam',
    'तुम कौन हो', 'आप कौन हैं', 'आपका नाम', 'तुम्हारा नाम', 'तू कोण', 'तुमचे नाव',
    'তুমি কে', 'আপনার নাম',
    'நீ யார்', 'உன் பெயர்', 'உங்கள் பெயர்',
    'నువ్వు ఎవరు', 'నీ పేరు', 'మీ పేరు',
    'તમે કોણ', 'તમારું નામ',
    'ನೀನು ಯಾರು', 'ನಿನ್ನ ಹೆಸರು', 'ನಿಮ್ಮ ಹೆಸರು',
    'നീ ആരാണ്', 'നിന്റെ പേര്', 'നിങ്ങളുടെ പേര്',
    'ਤੁਸੀਂ ਕੌਣ', 'ਤੇਰਾ ਨਾਮ', 'ਤੁਹਾਡਾ ਨਾਮ'
  ],
  how: [
    'how are you', 'are you fine', 'kaise ho', 'kaisi ho', 'aap kaise hain',
    'कैसे हो', 'कैसी हो', 'आप कैसी हैं', 'कशी आहेस', 'कसे आहात',
    'কেমন আছো', 'কেমন আছেন',
    'எப்படி இருக்கிறாய்', 'எப்படி இருக்கிறீர்கள்',
    'ఎలా ఉన్నావు', 'ఎలా ఉన్నారు',
    'કેમ છો', 'કેમ છે',
    'ಹೇಗಿದ್ದೀಯ', 'ಹೇಗಿದ್ದೀರ',
    'സുഖമാണോ', 'എങ്ങനെയുണ്ട്',
    'ਕਿਵੇਂ ਹੋ', 'ਕੀ ਹਾਲ ਹੈ'
  ],
  greet: [
    'hello', 'hi there', 'hey', 'hi', 'namaste', 'namaskar', 'good morning', 'good afternoon',
    'good evening',
    'नमस्ते', 'नमस्कार', 'हेलो', 'हैलो', 'हाय', 'सुप्रभात',
    'হ্যালো', 'নমস্কার', 'শুভ সকাল',
    'வணக்கம்', 'ஹலோ', 'காலை வணக்கம்',
    'నమస్కారం', 'హలో', 'శుభోదయం',
    'નમસ્તે', 'હેલો', 'સુપ્રભાત',
    'ನಮಸ್ಕಾರ', 'ಹಲೋ', 'ಶುಭೋದಯ',
    'നമസ്കാരം', 'ഹലോ', 'സുപ്രഭാതം',
    'ਸਤ ਸ੍ਰੀ ਅਕਾਲ', 'ਹੈਲੋ', 'ਸ਼ੁਭ ਸਵੇਰ'
  ],
  thx: [
    'thank you', 'thanks', 'thank u', 'dhanyavad', 'shukriya',
    'धन्यवाद', 'शुक्रिया', 'थैंक यू', 'आभार',
    'ধন্যবাদ', 'நன்றி', 'ధన్యవాదాలు', 'థాంక్స్', 'આભાર', 'ಧನ್ಯವಾದ', 'നന്ദി', 'ਧੰਨਵਾਦ', 'ਸ਼ੁਕਰੀਆ'
  ],
  bye: [
    'bye', 'goodbye', 'see you', 'alvida',
    'अलविदा', 'फिर मिलेंगे', 'निरोप', 'बाय',
    'বিদায়', 'আবার দেখা হবে', 'போய் வருகிறேன்', 'பை', 'సెలవు', 'మళ్ళీ కలుద్దాం',
    'આવજો', 'ಹೋಗಿ ಬರುತ್ತೇನೆ', 'ವಿದಾಯ', 'വിട', 'പിന്നെ കാണാം', 'ਅਲਵਿਦਾ'
  ],
  cap: [
    'what can you do', 'what do you do', 'how can you help', 'kya kar sakti', 'kya kar sakte',
    'tum kya kar', 'aap kya kar',
    'क्या कर सकती', 'आप क्या कर', 'तुम क्या कर', 'काय करू शकते', 'तू काय करतेस',
    'কী করতে পারো', 'কী করতে পারেন', 'என்ன செய்ய முடியும்', 'ఏం చేయగలవు', 'ఏం చేయగలరు',
    'શું કરી શકો', 'ಏನು ಮಾಡಬಲ್ಲೆ', 'ಏನು ಮಾಡಬಹುದು', 'എന്ത് ചെയ്യാൻ കഴിയും', 'ਕੀ ਕਰ ਸਕਦੇ'
  ],
  repeat: [
    'repeat', 'say again', 'say that again', 'once more', 'again', 'dobara', 'phir se bolo', 'dubara',
    'दोबारा', 'फिर से बोलो', 'फिर से', 'दुबारा', 'पुन्हा सांगा', 'परत सांगा',
    'আবার বলো', 'আবার বলুন', 'மீண்டும் சொல்', 'மறுபடியும்', 'మళ్ళీ చెప్పు', 'మళ్ళీ చెప్పండి',
    'ફરી બોલો', 'ફરીથી કહો', 'ಮತ್ತೆ ಹೇಳಿ', 'ಮತ್ತೊಮ್ಮೆ ಹೇಳಿ', 'വീണ്ടും പറയൂ', 'ഒന്നുകൂടി പറയൂ',
    'ਦੁਬਾਰਾ ਬੋਲੋ', 'ਫਿਰ ਤੋਂ ਦੱਸੋ'
  ]
};
/* ---- Common questions + deeper training (added) ---- */
Object.assign(INTENTS, {
  gm: ['good morning', 'suprabhat', 'shubh prabhat', 'शुभ प्रभात', 'सुप्रभात', 'शुभ सकाळ', 'শুভ সকাল', 'காலை வணக்கம்', 'శుభోదయం', 'શુભ સવાર', 'ಶುಭೋದಯ', 'സുപ്രഭാതം', 'ਸ਼ੁਭ ਸਵੇਰ'],
  water: ['water', 'drink water', 'paani', 'pani', 'पानी', 'पाणी', 'জল', 'தண்ணீர்', 'నీళ్లు', 'నీరు', 'પાણી', 'ನೀರು', 'വെള്ളം', 'ਪਾਣੀ'],
  eat: ['did i eat', 'khana', 'khaana', 'bhojan', 'भोजन', 'खाना', 'जेवण', 'খাবার', 'சாப்பாடு', 'భోజనం', 'જમવાનું', 'ಊಟ', 'ഭക്ഷണം', 'ਖਾਣਾ'],
  talk: ['call my son', 'call my daughter', 'call my family', 'call family', 'beta ko bulao', 'bete ko phone', 'bete se baat', 'mujhe baat karni', 'i want to talk', 'feeling lonely', 'lonely', 'akela', 'akeli', 'अकेला', 'अकेली', 'बेटे को फोन', 'बेटे को बुलाओ', 'मुझे बात करनी', 'मुलाला फोन', 'मुलीला फोन', 'मला बोलायचे', 'एकटा', 'एकटी', 'একা লাগছে', 'কথা বলতে চাই', 'தனிமையாக', 'பேச வேண்டும்', 'ఒంటరిగా', 'మాట్లాడాలి', 'એકલું લાગે', 'વાત કરવી છે', 'ಒಂಟಿಯಾಗಿ', 'ಮಾತನಾಡಬೇಕು', 'ഒറ്റയ്ക്ക്', 'സംസാരിക്കണം', 'ਇਕੱਲਾ', 'ਗੱਲ ਕਰਨੀ ਹੈ'],
  fine: ['tell my family i am fine', 'tell family i am fine', 'family ko batao', 'sab theek hai bol do', 'परिवार को बताओ', 'कुटुंबाला सांग', 'পরিবারকে বলুন আমি ভালো আছি', 'நான் நலம் என்று குடும்பத்திற்கு சொல்லுங்கள்', 'నేను బాగున్నానని కుటుంబానికి చెప్పండి', 'પરિવારને કહો હું ઠીક છું', 'ಕುಟುಂಬಕ್ಕೆ ಹೇಳಿ ನಾನು ಚೆನ್ನಾಗಿದ್ದೇನೆ', 'കുടുംബത്തോട് പറയൂ ഞാൻ സുഖമാണ്', 'ਪਰਿਵਾਰ ਨੂੰ ਦੱਸੋ ਮੈਂ ਠੀਕ ਹਾਂ']
});
/* more ways of saying things people already ask */
const EXTRA = {
  later: ['abhi nahi', 'baad mein lunga', 'baad mein lungi', 'baad me lunga', 'thodi der baad', '10 minute baad', 'ruko', 'मैं बाद में लूंगा', 'मैं बाद में लूंगी', 'थोड़ी देर बाद', 'अभी नहीं', 'नंतर घेतो', 'नंतर घेते', 'थोड्या वेळाने', 'आत्ता नको'],
  next: ['agli dawai kab', 'agli goli kab', 'next medicine', 'next tablet', 'अगली दवा कब', 'अगली गोली कब', 'पुढचे औषध कधी', 'पुढची गोळी कधी'],
  stock: ['kitni goli bachi', 'kitni tablet bachi', 'tablets left', 'how many tablets left', 'कितनी गोलियां बची', 'कितनी गोली बची', 'किती गोळ्या उरल्या', 'गोळ्या किती'],
  which: ['aaj kaunsi dawai', 'aaj kaun si goli', 'which medicine today', 'which tablet today', 'आज कौन सी दवा', 'आज कौन सी गोली', 'आज कोणते औषध', 'आज कोणती गोळी'],
  time: ['abhi time kya', 'time kya hua', 'kitne baje hain', 'what is the time', 'अभी टाइम क्या', 'अभी समय क्या', 'किती वाजले आहेत', 'आता वेळ काय'],
  date: ['aaj ki date', 'aaj kya tarikh', 'what is the date', 'what day is it', 'आज की तारीख', 'आज कौन सा दिन', 'आज कोणता वार', 'आजची तारीख'],
  who: ['tum kaun ho', 'aap kaun ho', 'who are you', 'what is your name', 'tumhara naam', 'तुम कौन हो', 'आप कौन हो', 'तुम्हारा नाम', 'तू कोण आहेस', 'तुझे नाव'],
  how: ['kaise ho', 'kaisi ho', 'how are you', 'आप कैसी हो', 'आप कैसे हो', 'तू कशी आहेस', 'तुम्ही कशा आहात'],
  thx: ['thank you', 'thanks', 'dhanyavad', 'shukriya', 'धन्यवाद', 'शुक्रिया', 'आभारी'],
  bye: ['bye', 'good bye', 'see you', 'alvida', 'phir milenge', 'अलविदा', 'फिर मिलेंगे', 'बाय', 'पुन्हा भेटू']
};
Object.keys(EXTRA).forEach(k => { INTENTS[k] = (INTENTS[k] || []).concat(EXTRA[k]); });
/* answers: en, hi, mr, bn, ta, te, gu, kn, ml, pa */
const A2 = {
  gm: ['Good morning! Have a wonderful day.', 'सुप्रभात! आपका दिन शुभ हो।', 'शुभ सकाळ! तुमचा दिवस छान जावो.', 'শুভ সকাল! আপনার দিনটি ভালো কাটুক।', 'காலை வணக்கம்! இனிய நாளாக அமையட்டும்.', 'శుభోదయం! మీ రోజు బాగుండాలి.', 'શુભ સવાર! તમારો દિવસ સરસ રહે.', 'ಶುಭೋದಯ! ನಿಮ್ಮ ದಿನ ಚೆನ್ನಾಗಿರಲಿ.', 'സുപ്രഭാതം! നിങ്ങളുടെ ദിവസം നന്നായിരിക്കട്ടെ.', 'ਸ਼ੁਭ ਸਵੇਰ! ਤੁਹਾਡਾ ਦਿਨ ਵਧੀਆ ਲੰਘੇ।'],
  water: ['Please drink some water regularly during the day.', 'कृपया दिन में थोड़ा-थोड़ा पानी पीते रहिए।', 'कृपया दिवसभर थोडे थोडे पाणी पीत रहा.', 'দিনের বেলায় অল্প অল্প করে জল খেতে থাকুন।', 'பகலில் அடிக்கடி கொஞ்சம் தண்ணீர் குடியுங்கள்.', 'పగటి పూట తరచుగా కొంచెం నీళ్లు తాగండి.', 'દિવસ દરમિયાન થોડું થોડું પાણી પીતા રહો.', 'ದಿನವಿಡೀ ಸ್ವಲ್ಪ ಸ್ವಲ್ಪ ನೀರು ಕುಡಿಯುತ್ತಿರಿ.', 'ദിവസം മുഴുവൻ കുറച്ചു കുറച്ചായി വെള്ളം കുടിക്കൂ.', 'ਦਿਨ ਵਿੱਚ ਥੋੜ੍ਹਾ ਥੋੜ੍ਹਾ ਪਾਣੀ ਪੀਂਦੇ ਰਹੋ।'],
  eat: ['Please eat on time and stay healthy.', 'कृपया समय पर खाना खाइए और स्वस्थ रहिए।', 'कृपया वेळेवर जेवा आणि निरोगी राहा.', 'অনুগ্রহ করে সময়মতো খান আর সুস্থ থাকুন।', 'தயவுசெய்து நேரத்தில் சாப்பிட்டு ஆரோக்கியமாக இருங்கள்.', 'దయచేసి సమయానికి భోజనం చేసి ఆరోగ్యంగా ఉండండి.', 'કૃપા કરીને સમયસર જમો અને સ્વસ્થ રહો.', 'ದಯವಿಟ್ಟು ಸಮಯಕ್ಕೆ ಊಟ ಮಾಡಿ ಆರೋಗ್ಯವಾಗಿರಿ.', 'ദയവായി കൃത്യസമയത്ത് ഭക്ഷണം കഴിച്ച് ആരോഗ്യത്തോടെ ഇരിക്കൂ.', 'ਕਿਰਪਾ ਕਰਕੇ ਸਮੇਂ ਸਿਰ ਖਾਓ ਅਤੇ ਤੰਦਰੁਸਤ ਰਹੋ।'],
  talk: ['I am with you. I have told your family you would like to talk.', 'मैं आपके साथ हूँ। मैंने परिवार को बता दिया है कि आप बात करना चाहते हैं।', 'मी तुमच्यासोबत आहे. तुम्हाला बोलायचे आहे हे मी कुटुंबाला कळवले आहे.', 'আমি আপনার সঙ্গে আছি। আপনি কথা বলতে চান, পরিবারকে জানিয়েছি।', 'நான் உங்களுடன் இருக்கிறேன். நீங்கள் பேச விரும்புவதை குடும்பத்திற்குத் தெரிவித்தேன்.', 'నేను మీతోనే ఉన్నాను. మీరు మాట్లాడాలనుకుంటున్నారని కుటుంబానికి చెప్పాను.', 'હું તમારી સાથે છું. તમે વાત કરવા માગો છો એ મેં પરિવારને જણાવ્યું છે.', 'ನಾನು ನಿಮ್ಮ ಜೊತೆಗಿದ್ದೇನೆ. ನೀವು ಮಾತನಾಡಲು ಬಯಸುತ್ತೀರಿ ಎಂದು ಕುಟುಂಬಕ್ಕೆ ತಿಳಿಸಿದ್ದೇನೆ.', 'ഞാൻ നിങ്ങളോടൊപ്പമുണ്ട്. നിങ്ങൾക്ക് സംസാരിക്കണമെന്ന് കുടുംബത്തെ അറിയിച്ചിട്ടുണ്ട്.', 'ਮੈਂ ਤੁਹਾਡੇ ਨਾਲ ਹਾਂ। ਮੈਂ ਪਰਿਵਾਰ ਨੂੰ ਦੱਸ ਦਿੱਤਾ ਹੈ ਕਿ ਤੁਸੀਂ ਗੱਲ ਕਰਨੀ ਚਾਹੁੰਦੇ ਹੋ।'],
  fine: ['I have told your family that you are fine.', 'मैंने परिवार को बता दिया है कि आप ठीक हैं।', 'तुम्ही ठीक आहात हे मी कुटुंबाला कळवले आहे.', 'আপনি ভালো আছেন, পরিবারকে জানিয়ে দিয়েছি।', 'நீங்கள் நலமாக இருப்பதை குடும்பத்திற்குத் தெரிவித்தேன்.', 'మీరు బాగున్నారని కుటుంబానికి చెప్పాను.', 'તમે ઠીક છો એ મેં પરિવારને જણાવ્યું છે.', 'ನೀವು ಚೆನ್ನಾಗಿದ್ದೀರಿ ಎಂದು ಕುಟುಂಬಕ್ಕೆ ತಿಳಿಸಿದ್ದೇನೆ.', 'നിങ്ങൾ സുഖമായിരിക്കുന്നുവെന്ന് കുടുംബത്തെ അറിയിച്ചു.', 'ਤੁਸੀਂ ਠੀਕ ਹੋ, ਇਹ ਮੈਂ ਪਰਿਵਾਰ ਨੂੰ ਦੱਸ ਦਿੱਤਾ ਹੈ।']
};
/* Higher in the list wins when scores tie */
const PRIORITY = [
  'danger', 'help', 'ill', 'adv', 'later', 'taken', 'next', 'stock', 'which',
  'time', 'date', 'cap', 'repeat', 'who', 'how', 'talk', 'fine', 'water', 'eat', 'gm', 'thx', 'bye', 'greet'
];
/* Extra words you teach it are saved here (see teach() below) */
let KW = {};
function buildKW() {
  KW = {};
  Object.keys(INTENTS).forEach(k => {
    const extra = (D.learn && D.learn[k]) || [];
    KW[k] = [...new Set(INTENTS[k].concat(extra).map(norm))]
      .filter(Boolean)
      .map(w => ({
        w,
        n: w.split(' ').length,
        short: w.length < 4
      }));
  });
}
buildKW();
/* ---- 10c. Scoring ---- */
function scoreOf(nt, tokens, list) {
  let s = 0;
  for (const k of list) {
    if (k.n > 1) {
      if (nt.includes(k.w)) s += 2 + k.n;
    } else if (k.short) {
      if (tokens.includes(k.w)) s += 3;
    } else if (nt.includes(k.w)) {
      s += 3;
    } else if (k.w.length >= 5) {
      const lim = k.w.length >= 8 ? 2 : 1;
      if (tokens.some(x =>
        Math.abs(x.length - k.w.length) <= lim &&
        lev(x, k.w) <= lim
      )) {
        s += 2;
      }
    }
  }
  return s;
}
function understand(t) {
  const nt = norm(t);
  const tokens = nt.split(' ');
  let best = null;
  let bestScore = 0;
  for (const name of PRIORITY) {
    const sc = scoreOf(nt, tokens, KW[name] || []);
    const need = name === 'danger' ? 2 : 3;
    if (sc >= need && sc > bestScore) {
      best = name;
      bestScore = sc;
    }
  }
  return best;
}
const isDanger = t => {
  const nt = norm(t);
  return scoreOf(nt, nt.split(' '), KW.danger || []) >= 2;
};
/* ---- 10d. What each understood intent does ---- */
const sayNext = () => {
  const n = new Date();
  const nm = n.getHours() * 60 + n.getMinutes();
  const c = D.meds
    .filter(m => m.tk !== today() && mins(m.t) >= nm)
    .sort((x, y) => mins(x.t) - mins(y.t))[0];
  return say(c ? g(A.nx, c.n, fmtSay(c.t)) : g(A.nn), lang, 'point', 6000);
};
const sayTime = () =>
  say(
    g(A.tm, new Date().toLocaleTimeString(LC[lang], {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    })),
    lang,
    'point',
    5000
  );
const sayDate = () =>
  say(
    g(A.dt, new Date().toLocaleDateString(LC[lang], {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    })),
    lang,
    'point',
    6000
  );
function runIntent(name, t) {
  switch (name) {
    case 'danger':
    case 'help':
      return sos();
    case 'ill':
      return say(g(A.ill), lang, 'think', 9000);
    case 'adv':
      return say(g(T.adv), lang, 'think', 8000);
    case 'taken': {
      if (RX.question.test(t)) {
        const a =
          D.meds.filter(m => m.tk === today()).map(m => m.n).join(', ') || g(A.none);
        const b =
          D.meds.filter(m => m.tk !== today()).map(m => m.n).join(', ') || g(A.none);
        return say(g(A.sd, a, b), lang, 'point', 7000);
      }
      const x = pickMed();
      return x ? taken(x.i) : say(g(T.done), lang, 'celebrate', 6000);
    }
    case 'later':
      return later();
    case 'next':
      return sayNext();
    case 'stock':
      return stockCheck(false);
    case 'which':
      return list();
    case 'time':
      return sayTime();
    case 'date':
      return sayDate();
    case 'cap':
      return say(g(A.cap), lang, 'point', 9000);
    case 'repeat':
      if (!lastSaid) return say(g(T.try), lang, 'think');
      replaying = true;
      const p = say(lastSaid.txt, lastSaid.l, 'point', 6000);
      replaying = false;
      return p;
    case 'who':
      return say(g(T.who), lang, 'wave');
    case 'how':
      return say(g(T.how), lang, 'thumbs');
    case 'greet':
      return say(g(T.nm), lang, 'namaste');
    case 'thx':
      return say(g(A.thx), lang, 'thumbs');
    case 'gm':
      return say(g(A2.gm), lang, 'wave');
    case 'water':
      return say(g(A2.water), lang, 'thumbs');
    case 'eat':
      return say(g(A2.eat), lang, 'thumbs');
    case 'talk':
      tgFamily(() => '💬 ' + D.name + ' would like to talk to you.');
      return say(g(A2.talk), lang, 'namaste');
    case 'fine':
      tgFamily(() => '✅ ' + D.name + ' says: I am fine.');
      return say(g(A2.fine), lang, 'thumbs');
    case 'bye':
      return say(g(A.bye), lang, 'wave');
  }
}
/* ---- 10e. Training helpers (run these in the browser console) ----
   showMissed()            -> shows sentences the bot did not understand
   teach('next', 'agle dose kab hai', 'अगला डोज कब')   -> adds words, saved on this device
   clearMissed()           -> empties the missed list                      */
function logMissed(t) {
  D.unk = D.unk || [];
  D.unk.push({
    said: t,
    lang,
    at: new Date().toLocaleString()
  });
  if (D.unk.length > 100) D.unk.shift();
  save();
}
window.showMissed = () => {
  console.table(D.unk || []);
  return (D.unk || []).map(x => x.lang + ': ' + x.said).join('\n');
};
window.clearMissed = () => {
  D.unk = [];
  save();
  return 'cleared';
};
window.teach = (intent, ...words) => {
  if (!INTENTS[intent]) {
    return 'Unknown intent. Use one of: ' + Object.keys(INTENTS).join(', ');
  }
  D.learn = D.learn || {};
  D.learn[intent] = (D.learn[intent] || []).concat(words);
  save();
  buildKW();
  return 'Learned ' + words.length + ' phrase(s) for "' + intent + '".';
};
/* ---- 10f. Main command handler ---- */
function handle(t) {
  if (state === 'busy' || state === 'start') return;
  if (state === 'lang') {
    const selected = recognizeLanguage(t);
    if (selected) {
      setLang(selected);
    } else {
      langFail();
    }
    return;
  }
  const h = r => r.test(t);
  const S = (k, p, ms) =>
    say(g(T[k]), lang, p, ms);
  /* Say a language name at any time to switch language */
  const switchTo = recognizeLanguage(t);
  if (switchTo && switchTo !== lang) {
    return setLang(switchTo);
  }
  /* Safety first: emergency words are checked before anything else */
  if (isDanger(t)) {
    return sos();
  }
  /* A reminder is on screen: answer it directly */
  if (cardI >= 0) {
    if (h(RX.taken) && !h(RX.question)) {
      return taken(cardI);
    }
    if (h(RX.no) || h(RX.later)) {
      return later();
    }
  }
  if (assist(t)) return;
  if (h(RX.help)) {
    return sos();
  }
  if (h(RX.night)) {
    return S('nt', 'sleep', 60000);
  }
  if (h(RX.namaste)) {
    return S('nm', 'namaste');
  }
  if (h(RX.later)) {
    return later();
  }
  if (h(RX.taken)) {
    const x = pickMed();
    return x ? taken(x.i) : S('done', 'celebrate', 6000);
  }
  if (h(RX.who)) {
    return S('who', 'wave');
  }
  if (h(RX.how)) {
    return S('how', 'thumbs');
  }
  if (h(RX.many)) {
    return stockCheck(false);
  }
  if (h(RX.which)) {
    return list();
  }
  if (h(RX.rest)) {
    return stockCheck(false);
  }
  if (h(RX.hello)) {
    return S('hi', 'wave');
  }
  /* Nothing matched exactly: use the big word list with spelling tolerance */
  const hit = understand(t);
  if (hit) {
    return runIntent(hit, t);
  }
  /* Still unknown: no apology, just suggest what can be asked */
  if (Date.now() - lastBad > 3000) {
    lastBad = Date.now();
    miss++;
    logMissed(t);
    if (miss % 3 === 0) {
      say(g(A.cap), lang, 'point', 9000);
    } else {
      S('try', 'point', 7000);
    }
  }
}
/* 11. MEDICINE FUNCTIONS */
function target(ahead = 180) {
  const n = new Date();
  const nm = n.getHours() * 60 + n.getMinutes();
  return D.meds
    .map((m, i) => ({
      m,
      i,
      d: mins(m.t) - nm
    }))
    .filter(x =>
      x.m.tk !== today() &&
      x.d <= ahead &&
      x.d >= -240
    )
    .sort((a, b) => a.d - b.d)[0];
}
function dueAll() {
  const n = new Date();
  const nm = n.getHours() * 60 + n.getMinutes();
  return D.meds
    .map((m, i) => ({ m, i, d: mins(m.t) - nm }))
    .filter(x => x.m.tk !== today() && x.d <= 0 && x.d >= -240)
    .sort((a, b) => a.d - b.d);
}
/* The medicine the person most likely means: due now, else the next untaken one */
function pickMed() {
  const x = target(180);
  if (x) return x;
  const i = D.meds
    .map((m, k) => ({ m, i: k }))
    .filter(o => o.m.tk !== today())
    .sort((a, b) => mins(a.m.t) - mins(b.m.t))[0];
  return i;
}
function showCard(i) {
  if (!D.meds[i]) return;
  cardI = i;
  $('#ct').textContent =
    '💊 ' + D.meds[i].n + ' – ' + fmt12(D.meds[i].t);
  $('#card').style.display = 'block';
}
/* Live "tablets left" label on the character */
function showStock(m) {
  if (!m) return;
  const a = $('#bt2');
  const b = $('#bt3');
  if (a) a.textContent = m.s + ' left';
  if (b) b.textContent = m.n.slice(0, 12);
}
function updateBadge() {
  const x = target(1440) || { m: D.meds[0] };
  showStock(x.m);
  renderPanel();
}
/* Live panel: every medicine, its time, tablets left and today's status */
function renderPanel() {
  let box = $('#pillPanel');
  if (!box || !box.dataset) return;
  const now = new Date();
  const clock =
    '<div style="display:flex;justify-content:space-between;border-bottom:2px solid #0f3d3a;margin-bottom:4px;padding-bottom:2px">' +
    '<b>🕒 ' + now.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase() + '</b>' +
    '<span>' + now.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }) + '</span></div>';
  const nm = now.getHours() * 60 + now.getMinutes();
  const nx = D.meds
    .filter(m => m.tk !== today())
    .map(m => ({ m, d: mins(m.t) - nm }))
    .filter(o => o.d >= -240)
    .sort((a, b) => a.d - b.d)[0];
  const tgOn = tgc().token && tgc().ward;
  const status =
    '<div style="font-size:12px;font-weight:600;border-top:2px solid #0f3d3a;margin-top:4px;padding-top:3px">' +
    (!want ? '⚠️ Tap START so she can speak' : state === 'lang' ? '🌐 Choose a language' : '🎙️ Voice ready') + ' (' + state + ')<br>' +
    (nx ? '⏭ ' + esc(nx.m.n) + ' ' + fmt12(nx.m.t) + (nx.d > 0 ? ' in ' + nx.d + ' min' : ' – due now') : '✅ All done today') + '<br>' +
    (tgOn ? '✈️ Telegram ON' : '✈️ Telegram not set up') +
    '</div>';
  box.innerHTML = clock + D.meds.map(m => {
    const done = m.tk === today();
    return '<div style="display:flex;gap:8px;justify-content:space-between;padding:2px 0;' +
      (m.s <= 5 ? 'color:#e07a5f;' : '') + '">' +
      '<span>' + (done ? '✅ ' : '⏰ ') + esc(m.n) + ' ' + fmt12(m.t) + '</span>' +
      '<b>' + m.s + '</b></div>';
  }).join('') + status;
}
function makePanel() {
  if (document.getElementById && document.getElementById('pillPanel')) return;
  const box = document.createElement('div');
  box.id = 'pillPanel';
  box.style.cssText =
    'position:fixed;top:8px;left:8px;z-index:40;min-width:170px;max-width:60vw;padding:8px 10px;' +
    'background:rgba(251,243,224,.92);color:#0f3d3a;border:2px solid #000;border-radius:12px;' +
    'font:700 14px system-ui,sans-serif;pointer-events:none';
  document.body.appendChild(box);
}
function hideCard() {
  cardI = -1;
  $('#card').style.display = 'none';
}
async function taken(i) {
  const m = D.meds[i];
  if (!m) return;
  if (m.tk === today()) {
    hideCard();
    return say(g(A.mi, m), lang, 'point', 7000);
  }
  m.tk = today();
  m.s = Math.max(0, m.s - 1);
  save();
  hideCard();
  showStock(m);
  renderPanel();
  /* Telegram: tell the family right now, with the exact time */
  tgFamily(() => g(CT.took, D.name, m.n, fmt12(nowHM()), m.s));
  if (!await say(g(T.ok), lang, 'thumbs')) return;
  /* Tell the new remaining count right away */
  if (m.s <= 5) {
    if (!await say(g(T.low, m.n, m.s), lang, 'think')) return;
  } else {
    if (!await say(g(T.st, m.n, m.s), lang, 'point', 5000)) return;
  }
  if (D.meds.every(x => x.tk === today())) {
    say(g(T.done), lang, 'celebrate', 7000);
  }
}
function later() {
  /* snooze the medicine that was actually asked about, not just any due one */
  let i = cardI;
  if (i < 0 && lastAskI >= 0 && D.meds[lastAskI] && D.meds[lastAskI].tk !== today()) i = lastAskI;
  if (i < 0) {
    const x = target(180);
    if (x) i = x.i;
  }
  if (i < 0) {
    return say(g(T.none), lang, 'think');
  }
  const k = today() + i;
  const r = rc[k] || (rc[k] = { c: 0, next: 0 });
  r.c = Math.max(r.c, 1);
  r.next = Date.now() + SNOOZE_MIN * 60000;
  console.log('Snoozed', D.meds[i].n, 'until', new Date(r.next).toLocaleTimeString());
  hideCard();
  return say(g(T.lat), lang, 'nod');
}
function list() {
  const p = D.meds.filter(m => m.tk !== today());
  if (!p.length) {
    return say(g(T.done), lang, 'celebrate', 6000);
  }
  say(
    g(T.list, p.map(m => m.n + ' ' + fmtSay(m.t)).join(', ')),
    lang,
    'point',
    6000
  );
}
/* 12. EMERGENCY / SOS
   Sends ONE Telegram emergency message (no animation, no call screen).
   If Telegram is not set up or the message fails, the red call button
   is shown as a backup. */
let lastSos = 0;
async function sos() {
  /* ignore repeats within 20 seconds so the family is not spammed */
  if (Date.now() - lastSos < 20000) return;
  lastSos = Date.now();
  const text =
    '🚨 ' + g(CT.sos, D.name) + ' (' + fmt12(nowHM()) + ')';
  const ok = await tgFamily(() => text);
  if (ok) {
    return say(g(T.sent), lang, 'point', 6000);
  }
  /* backup: normal phone-call button */
  const a = $('#sosb');
  a.href = 'tel:' + D.sos;
  a.style.display = 'block';
  setTimeout(() => {
    a.style.display = 'none';
  }, 90000);
  return say(g(T.sos), lang, 'point', 8000);
}
/* 13. MEDICINE STOCK CHECK */
let stockRunning = false;
let busyAt = 0;
async function stockCheck(auto) {
  state = 'busy';
  stockRunning = true;
  if (auto) {
    D.sc = today();
    save();
  }
  try {
    if (!await say(g(T.sI), lang, 'point', 3000)) return;
    for (const m of D.meds) {
      $('#bt2').textContent = m.s + ' left';
      $('#bt3').textContent = m.n.slice(0, 12);
      setPose('point', 9000);
      if (!await say(m.s <= 5 ? g(T.low, m.n, m.s) : g(T.st, m.n, m.s), lang, m.s <= 5 ? 'think' : 'point', 9000)) {
        return;
      }
    }
  } finally {
    stockRunning = false;
    state = 'main';
  }
}
/* 14. TELEGRAM FAMILY ALERTS */
const WARD = {
  name: {
    en: 'Ramesh (son)',
    hi: 'रमेश (बेटा)',
    mr: 'रमेश (मुलगा)',
    bn: 'রমেশ (ছেলে)',
    ta: 'ரமேஷ் (மகன்)',
    te: 'రమేష్ (కొడుకు)',
    gu: 'રમેશ (દીકરો)',
    kn: 'ರಮೇಶ್ (ಮಗ)',
    ml: 'രമേശ് (മകൻ)',
    pa: 'ਰਮੇਸ਼ (ਪੁੱਤਰ)'
  }
};
const CT = {
  calling: [
    'Calling', 'कॉल कर रहे हैं', 'कॉल करत आहे', 'কল করা হচ্ছে', 'அழைக்கிறது',
    'కాల్ చేస్తున్నాము', 'કૉલ કરી રહ્યા છીએ', 'ಕರೆ ಮಾಡಲಾಗುತ್ತಿದೆ', 'വിളിക്കുന്നു', 'ਕਾਲ ਕਰ ਰਹੇ ਹਾਂ'
  ],
  conn: [
    'Connected', 'कॉल जुड़ गया', 'कॉल जोडला', 'কল সংযুক্ত হয়েছে', 'இணைக்கப்பட்டது',
    'కనెక్ట్ అయింది', 'કૉલ જોડાયો', 'ಕರೆ ಸಂಪರ್ಕಗೊಂಡಿದೆ', 'കണക്റ്റ് ആയി', 'ਕਾਲ ਜੁੜ ਗਈ'
  ],
  end: [
    'End call', 'कॉल काटें', 'कॉल बंद करा', 'কল কাটুন', 'அழைப்பை முடி',
    'కాల్ ముగించు', 'કૉલ કાપો', 'ಕರೆ ಕೊನೆಗೊಳಿಸಿ', 'കോൾ അവസാനിപ്പിക്കുക', 'ਕਾਲ ਕੱਟੋ'
  ],
  took: (p, m, t, n) => [
    '✅ ' + p + ' took ' + m + ' at ' + t + '. Tablets left: ' + n + '.',
    '✅ ' + p + ' ने ' + t + ' बजे ' + m + ' की दवा ले ली। बची गोलियाँ: ' + n + '।',
    '✅ ' + p + ' यांनी ' + t + ' वाजता ' + m + ' चे औषध घेतले. उरलेल्या गोळ्या: ' + n + '.',
    '✅ ' + p + ' ' + t + '-এ ' + m + ' ওষুধ খেয়েছেন। বাকি ট্যাবলেট: ' + n + '।',
    '✅ ' + p + ' ' + t + ' மணிக்கு ' + m + ' மருந்தை எடுத்துக்கொண்டார். மீதமுள்ள மாத்திரைகள்: ' + n + '.',
    '✅ ' + p + ' గారు ' + t + 'కి ' + m + ' మందు వేసుకున్నారు. మిగిలిన మాత్రలు: ' + n + '.',
    '✅ ' + p + ' એ ' + t + ' વાગ્યે ' + m + 'ની દવા લીધી. બાકી ગોળીઓ: ' + n + '.',
    '✅ ' + p + ' ಅವರು ' + t + 'ಕ್ಕೆ ' + m + ' ಔಷಧಿ ತೆಗೆದುಕೊಂಡರು. ಉಳಿದ ಮಾತ್ರೆಗಳು: ' + n + '.',
    '✅ ' + p + ' ' + t + 'ന് ' + m + ' മരുന്ന് കഴിച്ചു. ബാക്കി ഗുളികകൾ: ' + n + '.',
    '✅ ' + p + ' ਨੇ ' + t + ' ਵਜੇ ' + m + ' ਦੀ ਦਵਾਈ ਲੈ ਲਈ। ਬਚੀਆਂ ਗੋਲੀਆਂ: ' + n + '।'
  ],
  missed: (p, m, w) => [
    'Hello ' + w + '. ' + p + ' has not taken the ' + m + '. Please check on ' + p + '.',
    'नमस्ते ' + w + '। ' + p + ' ने ' + m + ' की दवा नहीं ली है। कृपया उन्हें देख लीजिए।',
    'नमस्कार ' + w + '. ' + p + ' यांनी ' + m + ' चे औषध घेतले नाही. कृपया त्यांना बघा.',
    'নমস্কার ' + w + '। ' + p + ' ' + m + ' ওষুধ খাননি। অনুগ্রহ করে তাঁকে একটু দেখুন।',
    'வணக்கம் ' + w + '. ' + p + ' ' + m + ' மருந்தை எடுக்கவில்லை. தயவுசெய்து அவரைப் பாருங்கள்.',
    'నమస్కారం ' + w + '. ' + p + ' ' + m + ' మందు వేసుకోలేదు. దయచేసి వారిని చూడండి.',
    'નમસ્તે ' + w + '. ' + p + ' એ ' + m + 'ની દવા લીધી નથી. કૃપા કરીને તેમને જોઈ લો.',
    'ನಮಸ್ಕಾರ ' + w + '. ' + p + ' ಅವರು ' + m + ' ಔಷಧಿ ತೆಗೆದುಕೊಂಡಿಲ್ಲ. ದಯವಿಟ್ಟು ಅವರನ್ನು ನೋಡಿಕೊಳ್ಳಿ.',
    'നമസ്കാരം ' + w + '. ' + p + ' ' + m + ' മരുന്ന് കഴിച്ചിട്ടില്ല. ദയവായി അവരെ ശ്രദ്ധിക്കൂ.',
    'ਸਤ ਸ੍ਰੀ ਅਕਾਲ ' + w + '। ' + p + ' ਨੇ ' + m + ' ਦੀ ਦਵਾਈ ਨਹੀਂ ਲਈ। ਕਿਰਪਾ ਕਰਕੇ ਉਨ੍ਹਾਂ ਨੂੰ ਦੇਖ ਲਓ।'
  ],
  sos: p => [
    'Emergency! ' + p + ' needs help. Please call now.',
    'आपातकाल! ' + p + ' को मदद चाहिए। कृपया तुरंत कॉल करें।',
    'आणीबाणी! ' + p + ' यांना मदत हवी आहे. कृपया लगेच कॉल करा.',
    'জরুরি অবস্থা! ' + p + '-এর সাহায্য দরকার। অনুগ্রহ করে এখনই কল করুন।',
    'அவசரம்! ' + p + ' அவர்களுக்கு உதவி தேவை. தயவுசெய்து உடனே அழையுங்கள்.',
    'అత్యవసరం! ' + p + ' గారికి సహాయం కావాలి. దయచేసి వెంటనే కాల్ చేయండి.',
    'કટોકટી! ' + p + ' ને મદદની જરૂર છે. કૃપા કરીને તરત કૉલ કરો.',
    'ತುರ್ತು! ' + p + ' ಅವರಿಗೆ ಸಹಾಯ ಬೇಕು. ದಯವಿಟ್ಟು ತಕ್ಷಣ ಕರೆ ಮಾಡಿ.',
    'അടിയന്തരം! ' + p + ' ന് സഹായം വേണം. ദയവായി ഉടൻ വിളിക്കൂ.',
    'ਐਮਰਜੈਂਸੀ! ' + p + ' ਨੂੰ ਮਦਦ ਚਾਹੀਦੀ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਹੁਣੇ ਕਾਲ ਕਰੋ।'
  ]
};
/* Current time as 24-hour "HH:MM" (formatted to 12-hour when shown) */
const nowHM = () => {
  const d = new Date();
  return pad(d.getHours()) + ':' + pad(d.getMinutes());
};
/* Settings: saved in settings (gear icon) override the TELEGRAM constants */
const tgc = () => ({
  token: ((D.tg && D.tg.token) || TELEGRAM.token || '').trim(),
  ward: String((D.tg && D.tg.ward) || TELEGRAM.ward || '').trim(),
  self: String((D.tg && D.tg.self) || TELEGRAM.self || '').trim()
});
/* Family chat IDs: one or several, separated by commas */
const wardIds = () => tgc().ward.split(/[,\s]+/).filter(Boolean);
const nameOf = id => (D.tg.names && D.tg.names[id]) || 'Family';
/* Send to EVERY family member; make(name) builds the text for each person */
async function tgFamily(make) {
  const ids = wardIds();
  if (!ids.length) {
    console.warn('No family chat ID set in Telegram settings.');
    return false;
  }
  let any = false;
  for (const id of ids) {
    if (await tgSend(make(nameOf(id)), id)) any = true;
  }
  return any;
}
async function tgSend(text, chat) {
  const c = tgc();
  const to = chat || wardIds()[0];
  if (!c.token || !to) {
    console.warn('Telegram is not set up (token or chat ID missing).');
    return false;
  }
  try {
    const r = await fetch('https://api.telegram.org/bot' + c.token + '/sendMessage', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: to, text })
    });
    const j = await r.json();
    if (!j.ok) throw new Error(j.description || r.status);
    return true;
  } catch (e) {
    console.error('Telegram send failed:', e);
    /* keep it and retry later (for example when the internet is back) */
    D.tgq = D.tgq || [];
    if (D.tgq.length < 20) {
      D.tgq.push({ to, text, at: Date.now() });
      save();
    }
    return false;
  }
}
let tgFlushing = false;
async function tgFlush() {
  if (tgFlushing || !D.tgq || !D.tgq.length) return;
  tgFlushing = true;
  const q = D.tgq.filter(m => Date.now() - m.at < 6 * 3600 * 1000);
  D.tgq = [];
  for (const m of q) {
    await tgSend(m.text, m.to);
  }
  save();
  tgFlushing = false;
}
/* Telegram card inside the settings dialog (created automatically) */
function injectTgFields() {
  let box = document.getElementById('tgBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'tgBox';
    box.style.cssText =
      'display:grid;gap:8px;margin:0 0 14px;padding:12px;border:2px solid #0f3d3a;' +
      'border-radius:14px;background:#fbf3e0;color:#0f3d3a;font:600 14px system-ui,sans-serif';
    const inp =
      'padding:9px 10px;border:2px solid #0f3d3a;border-radius:10px;font:600 14px system-ui,sans-serif;' +
      'background:#fff;color:#0f3d3a;width:100%;box-sizing:border-box';
    const btn =
      'padding:9px 12px;border:2px solid #000;border-radius:10px;background:#7fb8ad;color:#0f3d3a;' +
      'font:700 14px system-ui,sans-serif;cursor:pointer';
    box.innerHTML =
      '<div style="font:800 17px system-ui,sans-serif">✈️ Telegram alerts</div>' +
      '<div style="font-weight:500;font-size:13px">Telegram cannot message a phone number. Each family member must ' +
      'open the bot and press <b>Start</b> once. To change who gets alerts: tap <b>Invite link</b>, send it to them, ' +
      'then tap <b>Find people</b> and choose them. (The "emergency number" box is only for the red call button.)</div>' +
      '<input id="tgToken" type="password" autocomplete="off" placeholder="Bot token (from @BotFather)" style="' + inp + '">' +
      '<input id="tgWard" placeholder="Family chat ID(s), comma separated" style="' + inp + '">' +
      '<input id="tgSelf" inputmode="numeric" placeholder="Own chat ID (optional)" style="' + inp + '">' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap">' +
      '<button type="button" id="tgInvite" style="' + btn + '">🔗 Invite link</button>' +
      '<button type="button" id="tgFind" style="' + btn + '">🔎 Find people</button>' +
      '<button type="button" id="tgTest" style="' + btn + '">📨 Send test</button>' +
      '<button type="button" id="tgRem" style="' + btn + '">🔔 Test reminder</button></div>' +
      '<div id="tgPick" style="display:flex;gap:6px;flex-wrap:wrap"></div>' +
      '<div id="tgMsg" style="font-weight:600;font-size:13px;min-height:18px"></div>';
    dlg.insertBefore(box, dlg.firstChild);
    const say2 = (t, ok) => {
      const m = document.getElementById('tgMsg');
      m.textContent = t;
      m.style.color = ok === false ? '#b3261e' : ok ? '#1f6f68' : '#0f3d3a';
    };
    const tokenVal = () => document.getElementById('tgToken').value.trim();
    /* link to send to a new family member */
    document.getElementById('tgInvite').onclick = async () => {
      if (!tokenVal()) return say2('Paste the bot token first.', false);
      try {
        const r = await fetch('https://api.telegram.org/bot' + tokenVal() + '/getMe');
        const j = await r.json();
        if (!j.ok) return say2('Token not accepted.', false);
        const link = 'https://t.me/' + j.result.username;
        try { await navigator.clipboard.writeText(link); } catch (e) {}
        say2('Send this link: ' + link + ' (copied). They open it, press Start, then you tap Find people.', true);
      } catch (e) {
        say2('Could not reach Telegram.', false);
      }
    };
    /* lists everyone who messaged the bot; tap a name to use them */
    document.getElementById('tgFind').onclick = async () => {
      if (!tokenVal()) return say2('Paste the bot token first.', false);
      say2('Looking…');
      const pick = document.getElementById('tgPick');
      pick.innerHTML = '';
      try {
        const r = await fetch('https://api.telegram.org/bot' + tokenVal() + '/getUpdates');
        const j = await r.json();
        if (!j.ok) return say2('Token not accepted. Check it and try again.', false);
        const chats = [];
        (j.result || []).forEach(u => {
          const c =
            (u.message && u.message.chat) ||
            (u.callback_query && u.callback_query.message && u.callback_query.message.chat);
          if (c && !chats.some(x => x.id === c.id)) chats.push(c);
        });
        if (!chats.length) {
          return say2('Nobody yet. They must open the bot, press Start and send "hi". Then tap Find people again.', false);
        }
        say2('Tap a name: Family = gets alerts, Me = gets my own reminders.', true);
        chats.forEach(c => {
          const nm = c.first_name || c.title || 'Person';
          const mkBtn = (label, fn) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.textContent = label;
            b.style.cssText =
              'padding:7px 10px;border:2px solid #000;border-radius:10px;background:#fff;color:#0f3d3a;font:700 13px system-ui,sans-serif;cursor:pointer';
            b.onclick = fn;
            pick.appendChild(b);
          };
          mkBtn('➕ Family: ' + nm, () => {
            const w = document.getElementById('tgWard');
            const ids = w.value.split(/[,\s]+/).filter(Boolean);
            if (!ids.includes(String(c.id))) ids.push(String(c.id));
            w.value = ids.join(',');
            D.tg.names[c.id] = nm;
            say2(nm + ' added to family alerts. Remove an ID from the box to stop alerts to them.', true);
          });
          mkBtn('🙋 Me: ' + nm, () => {
            document.getElementById('tgSelf').value = c.id;
            say2(nm + ' will get the patient reminders.', true);
          });
        });
      } catch (e) {
        say2('Could not reach Telegram. Check the internet connection.', false);
      }
    };
    document.getElementById('tgRem').onclick = () => {
      sync();
      save();
      rc = {};
      dlg.close();
      setTimeout(() => testReminder(), 300);
    };
    document.getElementById('tgTest').onclick = async () => {
      sync();
      save();
      say2('Sending…');
      const ok = await tgFamily(() => '✅ Test message from Aarogya');
      say2(ok ? 'Sent ✓ Check Telegram.' : 'Failed. Check the token and chat ID.', ok);
    };
  }
  document.getElementById('tgToken').value = D.tg.token || '';
  document.getElementById('tgWard').value = D.tg.ward || '';
  document.getElementById('tgSelf').value = D.tg.self || '';
  document.getElementById('tgPick').innerHTML = '';
  document.getElementById('tgMsg').textContent = '';
}
/* 15. AUTOMATIC MEDICINE REMINDERS */
/* Alarm beeps, so there is a sound even if the voice is silent */
let actx = null;
function beep() {
  try {
    actx = actx || new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.35, 0.7].forEach(t => {
      const o = actx.createOscillator();
      const gn = actx.createGain();
      o.frequency.value = 880;
      o.connect(gn);
      gn.connect(actx.destination);
      gn.gain.setValueAtTime(0.25, actx.currentTime + t);
      gn.gain.setValueAtTime(0, actx.currentTime + t + 0.2);
      o.start(actx.currentTime + t);
      o.stop(actx.currentTime + t + 0.25);
    });
  } catch (e) {
    console.log('Beep unavailable:', e);
  }
}
/* One reminder round for a due medicine: card + Telegram + voice */
function askNow(x) {
  const k = today() + x.i;
  const r = rc[k] || (rc[k] = {
    c: 0,
    next: 0
  });
  r.c++;
  r.next = Date.now() + SNOOZE_MIN * 60000;
  lastAskI = x.i;
  console.log('Reminder', r.c, 'of 3 for', x.m.n);
  showCard(x.i);
  if (navigator.vibrate) {
    navigator.vibrate(200);
  }
  if (tgc().self) {
    tgSend('💊 ' + g(T.rem, D.name, x.m.n) + ' (' + fmt12(x.m.t) + ')', tgc().self);
  }
  /* pop-up notification (if allowed) */
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
      new Notification('💊 ' + x.m.n + ' ' + fmt12(x.m.t), { body: g(T.rem, D.name, x.m.n) });
    }
  } catch (e) {}
  /* beeps + voice only after the Start button was pressed (browser rule) */
  if (want) {
    beep();
    setTimeout(() => say(g(T.rem, D.name, x.m.n), lang, 'pill', 6000), 1200);
  }
}
/* Try it right now without waiting for the clock (settings -> Test reminder, or console) */
window.testReminder = () => {
  const x = pickMed();
  if (!x) return 'No medicine left to remind about today.';
  rc[today() + x.i] = { c: 0, next: 0 };
  askNow(x);
  return 'Reminder started for ' + x.m.n;
};
function tick() {
  tgFlush();
  /* un-stick: if the app has been "busy" for no reason for 45 seconds, free it */
  if (state === 'busy' && !speaking && !stockRunning) {
    if (!busyAt) busyAt = Date.now();
    else if (Date.now() - busyAt > 45000) {
      state = 'main';
      busyAt = 0;
    }
  } else {
    busyAt = 0;
  }
  if (speaking) return;
  /* Language not chosen yet but a dose is due: carry on in the current language */
  if (state === 'lang' && target(0)) {
    clearTimeout(askT);
    showLangBox(false);
    state = 'main';
    applyUI();
  }
  /* Reminders run after Start AND before it (silent: card + Telegram) */
  if (state !== 'main' && state !== 'start') return;
  const d = new Date();
  if (
    want &&
    state === 'main' &&
    d.getDay() === 0 &&
    d.getHours() >= 10 &&
    D.sc !== today()
  ) {
    return stockCheck(true);
  }
  const due = dueAll();
  if (!due.length) {
    hideCard();
    return;
  }
  for (const x of due) {
    const k = today() + x.i;
    const r = rc[k] || (rc[k] = { c: 0, next: 0 });
    if (Date.now() < r.next) continue;
    if (r.c >= 3) {
      if (!r.esc) {
        r.esc = 1;
        /* asked 3 times, no answer: tell the family */
        tgFamily(w => '⚠️ ' + g(CT.missed, D.name, x.m.n, w) + ' (' + fmt12(x.m.t) + ')');
      }
      continue;
    }
    askNow(x);
    return;
  }
}
setInterval(tick, 10000);
setInterval(() => { try { renderPanel(); } catch (e) {} }, 10000);
/* 16. MEDICINE BUTTONS */
$('#ctk').onclick = () => {
  if (cardI >= 0) taken(cardI);
};
$('#clt').onclick = later;
/* 17. START BUTTON AND MICROPHONE */
let wl;
const lock = async () => {
  try {
    if ('wakeLock' in navigator) {
      wl = await navigator.wakeLock.request('screen');
    }
  } catch (e) {
    console.log('Wake lock unavailable:', e);
  }
};
document.addEventListener('visibilitychange', () => {
  if (!document.hidden && want) {
    lock();
    if (!speaking && !running && !denied) {
      startRec();
    }
  }
});
$('#go').onclick = async () => {
  if (state !== 'start') return;
  $('#go').style.display = 'none';
  try {
    if (typeof Notification !== 'undefined' && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  } catch (e) {}
  want = true;
  state = 'busy';
  lock();
  if (!SR) {
    warn(
      true,
      'Speech recognition is not supported by this browser. Try the latest Chrome or Edge.'
    );
  } else {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error('Microphone API unavailable');
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true
      });
      stream.getTracks().forEach(track => track.stop());
    } catch (error) {
      console.error('Microphone permission error:', error);
      denied = true;
      warn(
        true,
        'Please allow microphone access for this website in your browser settings.'
      );
    }
  }
  state = 'busy';
  const ok = await say(T.intro[1], 'hi', 'wave', 5000);
  if (!ok) return;
  askLang();
};
/* 18. SETTINGS AND MEDICINE EDITOR */
const dlg = $('#dlg');
const esc = s =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
function timeSelects(t) {
  const p = parts12(t);
  const opt = (v, label, sel) =>
    '<option value="' + v + '"' + (sel ? ' selected' : '') + '>' + label + '</option>';
  let h = '';
  let mi = '';
  for (let i = 1; i <= 12; i++) h += opt(i, i, i === p.h);
  for (let i = 0; i < 60; i++) mi += opt(i, pad(i), i === p.m);
  return '<span style="display:inline-flex;gap:2px">' +
    '<select data-k="h">' + h + '</select>' +
    '<select data-k="mi">' + mi + '</select>' +
    '<select data-k="ap">' + opt('AM', 'AM', p.ap === 'AM') + opt('PM', 'PM', p.ap === 'PM') + '</select>' +
    '</span>';
}
function rm() {
  $('#ml').innerHTML = D.meds.map((m, i) => `
    <div class="r">
      <input value="${esc(m.n)}" data-k="n">
      ${timeSelects(m.t)}
      <input type="number" min="0" value="${m.s}" data-k="s">
      <button class="b x" data-i="${i}">✕</button>
    </div>
  `).join('');
  document.querySelectorAll('.x').forEach(b => {
    b.onclick = () => {
      sync();
      D.meds.splice(Number(b.dataset.i), 1);
      rm();
    };
  });
}
function sync() {
  D.name = $('#sn').value || 'Dadi';
  D.sos = $('#se').value || '112';
  if (document.getElementById('tgToken')) {
    D.tg = Object.assign({}, D.tg, {
      token: document.getElementById('tgToken').value.trim(),
      ward: document.getElementById('tgWard').value.trim(),
      self: document.getElementById('tgSelf').value.trim()
    });
  }
  D.meds = [
    ...document.querySelectorAll('#ml .r')
  ].map((r, i) => {
    const v = k => r.querySelector('[data-k=' + k + ']').value;
    const t24 = to24(v('h') || 8, v('mi') || 0, v('ap') || 'AM');
    const old = D.meds[i] || {};
    return {
      n: v('n') || 'Medicine',
      t: t24,
      s: Math.max(0, Number(v('s')) || 0),
      /* new time = new dose: clear "taken today" so it will ask again */
      tk: old.t === t24 ? (old.tk || '') : ''
    };
  });
}
$('#gear').onclick = () => {
  $('#sn').value = D.name;
  $('#se').value = D.sos;
  rm();
  injectTgFields();
  injectTrain();
  dlg.showModal();
};
$('#add').onclick = () => {
  sync();
  D.meds.push({
    n: 'New medicine',
    t: '09:00',
    s: 10,
    tk: ''
  });
  rm();
};
$('#sv').onclick = () => {
  const oldT = D.meds.map(m => m.t);
  sync();
  save();
  D.meds.forEach((m, i) => { if (m.t !== oldT[i]) delete rc[today() + i]; });
  updateBadge();
  dlg.close();
};
/* Teach Aarogya: sentences she did not understand, taught with one tap */
const ILABEL = { taken: 'I took it', later: 'Later / snooze', next: 'Next medicine', stock: 'Tablets left', which: "Today's medicines", time: 'Time', date: 'Date', who: 'Who are you', how: 'How are you', thx: 'Thanks', bye: 'Bye', greet: 'Hello', help: 'Help', ill: 'I feel unwell', talk: 'Call my family', fine: 'Tell family I am fine', water: 'Water', eat: 'Eat', gm: 'Good morning', cap: 'What can you do', repeat: 'Repeat', adv: 'Dose advice' };
function injectTrain() {
  let box = document.getElementById('trainBox');
  if (!box) {
    box = document.createElement('div');
    box.id = 'trainBox';
    box.style.cssText = 'margin-top:14px;border-top:3px dashed #1f6f68;padding-top:8px';
    dlg.appendChild(box);
  }
  const unk = (D.unk || []).slice(-8).reverse();
  const opts = Object.keys(INTENTS).filter(k => k !== 'danger').map(k => '<option value="' + k + '">' + (ILABEL[k] || k) + '</option>').join('');
  box.innerHTML = '<b>🎓 Teach Aarogya</b><div style="font-size:14px;margin:4px 0">Sentences she did not understand. Choose what you meant, then tap Teach.</div>' +
    (unk.length ? unk.map((u, i) =>
      '<div style="display:grid;grid-template-columns:minmax(0,1fr) 130px 64px;gap:6px;margin:6px 0;align-items:center">' +
      '<span style="overflow-wrap:anywhere;font-weight:700">' + esc(u.said) + '</span>' +
      '<select data-ti="' + i + '">' + opts + '</select>' +
      '<button class="b" data-tb="' + i + '" style="padding:4px 6px;font-size:15px;margin:0">Teach</button></div>').join('')
      : '<div>No unknown sentences yet. Talk to her and they will appear here.</div>');
  box.querySelectorAll('[data-tb]').forEach(b => {
    b.onclick = () => {
      const u = unk[Number(b.dataset.tb)];
      const intent = box.querySelector('[data-ti="' + b.dataset.tb + '"]').value;
      teach(intent, u.said);
      D.unk = (D.unk || []).filter(x => x !== u);
      save();
      injectTrain();
    };
  });
}
/* 19. INITIALIZE CHARACTER */
(() => {
  let h = '';
  let c = '';
  for (let i = 0; i < 12; i++) {
    const a = i * Math.PI / 6;
    const s = Math.sin(a);
    const k = Math.cos(a);
    h += `
      <line
        x1="${150 + 78 * s}"
        y1="${170 - 78 * k}"
        x2="${150 + 88 * s}"
        y2="${170 - 88 * k}"
      />
    `;
  }
  $('#ticks').innerHTML = h;
  const col = ['#e07a5f', '#1f6f68', '#7fb8ad', '#fff'];
  for (let i = 0; i < 26; i++) {
    c += `
      <rect
        x="${-30 + Math.random() * 350}"
        y="0"
        width="9"
        height="14"
        fill="${col[i % 4]}"
        style="animation-delay:-${(Math.random() * 2).toFixed(2)}s"
      />
    `;
  }
  $('#conf').innerHTML = c;
  svg.setAttribute('data-p', base());
  applyUI();
  makePanel();
  updateBadge();
})();
/* 20. AUTOMATIC RESTART WATCHDOG */
setInterval(() => {
  if (
    want &&
    !speaking &&
    !running &&
    !denied &&
    state !== 'busy' &&
    state !== 'start'
  ) {
    startRec();
  }
}, 1500);
/* 21. MICROPHONE RETRY */
$('#warn').onclick = () => {
  if (!SR) return;
  denied = false;
  recognitionRetryAt = 0;
  warn(false);
  startRec();
};
console.log('MedionTime initialized successfully.');
console.log('Speech recognition supported:', !!SR);
console.log('Speech synthesis supported:', !!window.speechSynthesis);
