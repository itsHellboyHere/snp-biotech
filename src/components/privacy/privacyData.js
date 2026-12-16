// =========================================================
// गोपनीयता नीति (Privacy Policy) — hi / en
// DPDP Act 2023 + Google OAuth branding verification ke liye.
// Website mein naya data lena shuru karo (naya form, naya service) → yahan bhi jodo, aur UPDATED badlo.
// =========================================================

export const UPDATED = { hi: "16 दिसंबर 2026", en: "16 December 2026" };

export const INTRO = {
  hi: "SNP Biotech (अगवानपुर, मुरादाबाद की नर्सरी) आपकी जानकारी को अमानत मानती है। यह पेज साफ़ भाषा में बताता है कि snpbiotech.in पर हम आपकी कौन-सी जानकारी लेते हैं, क्यों लेते हैं, किसे देते हैं, कब तक रखते हैं और आप उसे कैसे देख, बदल या हटवा सकते हैं।",
  en: "SNP Biotech (a plant nursery in Agwanpur, Moradabad) treats your information as something held in trust. This page explains in plain language what information we collect on snpbiotech.in, why, who we share it with, how long we keep it, and how you can see, correct or delete it.",
};

// Har section: title, p (list se pehle), li (list), after (list ke baad)
export const SECTIONS = [
  {
    id: "collect",
    title: { hi: "1. हम कौन-सी जानकारी लेते हैं", en: "1. What we collect" },
    li: [
      {
        hi: "ऑर्डर करते समय: आपका नाम, मोबाइल नंबर, डिलीवरी का पता (गाँव/गली, शहर, ज़िला, राज्य, पिनकोड), आपका नोट, और कौन-से पौधे, कितने और कितने रुपये के।",
        en: "When you order: your name, mobile number, delivery address (village/street, city, district, state, PIN code), any note you add, and which plants, how many and the amount.",
      },
      {
        hi: "पेमेंट का सबूत: UTR / ट्रांज़ैक्शन नंबर और पेमेंट का स्क्रीनशॉट (अगर आप डालें)। हम कभी आपका कार्ड नंबर, बैंक खाता, UPI PIN या OTP नहीं माँगते — पैसा आपके अपने UPI ऐप से सीधे जाता है।",
        en: "Payment proof: the UTR / transaction number and a screenshot of the payment (if you add one). We never ask for your card number, bank account, UPI PIN or OTP — you pay directly from your own UPI app.",
      },
      {
        hi: "“Google से जारी रखें” चुनने पर: Google खाते का नाम, ईमेल पता और प्रोफ़ाइल फ़ोटो। हमें आपका Google पासवर्ड, संपर्क (contacts), ईमेल या फ़ाइलें कभी नहीं मिलतीं।",
        en: "If you choose “Continue with Google”: your Google account name, email address and profile photo. We never receive your Google password, contacts, emails or files.",
      },
      {
        hi: "पूछताछ फ़ॉर्म से: नाम, फ़ोन नंबर और आपका संदेश।",
        en: "From the enquiry form: your name, phone number and message.",
      },
      {
        hi: "तकनीकी जानकारी: लॉगिन बनाए रखने के लिए एक सुरक्षित कुकी, आपके फ़ोन/ब्राउज़र में “मेरी सूची” (पौधों की सूची), और स्पैम/धोखा रोकने के लिए IP पता और ब्राउज़र की जानकारी।",
        en: "Technical data: a secure cookie to keep you logged in, your plant list (“My list”) stored in your own browser, and IP address and browser details to stop spam and fraud.",
      },
    ],
  },
  {
    id: "use",
    title: { hi: "2. यह जानकारी किस काम आती है", en: "2. How we use it" },
    li: [
      { hi: "आपका ऑर्डर बनाना, पेमेंट जाँचना, पौधे पैक करके सही पते पर भेजना।", en: "To create your order, verify payment, pack the plants and deliver them to the right address." },
      {
        hi: "ऑर्डर का स्टेटस बताना — वेबसाइट पर, और ज़रूरत हो तो फ़ोन, WhatsApp या ईमेल से।",
        en: "To keep you updated on your order — on the website and, when needed, by phone, WhatsApp or email.",
      },
      { hi: "लॉगिन करने पर आपका पता और ऑर्डर सेव रखना, ताकि अगली बार फिर न भरना पड़े।", en: "If you log in, to save your address and orders so you don’t have to fill them again." },
      { hi: "आपके सवालों का जवाब देना।", en: "To answer your questions." },
      { hi: "स्पैम, नकली ऑर्डर और धोखाधड़ी रोकना।", en: "To prevent spam, fake orders and fraud." },
      { hi: "कानून के तहत ज़रूरी हिसाब-किताब (बिल, टैक्स) रखना।", en: "To keep accounts and records required by law (bills, tax)." },
    ],
    after: [
      {
        hi: "हम आपकी जानकारी किसी को बेचते नहीं, विज्ञापन के लिए इस्तेमाल नहीं करते, और बिना आपकी मर्ज़ी के प्रचार वाले संदेश नहीं भेजते।",
        en: "We do not sell your information, do not use it for advertising, and do not send you promotional messages without your consent.",
      },
    ],
  },
  {
    id: "share",
    title: { hi: "3. जानकारी किसे दी जाती है", en: "3. Who we share it with" },
    p: [
      {
        hi: "सिर्फ़ उतनी, जितनी काम के लिए ज़रूरी हो:",
        en: "Only as much as is needed to do the job:",
      },
    ],
    li: [
      {
        hi: "कूरियर / डिलीवरी वाले: पौधे पहुँचाने के लिए नाम, फ़ोन नंबर और पता।",
        en: "Courier / delivery partners: name, phone number and address, to deliver your plants.",
      },
      {
        hi: "तकनीकी सेवाएँ जिन पर वेबसाइट चलती है (ये हमारी ओर से जानकारी रखती/भेजती हैं, अपने काम के लिए नहीं): Google (Firebase — लॉगिन और ऑर्डर का डेटा), Vercel (वेबसाइट होस्टिंग), Cloudinary (फ़ोटो और पेमेंट स्क्रीनशॉट), Resend (ईमेल), Cloudflare (बॉट-जाँच)।",
        en: "Technical services that run the website (they store or send data on our behalf, not for their own use): Google (Firebase — login and order data), Vercel (website hosting), Cloudinary (photos and payment screenshots), Resend (email), Cloudflare (bot checks).",
      },
      {
        hi: "WhatsApp: अगर आप हमें WhatsApp पर संदेश भेजते हैं, तो वह बातचीत WhatsApp (Meta) की नीति के तहत भी आती है।",
        en: "WhatsApp: if you message us on WhatsApp, that conversation is also covered by WhatsApp’s (Meta’s) policy.",
      },
      {
        hi: "सरकार / अदालत: सिर्फ़ तब, जब कानून के तहत माँगा जाए।",
        en: "Government / courts: only when required by law.",
      },
    ],
  },
  {
    id: "keep",
    title: { hi: "4. कितने समय तक रखते हैं", en: "4. How long we keep it" },
    li: [
      {
        hi: "ऑर्डर और पेमेंट का रिकॉर्ड: जितने समय तक हिसाब-किताब और टैक्स कानून के लिए ज़रूरी हो।",
        en: "Order and payment records: as long as accounting and tax laws require.",
      },
      { hi: "लॉगिन: 30 दिन तक इस्तेमाल न हो तो अपने-आप ख़त्म।", en: "Login: ends automatically after 30 days of no use." },
      {
        hi: "खाता (नाम, ईमेल, सेव पते): जब तक आप खाता न हटाएँ।",
        en: "Account (name, email, saved addresses): until you delete your account.",
      },
      { hi: "पूछताछ के संदेश: जवाब देने और ज़रूरी समय तक।", en: "Enquiry messages: for as long as needed to respond." },
    ],
  },
  {
    id: "rights",
    title: { hi: "5. आपके अधिकार", en: "5. Your rights" },
    p: [
      {
        hi: "डिजिटल व्यक्तिगत डेटा संरक्षण अधिनियम, 2023 (DPDP Act) के तहत आप:",
        en: "Under India’s Digital Personal Data Protection Act, 2023 (DPDP Act), you can:",
      },
    ],
    li: [
      { hi: "पूछ सकते हैं कि हमारे पास आपकी कौन-सी जानकारी है।", en: "Ask what information we hold about you." },
      { hi: "ग़लत जानकारी ठीक करवा सकते हैं।", en: "Have incorrect information corrected." },
      {
        hi: "अपना खाता और जानकारी हटवा सकते हैं — हमें ईमेल या WhatsApp पर लिखकर, या लॉगिन करके “मेरे ऑर्डर” में “मेरा खाता हटाएँ” दबाकर। (ऑर्डर के बिल कानून के लिए रहते हैं, पर आपके खाते से अलग कर दिए जाते हैं।)",
        en: "Delete your account and data — write to us by email or WhatsApp, or log in and tap “Delete my account” under “My orders”. (Order bills stay for legal reasons, but are detached from your account.)",
      },
      { hi: "अपनी दी हुई सहमति कभी भी वापस ले सकते हैं।", en: "Withdraw your consent at any time." },
      {
        hi: "हमारे जवाब से संतुष्ट न हों तो भारत के डेटा संरक्षण बोर्ड (Data Protection Board of India) से शिकायत कर सकते हैं।",
        en: "Complain to the Data Protection Board of India if you are not satisfied with our response.",
      },
    ],
  },
  {
    id: "safety",
    title: { hi: "6. सुरक्षा", en: "6. Security" },
    p: [
      {
        hi: "वेबसाइट पूरी तरह HTTPS (ताले वाली सुरक्षित कड़ी) पर चलती है। ऑर्डर का डेटा सीधे ब्राउज़र से नहीं खुलता — सिर्फ़ हमारे सर्वर से, और सिर्फ़ उसी व्यक्ति को जिसका ऑर्डर है। ऑर्डर देखने-बदलने वाला एडमिन पैनल सिर्फ़ SNP Biotech के चुने हुए लोगों के लिए है।",
        en: "The website runs fully on HTTPS. Order data is never opened directly from the browser — only through our server, and only for the person whose order it is. The admin panel for viewing and updating orders is limited to selected SNP Biotech staff.",
      },
    ],
  },
  {
    id: "children",
    title: { hi: "7. बच्चे", en: "7. Children" },
    p: [
      {
        hi: "ऑर्डर और खाता 18 साल से ज़्यादा उम्र वालों के लिए है। बच्चे किसी बड़े की मदद से ही ऑर्डर करें।",
        en: "Ordering and accounts are meant for people over 18. Children should order only with an adult’s help.",
      },
    ],
  },
  {
    id: "changes",
    title: { hi: "8. इस नीति में बदलाव", en: "8. Changes to this policy" },
    p: [
      {
        hi: "जब हम कुछ नया जोड़ेंगे, यह पेज बदलेगा और ऊपर की तारीख़ भी। बड़े बदलाव पर हम वेबसाइट पर साफ़ बताएँगे।",
        en: "When we add something new, this page and the date above will change. For major changes we will say so clearly on the website.",
      },
    ],
  },
];

export const CONTACT = {
  title: { hi: "9. संपर्क / शिकायत", en: "9. Contact / grievances" },
  line: {
    hi: "अपनी जानकारी से जुड़े किसी भी सवाल, सुधार, हटाने या शिकायत के लिए:",
    en: "For any question, correction, deletion or complaint about your information:",
  },
  emailLabel: { hi: "ईमेल", en: "Email" },
  phoneLabel: { hi: "फ़ोन / WhatsApp", en: "Phone / WhatsApp" },
  addressLabel: { hi: "पता", en: "Address" },
};
