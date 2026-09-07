import { flagEnabled } from '$lib/variantQuery';

// Init-only overrides read from the query on load. Never written back, so the URL stays as the
// visitor typed it while they interact.
export interface InitParams {
    zoom?: number;
    offsetX?: number;
    offsetY?: number;
    absX?: number;
    absY?: number;
    focus?: boolean;
    focusWeight?: number;
    captions?: boolean;
    volume?: number;
    background?: string;
    bgX?: number;
    bgY?: number;
    bgScale?: number;
    bgAuto?: boolean;
}

function num(params: URLSearchParams, key: string): number | undefined {
    const raw = params.get(key);
    if (raw === null || raw.trim() === '') return undefined;
    const value = Number(raw);
    return Number.isFinite(value) ? value : undefined;
}

// A bare key means on, so ?focus and ?focus=1 agree, while an absent key leaves the stored
// preference alone rather than forcing it off
function bool(params: URLSearchParams, key: string): boolean | undefined {
    return params.has(key) ? flagEnabled(params, key) : undefined;
}

// Amplitude at the slider's midpoint, which is the -6dB the audio APIs would call 0.5
export const DEFAULT_VOLUME = 0.25;

// Audio APIs take linear amplitude, but loudness is roughly its square root, so an untouched
// slider would spend most of its travel near silent. Position is squared on the way in.
export function sliderToAmplitude(percent: number): number {
    const position = Math.max(0, Math.min(100, percent)) / 100;
    return position * position;
}

export function amplitudeToSlider(amplitude: number): number {
    return Math.round(Math.sqrt(Math.max(0, Math.min(1, amplitude))) * 100);
}

// Accepts 0..1 and 0..100 so ?volume=50 and ?volume=0.5 both mean half, as slider positions
function volume(params: URLSearchParams): number | undefined {
    const value = num(params, 'volume');
    if (value === undefined) return undefined;
    return sliderToAmplitude(value > 1 ? value : value * 100);
}

export function readInitParams(params: URLSearchParams): InitParams {
    return {
        zoom: num(params, 'zoom'),
        offsetX: num(params, 'x'),
        offsetY: num(params, 'y'),
        absX: num(params, 'absx'),
        absY: num(params, 'absy'),
        focus: bool(params, 'focus'),
        focusWeight: num(params, 'focusweight'),
        captions: bool(params, 'captions'),
        volume: volume(params),
        background: params.get('bg') ?? undefined,
        bgX: num(params, 'bgx'),
        bgY: num(params, 'bgy'),
        bgScale: num(params, 'bgscale'),
        bgAuto: bool(params, 'bgauto'),
    };
}

// Non-placement state, applied as soon as the controller exists. An absent key is left untouched,
// so a stored preference survives, and background: false leaves ?bg to a caller that owns one.
export function applyInitState(
    controller: {
        state: { renderCaptionsOnCanvas: boolean; focusWeight: number };
        setAlwaysFocus: (enabled: boolean) => void;
        setVolume: (volume: number) => void;
        setBackground: (url: string | null) => void;
        setBackgroundPlacement: (placement: {
            x?: number;
            y?: number;
            scale?: number;
            auto?: boolean;
        }) => void;
    },
    init: InitParams,
    options?: { background?: boolean },
): void {
    if (init.focus !== undefined) controller.setAlwaysFocus(init.focus);
    if (init.focusWeight !== undefined) controller.state.focusWeight = init.focusWeight;
    if (init.captions !== undefined) controller.state.renderCaptionsOnCanvas = init.captions;
    if (init.volume !== undefined) controller.setVolume(init.volume);
    if (init.background && options?.background !== false) {
        // Placement first, so the sprite is sized as it lands rather than jumping afterwards
        controller.setBackgroundPlacement({
            x: init.bgX,
            y: init.bgY,
            scale: init.bgScale,
            auto: init.bgAuto,
        });
        controller.setBackground(init.background);
    }
}

export function hasPlacement(init: InitParams): boolean {
    return (
        init.zoom !== undefined ||
        init.offsetX !== undefined ||
        init.offsetY !== undefined ||
        init.absX !== undefined ||
        init.absY !== undefined
    );
}
