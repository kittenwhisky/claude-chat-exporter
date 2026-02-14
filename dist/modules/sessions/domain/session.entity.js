"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Session = void 0;
const aggregate_root_1 = require("../../common/domain/aggregate-root");
const value_objects_1 = require("../../common/domain/value-objects");
const session_imported_event_1 = require("./events/session-imported.event");
const session_statistics_vo_1 = require("./session-statistics.vo");
class Session extends aggregate_root_1.AggregateRoot {
    constructor(params) {
        super();
        this.prompts = [];
        this.id = params.id || value_objects_1.SessionId.generate();
        this.projectPath = params.projectPath;
        this.createdAt = params.createdAt || new Date();
        this.metadata = params.metadata || {};
        this.validate();
    }
    validate() {
        if (!this.projectPath || this.projectPath.trim().length === 0) {
            throw new Error('Session project path is required');
        }
        if (this.projectPath.length > 500) {
            throw new Error('Session project path must be less than 500 characters');
        }
    }
    addPrompt(prompt) {
        if (!prompt.sessionId.equals(this.id)) {
            throw new Error('Prompt does not belong to this session');
        }
        this.prompts.push(prompt);
    }
    getPrompts() {
        return [...this.prompts];
    }
    getStatistics() {
        return new session_statistics_vo_1.SessionStatistics({
            totalPrompts: this.prompts.length,
            userPrompts: this.prompts.filter((p) => p.isUserRole()).length,
            assistantPrompts: this.prompts.filter((p) => p.isAssistantRole()).length,
            firstPromptAt: this.prompts[0]?.timestamp,
            lastPromptAt: this.prompts[this.prompts.length - 1]?.timestamp,
        });
    }
    markAsImported() {
        this.addDomainEvent(new session_imported_event_1.SessionImportedEvent(this.id, this.projectPath, this.prompts.length, this.metadata));
    }
    hasPrompts() {
        return this.prompts.length > 0;
    }
    getPromptCount() {
        return this.prompts.length;
    }
    getTimeRange() {
        if (this.prompts.length === 0) {
            return null;
        }
        const timestamps = this.prompts.map((p) => p.timestamp);
        return {
            start: new Date(Math.min(...timestamps.map((t) => t.getTime()))),
            end: new Date(Math.max(...timestamps.map((t) => t.getTime()))),
        };
    }
}
exports.Session = Session;
//# sourceMappingURL=session.entity.js.map