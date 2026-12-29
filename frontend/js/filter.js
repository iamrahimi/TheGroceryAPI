


function loadCategories(categories)
{
    const select = document.getElementById('category-select');

    if (!select) return;
    categories.forEach(c => {
        const option = document.createElement('option');
        option.setAttribute('value', c.categoryId);
        option.innerText = c.name;
        select.appendChild(option);
    });
    select.value = productService.filter.cat || '0';
    drawCategories(categories);
}

document.addEventListener('DOMContentLoaded', () => {
})
