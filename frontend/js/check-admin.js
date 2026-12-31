const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = name => fs.readFileSync(require('node:path').join(__dirname, '..', name), 'utf8');
global.document = {addEventListener() {}};
global.window = {filePreview:true};
global.localStorage = {setItem() {}};
global.config = {baseUrl:'http://localhost:8080'};
const calls = [];
global.axios = {};
for (const method of ['post','put','delete']) axios[method] = (...args) => calls.push([method,...args]);
const header = read('templates/header.html');
let html;
global.templateBuilder = {build(name, values) { html = Mustache.render(header, values); }};
for (const file of ['lib/mustache','services/user-service','services/admin-products']) {
    vm.runInThisContext(read('js/' + file + '.js'));
}
userService = new UserService();
function login(...roles) {
    userService.saveUser({token:'test', user:{id:1,username:'test',authorities:roles.map(name=>({name}))}});
    userService.setHeaderLogin();
}
(async () => {
    userService.setHeaderLogin();
    assert(!html.includes('Manage Products') && !html.includes('Manage Categories'));
    assert(html.includes('View My Profile') === html.includes('My Orders'));
    login('ROLE_USER');
    assert(html.includes('View My Profile') && html.includes('Change Password'));
    assert(!html.includes('Manage Products') && !html.includes('Manage Categories'));
    await assert.rejects(changeProduct('post', null, {}));
    assert.equal(calls.length,0);
    login('ROLE_USER','ROLE_ADMIN');
    assert(html.includes('Manage Products') && html.includes('My Orders') && html.includes('Manage Categories'));
    const fields = {namedItem(key){return this[key]}, featured:{checked:true}};
    const product = {name:'Rice',price:3.95,stock:10,categoryId:3,subCategory:'Grains',
        imageUrl:'rice.jpg',description:'White rice',featured:true};
    for (const [key,value] of Object.entries(product)) if(key!=='featured') fields[key]={value:String(value)};
    assert.deepEqual(productPayload({elements:fields}),product);
    await changeProduct('post',null,product);
    await changeProduct('put',4,product);
    await changeProduct('delete',4);
    const url=config.baseUrl+'/products';
    assert.deepEqual(calls,[['post',url,product],['put',url+'/4',product],['delete',url+'/4']]);
    assert.match(productError({response:{status:409}}), /cart or saved order/);
    assert(html.includes('View My Profile') === html.includes('My Orders'));
    login('ROLE_USER');
    assert(html.includes('View My Profile') && html.includes('Change Password'));
    assert(!html.includes('Manage Products') && !html.includes('Manage Categories'));
    console.log('PASS admin visibility, roles, form fields, product requests and conflict message');
})();
