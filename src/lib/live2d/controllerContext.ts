import { getContext, setContext } from 'svelte';
import { writable, type Writable } from 'svelte/store';
import type { Live2DController } from './Live2DController.svelte';

const CONTROLLER_CONTEXT = Symbol('live2d-controller');

export function provideControllerContext(): Writable<Live2DController | undefined> {
    const controller = writable<Live2DController | undefined>();
    setContext(CONTROLLER_CONTEXT, controller);
    return controller;
}

export function getControllerContext(): Writable<Live2DController | undefined> {
    const controller = getContext<Writable<Live2DController | undefined>>(CONTROLLER_CONTEXT);
    if (!controller) throw new Error('Live2D controller context is unavailable');
    return controller;
}
