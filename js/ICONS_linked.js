/* fileName: ICONS (linked).js */
//
// =========================================================================
// HOW TO ADD OR EDIT AN ICON (match this format EXACTLY):
// =========================================================================
// 1. Paste your raw <svg>...</svg> as a NEW block inside the backticks below.
// 2. Every icon block MUST look exactly like this (copy an existing one):
//
//        /*
//        =======================================
//        icon-name
//        =======================================
//        */
//
//        <TAB><svg ...>...</svg>
//
// 3. FORMAT RULES (do not deviate):
//    - The name sits between two '=' bars, wrapped in a /* ... */ comment.
//    - Leave exactly ONE blank line between the '=' label and the <svg> line.
//    - Indent the <svg> line with exactly ONE tab.
//    - Leave exactly THREE blank lines between an <svg> and the next label.
//    - Keep every <svg> on a single line.
// 4. ORDERING: keep ALL icons in alphabetical order by name. Names that begin
//    with a number go at the very TOP, before the alphabetical names.
// 5. The name becomes the id "icon-<name>". Reference it in HTML as:
//        <svg class="icon-svg"><use href="#icon-<name>"></use></svg>
// 6. DO NOT remove the backtick ( ` ) at the very top or very bottom of the list.
// 7. DO NOT edit anything below the "SMART INJECTION ENGINE" line.
// =========================================================================

const rawIconsData = `
/*
=======================================
chevron-down
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.4" d="M6 9.25L12 15.25L18 9.25"/></svg>



/*
=======================================
gear
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9"><path d="M10.24 4.92L10.42 2.53L13.58 2.53L13.76 4.92L15.77 5.75L17.58 4.19L19.81 6.42L18.25 8.23L19.08 10.24L21.47 10.42L21.47 13.58L19.08 13.76L18.25 15.77L19.81 17.58L17.58 19.81L15.77 18.25L13.76 19.08L13.58 21.47L10.42 21.47L10.24 19.08L8.23 18.25L6.42 19.81L4.19 17.58L5.75 15.77L4.92 13.76L2.53 13.58L2.53 10.42L4.92 10.24L5.75 8.23L4.19 6.42L6.42 4.19L8.23 5.75Z"/><circle cx="12" cy="12" r="3"/></g></svg>



/*
=======================================
grid
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><rect x="4" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.6"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.6"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.6"/></g></svg>



/*
=======================================
list
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="currentColor"><circle cx="5" cy="6.5" r="1.6"/><circle cx="5" cy="12" r="1.6"/><circle cx="5" cy="17.5" r="1.6"/></g><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M9.5 6.5H19.5M9.5 12H19.5M9.5 17.5H19.5"/></svg>



/*
=======================================
logo
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="TV Guide"><rect width="1024" height="1024" fill="#EC1C24"/><g><g fill="none" stroke="#00FFFF" stroke-width="28" stroke-linecap="round"><line x1="512" y1="376" x2="335.22" y2="199.22"/><line x1="512" y1="376" x2="688.78" y2="199.22"/></g><g fill="#00FFFF"><circle cx="335.22" cy="199.22" r="24"/><circle cx="688.78" cy="199.22" r="24"/></g><path fill="#00FFFF" fill-rule="evenodd" d="M224 376H468A44 44 0 0 1 556 376H800A64 64 0 0 1 864 440V776A64 64 0 0 1 800 840H224A64 64 0 0 1 160 776V440A64 64 0 0 1 224 376ZM260 432H596A44 44 0 0 1 640 476V740A44 44 0 0 1 596 784H260A44 44 0 0 1 216 740V476A44 44 0 0 1 260 432ZM698 432H806A10 10 0 0 1 816 442A10 10 0 0 1 806 452H698A10 10 0 0 1 688 442A10 10 0 0 1 698 432ZM698 472H806A10 10 0 0 1 816 482A10 10 0 0 1 806 492H698A10 10 0 0 1 688 482A10 10 0 0 1 698 472ZM698 512H806A10 10 0 0 1 816 522A10 10 0 0 1 806 532H698A10 10 0 0 1 688 522A10 10 0 0 1 698 512ZM698 552H806A10 10 0 0 1 816 562A10 10 0 0 1 806 572H698A10 10 0 0 1 688 562A10 10 0 0 1 698 552ZM712 638A40 40 0 1 0 792 638A40 40 0 1 0 712 638ZM712 744A40 40 0 1 0 792 744A40 40 0 1 0 712 744Z"/></g></svg>



/*
=======================================
logo-masked
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024" width="1024" height="1024" role="img" aria-label="TV Guide"><path fill="#EC1C24" d="M1023.384 294.291c-0.708 -26.134 -2.246 -52.494 -6.892 -78.338 -4.713 -26.217 -12.404 -50.618 -24.529 -74.438 -11.917 -23.412 -27.489 -44.837 -46.065 -63.413s-40.001 -34.148 -63.413 -46.065c-23.82 -12.125 -48.221 -19.816 -74.438 -24.529 -25.843 -4.646 -52.204 -6.184 -78.338 -6.892 -11.993 -0.325 -23.987 -0.463 -35.983 -0.532C679.483 -0.006 665.243 0 651 0h-278C358.757 0 344.517 -0.006 330.274 0.084c-11.996 0.069 -23.99 0.207 -35.983 0.532 -26.134 0.708 -52.494 2.246 -78.338 6.892 -26.217 4.713 -50.618 12.404 -74.438 24.529 -23.412 11.917 -44.837 27.489 -63.413 46.065s-34.148 40.001 -46.065 63.413c-12.125 23.82 -19.816 48.221 -24.529 74.438 -4.646 25.843 -6.184 52.204 -6.892 78.338 -0.325 11.993 -0.463 23.987 -0.532 35.983C-0.006 344.517 0 358.757 0 373v278c0 14.243 -0.006 28.483 0.084 42.726 0.069 11.996 0.207 23.99 0.532 35.983 0.708 26.134 2.246 52.494 6.892 78.338 4.713 26.217 12.404 50.618 24.529 74.438 11.917 23.412 27.489 44.837 46.065 63.413s40.001 34.148 63.413 46.065c23.82 12.125 48.221 19.816 74.438 24.529 25.843 4.646 52.204 6.184 78.338 6.892 11.993 0.325 23.987 0.463 35.983 0.532 14.243 0.09 28.483 0.084 42.726 0.084h278c14.243 0 28.483 0.006 42.726 -0.084 11.996 -0.069 23.99 -0.207 35.983 -0.532 26.134 -0.708 52.494 -2.246 78.338 -6.892 26.217 -4.713 50.618 -12.404 74.438 -24.529 23.412 -11.917 44.837 -27.489 63.413 -46.065s34.148 -40.001 46.065 -63.413c12.125 -23.82 19.816 -48.221 24.529 -74.438 4.646 -25.844 6.184 -52.204 6.892 -78.338 0.325 -11.993 0.463 -23.987 0.532 -35.983 0.09 -14.243 0.084 -28.483 0.084 -42.726v-278c0 -14.243 0.006 -28.483 -0.084 -42.726 -0.069 -11.996 -0.207 -23.99 -0.532 -35.983Z"/><g><g fill="none" stroke="#00FFFF" stroke-width="28" stroke-linecap="round"><line x1="512" y1="376" x2="335.22" y2="199.22"/><line x1="512" y1="376" x2="688.78" y2="199.22"/></g><g fill="#00FFFF"><circle cx="335.22" cy="199.22" r="24"/><circle cx="688.78" cy="199.22" r="24"/></g><path fill="#00FFFF" fill-rule="evenodd" d="M224 376H468A44 44 0 0 1 556 376H800A64 64 0 0 1 864 440V776A64 64 0 0 1 800 840H224A64 64 0 0 1 160 776V440A64 64 0 0 1 224 376ZM260 432H596A44 44 0 0 1 640 476V740A44 44 0 0 1 596 784H260A44 44 0 0 1 216 740V476A44 44 0 0 1 260 432ZM698 432H806A10 10 0 0 1 816 442A10 10 0 0 1 806 452H698A10 10 0 0 1 688 442A10 10 0 0 1 698 432ZM698 472H806A10 10 0 0 1 816 482A10 10 0 0 1 806 492H698A10 10 0 0 1 688 482A10 10 0 0 1 698 472ZM698 512H806A10 10 0 0 1 816 522A10 10 0 0 1 806 532H698A10 10 0 0 1 688 522A10 10 0 0 1 698 512ZM698 552H806A10 10 0 0 1 816 562A10 10 0 0 1 806 572H698A10 10 0 0 1 688 562A10 10 0 0 1 698 552ZM712 638A40 40 0 1 0 792 638A40 40 0 1 0 712 638ZM712 744A40 40 0 1 0 792 744A40 40 0 1 0 712 744Z"/></g></svg>



/*
=======================================
search
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4L20 20"/></g></svg>



/*
=======================================
star
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="currentColor" stroke="currentColor" stroke-linejoin="round" stroke-width="1.9" d="M12 3.4L14.41 9.38L20.84 9.83L15.9 13.97L17.47 20.22L12 16.8L6.53 20.22L8.1 13.97L3.16 9.83L9.59 9.38Z"/></svg>



/*
=======================================
star-outline
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.9" d="M12 3.4L14.41 9.38L20.84 9.83L15.9 13.97L17.47 20.22L12 16.8L6.53 20.22L8.1 13.97L3.16 9.83L9.59 9.38Z"/></svg>



/*
=======================================
xmark
=======================================
*/

	<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M6.5 6.5L17.5 17.5M17.5 6.5L6.5 17.5"/></svg>



`; // DO NOT REMOVE THIS CLOSING BACKTICK!


/* LINKED_ICONS_EDITOR_CONFIG v1
title: TV Guide
header_icon_svg:
END_LINKED_ICONS_EDITOR_CONFIG */


// =========================================================================
// SMART INJECTION ENGINE
// Do not edit below this line.
// This script automatically reads your formatting above, extracts the names,
// and injects them as fully functional <symbol> tags so your UI can use them.
// =========================================================================
(() => {
    const masterSvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    
    // Instead of display: none, use absolute positioning to hide it from the visual layout
    // but keep it in the DOM tree so that WebKit browsers parse the symbols properly.
    masterSvg.style.position = 'absolute';
    masterSvg.style.width = '0';
    masterSvg.style.height = '0';
    masterSvg.style.overflow = 'hidden';
    masterSvg.setAttribute('aria-hidden', 'true');
    
    // Split the raw string using the formatted comment blocks
    // This allows anywhere from 10 to 50 equal signs just in case of typos
    const parts = rawIconsData.split(/\/\*\s*={10,50}\s*([a-zA-Z0-9_-]+)\s*={10,50}\s*\*\//);
    
    for (let i = 1; i < parts.length; i += 2) {
        const iconName = parts[i].trim();
        const iconHTML = parts[i + 1];
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = iconHTML.trim();
        const parsedSvg = tempDiv.querySelector('svg');
        
        if (parsedSvg) {
            const symbol = document.createElementNS("http://www.w3.org/2000/svg", "symbol");
            symbol.id = 'icon-' + iconName;
            
            if (parsedSvg.hasAttribute('viewBox')) {
                symbol.setAttribute('viewBox', parsedSvg.getAttribute('viewBox'));
            } else {
                symbol.setAttribute('viewBox', '0 0 24 24'); // Fallback if missing
            }
            
            // Move all internal paths/groups over to the symbol
            while (parsedSvg.firstChild) {
                symbol.appendChild(parsedSvg.firstChild);
            }
            masterSvg.appendChild(symbol);
        }
    }
    
    document.body.insertAdjacentElement('afterbegin', masterSvg);
})();
