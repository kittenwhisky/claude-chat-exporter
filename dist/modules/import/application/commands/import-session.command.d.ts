export declare class ImportSessionCommand {
    readonly projectPath: string;
    readonly recursive: boolean;
    readonly force: boolean;
    readonly continueOnError: boolean;
    constructor(projectPath: string, recursive?: boolean, force?: boolean, continueOnError?: boolean);
}
