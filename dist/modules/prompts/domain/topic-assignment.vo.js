"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TopicAssignment = void 0;
class TopicAssignment {
    constructor(topicId, confidence, assignedAt = new Date(), assignedBy = 'system') {
        this.topicId = topicId;
        this.confidence = confidence;
        this.assignedAt = assignedAt;
        this.assignedBy = assignedBy;
        this.validate();
    }
    validate() {
        if (this.confidence < 0 || this.confidence > 1) {
            throw new Error('Confidence must be between 0 and 1');
        }
    }
    isHighConfidence(threshold = 0.8) {
        return this.confidence >= threshold;
    }
    isMediumConfidence() {
        return this.confidence >= 0.5 && this.confidence < 0.8;
    }
    isLowConfidence() {
        return this.confidence < 0.5;
    }
    isManualAssignment() {
        return this.assignedBy !== 'system' && this.assignedBy !== 'auto';
    }
    toJSON() {
        return {
            topicId: this.topicId.toString(),
            confidence: this.confidence,
            assignedAt: this.assignedAt.toISOString(),
            assignedBy: this.assignedBy,
        };
    }
}
exports.TopicAssignment = TopicAssignment;
//# sourceMappingURL=topic-assignment.vo.js.map