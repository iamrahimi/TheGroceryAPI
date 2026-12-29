async function showProductAdmin() {
    if (!userService.isAdmin()) return;
    const user = userService.currentUser;
    const page = document.createElement('div');
    page.textContent = 'Loading products…';
    document.getElementById('main').replaceChildren(page);
    const active = () => page.isConnected && user === userService.currentUser && userService.isAdmin();
    try {
        const [template, products, categories] = await Promise.all([
            templateBuilder.fetchTemplate('admin-products'),
            axios.get(config.baseUrl + '/products'),
            axios.get(config.baseUrl + '/categories')
        ]);
        if (!active()) return;
        page.innerHTML = template.data;
        setupCatalog(page, products.data, categories.data, active);
    } catch (error) {
        if (active()) page.textContent = 'Unable to load the catalog. Select Manage Products to retry.';
    }
}

function productPayload(form) {
    const fields = form.elements;
    return {
        name: fields.namedItem('name').value.trim(),
        price: Number(fields.price.value),
        stock: Number(fields.stock.value),
        categoryId: Number(fields.categoryId.value),
        subCategory: fields.subCategory.value.trim(),
        imageUrl: fields.imageUrl.value.trim(),
        description: fields.description.value.trim(),
        featured: fields.featured.checked
    };
}

function productError(error) {
    switch (error.response?.status) {
        case 400: return 'Check the product fields and choose a valid category.';
        case 401:
        case 403: return 'Please sign in with an administrator account.';
        case 404: return 'Product no longer exists. Reopen Manage Products to refresh.';
        case 409: return 'This product is in a cart or saved order and cannot be deleted.';
        default: return 'Could not confirm the change. Refresh the catalog before retrying.';
    }
}

async function changeProduct(method, id, data) {
    if (!userService.isAdmin()) throw new Error('Administrator required');
    const url = config.baseUrl + '/products';
    if (method === 'delete') return axios.delete(url + '/' + id);
    if (method === 'put') return axios.put(url + '/' + id, data);
    if (method === 'post') return axios.post(url, data);
    throw new Error('Invalid product action');
}

function setupCatalog(page, products, categories, active) {
    const find = selector => page.querySelector(selector);
    const dialog = find('dialog');
    const form = find('form');
    const status = find('#catalog-status');
    const filter = find('input[type=search]');
    const names = new Map(categories.map(c => [c.categoryId, c.name]));
    for (const [id, name] of names) form.elements.categoryId.add(new Option(name, id));
    let editing = null;
    let busy = false;

    function setBusy(value) {
        busy = value;
        page.querySelectorAll('button').forEach(button => button.disabled = value);
        filter.disabled = value;
    }

    function openEditor(product = null) {
        if (!active() || busy) return;
        editing = product;
        form.reset();
        find('[role=alert]').textContent = '';
        find('#product-title').textContent = product ? 'Edit product' : 'Add product';
        for (const key of ['name','price','stock','categoryId','subCategory','imageUrl','description']) {
            form.elements.namedItem(key).value = product?.[key] ?? '';
        }
        form.elements.featured.checked = Boolean(product?.featured);
        dialog.showModal();
    }

    function renderRows() {
        const body = find('tbody');
        body.replaceChildren();
        const query = filter.value.trim().toLowerCase();
        for (const product of products) {
            const category = names.get(product.categoryId) || 'Uncategorized';
            if (![product.name, category, String(product.productId)].some(v => v.toLowerCase().includes(query))) continue;
            const row = body.insertRow();
            const label = row.insertCell();
            label.textContent = product.name;
            const meta = document.createElement('small');
            meta.textContent = '#' + product.productId + (product.featured ? ' · Featured' : '');
            label.append(meta);
            row.insertCell().textContent = category;
            row.insertCell().textContent = '$' + Number(product.price).toFixed(2);
            row.insertCell().textContent = product.stock;
            const actions = document.createElement('div');
            actions.className = 'catalog-actions';
            for (const title of ['Edit', 'Delete']) {
                const button = document.createElement('button');
                button.textContent = title;
                button.setAttribute('aria-label', title + ' ' + product.name);
                if (title === 'Delete') button.className = 'danger';
                button.onclick = () => title === 'Edit' ? openEditor(product) : remove(product);
                actions.append(button);
            }
            row.insertCell().append(actions);
        }
        find('#product-count').textContent = body.rows.length + ' of ' + products.length + ' products';
    }

    async function remove(product) {
        if (!active() || busy || !window.confirm('Delete “' + product.name + '”? This cannot be undone.')) return;
        setBusy(true);
        try {
            await changeProduct('delete', product.productId);
            if (!active()) return;
            products = products.filter(p => p.productId !== product.productId);
            status.textContent = product.name + ' deleted.';
            renderRows();
        } catch (error) {
            status.textContent = productError(error);
        } finally {
            setBusy(false);
        }
    }

    form.onsubmit = async event => {
        event.preventDefault();
        if (!active() || busy) return;
        setBusy(true);
        try {
            const {data} = await changeProduct(editing ? 'put' : 'post', editing?.productId, productPayload(form));
            if (!active()) return;
            if (editing) products[products.indexOf(editing)] = data;
            else products.unshift(data);
            filter.value = '';
            status.textContent = data.name + (editing ? ' updated.' : ' added.');
            dialog.close();
            renderRows();
            if (editing) cartService.loadCart();
        } catch (error) {
            find('[role=alert]').textContent = productError(error);
        } finally {
            setBusy(false);
        }
    };
    dialog.oncancel = event => { if (busy) event.preventDefault(); };
    find('button[type=button]').onclick = () => dialog.close();
    find('#new-product').onclick = () => openEditor();
    filter.oninput = renderRows;
    renderRows();
}
