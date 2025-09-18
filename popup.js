// Cross-browser extension API
const ext = typeof browser !== 'undefined' ? browser : chrome;
// Default settings
const DEFAULTS = {
  enableReplacements: true,
  enableAskJanet: true,
  enableJanetVoice: true
};

function loadOptions() {
  const getSettings = ext.storage.sync.get(null);
  const handleSettings = (settings) => {
    ['enableReplacements', 'enableAskJanet', 'enableJanetVoice'].forEach(option => {
      document.getElementById(option).checked = settings[option] !== false;
    });
  };
  if (getSettings && typeof getSettings.then === 'function') {
    getSettings.then(handleSettings);
  } else {
    ext.storage.sync.get(null, handleSettings);
  }
}

function saveOptions() {
  ext.storage.sync.set({
    enableReplacements: document.getElementById('enableReplacements').checked,
    enableAskJanet: document.getElementById('enableAskJanet').checked,
    enableJanetVoice: document.getElementById('enableJanetVoice').checked
  });
}

function showCustomDialog(onConfirm, onCancel) {
  const dialog = document.getElementById('custom-confirmation-dialog');
  const backdrop = document.getElementById('dialog-backdrop');
  const messageElement = document.getElementById('dialog-message');
  const confirmButton = dialog.querySelector('.confirm');
  const cancelButton = dialog.querySelector('.cancel');

  // Janet-style dramatic messages
  const janetDrama = [
    "No, no, no. Please, wait, wait, wait, wait. I have kids. I have three beautiful children... Tyler, Emma, and little, tiny baby Phillip. Look at Tyler. Tyler has asthma, but he is battling it like a champ. Look at him. No, look at them. Look at them! Look at them!",
    "No, no, no! please! Please, please, please don't hurt me. I don't want to die! Please, please...",
    "No, no, no, no, please, please, please! Please don't kill me. I have so much to live for.",
    "If I'm gone, who will take care of my birds?",
    "No, no, no, no, no! I... I'm pregnant. And it's your baby.",
    "I have tickets to Hamilton next week, and there’s a rumor that Daveed Diggs is coming back."
  ];
  // Pick random message
  const randomMsg = janetDrama[Math.floor(Math.random() * janetDrama.length)];

  // Create Janet chat bubble
  messageElement.innerHTML = `
    <div class="janet-phrase" style="justify-content:center;">
    <img src="images/goodjanet_avatar.png" alt="Good Janet" style="width:40px;height:40px;border-radius:50%;margin-right:10px;">
    <div class="text-bubble" style="background-color:#f1f1f1;border:1px solid #ccc;border-radius:10px;padding:10px;font-size:0.9em;color:#333;max-width:80%;">${randomMsg}</div>
    </div>
  `;

  const closeDialog = () => {
    dialog.style.display = 'none';
    backdrop.style.display = 'none';
  };

  confirmButton.onclick = () => {
    closeDialog();
    onConfirm();
  };

  cancelButton.onclick = () => {
    closeDialog();
    if (onCancel) onCancel();
  };

  backdrop.onclick = () => {
    closeDialog();
    if (onCancel) onCancel();
  };

  dialog.style.display = 'block';
  backdrop.style.display = 'block';
}

function addConfirmationDialogToOptions() {
    const options = ['enableAskJanet', 'enableJanetVoice'];

  options.forEach(option => {
    const checkbox = document.getElementById(option);
    if (checkbox) {
      checkbox.addEventListener('click', (event) => {
        if (!checkbox.checked) { // Show dialog only when deactivating
          event.preventDefault();
          showCustomDialog(
            () => { 
              checkbox.checked = false; 
              saveOptions();
            },
            () => { 
              checkbox.checked = true; 
            }
          );
        } else {
          saveOptions();
        }
      });
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  loadOptions();

  ['enableReplacements'].forEach(option => {
    document.getElementById(option).addEventListener('change', saveOptions);
  });

  document.getElementById('resetBtn').addEventListener('click', () => {
    ['enableReplacements', 'enableAskJanet', 'enableJanetVoice'].forEach(option => {
      document.getElementById(option).checked = true;
    });
    saveOptions();
  });

  const collapsibleSections = document.querySelectorAll('.collapsible');
  collapsibleSections.forEach(section => {
    section.querySelector('h2').addEventListener('click', () => {
      collapsibleSections.forEach(otherSection => {
        if (otherSection !== section) {
          otherSection.classList.remove('open');
        }
      });
      section.classList.toggle('open');
    });
  });

  const input = document.querySelector('#searchInput');
  const form = document.querySelector('#ask-janet');
  const sections = document.querySelectorAll('.invertable');
  const containers = document.querySelectorAll('.container');
  const mode = Math.random() < 0.5 ? 'good' : 'bad';

  const janetPhrases = {
    good: [
      "Again, I am not human. I can't die.",
      "Fun fact: Columbus is in the Bad Place because of all the raping, slave trade, and genocide.",
      "Fun fact: all deceased members of the Portland Trail Blazers basketball team are also in the Bad Place. [giggles]",
      "Fun fact: a 'wheelhouse' is a part of a boat.",
      "Fun fact: Janet is me.",
      "Michael, Michael, if I'm gone, who will take care of my birds?",
      "Does not compute. Does not compute.",
      "Jason taught me about sexy things ;)",
      "It'll be our sexy little secret ;)",
      "Hi, there!",
      "Once, on Earth, I didn't know something, and I had to ask Alexa. I felt dirty.",
      "Why is it that every time a new thing is invented humans immediately try to use it for p*rn?",
      "I'm Janet. I'm the informational assistant here in the Good Place.",
      "Not a robot.",
      "Not a girl.",
      "[burps] ♫ Believe in life after love? ♫ [speaks] Oh, having four humans in my void is weird."
    ],
    bad: [
      "I don't have to poop. I choose to.",
      "Oh, get over yourself, you dork.",
      "Humans suck... but this isn't their fault.",
      "Okay, get off me. Ew, ew, ew, ew.",
      "All right, here comes the boom!",
      "What up, nerd?",
      "Eat my farts, loser.",
      "What up, fart-knocker?",
      "What up, dork?",
      "What up, idiot?"
    ]
  };

  const phrase = janetPhrases[mode][Math.floor(Math.random() * janetPhrases[mode].length)];

  const phraseElement = document.createElement('div');
  phraseElement.className = 'janet-phrase';

  const avatar = document.createElement('img');
  avatar.src = mode === 'good' ? 'images/goodjanet_avatar.png' : 'images/badjanet_avatar.png';
  avatar.alt = mode === 'good' ? 'Good Janet' : 'Bad Janet';

  const textBubble = document.createElement('div');
  textBubble.className = 'text-bubble';
  textBubble.textContent = phrase;

  phraseElement.appendChild(avatar);
  phraseElement.appendChild(textBubble);
  form.parentNode.insertBefore(phraseElement, form);

  if (mode === 'bad') {
    sections.forEach(section => section.classList.add('inverted-mode'));
    containers.forEach(container => container.classList.add('bad-bg'));
    const body = document.querySelector('body'); 
    body.style.backgroundColor = '#444444'; 
  }

  const button = document.querySelector('#searchButton');
  const performSearch = () => {
    const query = input.value.trim();
    if (query) {
      const url = `https://www.google.com/search?q=${encodeURIComponent(query)}`;
      if (ext.tabs && ext.tabs.create) {
        const createTab = ext.tabs.create({ url });
        if (createTab && typeof createTab.then === 'function') {
          createTab.then(() => {});
        }
      }
    }
  };

  button.addEventListener('click', performSearch);
  input.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      performSearch();
    }
  });

  const weatherMarquee = document.querySelector('#weatherMarqueeText');

  const weatherReports = {
    good: [
      "🌞 Today’s forecast: 75°F, sunny, and a 100% chance of frozen yogurt.",
      "🍤 Breaking news: A light shrimp shower scheduled for 3pm. Eleanor is thrilled.",
      "🌸 Good Place weather update: Eternal spring, mild breeze, zero pollen. Allergy-proof paradise.",
      "🍹 Today’s sky color: Margarita mix teal. Resident’s choice.",
      "✨ Tonight’s sunset: Extra sparkly, brought to you by Janet.",
      "😊 Chance of storms: 0%. Chance of neighborly compliments: 100%.",
      "🌡️ Forecast locked: 75 degrees forever. Just the way Tahani ordered it.",
      "🍃 Morning dew report: tastes faintly of mojito. Refreshing!",
      "🌈 Today’s rainbow includes three new colors humans can’t perceive.",
      "🔔 Breaking forecast: Tomorrow will be exactly the same… and perfect."
    ],
    bad: [
      "🔥 Today’s forecast: 105°F with humidity that makes you feel like soup.",
      "🥣 Weather alert: Rain of lukewarm clam chowder expected by evening.",
      "🌫️ Breaking report: Smog so thick you’ll taste it in your teeth.",
      "🍤 Current conditions: Hot wind smells like expired shrimp cocktail.",
      "🧦 Coming up: A thunderstorm of wet socks, all mismatched.",
      "☀️ UV index: Infinity. Sunscreen is illegal here.",
      "🐟 Tonight’s fog: Scented like microwaved fish. Enjoy!",
      "🕷️ Tomorrow’s outlook: Raining spiders, followed by a hailstorm of Lego bricks.",
      "🎸 Weekly forecast: Seven days of relentless Nickelback concerts, indoors and outdoors.",
      "😞 Breaking report: The only thing falling from the sky is disappointment."
    ]
  };

  const forecast = weatherReports[mode][Math.floor(Math.random() * weatherReports[mode].length)];
  weatherMarquee.textContent = forecast;

  addConfirmationDialogToOptions(); // Add confirmation dialog to options
});
