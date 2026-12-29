let templateBuilder = {};

class TemplateBuilder
{
    fetchTemplate(name)
    {
        if (window.filePreview) return Promise.resolve({data: filePreview.templates[name]});
        return axios.get(`templates/${name}.html`);
    }

    build(templateName, value, target, callback)
    {
        this.fetchTemplate(templateName)
            .then(response => {
                try
                {
                    const template = response.data;
                    const html = Mustache.render(template, value);
                    const root = document.getElementById(target);
                    if (!root || (target==='content' && !root.classList.contains('content'))) return;
                    root.innerHTML = html;
                    fillIcons(root);
                    if(target==='header-user' && typeof cartService !== 'undefined') cartService.updateCartDisplay();

                    if(callback) callback();
                }
                catch(e)
                {
                    console.log(e);
                }
            })
    }

    clear(target)
    {
        document.getElementById(target).innerHTML = "";
    }

    append(templateName, value, target)
    {
        this.fetchTemplate(templateName)
             .then(response => {
                 try
                 {
                     const template = response.data;
                     const html = Mustache.render(template, value);

                     const element = this.createElementFromHTML(html);
                     const parent = document.getElementById(target);
                     parent.appendChild(element);

                     if(target == "errors")
                     {
                         setTimeout(() => {
                             element.remove();
                         }, 3000);
                     }
                 }
                 catch(e)
                 {
                     console.log(e);
                 }
             })
    }

    createElementFromHTML(htmlString)
    {
        const div = document.createElement('div');
        div.innerHTML = htmlString.trim();

        // Change this to div.childNodes to support multiple top-level nodes.
        return div.firstChild;
    }

}

document.addEventListener('DOMContentLoaded', () => {
    templateBuilder = new TemplateBuilder();
});
