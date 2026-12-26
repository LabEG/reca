import { Alert } from "@mui/material";

export const models = (
    <>
        <h2>Models — ts-serializable</h2>
        <p>
            Models are not plain data bags — they are <strong>rich domain classes</strong>
            that encapsulate business logic right next to the data. Every model extends{" "}
            <code>Serializable</code> from <strong>ts-serializable</strong>, which gives
            you type-safe <code>fromJSON()</code> and <code>toJSON()</code>. When the
            backend returns JSON, the HTTP layer deserializes it into a real class instance
            with methods — not a plain object.
        </p>
        <pre><code>{`// models/BaseModel.ts
import { ErrorHandling, jsonObject, Serializable } from "ts-serializable";

@jsonObject({ errorHandling: ErrorHandling.ThrowAggregate })
export class BaseModel extends Serializable {}`}</code></pre>
        <p>
            In <code>ts-serializable</code> 6, the root model controls error handling for the entire read.
            Subclasses inherit this policy. Invalid field values produce an <code>AggregateError</code>
            after conversion, even when the HTTP client suppresses warnings. Missing fields are not
            validation errors; validate required data separately.
        </p>

        <h3>Domain Classes with Business Logic</h3>
        <p>
            Following Clean Architecture, business rules live <strong>inside the model
                class</strong>, not in services. The class knows how to validate itself,
            compute derived values, and enforce invariants:
        </p>
        <pre><code>{`// models/Product.ts
import { jsonProperty } from "ts-serializable";
import { BaseModel } from "./BaseModel";

export class Product extends BaseModel {
    @jsonProperty(Number)
    id: number = 0;

    @jsonProperty(String)
    name: string = "";

    @jsonProperty(String, null)
    description: string | null = null;

    @jsonProperty(Number)
    price: number = 0;

    @jsonProperty(Number)
    stock: number = 0;

    @jsonProperty(String)
    category: string = "";

    @jsonProperty(String, null)
    imageUrl: string | null = null;

    @jsonProperty(Boolean)
    isActive: boolean = true;

    // --- Business logic ---

    get isInStock(): boolean {
        return this.stock > 0;
    }

    get isLowStock(): boolean {
        return this.stock > 0 && this.stock < 10;
    }

    get displayPrice(): string {
        return \`$\${this.price.toFixed(2)}\`;
    }

    applyDiscount(percent: number): number {
        if (percent < 0 || percent > 100) {
            throw new Error("Discount must be between 0 and 100");
        }
        return this.price * (1 - percent / 100);
    }

    canBeOrdered(quantity: number): boolean {
        return this.isActive && this.stock >= quantity;
    }
}`}</code></pre>

        <pre><code>{`// models/Order.ts
import { jsonProperty } from "ts-serializable";
import { BaseModel } from "./BaseModel";

export class OrderItem extends BaseModel {
    @jsonProperty(Number)
    productId: number = 0;

    @jsonProperty(String)
    productName: string = "";

    @jsonProperty(Number)
    quantity: number = 0;

    @jsonProperty(Number)
    unitPrice: number = 0;

    get subtotal(): number {
        return this.quantity * this.unitPrice;
    }
}

export class Order extends BaseModel {
    @jsonProperty(Number)
    id: number = 0;

    @jsonProperty(String)
    customerName: string = "";

    @jsonProperty(String)
    status: string = "pending";

    @jsonProperty(String)
    createdAt: string = "";

    @jsonProperty([OrderItem])
    items: OrderItem[] = [];

    // --- Business logic ---

    get total(): number {
        return this.items.reduce((sum, item) => sum + item.subtotal, 0);
    }

    get itemCount(): number {
        return this.items.reduce((sum, item) => sum + item.quantity, 0);
    }

    get canBeCancelled(): boolean {
        return this.status === "pending" || this.status === "processing";
    }

    get isCompleted(): boolean {
        return this.status === "delivered" || this.status === "cancelled";
    }

    applyCustomerDiscount(tierPercent: number): number {
        return this.total * (1 - tierPercent / 100);
    }
}`}</code></pre>

        <pre><code>{`// models/ProductListPage.ts
import { jsonProperty } from "ts-serializable";
import { BaseModel } from "./BaseModel";
import { Product } from "./Product";

export class ProductListPage extends BaseModel {
    @jsonProperty([Product])
    items: Product[] = [];

    @jsonProperty(Number)
    totalCount: number = 0;

    @jsonProperty(Number)
    pageNumber: number = 1;

    @jsonProperty(Number)
    pageSize: number = 20;

    get totalPages(): number {
        return Math.ceil(this.totalCount / this.pageSize);
    }

    get hasNextPage(): boolean {
        return this.pageNumber < this.totalPages;
    }
}`}</code></pre>

        <Alert severity="info" sx={{ my: 2 }}>
            Business logic lives in the model: <code>product.canBeOrdered(5)</code>,{" "}
            <code>order.total</code>, <code>order.canBeCancelled</code>. Services only
            orchestrate I/O — they never compute business rules.
        </Alert>

        <h3>Models Folder Structure</h3>
        <pre><code>{`src/models/
├── BaseModel.ts
├── Product.ts              ← domain class with business logic
├── Order.ts
├── OrderItem.ts
├── Customer.ts
├── Warehouse.ts
├── ProductListPage.ts
├── OrderListPage.ts
├── CreateProductForm.ts    ← form model with class-validator rules
├── UpdateProductForm.ts
├── FilterModel.ts
├── enums/
│   ├── OrderStatus.ts
│   └── ProductCategory.ts
└── view-models/
    └── OrderSummaryVM.ts`}</code></pre>
    </>
);
