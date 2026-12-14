// netlify/functions/lib/leadguard.js
// Shared lead-quality guards to block fake / test form submissions:
// disposable email domains and invalid or obviously-fake US phone numbers.

// Common disposable / throwaway email domains (bots and testers use these).
const DISPOSABLE = new Set([
  "euploading.com","mailinator.com","guerrillamail.com","guerrillamail.net","sharklasers.com",
  "10minutemail.com","10minutemail.net","tempmail.com","temp-mail.org","tempmailo.com",
  "throwawaymail.com","yopmail.com","getnada.com","nada.email","trashmail.com","trashmail.net",
  "maildrop.cc","dispostable.com","fakeinbox.com","mailnesia.com","mohmal.com","emailondeck.com",
  "mintemail.com","spam4.me","tempr.email","mailcatch.com","inboxbear.com","grr.la","pokemail.net",
  "spamgourmet.com","fakemailgenerator.com","mail-temp.com","tmpmail.org","tmpmail.net","moakt.com",
  "burnermail.io","einrot.com","cs.email","33mail.com","mytemp.email","tempail.com","fakemail.net",
  "discard.email","tmail.ws","maileater.com","wegwerfmail.de","emltmp.com","vomoto.com","inboxkitten.com",
]);

function emailDomain(email) {
  const m = String(email || "").toLowerCase().trim().match(/@([^@\s]+)$/);
  return m ? m[1] : "";
}
function isPlausibleEmail(email) {
  return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(String(email || "").trim());
}
function isDisposableEmail(email) {
  return DISPOSABLE.has(emailDomain(email));
}

// Return the 10 significant digits of a US phone, or null if not 10/11-digit.
function phoneDigits(phone) {
  let d = String(phone || "").replace(/\D/g, "");
  if (d.length === 11 && d[0] === "1") d = d.slice(1);
  return d.length === 10 ? d : null;
}
// Valid US number by NANP rules + reject the common fakes (555-numbers,
// repeated digits, sequential, 0/1 leading area or exchange).
function isValidUsPhone(phone) {
  const d = phoneDigits(phone);
  if (!d) return false;
  const area = d.slice(0, 3), exch = d.slice(3, 6), line = d.slice(6);
  if (area[0] === "0" || area[0] === "1") return false;   // area code can't start 0/1
  if (area === "555") return false;                       // no 555 area code
  if (exch[0] === "0" || exch[0] === "1") return false;   // exchange can't start 0/1
  if (exch === "555" && line >= "0100" && line <= "0199") return false; // 555-01xx reserved for fiction
  if (/^(\d)\1{9}$/.test(d)) return false;                // all same digit (1111111111)
  if (d === "1234567890" || d === "0123456789") return false; // sequential
  return true;
}

module.exports = { emailDomain, isPlausibleEmail, isDisposableEmail, phoneDigits, isValidUsPhone };
