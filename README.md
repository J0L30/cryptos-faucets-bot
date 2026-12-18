# Crypto Faucet Bot - Beginner Edition

بوت بسيط لجمع العملات المشفرة المجانية من صنابير (Faucets) مع روابط إحالة قابلة للتخصيص.

## ✨ المميزات

- **روابط إحالة قابلة للتعديل** - غيّر `ref codes` في `config.ini` بروابطك الخاصة
- **كود نظيف ومبسط** - سهل الفهم للمبتدئين
- **متوافق مع شروط الاستخدام** - بدون تخفي أو حجب إعلانات عنيف
- **دعم 14 عملة** - BTC, ETH, LTC, USDT, USDC, BNB, LINK, NEO, ADA, DOGE, TRON, DASH, XRP, NEM
- **رموز ترويجية اختيارية** - يفحص تويتر للرموز تلقائياً

## 🚀 البدء السريع

### 1. المتطلبات
- **Node.js 18+** - [تحميل](https://nodejs.org/)
- **Git** (اختياري للتحديثات)

### 2. التثبيت
```bash
# استنساخ المشروع
git clone <repository-url>
cd crypto-faucet-bot

# تثبيت المكتبات
npm install
```

### 3. الإعداد (مهم!)
عدّل ملف `config.ini` وأضف بياناتك:

```ini
[user]
email=your-email@example.com
pass=your-secure-password

[referrals]
# غيّر YOUR_XXX_REF بكود الإحالة الخاص بك من كل موقع
btc=https://freebitcoin.io/?ref=YOUR_BTC_REF
eth=https://freeethereum.com/?ref=YOUR_ETH_REF
ltc=https://free-ltc.com/?ref=YOUR_LTC_REF
usdt=https://freetether.com/?ref=YOUR_USDT_REF
usdc=https://freeusdcoin.com/?ref=YOUR_USDC_REF
bnb=https://freebinancecoin.com/?ref=YOUR_BNB_REF
link=https://freechainlink.io/?ref=YOUR_LINK_REF
neo=https://freeneo.io/?ref=YOUR_NEO_REF
ada=https://freecardano.com/?ref=YOUR_ADA_REF
doge=https://free-doge.com/?ref=YOUR_DOGE_REF
tron=https://free-tron.com/?ref=YOUR_TRON_REF
dash=https://freedash.io/?ref=YOUR_DASH_REF
xrp=https://coinfaucet.io/?ref=YOUR_XRP_REF
nem=https://freenem.com/?ref=YOUR_NEM_REF
```

### 4. التسجيل لأول مرة
```bash
npm run signup
```
هذا سيسجل حسابك في جميع المواقع الـ 14. **تحقق من بريدك الإلكتروني وأكد الروابط المرسلة.**

### 5. تشغيل البوت
```bash
npm start
```
البوت سيعمل تلقائياً كل ساعة ويجمع العملات المتاحة.

## 📁 هيكل المشروع

```
crypto-faucet-bot/
├── config.ini              # الإعدادات الرئيسية (عدل هذا!)
├── package.json            # تبعيات المشروع وأوامر التشغيل
├── modules/
│   ├── system.js           # إعدادات المتصفح والدوال المشتركة
│   ├── sites.js            # قراءة روابط الإحالة من config.ini
│   ├── bot.js              # بوت الجمع الرئيسي
│   ├── signup.js           # بوت التسجيل (شغل مرة واحدة)
│   └── promo.js            # فحص الرموز الترويجية (اختياري)
├── signup.sh / .bat        # سكريبتات تشغيل سريعة
└── crypto-bot.sh / .bat    # سكريبتات تشغيل سريعة
```

## ⚙️ خيارات config.ini

| الخيار | الوصف | قيم مقترحة |
|----------|---------|-------------|
| `user.email` | بريدك الإلكتروني | `your@email.com` |
| `user.pass` | كلمة المرور | `strong-password` |
| `platform.headless` | تشغيل بدون واجهة | `true` (خادم) / `false` (محلي) |
| `platform.browserpath` | مسار متصفح مخصص | اترك `none` افتراضياً |
| `platform.checkpromo` | فحص الرموز الترويجية | `true` / `false` |
| `referrals.*` | روابط الإحالة الـ 14 | غيّر `YOUR_XXX_REF` |

## 🔗 كيف تحصل على روابط الإحالة؟

1. سجل في كل موقع من المواقع الـ 14 يدوياً
2. اذهب لإعدادات الحساب → Referral / Affiliate
3. انسخ رابط الإحالة الخاص بك (يحتوي على `?ref=YOUR_CODE`)
4. ضعه في `config.ini` במקום الرابط الافتراضي

**مثال:** إذا كان رابط إحالتك في FreeBitcoin هو `https://freebitcoin.io/?ref=123456`، ضع:
```ini
btc=https://freebitcoin.io/?ref=123456
```

## 💡 نصائح للمبتدئين

1. **شغل على خادم (VPS)** - ليعمل 24/7 بدون إبقاء جهازك مفتوحاً
2. **استخدم PM2** للتشغيل في الخلفية:
   ```bash
   npm install -g pm2
   pm2 start npm --name "faucet-bot" -- start
   pm2 save
   pm2 startup
   ```
3. **راجع السجلات** يومياً: `pm2 logs faucet-bot`
4. **لا تشغل عدة نسخ** بنفس الحساب - سيؤدي للحظر

## ⚠️ تنبيهات هامة

- **هذا للأغراض التعليمية** - استخدم بمسؤولية
- **احترم شروط كل موقع** - عدم الإفراط في الطلبات
- **البوت يجمع مبالغ صغيرة** - لا تتوقع ثروة سريعة
- **بعض المواقع قد تغير هيكلها** - قد يحتاج البوت تحديثاً
- **لا تشارك `config.ini`** - يحتوي على بياناتك الحساسة

## 🐛 استكشاف الأخطاء

| المشكلة | الحل |
|----------|-------|
| `Error: Failed to launch browser` | ثبت Chromium: `npx puppeteer browsers install chrome` |
| `Timeout` | زد `waitUntil` أو تحقق من اتصالك |
| `Login failed` | تأكد من تأكيد البريد الإلكتروني |
| `Selector not found` | الموقع غيّر تصميمه - افتح issue |

## 📄 الترخيص

MIT License - حر للاستخدام والتعديل والتوزيع.

---

**ملاحظة:** هذا البوت يجمع "غبار العملات" (كميات صغيرة جداً). الغرض الرئيسي هو التعلم وفهم الأتمتة، مع إمكانية كسب دولارات قليلة شهرياً عبر الإحالات.