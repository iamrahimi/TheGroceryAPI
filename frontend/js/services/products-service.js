let productService;

class ProductService {

    photos = [];


    filter = {
        cat: undefined,
        minPrice: undefined,
        maxPrice: undefined,
        subCategory: undefined,
        queryString: () => {
            let qs = "";
            if(this.filter.cat){ qs = `cat=${this.filter.cat}`; }
            if(this.filter.minPrice)
            {
                const minP = `minPrice=${this.filter.minPrice}`;
                if(qs.length>0) {   qs += `&${minP}`; }
                else { qs = minP; }
            }
            if(this.filter.maxPrice)
            {
                const maxP = `maxPrice=${this.filter.maxPrice}`;
                if(qs.length>0) {   qs += `&${maxP}`; }
                else { qs = maxP; }
            }
            if(this.filter.subCategory)
            {
                const sub = `subCategory=${this.filter.subCategory}`;
                if(qs.length>0) {   qs += `&${sub}`; }
                else { qs = sub; }
            }

            return qs.length > 0 ? `?${qs}` : "";
        }
    }

    addCategoryFilter(cat)
    {
        if(cat == 0) this.clearCategoryFilter();
        else this.filter.cat = cat;
    }
    addMinPriceFilter(price)
    {
        if(price == 0 || price == "") this.clearMinPriceFilter();
        else this.filter.minPrice = price;
    }
    addMaxPriceFilter(price)
    {
        if(price == 0 || price == "") this.clearMaxPriceFilter();
        else this.filter.maxPrice = price;
    }
    addSubcategoryFilter(subCategory)
    {
        if(subCategory == "") this.clearSubcategoryFilter();
        else this.filter.subCategory = subCategory;
    }

    clearCategoryFilter()
    {
        this.filter.cat = undefined;
    }
    clearMinPriceFilter()
    {
        this.filter.minPrice = undefined;
    }
    clearMaxPriceFilter()
    {
        this.filter.maxPrice = undefined;
    }
    clearSubcategoryFilter()
    {
        this.filter.subCategory = undefined;
    }

    search()
    {
        const url = `${config.baseUrl}/products${this.filter.queryString()}`;

        const requestNumber = this.requestNumber = (this.requestNumber || 0) + 1;
        const request = window.filePreview ? Promise.resolve({data: previewProducts(this.filter)}) : axios.get(url);
        request.then(response => {
            if (requestNumber !== this.requestNumber) return;
            const products = response.data.map(p => ({
                ...p, description:p.description||"", subCategory:p.subCategory||p.subcategory||"", photoSrc: productPhoto(p), displayPrice: Number(p.price).toFixed(2)
            }));
            templateBuilder.build('product', {products}, 'content', () => {
                this.enableButtons();
                filterCards();
            });
        })
            .catch(error => {

                const data = {
                    error: "Searching products failed."
                };

                if (document.querySelector("#content.content")) document.getElementById("content").textContent = "Products unavailable. Check your Grocery API connection.";
                templateBuilder.append("error", data, "errors")
            });
    }

    enableButtons()
    {
        document.querySelectorAll('.add-button button').forEach(button => {
            button.title = userService.isLoggedIn() ? 'Add to cart' : 'Sign in to add to cart';
        });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    productService = new ProductService();

});
