/*
     ▄▄██████▄▄
   ▄████████████▄
  ██▄███████████▀
   ▀███▀▀▀███▀▀
*/
// Renders data/cv.json into the about and projects pages.

let cvData = null;

// ---------------------------------------------------------------------------
// Render cv.json content (called again when the language changes)
// ---------------------------------------------------------------------------
function renderCv(data) {
    // Footer contact (all pages)
    const footerContact = document.getElementById('footer-contact');
    if (footerContact && data.contact) {
        const email = getEmail(data.contact.email);
        footerContact.innerHTML = `
            ${email ? `<a href="mailto:${email}" class="btn-pixel">${email}</a>` : ''}
            ${data.contact.github ? `<a href="${data.contact.github}" target="_blank" rel="noopener" class="btn-pixel">GitHub</a>` : ''}
            ${data.contact.linkedin ? `<a href="${data.contact.linkedin}" target="_blank" rel="noopener" class="btn-pixel">LinkedIn</a>` : ''}
        `;
    }

    // About text (about.html)
    const aboutContainer = document.getElementById('about-container');
    if (aboutContainer && data.about) {
        aboutContainer.innerHTML = `<p>${L(data.about)}</p>`;
    }

    // Education + experience tree (about.html)
    const treeRoot = document.getElementById('cyber-tree-root');
    if (treeRoot && data.education && data.experience) {
        const eduList = Array.isArray(data.education) ? data.education : [{ school: data.education, date: '' }];

        const eduHtml = eduList.map(edu => {
            const date = L(edu.date);
            return `<li><div class="tree-node-box">${L(edu.school)}${date ? ` · ${date}` : ''}</div></li>`;
        }).join('');

        const expHtml = data.experience.map(exp => {
            const desc = L(exp.description);
            return `
                <li>
                    <div class="tree-node-box">${L(exp.company)} · ${L(exp.title)}</div>
                    ${desc ? `<ul><li><div class="tree-node-box tree-node-text">${desc}</div></li></ul>` : ''}
                </li>
            `;
        }).join('');

        treeRoot.innerHTML = `
            <li>
                <div class="tree-node-box root-box">${t('about.profile')}</div>
                <ul>
                    <li>
                        <div class="tree-node-box cat-box">${t('about.education')}</div>
                        <ul>${eduHtml}</ul>
                    </li>
                    <li>
                        <div class="tree-node-box cat-box">${t('about.experience')}</div>
                        <ul>${expHtml}</ul>
                    </li>
                </ul>
            </li>
        `;
    }

    // Unlocked items / skills (about.html)
    const itemsContainer = document.getElementById('unlock-grid');
    if (itemsContainer && data.skills) {
        const intro = document.getElementById('unlock-intro');
        if (intro) intro.textContent = t('items.intro');

        itemsContainer.innerHTML = data.skills.map((skill, i) => {
            const item = typeof skill === 'string' ? { name: skill } : skill;
            const type = item.type || 'tool';
            return `
                <li class="unlock-item type-${type}" style="--delay:${i * 50}ms">
                    <div class="unlock-head">
                        <span class="unlock-icon" aria-hidden="true">${ITEM_ICONS[type] || '◆'}</span>
                        <span class="unlock-badge">${t('items.unlocked')}</span>
                    </div>
                    <div class="unlock-name"${langAttr(item.name)}>${L(item.name)}</div>
                    <div class="unlock-type">${t('items.type.' + type)}</div>
                </li>
            `;
        }).join('');
    }

    // Developer store pages (projects.html header)
    const devStores = document.getElementById('developer-stores');
    if (devStores && data.developer) {
        const stores = data.developer.stores || {};
        devStores.innerHTML = `
            <span class="dev-name"><span class="dev-prefix">${t('projects.dev')}</span> <span lang="en">${data.developer.name || ''}</span></span>
            <div class="store-row">${['android', 'ios'].map(p => storeButton(p, stores[p])).join('')}</div>
        `;
    }

    // Project cards (projects.html)
    const projectContainer = document.getElementById('project-container');
    if (projectContainer && data.projects) {
        projectContainer.innerHTML = data.projects.map((project, i) => {
            const titleKey = typeof project.title === 'string' ? project.title : (project.title.en || project.title.tr);
            const tagsHtml = (project.tags || [])
                .map(tag => `<span class="tag"${langAttr(tag)}>${L(tag)}</span>`)
                .join('');

            // Older entries may still have a single "url": treat it as the Android link
            const stores = project.stores || (project.url ? { android: project.url } : null);
            const storesHtml = stores
                ? ['android', 'ios'].filter(p => p in stores).map(p => storeButton(p, stores[p])).join('')
                : '';

            // Privacy policy link (hosted on Google Sites); shown muted until a URL is added
            let privacyHtml = '';
            if ('privacy' in project) {
                privacyHtml = project.privacy
                    ? `<a class="privacy-link" href="${project.privacy}" target="_blank" rel="noopener">${t('projects.privacy')} ↗</a>`
                    : `<span class="privacy-link is-empty" title="${t('store.soon')}">${t('projects.privacy')}</span>`;
            }

            return `
                <article class="project-card detect" style="--delay:${i * 70}ms">
                    <span class="detect-label" lang="en">obj_${String(i + 1).padStart(2, '0')} · ${confidence(titleKey)}</span>
                    ${projectIcon(project, titleKey)}
                    <div class="project-body">
                        <h3 class="project-title"${langAttr(project.title)}>${L(project.title)}</h3>
                        ${tagsHtml ? `<div class="tag-row">${tagsHtml}</div>` : ''}
                        ${storesHtml ? `<div class="store-row">${storesHtml}</div>` : ''}
                        ${privacyHtml}
                    </div>
                </article>
            `;
        }).join('');
    }
}
