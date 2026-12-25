import { AutoStore } from "../../../src/index.js";
import { SpaceXCompanyInfo } from "../models/SpaceXCompanyInfo.js";
import { SpaceXService } from "../services/SpaceXService.js";
import { reflection } from "first-di";

@reflection
export class SpaceXStore extends AutoStore {

    public companyInfo: SpaceXCompanyInfo = new SpaceXCompanyInfo();

    public constructor (private readonly spaceXService: SpaceXService) {
        super();
    }

    public activate (): void {
        void this.fetchCompanyInfo();
    }

    private async fetchCompanyInfo (): Promise<void> {
        try {
            this.companyInfo = await this.spaceXService.getCompanyInfo();
        } catch {
            // Process exceptions, ex: this.logger.error(error.message);
        }
    }

}
