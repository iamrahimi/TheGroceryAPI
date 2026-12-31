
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
        const session = {
            token: user.token,
            userId: user.user.id,
            username: user.user.username,
            role: user.user.authorities?.[0]?.name,
            roles: (user.user.authorities || []).map(authority => authority.name)
        }
        try { localStorage.setItem('user', JSON.stringify(session)); }
        catch { throw new Error('Allow site storage in your browser and sign in again.'); }
        this.currentUser = session;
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
        return axios.post(config.baseUserUrl + '/register', {
            username: username.trim(), password, confirmPassword: confirm
        });
    }

    async login(username, password)
    {
        const credentials = {username: username.trim(), password};
        const options = {timeout: 12000, headers: {'Content-Type': 'application/json'}};
        const response = await axios.post(config.baseUserUrl + '/login', credentials, options);
        const data = response.data;
        if (typeof data?.token !== 'string' || !data.token.trim() || !data.user?.username)
            throw new Error('The server did not return a token and user. Check the backend version.');
        return data;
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
