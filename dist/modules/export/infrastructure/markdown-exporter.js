"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.MarkdownExporter = void 0;
const common_1 = require("@nestjs/common");
const export_format_enum_1 = require("../domain/export-format.enum");
let MarkdownExporter = class MarkdownExporter {
    export(data) {
        const lines = [];
        lines.push('# Claude Code Session Export');
        lines.push('');
        lines.push(`**Export Mode**: ${this.formatMode(data.mode)}`);
        lines.push(`**Export Date**: ${new Date().toISOString()}`);
        lines.push('');
        for (const { session, prompts } of data.sessions) {
            lines.push('---');
            lines.push('');
            lines.push(`## Session: ${session.id.toString()}`);
            lines.push('');
            lines.push(`**Project Path**: ${session.projectPath}`);
            lines.push(`**Created At**: ${session.createdAt.toISOString()}`);
            lines.push(`**Total Prompts**: ${prompts.length}`);
            lines.push('');
            if (prompts.length > 0) {
                lines.push('### Messages');
                lines.push('');
                for (const prompt of prompts) {
                    lines.push(`#### ${this.formatRole(prompt.role)} - ${prompt.timestamp.toISOString()}`);
                    lines.push('');
                    lines.push('```');
                    lines.push(prompt.content);
                    lines.push('```');
                    lines.push('');
                }
            }
        }
        return lines.join('\n');
    }
    formatMode(mode) {
        switch (mode) {
            case export_format_enum_1.ExportMode.PROMPTS_ONLY:
                return 'Prompts Only';
            case export_format_enum_1.ExportMode.OUTPUTS_ONLY:
                return 'Outputs Only';
            case export_format_enum_1.ExportMode.FULL_CONVERSATION:
                return 'Full Conversation';
            default:
                return mode;
        }
    }
    formatRole(role) {
        return role.charAt(0).toUpperCase() + role.slice(1);
    }
};
exports.MarkdownExporter = MarkdownExporter;
exports.MarkdownExporter = MarkdownExporter = __decorate([
    (0, common_1.Injectable)()
], MarkdownExporter);
//# sourceMappingURL=markdown-exporter.js.map