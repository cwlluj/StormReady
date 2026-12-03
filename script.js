const MAX_MEMBERS = 20;   // keep the same number as the limit in server.cpp

// Online the C++ server is on the same address
const API = (location.port === '5500') ? 'http://127.0.0.1:8080' : '';

//checklist page elements
const plusButton = document.getElementById('members-plus');
const valueText = document.getElementById('members-value');
const minusButton = document.getElementById('members-minus');
const waterText = document.getElementById('water-qty');
const foodText = document.getElementById('food-qty');
const powerText = document.getElementById('power-qty');

let members = 1;
let loadingSaved = false; 

// Asks C++ for the water, food and flashlight amounts and shows them
function updateSupplies(){
  fetch(API + '/api/supplies?members=' + members)
    .then(function(response){
      return response.text();
    })
    .then(function(text){
      const numbers = text.split(',');

      waterText.textContent = numbers[0];
      foodText.textContent = numbers[1];
      powerText.textContent = numbers[2];
    })
    .catch(function(error){
      showMessage('Server is not running.');
    });
}

// Saves the headcount and ticked boxes in the local storage 
function saveChecklist(){
  let boxes = '';

  checkboxes.forEach(function(box){
    if (box.checked){
      boxes = boxes + '1';
    } else{
      boxes = boxes + '0';
    }
  });

  localStorage.setItem('members', members);
  localStorage.setItem('boxes', boxes);
}

const checkboxes = document.querySelectorAll('.check-item input');
const progressTitle = document.getElementById('progress-title');
const progressFill = document.getElementById('progress-fill');
const progressText = document.getElementById('progress-text');
const progressBadge = document.getElementById('progress-badge');

// Runs when a box is ticked
function updateProgress(){
  saveChecklist();
  let boxes = '';

  checkboxes.forEach(function(box){
    if (box.checked){
      boxes = boxes + '1';
    } else{
      boxes = boxes + '0';
    }
  });

  fetch(API + "/api/count?boxes=" + boxes)
    .then(function(response){
      return response.text();
    })
    .then(function(text){
      const done = Number(text);
      const total = checkboxes.length;
      const percent = Math.round((done/total)*100);

      progressTitle.textContent = percent + '% Prepared';
      progressFill.style.width = percent + '%';
      progressText.textContent = done + ' of ' + total + ' essential items packed';

      if (progressBadge){
        if (done === total && total > 0){
          progressBadge.textContent = 'READY';
          progressBadge.classList.add('badge-ready');
        } else{
          progressBadge.textContent = 'INCOMPLETE';
          progressBadge.classList.remove('badge-ready');
        }
      }

      return fetch(API + '/api/message?boxes=' + boxes);
    })
    .then(function(response){
      return response.text();
    })
    .then(function(message){
      if (loadingSaved){
        loadingSaved = false;
      } else {
        showMessage(message);
      }
    })
    .catch(function(){
      loadingSaved = false;
      showMessage('Server is not running')
    });
}

const toast = document.getElementById('toast');
let toastTimer;

// Shows the message box in the middle of the screen.
function showMessage(text){
  if (!toast) return;
  toast.textContent = text;
  toast.classList.add('show');

  clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){
    toast.classList.remove('show');
  }, 2500);
}

const clearButton = document.getElementById('clear-btn');

// Puts back the saved headcount and ticked boxes when the page opens
function loadChecklist(){
  const savedMembers = localStorage.getItem('members');
  const savedBoxes = localStorage.getItem('boxes');

  if (savedMembers){
    members = Math.min(Math.max(Number(savedMembers) || 1, 1), MAX_MEMBERS);
    valueText.textContent = members;
    updateSupplies();
  }

  if (savedBoxes){
    for (let i = 0; i < checkboxes.length; i++){
      checkboxes[i].checked = (savedBoxes[i] === '1');
    }
    loadingSaved = true;
    updateProgress();
  }
}

// Disables + at the maximum and - at 1
function updateMemberButtons(){
  plusButton.disabled = members >= MAX_MEMBERS;
  minusButton.disabled = members <= 1;
  plusButton.title = (members >= MAX_MEMBERS) ? 'Maximum of ' + MAX_MEMBERS + ' members' : '';
}

// Only runs on the checklist page (where the + button exists)
if (plusButton){
  plusButton.addEventListener('click', function(){
    if (members < MAX_MEMBERS){
      members = members + 1;
      valueText.textContent = members;
      updateSupplies();
      saveChecklist();
      updateMemberButtons();
    }
  });

  minusButton.addEventListener('click', function(){
    if (members > 1){
      members = members - 1;
      valueText.textContent = members;
      updateSupplies();
      saveChecklist();
      updateMemberButtons();
    }
  });

  checkboxes.forEach(function(box){
    box.addEventListener('change', updateProgress);
  });

  clearButton.addEventListener('click', function(){
    checkboxes.forEach(function(box){
      box.checked = false;
    });

    updateProgress();
  });

  loadChecklist();
  updateMemberButtons();
}

//home page elements
const homeTitle = document.getElementById('home-title');

// Fills the Home page from the saved checklist
function loadHome(){
  const savedMembers = Math.min(Number(localStorage.getItem('members')) || 1, MAX_MEMBERS);
  const savedBoxes = localStorage.getItem('boxes') || '0000000000';

  const homeMembers = document.getElementById('home-members');
  if (homeMembers){
    homeMembers.textContent = savedMembers + (savedMembers === 1 ? ' member' : ' members');
  }

  // Ask C++ server for water and food amounts
  fetch(API + '/api/supplies?members=' + savedMembers)
    .then(function(res){ return res.text(); })
    .then(function(text){
      const numbers = text.split(',');
      document.getElementById('home-water').textContent = numbers[0] + ' Gal';
      document.getElementById('home-food').textContent = numbers[1] + ' Cans';
    });

  fetch(API + '/api/count?boxes=' + savedBoxes)
    .then(function(res){ return res.text(); })
    .then(function(text){
      const done = Number(text);
      const total = savedBoxes.length;
      const percent = Math.round((done / total) * 100);

      homeTitle.textContent = percent + '% Prepared';
      document.getElementById('home-fill').style.width = percent + '%';
      document.getElementById('home-text').textContent = done + ' of ' + total + ' essential items packed';

      const homeBadge = document.getElementById('home-badge');
      if (done === total && total > 0){
        homeBadge.textContent = 'READY';
        homeBadge.classList.add('badge-ready');
      } else {
        homeBadge.textContent = 'INCOMPLETE';
        homeBadge.classList.remove('badge-ready');
      }
    });

  // Slices of the saved boxes for the category cards, in card order
  const slices = [
    savedBoxes.slice(0, 3),
    savedBoxes.slice(5, 8),
    savedBoxes.slice(3, 5),
    savedBoxes.slice(8, 10)
  ];

  slices.forEach(function(part, index){
    fetch(API + '/api/count?boxes=' + part)
      .then(function(res){ return res.text(); })
      .then(function(text){
        const el = document.getElementById('cat-' + index);
        if (el){
          el.textContent = Number(text) + '/' + part.length + ' Packed';
        }
      });
  });
}

if (homeTitle){
  loadHome();
}

//location button and text on the home page
const gpsBtn = document.getElementById('gps-btn');
const gpsText = document.getElementById('gps-text');

// "Santa Rosa" -> "Sta. Rosa"
function shortName(name){
  return name
    .replace(/^City of /i, '')
    .replace(/ City$/i, '')
    .replace(/^Santa /i, 'Sta. ')
    .replace(/^Santo /i, 'Sto. ');
}

// Getting the user's location 
function findLocation(){
  if (!navigator.geolocation){
    gpsText.textContent = 'GPS Unsupported';
    return;
  }

  if (!localStorage.getItem('place')){
    gpsText.textContent = 'Locating...';
  }

  navigator.geolocation.getCurrentPosition(
    function(pos){
      const lat = pos.coords.latitude.toFixed(4);
      const lon = pos.coords.longitude.toFixed(4);
      localStorage.setItem('coords', lat + ',' + lon);

      fetch('https://nominatim.openstreetmap.org/reverse?format=json&zoom=16&lat=' + lat + '&lon=' + lon)
        .then(function(res){
          return res.json();
        })
        .then(function(data){
          const a = data.address || {};
          const city = a.city || a.town || a.municipality || a.village || '';
          const province = (a.province || a.county || a.state_district || a.state || '').replace(/^Province of /i, '');

          const parts = [shortName(city), province].filter(Boolean);
          if (parts.length === 2 && parts[0] === parts[1]){
            parts.pop();
          }

          const label = parts.join(', ') || (lat + ',' + lon);
          localStorage.setItem('place', label);
          gpsText.textContent = label;
          gpsBtn.title = data.display_name || label;
        })
        .catch(function(){
          gpsText.textContent = localStorage.getItem('place') || (lat + ',' + lon);
        });
    },
    function(){
      if (!localStorage.getItem('place')){
        gpsText.textContent = 'Location Blocked';
      }
    }
  );
}

if (gpsBtn){
  const savedPlace = localStorage.getItem('place');
  if (savedPlace){
    gpsText.textContent = savedPlace;
  }

  // clicking opens Google Maps at your coordinates
  gpsBtn.addEventListener('click', function(){
    const coords = localStorage.getItem('coords');
    if (coords){
      window.open('https://www.google.com/maps?q=' + coords, '_blank');
    } else {
      findLocation();
    }
  });

  findLocation();   // runs automatically when the page loads
}