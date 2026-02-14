import { ExportFormat, ExportMode } from '../../domain/export-format.enum';
export interface ExportSessionCommandParams {
    projectPath?: string;
    outputPath: string;
    format: ExportFormat;
    mode: ExportMode;
}
export declare class ExportSessionCommand {
    readonly projectPath?: string;
    readonly outputPath: string;
    readonly format: ExportFormat;
    readonly mode: ExportMode;
    constructor(params: ExportSessionCommandParams);
}
