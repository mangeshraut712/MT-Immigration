import type { RuntimeUiLocale } from "./runtime-ui";

type Labels = { title: string; hint: string; list: string; download: string };

export const plannerCopy: Record<RuntimeUiLocale, Labels> = {
  en: {
    title: "Plan your consultation",
    hint: "Choose topics to discuss, then download your list.",
    list: "My list",
    download: "Download list",
  },
  es: {
    title: "Prepare su consulta",
    hint: "Elija los temas que desea tratar y descargue su lista.",
    list: "Mi lista",
    download: "Descargar lista",
  },
  hi: {
    title: "परामर्श की तैयारी करें",
    hint: "चर्चा के विषय चुनें और अपनी सूची डाउनलोड करें।",
    list: "मेरी सूची",
    download: "सूची डाउनलोड करें",
  },
  ar: {
    title: "حضّر لاستشارتك",
    hint: "اختر مواضيع للنقاش ثم نزّل قائمتك.",
    list: "قائمتي",
    download: "تنزيل القائمة",
  },
  ur: {
    title: "مشاورت کی تیاری کریں",
    hint: "گفتگو کے موضوعات منتخب کریں اور اپنی فہرست ڈاؤن لوڈ کریں۔",
    list: "میری فہرست",
    download: "فہرست ڈاؤن لوڈ کریں",
  },
  fa: {
    title: "برای مشاوره آماده شوید",
    hint: "موضوعات گفت‌وگو را انتخاب کنید و فهرست خود را دانلود کنید.",
    list: "فهرست من",
    download: "دانلود فهرست",
  },
  bn: {
    title: "পরামর্শের প্রস্তুতি নিন",
    hint: "আলোচনার বিষয় বেছে নিয়ে আপনার তালিকা ডাউনলোড করুন।",
    list: "আমার তালিকা",
    download: "তালিকা ডাউনলোড করুন",
  },
  pa: {
    title: "ਸਲਾਹ ਲਈ ਤਿਆਰੀ ਕਰੋ",
    hint: "ਚਰਚਾ ਦੇ ਵਿਸ਼ੇ ਚੁਣੋ ਅਤੇ ਆਪਣੀ ਸੂਚੀ ਡਾਊਨਲੋਡ ਕਰੋ।",
    list: "ਮੇਰੀ ਸੂਚੀ",
    download: "ਸੂਚੀ ਡਾਊਨਲੋਡ ਕਰੋ",
  },
  ko: {
    title: "상담 준비하기",
    hint: "상담할 주제를 선택하고 목록을 다운로드하세요.",
    list: "내 목록",
    download: "목록 다운로드",
  },
  zh: {
    title: "准备咨询",
    hint: "选择想讨论的话题，然后下载清单。",
    list: "我的清单",
    download: "下载清单",
  },
  tl: {
    title: "Maghanda para sa konsultasyon",
    hint: "Piliin ang mga paksang tatalakayin at i-download ang iyong listahan.",
    list: "Aking listahan",
    download: "I-download ang listahan",
  },
  vi: {
    title: "Chuẩn bị cho buổi tư vấn",
    hint: "Chọn các chủ đề cần trao đổi rồi tải danh sách xuống.",
    list: "Danh sách của tôi",
    download: "Tải danh sách",
  },
};
