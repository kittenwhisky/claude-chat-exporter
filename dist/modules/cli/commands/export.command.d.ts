import { CommandRunner } from 'nest-commander';
import { ExportSessionUseCase } from '../../export/application/export-session.use-case';
interface ExportOptions {
    path?: string;
    output?: string;
    prompts?: boolean;
    outputs?: boolean;
    full?: boolean;
    json?: boolean;
    markdown?: boolean;
    both?: boolean;
    verbose?: boolean;
    interactive?: boolean;
}
export declare class ExportCommand extends CommandRunner {
    private readonly exportUseCase;
    private readonly logger;
    constructor(exportUseCase: ExportSessionUseCase);
    run(passedParams: string[], options: ExportOptions): Promise<void>;
    private promptForExportMode;
    private promptForExportFormat;
    parsePath(val: string): string;
    parseOutput(val: string): string;
    parsePrompts(): boolean;
    parseOutputs(): boolean;
    parseFull(): boolean;
    parseJson(): boolean;
    parseMarkdown(): boolean;
    parseBoth(): boolean;
    parseVerbose(): boolean;
    parseNoInteractive(): boolean;
}
export {};
