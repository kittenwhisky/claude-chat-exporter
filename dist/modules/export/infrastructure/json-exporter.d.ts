import { Session } from '../../sessions/domain/session.entity';
import { Prompt } from '../../prompts/domain/prompt.entity';
import { ExportMode } from '../domain/export-format.enum';
export interface JsonExportData {
    sessions: Array<{
        session: Session;
        prompts: Prompt[];
    }>;
    mode: ExportMode;
}
export declare class JsonExporter {
    export(data: JsonExportData): string;
}
