import { Alert } from "@mui/material";

export const dataAccess = (
    <>
        <h2>Validations — class-validator</h2>
        <p>
            Form validation is declarative with <strong>class-validator</strong>. Validation
            rules are defined once and reused across forms and API-boundary checks:
        </p>
        <pre><code>{`// validations/ProductPrice.ts
import { ValidatorConstraint, ValidatorConstraintInterface } from "class-validator";
import type { ValidationArguments } from "class-validator";

@ValidatorConstraint({ name: "productPrice", async: false })
export class ProductPrice implements ValidatorConstraintInterface {
    private errorMsg = "";

    validate(value: number, _args: ValidationArguments): boolean {
        if (value === undefined || value === null) {
            this.errorMsg = "Price is required";
            return false;
        }
        if (value <= 0) {
            this.errorMsg = "Price must be greater than zero";
            return false;
        }
        if (value > 1_000_000) {
            this.errorMsg = "Price exceeds maximum allowed value";
            return false;
        }
        return true;
    }

    defaultMessage(): string {
        return this.errorMsg;
    }
}`}</code></pre>
        <pre><code>{`// validations/RequiredString.ts
@ValidatorConstraint({ name: "requiredString", async: false })
export class RequiredString implements ValidatorConstraintInterface {
    validate(text: string): boolean {
        return typeof text === "string" && text.trim().length > 0;
    }

    defaultMessage(): string {
        return "This field is required";
    }
}

// Usage in a form model
import { Validate } from "class-validator";

export class CreateProductForm {
    @Validate(RequiredString)
    name: string = "";

    @Validate(ProductPrice)
    price: number = 0;

    @Validate(RequiredString)
    category: string = "";

    description: string = "";
}`}</code></pre>

        <h3>Validations Folder Structure</h3>
        <pre><code>{`src/validations/
├── Email.ts
├── Phone.ts
├── RequiredString.ts
├── ProductPrice.ts
├── PositiveNumber.ts
└── MaxLength.ts`}</code></pre>

        <h2>Repositories — @labeg/tfetch</h2>
        <p>
            Every repository extends <code>CrudHttpRepository</code> from{" "}
            <strong>@labeg/tfetch</strong>. The base class provides typed HTTP methods
            that automatically serialize requests and deserialize responses through{" "}
            <code>ts-serializable</code>:
        </p>
        <pre><code>{`// repositories/base/BaseRepository.ts
import { CrudHttpRepository } from "@labeg/tfetch";
import type { Serializable } from "ts-serializable";
import { reflection } from "reca";
import { Config } from "../../Config";

@reflection
export abstract class BaseHttpRepository<T extends Serializable>
    extends CrudHttpRepository<T> {

    protected apiRoot: string;

    constructor(protected readonly config: Config) {
        super();
        this.apiRoot = config.serverUrl + config.basePath;
    }

    // Default cookies for every request
    protected override getDefaultHeaders(): Record<string, string> {
        return {
            "X-Lang": this.config.lang,
            "X-Request-Id": crypto.randomUUID(),
        };
    }

    // Centralized error handling for all repositories
    protected override async onResponseError(response: Response): Promise<never> {
        if (response.status === 401) {
            window.location.href = "/auth/login";
        }

        const body = await response.text();
        throw new Error(
            \`HTTP \${response.status}: \${response.statusText} — \${body}\`,
        );
    }
}`}</code></pre>
        <pre><code>{`// repositories/ProductRepository.ts
import { reflection } from "reca";
import { BaseHttpRepository } from "./base/BaseRepository";
import { Config } from "../Config";
import { BaseModel } from "../models/BaseModel";
import { Product } from "../models/Product";
import { ProductListPage } from "../models/ProductListPage";
import type { CreateProductForm } from "../models/CreateProductForm";
import type { UpdateProductForm } from "../models/UpdateProductForm";
import type { FilterModel } from "../models/FilterModel";

@reflection
export class ProductRepository extends BaseHttpRepository<BaseModel> {
    protected modelConstructor = BaseModel;

    constructor(config: Config) {
        super(config);
        this.apiRoot += "api/products";
    }

    async getProducts(filter: FilterModel): Promise<ProductListPage> {
        return this.send("POST", \`\${this.apiRoot}/list\`, filter, ProductListPage);
    }

    async getProduct(id: number): Promise<Product> {
        return this.send("GET", \`\${this.apiRoot}/\${id}\`, undefined, Product);
    }

    async createProduct(form: CreateProductForm): Promise<number> {
        return this.send("POST", this.apiRoot, form, 0 as any);
    }

    async updateProduct(id: number, form: UpdateProductForm): Promise<void> {
        return this.send("PUT", \`\${this.apiRoot}/\${id}\`, form, undefined);
    }

    async deleteProduct(id: number): Promise<void> {
        return this.send("DELETE", \`\${this.apiRoot}/\${id}\`, undefined, undefined);
    }
}`}</code></pre>

        <Alert severity="info" sx={{ my: 2 }}>
            <code>@labeg/tfetch</code> + <code>ts-serializable</code> work together:
            the <code>send</code> method uses the model constructor to call{" "}
            <code>fromJSON()</code> on the API response, returning a real{" "}
            <code>ProductDto</code> instance — not a plain JavaScript object.
        </Alert>

        <h3>Repositories Folder</h3>
        <pre><code>{`src/repositories/
├── base/
│   └── BaseRepository.ts
├── ProductRepository.ts
├── OrderRepository.ts
├── CustomerRepository.ts
└── WarehouseRepository.ts`}</code></pre>
    </>
);
