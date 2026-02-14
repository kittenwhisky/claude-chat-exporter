import { ExportFormat } from '../domain/export-format.enum';
export interface ExportResultData {
    filesCreated: number;
    format: ExportFormat;
    errors: string[];
}
export declare class ExportResult {
    readonly filesCreated: number;
    readonly format: ExportFormat;
    readonly errors: string[];
    constructor(data: ExportResultData);
    isSuccess(): boolean;
    hasErrors(): boolean;
}
