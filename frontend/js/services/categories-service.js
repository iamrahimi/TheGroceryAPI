let categoryService;

class CategoryService {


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
