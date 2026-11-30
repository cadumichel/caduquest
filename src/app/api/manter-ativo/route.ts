import { NextResponse, type NextRequest } from "next/server";
import { criarClienteAdmin } from "@/lib/supabase/admin";

/**
 * Chamado uma vez por dia pelo Cron da Vercel (vercel.json). Faz uma consulta
 * leve (lê 1 linha) para o projeto gratuito do Supabase não ser pausado por
 * inatividade (pausa após 1 semana sem acesso, por exemplo nas férias).
 * Há um segundo agendamento independente no GitHub Actions
 * (.github/workflows/manter-supabase-ativo.yml).
 */
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const segredo = process.env.CRON_SECRET;
  if (!segredo || request.headers.get("authorization") !== `Bearer ${segredo}`) {
    return new NextResponse("Não autorizado", { status: 401 });
  }
  const { error } = await criarClienteAdmin().from("escolas").select("id").limit(1);
  if (error) {
    console.error("[manter-ativo] falha na consulta ao Supabase:", error.message);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
  console.log("[manter-ativo] consulta ao Supabase ok");
  return NextResponse.json({ ok: true });
}
