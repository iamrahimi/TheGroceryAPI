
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

function loginErrorMessage(error) {
    const status = error.response?.status;
    if (status === 401) return 'Incorrect username or password. Please try again.';
    if (status === 403) return 'The server denied access (403). Check account permissions.';
    if (status === 404) return 'Login route missing (404). Check the Spring Boot project and API URL.';
    if (status >= 500) return 'Server error (' + status + '). Check the Spring Boot console.';
    if (status) return 'The login request failed (HTTP ' + status + ').';
    if (error.request || error.isAxiosError)
        return 'Cannot reach ' + config.baseUserUrl + '. Check Spring Boot, the port and browser connection settings.';
    return error.message || 'Unable to sign in. Please try again.';
}

async function submitLogin(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const submit = form.querySelector('button[type="submit"]');
    if (submit.disabled) return;
    const message = form.querySelector('#login-error');
    const username = form.querySelector('#username').value.trim();
    const password = form.querySelector('#password').value;
    if (!username || !password) {
        message.textContent = 'Enter your username and password.';
        return;
    }
    const request = authRequest;
    submit.disabled = true;
    submit.textContent = 'Signing in…';
    message.textContent = '';
    try {
        const data = await userService.login(username, password);
        if (!form.isConnected || request !== authRequest) return;
        userService.saveUser(data);
        axios.defaults.headers.common.Authorization = 'Bearer ' + data.token;
    } catch (error) {
        if (form.isConnected) message.textContent = loginErrorMessage(error);
        return;
    } finally {
        submit.disabled = false;
        submit.textContent = 'Login';
    }
    hideModalForm();
    // A cart refresh failure must not be reported as a rejected password.
    userService.setHeaderLogin();
    productService.enableButtons();
    await cartService.loadCart();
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
