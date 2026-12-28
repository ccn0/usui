/* 
    UserScript UI
    -- made by CCN0 -- https://usui.qog.app/ -- https://github.com/ccn0/usui/ --
*/

const USUI = {
    version: "0.034beta",
    popups: [],
    defaultpos: ["0","0"],
    __position__: ["0","0"],
    __layer__: 400,
    popuptheme: "USUI_popup_T_DEFAULT",
    lib: {
        round: (num, digits) => {
            return Number(num.toFixed(digits));
        },
        lerp: (min,max,n)=>{
            return min+n*(max-min);
        },
        __autoAttribute__: (disallowList = [], paramsObj, element) => {
            Object.entries(paramsObj ?? {}).forEach(([key, val]) => {
                if (disallowList.includes(key)) return;
                switch (key) {
                    case "dataset":
                        if (typeof val === "object") {
                            Object.entries(val).forEach(([dKey, dVal]) => {
                                element.dataset[dKey] = String(dVal);
                            });
                        };
                        break;
                    case "listeners":
                        if (typeof val === "object") {
                            Object.entries(val).forEach(([eType, eFunc]) => {
                                element.addEventListener(eType, eFunc);
                            });
                        };
                        break;
                    default:
                        element[key] = val;
                        break;
                };
            });
        },
    },
    spawnCSS: (params = {
        overwrite:false,
        host:"https://usui.qog.app/lib/USUI.css",
    }) => {
        const href = params.host || "https://usui.qog.app/lib/USUI.css";
        if (params.overwrite || !document.querySelector(`link[href="${href}"]`)) {
            const usuiCSS = document.createElement("link");
            usuiCSS.rel = "stylesheet";
            usuiCSS.href = href;
            document.head.appendChild(usuiCSS);
        };
    },
    closeMenu: (menu) => {
        if (typeof menu === "object" && menu instanceof HTMLElement) {
            USUI.popups.forEach(popup => {
                if (popup === menu) popup.remove();
            });
            USUI.popups = USUI.popups.filter(item => item !== menu);
        } else if (typeof menu === "string") {
            USUI.popups.forEach(popup => {
                if (popup.id === menu || popup.classList.contains(menu)) popup.remove();
            });
            USUI.popups = USUI.popups.filter(item => item.id !== menu && !item.classList.contains(menu));
        };
    },
    closeAll: ()=>{
        USUI.popups.forEach(popup => popup.remove());
        USUI.popups = [];
    },
    createDropdown: (params = {
        creator: HTMLElement,
        killers: [],
        buttons: [
            {
                text: "Button",
                title: "Button",
                action: () => {}
            }
        ]
    }) => {
        const dropdownCont = document.createElement("div");
        dropdownCont.classList.add("USUI_dropdown");
        USUI.lib.__autoAttribute__(["buttons","killers","creator"], params, dropdownCont);

        params.buttons?.forEach(button => {
            const btn = document.createElement("button");
            btn.classList.add("USUI_button", "USUI_dropdownbutton");
            btn.textContent = button.text || "";
            if (button.classes) btn.classList.add(...button.classes);

            btn.addEventListener("click", (e) => {
                (button.event || button.action || (() => {}))(e);
                if (!button.keepOpen) removeDropdown();
            });

            btn.addEventListener("mousedown", (e) => e.stopPropagation());
            USUI.lib.__autoAttribute__(["text", "classes", "event", "action"], button, btn);
            dropdownCont.appendChild(btn);
        });

        function removeDropdown() {
            dropdownCont.remove();
            document.removeEventListener("mousedown", clickHandler);
            params.killers?.forEach(k => k.removeEventListener?.("mousedown", clickHandler));
            params.creator.focus();
        };

        function clickHandler(e) {
            if (!dropdownCont.contains(e.target)) removeDropdown();
        };

        document.addEventListener("mousedown", clickHandler);
        params.killers?.forEach(killer => killer.addEventListener("mousedown", removeDropdown));

        params.creator.parentElement.appendChild(dropdownCont);
        dropdownCont.querySelector("button").focus();

        dropdownCont.addEventListener("keydown",(e)=>{
            if (!(document.activeElement.parentElement == dropdownCont)) removeDropdown();
            if (e.key == "Escape") {
                removeDropdown();
            };
        });
        
        const creatorbox = params.creator.getBoundingClientRect();
        const dropdownRect = dropdownCont.getBoundingClientRect();

        let top = creatorbox.bottom;
        let left = creatorbox.left;

        if (top + dropdownRect.height > window.innerHeight) {
            top = window.innerHeight - dropdownRect.height;
        };
        if (left + dropdownRect.width > window.innerWidth) {
            left = window.innerWidth - dropdownRect.width;
        };

        dropdownCont.style.cssText = `top:${top}px;left:${left}px;z-index:${USUI.__layer__};`;

        return dropdownCont;
    },
    createPopup: (params = {
        id: "unknownPopup",
        stay: false,
        layer: USUI.__layer__,
        position: USUI.defaultpos || ["0","0"],
        titlebar: true,
        title: "Popup",
        buttons: [],
        fencing: false,
        theme: "USUI_popup_T_DEFAULT",
        handle: undefined,
        locked: false,
        classes: [],
    }) => {
        const popupContainer = document.createElement("div");
        popupContainer.classList.add(
            "USUI_popup",
            USUI.popuptheme,
            ...(params.classes || []),
            ...("theme" in params ? [params.theme] : [])
        );
        popupContainer.id = params.id ?? "unknownPopup";
        if (params.locked) popupContainer.dataset.locked = true;
        if (params.stay) {
            popupContainer.style.left = USUI.position[0];
            popupContainer.style.top = USUI.position[1];
        } else {
            if ("position" in params) {
                if (Array.isArray(params.position)) {
                    popupContainer.style.left = params.position[0];
                    popupContainer.style.top = params.position[1];
                    USUI.position = [params.position[0], params.position[1]];
                } else if (params.position == "center") {
                    const observer = new MutationObserver((mutations, obs) => {
                        if (popupContainer.isConnected) {
                            const rect = popupContainer.getBoundingClientRect();
                            const centerpos = [
                                `${(window.innerWidth / 2) - (rect.width / 2)}px`,
                                `${(window.innerHeight / 2) - (rect.height / 2)}px`
                            ];
                            popupContainer.style.left = centerpos[0];
                            popupContainer.style.top = centerpos[1];
                            USUI.position = [centerpos[0], centerpos[1]];
                            obs.disconnect();
                        };
                    });
                    observer.observe(document.body, { childList: true, subtree: true });
                } else {
                    popupContainer.style.left = USUI.defaultpos[0];
                    popupContainer.style.top = USUI.defaultpos[1];
                    USUI.position = [...USUI.defaultpos];
                };
            } else {
                popupContainer.style.left = USUI.defaultpos[0];
                popupContainer.style.top = USUI.defaultpos[1];
                USUI.position = [...USUI.defaultpos];
            };
        };
        function incrementLayer() {
            if (!("layer" in params)) {
                USUI.__layer__++;
                popupContainer.style.zIndex = USUI.__layer__;
            } else {
                popupContainer.style.zIndex = params.layer || 400;
            };
        };
        incrementLayer();

        const popupTitlebar = document.createElement("div");
        popupTitlebar.classList.add("USUI_popuptitlebar");

        if ("buttons" in params) params.buttons.forEach((button) => {
            if ("type" in button) {
                const tbInput = document.createElement("input");
                tbInput.classList.add("USUI_titlebarinput");
                tbInput.type = button.type || "text";
                if (!(["color","file","range"]).includes(tbInput.type)) tbInput.classList.add("USUI_input");
                if (button.classes) {
                    tbInput.classList.add(...button.classes);
                };
                tbInput.addEventListener("mousedown", (event) => {
                    event.stopPropagation();
                });
                USUI.lib.__autoAttribute__(["type","classes"],button,tbInput);
                popupTitlebar.appendChild(tbInput);
            } else {
                const tbBtn = document.createElement("button");
                tbBtn.classList.add("USUI_button", "USUI_titlebarbutton");
                if (button.classes) {
                    tbBtn.classList.add(...button.classes);
                };
                tbBtn.textContent = button.text || "";
                if (button.dropdown) {
                    tbBtn.addEventListener("click",()=>{
                        USUI.createDropdown({
                            creator:tbBtn,
                            killers:[popupTitlebar,...popupTitlebar.children],
                            buttons:button.dropdown,
                        });
                    });
                } else {
                    tbBtn.addEventListener("click", (button.event || button.action));
                };
                tbBtn.addEventListener("mousedown", (event) => {
                    event.stopPropagation();
                });
                USUI.lib.__autoAttribute__(["text","classes","event","action"],button,tbBtn);
                popupTitlebar.appendChild(tbBtn);
            };
        });

        const Titlespan = document.createElement("span");
        Titlespan.textContent = params.title;
        Titlespan.classList.add("USUI_titlespan");

        let isDragging = false;
        let initialX;
        let initialY;

        let handle = params.handle || popupTitlebar;
        handle.classList.add("USUI_popuphandle");

        handle.addEventListener("mousedown", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (popupContainer.dataset.locked) return;
            isDragging = true;
            initialX = e.clientX;
            initialY = e.clientY;
            incrementLayer();
        });

        handle.addEventListener("touchstart", (e) => {
            if (popupContainer.dataset.locked) return;
            isDragging = true;
            initialX = e.touches[0].clientX;
            initialY = e.touches[0].clientY;
            incrementLayer();
        });

        document.addEventListener("mousemove", (e) => {
            if (isDragging) {
                const dx = e.clientX - initialX;
                const dy = e.clientY - initialY;
                if (params.fencing) {
                    const rect = popupContainer.getBoundingClientRect();
                    let newLeft = popupContainer.offsetLeft + dx;
                    let newTop = popupContainer.offsetTop + dy;
                    const maxLeft = window.innerWidth - rect.width;
                    const maxTop = window.innerHeight - rect.height;

                    newLeft = Math.max(0, Math.min(newLeft, maxLeft));
                    newTop = Math.max(0, Math.min(newTop, maxTop));

                    USUI.position[0] = `${newLeft}px`;
                    USUI.position[1] = `${newTop}px`;
                } else {
                    USUI.position[0] = `${popupContainer.offsetLeft + dx}px`;
                    USUI.position[1] = `${popupContainer.offsetTop + dy}px`;
                }
                popupContainer.style.left = USUI.position[0];
                popupContainer.style.top = USUI.position[1];
                initialX = e.clientX;
                initialY = e.clientY;
            }
        });

        document.addEventListener("touchmove", (e) => {
            if (isDragging) {
                e.preventDefault();
                const dx = e.touches[0].clientX - initialX;
                const dy = e.touches[0].clientY - initialY;
                if (params.fencing) {
                    const rect = popupContainer.getBoundingClientRect();
                    let newLeft = popupContainer.offsetLeft + dx;
                    let newTop = popupContainer.offsetTop + dy;
                    const maxLeft = window.innerWidth - rect.width;
                    const maxTop = window.innerHeight - rect.height;

                    newLeft = Math.max(0, Math.min(newLeft, maxLeft));
                    newTop = Math.max(0, Math.min(newTop, maxTop));

                    USUI.position[0] = `${newLeft}px`;
                    USUI.position[1] = `${newTop}px`;
                } else {
                    USUI.position[0] = `${popupContainer.offsetLeft + dx}px`;
                    USUI.position[1] = `${popupContainer.offsetTop + dy}px`;
                }
                popupContainer.style.left = USUI.position[0];
                popupContainer.style.top = USUI.position[1];
                initialX = e.touches[0].clientX;
                initialY = e.touches[0].clientY;
            }
        }, { passive: false });

        document.addEventListener("mouseup", () => {
            isDragging = false;
        });

        document.addEventListener("touchend", () => {
            isDragging = false;
        });

        USUI.lib.__autoAttribute__(["stay","position","buttons","title","fencing","theme","classes","style"],params,popupContainer);
        if ("style" in params) popupContainer.style.cssText += params.style;

        popupContainer.addEventListener("mousedown",incrementLayer);
        popupContainer.addEventListener("touchstart",incrementLayer);

        popupTitlebar.appendChild(Titlespan);
        if (params.titlebar !== false) {popupContainer.appendChild(popupTitlebar);}
        USUI.popups.push(popupContainer)
        return popupContainer;
    },
    createPopupContent: (params = {}) => {
        const popupContent = document.createElement('div');
        popupContent.classList.add("USUI_popupcontent", "USUI_textcolor");
        USUI.lib.__autoAttribute__([],params,popupContent);
        return popupContent;
    },
    modules: {
        iRGB: (params = {
            value: "#000000",
            red: 0,
            green: 0,
            blue: 0,
            alpha: undefined,
        })=>{
            let values = [0,0,0];
            let alpha = 255;

            function defValues(hex) {
                if (!hex) return;
                const h = hex.slice(1);
                if (h.length === 6) {
                    const temp = h.match(/.{1,2}/g);
                    values = [Number("0x"+temp[0]),Number("0x"+temp[1]),Number("0x"+temp[2])];
                    alpha = 255;
                } else if (h.length === 3) {
                    const temp = h.split("");
                    values = [Number("0x"+temp[0]+temp[0]),Number("0x"+temp[1]+temp[1]),Number("0x"+temp[2]+temp[2])];
                    alpha = 255;
                } else if (h.length === 8) {
                    const temp = h.match(/.{1,2}/g);
                    values = [Number("0x"+temp[0]),Number("0x"+temp[1]),Number("0x"+temp[2])];
                    alpha = Number("0x"+temp[3]);
                } else if (h.length === 4) {
                    const temp = h.split("");
                    values = [Number("0x"+temp[0]+temp[0]),Number("0x"+temp[1]+temp[1]),Number("0x"+temp[2]+temp[2])];
                    alpha = Number("0x"+temp[3]+temp[3]);
                };
            };

            if (params.value) {
                defValues(params.value);
            } else {
                values = [params.red||0, params.green||0, params.blue||0];
                if (typeof params.alpha !== "undefined") {
                    if (params.alpha <= 1) alpha = Math.round(params.alpha * 255);
                    else alpha = Number(params.alpha);
                };
            };

            function computeHex(includeAlpha = true) {
                let hexCode = "#";
                hexCode += values[0].toString(16).padStart(2,"0");
                hexCode += values[1].toString(16).padStart(2,"0");
                hexCode += values[2].toString(16).padStart(2,"0");
                if (includeAlpha && (typeof params.alpha !== "undefined" || params.value?.length == 5 || params.value?.length == 9)) {
                    hexCode += alpha.toString(16).padStart(2,"0");
                };
                return hexCode;
            };

            const colorInput = document.createElement("div");
            colorInput.classList.add("USUI_M_colorInput");
            colorInput.tabIndex = "0";

            const colorChip = document.createElement("div");
            colorChip.classList.add("USUI_M_colorInput_chip");

            function updateChipStyle() {
                const a = (alpha/255).toFixed(3);
                colorChip.style.cssText = `background-color: rgba(${values[0]}, ${values[1]}, ${values[2]}, ${a});`;
                colorInput.dataset.value = computeHex();
            }
            updateChipStyle();

            if (params.red > 255 || params.green > 255 || params.blue > 255 || alpha > 255) {
                console.error("RGB/Alpha values must be between 0 and 255 (or alpha 0-1).");
                return;
            };

            function colorPrompt(e) {
                document.querySelectorAll(".USUI_M_prompt").forEach(el=>el.remove());
                const prompt = document.createElement("div");
                prompt.classList.add("USUI_M_prompt");
                prompt.style.backgroundColor = computeHex();
                prompt.style.borderColor = computeHex();

                const hexInput = document.createElement("input");
                hexInput.classList.add("USUI_M_colorInput_iText")
                hexInput.type = "text";
                hexInput.title = "Insert Hex Color Code (#RRGGBB or #RRGGBBAA)";
                hexInput.value = computeHex();
                hexInput.placeholder = "#rrggbbaa";
                hexInput.maxLength = "7";

                function createSlider(index, params = { title: "Channel" }) {
                    const slider = document.createElement("input");
                    slider.title = params.title;
                    slider.type = "range";
                    slider.min = "0";
                    slider.max = "255";
                    slider.value = values[index];
                    slider.classList.add("USUI_M_colorInput_slider", `USUI_M_colorInput_slider${index}`);
                    slider.addEventListener("input",(ev)=>{
                        values[index] = Number(ev.target.value);
                        updateColor();
                    });
                    slider.addEventListener("change",(ev)=>{
                        values[index] = Number(ev.target.value);
                        updateColor();
                    });
                    prompt.appendChild(slider);
                    return slider;
                };

                const sliderR = createSlider(0, {title: "Red"});
                const sliderG = createSlider(1, {title: "Green"});
                const sliderB = createSlider(2, {title: "Blue"});

                let sliderA = null;
                const alphaEnabled = (typeof params.alpha !== "undefined" || computeHex(true).length > 7);
                if (alphaEnabled) {
                    hexInput.maxLength = "9";
                    sliderA = document.createElement("input");
                    sliderA.title = "Alpha";
                    sliderA.type = "range";
                    sliderA.min = "0";
                    sliderA.max = "255";
                    sliderA.value = alpha;
                    sliderA.classList.add("USUI_M_colorInput_slider","USUI_M_colorInput_alpha");
                    sliderA.addEventListener("input",(ev)=>{
                        alpha = Number(ev.target.value);
                        updateColor();
                    });
                    sliderA.addEventListener("change",(ev)=>{
                        alpha = Number(ev.target.value);
                        updateColor();
                    });
                    prompt.appendChild(sliderA);
                };

                function reportInput(ev) {
                    if (ev.target.value.match(/[^0-9a-fA-F#]/g)) return;
                    defValues(ev.target.value);
                    sliderR.value = values[0];
                    sliderG.value = values[1];
                    sliderB.value = values[2];
                    if (alphaEnabled && sliderA) sliderA.value = alpha;
                    updateColor({dontupdate:["hexinput"]});
                };
                hexInput.addEventListener("input",reportInput);
                hexInput.addEventListener("change",reportInput);
                prompt.appendChild(hexInput);

                function updateColor(params = {dontupdate:[]}) {
                    const hex = computeHex(true);
                    const a = (alpha/255).toFixed(3);
                    colorChip.style.backgroundColor = `rgba(${values[0]}, ${values[1]}, ${values[2]}, ${a})`;
                    colorInput.dataset.value = hex;
                    if (!params.dontupdate.includes("hexinput")) hexInput.value = hex;
                    prompt.style.backgroundColor = computeHex(true);
                    prompt.style.borderColor = computeHex(true);

                    const inputEvent = new Event("input", { bubbles: true });
                    const changeEvent = new Event("change", { bubbles: true });

                    colorInput.dispatchEvent(inputEvent);
                    colorInput.dispatchEvent(changeEvent);
                };

                colorInput.after(prompt);
                sliderR.focus();

                function handleClickOutside(ev) {
                    if (!prompt.contains(ev.target)) {
                        prompt.remove();
                        document.removeEventListener("click", handleClickOutside);
                    }
                };
                setTimeout(() => {
                    document.addEventListener("click", handleClickOutside);
                }, 0);
                prompt.addEventListener("keydown", (ev)=>{
                    if (ev.key == "Escape") {
                        prompt.remove();
                        colorInput.focus();
                    };
                });

                const inputRect = colorInput.getBoundingClientRect();
                const promptRect = prompt.getBoundingClientRect();

                let top = inputRect.bottom;
                let left = inputRect.left;

                if (top + promptRect.height > window.innerHeight) {
                    top = window.innerHeight - promptRect.height;
                };
                if (left + promptRect.width > window.innerWidth) {
                    left = window.innerWidth - promptRect.width;
                };

                prompt.style.top = `${top}px`;
                prompt.style.left = `${left}px`;
            };
            colorInput.addEventListener("click", (e)=>{colorPrompt(e)});
            colorInput.addEventListener("keydown", (e)=>{
                if (e.key == "Enter" || e.key == " ") {colorPrompt(e)}
            });
            USUI.lib.__autoAttribute__(["red","green","blue","alpha","value"],params,colorInput);

            colorInput.appendChild(colorChip);
            return colorInput;
        },
        BBinput: (params = {
            id: "",
            type: "text",
            label: "Text Input",
            labelAttributes: {},
            checked: undefined,
            value: undefined,
            round: 0,
            ticks: 3,
            tickSet: false,
            tooltip: false,
            tooltipInput: false,
            forceNative: false,
        })=>{
            const inputCont = document.createElement("div");
            inputCont.classList.add("USUI_M_bbContainer");

            const label = document.createElement("label");
            label.classList.add("USUI_M_bbLabel");
            label.htmlFor = params.id;
            if ("label" in params && typeof params.label == "string") label.textContent = params.label;
            if ("labelAttributes" in params) USUI.lib.__autoAttribute__([],params.labelAttributes,label);
            if (params.type === "color" && !params.forceNative) {
                const toParse = {};
                if ("value" in params) toParse.value = params.value;
                if ("red" in params ||
                    "green" in params ||
                    "blue" in params) {
                        toParse.red = params.red || 0;
                        toParse.green = params.green || 0;
                        toParse.blue = params.blue || 0;
                    };
                const colorMod = USUI.modules.iRGB({...toParse});
                colorMod.classList.add("USUI_M_bbInput");
                colorMod.type = params.type || "text";
                colorMod.id = params.id;
                USUI.lib.__autoAttribute__(["id","type","label","labelAttributes","tickSet","tooltip","value","red","green","blue"],params,colorMod);
                inputCont.appendChild(label);
                inputCont.appendChild(colorMod);
                return [inputCont, colorMod];
            };

            const input = document.createElement("input");
            input.classList.add("USUI_M_bbInput");
            input.type = params.type || "text";
            if (!(["color","file","range"]).includes(input.type)) input.classList.add("USUI_input");
            USUI.lib.__autoAttribute__(["type","label","labelAttributes","round","ticks","tickSet","tooltip","forceNative"],params,input);

            if (typeof params.label !== "boolean" && params.label !== false) {
                inputCont.appendChild(label);
            };
            if (params.type == "button" || params.type == "submit") input.classList.add("USUI_button");
            if (params.type == "file") input.classList.add("USUI_fibutton");
            if (params.type != "range") {
                inputCont.appendChild(input)
            };

            if (params.type === "range") {
                inputCont.classList.add("USUI_M_bbContRange");

                const tickInpCont = document.createElement("div");
                tickInpCont.classList.add("USUI_M_bbTickInCont");
                tickInpCont.appendChild(input);
                const tickCont = document.createElement("div");
                tickCont.classList.add("USUI_M_bbTickCont");

                function createTickMark(text) {
                    const tick = document.createElement("div");
                    tick.classList.add("USUI_M_bbTick");
                    const tickSpan = document.createElement("span");
                    tickSpan.textContent = text;
                    if (params.tickSet) {
                        tick.classList.add("USUI_M_bbTick_set");
                        tick.addEventListener("click",()=>{
                            input.value = Number(text);
                            const inputEvent = new Event("input", { bubbles: true });
                            const changeEvent = new Event("change", { bubbles: true });

                            input.dispatchEvent(inputEvent);
                            input.dispatchEvent(changeEvent);
                        });
                    };
                    tick.appendChild(tickSpan);
                    return tick;
                };
                if ("min" in params && "max" in params && params.ticks > 0) {
                    const min = Number(params.min);
                    const max = Number(params.max);
                    const total = params.ticks || 3;

                    for (let i = 0; i < total; i++) {
                        const t = i / (total - 1);
                        const value = USUI.lib.round(USUI.lib.lerp(min, max, t), (params.round ?? 0));
                        tickCont.appendChild(createTickMark(`${value}`));
                    };

                    tickInpCont.appendChild(tickCont);
                    inputCont.appendChild(tickInpCont);
                } else {
                    inputCont.appendChild(input);
                };
                if ("tooltip" in params) {
                    let hideTimeout = null;
                    const tooltip = document.createElement("div");
                    tooltip.classList.add("USUI_M_bbRangeTooltip");
                    tooltip.ariaHidden = true;
                    tooltip.style.display = "none";
                    tooltip.textContent = input.value;
                    inputCont.appendChild(tooltip);

                    function updateTooltipPos() {
                        const rect = input.getBoundingClientRect();
                        tooltip.style.top = `${rect.bottom}px`;
                        tooltip.style.left = `${rect.left}px`;
                    };
                    function peekVal(e,time) {
                        updateTooltipPos();
                        tooltip.textContent = e.target.value;
                        tooltip.style.display = "block";
                        if (hideTimeout) {
                            clearTimeout(hideTimeout);
                        };

                        hideTimeout = setTimeout(() => {
                            tooltip.style.display = "none";
                        }, time);
                    };

                    input.addEventListener("input",(e)=>peekVal(e,2000));
                    input.addEventListener("click",(e)=>peekVal(e,1000));
                    input.addEventListener("touchstart",(e)=>peekVal(e,1000));
                    input.addEventListener("mouseleave",(e)=>{
                        tooltip.style.display = "none";
                    });
                };
            };

            return [inputCont, input];
        },
        BBbuttons: (params = {
            buttons:[
                {
                    text:"Button",
                    title:"Button",
                    action:()=>{}
                }
            ]
        })=>{
            const bbBCont = document.createElement("div");
            bbBCont.classList.add("USUI_M_bbContainer","USUI_M_bbButtons");
            USUI.lib.__autoAttribute__(["buttons"],params,bbBCont);

            params.buttons.forEach(btn=>{
                bbBCont.appendChild(createBtn(btn));
            });

            function createBtn(params = {
                text:"Button",
                title:"Button",
                classes:[],
                action:()=>{},
            }) {
                const button = document.createElement("button");
                button.classList.add("USUI_button");
                if ("text" in params) button.textContent = params.text;
                if (params.classes) {
                    button.classList.add(...params.classes);
                };
                button.addEventListener("click", (e) => {
                    e.stopPropagation();
                    params.action(e);
                });
                USUI.lib.__autoAttribute__(["text","classes","action"],params,button);
                return button;
            };

            return bbBCont;
        },
        BBtext: (params = {
            text:"",
            title:"",
            tag:"p",
            classes:[],
        })=>{
            const bbTxtCont = document.createElement("div");
            bbTxtCont.classList.add("USUI_M_bbContainer","USUI_M_bbTextCont");

            const textEl = document.createElement((params.tag || "p"));
            textEl.classList.add("USUI_M_bbText");
            textEl.textContent = params.text || "";
            if (params.classes) textEl.classList.add(...params.classes);
            if ("innerHTML" in params) {
                if (!("tag" in params)) {
                    if (params.classes) {
                        bbTxtCont.classList.add(...params.classes);
                    };
                    bbTxtCont.innerHTML = params.innerHTML;
                    return bbTxtCont;
                } else if (
                    typeof params.innerHTML === "object" &&
                    params.innerHTML instanceof HTMLElement
                ) {
                    USUI.lib.__autoAttribute__(["text","classes","tag","innerHTML"],params,bbTxtCont);
                    bbTxtCont.appendChild(params.innerHTML);
                    return bbTxtCont;
                };
            };
            USUI.lib.__autoAttribute__(["text","classes","tag"],params,textEl);
            bbTxtCont.appendChild(textEl);

            return bbTxtCont;
        },
        BBrow: (params = {
            items: [
                {
                    buttons:[
                        {
                            text:"Button",
                            title:"Button",
                            action:()=>{}
                        }
                    ]
                },
                {
                    type:"text",
                    placeholder:"Input"
                },
            ]
        })=>{
            const bbRowCont = document.createElement("div");
            bbRowCont.classList.add("USUI_M_bbContainer","USUI_M_bbRowCont");
            USUI.lib.__autoAttribute__(["items"],params,bbRowCont);
            let products = [];

            params.items.forEach(object => {
                let element = null;

                if ("text" in object) {
                    element = USUI.modules.BBtext(object);
                } else if ("type" in object) {
                    const inputSet = USUI.modules.BBinput(object);
                    element = inputSet[0];
                } else if ("buttons" in object) {
                    element = USUI.modules.BBbuttons(object);
                };
                if (!element) return;

                if (object.collapse) {
                    element.classList.add("USUI_M_collapse");
                };

                bbRowCont.appendChild(element);
                products.push(element);
            });

            return [bbRowCont, products];
        },
    }
};