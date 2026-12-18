const select = require('puppeteer-select');
const system = require('./system');
const sites = require('./sites');
const promo = require('./promo');

/**
 * بوت جمع العملات - نسخة مبسطة ومتوافقة مع شروط الاستخدام
 * يجمع من جميع المواقع المحددة في config.ini
 */
(async () => {
    const email = system.email;
    const pass = system.pass;
    const websites = sites.websites;

    console.log('╔═══════════════════════════════════════════════════╗');
    console.log('║           CRYPTO FAUCET BOT - BEGINNER EDITION    ║');
    console.log('╚═══════════════════════════════════════════════════╝');
    console.log('Email:   ' + email);
    console.log('Sites:   ' + websites.length);
    console.log('Mode:    ' + (system.configs.get('platform.headless') !== 'false' ? 'Headless' : 'Visible'));
    console.log('');

    // التحقق من صحة الإعدادات
    if (email === '<email>' || pass === '<pass>') {
        console.error('❌ خطأ: يرجى تعديل config.ini وإضافة بريدك الإلكتروني وكلمة المرور');
        process.exit(1);
    }

    while (true) {
        const browser = await system.browser();
        const promoCodes = await promo.getPromoCodes(await browser.newPage());
        const page = await browser.newPage();
        await page.setDefaultNavigationTimeout(60000);
        await system.useInterceptor(page);
        await page.setViewport({ width: 1280, height: 720 });

        console.log('┌────────────────────────────────────────────────────┐');
        console.log('│  محاولة جمع جديدة: ' + system.getCurrentTime() + '                    │');
        console.log('└────────────────────────────────────────────────────┘');

        let failedCount = 0;
        let successCount = 0;
        let alreadyClaimed = 0;
        let nextRetrySeconds = 3600; // افتراضي: ساعة واحدة

        for (let i = 0; i < websites.length; ++i) {
            const url = websites[i];
            const siteName = system.getJustSite(url);
            
            try {
                console.log(`\n[${i + 1}/${websites.length}] ${siteName}`);
                
                await page.goto(url, { waitUntil: 'domcontentloaded' });
                await sleep(1500);

                // تسجيل الدخول
                await login(page, email, pass);
                
                // التحقق والجمع
                const result = await claimIfAvailable(page, siteName);
                
                if (result === 'success') {
                    successCount++;
                    console.log(`   ✅ تم الجمع بنجاح`);
                } else if (result === 'already_claimed') {
                    alreadyClaimed++;
                    console.log(`   ⏳ تم الجمع مسبقاً - المحاولة التالية خلال ${formatTime(nextRetrySeconds)}`);
                }

                // تجربة الرموز الترويجية إذا مفعلة
                if (promoCodes.length > 0) {
                    await attemptPromoCodes(page, promoCodes);
                }

            } catch (e) {
                failedCount++;
                console.log(`   ❌ فشل: ${e.message}`);
            }
            
            // تأخير قصير بين المواقع لتجنب الحظر
            await sleep(2000);
        }

        await page.close();
        await browser.close();

        // ملخص المحاولة
        printSummary(successCount, alreadyClaimed, failedCount, websites.length);

        // تحديد وقت الانتظار التالي
        const waitTime = nextRetrySeconds > 60 ? nextRetrySeconds : 3600;
        console.log(`\n⏰ الانتظار ${formatTime(waitTime)} قبل المحاولة القادمة...\n`);
        await sleep(waitTime * 1000);
    }
})();

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

function formatTime(seconds) {
    if (seconds >= 3600) return `${Math.floor(seconds / 3600)} ساعة`;
    if (seconds >= 60) return `${Math.floor(seconds / 60)} دقيقة`;
    return `${seconds} ثانية`;
}

function printSummary(success, claimed, failed, total) {
    console.log('\n┌────────────────────────────────────────────┐');
    console.log('│                   ملخص                     │');
    console.log('├────────────────────────────────────────────┤');
    console.log(`│  ✅ تم الجمع:        ${String(success).padStart(2)} / ${total}              │`);
    console.log(`│  ⏳ تم مسبقاً:       ${String(claimed).padStart(2)} / ${total}              │`);
    console.log(`│  ❌ فشل:            ${String(failed).padStart(2)} / ${total}              │`);
    console.log('└────────────────────────────────────────────┘');
}

/**
 * تسجيل الدخول للموقع
 */
async function login(page, email, pass) {
    await page.waitForSelector('input[name=email]', { timeout: 10000 });
    await page.type('input[name=email]', email, { delay: 50 });
    await page.type('input[name=password]', pass, { delay: 50 });
    
    const loginBtn = await select(page).getElement('button:contains(LOGIN!)');
    await loginBtn.click();
    
    await page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 });
    await sleep(1000);
}

/**
 * التحقق من توفر الجمع وتنفيذه
 */
async function claimIfAvailable(page, siteName) {
    try {
        // التحقق من وجود زر ROLL
        const canRoll = await page.evaluate(() => {
            const wrapper = document.querySelector('.roll-wrapper');
            return wrapper && wrapper.style.display !== 'none';
        });

        if (!canRoll) {
            // قراءة وقت الانتظار
            const waitTime = await getCountdownSeconds(page);
            return { status: 'already_claimed', waitTime };
        }

        // الضغط على زر ROLL
        await page.evaluate(() => {
            const buttons = document.querySelectorAll('button');
            for (const btn of buttons) {
                if (btn.innerText.includes('ROLL')) {
                    btn.click();
                    return true;
                }
            }
            return false;
        });

        await sleep(3000);
        
        // قراءة الرصيد
        const balance = await getBalance(page);
        console.log(`   ${balance}`);
        
        return { status: 'success' };
    } catch (e) {
        throw new Error(`Claim failed: ${e.message}`);
    }
}

async function getBalance(page) {
    try {
        return 'Balance: ' + await page.evaluate(() => {
            const el = document.querySelector('.navbar-coins');
            return el ? el.innerText : 'غير متاح';
        });
    } catch {
        return 'Balance: غير متاح';
    }
}

async function getCountdownSeconds(page) {
    try {
        return await page.evaluate(() => {
            const el = document.querySelector('.timeout-container');
            if (!el) return 3600;
            const parts = el.innerText.split('\n');
            const mins = parseInt(parts[0]) || 0;
            const secs = parseInt(parts[2]) || 0;
            return mins * 60 + secs;
        });
    } catch {
        return 3600;
    }
}

/**
 * تجربة الرموز الترويجية (اختياري)
 */
async function attemptPromoCodes(page, promoCodes) {
    if (promoCodes.length === 0) return;

    console.log('   🎁 تجربة الرموز الترويجية...');
    const timestamp = Date.now();

    for (const [code, expiry] of promoCodes) {
        if (timestamp >= expiry) continue;

        try {
            await page.waitForSelector('input[name=hash]', { timeout: 5000 });
            await page.type('input[name=hash]', code, { delay: 100 });
            
            const goBtn = await select(page).getElement('button:contains(Go!)');
            await goBtn.click();
            await page.waitForNavigation({ timeout: 15000 });
            await sleep(1000);

            // التحقق مما إذا كان الرمز يعمل
            const canRollAgain = await page.evaluate(() => {
                const wrapper = document.querySelector('.roll-wrapper');
                return wrapper && wrapper.style.display !== 'none';
            });

            if (canRollAgain) {
                await page.evaluate(() => {
                    const buttons = document.querySelectorAll('button');
                    for (const btn of buttons) {
                        if (btn.innerText.includes('ROLL')) btn.click();
                    }
                });
                await sleep(2000);
                console.log(`   ✅ رمز مفعل: ${code}`);
            }
        } catch (e) {
            // تجاهل أخطاء الرموز المنتهية/المستخدمة
        }
    }
    console.log('   🎁 انتهى تجربة الرموز');
}
