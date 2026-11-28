/**
 * Modo portal / distribuição.
 *
 * Portais de jogos (CrazyGames, Poki, GameDistribution…) exigem que o jogo
 * rode sem login externo, sem coleta de dados e sem depender de rede. Nesse
 * modo escondemos a conta na nuvem (Supabase) e o co-op online, mantendo o
 * save local e o co-op local funcionando normalmente.
 *
 * Ativação:
 *   - `?portal=1` na URL, ou `?portal=0` para forçar o modo completo;
 *   - rodando dentro de um iframe (é assim que os portais embutem o jogo);
 *   - `window.FERRATO_PORTAL = true` definido antes do script carregar.
 */
let cached = null;
function detect() {
    if (typeof window === 'undefined')
        return false;
    try {
        const value = new URLSearchParams(window.location.search).get('portal');
        if (value === '1')
            return true;
        if (value === '0')
            return false;
    }
    catch {
        // URL inválida: segue para as outras heurísticas.
    }
    const flag = window.FERRATO_PORTAL;
    if (flag === true || flag === '1')
        return true;
    if (flag === false || flag === '0')
        return false;
    try {
        if (window.self !== window.top)
            return true;
    }
    catch {
        // Acesso ao topo bloqueado = iframe de outra origem.
        return true;
    }
    return false;
}
/** Verdadeiro quando o jogo está rodando em modo portal (sem rede). */
export function isPortalMode() {
    if (cached === null)
        cached = detect();
    return cached;
}
//# sourceMappingURL=portal.js.map