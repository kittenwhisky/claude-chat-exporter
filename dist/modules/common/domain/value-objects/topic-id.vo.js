"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TopicId = void 0;
const uuid_1 = require("uuid");
class TopicId {
    constructor(value) {
        this.value = value;
        if (!TopicId.isValidUuid(value)) {
            throw new Error(`Invalid TopicId: ${value}`);
        }
    }
    static generate() {
        return new TopicId((0, uuid_1.v4)());
    }
    static fromString(value) {
        return new TopicId(value);
    }
    toString() {
        return this.value;
    }
    equals(other) {
        return this.value === other.value;
    }
    static isValidUuid(value) {
        return TopicId.UUID_REGEX.test(value);
    }
}
exports.TopicId = TopicId;
TopicId.UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
//# sourceMappingURL=topic-id.vo.js.map