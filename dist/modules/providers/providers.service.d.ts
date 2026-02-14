import { Repository } from 'typeorm';
import { ProviderEntity } from './entities/provider.entity';
export declare class ProvidersService {
    private providerRepo;
    constructor(providerRepo: Repository<ProviderEntity>);
    getProvider(name: string): Promise<ProviderEntity>;
    getAllProviders(): Promise<ProviderEntity[]>;
    updateProviderConfig(name: string, config: Record<string, any>): Promise<ProviderEntity>;
}
