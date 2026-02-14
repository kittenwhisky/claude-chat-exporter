"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PromptId = void 0;
const uuid_1 = require("uuid");
class PromptId {
    constructor(value) {
        this.value = value;
        if (!PromptId.isValidUuid(value)) {
            throw new Error(`Invalid PromptId: ${value}`);
        }
    }
    static generate() {
        return new PromptId((0, uuid_1.v4)());
    }
    static fromString(value) {
        return new PromptId(value);
    }
    toString() {
        return this.value;
    }
    equals(other) {
        return this.value === other.value;
    }
    static isValidUuid(value) {
        return PromptId.UUID_REGEX.test(value);
    }
}
exports.PromptId = PromptId;
PromptId.UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
//# sourceMappingURL=prompt-id.vo.js.map