import { searchQuerySchema } from '@agenthub/core';
import { ValidationError } from '@agenthub/core';
export class AgentSearchService {
    repository;
    constructor(repository) {
        this.repository = repository;
    }
    async search(query) {
        const parsed = searchQuerySchema.safeParse(query);
        if (!parsed.success) {
            throw new ValidationError(parsed.error.issues[0]?.message ?? 'Invalid search query', parsed.error.issues);
        }
        return this.repository.search(parsed.data);
    }
    async listAllSkills() {
        return this.repository.listAllSkills();
    }
}
//# sourceMappingURL=agent-search.service.js.map