/* 
    Digital Keys, which is an addon of UserScript UI
    -- made by CCN0 -- https://usui.qog.app/digitalkeys -- https://github.com/ccn0/usui/ --
*/

const DK = {
    version: "0D04usui0.035beta",
    theme: "USUI_popup_T_DigitalKeys",
    keyboards: {
        "QWERTY":{
            rows:[
                "q|w|e|r|t|y|u|i|o|p",
                "a|s|d|f|g|h|j|k|l|\\",
                "/|z|x|c|v|b|n|m|.|,",
                "Backspace| {display:Space}|Enter"
            ]
        },
        "numpad":{
            rows:[
                "7|8|9|-",
                "4|5|6| {display:Space}",
                "1|2|3|Backspace",
                ",|0|.|Enter"
            ]
        },
        "numpadex":{
            rows:[
                "7|8|9",
                "4|5|6",
                "1|2|3",
                ".|0|Enter"
            ]
        },
        "gdcr":{
            style:"height:64px;",
            rows:[
                "1|w|2|c{display:build}| {display:shoot}",
                "a|s|d|r{display:start}|Enter{display:back}",
            ]
        },
        "gdcrz":{
            style:"height:64px;",
            rows:[
                "1|w|2|c{display:build}| {display:shoot}",
                "a|s|d|r{display:start}|Enter{display:back}",
                "`|z|!|\\|Shift{sticky:true}",
                "~|}|p|o",
            ]
        },
    },
    open: (keyboard = {
        title: "QWERTY",
        dropdownActions: [],
    })=>{
        let popupContainer;
        let dropdownPrime = [
            ...(keyboard.dropdownActions ?? []),
            {
                text:"Lock/Unlock",
                title:"Toggles Locking Window Position",
                action: () => {
                    if (popupContainer.dataset.locked == "true") {
                        delete popupContainer.dataset.locked;
                    } else {
                        popupContainer.dataset.locked = "true";
                    }
                }
            },
            {
                text:"Close",
                title:"Close Digital Keys",
                classes: ["closebtn"],
                action: () => {
                    USUI.closeMenu(popupContainer);
                }
            }
        ];
        const popupContent = USUI.createPopupContent({
            style: "padding: 0;flex-direction: column;",
        });
        popupContainer = USUI.createPopup({
            stay: false, 
            position: ["0","0"],
            id: "dkboard",
            classes: ["USUI_M_dkboard"],
            title: "Digital Keys",
            theme: DK.theme,
            fencing: keyboard.fencing ?? false,
            buttons: [
                {
                    textContent: "-",
                    title:"Minimize",
                    classes:["minimize"],
                    style:"width:32px;",
                    action:()=>{
                        popupContent.classList.toggle("USUI_hidden");
                        popupContainer.querySelector(".USUI_titlespan").classList.toggle("USUI_hidden");
                        if (Array.from(popupContent.classList).includes("USUI_hidden")) {
                            popupContainer.querySelector(".minimize").textContent = "+";
                            popupContainer.querySelector(".minimize").title = "Maximize";
                        } else {
                            popupContainer.querySelector(".minimize").textContent = "-";
                            popupContainer.querySelector(".minimize").title = "Minimize";
                        }
                    }
                },
                {
                    textContent: "...",
                    style:"width:32px;",
                    title:"Open Digital Keys Options",
                    dropdown:dropdownPrime
                },
            ]
        });


        keyboard.rows.forEach(row => {
            const rowContainer = document.createElement("div");
            rowContainer.classList.add("USUI_M_bbContainer","USUI_M_bbButtons","USUI_M_dkrow");
            rowContainer.style.cssText = keyboard.style;
            row.split("|").forEach(k => {
                let ez = {
                    k: k.split("{")[0],
                };
                const keyBtn = document.createElement("div");
                keyBtn.id = keyBtn.textContent = ez.k;
                keyBtn.classList.add("USUI_button","USUI_M_dkkey");
                console.log(k);
                if (k.includes("{")) {
                    const parsedKeystring = parsePairs(k);
                    console.log(parsedKeystring);
                    if (parsedKeystring.display) keyBtn.textContent = parsedKeystring.display || ez.k;
                };

                function parsePairs(text) {
                    function splitUnescaped(text, delimiter, maxSplits = Infinity) {
                        const parts = [];
                        let current = "";
                        let escaped = false;
                        let splits = 0;
                        for (const char of text) {
                            if (escaped) {
                                current += char;
                                escaped = false;
                            } else if (char === "\\") {
                                escaped = true;
                            } else if (char === delimiter && splits < maxSplits) {
                                parts.push(current);
                                current = "";
                                splits++;
                            } else {
                                current += char;
                            };
                        };
                        if (escaped) current += "\\";
                        parts.push(current);
                        return parts;
                    };

                    let escaped = false;
                    let start = -1;
                    for (let i = 0; i < text.length; i++) {
                        const char = text[i];

                        if (escaped) {
                            escaped = false;
                        } else if (char === "\\") {
                            escaped = true;
                        } else if (char === "{") {
                            start = i;
                            break;
                        };
                    };
                    if (start === -1) return {};
                    const body = splitUnescaped(text.slice(start + 1), "}", 1)[0];
                    const result = {};

                    for (const item of splitUnescaped(body, ",")) {
                        const pair = splitUnescaped(item, ":", 1);
                        if (pair.length === 2) {
                            result[pair[0]] = pair[1];
                        };
                    };
                    return result;
                };
                
                const holdIntervals = {};

                function startHold(id) {
                    const rate = k.holdRate || 100;
                    document.dispatchEvent(new KeyboardEvent("keydown", {
                        key: ez.k,
                        code: ez.k,
                        bubbles: true,
                        repeat: true,
                    }));
                    holdIntervals[id] = setInterval(() => {
                        document.dispatchEvent(new KeyboardEvent("keydown", {
                            key: ez.k,
                            code: ez.k,
                            repeat: true,
                            bubbles: true,
                        }));
                    }, rate);
                };

                function stopHold(id) {
                    clearInterval(holdIntervals[id]);
                    delete holdIntervals[id];
                    document.dispatchEvent(new KeyboardEvent("keyup", {
                        key: ez.k,
                        code: ez.k,
                        bubbles: true,
                    }));
                }

                keyBtn.addEventListener("mousedown", () => startHold("mouse"));
                keyBtn.addEventListener("mouseup", () => stopHold("mouse"));
                keyBtn.addEventListener("mouseleave", () => stopHold("mouse"));

                keyBtn.addEventListener("touchstart", (e) => {
                    e.preventDefault();
                    keyBtn.classList.add("USUI_M_dkkeydown");
                    for (let touch of e.changedTouches) startHold(touch.identifier);
                });

                keyBtn.addEventListener("touchend", (e) => {
                    keyBtn.classList.remove("USUI_M_dkkeydown");
                    for (let touch of e.changedTouches) stopHold(touch.identifier);
                });

                keyBtn.addEventListener("touchcancel", (e) => {
                    keyBtn.classList.remove("USUI_M_dkkeydown");
                    for (let touch of e.changedTouches) stopHold(touch.identifier);
                });

                keyBtn.addEventListener("contextmenu", (e) => e.preventDefault());
                
                rowContainer.appendChild(keyBtn);
            });
            popupContent.appendChild(rowContainer);
        });

        popupContainer.appendChild(popupContent);
        document.body.appendChild(popupContainer);
    }
};
DK.kb = DK.keyboards;