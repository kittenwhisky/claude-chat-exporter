"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportResult = void 0;
class ExportResult {
    constructor(data) {
        this.filesCreated = data.filesCreated;
        this.format = data.format;
        this.errors = data.errors;
    }
    isSuccess() {
        return this.errors.length === 0 && this.filesCreated > 0;
    }
    hasErrors() {
        return this.errors.length > 0;
    }
}
exports.ExportResult = ExportResult;
//# sourceMappingURL=export-result.dto.js.map