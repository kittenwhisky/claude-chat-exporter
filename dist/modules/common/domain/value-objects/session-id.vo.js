"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SessionId = void 0;
const uuid_1 = require("uuid");
class SessionId {
    constructor(value) {
        this.value = value;
        if (!SessionId.isValidUuid(value)) {
            throw new Error(`Invalid SessionId: ${value}`);
        }
    }
    static generate() {
        return new SessionId((0, uuid_1.v4)());
    }
    static fromString(value) {
        return new SessionId(value);
    }
    toString() {
        return this.value;
    }
    equals(other) {
        return this.value === other.value;
    }
    static isValidUuid(value) {
        return SessionId.UUID_REGEX.test(value);
    }
}
exports.SessionId = SessionId;
SessionId.UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
//# sourceMappingURL=session-id.vo.js.map