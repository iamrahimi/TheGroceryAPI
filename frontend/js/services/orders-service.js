async function showOrders() {
    if (!userService.isLoggedIn()) return showLoginForm();
    const user = userService.currentUser;
    const page = document.createElement('div');
    page.setAttribute('aria-live', 'polite');
    page.textContent = 'Loading orders…';
    document.getElementById('main').replaceChildren(page);
    try {
        // Wait for an in-flight checkout before reading history.
        await cartService.pending;
        if (!page.isConnected || user !== userService.currentUser) return;
        const [orders, template] = await Promise.all([
            axios.get(config.baseUrl + '/orders'),
            templateBuilder.fetchTemplate('orders')
        ]);
        if (!page.isConnected || user !== userService.currentUser) return;
        page.innerHTML = renderOrders(template.data, orders.data);
    } catch (error) {
        if (!page.isConnected || user !== userService.currentUser) return;
        page.textContent = [401, 403].includes(error.response?.status)
            ? 'Please sign in again to see your orders.'
            : 'Could not load your orders. Select My Orders to try again.';
    }
}

function renderOrders(template, orders) {
    const money = value => cartService.money(value);
    const purchases = orders.map(order => ({
        number: order.orderId,
        placed: new Date(order.date).toLocaleString('en-US', {dateStyle: 'medium', timeStyle: 'short'}),
        destination: [order.address, order.city, order.state, order.zip].filter(Boolean).join(', '),
        units: order.items.reduce((sum, item) => sum + item.quantity, 0),
        paidTotal: money(order.total),
        shipping: money(order.shippingAmount),
        lines: order.items.map(item => ({
            productLabel: item.productName,
            qty: item.quantity,
            unitPrice: money(item.salesPrice),
            discountLabel: Number((item.discount * 100).toFixed(2)) + '%',
            lineAmount: money(item.lineTotal)
        }))
    }));
    return Mustache.render(template, {
        purchases, hasHistory: purchases.length > 0, emptyHistory: purchases.length === 0
    });
}

function toggleOrder(button) {
    const row = document.getElementById(button.getAttribute('aria-controls'));
    row.hidden = !row.hidden;
    button.setAttribute('aria-expanded', String(!row.hidden));
    button.textContent = row.hidden ? 'View details' : 'Hide details';
}
