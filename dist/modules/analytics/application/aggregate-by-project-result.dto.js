"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AggregateByProjectResult = void 0;
class AggregateByProjectResult {
    constructor(data) {
        this.projectsAggregated = data.projectsAggregated;
        this.totalPrompts = data.totalPrompts;
        this.outputPath = data.outputPath;
    }
    hasData() {
        return this.projectsAggregated > 0 && this.totalPrompts > 0;
    }
}
exports.AggregateByProjectResult = AggregateByProjectResult;
//# sourceMappingURL=aggregate-by-project-result.dto.js.map