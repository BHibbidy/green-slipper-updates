// ==UserScript==
// @name         Green Slipper
// @namespace    https://github.com/BHibbidy/green-slipper-updates
// @version      1.1
// @description  Automates green slip navigation and form entry on icrew.delta.com.
// @author       Brian Hibberd
// @match        *://icrew.delta.com/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/BHibbidy/green-slipper-updates/main/green_slipper.user.js
// @downloadURL  https://raw.githubusercontent.com/BHibbidy/green-slipper-updates/main/green_slipper.user.js
// ==/UserScript==

(function() {
  'use strict';

  if (document.getElementById('green-slipper-styles')) return;
  const css = "/* Green Slipper Floating Action Button */\n\n#gs-autofill-container {\n  position: fixed !important;\n  bottom: 24px !important;\n  right: 20px !important;\n  z-index: 2147483647 !important;\n  display: flex !important;\n  flex-direction: column !important;\n  align-items: center !important;\n  gap: 10px !important;\n  user-select: none !important;\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif !important;\n  pointer-events: none !important;\n  margin: 0 !important;\n  padding: 0 !important;\n  border: none !important;\n  background: transparent !important;\n  width: 50px !important;\n  height: auto !important;\n  max-width: 50px !important;\n}\n\n/* Circular floating action button \u2014 fixed gray background, green icon/text */\n.gs-fab-button {\n  width: 50px !important;\n  height: 50px !important;\n  min-width: 50px !important;\n  max-width: 50px !important;\n  min-height: 50px !important;\n  max-height: 50px !important;\n  box-sizing: border-box !important;\n  padding: 0 !important;\n  margin: 0 !important;\n  border: none !important;\n  border-radius: 50% !important;\n  cursor: pointer !important;\n  pointer-events: auto !important;\n  background-color: #6b7280 !important;\n  color: #4ade80 !important;\n  display: flex !important;\n  align-items: center !important;\n  justify-content: center !important;\n  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.35) !important;\n  transition: transform 0.18s cubic-bezier(0.34, 1.56, 0.64, 1) !important;\n  touch-action: manipulation !important;\n  -webkit-tap-highlight-color: transparent !important;\n  overflow: hidden !important;\n  flex-shrink: 0 !important;\n  outline: none !important;\n}\n\n.gs-fab-button:hover {\n  transform: scale(1.08);\n}\n\n.gs-fab-button:active {\n  transform: scale(0.94);\n}\n\n.gs-fab-button.gs-fab-text {\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif !important;\n  font-size: 13px !important;\n  font-weight: 700 !important;\n  letter-spacing: 0.4px !important;\n  line-height: 1 !important;\n  color: #4ade80 !important;\n  text-transform: uppercase !important;\n}\n\n.gs-fab-button.gs-fab-text-multiline {\n  font-family: -apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif !important;\n  font-size: 10px !important;\n  font-weight: 700 !important;\n  line-height: 1.15 !important;\n  letter-spacing: 0.2px !important;\n  text-align: center !important;\n  white-space: normal !important;\n  padding: 2px !important;\n  color: #4ade80 !important;\n}\n\n.gs-fab-button svg {\n  width: 24px !important;\n  height: 24px !important;\n  min-width: 24px !important;\n  max-width: 24px !important;\n  min-height: 24px !important;\n  max-height: 24px !important;\n  box-sizing: border-box !important;\n  display: block !important;\n  pointer-events: none !important;\n  margin: auto !important;\n  padding: 0 !important;\n  stroke: #4ade80 !important;\n  fill: none !important;\n  flex-shrink: 0 !important;\n}\n";
  const style = document.createElement('style');
  style.id = 'green-slipper-styles';
  style.textContent = css;
  (document.head || document.documentElement).appendChild(style);
})();

(function () {
  'use strict';

  // Skip frameset documents, hidden 0x0 iframes, and the hidden applet frame
  if (!document.body || document.body.tagName.toLowerCase() !== 'body') {
    return;
  }
  if (window.innerWidth < 100 || window.innerHeight < 100) {
    return;
  }

  const CONTAINER_ID = 'gs-autofill-container';
  const BUTTON_ID = 'gs-autofill-button';
  const CURRENT_BID_BUTTON_ID = 'gs-current-bid-button';
  const NEXT_BID_BUTTON_ID = 'gs-next-bid-button';
  const IB_BUTTON_ID = 'gs-ib-button';
  const OOB_BUTTON_ID = 'gs-oob-button';

  const FORMNAME_MAP = {
    PILOTMAP: 'homepage',
    PCSPM1: 'pcs',
    SLPM21: 'slip_requests',
    SLPM2D: 'green_slips',
    SLPM3: 'slip_woc',
    SLPM5A: 'entry_form_ib',
    SLPM4A: 'entry_form_oob',
    SLPM14: 'entry_form_2',
    SLPM14A: 'entry_form_3',
    SLPM6: 'entry_form_4'
  };

  const MONTH_ABBR = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

  // Bid period calendar (1-based month/day pairs)
  const BID_PERIODS = [
    { name: 'January',   startMonth: 1,  startDay: 1,  endMonth: 1,  endDay: 30 },
    { name: 'February',  startMonth: 1,  startDay: 31, endMonth: 3,  endDay: 1  },
    { name: 'March',     startMonth: 3,  startDay: 2,  endMonth: 3,  endDay: 31 },
    { name: 'April',     startMonth: 4,  startDay: 1,  endMonth: 5,  endDay: 1  },
    { name: 'May',       startMonth: 5,  startDay: 2,  endMonth: 6,  endDay: 1  },
    { name: 'June',      startMonth: 6,  startDay: 2,  endMonth: 7,  endDay: 1  },
    { name: 'July',      startMonth: 7,  startDay: 2,  endMonth: 7,  endDay: 31 },
    { name: 'August',    startMonth: 8,  startDay: 1,  endMonth: 8,  endDay: 30 },
    { name: 'September', startMonth: 8,  startDay: 31, endMonth: 9,  endDay: 30 },
    { name: 'October',   startMonth: 10, startDay: 1,  endMonth: 10, endDay: 31 },
    { name: 'November',  startMonth: 11, startDay: 1,  endMonth: 11, endDay: 30 },
    { name: 'December',  startMonth: 12, startDay: 1,  endMonth: 12, endDay: 31 }
  ];

  let entryFormFilled = false;
  let entryForm2Filled = false;
  let entryForm3Filled = false;

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  /**
   * Parse the iCrew "Bid period" label text (e.g., "01Jan27", "31Jan27", "02Mar27")
   * into the matching BID_PERIODS entry and 4-digit start year.
   */
  function parsePageBidPeriodLabel(rawText) {
    const cleaned = String(rawText || '').replace(/\u00a0/g, ' ').trim();
    const match = cleaned.match(/^(\d{2})([A-Za-z]{3})(\d{2,4})$/);
    if (!match) return null;

    const startDay = parseInt(match[1], 10);
    const startMonth = MONTH_ABBR.indexOf(match[2].toUpperCase()) + 1;
    const rawYear = parseInt(match[3], 10);
    const year = match[3].length === 2 ? 2000 + rawYear : rawYear;
    if (startMonth <= 0) return null;

    const bp = BID_PERIODS.find(
      (entry) => entry.startMonth === startMonth && entry.startDay === startDay
    );
    if (!bp) return null;

    return { bp, year };
  }

  function getPageBidPeriodText() {
    const label = document.getElementById('Sub0405201008');
    return label ? label.textContent || '' : '';
  }

  /**
   * Compute entry form values using the Bid period displayed on the page.
   * If today falls within that bid period, use today as the start date;
   * otherwise use the displayed bid period's start date.
   */
  function getBidPeriodValuesForPage(date, pageBidPeriodText) {
    const today = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const parsed = parsePageBidPeriodLabel(pageBidPeriodText);

    if (parsed) {
      const { bp, year } = parsed;
      const endYear = bp.endMonth < bp.startMonth ? year + 1 : year;
      const startDate = new Date(year, bp.startMonth - 1, bp.startDay);
      const endDate = new Date(endYear, bp.endMonth - 1, bp.endDay);
      const isTodayInBidPeriod = today >= startDate && today <= endDate;

      if (isTodayInBidPeriod) {
        return {
          untilDate: `${pad2(bp.endMonth)}/${pad2(bp.endDay)}/${endYear}`,
          startDay: pad2(today.getDate()),
          startMonth: MONTH_ABBR[today.getMonth()],
          endDay: pad2(bp.endDay),
          endMonth: MONTH_ABBR[bp.endMonth - 1]
        };
      }

      return {
        untilDate: `${pad2(bp.endMonth)}/${pad2(bp.endDay)}/${endYear}`,
        startDay: pad2(bp.startDay),
        startMonth: MONTH_ABBR[bp.startMonth - 1],
        endDay: pad2(bp.endDay),
        endMonth: MONTH_ABBR[bp.endMonth - 1]
      };
    }

    // Fallback: locate the bid period containing today
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const day = today.getDate();
    const mmdd = month * 100 + day;
    const currentIndex = BID_PERIODS.findIndex((bp) => {
      const start = bp.startMonth * 100 + bp.startDay;
      const end = bp.endMonth * 100 + bp.endDay;
      return mmdd >= start && mmdd <= end;
    });
    const bp = BID_PERIODS[currentIndex >= 0 ? currentIndex : 0];
    return {
      untilDate: `${pad2(bp.endMonth)}/${pad2(bp.endDay)}/${year}`,
      startDay: pad2(day),
      startMonth: MONTH_ABBR[month - 1],
      endDay: pad2(bp.endDay),
      endMonth: MONTH_ABBR[bp.endMonth - 1]
    };
  }

  /**
   * Locate a form element by CSS selector, element ID, or name attribute.
   */
  function findField(identifier) {
    if (!identifier) return null;
    return (
      document.getElementById(identifier) ||
      document.querySelector(`[name="${CSS.escape(identifier)}"]`) ||
      document.querySelector(identifier)
    );
  }

  /**
   * Set the value of a text input or textarea and dispatch events expected by Jacada forms.
   */
  function setInputValue(el, value, options = {}) {
    const { focus = true, allowReadOnly = false } = options;
    if (!el || el.disabled || (el.readOnly && !allowReadOnly)) return false;

    if (focus) {
      el.focus();
    }

    const proto =
      el instanceof HTMLTextAreaElement
        ? HTMLTextAreaElement.prototype
        : HTMLInputElement.prototype;
    const descriptor = Object.getOwnPropertyDescriptor(proto, 'value');
    if (descriptor && descriptor.set) {
      descriptor.set.call(el, String(value));
    } else {
      el.value = String(value);
    }
    el.setAttribute('value', String(value));

    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.dispatchEvent(new KeyboardEvent('keyup', { bubbles: true }));
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  }

  /**
   * Set a Jacada jQuery UI datepicker field without leaving the calendar popup open.
   */
  function setDatepickerValue(fieldId, value) {
    const visibleInput = document.getElementById(`datepicker_${fieldId}`);
    const hiddenInput = document.getElementById(fieldId);

    if (hiddenInput) {
      setInputValue(hiddenInput, value, { focus: false });
    }
    if (visibleInput) {
      visibleInput.style.color = 'black';
      setInputValue(visibleInput, value, { focus: false });
      visibleInput.blur();
    }

    const dpDiv = document.getElementById('ui-datepicker-div');
    if (dpDiv) {
      dpDiv.style.display = 'none';
    }
  }

  /**
   * Set the selected option of a <select> element by option value or visible text.
   */
  function setSelectValue(el, valueOrText) {
    if (!el || el.disabled) return false;

    const target = String(valueOrText).trim().toLowerCase();
    const options = Array.from(el.options || []);
    const match = options.find(
      (opt) =>
        opt.value.trim().toLowerCase() === target ||
        opt.textContent.trim().toLowerCase() === target
    );
    if (!match) return false;

    el.focus();
    el.value = match.value;
    el.dispatchEvent(new Event('change', { bubbles: true }));
    el.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  }

  /**
   * Click a target element safely after focusing it.
   */
  function clickElement(el) {
    if (!el) return false;
    el.focus();
    el.click();
    return true;
  }

  /**
   * Find an <input type="submit"> whose trimmed value matches `text` (case-insensitive),
   * preferring menu link buttons with class `btn16`.
   */
  function findSubmitByValue(text) {
    const target = String(text).trim().toLowerCase();
    const submits = Array.from(document.querySelectorAll('input[type="submit"]')).filter(
      (el) => (el.value || '').trim().toLowerCase() === target
    );
    return submits.find((el) => el.classList && el.classList.contains('btn16')) || submits[0] || null;
  }

  function findHomepagePcsButton() {
    return (
      document.getElementById('Var158') ||
      document.querySelector('input[type="submit"][style*="pcsd.jpg"]')
    );
  }

  function findPcsSlipRequestsButton() {
    return document.getElementById('Sub0803101013') || findSubmitByValue('Slip Requests');
  }

  function findSlipRequestsGreenSlipsButton() {
    return document.getElementById('Sub1002101011') || findSubmitByValue('Green Slips');
  }

  /**
   * Advance the Bid Period dropdown on Slip Requests (SLPM21) to the next option below current.
   */
  function selectNextBidPeriod() {
    const selectEl =
      document.getElementById('BidPeriodBox') ||
      document.querySelector('select[name="cbo_BidPeriodBox"]');
    if (!selectEl || selectEl.disabled || !selectEl.options || selectEl.options.length === 0) {
      return false;
    }

    const nextIndex = selectEl.selectedIndex + 1;
    if (nextIndex < 0 || nextIndex >= selectEl.options.length) {
      return false;
    }

    selectEl.focus();
    selectEl.selectedIndex = nextIndex;
    selectEl.dispatchEvent(new Event('change', { bubbles: true }));
    selectEl.dispatchEvent(new Event('blur', { bubbles: true }));
    return true;
  }

  function findGreenSlipsIbButton() {
    return (
      document.getElementById('Sub0702101024') ||
      findSubmitByValue('In Base Without Conflict')
    );
  }

  function findGreenSlipsOobButton() {
    return (
      document.getElementById('Sub0902101028') ||
      findSubmitByValue('Out Of Base Without Conflict')
    );
  }

  function findEntryForm4SaveButton() {
    return document.getElementById('S2_2201902006_34') || findSubmitByValue('F12 = Save');
  }

  /**
   * Detect the current iCrew screen using the hidden Jacada Formname input,
   * with safe DOM fallbacks when Formname is missing or unrecognized.
   */
  function detectPage() {
    const formnameEl = document.getElementById('Formname');
    const formname = formnameEl && formnameEl.value ? formnameEl.value.trim().toUpperCase() : '';
    if (formname && Object.prototype.hasOwnProperty.call(FORMNAME_MAP, formname)) {
      return FORMNAME_MAP[formname];
    }

    if (findHomepagePcsButton()) {
      return 'homepage';
    }
    if (document.getElementById('Sub0702101024') || document.getElementById('Sub0902101028')) {
      return 'green_slips';
    }
    if (document.getElementById('SDFADDPREFNBR')) {
      return 'slip_woc';
    }
    const subRows = Array.from(document.querySelectorAll('table[id^="Sub"] tr'));
    if (
      subRows.some((row) =>
        (row.textContent || '')
          .replace(/\s+/g, ' ')
          .toUpperCase()
          .includes('WILL YOU FLY INTO NEXT BID PERIOD? (Y/N)')
      )
    ) {
      return 'entry_form_2';
    }
    if (
      subRows.some((row) =>
        (row.textContent || '')
          .replace(/\s+/g, ' ')
          .toUpperCase()
          .includes('WILL YOU BEGIN PREVIOUS BID PERIOD (EARLY REPORT)? (Y/N)')
      )
    ) {
      return 'entry_form_3';
    }
    if (
      document.getElementById('Sub1300203073_6_0') ||
      document.querySelector('input[id^="Sub1300203"][id$="_13_0"][maxlength="3"]')
    ) {
      return 'entry_form_oob';
    }
    if (
      document.getElementById('datepicker_SDFPROCESSUNTILDT') ||
      document.getElementById('SDFPROCESSUNTILDT')
    ) {
      return 'entry_form_ib';
    }
    if (findEntryForm4SaveButton()) {
      return 'entry_form_4';
    }

    return 'unknown';
  }

  /**
   * Count occurrences of the word "CURRENT" inside the request list tables on SLPM3.
   */
  function countCurrentInTables() {
    const tables = Array.from(document.querySelectorAll('table[id^="Sub"]'));
    let count = 0;
    for (const table of tables) {
      const matches = (table.textContent || '').match(/\bCURRENT\b/gi);
      if (matches) {
        count += matches.length;
      }
    }
    return count;
  }

  /**
   * Handle Green Slip WOC / OOB WOC preference selection (SLPM3):
   * count "CURRENT" rows, add 1, select that preference number, and click OK.
   */
  function runSlipWocAction() {
    const nextPref = countCurrentInTables() + 1;
    const selectEl =
      document.getElementById('SDFADDPREFNBR') ||
      document.querySelector('select[name="cbo_SDFADDPREFNBR"]');
    const okBtn =
      document.getElementById('var_OK') ||
      document.querySelector('input[type="submit"][name="btn_var_OK"]') ||
      findSubmitByValue('OK');

    if (setSelectValue(selectEl, String(nextPref))) {
      clickElement(okBtn);
    }
  }

  /**
   * Fill the Green Slip entry form (IB or OOB) using the page's Bid period label.
   * First press fills the form; second press clicks OK.
   */
  function runEntryFormAutofill(isOob) {
    if (entryFormFilled) {
      const okBtn =
        document.getElementById('var_OK') ||
        document.querySelector('input[type="submit"][name="btn_var_OK"]') ||
        findSubmitByValue('OK');
      clickElement(okBtn);
      return;
    }

    const values = getBidPeriodValuesForPage(new Date(), getPageBidPeriodText());

    const startDayInput = document.querySelector('input[id^="Sub1300203"][id$="_0_0"]');
    const startMonthInput = document.querySelector('input[id^="Sub1300203"][id$="_1_0"]');
    const endDayInput = document.querySelector('input[id^="Sub1300203"][id$="_3_0"]');
    const endMonthInput = document.querySelector('input[id^="Sub1300203"][id$="_4_0"]');

    setDatepickerValue('SDFPROCESSUNTILDT', values.untilDate);
    setInputValue(startDayInput, values.startDay);
    setInputValue(startMonthInput, values.startMonth, { focus: false, allowReadOnly: true });
    setInputValue(endDayInput, values.endDay);
    setInputValue(endMonthInput, values.endMonth, { focus: false, allowReadOnly: true });

    if (isOob) {
      const base1Input = document.querySelector('input[id^="Sub1300203"][id$="_6_0"]');
      const startDay2Input = document.querySelector('input[id^="Sub1300203"][id$="_7_0"]');
      const startMonth2Input = document.querySelector('input[id^="Sub1300203"][id$="_8_0"]');
      const endDay2Input = document.querySelector('input[id^="Sub1300203"][id$="_10_0"]');
      const endMonth2Input = document.querySelector('input[id^="Sub1300203"][id$="_11_0"]');
      const base2Input = document.querySelector('input[id^="Sub1300203"][id$="_13_0"]');

      setInputValue(base1Input, 'SLC');
      setInputValue(startDay2Input, values.startDay);
      setInputValue(startMonth2Input, values.startMonth, { focus: false, allowReadOnly: true });
      setInputValue(endDay2Input, values.endDay);
      setInputValue(endMonth2Input, values.endMonth, { focus: false, allowReadOnly: true });
      setInputValue(base2Input, 'LAX');
    }

    entryFormFilled = true;
    void findField;
    void setSelectValue;
  }

  /**
   * Fill Green Slip Additional Info (SLPM14):
   * First press updates every "WILL YOU FLY INTO NEXT BID PERIOD? (Y/N)" row
   * to "Y" and "05"; second press clicks OK.
   */
  function runEntryForm2Action() {
    if (entryForm2Filled) {
      const okBtn =
        document.getElementById('var_OK') ||
        document.querySelector('input[type="submit"][name="btn_var_OK"]') ||
        findSubmitByValue('OK');
      clickElement(okBtn);
      return;
    }

    const rows = Array.from(document.querySelectorAll('tr')).filter((row) =>
      (row.textContent || '')
        .replace(/\s+/g, ' ')
        .toUpperCase()
        .includes('WILL YOU FLY INTO NEXT BID PERIOD? (Y/N)')
    );

    for (const row of rows) {
      const inputs = Array.from(row.querySelectorAll('input[type="text"]'));
      const ynInput =
        inputs.find((el) => el.getAttribute('maxlength') === '1') ||
        inputs.find((el) => {
          const val = (el.value || '').trim().toUpperCase();
          return val === 'N' || val === 'Y';
        });
      const dayInput =
        inputs.find((el) => el.getAttribute('maxlength') === '2') ||
        inputs.find((el) => el !== ynInput && !(el.value || '').trim());

      if (ynInput) {
        setInputValue(ynInput, 'Y');
      }
      if (dayInput) {
        setInputValue(dayInput, '05');
      }
    }

    entryForm2Filled = true;
  }

  /**
   * Fill Green Slip Previous Bid Period (Early Report) (SLPM14A):
   * First press updates every "WILL YOU BEGIN PREVIOUS BID PERIOD (EARLY REPORT)? (Y/N)"
   * row from "N" to "Y"; second press clicks OK.
   */
  function runEntryForm3Action() {
    if (entryForm3Filled) {
      const okBtn =
        document.getElementById('var_OK') ||
        document.querySelector('input[type="submit"][name="btn_var_OK"]') ||
        findSubmitByValue('OK');
      clickElement(okBtn);
      return;
    }

    const rows = Array.from(document.querySelectorAll('tr')).filter((row) =>
      (row.textContent || '')
        .replace(/\s+/g, ' ')
        .toUpperCase()
        .includes('WILL YOU BEGIN PREVIOUS BID PERIOD (EARLY REPORT)? (Y/N)')
    );

    for (const row of rows) {
      const inputs = Array.from(row.querySelectorAll('input[type="text"]'));
      const ynInput =
        inputs.find((el) => el.getAttribute('maxlength') === '1') ||
        inputs.find((el) => {
          const val = (el.value || '').trim().toUpperCase();
          return val === 'N' || val === 'Y';
        });

      if (ynInput) {
        setInputValue(ynInput, 'Y');
      }
    }

    entryForm3Filled = true;
  }

  /**
   * Route the floating action button click based on the current iCrew page.
   */
  function runActionForCurrentPage() {
    const page = detectPage();

    if (page === 'homepage') {
      clickElement(findHomepagePcsButton());
      return;
    }
    if (page === 'pcs') {
      clickElement(findPcsSlipRequestsButton());
      return;
    }
    if (page === 'slip_requests') {
      clickElement(findSlipRequestsGreenSlipsButton());
      return;
    }
    if (page === 'slip_woc') {
      runSlipWocAction();
      return;
    }
    if (page === 'entry_form_ib') {
      runEntryFormAutofill(false);
      return;
    }
    if (page === 'entry_form_oob') {
      runEntryFormAutofill(true);
      return;
    }
    if (page === 'entry_form_2') {
      runEntryForm2Action();
      return;
    }
    if (page === 'entry_form_3') {
      runEntryForm3Action();
      return;
    }
    if (page === 'entry_form_4') {
      clickElement(findEntryForm4SaveButton());
      return;
    }

    if (
      document.getElementById('datepicker_SDFPROCESSUNTILDT') ||
      document.getElementById('SDFPROCESSUNTILDT')
    ) {
      runEntryFormAutofill(Boolean(document.getElementById('Sub1300203073_6_0')));
      return;
    }

    console.debug('[Green Slipper] No action configured for current page:', window.location.href);
  }

  function createIconButton() {
    const button = document.createElement('button');
    button.id = BUTTON_ID;
    button.className = 'gs-fab-button';
    button.type = 'button';
    button.setAttribute('aria-label', 'Green Slipper Next Step');
    button.setAttribute('title', 'Green Slipper Next Step');

    // Green document/form SVG icon (colors remain constant on click)
    button.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
      <polyline points="14 2 14 8 20 8"></polyline>
      <line x1="16" y1="13" x2="8" y2="13"></line>
      <line x1="16" y1="17" x2="8" y2="17"></line>
      <line x1="10" y1="9" x2="8" y2="9"></line>
    </svg>`;

    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      runActionForCurrentPage();
    });

    return button;
  }

  function createTextButton(id, label, title, onClick, extraClass = '') {
    const button = document.createElement('button');
    button.id = id;
    button.className = extraClass ? `gs-fab-button ${extraClass}` : 'gs-fab-button gs-fab-text';
    button.type = 'button';
    button.textContent = label;
    button.setAttribute('aria-label', title);
    button.setAttribute('title', title);

    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
      onClick();
    });

    return button;
  }

  function getUiMode() {
    const page = detectPage();
    if (page === 'slip_requests') return 'slip_requests';
    if (page === 'green_slips') return 'green_slips';
    return 'default';
  }

  /**
   * Ensure the floating bottom-right button(s) match the current screen mode.
   */
  function ensureButton() {
    if (!document.body) return;

    const mode = getUiMode();
    let container = document.getElementById(CONTAINER_ID);

    if (container && container.dataset.gsMode === mode) {
      return;
    }

    if (container) {
      container.remove();
    }

    container = document.createElement('div');
    container.id = CONTAINER_ID;
    container.dataset.gsMode = mode;

    if (mode === 'slip_requests') {
      container.appendChild(
        createTextButton(
          CURRENT_BID_BUTTON_ID,
          'Current Bid',
          'Current Bid — Green Slips',
          () => {
            clickElement(findSlipRequestsGreenSlipsButton());
          },
          'gs-fab-text-multiline'
        )
      );
      container.appendChild(
        createTextButton(
          NEXT_BID_BUTTON_ID,
          'Next Bid',
          'Next Bid — Green Slips',
          () => {
            selectNextBidPeriod();
            clickElement(findSlipRequestsGreenSlipsButton());
          },
          'gs-fab-text-multiline'
        )
      );
    } else if (mode === 'green_slips') {
      container.appendChild(
        createTextButton(IB_BUTTON_ID, 'IB', 'In Base Without Conflict', () => {
          clickElement(findGreenSlipsIbButton());
        })
      );
      container.appendChild(
        createTextButton(OOB_BUTTON_ID, 'OOB', 'Out Of Base Without Conflict', () => {
          clickElement(findGreenSlipsOobButton());
        })
      );
    } else {
      container.appendChild(createIconButton());
    }

    document.body.appendChild(container);
  }

  ensureButton();

  // Keep the button(s) present and matched to the active page if Jacada mutates the body
  const observer = new MutationObserver(() => {
    const mode = getUiMode();
    const existing = document.getElementById(CONTAINER_ID);
    if (!existing || existing.dataset.gsMode !== mode) {
      ensureButton();
    }
  });
  observer.observe(document.body, { childList: true });
})();
