import type { InitParams } from '$lib/urlSchema';

export type { InitParams } from '$lib/urlSchema';

// Init-only overrides are consumed from the query on load. Normal dashboard URL rewrites keep the
// selected model and variant; controls own the live state after that point.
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
