/* 
    Digital Keys, which is an addon of UserScript UI
    -- made by CCN0 -- https://usui.qog.app/digitalkeys -- https://github.com/ccn0/usui/ --
*/

const DK = {
    version: "0D03usui0.034beta",
    theme: "USUI_popup_T_defaultdark",
    keyboards: {
        "QWERTY":{
            rows:[
                "qwertyuiop",
                "asdfghjkl",
                "zxcvbnm",
                " {display:Space}"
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
            style:"caps",
            rows:[
                "1|w|2|c{display:build}| {display:shoot}",
                "a|s|d|r{display:start}|Enter{display:back}",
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
                text:"Toggle Lock",
                title:"Toggles Locking Digital Keys Window",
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
        popupContainer = USUI.createPopup({
            stay: false, 
            position: ["0","0"],
            id: "dkboard",
            classes: ["USUI_M_dkboard"],
            title: "Digital Keys",
            theme: DK.theme,
            buttons: [
                {
                    textContent: "...",
                    title:"Open Digital Keys Options",
                    dropdown:dropdownPrime
                }
            ]
        });

        const popupContent = USUI.createPopupContent({
            style: "padding: 0;display: block;flex-direction: column;",
        });

        keyboard.rows.forEach(row => {
            const rowContainer = document.createElement("div");
            rowContainer.classList.add("USUI_M_bbContainer","USUI_M_bbButtons","USUI_M_dkrow");
            row.split("|").forEach(k => {
                let ez = {
                    k: k.split("{")[0],
                };
                const keyBtn = document.createElement("div");
                keyBtn.id = keyBtn.textContent = ez.k;
                keyBtn.classList.add("USUI_button","USUI_M_dkkey");
                // USUI.lib.__autoAttribute__([],{
                //     listeners:{
                //         pointerdown:()=>{
                //             keyBtn.classList.add("USUI_M_dkkeydown");
                //             document.dispatchEvent(new KeyboardEvent("keydown", {
                //                 key: ez.k,
                //                 code: ez.k,
                //                 bubbles: true,
                //             }));
                //         },
                //         pointerup: ()=>{
                //             keyBtn.classList.remove("USUI_M_dkkeydown");
                //             document.dispatchEvent(new KeyboardEvent("keyup", {
                //                 key: ez.k,
                //                 code: ez.k,
                //                 bubbles: true,
                //             }));
                //         },
                //     }},keyBtn
                // );
                console.log(k);
                if (k.includes("{")) {
                    console.log("supersettings")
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