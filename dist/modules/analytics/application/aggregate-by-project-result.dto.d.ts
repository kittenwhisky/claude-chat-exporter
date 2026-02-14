export interface AggregateByProjectResultData {
    projectsAggregated: number;
    totalPrompts: number;
    outputPath: string;
}
export declare class AggregateByProjectResult {
    readonly projectsAggregated: number;
    readonly totalPrompts: number;
    readonly outputPath: string;
    constructor(data: AggregateByProjectResultData);
    hasData(): boolean;
}
