const assert=require('node:assert/strict'), fs=require('fs'),vm=require('vm');
const page={dataset:{},querySelectorAll:()=>[],isConnected:true},count={},total={};
const document={addEventListener(){},getElementById:id=>({'cart-items':count,total,main:{replaceChildren(){}}}[id]),createElement:()=>page};
const userService={currentUser:{}},config={baseUrl:''},productPhoto=p=>p.name;
let cart={1:2,2:1},attempts=0,errors=[];
const templateBuilder={append:(name,d)=>errors.push(d.error),fetchTemplate:()=>({data:fs.readFileSync(require('node:path').join(__dirname, '..', 'templates/cart.html'),'utf8')})};
const axios={
 get(){return {data:{items:Object.entries(cart).map(([id,quantity])=>({product:{productId:+id,price:+id,stock:attempts===3?1:20,name:id=='1'?'Apple':'Pear'},quantity,lineTotal:quantity*id})),total:Object.entries(cart).reduce((s,[id,q])=>s+id*q,0)}}},
 delete(url){if(url==='/cart')cart={};else delete cart[url.at(-1)];return axios.get()},
 put(url,{quantity}){cart[url.at(-1)]=quantity;return axios.get()},
 post(url,body){if(url!='/orders'){cart[url.at(-1)]=1;return axios.get()}
 attempts++;
 if(attempts===1)throw {response:{status:500}};
 if(attempts===2){cart[2]=3;throw {response:{status:409}}}
 if(attempts===3)throw {response:{status:422}};
 assert.deepEqual(body,{quantities:{2:3},total:6});cart={};
 return {data:{orderId:78,items:[{productId:2,quantity:3,salesPrice:2,lineTotal:6}],total:6}}}
};
global.document=document;Object.assign(global,{axios,userService,config,productPhoto,templateBuilder});
for(const f of ['lib/mustache','services/shoppingcart-service'])vm.runInThisContext(fs.readFileSync(require('node:path').join(__dirname, '..', 'js/'+f+'.js'),'utf8'));
const c=new ShoppingCartService();
function check(...words){for(let w of words)assert(page.innerHTML.includes(w),w+' missing '+page.innerHTML);assert(!page.innerHTML.includes('{{'))}
(async()=>{
 await c.loadCartPage();check('Apple','Pear','Remove','Checkout','$4.00');assert.equal(count.textContent,3);
 await c.change(1,1);await c.remove(1);check('Pear','$2.00');assert(!page.innerHTML.includes('Apple'));
 c.render('review');check('Confirm checkout','Back to cart');c.render();assert.equal(attempts,0);
 for(let i=0;i<4;i++){c.render('review');await Promise.all([c.checkout(),c.checkout()]);await c.pending;if(i===2)check('Only 1 available','Pear');if(i<2)check('Your cart','Pear')}
 check('Order confirmed','#78','Pear','$6.00');assert.equal(count.textContent,0);assert.equal(attempts,4);
 await c.loadCartPage();check('Your cart is empty');assert(!page.innerHTML.includes('Checkout'));
 await c.addToCart(1);await c.change(1,0);check('Your cart is empty');await c.addToCart(2);await c.clearCart();check('Your cart is empty');
 assert.equal(errors.length,3);console.log('PASS',errors)
})()
