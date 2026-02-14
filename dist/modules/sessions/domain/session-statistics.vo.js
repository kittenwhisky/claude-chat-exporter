"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionStatistics = void 0;
class SessionStatistics {
    constructor(data) {
        this.totalPrompts = data.totalPrompts;
        this.userPrompts = data.userPrompts;
        this.assistantPrompts = data.assistantPrompts;
        this.firstPromptAt = data.firstPromptAt;
        this.lastPromptAt = data.lastPromptAt;
    }
    getResponseRatio() {
        if (this.userPrompts === 0)
            return 0;
        return this.assistantPrompts / this.userPrompts;
    }
    getDuration() {
        if (!this.firstPromptAt || !this.lastPromptAt) {
            return null;
        }
        return this.lastPromptAt.getTime() - this.firstPromptAt.getTime();
    }
    getDurationInMinutes() {
        const duration = this.getDuration();
        if (duration === null)
            return null;
        return Math.round(duration / (1000 * 60));
    }
    getAveragePromptsPerMinute() {
        const durationInMinutes = this.getDurationInMinutes();
        if (!durationInMinutes || durationInMinutes === 0)
            return null;
        return this.totalPrompts / durationInMinutes;
    }
    isEmpty() {
        return this.totalPrompts === 0;
    }
}
exports.SessionStatistics = SessionStatistics;
//# sourceMappingURL=session-statistics.vo.js.map