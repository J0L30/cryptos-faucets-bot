const system = require('./system');

/**
 * جلب الرموز الترويجية من تويتر (اختياري)
 * يمكن تعطيله من config.ini: checkpromo=false
 */
async function getPromoCodes(page) {
    const checkPromo = system.configs.get('platform.checkpromo');
    if (checkPromo === 'false' || checkPromo === false) {
        console.log('🎁 فحص الرموز الترويجية: معطل');
        page.close();
        return [];
    }

    const website = 'https://twitter.com/cryptosfaucets';
    
    console.log('\n🎁 فحص الرموز الترويجية...');
    await system.useInterceptor(page);
    
    try {
        await page.goto(website, { waitUntil: 'domcontentloaded', timeout: 30000 });
        await sleep(2000);

        const promoCodes = await page.evaluate(() => {
            const codes = [];
            // البحث في النصوص عن رموز ترويجية
            const walker = document.createTreeWalker(
                document.body,
                NodeFilter.SHOW_TEXT,
                null,
                false
            );
            
            let node;
            while (node = walker.nextNode()) {
                const text = node.textContent.trim();
                if (text.includes('FREE ROLL PROMO CODE') || text.includes('PROMO CODE')) {
                    // محاولة استخراج الرمز والتاريخ
                    const match = text.match(/([A-Z0-9]{8,})\s+Valid until\s+([^<\n]+)/i);
                    if (match) {
                        const expiry = Date.parse(match[2].replace(/[ap]m/gi, '').trim());
                        if (!isNaN(expiry)) {
                            codes.push([match[1], expiry]);
                        }
                    }
                }
            }
            return codes;
        });

        page.close();
        console.log(`   ${promoCodes.length} رمز(ة) ترويجية تم العثور عليها`);
        return promoCodes;
        
    } catch (e) {
        console.log(`   ⚠️ تعذر جلب الرموز: ${e.message}`);
        page.close();
        return [];
    }
}

function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

exports.getPromoCodes = getPromoCodes;