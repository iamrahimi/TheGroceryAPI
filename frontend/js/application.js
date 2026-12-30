function showLoginForm() {
    if (window.filePreview) {
        templateBuilder.append('message',{message:'Start the web server and Grocery API to sign in or register.'},'errors');
        return;
    }
    templateBuilder.build('login-form', {}, 'login', () => setupLogin(document.getElementById('login-form')));
}

function setupLogin(dialog) {
    const find = selector => dialog.querySelector(selector);
    const form = find('form');
    const {username, password, confirmPassword} = form.elements;
    const submit = find('button[type=submit]');
    const toggle = find('.auth-switch button');
    const alert = find('[role=alert]');
    const status = find('[role=status]');
    let registering = false;
    let pending = false;

    function switchMode(create, message = '') {
        registering = create;
        password.value = confirmPassword.value = '';
        password.autocomplete = create ? 'new-password' : 'current-password';
        password.minLength = create ? 8 : 1;
        find('#auth-confirm').hidden = confirmPassword.disabled = !create;
        find('#auth-hint').hidden = !create;
        find('#auth-title').textContent = submit.textContent = create ? 'Create account' : 'Sign in';
        find('.auth-switch span').textContent = create ? 'Already have an account?' : 'New to TheGroceryAPI?';
        toggle.textContent = create ? 'Back to sign in' : 'Create account';
        alert.hidden = true;
        status.hidden = !message;
        status.textContent = message;
    }

    function fail(message) {
        alert.textContent = message;
        alert.hidden = false;
    }

    toggle.onclick = () => {
        switchMode(!registering);
        username.focus();
    };
    find('.btn-close').onclick = () => dialog.close();
    dialog.oncancel = event => { if (pending) event.preventDefault(); };
    dialog.onclose = () => { form.reset(); dialog.remove(); };
    form.onsubmit = async event => {
        event.preventDefault();
        if (pending) return;
        status.hidden = alert.hidden = true;
        const name = username.value.trim();
        if (!name) return fail('Enter a username.');
        if (registering) {
            const error = passwordErrorForNewValue(password.value);
            if (error) return fail(error);
            if (password.value !== confirmPassword.value) return fail('Passwords do not match.');
        }
        pending = true;
        const buttons = form.querySelectorAll('button');
        buttons.forEach(button => button.disabled = true);
        username.readOnly = password.readOnly = confirmPassword.readOnly = true;
        try {
            if (registering) {
                await userService.register(name, password.value, confirmPassword.value);
                username.value = name;
                switchMode(false, 'Account created. Sign in with your new password.');
                password.focus();
            } else {
                await userService.login(name, password.value);
                dialog.close();
            }
        } catch (error) {
            const code = error.response?.status;
            if (registering && code === 409) fail('That username is taken. Choose another or sign in.');
            else if (registering && code === 400) fail('Check your username and password and try again.');
            else if (!registering && (code === 401 || code === 403)) fail('Incorrect username or password.');
            else fail('Could not confirm your request. Check the connection and try again.');
        } finally {
            pending = false;
            buttons.forEach(button => button.disabled = false);
            username.readOnly = password.readOnly = confirmPassword.readOnly = false;
        }
    };
    dialog.showModal();
}

function hideModalForm() {
    templateBuilder.clear('login');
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
