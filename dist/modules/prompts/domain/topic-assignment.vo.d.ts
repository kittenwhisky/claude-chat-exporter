import { TopicId } from '../../common/domain/value-objects';
export declare class TopicAssignment {
    readonly topicId: TopicId;
    readonly confidence: number;
    readonly assignedAt: Date;
    readonly assignedBy: string;
    constructor(topicId: TopicId, confidence: number, assignedAt?: Date, assignedBy?: string);
    private validate;
    isHighConfidence(threshold?: number): boolean;
    isMediumConfidence(): boolean;
    isLowConfidence(): boolean;
    isManualAssignment(): boolean;
    toJSON(): Record<string, any>;
}
