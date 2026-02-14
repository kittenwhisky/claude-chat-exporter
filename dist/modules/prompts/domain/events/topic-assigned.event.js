"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TopicAssignedEvent = void 0;
const aggregate_root_1 = require("../../../common/domain/aggregate-root");
class TopicAssignedEvent extends aggregate_root_1.DomainEvent {
    constructor(promptId, topicId, confidence) {
        super(promptId.toString());
        this.promptId = promptId;
        this.topicId = topicId;
        this.confidence = confidence;
    }
}
exports.TopicAssignedEvent = TopicAssignedEvent;
//# sourceMappingURL=topic-assigned.event.js.map