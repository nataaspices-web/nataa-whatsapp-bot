/**
 * بوت واتساب مجاني - متجر بهارات ناطعة
 * ------------------------------------
 * يستخدم WhatsApp Cloud API مباشرة (رقم +966555264277) بدون أي اشتراك شهري.
 *
 * السياسة الثلاثية:
 *  🟢 أخضر  = سؤال عام معروف الجواب -> رد تلقائي فوري من قاعدة المعرفة أدناه.
 *  🟡 أصفر  = سؤال يحتاج متابعة بشرية بسيطة (حالة طلب...) -> رد تلقائي بإقرار فقط، بدون تنبيه المالك (بطلبه: التنبيهات للضرورة القصوى فقط).
 *  🔴 أحمر  = غضب/شكوى حادة/استرجاع/مشكلة جدية -> يوقف الرد الآلي فورًا ويصعّد لحظيًا لجوال المالك.
 *
 * الإعداد (متغيرات بيئة Render - تضاف من لوحة Render نفسها، ما تنحط هنا بالكود):
 *   WHATSAPP_TOKEN        - Access Token (دائم أو مؤقت) من تطبيق Nataa Business بميتا
 *   WHATSAPP_PHONE_ID     - Phone Number ID (تحت رقم +966555264277)
 *   WHATSAPP_VERIFY_TOKEN - أي كلمة سر تختارها أنت لتأكيد الويبهوك مع ميتا (مثال: nataa2026verify)
 *   OWNER_WHATSAPP_NUMBER - رقم جوال أبو سطام الشخصي (بصيغة دولية بدون +، مثال: 9665xxxxxxxx) لاستلام تنبيهات الحالة الصفراء/الحمراء
 */

const express = require("express");
const bodyParser = require("body-parser");
const axios = require("axios");

const app = express();
app.use(bodyParser.json());

const {
  WHATSAPP_TOKEN,
  WHATSAPP_PHONE_ID,
  WHATSAPP_VERIFY_TOKEN,
  OWNER_WHATSAPP_NUMBER,
  PORT = 3000,
} = process.env;

const GRAPH_URL = `https://graph.facebook.com/v21.0/${WHATSAPP_PHONE_ID}/messages`;

// ---------------------------------------------------------------------------
// قاعدة المعرفة (🟢 أخضر) - أسئلة شائعة وجواب جاهز لكل وحدة
// عدّلها متى ما تغيّر شي بالمتجر - كل عنصر فيه كلمات مفتاحية (keywords) ورد (reply)
// ---------------------------------------------------------------------------
const FAQ = [
  {
    id: "shipping_intl",
    keywords: ["دولي", "خارج السعوديه", "خارج السعودية", "الخليج", "دول الخليج", "شحن برا"],
    reply:
      "نشحن حاليًا لدول الخليج فقط 🌍\nتكلفة الشحن الدولي 35 ريال على العميل، وتغطي حتى 2 كيلو - أي وزن زايد يُحسب إضافة بسيطة.",
  },
  {
    id: "shipping_free",
    keywords: ["شحن مجاني", "التوصيل مجاني", "الحد الادنى", "الحد الأدنى"],
    reply:
      "التوصيل مجاني داخل السعودية لما تكون قيمة طلبك 175 ريال فأكثر ✅\nوإذا أقل من كذا، رسوم التوصيل بسيطة حسب شركة الشحن.",
  },
  {
    id: "payment",
    keywords: ["الدفع", "طريقة الدفع", "تقسيط", "تابي", "كاش", "عند الاستلام", "COD"],
    reply:
      "طرق الدفع المتاحة:\n💳 الدفع الإلكتروني (مدى/فيزا/ماستر)\n💵 الدفع عند الاستلام (رسوم 10 ريال)\n🗓️ تقسيط مريح عبر تابي",
  },
  {
    id: "bundle_kashta",
    keywords: ["باقة الكشتة", "باقه الكشته", "الكشتة"],
    reply:
      "باقة الكشتة 🏕️ - 18 منتج بسعر 212 ريال شامل التوصيل (بدل 265.25، توفير 20%).\nتجمع أهم بهارات الكشتة والمشاوي والقهوة (مهيلة أبو سطام) وأكثر.",
  },
  {
    id: "bundle_bait",
    keywords: ["باقة البيت", "باقه البيت"],
    reply:
      "باقة البيت 🏠 - 25 منتج بسعر 277 ريال شامل التوصيل (بدل 367، توفير 25%).\nتغطي أغلب بهارات المطبخ اليومي من كبسة ومندي ومشاوي وقهوة.",
  },
  {
    id: "bundle_gold",
    keywords: ["الباقة الذهبية", "البكج الذهبي", "الذهبي"],
    reply:
      "البكج الذهبي 🏆 - أكبر باقاتنا، 37 منتج (كل تشكيلة ناطعة تقريبًا) بسعر 330 ريال شامل التوصيل (بدل 538.75، توفير 39%).",
  },
  {
    id: "bundle_hospitality",
    keywords: ["باقة الضيافة", "باقه الضيافه"],
    reply:
      "باقة الضيافة 🤝 - 30 منتج بسعر 299 ريال شامل التوصيل (بدل 435.75، توفير 31%) - مثالية للمناسبات والضيوف.",
  },
  {
    id: "bundle_coffee",
    keywords: ["كيف ناطعة", "باقة القهوة", "مهيلة", "قهوة سعودية", "شاذلية"],
    reply:
      "باقة كيف ناطعة للقهوة ☕ - 6 علب من مهيلة أبو سطام (1.5 كيلو تقريبًا) بسعر 140 ريال شامل التوصيل (بدل 162، توفير 14%).",
  },
  {
    id: "order_how",
    keywords: ["كيف اطلب", "كيف الطلب", "رابط المتجر", "الموقع"],
    reply: "تقدر تطلب مباشرة من متجرنا: https://nataaspices.com 🛒",
  },
];

// كلمات الحالة 🔴 الحمراء - توقف فوري + تصعيد
const RED_KEYWORDS = [
  "استرجاع", "استرداد", "ارجاع", "إرجاع", "فاسد", "منتهي", "منتهية الصلاحية",
  "غاضب", "زعلان", "سيء", "سيئة", "احتيال", "نصب", "شكوى", "اشتكي", "خراب",
  "ما يصلح", "ما يستاهل", "حرام عليكم", "أسوأ",
];

// كلمات الحالة 🟡 الصفراء - تحتاج متابعة بشرية لكن مو عاجلة
const YELLOW_KEYWORDS = [
  "وين طلبي", "حالة الطلب", "رقم الطلب", "متى يوصل", "تأخر", "لسه ما وصل",
];

function matchFaq(text) {
  const t = text.toLowerCase();
  for (const item of FAQ) {
    if (item.keywords.some((k) => t.includes(k.toLowerCase()))) return item;
  }
  return null;
}

function containsAny(text, list) {
  const t = text.toLowerCase();
  return list.some((k) => t.includes(k.toLowerCase()));
}

async function sendWhatsAppMessage(to, body) {
  if (!WHATSAPP_TOKEN || !WHATSAPP_PHONE_ID) {
    console.log("[تنبيه] WHATSAPP_TOKEN أو WHATSAPP_PHONE_ID غير مضبوطين بعد - ما قدرت أرسل:", body);
    return;
  }
  try {
    await axios.post(
      GRAPH_URL,
      {
        messaging_product: "whatsapp",
        to,
        type: "text",
        text: { body },
      },
      { headers: { Authorization: `Bearer ${WHATSAPP_TOKEN}` } }
    );
  } catch (err) {
    console.error("خطأ بإرسال رسالة واتساب:", err.response?.data || err.message);
  }
}

async function notifyOwner(customerNumber, originalText, tier) {
  if (!OWNER_WHATSAPP_NUMBER) {
    console.log(`[تنبيه ${tier}] من ${customerNumber}: "${originalText}" - ما فيه رقم مالك مضبوط بالبيئة لإرسال تنبيه.`);
    return;
  }
  const label = tier === "red" ? "🔴 عاجل - يحتاج تدخلك الآن" : "🟡 يحتاج متابعتك";
  await sendWhatsAppMessage(
    OWNER_WHATSAPP_NUMBER,
    `${label}\nمن: ${customerNumber}\nالرسالة: "${originalText}"`
  );
}

// ---------------------------------------------------------------------------
// Webhook: تأكيد الربط مع ميتا (GET)
// ---------------------------------------------------------------------------
app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === WHATSAPP_VERIFY_TOKEN) {
    console.log("تم تأكيد الويبهوك بنجاح ✅");
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

// ---------------------------------------------------------------------------
// Webhook: استقبال الرسائل الواردة (POST)
// ---------------------------------------------------------------------------
app.post("/webhook", async (req, res) => {
  res.sendStatus(200); // نرد لميتا فورًا، والمعالجة تكمل بالخلفية
  console.log("📩 وصل webhook POST:", JSON.stringify(req.body));

  try {
    const entry = req.body.entry?.[0];
    const change = entry?.changes?.[0];
    const message = change?.value?.messages?.[0];
    if (!message || message.type !== "text") return;

    const from = message.from; // رقم العميل
    const text = message.text.body || "";

    // 🔴 أحمر أولاً - أولوية قصوى
    if (containsAny(text, RED_KEYWORDS)) {
      await sendWhatsAppMessage(
        from,
        "وصلتنا رسالتك ونعتذر عن أي إزعاج 🙏 أبو سطام بيتواصل معك بنفسه بأقرب وقت لحل الموضوع."
      );
      await notifyOwner(from, text, "red");
      return;
    }

    // 🟡 أصفر - سؤال متابعة (رد تلقائي فقط، بدون تنبيه المالك - بطلب أبو سطام 2026-12-23: "ما أبي كل الرسائل، بس رسائل ضرورة قصوى فقط")
    if (containsAny(text, YELLOW_KEYWORDS)) {
      await sendWhatsAppMessage(
        from,
        "تم استلام استفسارك عن الطلب 📦 بنتابعه ونرد عليك بأقرب وقت."
      );
      return;
    }

    // 🟢 أخضر - سؤال عام بالقاعدة
    const faq = matchFaq(text);
    if (faq) {
      await sendWhatsAppMessage(from, faq.reply);
      return;
    }

    // لا يوجد تطابق - رد افتراضي لطيف بدون تخمين
    await sendWhatsAppMessage(
      from,
      "أهلاً فيك بناطعة 🌿 ممكن توضح سؤالك أكثر؟ أو زور متجرنا: https://nataaspices.com"
    );
  } catch (err) {
    console.error("خطأ بمعالجة الرسالة:", err.message);
  }
});

app.get("/", (req, res) => res.send("Nata'a WhatsApp bot is running ✅"));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
