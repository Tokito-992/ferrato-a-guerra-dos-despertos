/** Bootstrap do jogo: valida o canvas, inicia o loop e remove a tela de carregamento. */
import { Game } from './core/game.js?v=f9b7da500a2e';
import { cloudSync } from './core/cloud-sync.js?v=f9b7da500a2e';
import { canFullscreen, enterFullscreen, toggleFullscreen, watchFullscreen } from './core/fullscreen.js?v=f9b7da500a2e';
import { needsIOSInstallGuide } from './core/platform.js?v=f9b7da500a2e';
import { toggleAnimeStyle, visualStyle } from './render/style.js?v=f9b7da500a2e';
function hideLoading() {
    const loading = document.getElementById('loading');
    if (!loading)
        return;
    loading.classList.add('hide');
    window.setTimeout(() => {
        loading.style.display = 'none';
    }, 700);
}
function fail(message) {
    const loading = document.getElementById('loading');
    if (!loading)
        return;
    loading.classList.remove('hide');
    loading.style.display = 'flex';
    loading.replaceChildren();
    const mark = document.createElement('div');
    mark.className = 'loading-mark';
    mark.textContent = 'FERRATO';
    const sub = document.createElement('div');
    sub.className = 'loading-sub';
    sub.textContent = message;
    loading.append(mark, sub);
}
try {
    const canvas = document.getElementById('game');
    if (!(canvas instanceof HTMLCanvasElement)) {
        throw new Error('Canvas #game não encontrado.');
    }
    const game = new Game(canvas);
    game.start();
    // Protótipo de cutscene em quadrinhos: abra o jogo com ?comic=1.
    if (new URLSearchParams(window.location.search).get('comic') === '1') {
        game.startComicPreview();
    }
    // Restaura a sessão da conta e consome links de confirmação/recuperação.
    void cloudSync.init().then(({ recovery, confirmed }) => {
        if (recovery) {
            game.openAccountPanel();
            game.setNotice('LINK DE RECUPERAÇÃO RECEBIDO', '#ffd166');
        }
        else if (confirmed) {
            game.setNotice('E-MAIL CONFIRMADO — CONTA CONECTADA', '#56e3ff');
        }
    });
    // Tenta enviar o último save pendente ao sair/ocultar a aba.
    window.addEventListener('pagehide', () => {
        void cloudSync.flush();
    });
    document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden')
            void cloudSync.flush();
    });
    const stage = document.getElementById('stage') ?? canvas.parentElement;
    const fitCanvas = () => {
        if (!stage)
            return;
        const rect = stage.getBoundingClientRect();
        if (rect.width < 2 || rect.height < 2)
            return;
        const scale = Math.min(rect.width / 1280, rect.height / 720);
        canvas.style.width = `${Math.max(1, Math.floor(1280 * scale))}px`;
        canvas.style.height = `${Math.max(1, Math.floor(720 * scale))}px`;
    };
    fitCanvas();
    if (stage && typeof ResizeObserver !== 'undefined') {
        new ResizeObserver(fitCanvas).observe(stage);
    }
    window.addEventListener('resize', fitCanvas);
    window.visualViewport?.addEventListener('resize', fitCanvas);
    window.addEventListener('orientationchange', () => window.setTimeout(fitCanvas, 180));
    // No iPhone sem Fullscreen API, o botão ⛶ abre o guia de instalação.
    const useIOSGuide = !canFullscreen() && needsIOSInstallGuide();
    const fullscreenButton = document.getElementById('fullscreen-toggle');
    if (fullscreenButton instanceof HTMLButtonElement) {
        if (!canFullscreen() && !useIOSGuide) {
            fullscreenButton.remove();
        }
        else {
            if (useIOSGuide) {
                fullscreenButton.dataset.iosGuide = 'true';
                fullscreenButton.setAttribute('aria-label', 'Tela cheia no iPhone — instalar');
                fullscreenButton.title = 'Tela cheia no iPhone — instalar';
            }
            fullscreenButton.addEventListener('click', (event) => {
                event.preventDefault();
                if (useIOSGuide) {
                    game.openIOSInstallGuide();
                }
                else {
                    void toggleFullscreen();
                }
            });
        }
    }
    const syncFullscreenUi = (on) => {
        document.body.classList.toggle('is-fullscreen', on);
        document
            .querySelectorAll('#fullscreen-toggle, .touch-fullscreen')
            .forEach((button) => {
            if (button.dataset.iosGuide === 'true' && !on) {
                button.textContent = '⛶';
                const label = 'Tela cheia no iPhone — instalar';
                button.setAttribute('aria-label', label);
                button.title = label;
                return;
            }
            button.textContent = on ? '⤢' : '⛶';
            const label = on ? 'Sair da tela cheia' : 'Tela cheia';
            button.setAttribute('aria-label', label);
            button.title = label;
        });
        window.requestAnimationFrame(fitCanvas);
    };
    watchFullscreen(syncFullscreenUi);
    // No primeiro toque, tenta entrar em tela cheia (o gesto é necessário no mobile).
    if (window.matchMedia('(pointer: coarse)').matches && canFullscreen()) {
        const enterOnFirstTouch = (event) => {
            const target = event.target;
            if (target instanceof Element && target.closest('#fullscreen-toggle, .touch-fullscreen'))
                return;
            void enterFullscreen();
        };
        window.addEventListener('pointerdown', enterOnFirstTouch, { once: true, capture: true });
    }
    // Alternância reversível do estilo visual. `?anime=0` força o clássico.
    document.body.classList.toggle('anime-style', visualStyle.anime);
    window.addEventListener('keydown', (event) => {
        // O guia de instalação captura o teclado; não deixe atalhos do jogo vazarem.
        if (document.body.classList.contains('ui-overlay-open'))
            return;
        if (event.code === 'F2') {
            event.preventDefault();
            const on = toggleAnimeStyle();
            document.body.classList.toggle('anime-style', on);
            game.setNotice(on ? 'ESTILO ANIME ATIVADO' : 'ESTILO CLÁSSICO ATIVADO', on ? '#ff6ad5' : '#56e3ff');
            return;
        }
        if (event.code === 'KeyF' && !event.repeat) {
            if (canFullscreen()) {
                event.preventDefault();
                void toggleFullscreen();
            }
            else if (needsIOSInstallGuide()) {
                event.preventDefault();
                game.openIOSInstallGuide();
            }
        }
    });
    // Pré-carrega as fontes locais antes de revelar o jogo: o canvas desenha
    // texto e precisa da tipografia certa já no primeiro quadro.
    const fontProbes = [
        '600 16px "Cinzel"',
        '900 16px "Cinzel"',
        '400 16px "Rajdhani"',
        '700 16px "Rajdhani"',
        '400 16px "Share Tech Mono"',
    ];
    const fontSample = 'FERRATO · A Guerra dos Despertos — ÁÉÍÓÚÃÕÇ 0123456789';
    const fontSet = document.fonts;
    const fontsReady = fontSet
        ? Promise.allSettled(fontProbes.map((probe) => fontSet.load(probe, fontSample))).then(() => fontSet.ready)
        : Promise.resolve();
    fontsReady.catch(() => undefined).finally(() => {
        window.setTimeout(hideLoading, 140);
    });
    window.setTimeout(hideLoading, 1600);
    // Expõe o núcleo para depuração no console.
    window.ferratoGame = game;
}
catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    fail(`não foi possível abrir o Véu — ${detail}`);
    console.error('[Ferrato] Falha ao iniciar:', error);
}
//# sourceMappingURL=main.js.map