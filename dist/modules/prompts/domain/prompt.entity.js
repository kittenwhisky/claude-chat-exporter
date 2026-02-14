"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Prompt = exports.Role = void 0;
const aggregate_root_1 = require("../../common/domain/aggregate-root");
const value_objects_1 = require("../../common/domain/value-objects");
const prompt_added_event_1 = require("./events/prompt-added.event");
const topic_assigned_event_1 = require("./events/topic-assigned.event");
const topic_assignment_vo_1 = require("./topic-assignment.vo");
var Role;
(function (Role) {
    Role["USER"] = "user";
    Role["ASSISTANT"] = "assistant";
    Role["SYSTEM"] = "system";
})(Role || (exports.Role = Role = {}));
class Prompt extends aggregate_root_1.AggregateRoot {
    constructor(params) {
        super();
        this.topics = [];
        this.id = params.id || value_objects_1.PromptId.generate();
        this.sessionId = params.sessionId;
        this.role = params.role;
        this.content = params.content;
        this.timestamp = params.timestamp;
        this.metadata = params.metadata || {};
        this.sequenceNumber = params.sequenceNumber || 0;
        this.validate();
    }
    validate() {
        if (!this.content || this.content.trim().length === 0) {
            throw new Error('Prompt content is required');
        }
        if (!Object.values(Role).includes(this.role)) {
            throw new Error(`Invalid role: ${this.role}`);
        }
    }
    assignTopic(topicId, confidence) {
        if (confidence < 0 || confidence > 1) {
            throw new Error('Topic confidence must be between 0 and 1');
        }
        const existingAssignment = this.topics.find((t) => t.topicId.equals(topicId));
        if (existingAssignment) {
            throw new Error('Topic already assigned to this prompt');
        }
        this.topics.push(new topic_assignment_vo_1.TopicAssignment(topicId, confidence));
        this.addDomainEvent(new topic_assigned_event_1.TopicAssignedEvent(this.id, topicId, confidence));
    }
    getTopics() {
        return [...this.topics];
    }
    hasTopics() {
        return this.topics.length > 0;
    }
    getTopicCount() {
        return this.topics.length;
    }
    getHighConfidenceTopics(minConfidence = 0.8) {
        return this.topics.filter((t) => t.confidence >= minConfidence);
    }
    getContentLength() {
        return this.content.length;
    }
    getWordCount() {
        return this.content.split(/\s+/).filter((word) => word.length > 0).length;
    }
    isUserRole() {
        return this.role === Role.USER;
    }
    isAssistantRole() {
        return this.role === Role.ASSISTANT;
    }
    isSystemRole() {
        return this.role === Role.SYSTEM;
    }
    markAsAdded() {
        this.addDomainEvent(new prompt_added_event_1.PromptAddedEvent(this.id, this.sessionId, this.role, this.timestamp, this.getContentLength()));
    }
    containsText(searchText, caseSensitive = false) {
        if (caseSensitive) {
            return this.content.includes(searchText);
        }
        return this.content.toLowerCase().includes(searchText.toLowerCase());
    }
    getPreview(maxLength = 100) {
        if (this.content.length <= maxLength) {
            return this.content;
        }
        return this.content.substring(0, maxLength) + '...';
    }
}
exports.Prompt = Prompt;
//# sourceMappingURL=prompt.entity.js.map