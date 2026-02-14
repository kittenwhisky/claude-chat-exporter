"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionImportedEvent = void 0;
const aggregate_root_1 = require("../../../common/domain/aggregate-root");
class SessionImportedEvent extends aggregate_root_1.DomainEvent {
    constructor(sessionId, projectPath, promptCount, metadata) {
        super(sessionId.toString());
        this.sessionId = sessionId;
        this.projectPath = projectPath;
        this.promptCount = promptCount;
        this.metadata = metadata;
    }
}
exports.SessionImportedEvent = SessionImportedEvent;
//# sourceMappingURL=session-imported.event.js.map