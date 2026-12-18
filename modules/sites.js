const propertiesReader = require('properties-reader');
const configs = propertiesReader('./config.ini');

/**
 * قراءة روابط الإحالة من config.ini
 * لتغيير الروابط: عدل قسم [referrals] في config.ini
 */
function getReferralSites() {
    const sites = [];
    const referrals = ['btc', 'eth', 'ltc', 'usdt', 'usdc', 'bnb', 'link', 'neo', 'ada', 'doge', 'tron', 'dash', 'xrp', 'nem'];
    
    for (const key of referrals) {
        const url = configs.get(`referrals.${key}`);
        if (url && url.includes('http')) {
            sites.push(url);
        }
    }
    return sites;
}

exports.websites = getReferralSites();
exports.getReferralSites = getReferralSites;