import { SessionEntity } from '../../../sessions/infrastructure/entities/session.entity';
export declare enum ExportMode {
    PROMPTS = "prompts",
    OUTPUTS = "outputs",
    FULL = "full"
}
export declare enum ExportFormat {
    MARKDOWN = "markdown",
    JSON = "json",
    TXT = "txt"
}
export declare class ExportEntity {
    id: string;
    sessionId: string;
    exportMode: ExportMode;
    exportFormat: ExportFormat;
    filePath: string;
    messageCount: number;
    exportedAt: Date;
    options: Record<string, any>;
    createdAt: Date;
    session: SessionEntity;
}
