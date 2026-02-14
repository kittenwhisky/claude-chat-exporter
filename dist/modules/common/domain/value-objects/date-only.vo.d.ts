export declare class DateOnly {
    private readonly value;
    constructor(date: Date | string);
    static today(): DateOnly;
    static yesterday(): DateOnly;
    static fromString(dateString: string): DateOnly;
    toString(): string;
    toDate(): Date;
    equals(other: DateOnly): boolean;
    isBefore(other: DateOnly): boolean;
    isAfter(other: DateOnly): boolean;
    addDays(days: number): DateOnly;
    getDifferenceInDays(other: DateOnly): number;
}
