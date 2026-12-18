// High-confidence known credential shapes, not a DLP guarantee. Never return matched values.
const patterns=[
 ['private-key-marker',/-----BEGIN (?:[A-Z0-9 ]+ )?PRIVATE KEY-----/],
 ['github-token',/\b(?:gh[pousr]_[A-Za-z0-9]{36,255}|github_pat_[A-Za-z0-9_]{30,255})\b/],
 ['aws-access-key',/\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
 ['google-api-key',/\bAIza[0-9A-Za-z_-]{35}\b/],
 ['slack-token',/\bxox[baprs]-[A-Za-z0-9-]{15,200}\b/],
 ['stripe-secret',/\b(?:sk_live_|rk_live_)[A-Za-z0-9]{16,200}\b/],
 ['credentialed-url',/\bhttps?:\/\/[^\s/@:]+:[^\s/@]+@[^\s/]+/i]
];
function credentialSignals(text){
 if(typeof text!=='string')throw Error('Credential scan accepts text only');
 return patterns.filter(([,pattern])=>pattern.test(text)).map(([id])=>id);
}
function assertPublicText(text){if(credentialSignals(text).length)throw Error('Public content contains a credential-shaped value; remove it, review privately, and rotate if exposed');}
module.exports={credentialSignals,assertPublicText};
