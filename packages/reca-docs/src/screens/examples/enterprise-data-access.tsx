import { Alert } from "@mui/material";

export const dataAccess = (
    <>
        <h2>Validations — class-validator</h2>
        <p>
            Form validation is declarative with <strong>class-validator</strong>. Validation
            rules are defined once and reused across forms and API-boundary checks:
        </p>
        <pre><code>{`// validations/ProductPrice.ts
import { ValidatorConstraint } from "class-validator";
import type { ValidationArguments, ValidatorConstraintInterface } from "class-validator";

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
import { ValidatorConstraint, type ValidatorConstraintInterface } from "class-validator";

@ValidatorConstraint({ name: "requiredString", async: false })
export class RequiredString implements ValidatorConstraintInterface {
    validate(text: string): boolean {
        return typeof text === "string" && text.trim().length > 0;
    }

    defaultMessage(): string {
        return "This field is required";
    }
}

// models/CreateProductForm.ts
import { Validate } from "class-validator";
import { ProductPrice } from "../validations/ProductPrice";
import { RequiredString } from "../validations/RequiredString";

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

    protected override setHeaders(): Headers {
        return new Headers({
            "X-Lang": this.config.lang,
            "X-Request-Id": crypto.randomUUID(),
        });
    }

    // Centralized error handling for all repositories
    protected override handleError(response: Response): Promise<Response> {
        if (response.status === 401 && typeof window !== "undefined") {
            window.location.href = "/auth/login";
        }
        return super.handleError(response);
    }
}`}</code></pre>
        <pre><code>{`// repositories/ProductRepository.ts
import { reflection } from "reca";
import { BaseHttpRepository } from "./base/BaseRepository";
import { Config } from "../Config";
import { Product } from "../models/Product";
import { ProductListPage } from "../models/ProductListPage";
import type { CreateProductForm } from "../models/CreateProductForm";
import type { UpdateProductForm } from "../models/UpdateProductForm";
import type { FilterModel } from "../models/FilterModel";

@reflection
export class ProductRepository extends BaseHttpRepository<Product> {
    protected modelConstructor = Product;

    constructor(config: Config) {
        super(config);
        this.apiRoot += "api/products";
    }

    async getProducts(filter: FilterModel): Promise<ProductListPage> {
        return this.send({
            method: "POST", url: \`\${this.apiRoot}/list\`, body: filter, returnType: ProductListPage
        });
    }

    async getProduct(id: number): Promise<Product> {
        return this.getById(id);
    }

    async createProduct(form: CreateProductForm): Promise<number> {
        return this.send({ method: "POST", url: this.apiRoot, body: form, returnType: Number });
    }

    async updateProduct(id: number, form: UpdateProductForm): Promise<void> {
        return this.send({ method: "PUT", url: \`\${this.apiRoot}/\${id}\`, body: form });
    }

    async deleteProduct(id: number): Promise<void> {
        return this.delete(id);
    }
}`}</code></pre>

        <Alert severity="info" sx={{ my: 2 }}>
            <code>getById</code> uses <code>modelConstructor</code> to return a <code>Product</code> instance.
            Pass a different <code>returnType</code> to <code>send</code> for a page or a numeric ID.
            Omit it for endpoints that return no data.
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
