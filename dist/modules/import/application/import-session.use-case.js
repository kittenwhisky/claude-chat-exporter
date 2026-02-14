"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var ImportSessionUseCase_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.ImportSessionUseCase = void 0;
const common_1 = require("@nestjs/common");
const cqrs_1 = require("@nestjs/cqrs");
const session_factory_1 = require("../domain/session.factory");
const import_result_dto_1 = require("./import-result.dto");
let ImportSessionUseCase = ImportSessionUseCase_1 = class ImportSessionUseCase {
    constructor(parser, sessionRepository, promptRepository, sessionFactory, eventBus) {
        this.parser = parser;
        this.sessionRepository = sessionRepository;
        this.promptRepository = promptRepository;
        this.sessionFactory = sessionFactory;
        this.eventBus = eventBus;
        this.logger = new common_1.Logger(ImportSessionUseCase_1.name);
    }
    async execute(command) {
        this.logger.debug('Importing sessions', { command });
        try {
            const rawSessions = await this.parser.parse(command.projectPath);
            if (rawSessions.length === 0) {
                return new import_result_dto_1.ImportResult({
                    sessionCount: 0,
                    promptCount: 0,
                    errors: [],
                    duration: 0,
                });
            }
            const startTime = Date.now();
            const results = {
                sessionCount: 0,
                promptCount: 0,
                errors: [],
            };
            for (const rawData of rawSessions) {
                try {
                    if (!command.force) {
                        const existingSession = await this.sessionRepository.findByProjectPath(rawData.projectPath);
                        if (existingSession.length > 0) {
                            this.logger.debug('Session already imported, skipping', {
                                projectPath: rawData.projectPath,
                            });
                            continue;
                        }
                    }
                    const session = this.sessionFactory.createFromRaw(rawData);
                    await this.sessionRepository.save(session);
                    const prompts = session.getPrompts();
                    if (prompts.length > 0) {
                        await this.promptRepository.saveMany([...prompts]);
                    }
                    session.markAsImported();
                    const events = session.getUncommittedEvents();
                    for (const event of events) {
                        await this.eventBus.publish(event);
                    }
                    results.sessionCount++;
                    results.promptCount += prompts.length;
                    this.logger.log('Session imported successfully', {
                        sessionId: session.id.toString(),
                        promptCount: prompts.length,
                    });
                }
                catch (error) {
                    const errorMessage = `Failed to import session: ${error.message}`;
                    results.errors.push(errorMessage);
                    this.logger.error(errorMessage, error.stack);
                    if (!command.continueOnError) {
                        throw error;
                    }
                }
            }
            const duration = Date.now() - startTime;
            return new import_result_dto_1.ImportResult({
                sessionCount: results.sessionCount,
                promptCount: results.promptCount,
                errors: results.errors,
                duration,
            });
        }
        catch (error) {
            this.logger.error('Import failed', error.stack);
            throw error;
        }
    }
};
exports.ImportSessionUseCase = ImportSessionUseCase;
exports.ImportSessionUseCase = ImportSessionUseCase = ImportSessionUseCase_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, common_1.Inject)('IClaudeSessionParser')),
    __param(1, (0, common_1.Inject)('ISessionRepository')),
    __param(2, (0, common_1.Inject)('IPromptRepository')),
    __metadata("design:paramtypes", [Object, Object, Object, session_factory_1.SessionFactory,
        cqrs_1.EventBus])
], ImportSessionUseCase);
//# sourceMappingURL=import-session.use-case.js.map