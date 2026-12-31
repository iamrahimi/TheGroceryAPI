
// Ignore late template responses after closing or switching account cards.
let authRequest = 0;
function showAccountCard(template, focusId, ready) {
    const request = ++authRequest;
    templateBuilder.fetchTemplate(template).then(response => {
        if (request !== authRequest) return;
        const root = document.getElementById('login');
        root.innerHTML = Mustache.render(response.data, {});
        if (ready) ready();
        document.getElementById(focusId).focus();
    }).catch(() => {
        if (request === authRequest)
            templateBuilder.append('error', {error: 'Could not open the form. Please try again.'}, 'errors');
    });
}

function showLoginForm()
{
    if(window.filePreview){templateBuilder.append('message',{message:'Start the web server and Grocery API to sign in.'},'errors');return;}
    showAccountCard('login-form', 'username');
}

function hideModalForm()
{
    ++authRequest;
    templateBuilder.clear('login');
}

function login()
{
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    userService.login(username, password);
    hideModalForm()
}

function showImageDetailForm(product, imageUrl)
{
    const imageDetail = {
        name: product,
        imageUrl: imageUrl
    };

    templateBuilder.build('image-detail',imageDetail,'login')
}

function loadHome()
{
    templateBuilder.build('home',{},'main', () => {
        syncFilters();
        productService.search();
        categoryService.getAllCategories(loadCategories);
    });
}

function showCart()
{
    cartService.loadCartPage();
}


function setCategory(control)
{
    productService.addCategoryFilter(control.value);
    markCategory();
    productService.search();

}

function setSubcategory(control)
{
    productService.addSubcategoryFilter(control.value);
    productService.search();

}

function setMinPrice(control)
{
    // const slider = document.getElementById("min-price");
    const label = document.getElementById("min-price-display")
    label.innerText = control.value;

    const value = control.value != 0 ? control.value : "";
    productService.addMinPriceFilter(value)
    productService.search();

}

function setMaxPrice(control)
{
    // const slider = document.getElementById("min-price");
    const label = document.getElementById("max-price-display")
    label.innerText = control.value;

    const value = control.value != 200 ? control.value : "";
    productService.addMaxPriceFilter(value)
    productService.search();

}

function closeError(control)
{
    setTimeout(() => {
        control.click();
    },3000);
}

document.addEventListener('DOMContentLoaded', () => {

    loadHome();
});

function showRegisterForm() {
    showAccountCard('register', 'register-username');
}

async function registerNewUser(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const button = form.querySelector('button[type="submit"]');
    const error = form.querySelector('#register-error');
    const username = form.querySelector('#register-username').value.trim();
    if (button.disabled) return;
    button.disabled = true;
    error.textContent = '';
    try {
        await userService.register(username, form.querySelector('#register-password').value,
            form.querySelector('#register-confirm').value);
        if (!form.isConnected) return;
        showAccountCard('login-form', 'password', () => {
            document.getElementById('username').value = username;
            const notice = document.createElement('div');
            notice.className = 'alert alert-success';
            notice.setAttribute('role', 'status');
            notice.textContent = 'Account created successfully. Please log in.';
            document.querySelector('#login-form .modal-body').prepend(notice);
        });
    } catch (e) {
        if (!form.isConnected) return;
        const status = e.response?.status;
        error.textContent = status === 409 ? 'Username already exists.' : status === 400 ?
            'Check your username and password.' : e.response || e.request ?
            'Registration failed. Please try again.' : e.message;
    } finally {
        button.disabled = false;
    }
}
