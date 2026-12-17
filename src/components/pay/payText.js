// =========================================================
// Naye checkout + payment ke saare shabd (Hindi pehle). Ek kaam = ek naam:
// button "पेमेंट करें" → success "पेमेंट हो गया" → status "पेमेंट मिल गया"
// =========================================================

export const PT = {
  meta: { hi: "चेकआउट", en: "Checkout" },
  back: { hi: "टोकरी", en: "Cart" },
  title: { hi: "चेकआउट", en: "Checkout" },
  steps: [
    { hi: "टोकरी", en: "Cart" },
    { hi: "पता", en: "Address" },
    { hi: "पेमेंट", en: "Payment" },
  ],

  addr: {
    title: { hi: "डिलीवरी का पता", en: "Delivery address" },
    change: { hi: "बदलें", en: "Change" },
    done: { hi: "ये पता रखें", en: "Use this address" },
    newOne: { hi: "नया पता लिखें", en: "Add a new address" },
    fix: { hi: "पता पूरा करें", en: "Complete the address" },
  },

  items: {
    title: { hi: (n) => `${n} पौधे`, en: (n) => `${n} plants` },
    edit: { hi: "टोकरी बदलें", en: "Edit cart" },
    perCrate: { hi: "क्रेट", en: "crate" },
    missing: {
      hi: (names) => `${names} का ऑनलाइन रेट नहीं है — इन्हें WhatsApp पर पूछें। बाकी पौधों का पेमेंट यहीं करें।`,
      en: (names) => `${names} can't be bought online — ask on WhatsApp. Pay for the rest here.`,
    },
  },

  bill: {
    title: { hi: "बिल", en: "Bill" },
    plants: { hi: "पौधों का कुल", en: "Plants total" },
    bulk: { hi: "थोक रेट लगा", en: "Bulk rate applied" },
    total: { hi: "कुल", en: "Total" },
    one: {
      hi: "पौधे और डिलीवरी — एक ही पेमेंट",
      en: "Plants and delivery — one payment",
    },
    later: {
      hi: "50 से ज़्यादा बाकी पौधों की डिलीवरी क्रेट से होती है — वह पैकिंग के बाद स्टेटस पेज पर दिखेगी और तब देनी होगी।",
      en: "Delivery for more than 50 other plants goes by crate — it shows on your status page after packing and is paid then.",
    },
  },

  safe: {
    hi: "UPI, कार्ड या नेटबैंकिंग — Razorpay से सुरक्षित पेमेंट",
    en: "UPI, card or netbanking — secure payment by Razorpay",
  },
  terms: {
    hi: "पेमेंट करके आप ये बातें मानते हैं:",
    en: "By paying you agree to the",
  },

  pay: { hi: (m) => `${m} पेमेंट करें`, en: (m) => `Pay ${m}` },
  payShort: { hi: "पेमेंट करें", en: "Pay" },
  toPay: { hi: "कुल देना है", en: "To pay" },
  retry: { hi: "फिर से पेमेंट करें", en: "Pay again" },

  empty: {
    title: { hi: "टोकरी खाली है", en: "Your cart is empty" },
    sub: {
      hi: "पौधे चुनें, फिर यहाँ एक ही पेमेंट में ऑर्डर करें।",
      en: "Pick your plants, then order here in one payment.",
    },
    go: { hi: "पौधे देखें", en: "Browse plants" },
  },

  // PayFlow — पेमेंट के हर पड़ाव की स्क्रीन
  flow: {
    creating: { hi: "ऑर्डर बना रहे हैं", en: "Creating your order" },
    creatingSub: {
      hi: "रकम हमारे सर्वर पर पक्की हो रही है",
      en: "Confirming the amount on our server",
    },
    opening: { hi: "पेमेंट खुल रहा है", en: "Opening payment" },
    openingSub: { hi: "Razorpay का सुरक्षित पेज", en: "Razorpay's secure page" },
    paying: { hi: "पेमेंट पूरा करें", en: "Complete the payment" },
    payingSub: {
      hi: "UPI ऐप में मंज़ूरी देकर यहीं लौटें",
      en: "Approve in your UPI app and come back here",
    },
    verifying: { hi: "पेमेंट पक्का कर रहे हैं", en: "Confirming your payment" },
    verifyingSub: { hi: "इस पेज को बंद न करें", en: "Please keep this page open" },
    success: { hi: "पेमेंट हो गया", en: "Payment done" },
    successSub: {
      hi: (m) => `${m} मिल गए — आपका ऑर्डर तैयार होने लगा`,
      en: (m) => `${m} received — your order is being prepared`,
    },
    orderNo: { hi: "ऑर्डर नंबर", en: "Order number" },
    failed: { hi: "पेमेंट नहीं हुआ", en: "Payment didn't go through" },
    failedSub: {
      hi: "पैसे कटे हैं तो वे अपने आप लौट आएँगे। दोबारा कोशिश करें।",
      en: "If money was deducted it will come back on its own. Try again.",
    },
    dismissed: { hi: "पेमेंट अधूरा रह गया", en: "Payment not completed" },
    dismissedSub: {
      hi: "आपका ऑर्डर बचा हुआ है — जब चाहें पेमेंट करें।",
      en: "Your order is saved — pay whenever you're ready.",
    },
    pending: {
      hi: "पेमेंट की पुष्टि बाकी है",
      en: "Waiting for payment confirmation",
    },
    pendingSub: {
      hi: "बैंक से जवाब आने में थोड़ा समय लग रहा है। स्टेटस पेज अपने आप अपडेट होगा।",
      en: "The bank is taking a moment. The status page updates by itself.",
    },
    toStatus: { hi: "ऑर्डर का स्टेटस देखें", en: "See order status" },
    close: { hi: "बंद करें", en: "Close" },
    resume: { hi: "पिछला पेमेंट जाँच रहे हैं", en: "Checking your last payment" },
  },

  err: {
    invalid: {
      hi: "पता पूरा करें — लाल वाले खाने देखें।",
      en: "Complete the address — see the fields in red.",
    },
    empty: {
      hi: "टोकरी में ऑनलाइन खरीदने लायक पौधा नहीं है।",
      en: "Nothing in the cart can be bought online.",
    },
    pay_not_configured: {
      hi: "ऑनलाइन पेमेंट अभी चालू नहीं है — WhatsApp पर ऑर्डर करें।",
      en: "Online payment isn't switched on yet — order on WhatsApp.",
    },
    pay_unreachable: {
      hi: "पेमेंट सर्वर से जुड़ नहीं पाए — थोड़ी देर में फिर कोशिश करें।",
      en: "Couldn't reach the payment server — try again in a moment.",
    },
    script: {
      hi: "पेमेंट पेज लोड नहीं हुआ — इंटरनेट जाँचें और फिर कोशिश करें।",
      en: "The payment page didn't load — check your internet and try again.",
    },
    offline: {
      hi: "इंटरनेट बंद है — चालू करके फिर कोशिश करें।",
      en: "You're offline — reconnect and try again.",
    },
    generic: {
      hi: "कुछ गड़बड़ हुई — फिर कोशिश करें।",
      en: "Something went wrong — try again.",
    },
    priceChanged: {
      hi: (m) => `रेट अभी-अभी बदले हैं — सही कुल ${m} है। यही रकम पेमेंट में लगेगी।`,
      en: (m) => `Rates just changed — the correct total is ${m}. That's what you'll pay.`,
    },
  },
};

// Razorpay ke error_reason → आसान हिंदी
export const FAIL_REASON = {
  payment_cancelled: {
    hi: "आपने पेमेंट रद्द किया।",
    en: "You cancelled the payment.",
  },
  payment_timed_out: {
    hi: "समय ख़त्म हो गया — UPI ऐप में मंज़ूरी नहीं मिली।",
    en: "Timed out — the UPI app didn't approve in time.",
  },
  insufficient_funds: {
    hi: "खाते में पैसे कम हैं।",
    en: "Not enough balance in the account.",
  },
  incorrect_pin: { hi: "UPI पिन गलत डला।", en: "The UPI PIN was wrong." },
  payment_declined: {
    hi: "बैंक ने पेमेंट मना कर दिया।",
    en: "Your bank declined the payment.",
  },
  bank_technical_error: {
    hi: "बैंक का सर्वर जवाब नहीं दे रहा।",
    en: "The bank's server isn't responding.",
  },
};
