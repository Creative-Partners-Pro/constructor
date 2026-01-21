// js/editor.js
document.addEventListener('DOMContentLoaded', () => {

    // Main initialization function for the GrapesJS editor
    const editor = grapesjs.init({
        container: '#gjs',
        fromElement: false, // We will load the template via AJAX
        height: '100%',
        width: 'auto',
        storageManager: false, // Disable default storage

        // Define plugins
        plugins: ['export-command'],
        pluginsOpts: {
            'export-command': { /* options */ }
        },

        // Configure the Asset Manager to allow uploads
        assetManager: {
            // Upload endpoint, placeholder for now
            upload: 'https://httpbin.org/post',
            assets: [
                'img/event-poster.jpg',
                'img/artist.jpg',
                'img/organizer.jpg',
                'img/location.jpg',
                'img/menu-item-1.jpg',
                'img/menu-item-2.jpg'
            ],
            // More asset manager configuration will be added here
        },

        // Configure where to render the Block Manager
        blockManager: {
            appendTo: '#blocks-container',
            blocks: [
                // Custom blocks will be defined here
                {
                    id: 'participant-card',
                    label: 'Participant Card',
                    category: 'SMM Hub Components',
                    className: 'gjs-block-section fa fa-user',
                    content: `<div class="participant-card">
                                <img src="img/artist.jpg" alt="Participant Photo">
                                <h3>Participant Name</h3>
                                <div class="smm-links">
                                    <a href="#" class="social-link"><img src="img/instagram.svg"></a>
                                    <a href="#" class="social-link"><img src="img/telegram.svg"></a>
                                </div>
                            </div>`,
                },
                {
                    id: 'menu-item',
                    label: 'Menu Item',
                    category: 'SMM Hub Components',
                    className: 'gjs-block-section fa fa-cutlery',
                    content: `<div class="menu-item">
                                <img src="img/menu-item-1.jpg" alt="Dish Photo">
                                <div class="menu-item-info">
                                    <h4>Dish Name</h4>
                                    <p>Description of the dish.</p>
                                    <span class="price">1000 RUB</span>
                                </div>
                            </div>`,
                },
                {
                    id: 'smm-button',
                    label: 'SMM Button',
                    category: 'SMM Hub Components',
                    className: 'gjs-block-section fa fa-share-alt',
                    content: '<a href="#" class="smm-button">Follow Us</a>'
                }
            ]
        },

        // Style Manager with Glassmorphism properties
        styleManager: {
            sectors: [{
                name: 'Glassmorphism Effect',
                open: true,
                buildProps: ['background-color', 'backdrop-filter', 'border', 'border-radius', 'box-shadow'],
                properties: [
                    { name: 'Backdrop Blur', property: 'backdrop-filter', type: 'text', defaults: 'blur(15px)', label: 'Backdrop Blur (e.g., blur(10px))' },
                    { name: 'Background & Opacity', property: 'background-color', type: 'color', defaults: 'rgba(255, 255, 255, 0.15)' },
                    { name: 'Border Color & Opacity', property: 'border-color', type: 'color', defaults: 'rgba(255, 255, 255, 0.2)' }
                ]
            }, {
                name: 'Typography',
                open: false,
                buildProps: ['color', 'font-size', 'font-weight', 'text-align'],
            }]
        },

        // Configure Panels (UI buttons)
        panels: {
            defaults: [
                {
                    id: 'views',
                    buttons: [
                        { id: 'open-style-manager', className: 'fa fa-paint-brush', command: 'open-sm', attributes: { title: 'Style Manager' } },
                        { id: 'open-trait-manager', className: 'fa fa-cog', command: 'open-tm', attributes: { title: 'Settings' } },
                        { id: 'open-blocks-manager', active: true, className: 'fa fa-th-large', command: 'open-blocks', attributes: { title: 'Blocks' } },
                    ],
                },
                {
                    id: 'options',
                    buttons: [
                        { id: 'undo', className: 'fa fa-undo', command: 'core:undo' },
                        { id: 'redo', className: 'fa fa-repeat', command: 'core:redo' },
                        { id: 'export-button', className: 'fa fa-download', command: 'export-project', attributes: { title: 'Export Project' } },
                    ],
                },
            ],
        },
    });

    // --- Loading Template & Data ---
    async function loadTemplateAndData() {
        try {
            // 1. Fetch HTML Template
            const templateResponse = await fetch('index.html');
            if (!templateResponse.ok) throw new Error('Failed to fetch template.');
            const templateHtml = await templateResponse.text();

            const parser = new DOMParser();
            const doc = parser.parseFromString(templateHtml, 'text/html');

            // 2. Fetch JSON Data
            const dataResponse = await fetch('data/data.json');
            if (!dataResponse.ok) throw new Error('Failed to fetch data.');
            const data = await dataResponse.json();

            // 3. Populate Template with Data
            // Header
            doc.querySelector('.billboard-header h1').textContent = data.title;
            doc.querySelector('.billboard-header p').textContent = data.description;
            doc.querySelector('.event-poster').src = data.poster_url;

            // Info Hub
            doc.querySelector('.info-hub p').textContent = data.info_hub_details;

            // Participants
            const participantsContainer = doc.querySelector('#participants-container');
            participantsContainer.innerHTML = ''; // Clear existing static content
            data.participants.forEach(p => {
                const links = p.social_links.map(l => `<a href="${l.url}" class="social-link"><img src="img/${l.network}.svg"></a>`).join('');
                participantsContainer.innerHTML += `
                    <div class="participant-card">
                        <img src="${p.photo_url}" alt="${p.name}">
                        <h3>${p.name}</h3>
                        <div class="smm-links">${links}</div>
                    </div>`;
            });

            // Digital Menu
            const menuContainer = doc.querySelector('#menu-container');
            menuContainer.innerHTML = ''; // Clear
            data.digital_menu.kitchen.forEach(item => {
                menuContainer.innerHTML += `
                    <div class="menu-item">
                        <img src="${item.photo_url}" alt="${item.name}">
                        <div class="menu-item-info">
                            <h4>${item.name}</h4>
                            <p>${item.description}</p>
                            <span class="price">${item.price}</span>
                        </div>
                    </div>`;
            });

            // 4. Load the populated HTML into GrapesJS
            const finalHtml = doc.body.innerHTML;
            const styles = Array.from(doc.head.querySelectorAll('link[rel="stylesheet"]')).map(l => l.href);

            editor.setComponents(finalHtml);
            editor.Config.canvas.styles = styles;

        } catch (error) {
            console.error('Error loading template or data:', error);
        }
    }

    // Load the template when the editor is ready
    editor.on('load', loadTemplateAndData);

    // --- Helper function to generate clean JSON from editor content ---
    function generateJsonFromHtml(editor) {
        const wrapper = editor.getWrapper();
        const data = {
            participants: [],
            digital_menu: { kitchen: [], bar: [] },
            smm_integration: []
        };

        // Extract basic info
        data.title = wrapper.find('.billboard-header h1')[0]?.get('content') || '';
        data.description = wrapper.find('.billboard-header p')[0]?.get('content') || '';
        data.poster_url = wrapper.find('.event-poster')[0]?.get('src') || '';
        data.info_hub_details = wrapper.find('.info-hub p')[0]?.get('content') || '';

        // Extract Participants
        wrapper.find('.participant-card').forEach(card => {
            const participant = {
                name: card.find('h3')[0]?.get('content') || '',
                photo_url: card.find('img')[0]?.get('src') || '',
                social_links: []
            };
            card.find('.social-link').forEach(link => {
                const network = link.find('img')[0]?.get('src').split('/').pop().split('.')[0] || '';
                participant.social_links.push({
                    network: network,
                    url: link.get('href') || '#'
                });
            });
            data.participants.push(participant);
        });

        // Extract Menu Items
        wrapper.find('.menu-item').forEach(item => {
            const menuItem = {
                name: item.find('h4')[0]?.get('content') || '',
                description: item.find('p')[0]?.get('content') || '',
                price: item.find('.price')[0]?.get('content') || '',
                photo_url: item.find('img')[0]?.get('src') || ''
            };
            // This is a simplification; we'll add all to kitchen for now.
            data.digital_menu.kitchen.push(menuItem);
        });

        return data;
    }

    // --- Export Functionality ---
    grapesjs.plugins.add('export-command', (editor, opts) => {
        editor.Commands.add('export-project', {
            run: async (editor, sender) => {
                sender && sender.set('active', false);

                const zip = new JSZip();
                let html = editor.getHtml();
                const css = editor.getCss();

                // --- Image Export Logic ---
                const imageUrls = new Set();
                const canvasDoc = editor.Canvas.getDocument();
                canvasDoc.querySelectorAll('img').forEach(img => {
                    if (img.src && !img.src.startsWith('data:')) {
                        imageUrls.add(img.src);
                    }
                });

                const fetchPromises = [];
                const pathReplacementMap = {};
                for (const src of imageUrls) {
                    // Use a simple and safe filename
                    const filename = src.split('/').pop().split('?')[0];
                    pathReplacementMap[src] = `img/${filename}`;

                    const promise = fetch(src)
                        .then(response => {
                            if (!response.ok) throw new Error(`Failed to fetch ${src}`);
                            return response.blob();
                        })
                        .then(blob => zip.folder("img").file(filename, blob))
                        .catch(err => console.error(err));
                    fetchPromises.push(promise);
                }
                await Promise.all(fetchPromises);

                // Replace all occurrences of image URLs in the HTML
                for (const originalSrc in pathReplacementMap) {
                    const newSrc = pathReplacementMap[originalSrc];
                    // Use a global regex to replace all instances
                    html = html.replace(new RegExp(originalSrc.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), newSrc);
                }

                // --- Final HTML and File Generation ---
                const finalHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SMM Hub Billboard</title>
    <link rel="stylesheet" href="css/style.css">
</head>
<body>
    ${html}
    <script src="js/billboard.js"></script>
</body>
</html>`;

                zip.file("index.html", finalHtml);
                zip.folder("css").file("style.css", css);

                // --- JSON Data Export ---
                const jsonData = generateJsonFromHtml(editor);
                zip.folder("data").file("data.json", JSON.stringify(jsonData, null, 2));

                zip.generateAsync({ type: "blob" })
                    .then(content => saveAs(content, "smm-hub-project.zip"));
            }
        });
    });
});
