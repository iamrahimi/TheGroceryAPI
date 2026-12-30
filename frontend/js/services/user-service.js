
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

    register(username, password, confirmPassword) {
        return axios.post(config.baseUrl + '/register', {username, password, confirmPassword});
    }

    async login(username, password) {
        const response = await axios.post(config.baseUrl + '/login', {username, password});
        this.saveUser(response.data);
        axios.defaults.headers.common = {Authorization: 'Bearer ' + this.currentUser.token};
        this.setHeaderLogin();
        productService.enableButtons();
        cartService.loadCart();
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
