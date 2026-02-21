let categories = [];

// ===============================
// LOAD CATEGORIES
// ===============================
async function loadCategories() {
    try {
        const res = await fetch("/api/categories", {
            headers: authHeaders()
        });

        if (!res.ok) throw new Error("Failed to load categories");

        categories = await res.json();
        renderCategoryTable();
        populateCategoryDropdown();
    } catch (err) {
        console.error(err);
        alert("Error loading categories");
    }
}

// ===============================
// RENDER CATEGORY TABLE
// ===============================
function renderCategoryTable() {
    const tbody = document.getElementById("categoryTableBody");
    tbody.innerHTML = "";

    if (categories.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No categories found</td></tr>`;
        return;
    }

    categories.forEach(c => {
        tbody.innerHTML += `
            <tr>
                <td>${c.id}</td>
                <td>${c.name}</td>
                <td>${c.parentCategory ?? "-"}</td>
                <td>${c.productCount}</td>
                <td>${c.isActive ? "Active" : "Inactive"}</td>
                <td>
                    <button onclick="editCategory(${c.id})">✏️</button>
                    <button onclick="deleteCategory(${c.id})">🗑️</button>
                </td>
            </tr>
        `;
    });
}

// ===============================
// POPULATE CATEGORY DROPDOWN (PRODUCT FORM)
// ===============================
function populateCategoryDropdown() {
    const select = document.getElementById("categoryId");
    if (!select) return;

    select.innerHTML = `<option value="">-- Select Category --</option>`;

    categories.forEach(c => {
        if (c.isActive) {
            select.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        }
    });
}

// ===============================
// CREATE / UPDATE CATEGORY
// ===============================
async function saveCategory() {
    const id = document.getElementById("categoryIdHidden").value;

    const model = {
        name: document.getElementById("catName").value,
        description: document.getElementById("catDesc").value,
        parentCategoryId: document.getElementById("parentCategoryId").value || null,
        isActive: document.getElementById("catIsActive").checked
    };

    const url = id ? `/api/categories/${id}` : `/api/categories`;
    const method = id ? "PUT" : "POST";

    const res = await fetch(url, {
        method: method,
        headers: authHeaders(),
        body: JSON.stringify(model)
    });

    if (res.ok) {
        alert("Category saved successfully");
        loadCategories();
        resetCategoryForm();
    } else {
        alert(await res.text());
    }
}

// ===============================
// EDIT CATEGORY
// ===============================
function editCategory(id) {
    const c = categories.find(x => x.id === id);
    if (!c) return;

    document.getElementById("categoryIdHidden").value = c.id;
    document.getElementById("catName").value = c.name;
    document.getElementById("catDesc").value = c.description ?? "";
    document.getElementById("catIsActive").checked = c.isActive;
}

// ===============================
// DELETE CATEGORY
// ===============================
async function deleteCategory(id) {
    if (!confirm("Delete this category?")) return;

    const res = await fetch(`/api/categories/${id}`, {
        method: "DELETE",
        headers: authHeaders()
    });

    if (res.ok) {
        alert("Category deleted");
        loadCategories();
    } else {
        alert(await res.text());
    }
}

// ===============================
// RESET FORM
// ===============================
function resetCategoryForm() {
    document.getElementById("categoryIdHidden").value = "";
    document.getElementById("catName").value = "";
    document.getElementById("catDesc").value = "";
    document.getElementById("catIsActive").checked = true;
}
