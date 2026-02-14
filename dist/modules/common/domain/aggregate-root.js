"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.AggregateRoot = exports.DomainEvent = void 0;
class DomainEvent {
    constructor(aggregateId) {
        this.aggregateId = aggregateId;
        this.occurredOn = new Date();
    }
}
exports.DomainEvent = DomainEvent;
class AggregateRoot {
    constructor() {
        this.domainEvents = [];
    }
    addDomainEvent(event) {
        this.domainEvents.push(event);
    }
    clearEvents() {
        this.domainEvents = [];
    }
    getUncommittedEvents() {
        return this.domainEvents;
    }
}
exports.AggregateRoot = AggregateRoot;
//# sourceMappingURL=aggregate-root.js.map