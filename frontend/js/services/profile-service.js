let profileService;

function closeAccount() {
    const button = document.getElementById('account-toggle');
    if (!button) return;
    button.setAttribute('aria-expanded', 'false');
    document.getElementById('account-links').hidden = true;
}

function toggleAccount() {
    const menu = document.getElementById('account-links');
    menu.hidden = !menu.hidden;
    document.getElementById('account-toggle').setAttribute('aria-expanded', String(!menu.hidden));
}

document.addEventListener('click', event => {
    if (!event.target.closest('.account-nav')) closeAccount();
});
document.addEventListener('focusin', event => {
    if (!event.target.closest('.account-nav')) closeAccount();
});
document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && document.getElementById('account-links')?.hidden === false) {
        closeAccount();
        document.getElementById('account-toggle').focus();
    }
});

function passwordError(current, next, confirmation) {
    const bytes = text => new TextEncoder().encode(text).length;
    if (!current || bytes(current) > 72) return 'Check your current password.';
    if (next !== confirmation) return 'The new passwords do not match.';
    if (next === current) return 'Choose a different password.';
    return passwordErrorForNewValue(next);
}

function passwordErrorForNewValue(next) {
    if (!next.trim() || [...next].length < 8 || new TextEncoder().encode(next).length > 72)
        return 'Use at least 8 characters and at most 72 UTF-8 bytes.';
    return '';
}

class ProfileService {
    async open(view = 'profile') {
        closeAccount();
        if (!userService.isLoggedIn()) return showLoginForm();
        const user = userService.currentUser;
        const page = document.createElement('div');
        document.getElementById('main').replaceChildren(page);
        page.textContent = 'Loading account…';
        const active = () => page.isConnected && user === userService.currentUser;
        try {
            const [template, response] = await Promise.all([
                templateBuilder.fetchTemplate(view),
                view === 'profile' ? axios.get(config.baseUrl + '/profile') : null
            ]);
            if (!active()) return;
            page.innerHTML = template.data;
            if (view === 'password') this.password(page, user);
            else this.profile(page, response.data, active);
        } catch (error) {
            if (active()) page.textContent = 'Could not load your account. Please sign in again or retry.';
        }
    }

    profile(page, data, active) {
        const find = selector => page.querySelector(selector);
        const summary = find('#profile-summary');
        const form = find('form');
        const status = find('[role=status]');
        let saving = false;
        function display(message = '') {
            const username = userService.getUserName();
            const name = [data.firstName, data.lastName].filter(Boolean).join(' ');
            find('#profile-heading').textContent = name || username;
            find('#account-handle').textContent = '@' + username;
            find('.account-avatar').textContent = ((data.firstName?.[0] || '') +
                (data.lastName?.[0] || '') || username.slice(0,2)).toUpperCase();
            find('#profile-email').textContent = data.email || 'Not provided';
            find('#profile-phone').textContent = data.phone || 'Not provided';
            find('#profile-address').textContent = [data.address, data.city, data.state, data.zip]
                .filter(Boolean).join(', ') || 'Not provided';
            summary.hidden = false;
            form.hidden = true;
            status.textContent = message;
            status.hidden = !message;
        }
        find('#update-profile').onclick = () => {
            for (const input of form.querySelectorAll('input')) input.value = data[input.name] || '';
            summary.hidden = status.hidden = true;
            form.hidden = false;
            form.elements.firstName.focus();
        };
        form.querySelector('button[type=button]').onclick = () => display();
        form.onsubmit = async event => {
            event.preventDefault();
            if (!active() || saving) return;
            const profile = Object.fromEntries([...new FormData(form)].map(([key,value]) => [key,value.trim()]));
            saving = true;
            const controls = form.querySelectorAll('input,button');
            controls.forEach(control => control.disabled = true);
            try {
                const response = await axios.put(config.baseUrl + '/profile', profile);
                if (!active()) return;
                data = response.data;
                display('Profile updated.');
            } catch (error) {
                status.textContent = 'Could not save your profile. Check your details and try again.';
                status.hidden = false;
            } finally {
                saving = false;
                controls.forEach(control => control.disabled = false);
            }
        };
        display();
    }

    password(page, user) {
        const form = page.querySelector('form');
        const alert = page.querySelector('[role=alert]');
        const fields = form.elements;
        fields.username.value = user.username;
        let saving = false;
        form.onsubmit = async event => {
            event.preventDefault();
            if (saving || user !== userService.currentUser || !page.isConnected) return;
            const currentPassword = fields.currentPassword.value;
            const newPassword = fields.newPassword.value;
            const message = passwordError(currentPassword, newPassword, fields.confirmPassword.value);
            alert.hidden = !message;
            alert.textContent = message;
            if (message) return;
            saving = true;
            const controls = form.querySelectorAll('input,button');
            controls.forEach(control => control.disabled = true);
            try {
                await axios.put(config.baseUrl + '/profile/password', {currentPassword, newPassword});
                form.reset();
                if (user !== userService.currentUser) return;
                userService.logout();
                loadHome();
                templateBuilder.append('message', {message:'Password changed. Sign in with your new password.'}, 'errors');
            } catch (error) {
                fields.currentPassword.value = '';
                alert.hidden = false;
                alert.textContent = error.response?.status === 422 ? 'Your current password is incorrect.'
                    : 'Could not confirm the change. Please sign in again and check your password.';
            } finally {
                saving = false;
                controls.forEach(control => control.disabled = false);
            }
        };
    }
}

document.addEventListener('DOMContentLoaded', () => { profileService = new ProfileService(); });
