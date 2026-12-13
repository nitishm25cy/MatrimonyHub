
/* ==========================================
   MATRIMONY HUB
   Complete Application JavaScript
========================================== */

const $ = id => document.getElementById(id);

const STORAGE_KEY = 'matrimonyhub-clients-v2';

const seedClients = [
  {
    id: 'MH-0248',
    name: 'Ananya Rao',
    gender: 'Female',
    age: 27,
    location: 'Coimbatore, Tamil Nadu',
    joined: '2026-12-10',
    status: 'Active',
    education: 'M.Tech',
    occupation: 'Product Designer',
    marital: 'Never married',
    about: 'Creative professional who enjoys travelling, reading and spending time with family.'
  },
  {
    id: 'MH-0247',
    name: 'Arjun Mehta',
    gender: 'Male',
    age: 30,
    location: 'Chennai, Tamil Nadu',
    joined: '2026-12-09',
    status: 'Active',
    education: 'MBA',
    occupation: 'Business Analyst',
    marital: 'Never married',
    about: 'Career-focused, family-oriented and interested in music and fitness.'
  },
  {
    id: 'MH-0246',
    name: 'Kavya Iyer',
    gender: 'Female',
    age: 26,
    location: 'Bengaluru, Karnataka',
    joined: '2026-12-08',
    status: 'Under review',
    education: 'B.E. Computer Science',
    occupation: 'Software Engineer',
    marital: 'Never married',
    about: 'Enjoys technology, classical music and exploring new places.'
  },
  {
    id: 'MH-0245',
    name: 'Rohan Kapoor',
    gender: 'Male',
    age: 29,
    location: 'Hyderabad, Telangana',
    joined: '2026-12-07',
    status: 'Active',
    education: 'M.Com',
    occupation: 'Finance Manager',
    marital: 'Never married',
    about: 'Friendly and practical, with an interest in books and sports.'
  },
  {
    id: 'MH-0244',
    name: 'Meera Nair',
    gender: 'Female',
    age: 28,
    location: 'Kochi, Kerala',
    joined: '2026-12-06',
    status: 'Inactive',
    education: 'M.Sc',
    occupation: 'Lecturer',
    marital: 'Never married',
    about: 'Values family time, learning and community activities.'
  },
  {
    id: 'MH-0243',
    name: 'Vikram Shah',
    gender: 'Male',
    age: 31,
    location: 'Coimbatore, Tamil Nadu',
    joined: '2026-12-05',
    status: 'Active',
    education: 'B.Tech',
    occupation: 'Project Manager',
    marital: 'Never married',
    about: 'Enjoys travel, cooking and outdoor activities.'
  }
];


/* ==========================================
   APPLICATION DATA
========================================== */

function loadClients() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (stored) {
      const parsed = JSON.parse(stored);

      if (Array.isArray(parsed)) {
        return parsed;
      }
    }
  } catch (error) {
    console.error('Unable to load client data:', error);
  }

  return [...seedClients];
}

let clients = loadClients();

let deleteTarget = null;

let toastTimer;


/* ==========================================
   COMMON HELPERS
========================================== */

function notify(message) {
  const toast = $('toast');

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(toastTimer);

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 2400);
}


function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));

  updateCounts();
  renderRecent();
  renderDirectory();
  renderMatchOptions();

  if ($('matchesPage').classList.contains('active')) {
    renderMatches();
  }
}


function initials(name) {
  return String(name || '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase();
}


function avatarClass(name) {
  const colors = [
    'avatar-rose',
    'avatar-blue',
    'avatar-gold',
    'avatar-green',
    'avatar-violet',
    'avatar-teal'
  ];

  let total = 0;

  for (const character of name) {
    total += character.charCodeAt(0);
  }

  return colors[total % colors.length];
}


function statusClass(status) {
  return status === 'Active'
    ? 'status-active'
    : status === 'Inactive'
      ? 'status-inactive'
      : 'status-review';
}


function prettyDate(date) {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
}


function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}


/* ==========================================
   DASHBOARD STATISTICS
========================================== */

function updateCounts() {
  $('totalClients').textContent = clients.length;

  $('chartTotal').innerHTML =
    `${clients.length} <span class="summary-up">↗ 12.8%</span>`;

  $('directoryTotal').textContent = clients.length;

  $('directoryActive').textContent =
    clients.filter(client => client.status === 'Active').length;

  $('directoryReview').textContent =
    clients.filter(client => client.status === 'Under review').length;

  $('directoryInactive').textContent =
    clients.filter(client => client.status === 'Inactive').length;

  $('navClientCount').textContent = clients.length;
}


function renderRecent() {
  const recent = clients
    .slice()
    .sort((a, b) => b.joined.localeCompare(a.joined))
    .slice(0, 4);

  $('recentClients').innerHTML = recent.map(client => `
    <tr>
      <td>
        <div class="client-cell">
          <div class="avatar ${avatarClass(client.name)}">
            ${initials(client.name)}
          </div>

          <div>
            <strong>${escapeHTML(client.name)}</strong>
            <small>${escapeHTML(client.gender)} · ${client.age} years</small>
          </div>
        </div>
      </td>

      <td>${escapeHTML(client.id)}</td>

      <td>${prettyDate(client.joined)}</td>

      <td>
        <span class="status-pill ${statusClass(client.status)}">
          ${escapeHTML(client.status)}
        </span>
      </td>
    </tr>
  `).join('');
}


/* ==========================================
   CLIENT DIRECTORY
========================================== */

function renderDirectory() {
  const query = $('clientSearch').value.trim().toLowerCase();

  const gender = $('genderFilter').value;

  const status = $('statusFilter').value;

  const filtered = clients
    .filter(client => {
      const searchable =
        `${client.name} ${client.id} ${client.location}`.toLowerCase();

      return (
        (!query || searchable.includes(query)) &&
        (!gender || client.gender === gender) &&
        (!status || client.status === status)
      );
    })
    .sort((a, b) => b.joined.localeCompare(a.joined));


  $('directoryRows').innerHTML = filtered.length

    ? filtered.map(client => `
        <tr>

          <td>
            <div class="client-cell">

              <div class="avatar ${avatarClass(client.name)}">
                ${initials(client.name)}
              </div>

              <div>
                <strong>${escapeHTML(client.name)}</strong>
                <small>${escapeHTML(client.occupation || 'Occupation not added')}</small>
              </div>

            </div>
          </td>

          <td>${escapeHTML(client.id)}</td>

          <td>${escapeHTML(client.gender)} · ${client.age}</td>

          <td>${escapeHTML(client.location)}</td>

          <td>${prettyDate(client.joined)}</td>

          <td>
            <span class="status-pill ${statusClass(client.status)}">
              ${escapeHTML(client.status)}
            </span>
          </td>

          <td>
            <div class="action-group">

              <button
                class="mini-action"
                data-action="view"
                data-id="${escapeHTML(client.id)}"
              >View</button>

              <button
                class="mini-action"
                data-action="edit"
                data-id="${escapeHTML(client.id)}"
              >Edit</button>

              <button
                class="mini-action"
                data-action="delete"
                data-id="${escapeHTML(client.id)}"
                aria-label="Delete ${escapeHTML(client.name)}"
              >✕</button>

            </div>
          </td>

        </tr>
      `).join('')

    : `
      <tr>
        <td colspan="7" class="empty-row">
          No client profiles match these filters.
        </td>
      </tr>
    `;


  $('resultCount').textContent =
    `Showing ${filtered.length} of ${clients.length} profiles`;
}


/* ==========================================
   PAGE NAVIGATION
========================================== */

function showPage(page) {
  document.querySelectorAll('.page-view').forEach(element => {
    element.classList.remove('active');
  });

  const knownPages = [
    'dashboard',
    'clients',
    'registration',
    'matches'
  ];

  const target = knownPages.includes(page)
    ? $(page + 'Page')
    : $('placeholderPage');

  target.classList.add('active');


  const labels = {
    dashboard: 'Dashboard',
    clients: 'Client Directory',
    registration: 'Register Client',
    matches: 'Matchmaking'
  };

  const label = labels[page] ||
    page.charAt(0).toUpperCase() + page.slice(1);


  $('breadcrumbTitle').textContent = label;

  $('placeholderTitle').textContent = label;


  document.querySelectorAll('.nav-link[data-page]').forEach(link => {
    link.classList.toggle(
      'active',
      link.dataset.page === page
    );
  });


  $('sidebar').classList.remove('open');

  $('mobileOverlay').classList.remove('show');


  if (page === 'clients') {
    renderDirectory();
  }

  if (page === 'registration' && !$('editId').value) {
    resetForm();
  }

  if (page === 'matches') {
    renderMatchOptions();
    renderMatches();
  }


  window.scrollTo({
    top: 0,
    behavior: 'smooth'
  });
}


/* ==========================================
   NAVIGATION EVENT LISTENERS
========================================== */

document.querySelectorAll('[data-page]').forEach(link => {
  link.addEventListener('click', event => {
    event.preventDefault();

    showPage(link.dataset.page);
  });
});


document.querySelectorAll('[data-go]').forEach(button => {
  button.addEventListener('click', () => {
    showPage(button.dataset.go);
  });
});


/* ==========================================
   DIRECTORY FILTER EVENTS
========================================== */

$('clientSearch').addEventListener('input', renderDirectory);

$('genderFilter').addEventListener('change', renderDirectory);

$('statusFilter').addEventListener('change', renderDirectory);


$('clearFilters').addEventListener('click', () => {
  $('clientSearch').value = '';
  $('genderFilter').value = '';
  $('statusFilter').value = '';

  renderDirectory();
});


/* ==========================================
   DIRECTORY ACTIONS
========================================== */

$('directoryRows').addEventListener('click', event => {
  const button = event.target.closest('[data-action]');

  if (!button) return;

  const client = clients.find(
    item => item.id === button.dataset.id
  );

  if (!client) return;


  if (button.dataset.action === 'view') {
    viewProfile(client);
  }


  if (button.dataset.action === 'edit') {
    editProfile(client);
  }


  if (button.dataset.action === 'delete') {
    deleteTarget = client.id;

    $('confirmModal').classList.add('show');
  }
});


/* ==========================================
   CLIENT REGISTRATION
========================================== */

function resetForm() {
  $('clientForm').reset();

  $('editId').value = '';

  $('formHeading').textContent = 'Register a Client';

  $('saveClient').textContent = 'Save client profile →';

  $('profileStatus').value = 'Active';
}


function editProfile(client) {
  showPage('registration');

  $('editId').value = client.id;

  $('fullName').value = client.name;

  $('gender').value = client.gender;

  $('age').value = client.age;

  $('location').value = client.location;

  $('education').value = client.education || '';

  $('occupation').value = client.occupation || '';

  $('marital').value = client.marital || 'Never married';

  $('profileStatus').value = client.status;

  $('about').value = client.about || '';

  $('formHeading').textContent = 'Edit Client Profile';

  $('saveClient').textContent = 'Update profile →';
}


$('clientForm').addEventListener('submit', event => {
  event.preventDefault();

  const id = $('editId').value;

  const existingClient = clients.find(client => client.id === id);

  const nextNumber = Math.max(
    0,
    ...clients.map(client => Number(client.id.split('-')[1]) || 0)
  ) + 1;


  const record = {
    id: id || `MH-${String(nextNumber).padStart(4, '0')}`,

    name: $('fullName').value.trim(),

    gender: $('gender').value,

    age: Number($('age').value),

    location: $('location').value.trim(),

    education: $('education').value.trim(),

    occupation: $('occupation').value.trim(),

    marital: $('marital').value,

    status: $('profileStatus').value,

    about: $('about').value.trim(),

    joined: existingClient
      ? existingClient.joined
      : new Date().toISOString().slice(0, 10)
  };


  if (id) {
    clients = clients.map(client =>
      client.id === id ? record : client
    );

    notify('Client profile updated successfully.');

  } else {
    clients.unshift(record);

    notify('New client profile added successfully.');
  }


  save();

  resetForm();

  showPage('clients');
});


/* ==========================================
   PROFILE DETAILS MODAL
========================================== */

function viewProfile(client) {
  $('profileDetails').innerHTML = `

    <div class="profile-header">

      <div class="avatar ${avatarClass(client.name)}">
        ${initials(client.name)}
      </div>

      <div>
        <h2>${escapeHTML(client.name)}</h2>

        <p>
          ${escapeHTML(client.id)} ·
          <span class="status-pill ${statusClass(client.status)}">
            ${escapeHTML(client.status)}
          </span>
        </p>
      </div>

    </div>


    <div class="detail-grid">

      ${[
        ['Gender', client.gender],
        ['Age', client.age + ' years'],
        ['Location', client.location],
        ['Education', client.education || 'Not provided'],
        ['Occupation', client.occupation || 'Not provided'],
        ['Marital status', client.marital || 'Not provided'],
        ['Joined date', prettyDate(client.joined)]
      ].map(([key, value]) => `
        <div class="detail-item">
          <span>${escapeHTML(key)}</span>
          <strong>${escapeHTML(value)}</strong>
        </div>
      `).join('')}

    </div>


    <div class="detail-about">
      <span>About client</span>

      <p>
        ${escapeHTML(client.about || 'No introduction has been added yet.')}
      </p>
    </div>


    <div class="form-actions">
      <button class="button button-light" id="modalEdit">
        Edit profile
      </button>
    </div>

  `;


  $('profileModal').classList.add('show');


  $('modalEdit').addEventListener('click', () => {
    $('profileModal').classList.remove('show');

    editProfile(client);
  });
}


$('closeModal').addEventListener('click', () => {
  $('profileModal').classList.remove('show');
});


$('profileModal').addEventListener('click', event => {
  if (event.target === $('profileModal')) {
    $('profileModal').classList.remove('show');
  }
});


/* ==========================================
   DELETE CLIENT
========================================== */

$('cancelDelete').addEventListener('click', () => {
  $('confirmModal').classList.remove('show');

  deleteTarget = null;
});


$('confirmDelete').addEventListener('click', () => {
  if (deleteTarget) {
    clients = clients.filter(
      client => client.id !== deleteTarget
    );

    save();

    notify('Client profile deleted.');
  }

  deleteTarget = null;

  $('confirmModal').classList.remove('show');
});


/* ==========================================
   GLOBAL SEARCH
========================================== */

$('globalSearch').addEventListener('input', event => {
  const query = event.target.value.trim();

  if (query) {
    showPage('clients');

    $('clientSearch').value = query;

    renderDirectory();
  }
});


/* ==========================================
   CSV REPORT EXPORT
========================================== */

$('exportReport').addEventListener('click', () => {
  const rows = [
    [
      'Profile ID',
      'Name',
      'Gender',
      'Age',
      'Location',
      'Education',
      'Occupation',
      'Status',
      'Joined'
    ],

    ...clients.map(client => [
      client.id,
      client.name,
      client.gender,
      client.age,
      client.location,
      client.education,
      client.occupation,
      client.status,
      client.joined
    ])
  ];


  const csv = rows.map(row =>
    row.map(value =>
      `"${String(value ?? '').replaceAll('"', '""')}"`
    ).join(',')
  ).join('\n');


  const blob = new Blob(
    [csv],
    { type: 'text/csv;charset=utf-8' }
  );

  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');

  link.href = url;

  link.download = 'matrimonyhub-clients.csv';

  link.click();

  URL.revokeObjectURL(url);

  notify('Client report exported as CSV.');
});


/* ==========================================
   DARK MODE
========================================== */

$('themeToggle').addEventListener('click', () => {
  document.body.classList.toggle('dark');

  localStorage.setItem(
    'matrimonyhub-theme',
    document.body.classList.contains('dark') ? 'dark' : 'light'
  );

  notify(
    document.body.classList.contains('dark')
      ? 'Dark mode enabled'
      : 'Light mode enabled'
  );
});


if (localStorage.getItem('matrimonyhub-theme') === 'dark') {
  document.body.classList.add('dark');
}


/* ==========================================
   NOTIFICATIONS
========================================== */

$('notificationButton').addEventListener('click', () => {
  notify('You have 12 unread inquiries.');
});


/* ==========================================
   MOBILE NAVIGATION
========================================== */

$('menuToggle').addEventListener('click', () => {
  $('sidebar').classList.toggle('open');

  $('mobileOverlay').classList.toggle('show');
});


$('mobileOverlay').addEventListener('click', () => {
  $('sidebar').classList.remove('open');

  $('mobileOverlay').classList.remove('show');
});


/* ==========================================
   KEYBOARD SHORTCUTS
========================================== */

document.addEventListener('keydown', event => {

  if (
    (event.ctrlKey || event.metaKey) &&
    event.key.toLowerCase() === 'k'
  ) {
    $('globalSearch').focus();

    event.preventDefault();
  }


  if (event.key === 'Escape') {
    $('profileModal').classList.remove('show');

    $('confirmModal').classList.remove('show');
  }

});


/* ==========================================
   MATCHMAKING MODULE
========================================== */


/* Populate the client dropdown */

function renderMatchOptions() {
  const select = $('matchProfileSelect');

  const previousValue = select.value;

  const activeClients = clients.filter(
    client => client.status === 'Active'
  );

  select.innerHTML = `
    <option value="">Choose a client profile</option>

    ${activeClients.map(client => `
      <option value="${escapeHTML(client.id)}">
        ${escapeHTML(client.name)} (${escapeHTML(client.id)})
      </option>
    `).join('')}
  `;


  if (activeClients.some(client => client.id === previousValue)) {
    select.value = previousValue;
  }
}


/* Find the selected client */

function getSelectedMatchClient() {
  const selectedId = $('matchProfileSelect').value;

  return clients.find(client => client.id === selectedId);
}


/* Set default age filters */

function setDefaultMatchFilters(client) {
  if (!client) return;

  $('matchMinAge').value = Math.max(18, client.age - 5);

  $('matchMaxAge').value = Math.min(80, client.age + 5);

  $('matchLocation').value = '';

  $('matchSort').value = 'score';
}


/* Calculate a sample score from available profile fields */

function calculateCompatibility(client, candidate, filters) {

  let score = 0;


  // 1. Age preference: maximum 35 points

  const age = Number(candidate.age);

  if (
    age >= filters.minAge &&
    age <= filters.maxAge
  ) {
    score += 35;
  } else {
    const distance = Math.min(
      Math.abs(age - filters.minAge),
      Math.abs(age - filters.maxAge)
    );

    score += Math.max(0, 35 - distance * 5);
  }


  // 2. Location: maximum 25 points

  const clientCity = client.location
    .split(',')[0]
    .trim()
    .toLowerCase();

  const candidateCity = candidate.location
    .split(',')[0]
    .trim()
    .toLowerCase();

  const preferredLocation = filters.location.toLowerCase();


  if (preferredLocation) {
    const candidateLocation = candidate.location.toLowerCase();

    score += candidateLocation.includes(preferredLocation)
      ? 25
      : 0;

  } else if (clientCity && clientCity === candidateCity) {
    score += 25;

  } else {
    score += 12;
  }


  // 3. Education information: maximum 20 points

  if (candidate.education && client.education) {
    score += 20;

  } else if (candidate.education || client.education) {
    score += 10;
  }


  // 4. Profile information: maximum 20 points

  let completeness = 0;

  if (candidate.occupation) completeness += 5;

  if (candidate.about) completeness += 5;

  if (candidate.marital) completeness += 5;

  if (candidate.location) completeness += 5;

  score += completeness;


  return Math.min(100, Math.round(score));
}


/* Create a candidate card */

function createMatchCard(candidate, score) {
  return `

    <article class="match-card">

      <div class="match-card-top">

        <div class="match-person">

          <div class="avatar ${avatarClass(candidate.name)}">
            ${initials(candidate.name)}
          </div>

          <div class="match-person-info">

            <h3>${escapeHTML(candidate.name)}</h3>

            <p>
              ${escapeHTML(candidate.id)} ·
              ${candidate.age} years
            </p>

          </div>

        </div>


        <div class="match-score">

          ${score}%

          <small>DEMO SCORE</small>

        </div>

      </div>


      <div class="match-progress">
        <span style="width:${score}%"></span>
      </div>


      <div class="match-details">

        <div class="match-detail">
          <span>Location</span>
          <strong>${escapeHTML(candidate.location)}</strong>
        </div>

        <div class="match-detail">
          <span>Education</span>
          <strong>${escapeHTML(candidate.education || 'Not provided')}</strong>
        </div>

        <div class="match-detail">
          <span>Occupation</span>
          <strong>${escapeHTML(candidate.occupation || 'Not provided')}</strong>
        </div>

        <div class="match-detail">
          <span>Marital status</span>
          <strong>${escapeHTML(candidate.marital || 'Not provided')}</strong>
        </div>

      </div>


      <div class="match-card-footer">

        <span class="status-pill ${statusClass(candidate.status)}">
          ${escapeHTML(candidate.status)}
        </span>

        <button
          class="match-view-button"
          data-match-view="${escapeHTML(candidate.id)}"
        >
          View Profile →
        </button>

      </div>

    </article>

  `;
}


/* Render matchmaking results */

function renderMatches() {

  const client = getSelectedMatchClient();

  const results = $('matchResults');


  if (!client) {

    $('selectedMatchName').textContent = 'Not selected';

    $('matchCount').textContent = '0';

    $('bestMatchScore').textContent = '—';

    $('matchResultDescription').textContent =
      'Choose a client to discover potential matches.';

    $('matchResultBadge').textContent = '0 profiles';


    results.innerHTML = `
      <div class="match-empty panel">

        <div class="match-empty-icon">♡</div>

        <h3>Your matches will appear here</h3>

        <p>Select a client profile above and click Find matches.</p>

      </div>
    `;

    return;
  }


  $('selectedMatchName').textContent = client.name;


  // The sample matching rules support male/female
  // profile comparisons only.

  if (!['Male', 'Female'].includes(client.gender)) {

    $('matchCount').textContent = '0';

    $('bestMatchScore').textContent = '—';

    $('matchResultDescription').textContent =
      'The demo matching rules do not currently support this profile category.';

    $('matchResultBadge').textContent = '0 profiles';


    results.innerHTML = `
      <div class="match-empty panel">

        <div class="match-empty-icon">♡</div>

        <h3>Matching rules unavailable</h3>

        <p>
          This demonstration currently uses Male/Female profile
          comparisons. No gender assumption has been made.
        </p>

      </div>
    `;

    return;
  }


  const minAge = Number($('matchMinAge').value) || 18;

  const maxAge = Number($('matchMaxAge').value) || 80;

  const preferredLocation = $('matchLocation').value.trim();


  if (minAge > maxAge || minAge < 18 || maxAge > 80) {

    $('matchCount').textContent = '0';

    $('bestMatchScore').textContent = '—';

    $('matchResultDescription').textContent =
      'Please enter a valid age range.';

    $('matchResultBadge').textContent = 'Invalid filters';


    results.innerHTML = `
      <div class="match-empty panel">

        <div class="match-empty-icon">!</div>

        <h3>Check your age filters</h3>

        <p>
          Minimum age must be less than or equal to maximum age.
          Use an age between 18 and 80.
        </p>

      </div>
    `;

    return;
  }


  const filters = {
    minAge,
    maxAge,
    location: preferredLocation
  };


  // Only active profiles are considered.
  // The selected profile is excluded.
  // Only opposite Male/Female categories are compared.

  let candidates = clients.filter(candidate => {

    if (candidate.id === client.id) return false;

    if (candidate.status !== 'Active') return false;

    if (candidate.gender === client.gender) return false;

    if (!['Male', 'Female'].includes(candidate.gender)) return false;

    if (candidate.age < minAge || candidate.age > maxAge) return false;

    if (
      preferredLocation &&
      !candidate.location.toLowerCase().includes(
        preferredLocation.toLowerCase()
      )
    ) {
      return false;
    }

    return true;
  });


  candidates = candidates.map(candidate => ({
    ...candidate,

    score: calculateCompatibility(client, candidate, filters)
  }));


  // Sorting options

  const sortType = $('matchSort').value;


  if (sortType === 'age') {

    candidates.sort((a, b) => a.age - b.age);

  } else if (sortType === 'name') {

    candidates.sort((a, b) => a.name.localeCompare(b.name));

  } else {

    candidates.sort((a, b) => b.score - a.score);
  }


  // Update summary cards

  $('matchCount').textContent = candidates.length;

  $('bestMatchScore').textContent = candidates.length
    ? `${candidates[0].score}%`
    : '—';

  $('matchResultBadge').textContent =
    `${candidates.length} ${candidates.length === 1 ? 'profile' : 'profiles'}`;


  $('matchResultDescription').textContent =
    candidates.length
      ? `Showing potential profiles for ${client.name}.`
      : 'No profiles currently match these filters.';


  // Display results

  if (!candidates.length) {

    results.innerHTML = `
      <div class="match-empty panel">

        <div class="match-empty-icon">♡</div>

        <h3>No matching profiles found</h3>

        <p>
          Try adjusting the age range or preferred location,
          or register more active client profiles.
        </p>

      </div>
    `;

    return;
  }


  results.innerHTML = candidates.map(candidate =>
    createMatchCard(candidate, candidate.score)
  ).join('');
}


/* ==========================================
   MATCHMAKING EVENT LISTENERS
========================================== */


/* Change selected profile */

$('matchProfileSelect').addEventListener('change', () => {

  const client = getSelectedMatchClient();

  if (client) {
    setDefaultMatchFilters(client);
  }

  renderMatches();
});


/* Find matches button */

$('findMatches').addEventListener('click', () => {

  if (!$('matchProfileSelect').value) {
    notify('Please select a client profile first.');
    return;
  }

  renderMatches();

  notify('Match results updated.');
});


/* Refresh matches button */

$('refreshMatches').addEventListener('click', () => {

  renderMatchOptions();

  renderMatches();

  notify('Matchmaking results refreshed.');
});


/* Reset matchmaking filters */

$('resetMatchFilters').addEventListener('click', () => {

  const client = getSelectedMatchClient();

  if (client) {
    setDefaultMatchFilters(client);

  } else {

    $('matchMinAge').value = '';

    $('matchMaxAge').value = '';

    $('matchLocation').value = '';

    $('matchSort').value = 'score';
  }

  renderMatches();

  notify('Match filters reset.');
});


/* Sort results */

$('matchSort').addEventListener('change', renderMatches);


/* View candidate profile */

$('matchResults').addEventListener('click', event => {

  const button = event.target.closest('[data-match-view]');

  if (!button) return;

  const candidate = clients.find(
    client => client.id === button.dataset.matchView
  );

  if (candidate) {
    viewProfile(candidate);
  }

});


/* ==========================================
   APPLICATION INITIALIZATION
========================================== */

function init() {

  updateCounts();

  renderRecent();

  renderDirectory();

  renderMatchOptions();


  const today = new Date();

  $('todayLabel').textContent =
    today.toLocaleDateString('en-US', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    }).toUpperCase();


  // Initial matchmaking screen

  renderMatches();

}


init();

/* ==========================================
   END OF MATRIMONY HUB SCRIPT
========================================== */
