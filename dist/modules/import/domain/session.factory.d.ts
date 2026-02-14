import { Session } from '../../sessions/domain/session.entity';
import { RawSessionData } from './claude-session-parser.interface';
export declare class SessionFactory {
    createFromRaw(rawData: RawSessionData): Session;
    private createPromptFromRaw;
    private mapRole;
}
