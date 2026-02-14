"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DateOnly = void 0;
class DateOnly {
    constructor(date) {
        this.value = new Date(date);
        this.value.setHours(0, 0, 0, 0);
    }
    static today() {
        return new DateOnly(new Date());
    }
    static yesterday() {
        const date = new Date();
        date.setDate(date.getDate() - 1);
        return new DateOnly(date);
    }
    static fromString(dateString) {
        return new DateOnly(dateString);
    }
    toString() {
        return this.value.toISOString().split('T')[0];
    }
    toDate() {
        return new Date(this.value);
    }
    equals(other) {
        return this.value.getTime() === other.value.getTime();
    }
    isBefore(other) {
        return this.value.getTime() < other.value.getTime();
    }
    isAfter(other) {
        return this.value.getTime() > other.value.getTime();
    }
    addDays(days) {
        const newDate = new Date(this.value);
        newDate.setDate(newDate.getDate() + days);
        return new DateOnly(newDate);
    }
    getDifferenceInDays(other) {
        const diffTime = Math.abs(this.value.getTime() - other.value.getTime());
        return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    }
}
exports.DateOnly = DateOnly;
//# sourceMappingURL=date-only.vo.js.map