const $ = id => document.getElementById(id);
const RULES = [
  {w:15, sev:'md', t:'Urgent / threatening language', re:/\b(urgent|immediately|within 24 hours|suspended|locked|final notice|act now|expires? today|verify now|limited time)\b/i},
  {w:20, sev:'hi', t:'Asks for credentials or sensitive data', re:/\b(password|otp|pin|cvv|ssn|aadhaar|pan card|card number|bank details|login details|verify your (account|identity))\b/i},
  {w:12, sev:'md', t:'Generic greeting (no real name)', re:/\b(dear (customer|user|client|member|account holder)|valued customer)\b/i},
  {w:15, sev:'hi', t:'Money / prize / gift-card bait', re:/\b(lottery|you (have )?won|prize|gift card|refund|inheritance|bitcoin|crypto giveaway|wire transfer)\b/i},
  {w:15, sev:'hi', t:'Risky attachment type mentioned', re:/\.(exe|scr|bat|js|vbs|zip|rar|iso|docm|xlsm)\b/i},
  {w:8, sev:'md', t:'Click-here style call to action', re:/\b(click (here|below|the link)|tap here|login here|update (your )?(account|payment))\b/i}
];
const BRANDS = ['paypal','microsoft','google','amazon','apple','netflix','sbi','hdfc','icici','facebook','instagram','dhl','fedex'];
const SHORT = /(bit\.ly|tinyurl\.com|t\.co|goo\.gl|is\.gd|cutt\.ly|rb\.gy|ow\.ly)/i;

function localScan(from, subj, body){
  const text = subj + '\n' + body, flags = []; let score = 0;
  RULES.forEach(r => { if(r.re.test(text)){ score += r.w; flags.push({sev:r.sev, t:r.t}); } });
  const urls = text.match(/https?:\/\/[^\s)>"']+/gi) || [];
  urls.forEach(u => {
    let host=''; try{ host = new URL(u).hostname.toLowerCase(); }catch(e){ return; }
    if(/^\d{1,3}(\.\d{1,3}){3}$/.test(host)){ score+=22; flags.push({sev:'hi', t:'Link uses a raw IP address: '+host}); }
    else if(SHORT.test(host)){ score+=12; flags.push({sev:'md', t:'URL shortener hides destination: '+host}); }
    else if(host.startsWith('xn--') || host.includes('xn--')){ score+=20; flags.push({sev:'hi', t:'Punycode (look-alike) domain: '+host}); }
    else if(/[a-z]+[-.](secure|verify|login|update|account)/.test(host) || (host.match(/-/g)||[]).length>=2){ score+=14; flags.push({sev:'md', t:'Suspicious domain pattern: '+host}); }
    if(u.startsWith('http://')){ score+=6; flags.push({sev:'md', t:'Unencrypted (http) link: '+host}); }
    if(/@/.test(u.split('//')[1]||'')){ score+=15; flags.push({sev:'hi', t:'"@" trick inside URL'}); }
  });
  if(from){
    const dom = (from.split('@')[1]||'').toLowerCase();
    BRANDS.forEach(b => {
      const fake = dom.includes(b.replace(/[aeio]/g,c=>({a:'4',e:'3',i:'1',o:'0'}[c]))) || (dom.includes(b) && !new RegExp('(^|\\.)'+b+'\\.(com|in|co\\.in|net|org)$').test(dom));
      if(fake){ score+=25; flags.push({sev:'hi', t:'Sender domain imitates "'+b+'": '+dom}); }
    });
    if(/\d/.test(dom.split('.')[0]) && !flags.some(f=>f.t.includes('imitates'))){ score+=8; flags.push({sev:'md', t:'Digits in sender domain: '+dom}); }
  }
  if((text.match(/!/g)||[]).length>=3){ score+=6; flags.push({sev:'md', t:'Excessive exclamation marks'}); }
  const caps = (text.match(/\b[A-Z]{5,}\b/g)||[]).length;
  if(caps>=3){ score+=6; flags.push({sev:'md', t:'Many ALL-CAPS words'}); }
  return {score:Math.min(100,score), flags};
}

function verdictFor(p){
  if(p>=60) return ['🚨 Likely PHISHING','var(--bad)','Do not click links or reply. Report and delete.'];
  if(p>=30) return ['⚠️ Suspicious','var(--warn)','Verify the sender through an official channel first.'];
  return ['✅ Looks safe','var(--ok)','No strong phishing signs found, but stay careful.'];
}

function render(p){
  const [v,c,s] = verdictFor(p);
  $('pct').textContent = p; $('verdict').textContent = v; $('verdict').style.color = c; $('vsub').textContent = s;
  $('gauge').style.setProperty('--p', p); $('gauge').style.setProperty('--c', c);
}

async function analyze(){
  const from=$('from').value.trim(), subj=$('subj').value.trim(), body=$('body').value.trim();
  if(!body){ $('body').focus(); return; }
  const r = localScan(from, subj, body);
  $('out').classList.remove('hide'); render(r.score);
  const ul = $('flags'); ul.textContent='';
  if(!r.flags.length){ const li=document.createElement('li'); li.textContent='No rule-based red flags detected.'; ul.appendChild(li); }
  r.flags.forEach(f => { const li=document.createElement('li'); li.className=f.sev; li.textContent=f.t; ul.appendChild(li); });
  const ai = $('ai'); ai.textContent = 'Running AI analysis…';
  $('go').disabled = true;
  try{
    const resp = await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({from,subj,body})});
    if(!resp.ok) throw new Error('backend');
    const res = await resp.json();
    const risk = Math.max(0, Math.min(100, Number(res.risk)||0));
    render(Math.round((r.score + risk*1.5)/2.5));
    ai.textContent=''; ai.classList.remove('muted');
    const h = document.createElement('div'); h.textContent = 'AI verdict: ' + String(res.verdict) + ' (AI risk ' + risk + '%)'; h.style.fontWeight='600'; ai.appendChild(h);
    const l = document.createElement('ul');
    (Array.isArray(res.reasons)?res.reasons:[]).slice(0,6).forEach(x => { const li=document.createElement('li'); li.textContent=String(x); l.appendChild(li); });
    ai.appendChild(l);
    const a = document.createElement('p'); a.textContent = String(res.advice||''); ai.appendChild(a);
  }catch(e){
    ai.textContent = 'AI analysis unavailable. Start the backend (python app.py) with your API key. Rule-based result shown above.';
  }finally{ $('go').disabled = false; }
}

$('go').onclick = analyze;
$('clr').onclick = () => { ['from','subj','body'].forEach(i=>$(i).value=''); $('out').classList.add('hide'); };
$('s1').onclick = () => {
  $('from').value='security@paypa1-support.com'; $('subj').value='URGENT: Your account will be suspended!!!';
  $('body').value='Dear Customer,\n\nWe detected unusual activity. Verify your account immediately within 24 hours or it will be locked.\nClick here: http://192.168.44.12/paypal/login\nEnter your password and card number to confirm.\n\nPayPal Security Team';
};
$('s2').onclick = () => {
  $('from').value='priya@mycompany.com'; $('subj').value='Meeting notes from Monday';
  $('body').value='Hi Karthik,\n\nSharing the notes from Monday\'s project sync. Let me know if I missed anything. We meet again on Thursday at 3 PM.\n\nThanks,\nPriya';
};
