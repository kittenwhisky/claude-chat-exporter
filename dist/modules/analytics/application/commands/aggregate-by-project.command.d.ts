export interface AggregateByProjectCommandParams {
    outputPath: string;
    appendOnly: boolean;
}
export declare class AggregateByProjectCommand {
    readonly outputPath: string;
    readonly appendOnly: boolean;
    constructor(params: AggregateByProjectCommandParams);
}
