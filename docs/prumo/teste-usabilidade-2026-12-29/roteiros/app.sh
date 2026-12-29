# Compila e liga a cópia do site apontada para o banco de mentira, sem nenhuma chave de envio ou medição.
S=/c/Users/vitor/AppData/Local/Temp/claude/s/813142661706/scratchpad
cd "$S/app"
export NEXT_PUBLIC_SUPABASE_URL=http://localhost:5599 NEXT_PUBLIC_SUPABASE_ANON_KEY=anon-fake SUPABASE_SERVICE_ROLE_KEY=service-fake
export GEMINI_API_KEY="$(grep '^GEMINI_API_KEY=' /c/Users/vitor/OneDrive/Documents/Margem/.env.local | cut -d= -f2- | tr -d '"\r')"
npx next build 2>&1 | tail -25 && npx next start -p 3300
