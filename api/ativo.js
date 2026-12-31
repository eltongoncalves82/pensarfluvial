// Chamada 4 vezes por dia pelo Vercel (ver vercel.json) para o Supabase gratuito não entrar em pausa.
// Não lê nem altera dados. A chave é a pública, a mesma do index.html.
export async function GET() {
  const r = await fetch('https://aypqrtcbhozqjlojuicv.supabase.co/rest/v1/rpc/ativo', {
    method: 'POST',
    headers: { apikey: 'sb_publishable_SbIeiDgvsLXHqnvdIioJlw_xR2DIotm', 'Content-Type': 'application/json' },
    body: '{}',
  });
  return new Response(r.ok ? 'ativo' : 'erro', { status: r.ok ? 200 : 502 });
}
