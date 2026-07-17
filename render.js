const BACKGROUNDS = {
  grad1: 'linear-gradient(160deg,#f4e3cf,#e7b98f)',
  grad2: 'linear-gradient(160deg,#dfe9e3,#a9c9bb)',
  grad3: 'linear-gradient(160deg,#e9d6f2,#c9a3dd)',
  grad4: 'linear-gradient(160deg,#fde3e1,#f5a89f)',
  solid1: '#faf6ee',
  solid2: '#1c1c1c',
  grad5: 'linear-gradient(160deg,#d8e4f2,#a9c2e0)',
  grad6: 'linear-gradient(160deg,#2c2c2c,#54423a)',
};

function escHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function fontFamily(f) {
  if (f === 'f1') return "'Rakkas',serif";
  return "'Tajawal',sans-serif";
}

function renderPublicPage({ username, profile, theme, blocks }) {
  const dark = theme.mode === 'dark';
  const textColor = dark ? '#f4ecdf' : '#2b241d';
  const bgCss = BACKGROUNDS[theme.bg] || BACKGROUNDS.grad1;

  let btnBg, btnBorder, btnColor;
  if (theme.fill === 'solid') { btnBg = theme.accent; btnBorder = 'transparent'; btnColor = '#fff'; }
  else if (theme.fill === 'outline') { btnBg = 'transparent'; btnBorder = theme.accent; btnColor = dark ? '#fff' : theme.accent; }
  else { btnBg = dark ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.55)'; btnBorder = dark ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.7)'; btnColor = textColor; }

  const radius = theme.shape === 'pill' ? '999px' : theme.shape === 'soft' ? '12px' : '2px';

  let blocksHtml = '';
  for (const blk of blocks) {
    if (blk.type === 'link') {
      const href = /^https?:\/\//i.test(blk.url || '') ? blk.url : '#';
      blocksHtml += `<a class="p-link" target="_blank" rel="noopener noreferrer" href="${escHtml(href)}" style="background:${btnBg};border:1.5px solid ${btnBorder};color:${btnColor};border-radius:${radius}">
        <span class="p-ic">${escHtml(blk.icon || '🔗')}</span><span>${escHtml(blk.title) || 'رابط'}</span>
      </a>`;
    } else if (blk.type === 'heading') {
      blocksHtml += `<div class="p-heading" style="font-family:${fontFamily(theme.font)}">${escHtml(blk.text) || ''}</div>`;
    } else if (blk.type === 'divider') {
      blocksHtml += `<div class="p-divider"></div>`;
    } else if (blk.type === 'image' && blk.url) {
      blocksHtml += `<div class="p-image"><img src="${escHtml(blk.url)}" alt=""></div>`;
    }
  }

  return `<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${escHtml(profile.name)} — @${escHtml(username)}</title>
<meta name="description" content="${escHtml(profile.bio)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Rakkas&family=Tajawal:wght@300;400;500;700;900&display=swap" rel="stylesheet">
<style>
  *{box-sizing:border-box;}
  body{margin:0;min-height:100vh;background:${bgCss};color:${textColor};font-family:'Tajawal',sans-serif;display:flex;justify-content:center;padding:48px 18px;}
  .page{width:100%;max-width:420px;display:flex;flex-direction:column;align-items:center;}
  .p-avatar{width:92px;height:92px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:40px;background:${dark ? 'rgba(255,255,255,0.12)' : 'rgba(255,255,255,0.55)'};border:3px solid ${dark ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.7)'};margin-bottom:16px;}
  .p-name{font-weight:900;font-size:21px;margin:0 0 6px;text-align:center;font-family:${fontFamily(theme.font)};}
  .p-bio{font-size:14px;text-align:center;opacity:.85;margin:0 0 26px;line-height:1.8;max-width:300px;}
  .p-blocks{width:100%;display:flex;flex-direction:column;gap:13px;}
  .p-link{display:flex;align-items:center;gap:10px;padding:15px 20px;font-size:14.5px;font-weight:700;text-decoration:none;color:inherit;}
  .p-heading{font-size:21px;text-align:center;margin:10px 0 -2px;}
  .p-divider{width:100%;height:1px;background:currentColor;opacity:.25;margin:6px 0;}
  .p-image{width:100%;border-radius:14px;overflow:hidden;}
  .p-image img{width:100%;display:block;object-fit:cover;max-height:220px;}
  .footer-note{font-size:11px;text-align:center;opacity:.55;margin-top:30px;}
  .footer-note a{color:inherit;}
</style>
</head>
<body>
  <div class="page">
    <div class="p-avatar">${escHtml(profile.avatar || '👤')}</div>
    <p class="p-name">${escHtml(profile.name) || '—'}</p>
    <p class="p-bio">${escHtml(profile.bio) || ''}</p>
    <div class="p-blocks">${blocksHtml}</div>
    <div class="footer-note">صُنعت بواسطة <a href="/">صفحتي</a> 🌿</div>
  </div>
</body>
</html>`;
}

module.exports = { renderPublicPage };
