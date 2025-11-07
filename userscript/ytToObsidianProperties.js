// ==UserScript==
// @name         YouTube to Obsidian Properties Copy
// @namespace    https://github.com/SatanAsmodeus/YT-to-ObsidianPropeties/tree/main/userscript
// @version      0.1.1
// @description  Copies YouTube video details in property format for Obsidian
// @author       SatanAsmodeus
// @match        https://www.youtube.com/watch*
// @grant        GM_setClipboard
// @source       https://github.com/SatanAsmodeus/YT-to-ObsidianPropeties
// @downloadURL  https://raw.githubusercontent.com/SatanAsmodeus/YT-to-ObsidianPropeties/refs/heads/main/userscript/ytToObsidianProperties.js
// @updateURL    https://raw.githubusercontent.com/SatanAsmodeus/YT-to-ObsidianPropeties/refs/heads/main/userscript/ytToObsidianProperties.js
// ==/UserScript==

(function() {
    'use strict';

    //CSS for Fade-in/Fade-out of button
    const style = document.createElement('style');
    style.textContent = `
  .fade-text {
    transition: opacity 0.5s ease;
    opacity: 1;
  }
  .fade-text.hide {
    opacity: 0;
  }
`;
    document.head.appendChild(style);

    function getYtShortUrl() {
        const url = new URL(window.location.href);
        let vid = url.searchParams.get("v");
        if (vid && vid.length === 11) {
            return "https://youtu.be/" + vid;
        }
        // fallback
        const match = window.location.href.match(/v=([\w-]{11})/);
        return match ? "https://youtu.be/" + match[1] : window.location.href;
    }

    function getChannelDetails() {
        // Try handle and channel name
        let channelName = "";
        let channelHandle = "";
        let channelLink = "";
        // Handles new and classic layouts
        let nameElem = document.querySelector("#owner-name a") || document.querySelector("ytd-channel-name a");
        if (nameElem) {
            channelName = nameElem.textContent.trim();
            channelLink = nameElem.href;
        } else {
            // Try meta-data (rare fallback)
            let metaElem = document.querySelector("ytd-channel-name");
            if (metaElem) {
                channelName = metaElem.textContent.trim();
            }
        }
        return {
            name: channelName || "Unknown",
            link: channelLink || "Unknown"
        };
    }

    function createTextBlock() {
        let ytLink = getYtShortUrl();
        let channel = getChannelDetails();

        return `---
Link: ${ytLink}
Notes:
Channel Name: ${channel.name}
Channel Link: ${channel.link}
tags:
  - "Pending"
---
`;
    }

    function addButton() {
    let shareRow = document.querySelector('#top-level-buttons-computed') || document.querySelector("#top-level-buttons");
    if (!shareRow || document.getElementById('obsidian-copy-btn')) return;

    // Create outer button element with same classes as Share button
    let btn = document.createElement('button');
    btn.id = 'obsidian-copy-btn';
    btn.className = "yt-spec-button-shape-next yt-spec-button-shape-next--tonal yt-spec-button-shape-next--mono yt-spec-button-shape-next--size-m yt-spec-button-shape-next--icon-leading yt-spec-button-shape-next--enable-backdrop-filter-experiment";
    btn.style.marginLeft = '8px';
    btn.setAttribute('aria-label', 'Copy Properties'); // Accessibility label

    // Create icon container div (empty for now, share icon left out)
    let iconDiv = document.createElement('div');
    iconDiv.setAttribute('aria-hidden', 'true');
    iconDiv.className = 'yt-spec-button-shape-next__icon';
    // You can insert an icon svg here if you want, or leave empty for no icon

    // Append icon div
    btn.appendChild(iconDiv);
    let imgIcon = document.createElement("img");
    imgIcon.src = 'https://obsidian.md/favicon.ico';
    imgIcon.style.width = '24px';
    imgIcon.style.height = '24px';
    iconDiv.appendChild(imgIcon);


    // Create the text div with the button label
    let textDiv = document.createElement('div');
    textDiv.className = 'yt-spec-button-shape-next__button-text-content fade-text';
    textDiv.textContent = 'Copy Properties';

    // Append text div
    btn.appendChild(textDiv);

    // Create and append YouTube touch feedback shape divs for ripple effect
    let feedback = document.createElement('yt-touch-feedback-shape');
    feedback.setAttribute('aria-hidden', 'true');
    feedback.className = 'yt-spec-touch-feedback-shape yt-spec-touch-feedback-shape--touch-response';

    let feedbackStroke = document.createElement('div');
    feedbackStroke.className = 'yt-spec-touch-feedback-shape__stroke';
    feedback.appendChild(feedbackStroke);

    let feedbackFill = document.createElement('div');
    feedbackFill.className = 'yt-spec-touch-feedback-shape__fill';
    feedback.appendChild(feedbackFill);

    btn.appendChild(feedback);

    // Click event copies text and temporarily changes text to "Copied!"
    btn.onclick = function() {
        let text = createTextBlock();
        GM_setClipboard(text);

        // Set text and start visible
        textDiv.textContent = "Copied!";
        textDiv.classList.remove("hide");

        // After brief delay, fade out
        setTimeout(() => {
            textDiv.classList.add("hide");
        }, 1000);

        // After fade duration, reset text and opacity
        setTimeout(() => {
            textDiv.classList.remove("hide");
            textDiv.textContent = 'Copy Properties';
        }, 1500);
    };

    shareRow.appendChild(btn);
    }


    // Robust handling for YouTube page navigation
    const observer = new MutationObserver(addButton);
    observer.observe(document.body, {childList: true, subtree: true});
    addButton();
})();
