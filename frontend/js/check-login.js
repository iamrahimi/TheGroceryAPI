const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const read = path => fs.readFileSync(require('node:path').join(__dirname, '..', path),'utf8');
const fields={'#username':{value:'  customer '},'#password':{value:' test password '},'#login-error':{},'button[type="submit"]':{}};
const form={isConnected:true,querySelector:key=>fields[key]};
const event={preventDefault(){},currentTarget:form};
let session, cartLoads=0, closed=0;
const ctx=vm.createContext({
    window:{},document:{addEventListener(){}},
    localStorage:{getItem:()=>null,setItem:(key,val)=>session=JSON.parse(val)},
    templateBuilder:{build(){},clear(){closed++}},
    cartService:{loadCart(){cartLoads++}}, productService:{enableButtons(){}},
    axios:{defaults:{headers:{common:{}}}}
});
for(const f of ['js/config.js','js/services/user-service.js','js/application.js'])vm.runInContext(read(f),ctx);
vm.runInContext('userService=new UserService()',ctx);
assert.match(read('templates/login-form.html'),/onsubmit="submitLogin\(event\)"/);
const success={data:{user:{id:7,username:'customer',authorities:[{name:'ROLE_USER'}]},token:'sample'}};
(async()=>{
    for(const [err,msg] of [[{response:{status:401}},/Incorrect/],[{response:{status:500}},/500/],[{request:{}},/Cannot reach/],[null,/token/]]){
        ctx.axios.post=async()=>{if(err)throw err;return {data:{}}};
        await ctx.submitLogin(event);
        assert.match(fields['#login-error'].textContent,msg);
        assert.equal(closed,0);
        assert.equal(session,undefined);
    }
    let finish;
    ctx.axios.post=()=>new Promise(resolve=>finish=resolve);
    const pending=ctx.submitLogin(event);
    ctx.hideModalForm();
    finish(success);
    await pending;
    assert.equal(session,undefined);
    {
        let calls=0;
        ctx.axios.post=async(url,body)=>{
            assert.equal(body.username,'customer');
            assert.equal(body.password,' test password ');
            calls++;
            assert.equal(url,'http://localhost:8080/login');
            return success;
        };
        await Promise.all([ctx.submitLogin(event),ctx.submitLogin(event)]);
        assert.equal(calls,1);
        assert.equal(session.username,'customer');
        assert.equal(ctx.axios.defaults.headers.common.Authorization,'Bearer sample');
    }
    assert.equal(cartLoads,1);
    let attempts=0;
    ctx.axios.post=async url=>{
        assert.equal(url,'http://localhost:8080/login');
        attempts++;
        throw {response:{status:404}};
    };
    await ctx.submitLogin(event);
    assert.equal(attempts,1);
    assert.match(fields['#login-error'].textContent,/404/);
    vm.runInContext("config.baseUrl='http://127.0.0.1:9090/store/'",ctx);
    ctx.passwordErrorForNewValue=()=>null;
    const urls=[];
    ctx.axios.post=async url=>{urls.push(url);return success};
    await vm.runInContext("userService.login('customer','example1')",ctx);
    await vm.runInContext("userService.register('customer','example1','example1')",ctx);
    assert.deepEqual(urls,['http://127.0.0.1:9090/store/login',
        'http://127.0.0.1:9090/store/register']);
    console.log('PASS login, no retry on 404, errors, duplicate clicks and cancelled requests');
})().catch(e=>{console.error(e);process.exitCode=1});
