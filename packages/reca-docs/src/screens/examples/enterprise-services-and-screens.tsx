import { Alert } from "@mui/material";

export const servicesAndScreens = (
    <>
        <h2>Services — Four Layers</h2>
        <p>
            Business logic is organized into four service sub-folders, each with
            a clear responsibility boundary:
        </p>
        <pre><code>{`src/services/
├── domain-services/      ← cross-entity business rules that don't belong to one model
│   └── InventoryService.ts
├── app-services/         ← orchestration: wire repositories + models
│   ├── ProductService.ts
│   ├── OrderService.ts
│   └── CustomerService.ts
├── infr-services/        ← infrastructure: analytics, logging
│   ├── AnalyticsService.ts
│   └── LoggerService.ts
└── view-services/        ← UI services: toasts, modals
    ├── ToastService.ts
    └── ConfirmationService.ts`}</code></pre>

        <Alert severity="warning" sx={{ my: 2 }}>
            Business logic lives in <strong>model classes</strong>, not in services.
            Services only orchestrate I/O: call repositories, pass data to models,
            return the result. If you need logic that spans multiple entities, put it
            in a domain service.
        </Alert>

        <h3>Domain Service (cross-entity logic)</h3>
        <p>
            Domain services handle rules that span multiple models and don&apos;t
            naturally belong to one class:
        </p>
        <pre><code>{`// services/domain-services/InventoryService.ts
import { reflection } from "reca";
import type { Product } from "../../models/Product";
import type { Warehouse } from "../../models/Warehouse";

@reflection
export class InventoryService {
    /**
     * Can we fulfill this order across all warehouses?
     * This logic spans Product + Warehouse — it doesn't belong to either model.
     */
    canFulfill(product: Product, quantity: number, warehouses: Warehouse[]): boolean {
        const totalStock = warehouses.reduce(
            (sum, wh) => sum + wh.getStockFor(product.id),
            0,
        );
        return product.isActive && totalStock >= quantity;
    }
}`}</code></pre>

        <h3>App Service (I/O orchestration, no business logic)</h3>
        <pre><code>{`// services/app-services/ProductService.ts
import { reflection } from "reca";
import { ProductRepository } from "../../repositories/ProductRepository";
import type { Product } from "../../models/Product";
import type { ProductListPage } from "../../models/ProductListPage";
import type { CreateProductForm } from "../../models/CreateProductForm";
import type { UpdateProductForm } from "../../models/UpdateProductForm";
import type { FilterModel } from "../../models/FilterModel";

@reflection
export class ProductService {
    constructor(private readonly productRepo: ProductRepository) {}

    async getProducts(filter: FilterModel): Promise<ProductListPage> {
        return this.productRepo.getProducts(filter);
    }

    async getProduct(id: number): Promise<Product> {
        return this.productRepo.getProduct(id);
    }

    async createProduct(form: CreateProductForm): Promise<number> {
        return this.productRepo.createProduct(form);
    }

    async updateProduct(id: number, form: UpdateProductForm): Promise<void> {
        return this.productRepo.updateProduct(id, form);
    }

    async deleteProduct(id: number): Promise<void> {
        return this.productRepo.deleteProduct(id);
    }
}`}</code></pre>

        <h3>View Service (UI feedback)</h3>
        <pre><code>{`// services/view-services/ToastService.ts
import { reflection } from "reca";

@reflection
export class ToastService {
    private showFn: (message: string, severity: string) => void = () => {};

    setShowFunction(fn: (message: string, severity: string) => void) {
        this.showFn = fn;
    }

    success(message: string) { this.showFn(message, "success"); }
    error(message: string)   { this.showFn(message, "error"); }
    info(message: string)    { this.showFn(message, "info"); }
}`}</code></pre>

        <h2>Screens — Putting It All Together</h2>
        <p>
            Each screen is a co-located folder with its view, store, styles, and tests.
            The store receives services and repositories via DI:
        </p>
        <pre><code>{`src/screens/product/list/
├── ProductListScreen.tsx
├── ProductListScreen.store.ts
├── ProductListScreen.styles.ts
├── ProductListScreen.unit.spec.ts
└── components/
    ├── ProductTable.tsx
    └── ProductFilters.tsx`}</code></pre>

        <h3>Store</h3>
        <pre><code>{`// screens/product/list/ProductListScreen.store.ts
import { AutoStore, reflection } from "reca";
import { ProductService } from "../../../services/app-services/ProductService";
import { ToastService } from "../../../services/view-services/ToastService";
import { ProductListPage } from "../../../models/ProductListPage";
import { FilterModel } from "../../../models/FilterModel";

@reflection
export class ProductListScreenStore extends AutoStore {
    data = new ProductListPage();
    isLoading = true;
    filter = new FilterModel();

    constructor(
        private readonly productService: ProductService,
        private readonly toastService: ToastService,
    ) {
        super();
    }

    async activate() {
        await this.fetchProducts();
    }

    async fetchProducts() {
        try {
            this.isLoading = true;
            this.data = await this.productService.getProducts(this.filter);
            this.isLoading = false;
        } catch {
            this.isLoading = false;
            this.toastService.error("Failed to load products");
        }
    }

    async deleteProduct(id: number) {
        try {
            await this.productService.deleteProduct(id);
            this.toastService.success("Product deleted");
            await this.fetchProducts();
        } catch {
            this.toastService.error("Failed to delete product");
        }
    }

    setPage(page: number) {
        this.filter.pageNumber = page;
        this.fetchProducts();
    }
}`}</code></pre>

        <h3>View</h3>
        <pre><code>{`// screens/product/list/ProductListScreen.tsx
import { useStore } from "reca";
import { ProductListScreenStore } from "./ProductListScreen.store";
import { PageRoot } from "./ProductListScreen.styles";

export const ProductListScreen = () => {
    const store = useStore(ProductListScreenStore);

    if (store.isLoading) return <div>Loading...</div>;

    return (
        <PageRoot>
            <h1>Products ({store.data.totalCount})</h1>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {store.data.items.map((product) => (
                        <tr key={product.id}>
                            <td>{product.name}</td>
                            <td>\${product.price.toFixed(2)}</td>
                            <td>{product.stock}</td>
                            <td>
                                <button onClick={() => store.deleteProduct(product.id)}>
                                    Delete
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </PageRoot>
    );
};`}</code></pre>
    </>
);
