"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptAddedEvent = void 0;
const aggregate_root_1 = require("../../../common/domain/aggregate-root");
class PromptAddedEvent extends aggregate_root_1.DomainEvent {
    constructor(promptId, sessionId, role, timestamp, contentLength) {
        super(promptId.toString());
        this.promptId = promptId;
        this.sessionId = sessionId;
        this.role = role;
        this.timestamp = timestamp;
        this.contentLength = contentLength;
    }
}
exports.PromptAddedEvent = PromptAddedEvent;
//# sourceMappingURL=prompt-added.event.js.map