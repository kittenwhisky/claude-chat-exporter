import { CommandRunner } from 'nest-commander';
import { ImportSessionUseCase } from '../../import/application/import-session.use-case';
interface ImportOptions {
    path?: string;
    recursive?: boolean;
    force?: boolean;
    continueOnError?: boolean;
    verbose?: boolean;
}
export declare class ImportCommand extends CommandRunner {
    private readonly importUseCase;
    private readonly logger;
    constructor(importUseCase: ImportSessionUseCase);
    run(passedParams: string[], options: ImportOptions): Promise<void>;
    parsePath(val: string): string;
    parseNoRecursive(): boolean;
    parseForce(): boolean;
    parseNoContinueOnError(): boolean;
    parseVerbose(): boolean;
}
export {};
