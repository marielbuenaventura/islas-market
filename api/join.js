/*
 * POST /api/join
 * A sign-up from the website or the app. Sends two emails through Resend, the mail service Islas Tech already uses:
 *   1. to the Islas team, with everything the person typed (this is the record of the sign-up)
 *   2. to the person, an Islas Market welcome that fits their role
 * Needs RESEND_API_KEY in this project's Vercel settings. Without it, or if Resend is down, this answers with an
 * error and the page saves the sign-up in the old Google Form instead (site/signup.js), so nobody is lost.
 * Sent from islastech.tech because that domain is the one set up in Resend. To send from islasmarket.com, add that
 * domain in Resend first, then change FROM.
 */
const FROM = 'Islas Market <market@islastech.tech>';
const TEAM = 'info@islastech.tech';
const SITE = 'https://www.islasmarket.com';
const TOOLS = 'https://www.islastech.tech/app/?src=islasmarket-email';
const CONSENT = 'I agree Islas Tech can email me about Islas Market and early access. I can unsubscribe anytime.';
const ROLES = ['Creator', 'Chef', 'Organizer', 'Supplier', 'Sponsor', 'Attendee', 'Investor'];
const FIELDS = [['name', 'Name', 80], ['email', 'Email', 120], ['role', 'Role', 20], ['business', 'Business', 120], ['city', 'City', 120],
  ['whatsapp', 'WhatsApp', 40], ['language', 'Language', 30], ['heard', 'Heard about us', 120], ['feedback', 'Feedback', 2000], ['hook', 'Details', 2000]];
const PER_PERSON = 5, PER_DAY = 60;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const okEmail = e => /^[^\s@<>",;]+@[^\s@<>",;]+\.[^\s@<>",;]{2,}$/.test(e);
/* Typed words that go into an email to someone else's inbox: no links, so the form can't be used to send spam. */
const plain = (s, max) => (/https?:|www\.|\/\/|[<>@]|\.[a-z]{2,}(\b|\/)/i.test(s) ? '' : s).slice(0, max);

/* Soft limits. Each running copy of this function counts for itself, so they slow abuse down rather than stop it. */
let today = '', seen = {};
function count(key) {
  const d = new Date().toISOString().slice(0, 10);
  if (d !== today) { today = d; seen = {}; }
  return (seen[key] = (seen[key] || 0) + 1);
}

function read(body) {
  let b = body;
  if (typeof b === 'string') { try { b = JSON.parse(b); } catch (e) { b = null; } }
  if (!b || typeof b !== 'object') b = {};
  const v = {};
  FIELDS.forEach(([k, , max]) => { v[k] = typeof b[k] === 'string' ? b[k].trim().slice(0, max) : ''; });
  if (!ROLES.includes(v.role)) v.role = 'Attendee';
  v.consent = b.consent === CONSENT;
  v.bot = !!b.website;
  return v;
}

/* What happens next, for each role */
const PAGE = { Creator: 'profile', Chef: 'profile', Organizer: 'market page', Supplier: 'supplier profile' };
function next(v) {
  if (/profile request/.test(v.hook)) return [
    'Reply to this email with your logo and 3 to 6 photos' + (v.role === 'Supplier' ? ', and a price list if you have one.' : '.'),
    'We check every page by hand.',
    'We email you when yours is live.'];
  return {
    Organizer: ['Make a free poster for your market in the Sell tab.', 'Ask for your free market page there too. We check it, then email you when it\'s live.'],
    Creator: ['Look for your next market in the Markets tab.', 'Make a free poster for your stall in the Sell tab, and ask for your free profile.'],
    Chef: ['Look for your next market in the Markets tab.', 'Make a free poster in the Sell tab, and ask for your free profile.'],
    Supplier: ['Make a free poster in the Sell tab.', 'Ask for your free supplier profile there, so markets can see what you offer.'],
    Sponsor: ['Reply and tell us what you\'d love to support. Mariel reads every email.'],
    Investor: ['Mariel will reach out to set up a chat.'],
    Attendee: ['Pick your city and tap a heart to save an event.', 'Collect a stamp for every city you visit, and play market bingo.']
  }[v.role];
}

function welcome(v) {
  const name = plain(v.name.split(/\s+/)[0], 30) || 'there', biz = plain(v.business, 80), steps = next(v);
  const asked = /profile request/.test(v.hook);
  const lead = asked
    ? 'We got your request for a free ' + PAGE[v.role] + (biz ? ' for ' + biz : '') + '. Thank you!'
    : 'Thank you for joining Islas Market. It\'s one place to find food markets, festivals and the people who make them.';
  const sells = ['Creator', 'Chef', 'Organizer', 'Supplier'].includes(v.role);
  const why = 'You\'re getting this because this email was used to sign up for Islas Market. Not you, or changed your mind? Reply "unsubscribe" and we\'ll remove you.';
  const a = (url, words) => '<a href="' + url + '" style="color:#0F6E6A;font-weight:bold">' + words + '</a>';
  const awning = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' + Array.from({ length: 12 }, (_, i) =>
    '<td height="18" style="height:18px;line-height:18px;font-size:0;background:' + (i % 2 ? '#FFFFFF' : '#D9573B') + ';border-radius:0 0 12px 12px">&nbsp;</td>').join('') + '</tr></table>';
  const html = '<div style="background:#FBF6EE;padding:24px 12px;font-family:\'Noto Sans\',\'Segoe UI\',Helvetica,Arial,sans-serif;color:#1F2A27">' +
    '<div style="max-width:560px;margin:0 auto;background:#FFFFFF;border-radius:16px;overflow:hidden">' +
    '<div style="background:#0A4F4C;padding:20px 26px"><img src="' + SITE + '/icons/icon-192.png" width="44" height="44" alt="" style="vertical-align:middle;border-radius:12px;margin-right:12px">' +
    '<span style="font-family:Fraunces,Georgia,serif;font-size:24px;font-weight:bold;color:#FFFFFF;vertical-align:middle">Islas Market</span></div>' + awning +
    '<div style="padding:22px 26px 26px;font-size:16px;line-height:1.55"><h1 style="font-family:Fraunces,Georgia,serif;font-size:26px;line-height:1.25;margin:0 0 12px">Hi ' + esc(name) + ', welcome to the market!</h1>' +
    '<p style="margin:0 0 16px">' + esc(lead) + '</p>' +
    '<div style="background:#E3F1EE;border-radius:12px;padding:16px 18px;margin:0 0 20px"><b>What\'s next</b><ol style="margin:8px 0 0;padding-left:20px">' + steps.map(s => '<li style="margin:0 0 6px">' + esc(s) + '</li>').join('') + '</ol></div>' +
    '<p style="margin:0 0 20px"><a href="' + SITE + '/app/" style="display:inline-block;background:#F2A31B;color:#1F2A27;font-weight:bold;text-decoration:none;padding:13px 24px;border-radius:999px">Open the app, it\'s free</a></p>' +
    (sells ? '<p style="margin:0 0 16px">Selling food? Work out what each dish really costs with ' + a(TOOLS, 'the Islas Tech app (free)') + '.</p>' : '') +
    '<p style="margin:0 0 16px">We\'re just getting started, in Toronto first. Tell us what you\'d love to see: reply, and it comes straight to us.</p>' +
    '<p style="margin:0">Warmly,<br>Mariel<br><span style="color:#4A5753">Founder, Islas Tech</span></p></div>' +
    '<div style="background:#F6EFE3;padding:16px 26px;font-size:13px;line-height:1.5;color:#4A5753">Islas Market by Islas Tech, Toronto, Canada<br>' + a(SITE, 'islasmarket.com') + ' · ' + a('https://www.instagram.com/islasmarket', 'Instagram @islasmarket') + '<br>' + why + '</div></div></div>';
  const text = 'Hi ' + name + ', welcome to the market!\n\n' + lead + '\n\nWhat\'s next\n' + steps.map((s, i) => (i + 1) + '. ' + s).join('\n') +
    '\n\nOpen the app, it\'s free: ' + SITE + '/app/\n\n' + (sells ? 'Selling food? Work out what each dish really costs with the Islas Tech app (free): ' + TOOLS + '\n\n' : '') +
    'We\'re just getting started, in Toronto first. Tell us what you\'d love to see: reply, and it comes straight to us.\n\nWarmly,\nMariel\nFounder, Islas Tech\n\nIslas Market by Islas Tech, Toronto, Canada\n' + SITE + '\nInstagram: @islasmarket\n' + why;
  return { from: FROM, to: [v.email], reply_to: TEAM, subject: asked ? 'We got your request, ' + name + '!' : 'Welcome to Islas Market, ' + name + '!', html, text,
    headers: { 'List-Unsubscribe': '<mailto:' + TEAM + '?subject=unsubscribe>' } };
}

function teamCopy(v, at) {
  const when = at.toLocaleString('en-CA', { timeZone: 'America/Toronto', dateStyle: 'medium', timeStyle: 'short' }) + ' (Toronto time)';
  const rows = FIELDS.map(([k, label]) => [label, v[k]]).filter(r => r[1]).concat([['Agreed to', CONSENT], ['When', when]]);
  return { from: 'Islas Market sign-ups <market@islastech.tech>', to: [TEAM], reply_to: v.email,
    subject: ('New ' + v.role.toLowerCase() + ': ' + (v.business || v.name) + (v.city ? ' (' + v.city + ')' : '')).replace(/\s+/g, ' ').slice(0, 140),
    text: rows.map(r => r[0] + ': ' + r[1]).join('\n'),
    html: '<div style="font-family:Helvetica,Arial,sans-serif;font-size:15px;line-height:1.5;color:#1F2A27;max-width:600px"><h2 style="color:#0A4F4C;margin:0 0 12px">New Islas Market sign-up</h2>' +
      rows.map(r => '<p style="margin:0 0 8px;white-space:pre-wrap"><b>' + esc(r[0]) + ':</b> ' + esc(r[1]) + '</p>').join('') +
      '<p style="color:#4A5753">They are sent the Islas Market welcome email too. Reply to this email to write to them.</p></div>' };
}

async function mail(key, body) {
  try {
    const r = await fetch('https://api.resend.com/emails', { method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!r.ok) console.error('Resend said', r.status);
    return r.ok;
  } catch (e) { console.error('Resend did not answer'); return false; }
}

module.exports = async function join(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  const end = (code, body) => res.status(code).json(body);
  if (req.method !== 'POST') return end(405, { error: 'POST only' });
  const v = read(req.body);
  if (v.bot) return end(200, { ok: true });
  if (!v.name || !okEmail(v.email) || !v.consent) return end(400, { error: 'Name, email and consent are needed.' });
  const key = process.env.RESEND_API_KEY;
  if (!key) return end(503, { error: 'mail-not-set-up' });
  const ip = String(req.headers['x-real-ip'] || req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'x';
  if (count('ip:' + ip) > PER_PERSON * 4 || count('to:' + v.email.toLowerCase()) > PER_PERSON || count('all') > PER_DAY) return end(429, { error: 'Too many sign-ups today.' });
  // The team's copy is the record, so it goes first. If it fails, the page uses the Google Form.
  if (!await mail(key, teamCopy(v, new Date()))) return end(502, { error: 'mail-failed' });
  return end(200, { ok: true, welcomed: await mail(key, welcome(v)) });
};
module.exports.welcome = welcome;
module.exports.teamCopy = teamCopy;
module.exports.read = read;
