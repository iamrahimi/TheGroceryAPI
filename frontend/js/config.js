// Set this to the Spring Boot server used in Insomnia, without a trailing slash.
const config = {
    baseUrl: 'http://localhost:8080',
    get baseUserUrl() {
        return this.baseUrl.replace(/\/+$/, '');
    }
};
