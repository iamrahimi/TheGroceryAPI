// Only used when opening index.html directly. HTTP always loads the live templates and API.
if(location.protocol==='file:'){
    window.filePreview={
  "categories": [
    {
      "categoryId": 1,
      "name": "Meat & Seafood"
    },
    {
      "categoryId": 2,
      "name": "Bakery"
    },
    {
      "categoryId": 3,
      "name": "Fruits"
    },
    {
      "categoryId": 4,
      "name": "Vegetables"
    },
    {
      "categoryId": 5,
      "name": "Dairy & Eggs"
    },
    {
      "categoryId": 6,
      "name": "Pantry"
    },
    {
      "categoryId": 7,
      "name": "Beverages"
    }
  ],
  "products": [
    {
      "productId": 1,
      "name": "Jasmine Rice",
      "price": 3.49,
      "categoryId": 6,
      "imageUrl": "item-15.webp",
      "subCategory": "Packaged"
    },
    {
      "productId": 2,
      "name": "Red Onions",
      "price": 1.49,
      "categoryId": 4,
      "imageUrl": "item-14.webp",
      "subCategory": "Organic"
    },
    {
      "productId": 3,
      "name": "Hass Avocado",
      "price": 1.69,
      "categoryId": 3,
      "imageUrl": "item-0.webp",
      "subCategory": "Fresh"
    },
    {
      "productId": 4,
      "name": "Broccoli",
      "price": 2.49,
      "categoryId": 4,
      "imageUrl": "item-7.webp",
      "subCategory": "Local"
    },
    {
      "productId": 5,
      "name": "Strawberries",
      "price": 4.99,
      "categoryId": 3,
      "imageUrl": "item-1.webp",
      "subCategory": "Packaged"
    },
    {
      "productId": 6,
      "name": "Milk & Eggs",
      "price": 5.49,
      "categoryId": 5,
      "imageUrl": "item-5.webp",
      "subCategory": "Organic"
    },
    {
      "productId": 7,
      "name": "Butter Croissants",
      "price": 3.49,
      "categoryId": 2,
      "imageUrl": "item-4.webp",
      "subCategory": "Fresh"
    },
    {
      "productId": 8,
      "name": "Atlantic Salmon",
      "price": 9.99,
      "categoryId": 1,
      "imageUrl": "item-6.webp",
      "subCategory": "Local"
    },
    {
      "productId": 9,
      "name": "Vine Tomatoes",
      "price": 2.49,
      "categoryId": 4,
      "imageUrl": "item-3.webp",
      "subCategory": "Packaged"
    },
    {
      "productId": 10,
      "name": "Orange Juice",
      "price": 3.79,
      "categoryId": 7,
      "imageUrl": "item-13.webp",
      "subCategory": "Organic"
    },
    {
      "productId": 11,
      "name": "Bananas",
      "price": 1.29,
      "categoryId": 3,
      "imageUrl": "item-2.webp",
      "subCategory": "Fresh"
    },
    {
      "productId": 12,
      "name": "Sourdough",
      "price": 4.19,
      "categoryId": 2,
      "imageUrl": "item-10.webp",
      "subCategory": "Local"
    }
  ],
  "templates": {
    "product": "{{#products}}\n<article class=\"product\" onclick=\"if (!event.target.closest('.like, .add-button')) openProduct(this.dataset.id)\" data-id=\"{{productId}}\" data-name=\"{{name}}\" data-description=\"{{description}}\">\n  <button class=\"preview\" aria-haspopup=\"dialog\" aria-label=\"View {{name}}\">\n    <img src=\"{{photoSrc}}\" alt=\"{{name}}\" onerror=\"fallbackPhoto(this)\">\n  </button>\n  <div class=\"details\">\n    <strong class=\"price\">${{displayPrice}}</strong>\n    <h3>{{name}}</h3>\n    <small>{{subCategory}}</small>\n    <button class=\"like\" aria-label=\"Save {{name}}\" onclick=\"saveItem(this)\" data-icon=\"heart\"></button>\n  </div>\n  <div class=\"add-button\">\n    <button class=\"add\" aria-label=\"Add {{name}} to cart\" onclick=\"userService.isLoggedIn() ? cartService.addToCart(Number(this.closest('article').dataset.id)) : showLoginForm()\" data-icon=\"plus\"></button>\n  </div>\n</article>\n{{/products}}",
    "home": "<section class=\"hero\">\n<div class=\"portrait\"></div>\n<div class=\"copy\">\n<div class=\"tag\"><i data-icon=\"leaf\"></i> Fresh from the market</div>\n<h1>All your <em>grocery</em><br>needs here!</h1>\n<p>From everyday essentials to seasonal favorites.</p>\n<button class=\"primary\" id=\"shop\" onclick=\"goToProducts()\">Shop now <i data-icon=\"arrow\"></i></button>\n</div></section>\n<section>\n<div class=\"heading\"><h2>Categories</h2><button id=\"all\" onclick=\"expandCategories()\">View All ›</button></div>\n<div id=\"categories\"></div></section>\n<section id=\"products\"><div class=\"heading\"><h2 id=\"title\">Featured Products</h2>\n<button id=\"reset\" onclick=\"resetStore()\">View All ›</button>\n<button class=\"outline\" onclick=\"toggleFilters()\"><i data-icon=\"filter\"></i> Filters</button></div>\n<div class=\"filter-box\" id=\"filters\" hidden>\n    \n\n    <div class=\"form-floating mb-3\">\n        <select name=\"\" id=\"category-select\" class=\"form-select\"\n            onchange=\"setCategory(this)\"\n        >\n            <option value=\"0\">Show All</option>\n        </select>\n        <label for=\"category-select\">Category</label>\n    </div>\n    <div>\n        <label for=\"min-price\" class=\"form-label\">Minimum Price: $ <span id=\"min-price-display\">0</span></label>\n        <input type=\"range\" class=\"form-range\" id=\"min-price\" min=\"0\" max=\"200\" value=\"0\" onchange=\"setMinPrice(this)\">\n    </div>\n    <div>\n        <label for=\"max-price\" class=\"form-label\">Maximum Price: $ <span id=\"max-price-display\">200</span></label>\n        <input type=\"range\" class=\"form-range\" id=\"max-price\" min=\"0\" max=\"200\" value=\"200\" onchange=\"setMaxPrice(this)\">\n    </div>\n\n    <div class=\"form-floating mb-3\">\n        <select name=\"\" id=\"subcategory-select\" class=\"form-select\"\n                onchange=\"setSubcategory(this)\"\n        >\n            <option value=\"\">Show All</option>\n            <option>Organic</option>\n            <option>Fresh</option>\n            <option>Frozen</option>\n            <option>Canned</option>\n            <option>Local</option>\n            <option>Imported</option>\n            <option>Low-Fat</option>\n            <option>Vegan</option>\n            <option>Natural</option>\n            <option>Whole Grain</option>\n            <option>Packaged</option>\n        </select>\n        <label for=\"subcategory-select\">Type</label>\n    </div>\n\n</div>\n\n<div id=\"content\" class=\"content\">Loading products…</div>\n<p id=\"empty\" hidden>No matching products. Try another filter.</p></section>",
    "message": "<div class=\"alert alert-dismissible alert-success\">\n  <button type=\"button\" class=\"btn-close error\" onload=\"closeError(this)\" data-bs-dismiss=\"alert\"></button>\n  {{message}}\n</div>\n\n",
    "cart": "<section class=\"content-form basket\" aria-live=\"polite\">\n  <div class=\"cart-header\">\n    <h1>{{title}}</h1>\n    {{#clearable}}\n<button class=\"remove\" onclick=\"cartService.clearCart()\">Clear cart</button>{{/clearable}}\n  </div>\n  {{#receipt}}\n<p class=\"order-note\" role=\"status\">Thank you! Order #{{orderId}} has been placed.</p>\n<button class=\"btn\" onclick=\"showOrders()\">View my orders</button> {{/receipt}}\n  {{#notice}}\n<p class=\"order-note\">Check your items and total before placing your order. Your saved profile address will be used.</p>{{/notice}}\n  {{#items}}\n    <div class=\"basket-row\">\n      <button aria-haspopup=\"dialog\" onclick=\"openProduct({{id}})\">\n        <img src=\"{{photo}}\" alt=\"{{name}}\" onerror=\"fallbackPhoto(this)\">\n      </button>\n      <div><button class=\"item-link\" onclick=\"openProduct({{id}})\">{{name}}</button><small>{{price}} each</small>\n        {{#shortStock}}\n          <strong class=\"stock-warning\">Only {{availableUnits}} available. Reduce quantity or remove.</strong>\n        {{/shortStock}}\n      </div>\n      {{#editable}}\n      <div class=\"units\">\n        <button aria-label=\"Subtract one {{name}}\" onclick=\"cartService.change({{id}},{{less}})\">\u2212</button>\n        {{quantity}}\n        <button aria-label=\"Add one {{name}}\" onclick=\"cartService.change({{id}},{{more}})\">+</button>\n      </div>\n      <button class=\"remove\" aria-label=\"Remove {{name}}\" onclick=\"cartService.remove({{id}})\">Remove</button>\n      {{/editable}}\n      {{#readOnly}}\n<span>Qty {{quantity}}</span>{{/readOnly}}\n      <strong>{{amount}}</strong>\n    </div>\n  {{/items}}\n  {{#empty}}\n<p class=\"order-note\">Your cart is empty.</p>{{/empty}}\n  {{#hasItems}}\n<div class=\"basket-total\"><span>Total</span><strong>{{total}}</strong></div>{{/hasItems}}\n  <div class=\"basket-actions\">\n    {{#review}}\n      <button onclick=\"cartService.render()\">Back to cart</button>\n      <button class=\"btn\" onclick=\"cartService.checkout()\">Confirm checkout</button>\n    {{/review}}\n    {{#shopping}}\n      <button onclick=\"loadHome()\">Continue shopping</button>\n      {{#checkoutAllowed}}\n<button class=\"btn\" onclick=\"cartService.render('review')\">Checkout</button>{{/checkoutAllowed}}\n    {{/shopping}}\n  </div>\n</section>\n",
    "image-detail": "<div id=\"image-detail-form\" class=\"modal\" onclick=\"hideModalForm()\">\n  <div class=\"modal-dialog\" role=\"document\">\n    <div class=\"modal-content\">\n      <div class=\"modal-header\">\n        <h5 class=\"modal-title\" id=\"image-header\">{{name}}</h5>\n        <button type=\"button\" class=\"btn-close\" onclick=\"hideModalForm()\" data-bs-dismiss=\"modal\" aria-label=\"Close\">\n          <span aria-hidden=\"true\"></span>\n        </button>\n      </div>\n      <div class=\"modal-body\">\n        <div>\n        <img id=\"product-image\" src=\"{{imageUrl}}\" alt=\"\">\n        </div>\n      </div>\n    </div>\n  </div>\n\n</div>\n",
    "filter": "",
    "user": "<div class=\"card border-primary mb-3\" style=\"max-width: 20rem;\">\n    <div class=\"card-header\">User</div>\n    <div class=\"card-body\">\n        <h4 class=\"card-title\">{{username}}</h4>\n        {{#authorities}}\n        <p class=\"card-text\">{{name}}</p>\n        {{/authorities}}\n    </div>\n</div>\n",
    "profile": "<section class=\"account-card content-form\" aria-labelledby=\"profile-heading\">\n  <div class=\"account-banner\">\n    <span class=\"account-avatar\" aria-hidden=\"true\"></span>\n    <div><small>MY PROFILE</small><h1 id=\"profile-heading\"></h1><span id=\"account-handle\"></span></div>\n  </div>\n  <div class=\"account-body\">\n    <p role=\"status\" hidden></p>\n    <div id=\"profile-summary\">\n      <dl>\n        <div><dt>Email</dt><dd id=\"profile-email\"></dd></div>\n        <div><dt>Phone</dt><dd id=\"profile-phone\"></dd></div>\n        <div class=\"full\"><dt>Delivery address</dt><dd id=\"profile-address\"></dd></div>\n      </dl>\n      <div class=\"account-actions\">\n        <button type=\"button\" onclick=\"profileService.open('password')\">Change Password</button>\n        <button class=\"btn\" id=\"update-profile\">Update Profile</button>\n      </div>\n    </div>\n    <form id=\"profile-editor\" hidden>\n      <label>First name<input class=\"form-control\" name=\"firstName\" maxlength=\"50\" autocomplete=\"given-name\"></label>\n      <label>Last name<input class=\"form-control\" name=\"lastName\" maxlength=\"50\" autocomplete=\"family-name\"></label>\n      <label>Email<input class=\"form-control\" type=\"email\" name=\"email\" maxlength=\"200\" autocomplete=\"email\"></label>\n      <label>Phone<input class=\"form-control\" type=\"tel\" name=\"phone\" maxlength=\"20\" autocomplete=\"tel\"></label>\n      <label class=\"full\">Street address<input class=\"form-control\" name=\"address\" maxlength=\"200\" autocomplete=\"street-address\"></label>\n      <label>City<input class=\"form-control\" name=\"city\" maxlength=\"50\" autocomplete=\"address-level2\"></label>\n      <label>State<input class=\"form-control\" name=\"state\" maxlength=\"50\" autocomplete=\"address-level1\"></label>\n      <label>ZIP code<input class=\"form-control\" name=\"zip\" maxlength=\"20\" autocomplete=\"postal-code\"></label>\n      <div class=\"account-actions full\">\n        <button type=\"button\">Cancel</button>\n        <button class=\"btn\" type=\"submit\">Save changes</button>\n      </div>\n    </form>\n  </div>\n</section>\n",
    "header": "<nav class=\"wrap\">\n<a class=\"brand\" href=\"#\" onclick=\"loadHome()\"><img src=\"images/grocery-api.png\" width=\"46\" height=\"46\" alt=\"\"><span>TheGrocery<b>API</b></span></a>\n<form id=\"search\" onsubmit=\"searchStore();return false\"><input type=\"search\" id=\"query\" oninput=\"filterCards()\" aria-label=\"Search groceries\" placeholder=\"Search for groceries\u2026\"><button aria-label=\"Search\" data-icon=\"search\"></button></form>\n<button onclick=\"toggleSaved()\"><i data-icon=\"heart\"></i>My Items</button>\n{{#loggedout}}\n<button onclick=\"showLoginForm()\"><i data-icon=\"user\"></i>Sign In</button>\n{{/loggedout}}\n{{#admin}}\n<button class=\"manage-products\" onclick=\"showProductAdmin()\">Manage Products</button>\n<button onclick=\"showCategoryAdmin()\">Manage Categories</button>\n{{/admin}}\n{{#loggedin}}\n<button onclick=\"showOrders()\">My Orders</button>\n<div class=\"account-nav\">\n  <button id=\"account-toggle\" aria-expanded=\"false\" aria-controls=\"account-links\" onclick=\"toggleAccount()\"><i data-icon=\"user\"></i>Profile \u25be</button>\n  <div id=\"account-links\" hidden>\n    <button onclick=\"profileService.open()\">View My Profile</button>\n    <button onclick=\"profileService.open('password')\">Change Password</button>\n    <button onclick=\"closeAccount();userService.logout();loadHome()\">Sign out</button>\n  </div>\n</div>\n{{/loggedin}}\n<button id=\"cart\" onclick=\"userService.isLoggedIn()?showCart():showLoginForm()\"><i data-icon=\"cart\"></i><b id=\"cart-items\">0</b><span id=\"total\">$0.00</span></button>\n</nav>",
    "login-form": "<dialog id=\"login-form\" aria-labelledby=\"auth-title\">\n  <form>\n    <div class=\"auth-heading\">\n      <div class=\"brand\"><img src=\"images/grocery-api.png\" width=\"46\" height=\"46\" alt=\"\"><span>TheGrocery<b>API</b></span></div>\n      <button type=\"button\" class=\"btn-close\" aria-label=\"Close\"></button>\n    </div>\n    <h2 id=\"auth-title\">Sign in</h2>\n    <p role=\"status\" hidden></p>\n    <label>Username\n      <input class=\"form-control\" name=\"username\" autocomplete=\"username\" autocapitalize=\"none\" maxlength=\"50\" required pattern=\".*\\S.*\" autofocus>\n    </label>\n    <label>Password\n      <input class=\"form-control\" type=\"password\" name=\"password\" autocomplete=\"current-password\" required aria-describedby=\"auth-hint\">\n    </label>\n    <small id=\"auth-hint\" hidden>Use at least 8 characters and no more than 72 UTF-8 bytes.</small>\n    <label id=\"auth-confirm\" hidden>Confirm password\n      <input class=\"form-control\" type=\"password\" name=\"confirmPassword\" autocomplete=\"new-password\" disabled required>\n    </label>\n    <p role=\"alert\" hidden></p>\n    <button type=\"submit\" class=\"btn btn-primary\">Sign in</button>\n    <div class=\"auth-switch\">\n      <span>New to TheGroceryAPI?</span>\n      <button type=\"button\">Create account</button>\n    </div>\n  </form>\n</dialog>\n",
    "error": "<div class=\"alert alert-dismissible alert-warning\">\n  <button type=\"button\" class=\"btn-close error\" onload=\"closeError(this)\" data-bs-dismiss=\"alert\"></button>\n  {{error}}\n</div>\n\n"
  }
};
    document.addEventListener('DOMContentLoaded',()=>{
        document.querySelector('footer .heading').append('Sample catalog');
    });
}
