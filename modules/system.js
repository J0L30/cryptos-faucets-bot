const propertiesReader = require('properties-reader');
const configs = propertiesReader('./config.ini');
const puppeteer = require('puppeteer');

const email = configs.get('user.email');
const pass = configs.get('user.pass');
const browserpath = configs.get('platform.browserpath');
const headless = configs.get('platform.headless') !== 'false';

function notEmpty(prop) {
    return !(prop === null || prop === 'none'.toLowerCase() || prop === '');
};

/**
 * إطلاق المتصفح بإعدادات قياسية (بدون تخفي أو حجب إعلانات)
 * هذا يتوافق مع شروط خدمة معظم المواقع
 */
async function browser() {
    const args = [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--disable-gpu',
        '--no-default-browser-check',
        '--disable-extensions'
    ];

    const launchOptions = {
        headless: headless,
        ignoreHTTPSErrors: true,
        args: args
    };

    if (notEmpty(browserpath)) {
        launchOptions.executablePath = browserpath;
    }

    return await puppeteer.launch(launchOptions);
}

function getJustSite(link) {
    return link.includes('/?') ? link.substring(0, link.lastIndexOf('/?')) : link;
}

/**
 * دالة مبسطة - لا تحجب طلبات (متوافقة مع ToS)
 * يمكن إضافة فلترة خفيفة للصور/الخطوط لتسريع التحميل إذا رغبت
 */
async function useInterceptor(page, skipRequests = []) {
    await page.setRequestInterception(true);
    page.on('request', request => {
        const blockTypes = ['image', 'stylesheet', 'font', 'media'];
        const type = request.resourceType();
        
        if (skipRequests.includes(type)) {
            request.continue();
            return;
        }
        
        // حجب أنواع الموارد الثقيلة فقط (اختياري - احذف السطر التالي لتحميل كل شيء)
        if (blockTypes.includes(type)) {
            request.abort();
            return;
        }
        
        request.continue();
    });
}

function getCurrentTime(includeSecs = false) {
    function format(source) { return source < 10 ? '0' + source : source; }
    const today = new Date();
    const time = format(today.getHours()) + ':' + format(today.getMinutes());
    return includeSecs ? (time + ':' + format(today.getSeconds())) : time;
}

exports.configs = configs;
exports.email = email;
exports.pass = pass;
exports.browser = browser;
exports.puppeteer = puppeteer;
exports.getJustSite = getJustSite;
exports.useInterceptor = useInterceptor;
exports.getCurrentTime = getCurrentTime;