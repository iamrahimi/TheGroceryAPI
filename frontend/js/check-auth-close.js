// Run with node js/check-auth-close.js from the frontend directory.
const fs = require('node:fs'), vm = require('node:vm'), assert = require('node:assert/strict');
const read = path => fs.readFileSync(require('node:path').join(__dirname, '..', path), 'utf8');
const root = {innerHTML:''}, listeners = {};
const ctx = vm.createContext({
    window:{}, localStorage:{getItem:()=>null},
    document:{addEventListener(k,fn){listeners[k]=fn},getElementById(id){return id==='login'?root:{focus(){}}}},
    templateBuilder:{
        async fetchTemplate(name){return {data:read('templates/'+name+'.html')}},
        clear(id){assert.equal(id,'login');root.innerHTML=''}
    }
});
vm.runInContext(read('js/lib/mustache.js'),ctx);
vm.runInContext(read('js/application.js'),ctx);
vm.runInContext(read('js/storefront.js'),ctx);
const tick = () => new Promise(done => setImmediate(done));
(async()=>{
    for(const open of [ctx.showLoginForm,ctx.showRegisterForm]){
        for(const action of ['Close','Cancel','Escape','outside']){
            open(); await tick();
            const html=root.innerHTML;
            assert.ok(html.includes('aria-modal="true"'));
            const backdrop=vm.runInContext('(function(event){'+html.match(/onclick="([^"]+)"/)[1]+'})',ctx);
            backdrop.call(root,{target:{}});
            assert.equal(root.innerHTML,html);
            listeners.keydown({key:'Enter'});
            if(action==='Escape')listeners.keydown({key:'Escape'});
            else if(action==='outside')backdrop.call(root,{target:root});
            else{
                const button=html.match(/<button[^>]*>[^<]*<\/button>/g).find(b=>b.includes(action));
                assert.ok(button.includes('type="button"'));
                vm.runInContext(button.match(/onclick="([^"]+)"/)[1],ctx);
            }
            assert.equal(root.innerHTML,'');
        }
        open();ctx.hideModalForm();await tick();assert.equal(root.innerHTML,'');
    }
    console.log('PASS both account cards, inside clicks, four dismissal methods and delayed responses');
})().catch(e=>{console.error(e);process.exitCode=1});
