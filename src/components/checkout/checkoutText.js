// =========================================================
// Checkout + Status pages ka saara text (hi / en)
// Matlab partner ke order.html / status.html wala hi — sirf naye design ke hisaab se chhota kiya.
// Functions wale text: CT.x[lang](value)
// =========================================================

export const CT = {
  meta: {
    order: {
      title: { hi: "ऑर्डर करें — एक ही पेमेंट", en: "Checkout — one payment" },
      description: {
        hi: "SNP Biotech नर्सरी, मुरादाबाद — पौधे चुनें, पता भरें, पौधे + डिलीवरी का एक ही पेमेंट (UPI, कार्ड, नेटबैंकिंग) करें और ऑर्डर नंबर से अपना स्टेटस देखें।",
        en: "SNP Biotech nursery, Moradabad — pick plants, add your address, pay once (UPI, card or netbanking) for plants + delivery and track your order with its number.",
      },
    },
    status: {
      title: { hi: "ऑर्डर स्टेटस", en: "Order status" },
      description: {
        hi: "अपना SNP Biotech ऑर्डर नंबर डालकर स्टेटस, कुरियर चार्ज और ट्रैकिंग देखें।",
        en: "Enter your SNP Biotech order number to see status, courier charge and tracking.",
      },
    },
  },

  hero: {
    eyebrow: { hi: "सुरक्षित UPI चेकआउट", en: "Secure UPI checkout" },
    title: { hi: "ऑर्डर करें, सीधे UPI से पेमेंट करें", en: "Order and pay directly by UPI" },
    line: {
      hi: "पौधे चुनें, अपना पता भरें और QR से पेमेंट करें। ऑर्डर नंबर से हर अपडेट यहीं देखें।",
      en: "Pick plants, add your address and pay by QR. Follow every update with your order number.",
    },
    facts: {
      address: { hi: "अगवानपुर चौराहा, मुरादाबाद–नूरपुर रोड, मुरादाबाद 244301", en: "Agwanpur Chauraha, Moradabad–Noorpur Road, Moradabad 244301" },
      phone: { hi: "फ़ोन और WhatsApp", en: "Phone & WhatsApp" },
      hours: { hi: "रोज़ सुबह 8 से शाम 5 बजे", en: "Daily 8 AM to 5 PM" },
      udyam: { hi: "उद्यम रजिस्ट्रेशन", en: "Udyam registration" },
    },
    how: { hi: "ऑर्डर कैसे करें", en: "How to order" },
    steps: [
      { hi: "पौधे चुनें और पता भरें", en: "Pick plants and add your address" },
      { hi: "QR से पौधे + डिलीवरी का पेमेंट करें", en: "Pay for plants + delivery by QR" },
      { hi: "पेमेंट का स्क्रीनशॉट भेजें", en: "Send the payment screenshot" },
      { hi: "पौधे पैक होकर आपके पते पर", en: "Plants packed and sent to you" },
    ],
  },

  notice: {
    hi: "ध्यान दें: डिलीवरी चार्ज पौधों की कीमत से अलग है, पर बिल में साथ जुड़ता है — एक ही पेमेंट। फल वाले पौधे (आम, लीची, चीकू, किन्नू, मौसमी, आंवला, अंजीर, एवोकाडो, अनार) ₹60 हर पौधा। बाकी पौधे गिनती के हिसाब से। 50 से ज़्यादा बाकी पौधों की डिलीवरी क्रेट से होती है — वह पैकिंग के बाद स्टेटस पेज पर दिखेगी।",
    en: "Please note: delivery is separate from the plant price but added to the same bill — one payment. Fruit plants (mango, litchi, chikoo, kinnow, mosambi, amla, fig, avocado, pomegranate) ₹60 per plant. Other plants by quantity. More than 50 other plants go by crate — that charge shows on your status page after packing.",
  },

  // Chhota notice (lamba wala "ज़रूरी बातें" aur bill mein hai)
  noticeShort: {
    hi: "पौधे + डिलीवरी — एक ही पेमेंट। फल वाले पौधे ₹60 हर पौधा, बाकी गिनती से।",
    en: "Plants + delivery — one payment. Fruit plants ₹60 each, others by quantity.",
  },

  // Phone pe bade hero ki jagah chhota sa upar ka hissa
  intro: {
    title: { hi: "पौधे ऑर्डर करें", en: "Order plants" },
    help: { hi: "मदद चाहिए? कॉल करें", en: "Need help? Call" },
    old: { hi: "पुराना ऑर्डर देखें", en: "Check old order" },
  },

  lookup: {
    title: { hi: "पहले से ऑर्डर किया है?", en: "Already ordered?" },
    line: { hi: "अपना ऑर्डर नंबर डालकर स्टेटस देखें।", en: "Enter your order number to see its status." },
    label: { hi: "ऑर्डर नंबर", en: "Order number" },
    go: { hi: "स्टेटस देखें", en: "See status" },
    bad: { hi: "कृपया सही ऑर्डर नंबर डालें।", en: "Please enter a valid order number." },
  },

  plants: {
    step: { hi: "पौधे चुनें", en: "Pick plants" },
    hint: {
      hi: "पौधा जोड़ें और संख्या बढ़ाएँ। कुल 25 या ज़्यादा पौधों पर होलसेल रेट लगता है।",
      en: "Add a plant and set the number. A total of 25 or more plants gets the wholesale rate.",
    },
    per: { hi: "प्रति पौधा", en: "per plant" },
    perCrate: { hi: "प्रति क्रेट", en: "per crate" },
    bulkOn: { hi: (n) => `होलसेल रेट लागू: ${n} पौधे चुने हैं।`, en: (n) => `Wholesale rate applied: ${n} plants selected.` },
    bulkOff: {
      hi: (from, n) => `अभी रिटेल रेट लग रहा है। ${from} या ज़्यादा पौधे (कुल) लेने पर होलसेल रेट मिलेगा${n ? ` (अभी ${n} चुने हैं)` : ""}।`,
      en: (from, n) => `The retail rate applies right now. ${from} or more plants (total) get the wholesale rate${n ? ` (now ${n} selected)` : ""}.`,
    },
    moreFor: {
      hi: (k) => `बस ${k} और पौधे जोड़ें — होलसेल रेट लग जाएगा`,
      en: (k) => `Add just ${k} more plants for the wholesale rate`,
    },
    bulkLabel: { hi: "होलसेल रेट", en: "Wholesale rate" },
    smallLabel: { hi: "रिटेल रेट", en: "Retail rate" },
    fromList: {
      hi: "आपकी \"मेरी सूची\" के पौधे यहाँ भर दिए गए हैं।",
      en: "Plants from your list have been filled in here.",
    },
    needVariety: {
      hi: (names) => `${names} — हर किस्म का रेट अलग है, कार्ट में किस्म चुनकर जोड़ें।`,
      en: (names) => `${names} — each variety has its own price; pick a variety in your cart.`,
    },
    notInList: {
      hi: (names) => `${names} के लिए WhatsApp पर पूछें — ये यहाँ से ऑनलाइन नहीं मिलते।`,
      en: (names) => `For ${names}, please ask on WhatsApp — not available for online order here.`,
    },
    qty: { hi: "संख्या", en: "Quantity" },
    cart: { hi: "आपकी टोकरी", en: "Your basket" },
    cartKinds: { hi: (n) => `(${n} तरह के पौधे)`, en: (n) => `(${n} kind${n > 1 ? "s" : ""})` },
    cartEmpty: { hi: "टोकरी अभी खाली है", en: "Your basket is empty" },
    cartEmptySub: { hi: "नीचे से पौधा चुनें और \"जोड़ें\" दबाएँ।", en: "Pick a plant below and press \"Add\"." },
    removeLabel: { hi: (n) => `${n} हटाएँ`, en: (n) => `Remove ${n}` },
    suggestTop: { hi: "सबसे ज़्यादा बिकने वाले पौधे", en: "Best-selling plants" },
    testTag: { hi: "टेस्ट", en: "TEST" },
    suggestFocus: { hi: "इनमें से चुनें", en: "Choose from these" },
    suggestMore: { hi: "किसान इनके साथ ये भी लेते हैं", en: "Farmers also buy these" },
    add: { hi: "जोड़ें", en: "Add" },
    addLabel: { hi: (n) => `${n} टोकरी में जोड़ें`, en: (n) => `Add ${n} to basket` },
    added: { hi: "जुड़ गया", en: "Added" },
    allOpen: { hi: (n) => `सभी ${n} पौधे देखें`, en: (n) => `See all ${n} plants` },
    allClose: { hi: "पूरी लिस्ट बंद करें", en: "Close full list" },
    bulkAt: { hi: (n, m) => `${n}+ पर ${m}`, en: (n, m) => `${m} at ${n}+` },
    less: { hi: "कम करें", en: "Decrease" },
    more: { hi: "बढ़ाएँ", en: "Increase" },
    changed: {
      hi: "पौधे बदलने पर पेमेंट वाला हिस्सा बंद हो गया। नया कुल देखकर दोबारा आगे बढ़ें — नया ऑर्डर नंबर बनेगा।",
      en: "Changing plants closed the payment part. Check the new total and continue — a new order number will be made.",
    },
  },

  form: {
    step: { hi: "आपकी जानकारी", en: "Your details" },
    hint: { hi: "पौधे इसी पते पर भेजे जाएँगे। सब कुछ ध्यान से भरें।", en: "Plants will be sent to this address. Please fill it in carefully." },
    name: { hi: "आपका पूरा नाम", en: "Your full name" },
    phone: { hi: "WhatsApp नंबर", en: "WhatsApp number" },
    phonePh: { hi: "10 अंकों का नंबर", en: "10 digit number" },
    addr: { hi: "पूरा पता (मकान, गली, गाँव या मोहल्ला)", en: "Full address (house, street, village or area)" },
    city: { hi: "शहर या गाँव", en: "Town or village" },
    dist: { hi: "ज़िला", en: "District" },
    state: { hi: "राज्य", en: "State" },
    statePh: { hi: "राज्य चुनें", en: "Choose state" },
    pin: { hi: "पिनकोड", en: "PIN code" },
    pinPh: { hi: "6 अंक", en: "6 digits" },
    note: { hi: "कोई और बात (वैकल्पिक)", en: "Anything else (optional)" },
    errors: {
      name: { hi: "कृपया अपना नाम लिखें।", en: "Please enter your name." },
      phone: { hi: "कृपया 10 अंकों का सही नंबर लिखें।", en: "Please enter a valid 10 digit number." },
      addr: { hi: "कृपया पूरा पता लिखें।", en: "Please enter your full address." },
      city: { hi: "कृपया लिखें।", en: "Please fill this in." },
      dist: { hi: "कृपया ज़िला लिखें।", en: "Please enter your district." },
      state: { hi: "कृपया राज्य चुनें।", en: "Please choose your state." },
      pin: { hi: "कृपया 6 अंकों का पिनकोड लिखें।", en: "Please enter a 6 digit PIN code." },
    },
  },

  pay: {
    step: { hi: "कुल देखें और पेमेंट करें", en: "See total and pay" },
    hint: {
      hi: "ऊपर के दोनों हिस्से भरकर बटन दबाएँ। पौधों का कुल अपने आप आ जाएगा।",
      en: "Fill in the two parts above and press the button. Your plants total will show automatically.",
    },
    make: { hi: "मेरा कुल रेट देखें और पेमेंट करें", en: "See my total and pay" },
    makeShort: { hi: "पेमेंट पर जाएँ", en: "Continue to pay" },
    toSend: { hi: "आगे: ऑर्डर भेजें", en: "Next: send the order" },
    sentDone: { hi: "ऑर्डर भेज दिया गया", en: "Order sent" },
    proofOk: { hi: "पेमेंट का स्क्रीनशॉट लग गया", en: "Payment screenshot added" },
    noPlant: { hi: "कृपया ऊपर से कम से कम एक पौधा चुनें।", en: "Please pick at least one plant above." },
    min: { hi: (m) => `कम से कम ${m} का ऑर्डर होना चाहिए।`, en: (m) => `The minimum order is ${m}.` },
    tooBig: {
      hi: (p) => `इतने बड़े ऑर्डर के लिए कृपया सीधे WhatsApp या फ़ोन करें: ${p}`,
      en: (p) => `For an order this large, please WhatsApp or call us directly: ${p}`,
    },
    fixRed: { hi: "कृपया लाल निशान वाली जानकारी सही करें।", en: "Please correct the fields marked in red." },
    orderNo: { hi: "ऑर्डर नंबर", en: "Order number" },
    payNow: { hi: "अभी ये पेमेंट करें", en: "Pay this now" },
    scan: { hi: "किसी भी UPI ऐप से स्कैन करें", en: "Scan with any UPI app" },
    upiId: { hi: "UPI ID", en: "UPI ID" },
    payee: { hi: "नाम", en: "Name" },
    copyUpi: { hi: "UPI ID कॉपी करें", en: "Copy UPI ID" },
    upiCopied: { hi: "UPI ID कॉपी हो गई।", en: "UPI ID copied." },
    upiNotCopied: { hi: "कॉपी नहीं हुई, ऊपर से खुद लिख लें।", en: "Could not copy, please note it down." },
    noApp: {
      hi: "अगर कोई UPI ऐप नहीं खुला, तो QR दूसरे फ़ोन से स्कैन करें या UPI ID कॉपी करें।",
      en: "If no UPI app opened, scan the QR from another phone or copy the UPI ID.",
    },
    howScan: {
      hi: "दूसरे फ़ोन की स्क्रीन से QR स्कैन करें, या इसी फ़ोन पर \"UPI ऐप से पे करें\" दबाएँ। रकम और नाम देखकर ही पेमेंट करें।",
      en: "Scan the QR from another phone's screen, or tap \"Pay with UPI app\" on this phone. Check the amount and name before paying.",
    },
    qrFail: { hi: "QR नहीं बन सका। इस UPI ID पर ठीक यही रकम भेजें:", en: "Could not make the QR. Send exactly this amount to this UPI ID:" },
    big: {
      hi: "ध्यान दें: रकम बड़ी है। UPI ऐप की रोज़ की सीमा अक्सर ₹1,00,000 होती है। पेमेंट करने से पहले कृपया WhatsApp पर हमसे बात कर लें।",
      en: "Note: this is a large amount. UPI apps often have a daily limit of ₹1,00,000. Please talk to us on WhatsApp before paying.",
    },
    bigLink: { hi: "WhatsApp पर बात करें", en: "Talk on WhatsApp" },
    careful: { hi: "सावधान", en: "Careful" },
    carefulLines: {
      hi: [
        "किसी \"कलेक्ट रिक्वेस्ट\" या अनजान लिंक पर पैसे न भेजें।",
        "पेमेंट के बाद पौधे या उनकी संख्या न बदलें। बदलने पर नया ऑर्डर नंबर बन जाता है।",
      ],
      en: [
        "Do not send money on any \"collect request\" or unknown link.",
        "Do not change the plants or quantities after paying. A change creates a new order number.",
      ],
    },
    proofTitle: { hi: "पेमेंट का सबूत", en: "Payment proof" },
    // Pay step ke 3 chhote kadam (bade gol number ke saath)
    k1: { hi: (m) => `${m} भेजें`, en: (m) => `Send ${m}` },
    k1sub: {
      hi: "नीचे दिए किसी भी एक तरीके से पेमेंट करें। सबसे आसान: मोबाइल नंबर पर भेजना।",
      en: "Pay using any one way below. Easiest: send to the mobile number.",
    },
    k2: { hi: "पेमेंट का स्क्रीनशॉट लगाएँ", en: "Add the payment screenshot" },
    k2sub: {
      hi: "पेमेंट सफल होने के बाद उस स्क्रीन का फ़ोटो लगाएँ। UTR नंबर डालना ज़रूरी नहीं।",
      en: "After the payment succeeds, attach a photo of that screen. The UTR number is optional.",
    },
    k3: { hi: "ऑर्डर भेजें", en: "Send the order" },
    k3sub: {
      hi: "WhatsApp खुलेगा, वहाँ Send दबाएँ। पैसा हमारे खाते में दिखते ही ऑर्डर नंबर के साथ कन्फर्मेशन आएगा।",
      en: "WhatsApp opens, press Send there. You get a confirmation with your order number once the money shows in our account.",
    },
    more: { hi: "WhatsApp नहीं खुला? दूसरे तरीके", en: "WhatsApp did not open? Other ways" },
    utr: { hi: "पेमेंट के बाद UTR नंबर (12 अंक)", en: "UTR number after payment (12 digits)" },
    utrSub: {
      hi: "UPI ऐप में पेमेंट सफल होने के बाद \"UPI Ref No\" या \"UTR\" लिखा होता है।",
      en: "After a successful payment, your UPI app shows \"UPI Ref No\" or \"UTR\".",
    },
    utrOpt: { hi: "UTR नंबर (ज़रूरी नहीं)", en: "UTR number (optional)" },
    utrOptErr: {
      hi: "UTR 12 अंक का होता है। सही लिखें या ये खाना खाली छोड़ दें।",
      en: "A UTR has 12 digits. Enter it correctly or leave this empty.",
    },
    utrPh: { hi: "जैसे 412345678901", en: "e.g. 412345678901" },
    utrErr: { hi: "कृपया 12 अंकों का UTR नंबर लिखें।", en: "Please enter the 12 digit UTR number." },
    shot: { hi: "पेमेंट का स्क्रीनशॉट", en: "Payment screenshot" },
    shotSub: {
      hi: "UPI ऐप में पेमेंट सफल होने की स्क्रीन का फ़ोटो या स्क्रीनशॉट लगाएँ।",
      en: "Attach a photo or screenshot of the payment success screen in your UPI app.",
    },
    shotPick: { hi: "स्क्रीनशॉट चुनें", en: "Choose screenshot" },
    shotChange: { hi: "बदलें", en: "Change" },
    shotErr: { hi: "कृपया पेमेंट का स्क्रीनशॉट लगाएँ।", en: "Please attach the payment screenshot." },
    shotBad: { hi: "कृपया फ़ोटो या स्क्रीनशॉट चुनें।", en: "Please choose a photo or screenshot." },
    send: { hi: "WhatsApp पर ऑर्डर भेजें", en: "Send order on WhatsApp" },
    copy: { hi: "ऑर्डर कॉपी करें", en: "Copy order" },
    copied: { hi: "ऑर्डर कॉपी हो गया। अब WhatsApp में चिपकाकर भेज दें।", en: "Order copied. Now paste it in WhatsApp and send." },
    notCopied: { hi: "कॉपी नहीं हुआ। नीचे का टेक्स्ट खुद दबाकर कॉपी करें।", en: "Could not copy. Please press and copy the text below yourself." },
    fixFirst: { hi: "कृपया पहले ऊपर की जानकारी सही करें।", en: "Please correct the details above first." },
    sendNote: {
      hi: "WhatsApp खुलने पर Send दबाएँ। पैसा हमारे खाते में दिखते ही आपके ऑर्डर नंबर के साथ कन्फर्मेशन आएगा।",
      en: "When WhatsApp opens, press Send. You will get a confirmation with your order number once the money shows in our account.",
    },
    statusInfo: {
      hi: "भेजने के बाद आपको ऑर्डर का स्टेटस लिंक WhatsApp के मैसेज में दिखेगा। उसे अपने फ़ोन में संभालकर रखें। वहीं आपको हर अपडेट और ट्रैकिंग मिलेगी।",
      en: "After sending, you will see your order status link inside the WhatsApp message. Keep it safe on your phone. You will get every update and tracking there.",
    },
    textLabel: { hi: "ऑर्डर का टेक्स्ट", en: "Order text" },
    showText: { hi: "WhatsApp मैसेज देखें", en: "View WhatsApp message" },
  },

  sent: {
    title: { hi: "ऑर्डर नंबर संभालकर रखें", en: "Keep your order number safe" },
    wait: { hi: "ऑर्डर सिस्टम में सेव हो रहा है...", en: "Saving your order in our system..." },
    ok: { hi: "ऑर्डर हमारे सिस्टम में सेव हो गया है।", en: "Your order is saved in our system." },
    fail: {
      hi: "ऑर्डर सिस्टम में सेव नहीं दिखा। कृपया WhatsApp पर मैसेज ज़रूर भेजें, स्क्रीनशॉट भी साथ भेजें। हमें आपका ऑर्डर वहीं मिल जाएगा।",
      en: "Your order did not show as saved in our system. Please do send the WhatsApp message, with the screenshot. We will get your order from there.",
    },
    yourNo: { hi: "आपका ऑर्डर नंबर", en: "Your order number" },
    copyId: { hi: "ऑर्डर नंबर कॉपी करें", en: "Copy order number" },
    idCopied: { hi: "ऑर्डर नंबर कॉपी हो गया।", en: "Order number copied." },
    idNotCopied: { hi: "कॉपी नहीं हुआ। नंबर खुद लिख लें।", en: "Could not copy. Please note the number down." },
    open: { hi: "स्टेटस पेज खोलें", en: "Open status page" },
    change: { hi: "पता या नाम बदलना हो तो WhatsApp पर बताएँ।", en: "To change the address or name, tell us on WhatsApp." },
    later: {
      hi: "इस नंबर से आप कभी भी स्टेटस पेज पर अपना ऑर्डर देख सकते हैं।",
      en: "You can check your order on the status page any time with this number.",
    },
  },

  summary: {
    title: { hi: "आपका ऑर्डर", en: "Your order" },
    empty: { hi: "अभी कोई पौधा नहीं चुना।", en: "No plants picked yet." },
    plantsTotal: { hi: "पौधों का कुल", en: "Plants total" },
    count: { hi: (n) => `${n} पौधे`, en: (n) => `${n} plants` },
    delivery: { hi: "डिलीवरी चार्ज", en: "Delivery charge" },
    deliveryLater: { hi: "पैकिंग के बाद", en: "After packing" },
    deliveryFruit: { hi: (n) => `फल वाले ${n} पौधे × ₹60`, en: (n) => `${n} fruit plants × ₹60` },
    deliveryOther: { hi: (n) => `बाकी ${n} पौधे`, en: (n) => `${n} other plants` },
    deliveryCrate: { hi: "क्रेट से, पैकिंग के बाद", en: "By crate, after packing" },
    deliveryCrateUnit: { hi: (n, r) => `${n} क्रेट × ₹${r}`, en: (n, r) => `${n} crate${n === 1 ? "" : "s"} × ₹${r}` },
    deliveryTotal: { hi: "डिलीवरी", en: "Delivery" },
    payNow: { hi: "अभी देना है", en: "To pay now" },
    deliveryNote: {
      hi: "इसमें पौधे और डिलीवरी दोनों शामिल हैं — यही एक पेमेंट करना है।",
      en: "This includes both plants and delivery — this is the one payment to make.",
    },
    deliveryNotePending: {
      hi: "50 से ज़्यादा बाकी पौधों की डिलीवरी क्रेट से (₹900 प्रति क्रेट, 80–120 पौधे) — पैकिंग के बाद स्टेटस पेज पर दिखेगी, वह अलग से देनी होगी।",
      en: "Delivery for more than 50 other plants goes by crate (₹900 per crate, 80–120 plants) — it shows on your status page after packing and is paid separately.",
    },
    secure: { hi: "पेमेंट सीधे SNP Biotech के UPI पर", en: "Payment goes straight to SNP Biotech's UPI" },
  },

  // Payment ke tareeke (personal UPI ke hisaab se — number sabse bharosemand)
  ways: {
    way: { hi: (n) => `तरीका ${n}`, en: (n) => `Way ${n}` },
    easiest: { hi: "सबसे आसान", en: "Easiest" },
    forYou: { hi: "आपके लिए यही", en: "Use this one" },

    // Sabse upar ka chhota guide: ₹2,000 tak QR, usse upar UPI ID / number
    guideTitle: { hi: "कौन-सा तरीका अपनाएँ?", en: "Which way should you use?" },
    guideSmall: {
      hi: (m) => `${m} तक की रकम — QR स्कैन करके पेमेंट करें।`,
      en: (m) => `Up to ${m} — pay by scanning the QR.`,
    },
    guideBig: {
      hi: (m) => `${m} से ज़्यादा की रकम — UPI ID या मोबाइल नंबर पर पेमेंट करें।`,
      en: (m) => `Above ${m} — pay to the UPI ID or mobile number.`,
    },
    guideYou: {
      hi: (a) => `आपकी रकम ${a} है, इसलिए नीचे वाला तरीका 1 अपनाएँ।`,
      en: (a) => `Your amount is ${a}, so use Way 1 below.`,
    },
    copy: { hi: "कॉपी करें", en: "Copy" },
    copied: { hi: (x) => `${x} कॉपी हो गया`, en: (x) => `${x} copied` },
    notCopied: { hi: "कॉपी नहीं हुआ — खुद लिख लें", en: "Could not copy — please note it down" },

    numTitle: { hi: "UPI ID या मोबाइल नंबर पर पेमेंट करें", en: "Pay to the UPI ID or mobile number" },
    numLabel: { hi: "इस नंबर पर भेजें", en: "Send to this number" },
    nameLabel: { hi: "नाम ऐसा दिखेगा", en: "Name will show as" },
    amtLabel: { hi: "ठीक इतनी रकम भेजें", en: "Send exactly this amount" },
    upiLabel: { hi: "इस UPI ID पर भेजें", en: "Send to this UPI ID" },
    orNum: { hi: "या इस मोबाइल नंबर पर", en: "Or to this mobile number" },
    numberWord: { hi: "नंबर", en: "Number" },
    amountWord: { hi: "रकम", en: "Amount" },
    upiWord: { hi: "UPI ID", en: "UPI ID" },
    numSteps: {
      hi: [
        "PhonePe, Google Pay, Paytm या कोई भी UPI ऐप खोलें।",
        "\"UPI ID पर भेजें\" (To UPI ID) या \"मोबाइल नंबर पर भेजें\" चुनें और ऊपर वाली UPI ID या नंबर डालें।",
        "नाम \"NETR PAL SO RAM KUMAR\" दिखे, तभी आगे बढ़ें।",
        "ऊपर लिखी ठीक उतनी ही रकम डालें और UPI PIN से भेजें।",
        "पेमेंट सफल होने वाली स्क्रीन का स्क्रीनशॉट लें — वो नीचे लगाना है।",
      ],
      en: [
        "Open PhonePe, Google Pay, Paytm or any UPI app.",
        "Choose \"To UPI ID\" or \"To Mobile Number\" and enter the UPI ID or number above.",
        "Go ahead only if the name shows \"NETR PAL SO RAM KUMAR\".",
        "Enter exactly the amount above and send with your UPI PIN.",
        "Take a screenshot of the payment success screen — you will attach it below.",
      ],
    },

    qrTitle: { hi: "QR से पेमेंट करें", en: "Pay by QR" },
    qrDesk: {
      hi: "अपने फ़ोन के UPI ऐप से इस QR को स्कैन करें। रकम अपने-आप भर जाएगी।",
      en: "Scan this QR with your phone's UPI app. The amount fills in by itself.",
    },
    qrPhone: {
      hi: "QR की फ़ोटो सेव करें → UPI ऐप में \"Scan\" दबाएँ → गैलरी (फ़ोटो) से यही फ़ोटो चुनें।",
      en: "Save the QR photo → tap \"Scan\" in your UPI app → pick this photo from the gallery.",
    },
    qrSave: { hi: "QR फ़ोटो सेव करें", en: "Save QR photo" },
    qrSaved: { hi: "QR फ़ोटो सेव हो गई — अब UPI ऐप में गैलरी से चुनें", en: "QR photo saved — now pick it from the gallery in your UPI app" },
    qrBig: {
      hi: (m) => `${m} से ज़्यादा की रकम QR से न भेजें — ऊपर वाला तरीका 1 (UPI ID या मोबाइल नंबर) अपनाएँ।`,
      en: (m) => `Do not pay more than ${m} by QR — please use Way 1 above (UPI ID or mobile number).`,
    },
    qrOther: { hi: "किसी दूसरे फ़ोन से स्कैन करने के लिए QR दिखाएँ", en: "Show QR to scan from another phone" },

    bankTitle: { hi: "बैंक खाते में भेजें (बड़े ऑर्डर के लिए)", en: "Bank transfer (for big orders)" },
    bankName: { hi: "खाताधारक का नाम", en: "Account holder" },
    bankAcc: { hi: "खाता नंबर", en: "Account number" },
    bankIfsc: { hi: "IFSC कोड", en: "IFSC code" },
    bankBank: { hi: "बैंक", en: "Bank" },
    bankHow: {
      hi: "अपने बैंक ऐप या UPI ऐप में \"बैंक खाते में भेजें\" (IMPS/NEFT) चुनें, ये जानकारी भरें और ठीक ऊपर वाली रकम भेजें। रसीद या स्क्रीनशॉट नीचे लगाएँ।",
      en: "In your bank or UPI app choose \"Send to bank account\" (IMPS/NEFT), fill these details and send exactly the amount above. Attach the receipt or screenshot below.",
    },

  },

  // Toast (chhote pop-up) — customer ko turant batana kya hua
  toast: {
    saved: { hi: "ऑर्डर सेव हो गया", en: "Order saved" },
    savedSub: { hi: (id) => `ऑर्डर नंबर ${id} — इसे संभालकर रखें।`, en: (id) => `Order number ${id} — please keep it safe.` },
    failed: { hi: "ऑर्डर सेव नहीं हो पाया", en: "Your order could not be saved" },
    failedSub: {
      hi: "घबराएँ नहीं — WhatsApp पर मैसेज और स्क्रीनशॉट भेज दें, हम ऑर्डर वहीं से ले लेंगे।",
      en: "Don't worry — send the message and screenshot on WhatsApp and we will take the order from there.",
    },
    mismatch: { hi: "रकम में गड़बड़ है", en: "The amount does not match" },
    mismatchSub: {
      hi: (m) => `आपके पौधों की सही रकम ${m} है। दोबारा पेमेंट न करें — हम WhatsApp पर आपसे बात करेंगे।`,
      en: (m) => `The correct amount for your plants is ${m}. Do not pay again — we will talk to you on WhatsApp.`,
    },
    whatsapp: { hi: "WhatsApp करें", en: "WhatsApp us" },
    offline: { hi: "इंटरनेट बंद है", en: "You are offline" },
    offlineSub: { hi: "इंटरनेट चालू होने पर दोबारा कोशिश करें।", en: "Please try again once the internet is back." },
    online: { hi: "इंटरनेट वापस आ गया", en: "Back online" },
    added: { hi: (n) => `${n} टोकरी में जुड़ गया`, en: (n) => `${n} added to basket` },
  },

  // Phone ka step-by-step checkout (पौधे → पता → पेमेंट)
  wiz: {
    navLabel: { hi: "चेकआउट के कदम", en: "Checkout steps" },
    steps: [
      { hi: "पौधे", en: "Plants" },
      { hi: "पता", en: "Address" },
      { hi: "पेमेंट", en: "Payment" },
    ],
    back: { hi: "वापस", en: "Back" },
    next1: { hi: "आगे: पता", en: "Next: Address" },
    next2: { hi: "आगे: पेमेंट", en: "Next: Payment" },
    next3: { hi: "QR बनाएँ", en: "Get QR" },
  },

  bar: {
    picked: { hi: (n) => `${n} पौधे चुने, डिलीवरी साथ`, en: (n) => `${n} plants picked, delivery included` },
  },

  terms: {
    title: { hi: "ज़रूरी बातें", en: "Important points" },
    list: (c) => ({
      hi: [
        `कुल ${c.bulkFrom} या ज़्यादा पौधों पर सब पौधों पर होलसेल (थोक) रेट लगता है। उससे कम पर रिटेल रेट। यूकेलिप्टस की क्रेट इस गिनती में नहीं।`,
        "डिलीवरी चार्ज पौधों की कीमत से अलग है, पर ऑर्डर के समय एक ही पेमेंट में जुड़ता है: फल वाले पौधे ₹60 हर पौधा, बाकी पौधे गिनती के हिसाब से (बीच की गिनती ₹20 हर पौधा)। 50 से ज़्यादा बाकी पौधों की डिलीवरी क्रेट से — पैकिंग के बाद, अलग से।",
        "यूकेलिप्टस सिर्फ़ 40 पौधों की क्रेट में मिलता है। पॉपलर सिर्फ़ स्पेशल ऑर्डर पर (WhatsApp)। केला और पपीता ऑनलाइन नहीं बिकते।",
        "पौधों की उपलब्धता के हिसाब से साइज़ में थोड़ा फ़र्क हो सकता है।",
        "पेमेंट सिर्फ़ इसी वेबसाइट पर Razorpay से करें (UPI, कार्ड या नेटबैंकिंग)। हम कभी फ़ोन पर OTP या पिन नहीं माँगते।",
        "पेमेंट होते ही ऑर्डर कन्फर्म हो जाता है — ऑर्डर नंबर और स्टेटस पेज तुरंत मिलते हैं। पैसे कटे पर ऑर्डर नहीं बना तो रकम अपने आप लौट आती है।",
        "आपकी जानकारी सिर्फ़ ऑर्डर पहुँचाने के लिए इस्तेमाल होती है।",
      ],
      en: [
        `${c.bulkFrom} or more plants in total gets the wholesale rate on all plants. Fewer gets the retail rate. Eucalyptus crates don't count here.`,
        "Delivery is separate from plant prices but paid together in one payment when you order: fruit plants ₹60 each, other plants by quantity (in-between quantities ₹20 per plant). More than 50 other plants go by crate — charged after packing, separately.",
        "Eucalyptus comes only in crates of 40. Poplar is special order only (WhatsApp). Banana and papaya are not sold online.",
        "Plant size can vary a little with availability.",
        "Pay only on this website through Razorpay (UPI, card or netbanking). We never ask for an OTP or PIN on the phone.",
        "Your order is confirmed the moment the payment goes through — you get the order number and status page right away. If money is deducted but no order is made, it comes back on its own.",
        "Your details are used only to deliver your order.",
      ],
    }),
  },

  // WhatsApp message — partner ke page jaisa, line by line
  wa: {
    hello: { hi: "नमस्ते SNP Biotech, मैं ऑर्डर देना चाहता हूँ।", en: "Hello SNP Biotech, I would like to place an order." },
    statusLink: { hi: "ऑर्डर स्टेटस देखने का लिंक: ", en: "Link to see order status: " },
    orderNo: { hi: "ऑर्डर नंबर: ", en: "Order number: " },
    name: { hi: "नाम: ", en: "Name: " },
    address: { hi: "पता: ", en: "Address: " },
    plants: { hi: "पौधे (", en: "Plants (" },
    total: { hi: "कुल (पौधे + डिलीवरी): ", en: "Total (plants + delivery): " },
    extra: { hi: "", en: "" },
    extraCrate: { hi: " (बाकी पौधों की क्रेट डिलीवरी पैकिंग के बाद अलग)", en: " (crate delivery for other plants extra, after packing)" },
    delFruit: { hi: (n) => `डिलीवरी: फल वाले ${n} पौधे × ₹60`, en: (n) => `Delivery: ${n} fruit plants × ₹60` },
    delOther: { hi: (n) => `डिलीवरी: बाकी ${n} पौधे`, en: (n) => `Delivery: ${n} other plants` },
    delCrate: { hi: (n, r) => `डिलीवरी: ${n} क्रेट × ₹${r}`, en: (n, r) => `Delivery: ${n} crate${n === 1 ? "" : "s"} × ₹${r}` },
    note: { hi: "अन्य बात: ", en: "Other note: " },
    paid: { hi: "पेमेंट किया: ", en: "Payment made: " },
    utr: { hi: "UTR नंबर: ", en: "UTR number: " },
    noUtr: { hi: "(अभी नहीं डाला)", en: "(not entered yet)" },
    shot: { hi: "पेमेंट का स्क्रीनशॉट ऑर्डर पेज पर लगा दिया है।", en: "I have attached the payment screenshot on the order page." },
  },

  status: {
    eyebrow: { hi: "ऑर्डर स्टेटस", en: "Order status" },
    findTitle: { hi: "अपना ऑर्डर नंबर डालें", en: "Enter your order number" },
    mine: { hi: "इस फ़ोन से किए गए ऑर्डर", en: "Orders made from this phone" },
    mineOpen: { hi: "देखें", en: "View" },
    where: { hi: "ऑर्डर नंबर कहाँ मिलेगा?", en: "Where is my order number?" },
    whereLines: {
      hi: [
        "ऑर्डर करते समय आपने हमें जो WhatsApp मैसेज भेजा था, उसमें \"ऑर्डर नंबर: SNP-...\" लिखा है।",
        "उसी मैसेज में स्टेटस का लिंक भी है — उसे दबाकर सीधे यहाँ आ सकते हैं।",
        "नंबर नहीं मिल रहा? WhatsApp पर अपना नाम और फ़ोन नंबर भेजें, हम बता देंगे।",
      ],
      en: [
        "The WhatsApp message you sent us while ordering says \"Order number: SNP-...\".",
        "That message also has the status link — tap it to come straight here.",
        "Cannot find it? Send your name and phone number on WhatsApp and we will tell you.",
      ],
    },
    whereAsk: { hi: "नमस्ते SNP Biotech, मुझे अपना ऑर्डर नंबर चाहिए।", en: "Hello SNP Biotech, I need my order number." },
    newOrder: { hi: "नया ऑर्डर करें", en: "Place a new order" },
    loading: { hi: "स्टेटस देख रहे हैं...", en: "Checking status..." },
    hello: { hi: (n) => `नमस्ते ${n}`, en: (n) => `Hello ${n}` },
    steps: [
      { hi: "ऑर्डर मिला", en: "Order received" },
      { hi: "पेमेंट मिला", en: "Payment received" },
      { hi: "पैक हो गया", en: "Packed" },
      { hi: "कुरियर भेजा", en: "Courier sent" },
    ],
    h: {
      pending_payment: { hi: "पेमेंट बाकी है", en: "Payment pending" },
      received: { hi: "ऑर्डर मिल गया", en: "Order received" },
      paid: { hi: "पेमेंट मिल गया", en: "Payment received" },
      packed: { hi: "ऑर्डर पैक हो गया", en: "Order packed" },
      courierpaidFree: { hi: "कुरियर निकल रहा है", en: "Your courier is being sent" },
      courierpaid: { hi: "कुरियर चार्ज मिल गया", en: "Courier charge received" },
      shipped: { hi: "कुरियर भेज दिया गया", en: "Courier sent" },
      cancelled: { hi: "ऑर्डर रद्द", en: "Order cancelled" },
    },
    p: {
      pending_payment: {
        hi: "इस ऑर्डर का पेमेंट अभी पक्का नहीं हुआ। अगर आपने अभी पेमेंट किया है तो ये पेज कुछ सेकंड में अपने आप बदल जाएगा। पैसे कटे पर ऑर्डर नहीं बना तो रकम अपने आप लौट आएगी।",
        en: "The payment for this order isn't confirmed yet. If you just paid, this page will update on its own in a few seconds. If money was deducted but the order isn't made, it comes back on its own.",
      },
      received: {
        hi: "आपका ऑर्डर हमें मिल गया है। हम आपका पेमेंट जाँच रहे हैं, इसमें थोड़ा समय लग सकता है।",
        en: "We have received your order. We are checking your payment, this may take a little time.",
      },
      paid: { hi: "आपका पेमेंट मिल गया है और आपका ऑर्डर तैयार हो रहा है।", en: "Your payment is received and your order is being prepared." },
      packedFree: {
        hi: "इस ऑर्डर पर डिलीवरी चार्ज नहीं लगा है। आपका कुरियर जल्दी निकाल दिया जाएगा, ट्रैकिंग नंबर यहीं दिखेगा।",
        en: "There is no delivery charge on this order. Your courier will be sent soon and the tracking number will show here.",
      },
      packedWait: {
        hi: "आपका ऑर्डर पैक हो गया है। आपके एरिया का कुरियर चार्ज हम जल्दी यहीं बता देंगे।",
        en: "Your order is packed. We will show your area's courier charge here shortly.",
      },
      packedUtr: { hi: "कुरियर चार्ज का UTR हमें मिल गया है। हम पेमेंट जाँच रहे हैं।", en: "We have received the UTR for the courier charge. We are checking the payment." },
      packedPay: {
        hi: "आपका ऑर्डर पैक हो गया है। नीचे कुरियर चार्ज का पेमेंट करें, फिर आपका कुरियर निकाल दिया जाएगा।",
        en: "Your order is packed. Please pay the courier charge below, then your courier will be sent out.",
      },
      courierpaid: {
        hi: "आपका कुरियर निकल रहा है। ट्रैकिंग नंबर ऑफ़िस समय (सुबह 8 से शाम 5) में 2 से 3 घंटे में यहीं दिखने लगेगा।",
        en: "Your courier is being sent. The tracking number will show here within 2 to 3 hours during office hours (8 AM to 5 PM).",
      },
      shipped: { hi: "आपका ऑर्डर निकल चुका है। नीचे ट्रैकिंग नंबर देखें।", en: "Your order has been dispatched. See the tracking number below." },
      shippedWait: { hi: "आपका ऑर्डर निकल चुका है। ट्रैकिंग नंबर थोड़ी देर में यहीं दिखेगा।", en: "Your order has been dispatched. The tracking number will show here shortly." },
      cancelled: { hi: "ये ऑर्डर रद्द हो गया है। ज़्यादा जानकारी के लिए WhatsApp पर पूछें।", en: "This order has been cancelled. Ask on WhatsApp for more details." },
    },
    utrFix: { hi: "UTR गलत हो गया? दोबारा भेजें", en: "Wrong UTR? Send again" },
    items: { hi: "आपका ऑर्डर", en: "Your order" },
    courierTitle: { hi: "कुरियर चार्ज", en: "Courier charge" },
    courierLine: {
      hi: "ये आपके एरिया का कुरियर चार्ज है। पेमेंट के बाद आपका कुरियर निकाल दिया जाएगा।",
      en: "This is the courier charge for your area. Your courier will be sent out after the payment.",
    },
    courierWeight: { hi: "ये चार्ज आपके पैकेट के कुल वज़न के हिसाब से बना है।", en: "This charge is based on the total weight of your parcel." },
    sendProof: { hi: "UTR और स्क्रीनशॉट भेजें", en: "Send UTR and screenshot" },
    sending: { hi: "UTR और स्क्रीनशॉट जा रहे हैं...", en: "Sending UTR and screenshot..." },
    sentOk: { hi: "UTR और स्क्रीनशॉट मिल गया। हम पेमेंट जाँच रहे हैं।", en: "UTR and screenshot received. We are checking the payment." },
    mismatchNote: {
      hi: (m) => `इस ऑर्डर की रकम में गड़बड़ है — सही रकम ${m} है। दोबारा पेमेंट न करें, हम WhatsApp पर संपर्क करेंगे।`,
      en: (m) => `There is a problem with this order's amount — the correct amount is ${m}. Do not pay again; we will contact you on WhatsApp.`,
    },
    sentFail: { hi: "UTR सिस्टम में दिखा नहीं। कृपया दोबारा दबाएँ या WhatsApp पर भेजें।", en: "The UTR did not show in our system. Please press again or send it on WhatsApp." },
    utrLen: { hi: "UTR 12 अंक का होना चाहिए।", en: "UTR must be 12 digits." },
    shotToo: { hi: "कृपया पेमेंट का स्क्रीनशॉट भी लगाएँ।", en: "Please attach the payment screenshot too." },
    shipTitle: { hi: "कुरियर की जानकारी", en: "Courier details" },
    courier: { hi: "कुरियर", en: "Courier" },
    tracking: { hi: "ट्रैकिंग नंबर", en: "Tracking number" },
    track: { hi: "ट्रैक करें", en: "Track" },
    copyTrk: { hi: "ट्रैकिंग नंबर कॉपी करें", en: "Copy tracking number" },
    trkCopied: { hi: "ट्रैकिंग नंबर कॉपी हो गया।", en: "Tracking number copied." },
    refresh: { hi: "स्टेटस दोबारा देखें", en: "Check status again" },
    cheer: { hi: "ऑर्डर पक्का हो गया", en: "Your order is confirmed" },
    cheerPaid: {
      hi: (m, how) => `${m} का पेमेंट मिल गया${how ? ` (${how})` : ""}। पैक होते ही यहीं बताएँगे।`,
      en: (m, how) => `We received ${m}${how ? ` by ${how}` : ""}. We'll update this page when it's packed.`,
    },
    watching: { hi: "पेमेंट का इंतज़ार कर रहे हैं…", en: "Waiting for the payment…" },
    payNow: { hi: "पेमेंट पूरा करें", en: "Complete payment" },
    ask: { hi: "WhatsApp पर पूछें", en: "Ask on WhatsApp" },
    askText: { hi: (id) => `नमस्ते SNP Biotech, मेरा ऑर्डर नंबर ${id} है।`, en: (id) => `Hello SNP Biotech, my order number is ${id}.` },
    keep: {
      hi: "इस पेज का लिंक अपने फ़ोन में संभालकर रखें। यही आपके ऑर्डर का सबूत है और यहीं आपको हर अपडेट दिखेगा।",
      en: "Keep this page link safe on your phone. It is the proof of your order and you will see every update here.",
    },
    notFound: { hi: "ये ऑर्डर नंबर नहीं मिला। नंबर दोबारा जाँचें या WhatsApp पर पूछें।", en: "This order number was not found. Please check it again or ask on WhatsApp." },
    busy: {
      hi: "स्टेटस अभी व्यस्त है। कृपया थोड़ी देर बाद दोबारा खोलें या WhatsApp पर पूछें।",
      en: "The status system is busy. Please try again after a while or ask on WhatsApp.",
    },
    netFail: { hi: "स्टेटस अभी नहीं मिल पाया। कृपया थोड़ी देर बाद दोबारा खोलें।", en: "Could not get the status right now. Please try again after a while." },
    newOrder: { hi: "नया ऑर्डर करें", en: "Place a new order" },
  },

  copyFail: { hi: "कॉपी नहीं हुआ", en: "Could not copy" },
};
