function showApiData() {
    const page = document.createElement('section');
    page.innerHTML = '<h2>API JSON Explorer</h2><label for="api-endpoint">Endpoint</label> <select id="api-endpoint"></select> <button type="button" class="btn btn-success">Load JSON</button><p class="api-status" role="status"></p><pre style="white-space:pre-wrap;overflow-wrap:anywhere;padding:1rem;border:1px solid #ccc;border-radius:8px;max-height:65vh;overflow:auto"></pre>';
    const select = page.querySelector('select');
    const endpoints = [['/api/products','All products'], ['/api/categories','All categories']];
    if (userService.isLoggedIn()) endpoints.push(['/api/orders','My orders'], ['/api/auth/me','Current authenticated user']);
    if (userService.isAdmin()) endpoints.push(['/api/orders/all','All customer orders (admin)']);
    endpoints.forEach(([path, label]) => select.add(new Option(label, path)));
    const help = document.createElement('p');
    help.textContent = 'Authentication: POST /api/auth/login and POST /api/auth/register (use the login or registration form, or Postman).';
    page.appendChild(help);
    const status = page.querySelector('.api-status');
    const output = page.querySelector('pre');
    const button = page.querySelector('button');
    async function load() {
        button.disabled = true;
        select.disabled = true;
        output.textContent = '';
        const url = config.baseUrl + select.value;
        status.textContent = 'GET ' + url + ' — loading…';
        try {
            const response = await axios.get(url, {headers: userService.getHeader()});
            status.textContent = 'GET ' + url + ' — HTTP ' + response.status;
            output.textContent = JSON.stringify(response.data, null, 2);
        } catch (error) {
            status.textContent = 'GET ' + url + ' — ' + (error.response ? 'HTTP ' + error.response.status : 'API unavailable');
            output.textContent = error.response ? JSON.stringify(error.response.data, null, 2) : 'Start the backend and check the API URL.';
        } finally { button.disabled = false; select.disabled = false; }
    }
    button.addEventListener('click', load);
    document.getElementById('main').replaceChildren(page);
    load();
}
