// @Date    : 2020-09-12 16:26:48
// @Author  : residuallaugh

function setTextContentById(id, messageId) {
    document.getElementById(id).textContent = chrome.i18n.getMessage(messageId);
}

const defaultLayout = {
    leftColumn: [
        { id: "ip", name: "IP" },
        { id: "ip_port", name: "IP_PORT" },
        { id: "domain", name: "Domain" },
        { id: "mail", name: "Mail" },
        { id: "mobile", name: "Mobile" },
        { id: "sfz", name: "SFZ" },
        { id: "jwt", name: "JWT" },
        { id: "algorithm", name: "Algorithm" },
        { id: "secret", name: "Secret" },
    ],
    rightColumn: [
        { id: "path", name: "Path" },
        { id: "incomplete_path", name: "Incomplete Path" },
        { id: "url", name: "URL" },
        { id: "static", name: "Static URL" },
    ],
};

let currentLayout = defaultLayout;

function renderLayout(layout) {
    const leftContainer = document.getElementById('left-column');
    const rightContainer = document.getElementById('right-column');

    leftContainer.innerHTML = '';
    rightContainer.innerHTML = '';

    layout.leftColumn.forEach(item => {
        leftContainer.appendChild(createPopupItem(item));
    });

    layout.rightColumn.forEach(item => {
        rightContainer.appendChild(createPopupItem(item));
    });

    init_locales();
    init_copy();
}

function createPopupItem(item) {
    const section = document.createElement('div');

    const titleDiv = document.createElement('div');
    titleDiv.className = 'findsomething_title';
    titleDiv.id = `popup${item.id.charAt(0).toUpperCase() + item.id.slice(1)}`;
    titleDiv.textContent = item.name;

    const copyButton = document.createElement('button');
    copyButton.type = 'button';
    copyButton.className = 'copy';
    copyButton.name = item.id;
    copyButton.textContent = 'Copy';

    if (item.id === 'path') {
        const copyUrlButton = document.createElement('button');
        copyUrlButton.id = 'popupCopyurl';
        copyUrlButton.className = 'copy';
        copyUrlButton.name = 'path';
        copyUrlButton.textContent = 'Copy URL';
        titleDiv.appendChild(copyUrlButton);
    }

    titleDiv.appendChild(copyButton);

    const content = document.createElement('p');
    content.id = item.id;
    content.textContent = '🈚️';

    if (['ip', 'domain', 'jwt'].includes(item.id)) {
        content.style.wordBreak = 'break-word';
    }

    section.appendChild(titleDiv);
    section.appendChild(content);

    return section;
}

function init_locales() {
    setTextContentById("Zhuye", "Zhuye");
    setTextContentById("Peizhi", "Peizhi");

    const idMap = {
        "ip": "popupIp",
        "ip_port": "popupIpPort",
        "domain": "popupDomain",
        "sfz": "popupSfz",
        "mobile": "popupMobile",
        "mail": "popupMail",
        "jwt": "popupJwt",
        "algorithm": "popupAlgorithm",
        "secret": "popupSecret",
        "path": "popupPath",
        "incomplete_path": "popupIncompletePath",
        "url": "popupUrl",
        "static": "popupStaticPath",
    };

    const layoutItems = document.querySelectorAll('.findsomething_title');
    layoutItems.forEach(item => {
        const id = item.id.replace('popup', '').toLowerCase();
        const messageId = idMap[id];
        if (messageId) {
            item.firstChild.textContent = chrome.i18n.getMessage(messageId);
        }
    });
}

function init_copy() {
    var elements = document.getElementsByClassName("copy");
    if (elements) {
        for (var i = 0, len = elements.length | 0; i < len; i = i + 1 | 0) {
            elements[i].textContent = chrome.i18n.getMessage("popupCopy");
            let ele_name = elements[i].name;
            let ele_id = elements[i].id;
            if (ele_id == "popupCopyurl") {
                elements[i].textContent = chrome.i18n.getMessage("popupCopyurl");
            }
            elements[i].onclick = function () {
                var inp = document.createElement('textarea');
                document.body.appendChild(inp)
                var copytext = document.getElementById(ele_name).textContent;
                if (ele_id == "popupCopyurl") {
                    Promise.all([getCurrentTab().then(function x(tab) {
                        if (tab == undefined) {
                            alert(chrome.i18n.getMessage("popupTipClickBeforeCopy"))
                            return;
                        }
                        var url = new URL(tab.url)
                        var path_list = copytext.split('\n')
                        copytext = ""
                        for (var i = path_list.length - 1; i >= 0; i--) {
                            if (path_list[i][0] == '.') {
                                copytext += url.origin + '/' + path_list[i] + '\n';
                            } else {
                                copytext += url.origin + path_list[i] + '\n';
                            }
                        }
                        inp.value = copytext.slice(0, -1);
                        inp.select();
                        document.execCommand('copy', false);
                    })]).then(res => inp.remove())
                    return;
                }
                inp.value = copytext;
                inp.select();
                document.execCommand('copy', false);
                inp.remove();
            }
        }
    }
};

async function getCurrentTab() {
    let queryOptions = { active: true, lastFocusedWindow: true };
    let [tab] = await chrome.tabs.query(queryOptions);
    return tab;
}

function show_info(result_data) {
    const allItems = [...currentLayout.leftColumn, ...currentLayout.rightColumn];
    for (const item of allItems) {
        const key = item.id;
        if (result_data[key]) {
            let container = document.getElementById(key);
            if (container) {
                while (container.firstChild) {
                    container.removeChild(container.firstChild);
                }
                container.style.whiteSpace = "pre";
                for (var i in result_data[key]) {
                    let tips = document.createElement("div");
                    tips.setAttribute("class", "tips")
                    let link = document.createElement("a");
                    let source = result_data['source'][result_data[key][i]];
                    if (source) {
                        link.setAttribute("href", source);
                        link.setAttribute("title", source);
                    }
                    link.appendChild(tips);
                    let span = document.createElement("span");
                    span.textContent = result_data[key][i] + '\n';
                    processCollapsibleElements(span);
                    container.appendChild(link);
                    container.appendChild(span);
                }
            }
        }
    }
}

function processCollapsibleElements(element) {
    if (!element || element.dataset.collapsibleSetup === "true") return;

    const content = element.textContent || "";
    if (!content.trim() || content.length < 40) {
        element.dataset.collapsibleSetup = "true";
        return;
    }

    let shouldCollapse = false;
    if (content.length >= 200) {
        shouldCollapse = true;
    } else {
        const lineCount = (content.match(/\n/g) || []).length + 1;
        if (lineCount > 2) {
            shouldCollapse = true;
        } else if (content.length > 100) {
            const wrappedLineCount = Math.ceil(content.length / 50);
            if (wrappedLineCount > 2) {
                shouldCollapse = true;
            }
        }
    }

    if (shouldCollapse) {
        element.classList.add("collapsible", "collapsed");

        const expandHintText = chrome.i18n.getMessage("popupClickToExpand") || "Click to expand";
        const collapseHintText = chrome.i18n.getMessage("popupClickToCollapse") || "Click to collapse";

        const expandHint = document.createElement("span");
        expandHint.className = "expand-hint";
        expandHint.textContent = ` ▼ [${expandHintText}]`;

        const collapseHint = document.createElement("span");
        collapseHint.className = "collapse-hint";
        collapseHint.textContent = ` ▲ [${collapseHintText}]`;
        collapseHint.style.display = "none";

        element.appendChild(expandHint);
        element.appendChild(collapseHint);
    }

    element.dataset.collapsibleSetup = "true";
}

document.addEventListener("click", (event) => {
    let target = event.target;

    if (target.tagName !== "SPAN" && !target.classList.contains("collapsible")) {
        target = event.target.closest("span.collapsible");
    }

    if (!target || !target.classList.contains("collapsible")) {
        return;
    }

    if (event.target.classList.contains("expand-hint") || event.target.classList.contains("collapse-hint")) {
        return;
    }

    event.stopPropagation();
    event.preventDefault();

    const isExpanded = target.classList.contains("expanded");
    const expandHint = target.querySelector(".expand-hint");
    const collapseHint = target.querySelector(".collapse-hint");

    if (isExpanded) {
        target.classList.remove("expanded");
        target.classList.add("collapsed");
        if (expandHint) expandHint.style.display = "inline";
        if (collapseHint) collapseHint.style.display = "none";
    } else {
        target.classList.remove("collapsed");
        target.classList.add("expanded");
        if (expandHint) expandHint.style.display = "none";
        if (collapseHint) collapseHint.style.display = "inline";
    }
});

document.addEventListener('DOMContentLoaded', () => {
    chrome.storage.local.get(['layout_config'], (result) => {
        if (result.layout_config) {
            currentLayout = result.layout_config;
        }
        renderLayout(currentLayout);
    });
});

getCurrentTab().then(function get_info(tab) {
    if (!tab) return;
    chrome.storage.local.get(["findsomething_result_" + tab.url], function (result_data) {
        if (!result_data) {
            return;
        }
        result_data = result_data["findsomething_result_" + tab.url]
        if (!result_data) {
            return;
        }
        show_info(result_data);
        if (result_data.donetasklist) {
            if (result_data['done'] != 'done') {
                document.getElementById('taskstatus').textContent = chrome.i18n.getMessage("popupProcessing") + result_data['donetasklist'].length + "/" + result_data['tasklist'].length;
            } else {
                document.getElementById('taskstatus').textContent = chrome.i18n.getMessage("popupComplete") + result_data['donetasklist'].length + "/" + result_data['tasklist'].length;
            }
        } else {
            document.getElementById('taskstatus').textContent = chrome.i18n.getMessage("popupProcessing");
        }
        return;
    });
});

chrome.storage.onChanged.addListener(function (changes, namespace) {
    getCurrentTab().then(function get_info(tab) {
        if (!tab) return;
        for (let [key, { oldValue, newValue }] of Object.entries(changes)) {
            if (key == "findsomething_result_" + tab.url) {
                const result_data = newValue;
                show_info(result_data);
                if (result_data.donetasklist) {
                    if (result_data['done'] != 'done') {
                        document.getElementById('taskstatus').textContent = chrome.i18n.getMessage("popupProcessing") + result_data['donetasklist'].length + "/" + result_data['tasklist'].length;
                    } else {
                        document.getElementById('taskstatus').textContent = chrome.i18n.getMessage("popupComplete") + result_data['donetasklist'].length + "/" + result_data['tasklist'].length;
                    }
                } else {
                    document.getElementById('taskstatus').textContent = chrome.i18n.getMessage("popupProcessing");
                }
            }
        }
    })
})

chrome.storage.local.get(["darkMode"], function (settings) {
    let darkMode = settings.darkMode;
    if (darkMode) {
        document.body.classList.add("dark-mode");
    } else {
        document.body.classList.remove("dark-mode");
    }
});