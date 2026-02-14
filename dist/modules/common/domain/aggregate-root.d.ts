export declare abstract class DomainEvent {
    readonly aggregateId: string;
    readonly occurredOn: Date;
    constructor(aggregateId: string);
}
export declare abstract class AggregateRoot {
    private domainEvents;
    protected addDomainEvent(event: DomainEvent): void;
    clearEvents(): void;
    getUncommittedEvents(): DomainEvent[];
}
