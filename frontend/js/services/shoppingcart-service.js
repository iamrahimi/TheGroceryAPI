let cartService;

class ShoppingCartService {
    cart = {items: [], total: 0};
    pending = Promise.resolve();
    page = null;

    updateCartDisplay() {
        const count = document.getElementById('cart-items');
        if (!count) return;
        count.textContent = this.cart.items.reduce((sum, item) => sum + item.quantity, 0);
        document.getElementById('total').textContent = this.money(this.cart.total);
    }

    money(value) {
        return '$' + Number(value).toFixed(2);
    }

    // Keep rapid product clicks in sequence and ignore results after sign-out.
    request(action, message) {
        const user = userService.currentUser;
        const page = this.page;
        const controls = page?.querySelectorAll('button') || [];
        controls.forEach(button => button.disabled = true);
        this.pending = this.pending.then(async () => {
            if (user !== userService.currentUser) return;
            try {
                const apply = await action();
                if (user === userService.currentUser) apply();
            } catch (error) {
                if (user !== userService.currentUser) return;
                const status = error.response?.status;
                if (status === 401 || status === 403) message = 'Please sign in again.';
                if (status === 422) message = 'Not enough stock. Adjust the highlighted quantities in your cart.';
                if (status === 409 || status === 400) message = 'Please reopen your cart to review the latest items.';
                templateBuilder.append('error', {error: message}, 'errors');
                if (page?.isConnected && page === this.page) {
                    if (page.dataset.mode === 'review' || status === 404) this.loadCartPage();
                    else controls.forEach(button => button.disabled = false);
                }
            }
        });
        return this.pending;
    }

    setCart(data) {
        this.cart = {items: Object.values(data.items), total: data.total};
        this.updateCartDisplay();
        this.render();
    }

    loadCart() {
        return this.request(async () => {
            const {data} = await axios.get(config.baseUrl + '/cart');
            return () => this.setCart(data);
        }, 'Could not load your cart.');
    }

    loadCartPage() {
        const page = document.createElement('div');
        page.textContent = 'Loading cart…';
        document.getElementById('main').replaceChildren(page);
        this.page = page;
        return this.request(async () => {
            try {
                const [cart, template] = await Promise.all([
                    axios.get(config.baseUrl + '/cart'), templateBuilder.fetchTemplate('cart')
                ]);
                return () => {
                    if (!page.isConnected) return;
                    this.template = template.data;
                    this.setCart(cart.data);
                };
            } catch (error) {
                page.textContent = 'Cart unavailable. Select the cart to try again.';
                throw error;
            }
        }, 'Could not load your cart.');
    }

    productRequest(method, id, body) {
        return this.request(async () => {
            const {data} = await axios[method](config.baseUrl + '/cart/products/' + id, body);
            return () => this.setCart(data);
        }, 'Could not update your cart.');
    }

    addToCart(id) { return this.productRequest('post', id, {}); }
    remove(id) { return this.productRequest('delete', id); }
    change(id, quantity) {
        return quantity === 0 ? this.remove(id) : this.productRequest('put', id, {quantity});
    }

    clearCart() {
        return this.request(async () => {
            await axios.delete(config.baseUrl + '/cart');
            return () => this.setCart({items: [], total: 0});
        }, 'Could not clear your cart.');
    }

    render(mode = 'cart', order = null) {
        if (!this.page?.isConnected || !this.template) return;
        const items = (order || this.cart).items.map(item => {
            const product = item.product || this.cart.items.find(row =>
                row.product.productId === item.productId)?.product ||
                {productId: item.productId, name: 'Product #' + item.productId};
            return {
                id: product.productId, name: product.name, photo: productPhoto(product),
                shortStock: !order && product.stock != null && product.stock < item.quantity,
                availableUnits: String(product.stock ?? ''),
                quantity: item.quantity, less: item.quantity - 1, more: item.quantity + 1,
                price: this.money(item.salesPrice ?? product.price), amount: this.money(item.lineTotal)
            };
        });
        this.page.dataset.mode = mode;
        const editable = mode === 'cart' && items.length > 0;
        this.page.innerHTML = Mustache.render(this.template, {
            title: {cart: 'Your cart', review: 'Review your order', receipt: 'Order confirmed'}[mode],
            editable, clearable: editable, checkoutAllowed: editable, readOnly: !editable,
            review: mode === 'review', notice: mode === 'review', shopping: mode !== 'review',
            empty: !items.length, orderId: order?.orderId,
            receipt: order, items, hasItems: items.length > 0, total: this.money((order || this.cart).total)
        });
    }

    checkout() {
        if (this.page?.dataset.mode !== 'review' || !this.cart.items.length || this.submitting) return;
        this.submitting = true;
        const quantities = Object.fromEntries(this.cart.items.map(row => [row.product.productId, row.quantity]));
        const review = {quantities, total: this.cart.total};
        return this.request(async () => {
            const {data} = await axios.post(config.baseUrl + '/orders', review);
            if (!data?.orderId || !data.items?.length || data.total == null) throw new Error('Missing receipt');
            return () => {
                this.render('receipt', data);
                this.cart = {items: [], total: 0};
                this.updateCartDisplay();
                if (!this.page?.isConnected) {
                    templateBuilder.append('message', {message: 'Order #' + data.orderId + ' confirmed.'}, 'errors');
                }
            };
        }, 'Checkout could not be confirmed. Check your cart before trying again.')
            .finally(() => this.submitting = false);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    cartService = new ShoppingCartService();
    if (!window.filePreview && userService.isLoggedIn()) cartService.loadCart();
});
