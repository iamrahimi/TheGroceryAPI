let detailRequest = 0;

async function openProduct(id) {
    const productId = Number(id);
    const request = ++detailRequest;
    const dialog = document.getElementById('product-details');
    const find = selector => dialog.querySelector(selector);
    const grid = find('.detail-grid');
    const status = find('[role=status]');
    grid.hidden = true;
    find('#detail-name').textContent = '';
    dialog.setAttribute('aria-label', 'Product details');
    status.textContent = 'Loading product…';
    status.hidden = false;
    dialog.onclick = event => {
        if (event.target === dialog) dialog.close();
    };
    if (!dialog.open) dialog.showModal();

    try {
        // A shopper can open a product while checkout is still committing.
        if (typeof cartService !== 'undefined' && cartService?.submitting) await cartService.pending;
        const preview = window.filePreview;
        const product = preview
            ? preview.products.find(item => item.productId === productId)
            : (await axios.get(config.baseUrl + '/products/' + productId, {
                params: { fresh: Date.now() }
            })).data;
        if (!dialog.open || request !== detailRequest) return;
        if (!product) throw new Error('Missing product');

        const categories = preview?.categories || categoryService.categories || [];
        const category = categories.find(item => item.categoryId === product.categoryId);
        const image = find('img');
        image.alt = product.name;
        image.onerror = () => fallbackPhoto(image);
        image.src = productPhoto(product);
        find('#detail-category').textContent = [category?.name, product.subCategory || product.subcategory]
            .filter(Boolean).join(' · ');
        find('#detail-name').textContent = product.name;
        find('#detail-price').textContent = '$' + Number(product.price).toFixed(2);
        find('#detail-description').textContent = product.description || 'No description available.';
        const soldOut = product.stock != null && product.stock <= 0;
        find('#detail-stock').textContent = product.stock == null ? 'Stock unavailable in preview'
            : soldOut ? 'Out of stock' : product.stock + ' in stock';

        const add = find('.detail-add');
        const reviewing = document.querySelector('#main [data-mode="review"]');
        add.hidden = Boolean(preview || reviewing);
        add.disabled = soldOut;
        add.textContent = soldOut ? 'Unavailable' : userService.isLoggedIn() ? 'Add to cart' : 'Sign in to add to cart';
        add.onclick = () => {
            if (soldOut || reviewing || preview) return;
            dialog.close();
            if (userService.isLoggedIn()) cartService.addToCart(productId);
            else showLoginForm();
        };
        status.hidden = true;
        grid.hidden = false;
    } catch (error) {
        if (request !== detailRequest) return;
        status.textContent = error.response?.status === 404
            ? 'This product is no longer available.'
            : 'Could not load product details. Close and try again.';
    }
}
