import { DomainEvent } from '../../../common/domain/aggregate-root';
import { SessionId } from '../../../common/domain/value-objects';
export declare class SessionImportedEvent extends DomainEvent {
    readonly sessionId: SessionId;
    readonly projectPath: string;
    readonly promptCount: number;
    readonly metadata: Record<string, any>;
    constructor(sessionId: SessionId, projectPath: string, promptCount: number, metadata: Record<string, any>);
}
