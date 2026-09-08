export interface Live2DCharacterEntry {
    id: string | number;
    code: string;
    directory: string;
    motions: number[];
    renderOverride?: {
        x?: number;
        y?: number;
        scale?: number;
        origin?: boolean;
    };
}
