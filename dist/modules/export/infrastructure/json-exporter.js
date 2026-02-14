"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.JsonExporter = void 0;
const common_1 = require("@nestjs/common");
let JsonExporter = class JsonExporter {
    export(data) {
        const exportObject = {
            exportMode: data.mode,
            exportDate: new Date().toISOString(),
            sessions: data.sessions.map(({ session, prompts }) => ({
                sessionId: session.id.toString(),
                projectPath: session.projectPath,
                createdAt: session.createdAt.toISOString(),
                metadata: session.metadata,
                statistics: {
                    totalPrompts: prompts.length,
                    userPrompts: prompts.filter((p) => p.isUserRole()).length,
                    assistantPrompts: prompts.filter((p) => p.isAssistantRole()).length,
                },
                messages: prompts.map((prompt) => ({
                    role: prompt.role,
                    content: prompt.content,
                    timestamp: prompt.timestamp.toISOString(),
                    metadata: prompt.metadata,
                    statistics: {
                        contentLength: prompt.getContentLength(),
                        wordCount: prompt.getWordCount(),
                    },
                })),
            })),
        };
        return JSON.stringify(exportObject, null, 2);
    }
};
exports.JsonExporter = JsonExporter;
exports.JsonExporter = JsonExporter = __decorate([
    (0, common_1.Injectable)()
], JsonExporter);
//# sourceMappingURL=json-exporter.js.map