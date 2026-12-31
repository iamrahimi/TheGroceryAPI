const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
global.document = {addEventListener(){}, createElement:()=>({setAttribute(){}})};
global.config = {baseUrl:'http://localhost:8080'};
let admin = false;
global.userService = {isAdmin:()=>admin};
const calls = [];
global.axios = {
    post(url, data) {calls.push(['POST',url,data]);return {data:{categoryId:8,...data}}},
    put(url, data) {calls.push(['PUT',url,data]);return {data:{categoryId:8,...data}}}
};
for (const name of ['categories-service','admin-categories'])
    vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname, '..', 'js/services/'+name+'.js'),'utf8'));
categoryService = new CategoryService();
const fields = {categoryName:{},description:{}};
const form = {elements:fields,querySelectorAll:()=>[]};
const dialog = {showModal(){this.open=true},close(){this.open=false}};
let edit;
const body = {replaceChildren(){},insertRow:()=>({insertCell:()=>({append(button){edit=button}})})};
const nodes = {form,dialog,tbody:body};
const page = {querySelector:key=>nodes[key] ||= {}};
const event = {preventDefault(){}};
(async()=>{
    await assert.rejects(categoryService.saveCategory(null,'Fruit',''));
    admin=true;
    await assert.rejects(categoryService.saveCategory(null,'   ',''));
    await assert.rejects(categoryService.saveCategory(null,'x'.repeat(101),''));
    assert.equal(calls.length,0);
    setupCategoryAdmin(page,[],()=>admin);
    nodes['#new-category'].onclick();
    fields.categoryName.value='  Fruit  ';
    fields.description.value='Seasonal';
    await Promise.all([form.onsubmit(event),form.onsubmit(event)]);
    assert(!dialog.open);
    edit.onclick();
    assert.equal(fields.categoryName.value,'Fruit');
    assert.equal(fields.description.value,'Seasonal');
    fields.categoryName.value='Fresh fruit';
    fields.description.value='';
    await form.onsubmit(event);
    assert.deepEqual(calls,[
        ['POST',config.baseUrl+'/categories',{name:'Fruit',description:'Seasonal'}],
        ['PUT',config.baseUrl+'/categories/8',{name:'Fresh fruit',description:''}]
    ]);
    assert.deepEqual(categoryService.categories,[{categoryId:8,name:'Fresh fruit',description:''}]);
    edit.onclick();
    axios.put=()=>{throw {response:{status:403}}};
    await form.onsubmit(event);
    assert(dialog.open);
    assert.match(nodes['[role=alert]'].textContent,/administrator/);
    console.log('PASS category add, edit, ID, blank input, double submit, access and errors');
})();
