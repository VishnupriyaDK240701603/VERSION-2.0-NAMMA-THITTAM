import fs from 'fs';
const files = ['supabase/seed/schemes.ts', 'supabase/seed/schemes_new_additions.ts'];
let urls = [];
for (const file of files) {
  if (fs.existsSync(file)) {
    const content = fs.readFileSync(file, 'utf8');
    const matches = content.match(/https?:\/\/[^\s\"\'\\]+/g) || [];
    urls.push(...matches);
  }
}
const uniqueUrls = [...new Set(urls)];
console.log('Total unique URLs:', uniqueUrls.length);

async function checkUrls() {
  for (const url of uniqueUrls) {
    try {
      const res = await fetch(url, { method: 'GET', signal: AbortSignal.timeout(5000) });
      const text = await res.text();
      if (text.toLowerCase().includes('godaddy') || text.toLowerCase().includes('parked')) {
        console.log('Suspicious URL:', url);
      }
    } catch(e) {
      console.log('Error URL:', url, e.message);
    }
  }
}
checkUrls();
