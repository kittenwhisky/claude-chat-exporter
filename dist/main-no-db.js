#!/usr/bin/env node
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bootstrap = void 0;
const claude_prompt_exporter_v1_1 = require("./lib/claude-prompt-exporter-v1");
const fs = require("fs");
const path = require("path");
const os = require("os");
function loadConfig() {
    const configPath = path.join(os.homedir(), 'claude-chat-exporter', 'user-config.json');
    try {
        if (fs.existsSync(configPath)) {
            return JSON.parse(fs.readFileSync(configPath, 'utf8'));
        }
    }
    catch (e) {
        console.warn(`Warning: Could not read config file at ${configPath}: ${e.message}`);
    }
    return {};
}
const readlineSync = require("readline-sync");
const { exec } = require("child_process");
function openFolder(folderPath) {
    try {
        fs.mkdirSync(folderPath, { recursive: true });
    } catch (e) {}
    let cmd;
    switch (process.platform) {
        case 'win32': cmd = `start "" "${folderPath}"`; break;
        case 'darwin': cmd = `open "${folderPath}"`; break;
        default: cmd = `xdg-open "${folderPath}"`; break;
    }
    exec(cmd, (err) => {
        if (err) {
            console.log(`Could not open folder automatically. Path: ${folderPath}`);
        }
    });
}
function findClaudeHomes() {
    const homeDir = os.homedir();
    const homes = [];
    const candidates = [
        path.join(homeDir, '.claude'),
        path.join(homeDir, '.config', 'claude'),
    ];
    for (const candidate of candidates) {
        if (fs.existsSync(path.join(candidate, 'claude_desktop_sessions'))) {
            homes.push(path.join(candidate, 'claude_desktop_sessions'));
        }
        if (fs.existsSync(path.join(candidate, 'projects'))) {
            homes.push(path.join(candidate, 'projects'));
        }
    }
    return homes;
}
function hasMessages(filepath) {
    try {
        const content = fs.readFileSync(filepath, 'utf8');
        const lines = content.split('\n');
        for (const line of lines) {
            if (!line.trim()) continue;
            try {
                const data = JSON.parse(line);
                if (data.message && data.message.role) return true;
            } catch (e) {}
        }
    } catch (e) {}
    return false;
}
function getSessionStats(projectDir) {
    try {
        const files = fs.readdirSync(projectDir).filter(f => f.endsWith('.jsonl'));
        let latest = 0;
        let count = 0;
        for (const file of files) {
            const filepath = path.join(projectDir, file);
            if (!hasMessages(filepath)) continue;
            count++;
            const stat = fs.statSync(filepath);
            if (stat.mtimeMs > latest) latest = stat.mtimeMs;
        }
        return { latestTime: latest, sessionCount: count };
    }
    catch (e) {
        return { latestTime: 0, sessionCount: 0 };
    }
}
function readCwdFromSession(projectDir) {
    try {
        const files = fs.readdirSync(projectDir).filter(f => f.endsWith('.jsonl'));
        for (const file of files) {
            const content = fs.readFileSync(path.join(projectDir, file), 'utf8');
            const lines = content.split('\n');
            for (const line of lines) {
                if (!line.trim()) continue;
                try {
                    const data = JSON.parse(line);
                    if (data.cwd) return data.cwd;
                } catch (e) {}
            }
        }
    } catch (e) {}
    return null;
}
function discoverProjects() {
    const claudeHomes = findClaudeHomes();
    if (claudeHomes.length === 0) return [];
    const projectMap = new Map();
    for (const home of claudeHomes) {
        try {
            const entries = fs.readdirSync(home);
            for (const entry of entries) {
                const fullPath = path.join(home, entry);
                if (!fs.statSync(fullPath).isDirectory()) continue;
                const stats = getSessionStats(fullPath);
                if (stats.sessionCount === 0) continue;
                const resolvedPath = readCwdFromSession(fullPath) || entry;
                const displayName = path.basename(resolvedPath);
                const key = resolvedPath;
                if (!projectMap.has(key) || projectMap.get(key).latestTime < stats.latestTime) {
                    projectMap.set(key, {
                        dir: fullPath,
                        displayName,
                        resolvedPath,
                        sessionCount: stats.sessionCount,
                        latestTime: stats.latestTime,
                        lastAccessed: new Date(stats.latestTime),
                    });
                }
            }
        }
        catch (e) {}
    }
    return Array.from(projectMap.values()).sort((a, b) => b.latestTime - a.latestTime);
}
function toAnchor(title) {
    return title.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}
function exportMerged(projectPath, baseDir, displayName, exporterOptions) {
    const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1(projectPath, exporterOptions);
    const sessions = exporter.extractMessages();
    if (sessions.length === 0) {
        console.log('No sessions found to merge.');
        return { sessionsExported: 0, totalMessages: 0, mergedFilePath: null };
    }
    sessions.sort((a, b) => {
        const tsA = a.messages[0] && a.messages[0].timestamp ? new Date(a.messages[0].timestamp).getTime() : 0;
        const tsB = b.messages[0] && b.messages[0].timestamp ? new Date(b.messages[0].timestamp).getTime() : 0;
        return tsA - tsB;
    });
    let earliestDate = null;
    for (const session of sessions) {
        if (session.messages.length > 0) {
            const d = exporter.formatCreationDate(session.messages);
            if (!earliestDate || d < earliestDate) earliestDate = d;
        }
    }
    if (!earliestDate) earliestDate = exporter.formatCreationDate([]);
    const sessionData = sessions.map((session) => {
        const title = session.customTitle || exporter.generateTitle(session.messages, exporterOptions.exportMode || 'prompts');
        const firstTs = session.messages[0] && session.messages[0].timestamp ? new Date(session.messages[0].timestamp).toLocaleString() : 'Unknown';
        const lastTs = session.messages.length > 0 && session.messages[session.messages.length - 1].timestamp ? new Date(session.messages[session.messages.length - 1].timestamp).toLocaleString() : 'Unknown';
        const userCount = session.stats.userMessages || 0;
        const assistantCount = session.stats.assistantMessages || 0;
        const totalCount = userCount + assistantCount;
        const md = exporter.formatMarkdown(session.sessionId, session.messages, session.stats, title);
        return { title, firstTs, lastTs, userCount, assistantCount, totalCount, md };
    });
    const resolvedPath = path.resolve(projectPath);
    let merged = `# Project chat history\n\n`;
    merged += `**Project Path**: \`${resolvedPath}\`\n\n`;
    merged += `## Table of Contents\n\n`;
    merged += `| # | Session | Date Range | Messages |\n`;
    merged += `|---|---------|-----------|----------|\n`;
    sessionData.forEach((s, i) => {
        const anchor = toAnchor(s.title);
        merged += `| ${i + 1} | [${s.title}](#${anchor}) | ${s.firstTs} - ${s.lastTs} | ${s.totalCount} (${s.userCount} user, ${s.assistantCount} assistant) |\n`;
    });
    merged += `\n---\n\n`;
    let totalMessages = 0;
    sessionData.forEach((s) => {
        const sessionContent = s.md.replace(/^# Claude Session Export : .+/m, `# ${s.title}`);
        merged += sessionContent + '\n\n---\n\n';
        totalMessages += s.totalCount;
    });
    const sanitizedName = exporter.sanitizeFilename(`${earliestDate} claude - merged - ${displayName}`);
    const mergedFilePath = path.join(baseDir, `${sanitizedName}.md`);
    fs.mkdirSync(baseDir, { recursive: true });
    fs.writeFileSync(mergedFilePath, merged);
    let earliestCtime = Infinity, latestMod = 0;
    for (const session of sessions) {
        if (session.sourceFile) {
            try {
                const stat = fs.statSync(session.sourceFile);
                const ctime = stat.birthtimeMs || stat.ctimeMs;
                if (ctime < earliestCtime) earliestCtime = ctime;
                if (stat.mtimeMs > latestMod) latestMod = stat.mtimeMs;
            }
            catch (e) {}
        }
    }
    if (earliestCtime !== Infinity && latestMod !== 0) {
        try {
            const modifiedDate = new Date(latestMod);
            fs.utimesSync(mergedFilePath, modifiedDate, modifiedDate);
            if (process.platform === 'win32') {
                const { execSync } = require('child_process');
                const creationDate = new Date(earliestCtime);
                const isoStr = creationDate.toISOString();
                const ps = `(Get-Item '${mergedFilePath.replace(/'/g, "''")}').CreationTime = [DateTime]::Parse('${isoStr}')`;
                execSync(`powershell -Command "${ps}"`, { stdio: 'ignore' });
            }
        }
        catch (e) {}
    }
    console.log(`Merged ${sessions.length} sessions (${totalMessages} messages) into ${path.basename(mergedFilePath)}`);
    return { sessionsExported: sessions.length, totalMessages, mergedFilePath };
}
function interactiveMainMenu() {
    const config = loadConfig();
    const baseDir = config.outputDir || path.join(os.homedir(), 'claude-chat-exporter');
    console.log('Claude Code Exporter v2.0.5\n');
    console.log('Main Menu:\n');
    console.log('  1) Export chats from all projects');
    console.log('  2) Select a project to export');
    console.log('  3) Open the exported-chats folder');
    console.log('  4) Open the codebase folder');
    console.log('');
    const answer = readlineSync.question('Choose an option [1-4]: ', {
        defaultInput: '1',
    });
    const choice = parseInt(answer);
    if (isNaN(choice) || choice < 1 || choice > 4) {
        console.log('Invalid selection.');
        return { action: 'invalid', config, baseDir };
    }
    const actions = ['exportAll', 'selectProject', 'openExports', 'openCodebase'];
    return { action: actions[choice - 1], config, baseDir };
}
function interactiveProjectSelect() {
    const projects = discoverProjects();
    if (projects.length === 0) {
        console.log('No Claude projects found.');
        return null;
    }
    console.log('Select a project to export:\n');
    projects.forEach((p, i) => {
        const date = p.lastAccessed.toLocaleDateString();
        const sessions = p.sessionCount === 1 ? '1 session' : `${p.sessionCount} sessions`;
        console.log(`  ${String(i + 1).padStart(3)}) ${p.displayName}  (${sessions}, last: ${date})`);
        console.log(`       ${p.resolvedPath}`);
    });
    console.log('');
    const answer = readlineSync.question(`Choose a project [1-${projects.length}]: `, {
        defaultInput: '1',
    });
    const index = parseInt(answer);
    if (isNaN(index) || index < 1 || index > projects.length) {
        console.log('Invalid selection.');
        return null;
    }
    return projects[index - 1];
}
async function bootstrap() {
    const args = process.argv.slice(2);
    if (args.includes('--help') || args.includes('-h')) {
        console.log('Claude Code Exporter v2.0.5 (No-DB Mode)');
        console.log('');
        console.log('Usage: claude-chat-export [project-path] [options]');
        console.log('       claude-chat-export              (interactive project picker)');
        console.log('');
        console.log('Commands available in no-db mode:');
        console.log('  export     Export Claude Code sessions (default)');
        console.log('  aggregate  Aggregate all prompts by project');
        console.log('');
        console.log('Options:');
        console.log('  --prompts      Export prompts only (default)');
        console.log('  --outputs      Export outputs only');
        console.log('  --full         Export full conversation');
        console.log('  --json         Export as JSON');
        console.log('  --markdown     Export as Markdown (default)');
        console.log('  --txt          Export as plain text');
        console.log('  --both         Export in both formats');
        console.log('  -o, --output   Output directory');
        console.log('  -v, --verbose  Verbose output');
        console.log('  --period       Filter by period (e.g., 7d, 2w, 3m)');
        console.log('  -a, --allprojects  Export chats from all projects');
        console.log('  --structured   Extract structured data (insights, tasks, etc.)');
        console.log('  --mermaid      Generate Mermaid sequence diagrams (.mmd files)');
        console.log('  --merge        Merge all sessions into a single output file');
        console.log('  --split        Export per-session files (default)');
        console.log('');
        console.log('Config: ~/claude-chat-exporter/user-config.json');
        console.log('  { "outputDir": "/path/to/exports" }');
        console.log('');
        console.log('Note: For database features, use --db flag with proper credentials');
        return;
    }
    if (args.length === 0) {
        const { action, config, baseDir } = interactiveMainMenu();
        if (action === 'invalid') return;
        if (action === 'openExports') {
            openFolder(baseDir);
            console.log(`Opening exports folder: ${baseDir}`);
            return;
        }
        if (action === 'openCodebase') {
            const codebaseDir = path.resolve(__dirname, '..');
            openFolder(codebaseDir);
            console.log(`Opening codebase folder: ${codebaseDir}`);
            return;
        }
        if (action === 'selectProject') {
            const selected = interactiveProjectSelect();
            if (!selected) return;
            const outputDir = path.join(baseDir, selected.displayName);
            try {
                const exportMode = config.exportMode || 'prompts';
                const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1(selected.resolvedPath, { interactive: false, sessionDir: selected.dir, exportMode });
                const result = await exporter.export(outputDir);
                console.log(`\nExported ${result.sessionsExported || 0} sessions (${result.totalMessages || 0} total messages) to ${outputDir}/`);
            }
            catch (error) {
                console.error('Error:', error.message);
                process.exit(1);
            }
            return;
        }
        if (action === 'exportAll') {
            const projects = discoverProjects();
            if (projects.length === 0) {
                console.log('No projects found.');
                return;
            }
            console.log(`Found ${projects.length} projects to export.\n`);
            const exportMode = config.exportMode || 'prompts';
            let totalSessions = 0, totalMessages = 0;
            for (const project of projects) {
                const projectOutputDir = path.join(baseDir, project.displayName);
                try {
                    const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1(project.resolvedPath, {
                        interactive: false,
                        sessionDir: project.dir,
                        exportMode,
                    });
                    const result = await exporter.export(projectOutputDir);
                    totalSessions += result.sessionsExported || 0;
                    totalMessages += result.totalMessages || 0;
                }
                catch (e) {
                    console.warn(`Warning: Could not export "${project.displayName}": ${e.message}`);
                }
            }
            console.log(`\nExported ${totalSessions} sessions (${totalMessages} messages) from ${projects.length} projects to ${baseDir}/`);
            return;
        }
        return;
    }
    let command = 'export';
    let projectPath = process.cwd();
    if (args[0] === 'export' || args[0] === 'aggregate') {
        command = args[0];
        if (command === 'export') {
            for (let i = 1; i < args.length; i++) {
                if (!args[i].startsWith('-')) {
                    projectPath = args[i];
                    break;
                }
            }
        }
    }
    else if (!args[0].startsWith('--')) {
        projectPath = args[0];
    }
    const options = {};
    for (let i = 0; i < args.length; i++) {
        const arg = args[i];
        if (arg === '--prompts')
            options.exportMode = 'prompts';
        else if (arg === '--outputs')
            options.exportMode = 'outputs';
        else if (arg === '--full')
            options.exportMode = 'full';
        else if (arg === '--json')
            options.exportFormat = 'json';
        else if (arg === '--markdown')
            options.exportFormat = 'markdown';
        else if (arg === '--txt')
            options.exportFormat = 'txt';
        else if (arg === '--both')
            options.exportFormat = 'both';
        else if (arg === '--allprojects' || arg === '-a')
            options.aggregate = true;
        else if (arg === '--structured')
            options.extractStructured = true;
        else if (arg === '--mermaid')
            options.generateMermaid = true;
        else if (arg === '--merge')
            options.merged = true;
        else if (arg === '--split')
            options.merged = false;
        else if (arg === '--period' && i + 1 < args.length) {
            options.period = args[++i];
        }
        else if ((arg === '-o' || arg === '--output') && i + 1 < args.length) {
            options.outputDir = args[++i];
        }
        else if (arg === '-v' || arg === '--verbose')
            options.verbose = true;
    }
    if (command === 'aggregate') {
        options.aggregate = true;
    }
    try {
        const config = loadConfig();
        if (!options.exportMode && config.exportMode) {
            options.exportMode = config.exportMode;
        }
        const baseDir = options.outputDir || config.outputDir || path.join(os.homedir(), 'claude-chat-exporter');
        const projectName = path.basename(projectPath);
        const outputDir = options.outputDir ? baseDir : (options.aggregate ? baseDir : path.join(baseDir, projectName));
        if (options.aggregate) {
            const projects = discoverProjects();
            if (projects.length === 0) {
                console.log('No projects found.');
                return;
            }
            console.log(`Found ${projects.length} projects to export.\n`);
            let totalSessions = 0, totalMessages = 0;
            for (const project of projects) {
                const projectOutputDir = path.join(baseDir, project.displayName);
                try {
                    if (options.merged) {
                        const result = exportMerged(project.resolvedPath, baseDir, project.displayName, {
                            interactive: false,
                            sessionDir: project.dir,
                            exportMode: options.exportMode || 'prompts',
                            verbose: options.verbose,
                        });
                        totalSessions += result.sessionsExported || 0;
                        totalMessages += result.totalMessages || 0;
                    }
                    else {
                        const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1(project.resolvedPath, {
                            interactive: false,
                            sessionDir: project.dir,
                            exportMode: options.exportMode || 'prompts',
                            exportFormat: options.exportFormat,
                            verbose: options.verbose,
                            extractStructured: options.extractStructured,
                            generateMermaid: options.generateMermaid,
                        });
                        const result = await exporter.export(projectOutputDir);
                        totalSessions += result.sessionsExported || 0;
                        totalMessages += result.totalMessages || 0;
                    }
                }
                catch (e) {
                    console.warn(`Warning: Could not export "${project.displayName}": ${e.message}`);
                }
            }
            if (options.merged) {
                console.log(`\nMerged ${totalSessions} sessions (${totalMessages} messages) from ${projects.length} projects to ${baseDir}/`);
            }
            else {
                console.log(`\nExported ${totalSessions} sessions (${totalMessages} messages) from ${projects.length} projects to ${baseDir}/`);
            }
        }
        else if (options.merged) {
            const result = exportMerged(projectPath, baseDir, projectName, options);
        }
        else {
            const exporter = new claude_prompt_exporter_v1_1.ClaudePromptExporterV1(projectPath, options);
            const result = await exporter.export(outputDir);
            console.log(`\nExported ${result.sessionsExported || 0} sessions (${result.totalMessages || 0} total messages) to ${outputDir}/`);
        }
    }
    catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
    }
}
exports.bootstrap = bootstrap;
if (require.main === module) {
    bootstrap().catch((error) => {
        console.error('Fatal error:', error);
        process.exit(1);
    });
}
//# sourceMappingURL=main-no-db.js.map