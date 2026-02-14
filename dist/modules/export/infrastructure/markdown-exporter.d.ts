import { Session } from '../../sessions/domain/session.entity';
import { Prompt } from '../../prompts/domain/prompt.entity';
import { ExportMode } from '../domain/export-format.enum';
export interface MarkdownExportData {
    sessions: Array<{
        session: Session;
        prompts: Prompt[];
    }>;
    mode: ExportMode;
}
export declare class MarkdownExporter {
    export(data: MarkdownExportData): string;
    private formatMode;
    private formatRole;
}
