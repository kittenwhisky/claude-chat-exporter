import { DomainEvent } from '../../../common/domain/aggregate-root';
import { PromptId, TopicId } from '../../../common/domain/value-objects';
export declare class TopicAssignedEvent extends DomainEvent {
    readonly promptId: PromptId;
    readonly topicId: TopicId;
    readonly confidence: number;
    constructor(promptId: PromptId, topicId: TopicId, confidence: number);
}
