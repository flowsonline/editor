import { createCanvas } from 'canvas';

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({error:'Method not allowed'}); return; }
  try {
    const { mode='generate', prompt='', srcUrl='', rect=null, sizeFromAR='1/1' } = req.body || {};
    const OPENAI_API_KEY = process.env.ALPHA_AI_FLOWS;
    if (!OPENAI_API_KEY) return res.status(500).json({error:'Missing API key env (ALPHA_AI_FLOWS)'});

    const size = sizeFromAR==='9/16' ? '1024x1792' : (sizeFromAR==='16/9' ? '1792x1024' : '1024x1024');

    if (mode === 'generate') {
      const gen = await fetch('https://api.openai.com/v1/images/generations', {
        method:'POST',
        headers:{ 'Authorization':`Bearer ${OPENAI_API_KEY}`, 'Content-Type':'application/json' },
        body: JSON.stringify({ model:'gpt-image-1', prompt, size })
      });
      const gj = await gen.json();
      const b64 = gj?.data?.[0]?.b64_json;
      if(!b64) return res.status(500).json({error:'No image'});
      return res.status(200).json({ url: `data:image/png;base64,${b64}` });
    }

    // EDIT path: build optional rectangular mask (server-side) when rect is provided
    // If a rect is provided, we expect the client image natural size; we can't read it server-side,
    // so we approximate mask from the generation size canvas (same aspect) which is sufficient for edits.
    let maskBuf = null;
    if (rect) {
      const [w,h] = size.split('x').map(n=>parseInt(n,10));
      const canvas = createCanvas(w,h); const ctx = canvas.getContext('2d');
      ctx.fillStyle = 'black'; ctx.fillRect(0,0,w,h);
      ctx.fillStyle = 'white';
      ctx.fillRect(rect.x*w, rect.y*h, rect.w*w, rect.h*h);
      maskBuf = canvas.toBuffer('image/png');
    }

    // Turn srcUrl (data URL or remote) into Buffer
    let imgBuf;
    if (srcUrl.startsWith('data:')) {
      imgBuf = Buffer.from(srcUrl.split(',')[1], 'base64');
    } else {
      const b = await fetch(srcUrl); const arr = await b.arrayBuffer(); imgBuf = Buffer.from(arr);
    }

    const form = new FormData();
    form.append('model','gpt-image-1');
    form.append('prompt', prompt || 'Edit the image according to instructions.');
    form.append('size', size);
    form.append('image', new Blob([imgBuf], { type:'image/png' }), 'image.png');
    if (maskBuf) form.append('mask', new Blob([maskBuf], { type:'image/png' }), 'mask.png');

    const r = await fetch('https://api.openai.com/v1/images/edits', {
      method:'POST',
      headers:{ 'Authorization':`Bearer ${OPENAI_API_KEY}` },
      body: form
    });
    const j = await r.json();
    const b64 = j?.data?.[0]?.b64_json;
    if(!b64) return res.status(500).json({error:'No image from edit', details:j});
    return res.status(200).json({ url: `data:image/png;base64,${b64}` });
  } catch (err) {
    res.status(500).json({error:String(err)});
  }
}
