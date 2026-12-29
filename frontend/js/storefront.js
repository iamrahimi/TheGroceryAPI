Mustache.escape = value => String(value ?? "").replace(/[&<>"'{}]/g, c => "&#" + c.charCodeAt(0) + ";");
const paths = {
  truck:'M2 17V5h12v12H8m-6 0h2m10-9h5l3 5v4h-2m-6 0h2 M8 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0M20 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  search:'M17 10A7 7 0 1 1 3 10a7 7 0 1 1 14 0m-2 5 6 6',
  user:'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2c0-7 16-7 16 0v2',
  heart:'M12 21 3.6 12C-2 5 7 0 12 6c5-6 14-1 8.4 6Z',
  cart:'M2 3h3l3 12h11l3-9H6M10 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0M20 20a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
  leaf:'M5 18C0 4 14 6 21 2q1 22-16 16ZM2 22 15 10',
  arrow:'M3 12h18m-7-7 7 7-7 7',right:'m9 6 6 6-6 6',
  plus:'M4 12h16M12 4v16',close:'M5 5l14 14M5 19 19 5',
  filter:'M3 7h5m4 0h9M3 17h9m4 0h5M12 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m4 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0'
};
const icon = key => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;

const field = id => document.getElementById(id);
let onlySaved = false;
const savedItems = new Set(JSON.parse(localStorage.getItem('grocery-saved') || '[]'));
function fillIcons(root) {
    root.querySelectorAll('[data-icon]').forEach(el => el.innerHTML = icon(el.dataset.icon));
}
function stockPhoto(name) {
    const patterns = [/avocado/,/strawberr/,/banana/,/tomato/,/croissant/,/milk|egg/,/salmon/,/broccoli/,/fruit/,/vegetable|produce/,/bread|bakery/,/dairy|cheese/,/meat|fish|seafood/,/juice|drink|beverage/,/onion/,/rice|pantry/];
    const i = patterns.findIndex(pattern => pattern.test(String(name).toLowerCase()));
    return i < 0 ? 'images/courier.webp' : 'images/products/item-'+i+'.webp';
}
function productPhoto(p) {
    if (!p.imageUrl) return stockPhoto(p.name);
    return /^(https?:\/\/|\/|\.?\/?images\/)/i.test(p.imageUrl) ? p.imageUrl : 'images/products/'+encodeURIComponent(p.imageUrl);
}
function fallbackPhoto(img) {
    img.onerror = null;
    img.src = stockPhoto(img.alt);
}
function openProduct(btn) {
    const img = btn.querySelector('img');
    showImageDetailForm(img.alt,img.src);
}
function goToProducts() {
    field('products')?.scrollIntoView({behavior:'smooth'});
}
function searchStore() {
    onlySaved=false;
    if(!field('products')) loadHome();
    else {filterCards(); goToProducts();}
}
function saveItem(button) {
    const id = button.closest('article').dataset.id;
    if(savedItems.has(id))savedItems.delete(id);
    else savedItems.add(id);
    localStorage.setItem('grocery-saved',JSON.stringify([...savedItems]));
    filterCards();
}
function toggleSaved() {
    onlySaved=!onlySaved;
    if(field('query'))field('query').value='';
    if(!field('products'))loadHome();
    else {filterCards();goToProducts();}
}
function filterCards() {
    if(!field('products')) return;
    const query=(field('query')?.value||'').trim().toLowerCase();
    const cards=document.querySelectorAll('article.product');
    let count=0;
    cards.forEach(card=>{
        const saved=savedItems.has(card.dataset.id);
        card.querySelector('.like').setAttribute('aria-pressed',saved);
        card.hidden=(onlySaved&&!saved)||!(card.dataset.name+' '+card.dataset.description).toLowerCase().includes(query);
        if(!card.hidden)count++;
    });
    field('empty').hidden=count>0;
    field('title').textContent=onlySaved?'My Items':query?'Search Results':'Featured Products';
}
function drawCategories(categories) {
    const box=field('categories');
    box.innerHTML='';
    categories.forEach((c,i)=>{
        const button=document.createElement('button');
        const img=document.createElement('img');
        img.alt='';
        img.src=stockPhoto(c.name);
        if(img.src.endsWith('courier.webp'))img.src='images/products/item-'+[12,10,6,9,11,8,13,15][i%8]+'.webp';
        button.dataset.category=c.categoryId;
        button.append(img,document.createTextNode(c.name));
        button.onclick=()=>{
            field('category-select').value=c.categoryId;
            onlySaved=false;
            field('query').value='';
            setCategory(field('category-select'));
            goToProducts();
        };
        box.append(button);
    });
    field('all').hidden=categories.length<=5;
    markCategory();
}
function expandCategories() {
    const expanded=field('categories').classList.toggle('expanded');
    field('all').textContent=expanded?'Show Less ‹':'View All ›';
}
function markCategory(){
    document.querySelectorAll('[data-category]').forEach(b=>b.classList.toggle('active',b.dataset.category===field('category-select').value));
}
function toggleFilters(){field('filters').hidden=!field('filters').hidden;}
function syncFilters(){
    const f=productService.filter;
    for(const [key,value] of [['min-price',f.minPrice||0],['max-price',f.maxPrice||200]]){
        field(key).value=value;
        field(key+'-display').textContent=value;
    }
    field('subcategory-select').value=f.subCategory||'';
}
function resetStore(){
    onlySaved=false;
    field('query').value='';
    productService.clearCategoryFilter();
    productService.clearSubcategoryFilter();
    productService.clearMinPriceFilter();
    productService.clearMaxPriceFilter();
    field('category-select').value='0';
    markCategory();
    syncFilters();
    productService.search();
}
function previewProducts(f) {
    return filePreview.products.filter(p=>(!f.cat||f.cat==p.categoryId)&&(!f.minPrice||p.price>=+f.minPrice)&&(!f.maxPrice||p.price<=+f.maxPrice)&&(!f.subCategory||p.subCategory===f.subCategory));
}
document.addEventListener('keydown',e=>{
    if(e.key==='Escape')hideModalForm();
    if(e.key==='Enter'&&field('password'))login();
});
