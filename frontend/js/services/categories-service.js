let categoryService;

class CategoryService {


    async saveCategory(id, name, description) {
        if (!userService.isAdmin()) throw new Error('Administrator required');
        const category = {name: name.trim(), description: description.trim()};
        if (!category.name || category.name.length > 100) throw new RangeError('Invalid category name');
        const url = config.baseUrl + '/categories';
        const response = id == null
            ? await axios.post(url, category)
            : await axios.put(url + '/' + id, category);
        return response.data;
    }

    getAllCategories(callback)
    {
        if (window.filePreview) return callback(filePreview.categories);
        const url = `${config.baseUrl}/categories`;

        return axios.get(url)
            .then(response => {
                this.categories = response.data;
                callback(response.data);
            })
            .catch(error => {

                const data = {
                    error: "Loading categories failed."
                };

                templateBuilder.append("error", data, "errors")
            });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    categoryService = new CategoryService();
});
