"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportResult = void 0;
class ImportResult {
    constructor(data) {
        this.sessionCount = data.sessionCount;
        this.promptCount = data.promptCount;
        this.errors = data.errors;
        this.duration = data.duration;
    }
    hasErrors() {
        return this.errors.length > 0;
    }
    isSuccess() {
        return !this.hasErrors() && this.sessionCount > 0;
    }
    getAveragePromptsPerSession() {
        if (this.sessionCount === 0)
            return 0;
        return this.promptCount / this.sessionCount;
    }
    getDurationInSeconds() {
        return this.duration / 1000;
    }
    toJSON() {
        return {
            sessionCount: this.sessionCount,
            promptCount: this.promptCount,
            errors: this.errors,
            duration: this.duration,
            averagePromptsPerSession: this.getAveragePromptsPerSession(),
            durationInSeconds: this.getDurationInSeconds(),
        };
    }
}
exports.ImportResult = ImportResult;
//# sourceMappingURL=import-result.dto.js.map