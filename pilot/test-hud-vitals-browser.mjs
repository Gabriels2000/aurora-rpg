import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {chromium} from 'playwright';

const browser = await chromium.launch({executablePath:process.env.AURORA_CHROMIUM_PATH});
try {
  const page = await browser.newPage({hasTouch:true, reducedMotion:'reduce'});
  await page.addStyleTag({path:'src/ui/mobile-layout.css'});
  const source = await readFile('src/ui/corner-hud.js','utf8');
  await page.addScriptTag({content:source.replace('export function','function')});
  for (const viewport of [{width:390,height:844},{width:844,height:390}]) {
    await page.setViewportSize(viewport);
    const states = await page.evaluate(()=>{
      const hud = mountCornerHud();
      const host = hud.element;
      return [100,25,55,100].map(hp=>{
        hud.update({hp});
        const row = host.querySelector('.ch-hp-row');
        return [host.dataset.hpState,host.querySelector('.ch-change').textContent,
          row.scrollWidth <= row.clientWidth,getComputedStyle(host.querySelector('.ch-fill')).transitionDuration];
      });
    });
    assert.deepEqual(states,[['normal','',true,'0s'],['low','−75',true,'0s'],
      ['mid','+30',true,'0s'],['normal','+45',true,'0s']]);
  }
} finally { await browser.close(); }
