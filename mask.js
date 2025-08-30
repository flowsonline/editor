export default async function handler(req, res) {
  if (req.method !== 'POST') { res.status(405).json({error:'Method not allowed'}); return; }
  // Simple rectangle mask builder (not used if /api/edit builds it inline). Kept as example.
  res.status(200).json({ ok:true });
}
