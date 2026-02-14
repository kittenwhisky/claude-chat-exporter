import { DomainEvent } from '../../../common/domain/aggregate-root';
import { PromptId, SessionId } from '../../../common/domain/value-objects';
import { Role } from '../prompt.entity';
export declare class PromptAddedEvent extends DomainEvent {
    readonly promptId: PromptId;
    readonly sessionId: SessionId;
    readonly role: Role;
    readonly timestamp: Date;
    readonly contentLength: number;
    constructor(promptId: PromptId, sessionId: SessionId, role: Role, timestamp: Date, contentLength: number);
}
