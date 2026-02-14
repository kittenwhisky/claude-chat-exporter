"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.TopicRules = void 0;
class TopicRules {
    constructor(data) {
        this.keywords = data.keywords.map((k) => k.toLowerCase());
        this.patterns = data.patterns.map((p) => new RegExp(p, 'i'));
        this.excludeKeywords = data.excludeKeywords.map((k) => k.toLowerCase());
        this.minConfidence = data.minConfidence || 0.5;
        this.validate();
    }
    validate() {
        if (this.minConfidence < 0 || this.minConfidence > 1) {
            throw new Error('Minimum confidence must be between 0 and 1');
        }
        for (const pattern of this.patterns) {
            try {
                pattern.test('test');
            }
            catch {
                throw new Error(`Invalid regex pattern: ${pattern}`);
            }
        }
    }
    calculateConfidence(prompt) {
        return this.calculateConfidenceForContent(prompt.content);
    }
    calculateConfidenceForContent(content) {
        let score = 0;
        const lowerContent = content.toLowerCase();
        const maxScore = this.keywords.length * 0.2 + this.patterns.length * 0.3;
        for (const keyword of this.keywords) {
            if (lowerContent.includes(keyword)) {
                score += 0.2;
            }
        }
        for (const pattern of this.patterns) {
            if (pattern.test(content)) {
                score += 0.3;
            }
        }
        for (const exclude of this.excludeKeywords) {
            if (lowerContent.includes(exclude)) {
                score -= 0.5;
            }
        }
        if (maxScore > 0) {
            score = score / maxScore;
        }
        return Math.max(0, Math.min(1, score));
    }
    hasKeyword(keyword) {
        return this.keywords.includes(keyword.toLowerCase());
    }
    hasPattern(pattern) {
        return this.patterns.some((p) => p.source === pattern);
    }
    hasExcludeKeyword(keyword) {
        return this.excludeKeywords.includes(keyword.toLowerCase());
    }
    addKeyword(keyword) {
        if (this.hasKeyword(keyword)) {
            return this;
        }
        return new TopicRules({
            keywords: [...this.keywords, keyword],
            patterns: this.patterns.map((p) => p.source),
            excludeKeywords: this.excludeKeywords,
            minConfidence: this.minConfidence,
        });
    }
    removeKeyword(keyword) {
        return new TopicRules({
            keywords: this.keywords.filter((k) => k !== keyword.toLowerCase()),
            patterns: this.patterns.map((p) => p.source),
            excludeKeywords: this.excludeKeywords,
            minConfidence: this.minConfidence,
        });
    }
    isEmpty() {
        return (this.keywords.length === 0 &&
            this.patterns.length === 0 &&
            this.excludeKeywords.length === 0);
    }
    toJSON() {
        return {
            keywords: [...this.keywords],
            patterns: this.patterns.map((p) => p.source),
            excludeKeywords: [...this.excludeKeywords],
            minConfidence: this.minConfidence,
        };
    }
}
exports.TopicRules = TopicRules;
//# sourceMappingURL=topic-rules.vo.js.map