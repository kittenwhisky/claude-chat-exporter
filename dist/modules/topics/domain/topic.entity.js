"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Topic = void 0;
const aggregate_root_1 = require("../../common/domain/aggregate-root");
const value_objects_1 = require("../../common/domain/value-objects");
class Topic extends aggregate_root_1.AggregateRoot {
    constructor(params) {
        super();
        this.id = params.id || value_objects_1.TopicId.generate();
        this.name = params.name;
        this.description = params.description || '';
        this.rules = params.rules;
        this.createdAt = params.createdAt || new Date();
        this.createdBy = params.createdBy || 'system';
        this.validate();
    }
    validate() {
        if (!this.name || this.name.trim().length === 0) {
            throw new Error('Topic name is required');
        }
        if (this.name.length > 200) {
            throw new Error('Topic name must be less than 200 characters');
        }
        const nameRegex = /^[a-zA-Z0-9\s\-_]+$/;
        if (!nameRegex.test(this.name)) {
            throw new Error('Topic name can only contain letters, numbers, spaces, hyphens, and underscores');
        }
    }
    matchesPrompt(prompt) {
        return this.rules.calculateConfidence(prompt);
    }
    wouldMatchPrompt(content) {
        return this.rules.calculateConfidenceForContent(content);
    }
    hasKeyword(keyword) {
        return this.rules.hasKeyword(keyword);
    }
    hasPattern(pattern) {
        return this.rules.hasPattern(pattern);
    }
    updateRules(newRules) {
        return new Topic({
            id: this.id,
            name: this.name,
            description: this.description,
            rules: newRules,
            createdAt: this.createdAt,
            createdBy: this.createdBy,
        });
    }
    updateDescription(newDescription) {
        return new Topic({
            id: this.id,
            name: this.name,
            description: newDescription,
            rules: this.rules,
            createdAt: this.createdAt,
            createdBy: this.createdBy,
        });
    }
    isSystemTopic() {
        return this.createdBy === 'system';
    }
    isUserTopic() {
        return this.createdBy !== 'system';
    }
    toJSON() {
        return {
            id: this.id.toString(),
            name: this.name,
            description: this.description,
            rules: this.rules.toJSON(),
            createdAt: this.createdAt.toISOString(),
            createdBy: this.createdBy,
        };
    }
}
exports.Topic = Topic;
//# sourceMappingURL=topic.entity.js.map