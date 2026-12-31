
let userService;

class UserService {
    currentUser = {};

    constructor()
    {
        if (!window.filePreview) this.loadUser();
    }

    getHeader()
    {
        if(this.currentUser.token) {
            return {
                    'Authorization': `Bearer ${this.currentUser.token}`
            };
        }

        return {};
    }

    saveUser(user)
    {
        this.currentUser = {
            token: user.token,
            userId: user.user.id,
            username: user.user.username,
            role: user.user.authorities?.[0]?.name,
            roles: (user.user.authorities || []).map(authority => authority.name)
        }
        localStorage.setItem('user', JSON.stringify(this.currentUser));
    }

    loadUser()
    {
        const user = localStorage.getItem('user');
        if(user)
        {
            this.currentUser = JSON.parse(user);
            axios.defaults.headers.common = {'Authorization': `Bearer ${this.currentUser.token}`}
        }
    }

    getHeaders()
    {
        const headers = {
            'Content-Type': 'application/json'
        }

        if(this.currentUser.token)
        {
            headers.Authorization = `Bearer ${this.currentUser.token}`;
        }

        return headers;
    }

    getUserName()
    {
        return this.isLoggedIn() ? this.currentUser.username : '';
    }

    isLoggedIn()
    {
        return this.currentUser.token !== undefined;
    }

    isAdmin()
    {
        const roles = this.currentUser.roles || [this.currentUser.role];
        return this.isLoggedIn() && roles.includes('ROLE_ADMIN');
    }

    getCurrentUser()
    {
        return this.currentUser;
    }

    setHeaderLogin()
    {
        const user = {
                username: this.getUserName(),
                admin: this.isAdmin(),
                loggedin: this.isLoggedIn(),
                loggedout: !this.isLoggedIn()
            };

        templateBuilder.build('header', user, 'header-user');
    }

    async register(username, password, confirm)
    {
        const error = passwordErrorForNewValue(password);
        if (error) throw new Error(error);
        if (!username.trim()) throw new Error('Enter a username.');
        if (password !== confirm) throw new Error('Passwords do not match.');
        return axios.post(config.baseUrl + '/api/auth/register', {
            username: username.trim(), password, confirmPassword: confirm
        });
    }

    login (username, password)
    {
        const url = `${config.baseUrl}/api/auth/login`;
        const login = {
            username: username,
            password: password
        };

        axios.post(url, login)
            .then(response => {
                this.saveUser(response.data)
                this.setHeaderLogin();

                axios.defaults.headers.common = {'Authorization': `Bearer ${this.currentUser.token}`}
                productService.enableButtons();
                cartService.loadCart();
            })
            .catch(error => {
                const data = {
                    error: "Login failed."
                };

                templateBuilder.append("error", data, "errors")
            })
    }

    logout()
    {
        localStorage.removeItem('user');
        delete axios.defaults.headers.common.Authorization;
        cartService.cart = {items:[], total:0};
        this.currentUser = {};

        this.setHeaderLogin();

        productService.enableButtons();
    }

}

document.addEventListener('DOMContentLoaded', () => {
    userService = new UserService();
    userService.setHeaderLogin();
});
