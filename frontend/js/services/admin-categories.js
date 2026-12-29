async function showCategoryAdmin() {
    if (!userService.isAdmin()) return;
    const user = userService.currentUser;
    const page = document.createElement('div');
    const active = () => page.isConnected && userService.currentUser === user && userService.isAdmin();
    document.getElementById('main').replaceChildren(page);
    page.textContent = 'Loading categories…';
    try {
        const [template, response] = await Promise.all([
            templateBuilder.fetchTemplate('admin-categories'),
            axios.get(config.baseUrl + '/categories')
        ]);
        if (!active()) return;
        page.innerHTML = template.data;
        setupCategoryAdmin(page, response.data, active);
    } catch (error) {
        if (active()) page.textContent = 'Could not load categories. Select Manage Categories to retry.';
    }
}

function setupCategoryAdmin(page, categories, active) {
    const find = selector => page.querySelector(selector);
    const form = find('form');
    const dialog = find('dialog');
    const status = find('[role=status]');
    const alert = find('[role=alert]');
    const body = find('tbody');
    let editing = null;
    let saving = false;

    function render() {
        body.replaceChildren();
        categoryService.categories = categories;
        for (const category of categories) {
            const row = body.insertRow();
            row.insertCell().textContent = category.name;
            row.insertCell().textContent = category.description || '—';
            const edit = document.createElement('button');
            edit.textContent = 'Edit';
            edit.setAttribute('aria-label', 'Edit ' + category.name);
            edit.onclick = () => openEditor(category);
            row.insertCell().append(edit);
        }
        if (!categories.length) status.textContent = 'Add a category to get started.';
    }

    function openEditor(category = null) {
        if (!active() || saving) return;
        editing = category;
        find('#category-title').textContent = category ? 'Edit category' : 'Add category';
        form.elements.categoryName.value = category?.name ?? '';
        form.elements.description.value = category?.description ?? '';
        alert.textContent = '';
        dialog.showModal();
    }

    form.onsubmit = async event => {
        event.preventDefault();
        if (!active() || saving) return;
        saving = true;
        alert.textContent = '';
        const controls = form.querySelectorAll('button, input, textarea');
        controls.forEach(control => control.disabled = true);
        try {
            const saved = await categoryService.saveCategory(editing?.categoryId,
                form.elements.categoryName.value, form.elements.description.value);
            if (!active()) return;
            if (editing) categories[categories.indexOf(editing)] = saved;
            else categories.unshift(saved);
            render();
            status.textContent = saved.name + (editing ? ' updated.' : ' added.');
            dialog.close();
        } catch (error) {
            const code = error.response?.status;
            if (code === 401 || code === 403) alert.textContent = 'Sign in again as an administrator.';
            else if (code === 404) alert.textContent = 'Category no longer exists. Reopen Manage Categories.';
            else if (code === 400 || error instanceof RangeError) alert.textContent = 'Check the name (1–100 characters) and description length.';
            else alert.textContent = 'Save could not be confirmed. Reopen Manage Categories before retrying.';
        } finally {
            saving = false;
            controls.forEach(control => control.disabled = false);
        }
    };
    dialog.oncancel = event => { if (saving) event.preventDefault(); };
    find('button[type=button]').onclick = () => dialog.close();
    find('#new-category').onclick = () => openEditor();
    render();
}
