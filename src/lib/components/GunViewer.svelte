<script lang="ts">
    import { onDestroy, untrack } from 'svelte';
    import GunLive2D from '$lib/components/GunLive2D.svelte';
    import { Live2DController, ModelLoadingState } from '$lib/live2d/Live2DController.svelte';
    import { applyInitState, hasPlacement } from '$lib/initParams';
    import type { InitParams } from '$lib/urlSchema';
    import type { Live2DModelIndex } from '$lib/model-data/live2d';

    let {
        model,
        variant,
        motionData,
        voiceData,
        assetBaseUrl,
        transparent = false,
        init = {},
    } = $props<{
        model: Live2DModelIndex;
        variant: string;
        motionData: Record<string, Record<number, any>>;
        voiceData: Record<string, Record<number, any>>;
        assetBaseUrl: string;
        transparent?: boolean;
        init?: InitParams;
    }>();

    let controller = $state<Live2DController>();
    let canvas = $state<HTMLCanvasElement>();

    // GunLive2D binds the controller but does not own its lifecycle
    $effect(() => {
        if (canvas && !controller) {
            controller = new Live2DController(canvas);
            // A URL-placed model is framed by its query, so refitting would discard it
            controller.setAutoFitOnResize(!hasPlacement(init));
            applyInitState(controller, init);
        }
    });

    // Placement needs a loaded model, and loadCharacter fits the model itself on the way in
    $effect(() => {
        if (controller?.state.loading !== ModelLoadingState.READY) return;
        untrack(() => controller?.applyPlacement(init));
    });

    onDestroy(() => controller?.cleanup());
</script>

<svelte:head>
    {#if transparent}
        <!-- The canvas already clears to alpha 0, so only the page beneath it has to give way -->
        <style>
            html,
            body {
                background: transparent !important;
            }
        </style>
    {/if}
</svelte:head>

<div
    class="fixed inset-0 h-full w-full overflow-hidden {transparent ? '' : 'bg-background'}"
    role="application"
>
    <div class="absolute inset-0 isolate z-0">
        <GunLive2D
            characterEntry={model}
            {variant}
            motionData={motionData[variant]}
            voiceData={voiceData[variant]}
            normalVoiceData={voiceData['normal']}
            {assetBaseUrl}
            overlayInsets={{ left: 0, right: 0, bottom: 0 }}
            displayOnly={true}
            {transparent}
            bind:controller
            bind:canvas
        />
    </div>
</div>
