"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportMode = exports.ExportFormat = void 0;
var ExportFormat;
(function (ExportFormat) {
    ExportFormat["MARKDOWN"] = "markdown";
    ExportFormat["JSON"] = "json";
    ExportFormat["BOTH"] = "both";
})(ExportFormat || (exports.ExportFormat = ExportFormat = {}));
var ExportMode;
(function (ExportMode) {
    ExportMode["PROMPTS_ONLY"] = "prompts";
    ExportMode["OUTPUTS_ONLY"] = "outputs";
    ExportMode["FULL_CONVERSATION"] = "full";
})(ExportMode || (exports.ExportMode = ExportMode = {}));
//# sourceMappingURL=export-format.enum.js.map