const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const nodes = {};
const dialog = {
    querySelector: key => nodes[key] ||= {}, setAttribute(){},
    showModal(){this.open=true}, close(){this.open=false}
};
global.document = {addEventListener(){},getElementById:()=>dialog, querySelector:()=>null};
global.window = {};
global.config = {baseUrl:'http://localhost:8080'};
global.categoryService = {categories:[{categoryId:1,name:'Produce'}]};
global.productPhoto = ()=>'apple.jpg';
let product = {productId:7,name:'Apple',categoryId:1,subCategory:'Fresh',price:2.5,stock:3,description:'Crisp'};
let loggedIn = true, added, loginShown;
global.userService = {isLoggedIn:()=>loggedIn};
global.cartService = {addToCart:id=>added=id};
global.showLoginForm = ()=>loginShown=true;
global.axios = {get:async url=>{
    assert.equal(url,'http://localhost:8080/products/7');
    return {data:product};
}};
vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname, '..', 'js/product-details.js'),'utf8'));
(async()=>{
    await openProduct('7');
    assert.equal(nodes['#detail-category'].textContent,'Produce · Fresh');
    assert.equal(nodes['#detail-description'].textContent,'Crisp');
    assert.equal(nodes['#detail-price'].textContent,'$2.50');
    assert.equal(nodes['#detail-stock'].textContent,'3 in stock');
    nodes['.detail-add'].onclick();
    assert.equal(added,7);
    cartService.submitting=true;
    cartService.pending=Promise.resolve().then(()=>{product.stock-=2;});
    await openProduct(7);
    assert.equal(nodes['#detail-stock'].textContent,'1 in stock');
    cartService.submitting=false;
    loggedIn=false;
    await openProduct(7);
    nodes['.detail-add'].onclick();
    assert(loginShown);
    product.stock=0;
    await openProduct(7);
    assert(nodes['.detail-add'].disabled);
    axios.get=async()=>{throw {response:{status:404}}};
    await openProduct(7);
    assert(nodes['.detail-grid'].hidden);
    assert.match(nodes['[role=status]'].textContent,/no longer available/);
    global.location={protocol:'file:'};
    vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname, '..', 'js/file-preview.js'),'utf8'));
    await openProduct(1);
    assert.equal(nodes['#detail-name'].textContent,'Jasmine Rice');
    assert(nodes['.detail-add'].hidden);
    console.log('PASS product details, cart, login, stock, missing item and preview');
})();
