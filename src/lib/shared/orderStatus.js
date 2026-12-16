// Order ki halat — ek hi jagah. Kram wahi jo customer ko dikhta hai.
export const ORDER_STATUS = ["new", "paid", "packed", "shipped", "delivered"];
export const CANCELLED = "cancelled";

export const STATUS_LABEL = {
  new: { hi: "नया", en: "New" },
  paid: { hi: "पेमेंट मिला", en: "Payment received" },
  packed: { hi: "पैक", en: "Packed" },
  shipped: { hi: "भेजा", en: "Shipped" },
  delivered: { hi: "पहुँचा", en: "Delivered" },
  cancelled: { hi: "रद्द", en: "Cancelled" },
};

export const isStatus = (s) => ORDER_STATUS.includes(s) || s === CANCELLED;
