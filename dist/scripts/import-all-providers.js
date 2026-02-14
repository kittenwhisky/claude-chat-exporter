#!/usr/bin/env node
"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const app_module_1 = require("../app.module");
const typeorm_1 = require("typeorm");
const fs = __importStar(require("fs"));
const path = __importStar(require("path"));
const common_1 = require("@nestjs/common");
const import_session_use_case_1 = require("../modules/import/application/import-session.use-case");
const cursor_import_service_1 = require("../modules/import/cursor/cursor-import.service");
async function importAllProviders() {
    const logger = new common_1.Logger('ImportAllProviders');
    const app = await core_1.NestFactory.createApplicationContext(app_module_1.AppModule);
    const dataSource = app.get(typeorm_1.DataSource);
    const stats = [];
    try {
        logger.log('🚀 Starting multi-provider import...\n');
        logger.log('📦 Importing Claude Code sessions...');
        const claudeStats = await importClaudeCode(app, dataSource);
        stats.push(claudeStats);
        logger.log('\n📝 Importing Cursor conversations...');
        const cursorStats = await importCursor(app);
        stats.push(cursorStats);
        const specificPaths = process.argv.slice(2);
        if (specificPaths.length > 0) {
            logger.log('\n📁 Importing from specific paths...');
            for (const pathArg of specificPaths) {
                if (pathArg.includes('.specstory')) {
                    const projectPath = pathArg.replace('/.specstory/history', '');
                    const result = await importCursorPath(app, projectPath);
                    stats.push(result);
                }
            }
        }
        displaySummary(stats, logger);
    }
    catch (error) {
        logger.error('Import failed:', error);
    }
    finally {
        await app.close();
    }
}
async function importClaudeCode(app, dataSource) {
    const stats = {
        provider: 'Claude Code',
        projects: 0,
        sessions: 0,
        conversations: 0,
        messages: 0,
        turns: 0,
        errors: [],
    };
    try {
        const claudeHomes = [
            path.join(process.env.HOME, '.claude'),
            path.join(process.env.HOME, '.config/claude'),
        ];
        let claudeProjectsPath = null;
        let isDesktopSessions = false;
        for (const home of claudeHomes) {
            const desktopSessionsPath = path.join(home, 'claude_desktop_sessions');
            if (fs.existsSync(desktopSessionsPath)) {
                claudeProjectsPath = desktopSessionsPath;
                isDesktopSessions = true;
                break;
            }
            const projectsPath = path.join(home, 'projects');
            if (fs.existsSync(projectsPath)) {
                claudeProjectsPath = projectsPath;
                break;
            }
        }
        if (!claudeProjectsPath) {
            stats.errors.push('Claude sessions directory not found (checked ~/.claude/claude_desktop_sessions and ~/.claude/projects)');
            return stats;
        }
        const importUseCase = app.get(import_session_use_case_1.ImportSessionUseCase);
        const projectDirs = fs.readdirSync(claudeProjectsPath).filter((dir) => {
            const fullPath = path.join(claudeProjectsPath, dir);
            return (fs.statSync(fullPath).isDirectory() &&
                (isDesktopSessions || dir.startsWith('-')));
        });
        stats.projects = projectDirs.length;
        for (const projectDir of projectDirs) {
            const projectPath = isDesktopSessions
                ? projectDir.replace(/_/g, '/')
                : decodeProjectPath(projectDir);
            const fullPath = path.join(claudeProjectsPath, projectDir);
            const sessionFiles = fs
                .readdirSync(fullPath)
                .filter((file) => file.endsWith('.jsonl'));
            for (const sessionFile of sessionFiles) {
                try {
                    const sessionId = path.basename(sessionFile, '.jsonl');
                    const result = await importUseCase.execute({
                        projectPath,
                        sessionId,
                    });
                    stats.sessions += result.sessionsImported;
                    stats.messages += result.totalMessages;
                }
                catch (error) {
                    stats.errors.push(`Failed to import ${sessionFile}: ${error.message}`);
                }
            }
        }
        const dbCounts = await dataSource.query(`
      SELECT 
        COUNT(DISTINCT s.id) as sessions,
        SUM(s.message_count) as messages
      FROM sessions s
      JOIN projects p ON s.project_id = p.id
      JOIN providers pr ON p.provider_id = pr.id
      WHERE pr.name = 'claude_code'
    `);
        if (dbCounts[0]) {
            stats.sessions = parseInt(dbCounts[0].sessions);
            stats.messages = parseInt(dbCounts[0].messages);
        }
    }
    catch (error) {
        stats.errors.push(`Fatal error: ${error.message}`);
    }
    return stats;
}
async function importCursor(app) {
    const cursorImportService = app.get(cursor_import_service_1.CursorImportService);
    const result = await cursorImportService.importAllCursorProjects();
    return {
        provider: 'Cursor',
        projects: result.projectsImported,
        sessions: 0,
        conversations: result.conversationsImported,
        messages: 0,
        turns: result.turnsImported,
        errors: result.errors,
    };
}
async function importCursorPath(app, projectPath) {
    const cursorImportService = app.get(cursor_import_service_1.CursorImportService);
    const result = await cursorImportService.importFromDirectory(projectPath);
    return {
        provider: 'Cursor (specific)',
        projects: result.projectsImported,
        sessions: 0,
        conversations: result.conversationsImported,
        messages: 0,
        turns: result.turnsImported,
        errors: result.errors,
    };
}
function displaySummary(stats, logger) {
    logger.log('\n' + '='.repeat(80));
    logger.log('📊 IMPORT SUMMARY');
    logger.log('='.repeat(80));
    const table = [];
    let totalProjects = 0;
    let totalSessions = 0;
    let totalConversations = 0;
    let totalMessages = 0;
    let totalTurns = 0;
    let totalErrors = 0;
    for (const stat of stats) {
        table.push({
            Provider: stat.provider,
            Projects: stat.projects,
            Sessions: stat.sessions,
            Conversations: stat.conversations,
            Messages: stat.messages,
            Turns: stat.turns,
            Errors: stat.errors.length,
        });
        totalProjects += stat.projects;
        totalSessions += stat.sessions;
        totalConversations += stat.conversations;
        totalMessages += stat.messages;
        totalTurns += stat.turns;
        totalErrors += stat.errors.length;
    }
    console.table(table);
    logger.log('\n📈 TOTALS:');
    logger.log(`Total Projects: ${totalProjects}`);
    logger.log(`Total Sessions: ${totalSessions}`);
    logger.log(`Total Conversations: ${totalConversations}`);
    logger.log(`Total Messages: ${totalMessages}`);
    logger.log(`Total Turns: ${totalTurns}`);
    logger.log(`Total Errors: ${totalErrors}`);
    if (totalErrors > 0) {
        logger.log('\n❌ ERRORS:');
        for (const stat of stats) {
            if (stat.errors.length > 0) {
                logger.log(`\n${stat.provider}:`);
                stat.errors.forEach((err) => logger.log(`  - ${err}`));
            }
        }
    }
    logger.log('\n✅ Import complete!');
}
function decodeProjectPath(encodedPath) {
    return encodedPath.replace(/^-/, '/').replace(/-/g, '/');
}
importAllProviders().catch(console.error);
//# sourceMappingURL=import-all-providers.js.map