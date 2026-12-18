const select = require('puppeteer-select');
const system = require('./system');
const sites = require('./sites');

/**
 * بوت التسجيل - يسجل الحساب في جميع المواقع مرة واحدة
 * شغل هذا مرة واحدة فقط، ثم شغل crypto-bot للجمع اليومي
 */
(async () => {
    const email = system.email;
    const pass = system.pass;
    const websites = sites.websites;

    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║           SIGNUP BOT - REGISTER ON ALL SITES       ║');
    console.log('╚═══════════════════════════════════════════════════╝');
    console.log('Email: ' + email);
    console.log('Sites: ' + websites.length);
    console.log('');

    // التحقق من الإعدادات
    if (email === '<email>' || pass === '<pass>') {
        console.error('❌ خطأ: يرجى تعديل config.ini وإضافة بريدك الإلكتروني وكلمة المرور');
        process.exit(1);
    }

    const browser = await system.browser();
    const page = await browser.newPage();
    await system.useInterceptor(page);
    await page.setViewport({ width: 1280, height: 720 });

    let successCount = 0;
    let alreadyRegistered = 0;
    let failedCount = 0;

    for (let i = 0; i < websites.length; ++i) {
        const url = websites[i];
        const siteName = system.getJustSite(url);
        
        try {
            console.log(`[${i + 1}/${websites.length}] تسجيل في: ${siteName}`);
            
            await page.goto(url, { waitUntil: 'domcontentloaded' });
            await sleep(1000);

            // الضغط على رابط التسجيل
            const registerLink = await select(page).getElement('a.register-link');
            await registerLink.click();
            await sleep(1500);

            // ملء نموذج التسجيل
            await page.waitForSelector('input[name=email]', { timeout: 10000 });
            
            const emailInputs = await page.$$('input[name=email]');
            const passInputs = await page.$$('input[name=password]');
            
            // عادة الحقل الثاني هو للتسجيل (الأول للدخول)
            const emailField = emailInputs[emailInputs.length > 1 ? 1 : 0];
            const passField = passInputs[passInputs.length > 1 ? 1 : 0];
            
            await emailField.type(email, { delay: 50 });
            await passField.type(pass, { delay: 50 });
            await page.type('input[name=confirm-password]', pass, { delay: 50 });

            const registerBtn = await select(page).getElement('button:contains(REGISTER!)');
            await registerBtn.click();
            await sleep(2000);

            // التحقق من النتيجة
            const alreadyExists = await checkAccountExist(page);
            
            if (alreadyExists) {
                alreadyRegistered++;
                console.log(`   ⏭️ مسجل مسبقاً`);
            } else {
                successCount++;
                console.log(`   ✅ تم التسجيل بنجاح`);
            }

        } catch (e) {
            failedCount++;
            console.log(`   ❌ فشل: ${e.message}`);
        }

        await sleep(1500);
    }

    await page.close();
    await browser.close();

    // ملخص
    console.log('\n┌────────────────────────────────────────────┐');
    console.log('│              نتيجة التسجيل                 │');
    console.log('├────────────────────────────────────────────┤');
    console.log(`│  ✅ تم بنجاح:      ${String(successCount).padStart(2)}                    │`);
    console.log(`│  ⏭️ مسجل مسبقاً:  ${String(alreadyRegistered).padStart(2)}                    │`);
    console.log(`│  ❌ فشل:          ${String(failedCount).padStart(2)}                    │`);
    console.log('└────────────────────────────────────────────┘');

    if (successCount > 0 || alreadyRegistered > 0) {
        console.log('\n📧 الخطوة التالية:');
        console.log('   1. افتح بريدك الإلكتروني');
        console.log('   2. ابحث عن رسائل تأكيد من كل موقع');
        console.log('   3. اضغط روابط التأكيد في الرسائل');
        console.log('   4. ثم شغل: npm start للبدء في الجمع اليومي');
    }
    
    process.exit(0);
})();

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkAccountExist(page) {
    try {
        return await page.evaluate(() => {
            const errors = document.querySelectorAll('.error, .alert-danger, .text-danger');
            const existTexts = [
                'already been taken',
                'already registered',
                'cannot create more than one',
                'email exists',
                'already in use'
            ];
            for (const el of errors) {
                const text = el.innerText.toLowerCase();
                if (existTexts.some(t => text.includes(t))) return true;
            }
            return false;
        });
    } catch {
        return false;
    }
}
