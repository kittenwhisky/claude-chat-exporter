import { IClaudeSessionParser, RawSessionData } from '../domain/claude-session-parser.interface';
export declare class ClaudeSessionParser implements IClaudeSessionParser {
    private readonly logger;
    parse(projectPath: string): Promise<RawSessionData[]>;
    private resolveClaudeHome;
    private findSessionDirectory;
    private encodePath;
    private findSessionFiles;
    private parseSessionFile;
    private extractContent;
}
