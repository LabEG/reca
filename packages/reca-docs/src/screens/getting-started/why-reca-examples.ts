export const singleComponent = `// ❌ A single component doing everything
const UserProfile = () => {
    const [user, setUser]               = useState(null);
    const [draft, setDraft]             = useState(null);
    const [isEditing, setIsEditing]     = useState(false);
    const [isSaving, setIsSaving]       = useState(false);
    const [errors, setErrors]           = useState({});
    const [successMsg, setSuccessMsg]   = useState("");

    useEffect(() => {
        fetch("/api/user/me")
            .then((r) => r.json())
            .then((data) => setUser(data));
    }, []);

    const validate = (data) => {
        const errs = {};
        if (!data.name.trim())          errs.name  = "Name is required";
        if (!data.email.includes("@"))  errs.email = "Invalid email";
        if (data.phone && !/^\\+[\\d\\s]+$/.test(data.phone)) errs.phone = "Invalid phone";
        return errs;
    };

    const handleSave = async () => {
        const errs = validate(draft);
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setIsSaving(true);
        try {
            const res = await fetch("/api/user/me", {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(draft),
            });
            if (!res.ok) throw new Error("Server error");
            setUser(await res.json());
            setIsEditing(false);
            setErrors({});
            setSuccessMsg("Saved!");
            setTimeout(() => setSuccessMsg(""), 3000);
        } catch (e) {
            setErrors({ general: e.message });
        } finally {
            setIsSaving(false);
        }
    };

    if (!user) return <div>Loading...</div>;
    return (
        <div style={{ padding: 20, maxWidth: 600 }}>
            {successMsg && (
                <div style={{ background: "#d4edda", padding: 10, marginBottom: 16 }}>
                    {successMsg}
                </div>
            )}
            {errors.general && (
                <div style={{ background: "#f8d7da", padding: 10, marginBottom: 16 }}>
                    {errors.general}
                </div>
            )}
            {isEditing ? (
                <div>
                    <div>
                        <label>Name</label>
                        <input
                            value={draft.name}
                            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                        />
                        {errors.name && <span style={{ color: "red" }}>{errors.name}</span>}
                    </div>
                    <div>
                        <label>Email</label>
                        <input
                            value={draft.email}
                            onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                        />
                        {errors.email && <span style={{ color: "red" }}>{errors.email}</span>}
                    </div>
                    <div>
                        <label>Phone</label>
                        <input
                            value={draft.phone}
                            onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                        />
                        {errors.phone && <span style={{ color: "red" }}>{errors.phone}</span>}
                    </div>
                    <button onClick={handleSave} disabled={isSaving}>
                        {isSaving ? "Saving..." : "Save"}
                    </button>
                    <button onClick={() => { setIsEditing(false); setErrors({}); }}>
                        Cancel
                    </button>
                </div>
            ) : (
                <div>
                    <h1>{user.name}</h1>
                    <p>{user.email}</p>
                    <p>{user.phone}</p>
                    <button onClick={() => { setDraft({ ...user }); setIsEditing(true); }}>
                        Edit
                    </button>
                </div>
            )}
        </div>
    );
};`;

export const layeredComponent = `// ✅ repository — data access only
class UserRepository {
    async getCurrent() {
        return fetch("/api/user/me").then((r) => r.json());
    }
    async update(user) {
        const res = await fetch("/api/user/me", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(user),
        });
        if (!res.ok) throw new Error("Server error");
        return res.json();
    }
}

// ✅ service — validation and business rules only (no React)
class UserService {
    constructor(repo = new UserRepository()) { this.repo = repo; }

    async getUser()  { return this.repo.getCurrent(); }
    async save(data) {
        const errors = this.validate(data);
        if (Object.keys(errors).length) throw { fields: errors };
        return this.repo.update(data);
    }

    validate(data) {
        const errors = {};
        if (!data.name.trim())          errors.name  = "Name is required";
        if (!data.email.includes("@"))  errors.email = "Invalid email";
        if (data.phone && !/^\\+[\\d\\s]+$/.test(data.phone)) errors.phone = "Invalid phone";
        return errors;
    }
}

// ✅ store — UI state only (no HTTP, no validation rules)
class UserProfileStore extends AutoStore {
    user       = null;
    draft      = null;
    isEditing  = false;
    isSaving   = false;
    errors     = {};
    successMsg = "";

    constructor(userService = new UserService()) { super(); this.userService = userService; }

    activate() {
        void this.loadUser().catch(console.error);
    }

    async loadUser() {
        this.user = await this.userService.getUser();
    }

    startEditing()  { this.draft = { ...this.user }; this.isEditing = true; }
    cancelEditing() { this.draft = null; this.isEditing = false; this.errors = {}; }

    async save() {
        this.isSaving = true;
        try {
            this.user       = await this.userService.save(this.draft);
            this.isEditing  = false;
            this.successMsg = "Saved!";
            setTimeout(() => { this.successMsg = ""; }, 3000);
        } catch (e) {
            this.errors = e.fields ?? { general: e.message };
        } finally {
            this.isSaving = false;
        }
    }
}

// ✅ component — markup only (no logic at all)
const UserProfile = () => {
    const store = useStore(UserProfileStore);

    if (!store.user) return <div>Loading...</div>;
    return (
        <div style={{ padding: 20, maxWidth: 600 }}>
            {store.successMsg && (
                <div style={{ background: "#d4edda", padding: 10, marginBottom: 16 }}>
                    {store.successMsg}
                </div>
            )}
            {store.errors.general && (
                <div style={{ background: "#f8d7da", padding: 10, marginBottom: 16 }}>
                    {store.errors.general}
                </div>
            )}
            {store.isEditing ? (
                <div>
                    <div>
                        <label>Name</label>
                        <input
                            value={store.draft.name}
                            onChange={(e) => { store.draft = { ...store.draft, name: e.target.value }; }}
                        />
                        {store.errors.name && <span style={{ color: "red" }}>{store.errors.name}</span>}
                    </div>
                    <div>
                        <label>Email</label>
                        <input
                            value={store.draft.email}
                            onChange={(e) => { store.draft = { ...store.draft, email: e.target.value }; }}
                        />
                        {store.errors.email && <span style={{ color: "red" }}>{store.errors.email}</span>}
                    </div>
                    <div>
                        <label>Phone</label>
                        <input
                            value={store.draft.phone}
                            onChange={(e) => { store.draft = { ...store.draft, phone: e.target.value }; }}
                        />
                        {store.errors.phone && <span style={{ color: "red" }}>{store.errors.phone}</span>}
                    </div>
                    <button onClick={() => store.save()} disabled={store.isSaving}>
                        {store.isSaving ? "Saving..." : "Save"}
                    </button>
                    <button onClick={() => store.cancelEditing()}>
                        Cancel
                    </button>
                </div>
            ) : (
                <div>
                    <h1>{store.user.name}</h1>
                    <p>{store.user.email}</p>
                    <p>{store.user.phone}</p>
                    <button onClick={() => store.startEditing()}>
                        Edit
                    </button>
                </div>
            )}
        </div>
    );
};`;
