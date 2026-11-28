/** Mapeamento configurável de teclado e mouse. */

export type BindableAction =
  | 'left'
  | 'right'
  | 'up'
  | 'down'
  | 'jump'
  | 'attack'
  | 'heavy'
  | 'dash'
  | 'ability'
  | 'confirm'
  | 'pause'
  | 'mute'
  | 'back';

export const BINDABLE_ACTIONS: readonly BindableAction[] = [
  'left',
  'right',
  'up',
  'down',
  'jump',
  'attack',
  'heavy',
  'dash',
  'ability',
  'confirm',
  'pause',
  'mute',
  'back',
];

export const ACTION_LABELS: Record<BindableAction, string> = {
  left: 'ESQUERDA',
  right: 'DIREITA',
  up: 'CIMA',
  down: 'BAIXO',
  jump: 'PULO',
  attack: 'ATAQUE LEVE',
  heavy: 'ATAQUE PESADO',
  dash: 'DASH',
  ability: 'ESPECIAL',
  confirm: 'CONFIRMAR',
  pause: 'PAUSA',
  mute: 'ÁUDIO',
  back: 'VOLTAR',
};

export interface ActionBinding {
  keyboard: string[];
  mouse: number | null;
}

export type ControlBindings = Record<BindableAction, ActionBinding>;

/** Teclas padrão de cada ação; algumas ações mantêm duas ou três alternativas. */
const DEFAULT_KEYBOARD: Record<BindableAction, string[]> = {
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  jump: ['Space'],
  attack: ['KeyJ'],
  heavy: ['KeyK'],
  dash: ['KeyL', 'ShiftLeft', 'ShiftRight'],
  ability: ['KeyE'],
  confirm: ['Enter', 'NumpadEnter'],
  pause: ['KeyP'],
  mute: ['KeyM'],
  back: ['Backspace', 'KeyQ'],
};

/** Mouse fica desligado nos menus; estes botões funcionam durante o combate. */
const DEFAULT_MOUSE: Record<BindableAction, number | null> = {
  left: null,
  right: null,
  up: null,
  down: null,
  jump: null,
  attack: 0,
  heavy: 2,
  dash: 1,
  ability: null,
  confirm: null,
  pause: null,
  mute: null,
  back: null,
};

/** Teclas padrão do jogador 2 no co-op local sem controle (metade direita). */
const DEFAULT_KEYBOARD_P2: Record<BindableAction, string[]> = {
  left: ['ArrowLeft'],
  right: ['ArrowRight'],
  up: ['ArrowUp'],
  down: ['ArrowDown'],
  jump: ['Numpad0', 'RightShift'],
  attack: ['Numpad1', 'Period'],
  heavy: ['Numpad2', 'Slash'],
  dash: ['Numpad3', 'Comma'],
  ability: ['Numpad5', 'Semicolon'],
  confirm: ['NumpadEnter'],
  pause: ['NumpadDecimal'],
  mute: ['NumpadSubtract'],
  back: ['NumpadDivide'],
};

/** O jogador 2 não usa mouse. */
const DEFAULT_MOUSE_P2: Record<BindableAction, number | null> = {
  left: null,
  right: null,
  up: null,
  down: null,
  jump: null,
  attack: null,
  heavy: null,
  dash: null,
  ability: null,
  confirm: null,
  pause: null,
  mute: null,
  back: null,
};

function buildBindings(
  keyboard: Record<BindableAction, string[]>,
  mouse: Record<BindableAction, number | null>,
): ControlBindings {
  const result = {} as ControlBindings;
  for (const action of BINDABLE_ACTIONS) {
    result[action] = {
      keyboard: [...keyboard[action]],
      mouse: mouse[action],
    };
  }
  return result;
}

function cloneBindings(source: ControlBindings): ControlBindings {
  const result = {} as ControlBindings;
  for (const action of BINDABLE_ACTIONS) {
    result[action] = {
      keyboard: [...source[action].keyboard],
      mouse: source[action].mouse,
    };
  }
  return result;
}

export function defaultBindings(): ControlBindings {
  return buildBindings(DEFAULT_KEYBOARD, DEFAULT_MOUSE);
}

/** Padrões do jogador 2 (co-op local no teclado). */
export function defaultBindingsP2(): ControlBindings {
  return buildBindings(DEFAULT_KEYBOARD_P2, DEFAULT_MOUSE_P2);
}

/** Escape é reservado para cancelar/voltar; F5 e F11/F12 são do navegador. */
export function isReservedKey(code: string): boolean {
  return code === 'Escape' || code === 'F5' || code === 'F11' || code === 'F12';
}

function validKeyCode(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  if (value.length < 1 || value.length > 40) return null;
  if (isReservedKey(value)) return null;
  return value;
}

function validMouseButton(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value)) return null;
  return value >= 0 && value <= 4 ? value : null;
}

/** Normaliza um save antigo ou adulterado, sempre devolvendo um mapa completo. */
export function sanitizeBindings(
  value: unknown,
  defaults: ControlBindings = defaultBindings(),
): ControlBindings {
  const result = cloneBindings(defaults);
  if (!value || typeof value !== 'object') return result;

  // Formato atual: um objeto por ação ({ jump: { keyboard, mouse } }).
  // O formato plano ({ keyboard: {...}, mouse: {...} }) é aceito por compatibilidade.
  const source = value as Record<string, unknown>;
  const flatKeyboard =
    source.keyboard && typeof source.keyboard === 'object'
      ? (source.keyboard as Record<string, unknown>)
      : {};
  const flatMouse =
    source.mouse && typeof source.mouse === 'object'
      ? (source.mouse as Record<string, unknown>)
      : {};
  const keyboard: Record<string, unknown> = {};
  const mouse: Record<string, unknown> = {};

  for (const action of BINDABLE_ACTIONS) {
    const entry = source[action];
    if (entry && typeof entry === 'object') {
      const binding = entry as { keyboard?: unknown; mouse?: unknown };
      if (Array.isArray(binding.keyboard)) keyboard[action] = binding.keyboard;
      if (Object.prototype.hasOwnProperty.call(binding, 'mouse')) mouse[action] = binding.mouse;
      continue;
    }
    if (Array.isArray(flatKeyboard[action])) keyboard[action] = flatKeyboard[action];
    if (Object.prototype.hasOwnProperty.call(flatMouse, action)) mouse[action] = flatMouse[action];
  }

  for (const action of BINDABLE_ACTIONS) {
    const rawKeys = keyboard[action];
    if (Array.isArray(rawKeys)) {
      const keys: string[] = [];
      for (const item of rawKeys) {
        const code = validKeyCode(item);
        if (code && !keys.includes(code)) keys.push(code);
        if (keys.length >= 4) break;
      }
      if (keys.length > 0) result[action].keyboard = keys;
    }

    if (Object.prototype.hasOwnProperty.call(mouse, action)) {
      result[action].mouse = validMouseButton(mouse[action]);
    }
  }

  // Teclas repetidas: a primeira ação fica com a tecla; as seguintes usam o padrão.
  const usedKeys = new Set<string>();
  for (const action of BINDABLE_ACTIONS) {
    const binding = result[action];
    binding.keyboard = binding.keyboard.filter((code) => !usedKeys.has(code));
    if (binding.keyboard.length === 0) {
      const fallback = defaults[action].keyboard.find((code) => !usedKeys.has(code));
      if (fallback) binding.keyboard.push(fallback);
    }
    for (const code of binding.keyboard) usedKeys.add(code);
  }

  // Botões do mouse repetidos: mantém o primeiro.
  const usedButtons = new Set<number>();
  for (const action of BINDABLE_ACTIONS) {
    const button = result[action].mouse;
    if (button === null) continue;
    if (usedButtons.has(button)) result[action].mouse = null;
    else usedButtons.add(button);
  }

  return result;
}

/** Troca a tecla de uma ação e devolve a tecla antiga para quem for deslocado. */
export function assignKeyboardBinding(
  bindings: ControlBindings,
  action: BindableAction,
  code: string,
  defaults: ControlBindings = defaultBindings(),
): void {
  if (isReservedKey(code)) return;
  const previous = bindings[action].keyboard[0] ?? null;

  for (const other of BINDABLE_ACTIONS) {
    if (other === action) continue;
    const keys = bindings[other].keyboard;
    const index = keys.indexOf(code);
    if (index < 0) continue;
    keys.splice(index, 1);
    if (keys.length > 0) continue;

    const used = new Set<string>();
    for (const id of BINDABLE_ACTIONS) {
      if (id === other) continue;
      for (const key of bindings[id].keyboard) used.add(key);
    }
    const fallback = [previous, ...defaults[other].keyboard].find(
      (key): key is string => Boolean(key && key !== code && !used.has(key)),
    );
    if (fallback) keys.push(fallback);
  }

  bindings[action].keyboard = [code];
}

/** Troca o botão do mouse; `null` remove a atribuição. */
export function assignMouseBinding(
  bindings: ControlBindings,
  action: BindableAction,
  button: number | null,
): void {
  if (button !== null) {
    if (!Number.isInteger(button) || button < 0 || button > 4) return;
    for (const other of BINDABLE_ACTIONS) {
      if (other !== action && bindings[other].mouse === button) bindings[other].mouse = null;
    }
  }
  bindings[action].mouse = button;
}

const KEY_LABELS: Record<string, string> = {
  ArrowLeft: '←',
  ArrowRight: '→',
  ArrowUp: '↑',
  ArrowDown: '↓',
  Space: 'ESPAÇO',
  Enter: 'ENTER',
  NumpadEnter: 'NUM ENTER',
  Backspace: 'BACKSPACE',
  Tab: 'TAB',
  CapsLock: 'CAPS',
  ShiftLeft: 'SHIFT',
  ShiftRight: 'SHIFT',
  ControlLeft: 'CTRL',
  ControlRight: 'CTRL',
  AltLeft: 'ALT',
  AltRight: 'ALT',
  MetaLeft: 'META',
  MetaRight: 'META',
  Delete: 'DEL',
  Insert: 'INS',
  Home: 'HOME',
  End: 'END',
  PageUp: 'PGUP',
  PageDown: 'PGDN',
  Semicolon: ';',
  Equal: '=',
  Comma: ',',
  Minus: '-',
  Period: '.',
  Slash: '/',
  Backquote: '`',
  BracketLeft: '[',
  Backslash: '\\',
  BracketRight: ']',
  Quote: "'",
  NumpadAdd: 'NUM +',
  NumpadSubtract: 'NUM -',
  NumpadMultiply: 'NUM *',
  NumpadDivide: 'NUM /',
  NumpadDecimal: 'NUM .',
};

export function keyLabel(code: string): string {
  const known = KEY_LABELS[code];
  if (known) return known;
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  if (code.startsWith('Numpad')) return `NUM ${code.slice(6)}`;
  if (/^F\d{1,2}$/.test(code)) return code;
  return code.toUpperCase();
}

const MOUSE_LABELS: Record<number, string> = {
  0: 'ESQUERDO',
  1: 'MEIO',
  2: 'DIREITO',
  3: 'LATERAL 1',
  4: 'LATERAL 2',
};

export function mouseLabel(button: number | null): string {
  if (button === null) return '—';
  return MOUSE_LABELS[button] ?? `BOTÃO ${button}`;
}
