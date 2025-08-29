
function setTextContentById(id){
    document.getElementById(id).textContent = chrome.i18n.getMessage(id);
}

function init_locales() {
    const settingIdList = [
        "Zhuye",
        "Peizhi",
		"settingClearCache",
		"settingClearLocalStorage",
		"settingGlobalFloatingWindow",
		"settingDarkMode",
		"settingAutoTimeout",
		"settingWebhook",
		"settingWebhookUrl",
		"settingWebhookMethod",
		"settingWebhookArg",
		"settingWebhookHeaders",
		"settingDomainAllowList",
		"settingSafe"
    ];

    for (const id of settingIdList) {
    	try{
    		setTextContentById(id)
    	}catch{
    		console.log(id)
    	}
        
    }

    const settingResetAndSaveList = document.getElementsByClassName("settingResetAndSave");
    for (const settingResetAndSave of settingResetAndSaveList) {
    	settingResetAndSave.textContent = chrome.i18n.getMessage("settingResetAndSave");
    }
    const settingSaveList = document.getElementsByClassName("settingSave");
    for (const settingSave of settingSaveList) {
    	settingSave.textContent = chrome.i18n.getMessage("settingSave");
    }
    document.getElementById("allowlist").placeholder = chrome.i18n.getMessage("settingDomainAllowListTip");
}

init_locales()

document.getElementById("save").onclick=function () {
	let webhook_setting = {};
	webhook_setting['url'] = document.getElementById('url').value;
	webhook_setting['method'] = document.getElementById('method').value;
	webhook_setting['arg'] = document.getElementById('arg').value;
	webhook_setting['headers'] = JSON.parse(document.getElementById('headers').value);
	// console.log(webhook_setting);
	chrome.storage.local.set({"webhook_setting": webhook_setting});
}
document.getElementById("reset").onclick=function () {
	let webhook_setting = {"url":"","arg":"","headers":{}};
	document.getElementById('url').value = "";
	document.getElementById('arg').value = "";
	document.getElementById('headers').value = "{}";
	// console.log(webhook_setting);
	chrome.storage.local.set({"webhook_setting": webhook_setting});
}

document.getElementById("save_allowlist").onclick=function () {
	snsArr = document.getElementById('allowlist').value.split(/[(\r\n)\r\n]+/);
	snsArr.forEach((item, index)=>{
		if(!item){
			snsArr.splice(index,1);
		}
	})
	// console.log(snsArr)
	chrome.storage.local.set({"allowlist": snsArr});
}
document.getElementById("reset_allowlist").onclick=function () {
	document.getElementById('allowlist').value = "";
	chrome.storage.local.set({"allowlist": []});
}

document.getElementById("settingClearLocalStorage").onclick=function () {
	chrome.storage.local.clear();
	console.log(chrome.i18n.getMessage("settingClearComplete"));
	alert(chrome.i18n.getMessage("settingClearComplete"));
}

document.getElementById("global_float").onclick=function () {
	// var webhook_setting = {};
	chrome.storage.local.get(["global_float"], function(settings){
		// console.log(settings);
		chrome.storage.local.set({"global_float": settings["global_float"]==true ? false : true});
		document.getElementById('global_float').textContent = settings["global_float"]==true ? chrome.i18n.getMessage("settingClosed") : chrome.i18n.getMessage("settingOpened");
	});
	// console.log(webhook_setting);
}

document.getElementById("fetch_timeout").onclick=function () {
	// var webhook_setting = {};
	chrome.storage.local.get(["fetch_timeout"], function(settings){
		// console.log(settings);
		chrome.storage.local.set({"fetch_timeout": settings["fetch_timeout"]==true ? false : true});
		document.getElementById('fetch_timeout').textContent = settings["fetch_timeout"]==true ? chrome.i18n.getMessage("settingClosed") : chrome.i18n.getMessage("settingOpened");
	});
	// console.log(webhook_setting);
}

document.getElementById("dark_mode").onclick=function () {
	chrome.storage.local.get(["darkMode"], function(settings){
		let darkMode = settings.darkMode;
		chrome.storage.local.set({"darkMode": !darkMode});
		document.getElementById('dark_mode').textContent = !darkMode ? chrome.i18n.getMessage("settingOpened") : chrome.i18n.getMessage("settingClosed");
		if (!darkMode) {
			document.body.classList.add("dark-mode");
		} else {
			document.body.classList.remove("dark-mode");
		}
	});
}

document.getElementById("settingSafeMode").onclick=function () {
	// var webhook_setting = {};
	chrome.storage.local.get(["settingSafeMode"], function(settings){
		// console.log(settings);
		chrome.storage.local.set({"settingSafeMode": settings["settingSafeMode"]==true ? false : true});
		document.getElementById('settingSafeMode').textContent = settings["settingSafeMode"]==true ? chrome.i18n.getMessage("settingClosed") : chrome.i18n.getMessage("settingOpened");
	});
}


chrome.storage.local.get(["webhook_setting"], function(settings){
	// console.log(settings);
	if(!settings || settings == {} || !settings["webhook_setting"] ){
        console.log('获取webhook_setting失败');
        return;
    }
	document.getElementById('url').value = settings["webhook_setting"]['url'];
	document.getElementById('method').value = settings["webhook_setting"]['method'];
	document.getElementById('arg').value = settings["webhook_setting"]['arg'];
	document.getElementById('headers').value = JSON.stringify(settings["webhook_setting"]['headers']);
});
chrome.storage.local.get(["global_float"], function(settings){
	document.getElementById('global_float').textContent = settings["global_float"]==true ? chrome.i18n.getMessage("settingOpened") : chrome.i18n.getMessage("settingClosed");
});
chrome.storage.local.get(["fetch_timeout"], function(settings){
	document.getElementById('fetch_timeout').textContent = settings["fetch_timeout"]==true ? chrome.i18n.getMessage("settingOpened") : chrome.i18n.getMessage("settingClosed");
});

chrome.storage.local.get(["darkMode"], function(settings){
	let darkMode = settings.darkMode;
	document.getElementById('dark_mode').textContent = darkMode ? chrome.i18n.getMessage("settingOpened") : chrome.i18n.getMessage("settingClosed");
	if (darkMode) {
		document.body.classList.add("dark-mode");
	} else {
		document.body.classList.remove("dark-mode");
	}
});

chrome.storage.local.get(["settingSafeMode"], function(settings){
	document.getElementById('settingSafeMode').textContent = settings["settingSafeMode"]==true ? chrome.i18n.getMessage("settingOpened") : chrome.i18n.getMessage("settingClosed");
	if(settings["settingSafeMode"]==null){
		chrome.storage.local.set({"settingSafeMode": true});
		document.getElementById('settingSafeMode').textContent = chrome.i18n.getMessage("settingOpened");
	}
});
chrome.storage.local.get(["allowlist"], function(allowlist){
	if(allowlist && allowlist["allowlist"]){
		document.getElementById('allowlist').textContent = allowlist["allowlist"].join('\n');
	}
});

const defaultLayout = {
    leftColumn: [
        { id: "ip", name: "IP", priority: 1 },
        { id: "ip_port", name: "IP_PORT", priority: 2 },
        { id: "domain", name: "Domain", priority: 3 },
        { id: "mail", name: "Mail", priority: 4 },
        { id: "mobile", name: "Mobile", priority: 5 },
        { id: "sfz", name: "SFZ", priority: 6 },
    ],
    rightColumn: [
        { id: "path", name: "Path", priority: 1 },
        { id: "incomplete_path", name: "Incomplete Path", priority: 2 },
        { id: "url", name: "URL", priority: 3 },
        { id: "static", name: "Static URL", priority: 4 },
        { id: "jwt", name: "JWT", priority: 5 },
        { id: "algorithm", name: "Algorithm", priority: 6 },
        { id: "secret", name: "Secret", priority: 7 },
    ],
};

let currentDraggedItem = null;

function renderLayout(layout) {
    const leftContainer = document.getElementById('left-layout-items');
    const rightContainer = document.getElementById('right-layout-items');

    leftContainer.innerHTML = '';
    rightContainer.innerHTML = '';

    layout.leftColumn.forEach(item => {
        leftContainer.appendChild(createLayoutItem(item));
    });

    layout.rightColumn.forEach(item => {
        rightContainer.appendChild(createLayoutItem(item));
    });
}

function createLayoutItem(item) {
    const itemElement = document.createElement('div');
    itemElement.className = 'layout-item';
    itemElement.dataset.id = item.id;
    itemElement.draggable = true;

    const handle = document.createElement('span');
    handle.className = 'drag-handle';
    handle.textContent = '☰';

    const name = document.createElement('span');
    name.className = 'item-name';
    name.textContent = item.name;

    itemElement.appendChild(handle);
    itemElement.appendChild(name);

    itemElement.addEventListener('dragstart', handleDragStart);
    itemElement.addEventListener('dragend', handleDragEnd);

    return itemElement;
}

function handleDragStart(e) {
    currentDraggedItem = this;
    this.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', this.innerHTML);
}

function handleDragEnd(e) {
    this.classList.remove('dragging');
    document.querySelectorAll('.layout-drop-zone').forEach(zone => {
        zone.classList.remove('layout-drop-zone');
    });
}

function setupDragAndDrop() {
    const containers = document.querySelectorAll('.layout-items');
    containers.forEach(container => {
        container.addEventListener('dragover', handleDragOver);
        container.addEventListener('dragenter', handleDragEnter);
        container.addEventListener('dragleave', handleDragLeave);
        container.addEventListener('drop', handleDrop);
    });
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    return false;
}

function handleDragEnter(e) {
    this.classList.add('layout-drop-zone');
}

function handleDragLeave(e) {
    this.classList.remove('layout-drop-zone');
}

function handleDrop(e) {
    e.stopPropagation();
    if (currentDraggedItem !== this) {
        this.appendChild(currentDraggedItem);
    }
    this.classList.remove('layout-drop-zone');
    return false;
}

function saveLayout() {
    const leftItems = Array.from(document.getElementById('left-layout-items').children);
    const rightItems = Array.from(document.getElementById('right-layout-items').children);

    const newLayout = {
        leftColumn: leftItems.map((item, index) => ({
            id: item.dataset.id,
            name: item.querySelector('.item-name').textContent,
            priority: index + 1,
        })),
        rightColumn: rightItems.map((item, index) => ({
            id: item.dataset.id,
            name: item.querySelector('.item-name').textContent,
            priority: index + 1,
        })),
    };

    chrome.storage.local.set({ 'layout_config': newLayout }, () => {
        alert('Layout saved!');
    });
}

function resetLayout() {
    renderLayout(defaultLayout);
    chrome.storage.local.set({ 'layout_config': defaultLayout }, () => {
        alert('Layout reset to default!');
    });
}

document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get(['layout_config'], (result) => {
        const layout = result.layout_config || defaultLayout;
        renderLayout(layout);
        setupDragAndDrop();
    });

    document.getElementById('save-layout').addEventListener('click', saveLayout);
    document.getElementById('reset-layout').addEventListener('click', resetLayout);
});
