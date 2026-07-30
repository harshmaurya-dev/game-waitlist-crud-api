const ANALYTICS_MESSAGE = '[Analytics] User interacted with Game Waitlist CRUD API with Route Parameters';
const API_URL = '/api/games';

const state = {
  games: [],
  editingId: null,
  searchTerm: ''
};

const elements = {
  form: document.querySelector('#game-form'),
  formTitle: document.querySelector('#form-title'),
  submitButton: document.querySelector('#submit-button'),
  cancelEdit: document.querySelector('#cancel-edit'),
  playerName: document.querySelector('#playerName'),
  gameTitle: document.querySelector('#gameTitle'),
  partySize: document.querySelector('#partySize'),
  status: document.querySelector('#status'),
  notes: document.querySelector('#notes'),
  notesCount: document.querySelector('#notes-count'),
  searchForm: document.querySelector('#search-form'),
  search: document.querySelector('#search'),
  clearSearch: document.querySelector('#clear-search'),
  refreshButton: document.querySelector('#refresh-button'),
  tableBody: document.querySelector('#game-table-body'),
  tableWrapper: document.querySelector('#table-wrapper'),
  loading: document.querySelector('#loading'),
  emptyState: document.querySelector('#empty-state'),
  resultSummary: document.querySelector('#result-summary'),
  alert: document.querySelector('#alert')
};

const delay = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

const trackPrimaryAction = () => console.info(ANALYTICS_MESSAGE);

const setLoading = (isLoading) => {
  elements.loading.hidden = !isLoading;
  elements.tableWrapper.hidden = isLoading;
  elements.emptyState.hidden = true;
  elements.submitButton.disabled = isLoading;
  elements.refreshButton.disabled = isLoading;
};

const showAlert = (message, type = 'error') => {
  elements.alert.textContent = message;
  elements.alert.className = type === 'success' ? 'alert alert-success' : 'alert';
  elements.alert.hidden = false;
};

const clearAlert = () => {
  elements.alert.hidden = true;
  elements.alert.textContent = '';
};

const request = async (url, options = {}) => {
  setLoading(true);
  clearAlert();

  try {
    const [response] = await Promise.all([
      fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      }),
      delay(250)
    ]);

    const payload = await response.json().catch(() => ({
      success: false,
      message: 'The server returned an unreadable response.'
    }));

    if (!response.ok) {
      const error = new Error(payload.message || 'Request failed.');
      error.payload = payload;
      throw error;
    }

    return payload;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error('Network connection failed. Check the server and try again.');
    }
    throw error;
  } finally {
    setLoading(false);
  }
};

const createCell = (value) => {
  const cell = document.createElement('td');
  cell.textContent = value;
  return cell;
};

const createActionButton = (label, className, ariaLabel, handler) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = `button button-small ${className}`;
  button.textContent = label;
  button.setAttribute('aria-label', ariaLabel);
  button.addEventListener('click', handler);
  return button;
};

const renderGames = () => {
  elements.tableBody.replaceChildren();
  const hasGames = state.games.length > 0;

  elements.emptyState.hidden = hasGames;
  elements.tableWrapper.hidden = !hasGames;
  elements.resultSummary.textContent = state.searchTerm
    ? `${state.games.length} result${state.games.length === 1 ? '' : 's'} for “${state.searchTerm}”.`
    : `${state.games.length} waitlist entr${state.games.length === 1 ? 'y' : 'ies'}.`;

  state.games.forEach((game) => {
    const row = document.createElement('tr');
    row.append(
      createCell(String(game.id)),
      createCell(game.playerName),
      createCell(game.gameTitle),
      createCell(String(game.partySize))
    );

    const statusCell = document.createElement('td');
    const badge = document.createElement('span');
    badge.className = `badge badge-${game.status}`;
    badge.textContent = game.status;
    statusCell.append(badge);
    row.append(statusCell);

    const actionsCell = document.createElement('td');
    const actions = document.createElement('div');
    actions.className = 'actions';
    actions.append(
      createActionButton(
        'Edit',
        'button-secondary',
        `Edit waitlist entry ${game.id} for ${game.playerName}`,
        () => beginEdit(game.id)
      ),
      createActionButton(
        'Delete',
        'button-danger',
        `Delete waitlist entry ${game.id} for ${game.playerName}`,
        () => removeEntry(game)
      )
    );
    actionsCell.append(actions);
    row.append(actionsCell);
    elements.tableBody.append(row);
  });
};

const loadGames = async ({ track = false } = {}) => {
  try {
    const query = state.searchTerm ? `?search=${encodeURIComponent(state.searchTerm)}` : '';
    const payload = await request(`${API_URL}${query}`);
    state.games = payload.data;
    renderGames();
    if (track) {
      trackPrimaryAction();
    }
  } catch (error) {
    state.games = [];
    renderGames();
    showAlert(error.message);
  }
};

const setFieldError = (fieldName, message) => {
  const field = elements[fieldName];
  const errorElement = document.querySelector(`#${fieldName}-error`);
  field.classList.add('is-invalid');
  field.setAttribute('aria-invalid', 'true');
  errorElement.textContent = message;
};

const clearFieldError = (fieldName) => {
  const field = elements[fieldName];
  const errorElement = document.querySelector(`#${fieldName}-error`);
  field.classList.remove('is-invalid');
  field.removeAttribute('aria-invalid');
  errorElement.textContent = '';
};

const clearAllFieldErrors = () => {
  ['playerName', 'gameTitle', 'partySize', 'status', 'notes'].forEach(clearFieldError);
};

const getFormData = () => ({
  playerName: elements.playerName.value.trim(),
  gameTitle: elements.gameTitle.value.trim(),
  partySize: Number(elements.partySize.value),
  status: elements.status.value,
  notes: elements.notes.value.trim()
});

const validateForm = (data) => {
  clearAllFieldErrors();
  const errors = [];

  if (data.playerName.length < 2 || data.playerName.length > 60) {
    errors.push(['playerName', 'Enter a player name containing 2 to 60 characters.']);
  }
  if (data.gameTitle.length < 2 || data.gameTitle.length > 80) {
    errors.push(['gameTitle', 'Enter a game title containing 2 to 80 characters.']);
  }
  if (!Number.isInteger(data.partySize) || data.partySize < 1 || data.partySize > 20) {
    errors.push(['partySize', 'Enter a whole number between 1 and 20.']);
  }
  if (!['waiting', 'notified', 'seated'].includes(data.status)) {
    errors.push(['status', 'Choose a valid status.']);
  }
  if (data.notes.length > 240) {
    errors.push(['notes', 'Notes cannot exceed 240 characters.']);
  }

  errors.forEach(([field, message]) => setFieldError(field, message));
  if (errors.length > 0) {
    elements[errors[0][0]].focus();
  }
  return errors.length === 0;
};

const resetForm = () => {
  state.editingId = null;
  elements.form.reset();
  elements.status.value = 'waiting';
  elements.notesCount.textContent = '0 / 240';
  elements.formTitle.textContent = 'Add a waitlist entry';
  elements.submitButton.textContent = 'Add to waitlist';
  elements.cancelEdit.hidden = true;
  clearAllFieldErrors();
};

const applyServerErrors = (errors = []) => {
  errors.forEach(({ field, message }) => {
    if (elements[field]) {
      setFieldError(field, message);
    }
  });
  const firstField = errors.find(({ field }) => elements[field]);
  if (firstField) {
    elements[firstField.field].focus();
  }
};

const submitForm = async (event) => {
  event.preventDefault();
  const data = getFormData();

  if (!validateForm(data)) {
    showAlert('Correct the highlighted fields before submitting.');
    return;
  }

  const isEditing = state.editingId !== null;
  const url = isEditing ? `${API_URL}/${state.editingId}` : API_URL;
  const method = isEditing ? 'PUT' : 'POST';

  try {
    const payload = await request(url, {
      method,
      body: JSON.stringify(data)
    });
    trackPrimaryAction();
    resetForm();
    await loadGames();
    showAlert(payload.message, 'success');
  } catch (error) {
    applyServerErrors(error.payload?.errors);
    showAlert(error.message);
  }
};

const beginEdit = async (id) => {
  try {
    const payload = await request(`${API_URL}/${id}`);
    const game = payload.data;
    state.editingId = game.id;
    elements.playerName.value = game.playerName;
    elements.gameTitle.value = game.gameTitle;
    elements.partySize.value = game.partySize;
    elements.status.value = game.status;
    elements.notes.value = game.notes;
    elements.notesCount.textContent = `${game.notes.length} / 240`;
    elements.formTitle.textContent = `Edit entry #${game.id}`;
    elements.submitButton.textContent = 'Save changes';
    elements.cancelEdit.hidden = false;
    clearAllFieldErrors();
    elements.playerName.focus();
    elements.form.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (error) {
    showAlert(error.message);
  }
};

const removeEntry = async (game) => {
  const confirmed = window.confirm(`Delete waitlist entry #${game.id} for ${game.playerName}?`);
  if (!confirmed) {
    return;
  }

  try {
    const payload = await request(`${API_URL}/${game.id}`, { method: 'DELETE' });
    trackPrimaryAction();
    if (state.editingId === game.id) {
      resetForm();
    }
    await loadGames();
    showAlert(payload.message, 'success');
  } catch (error) {
    showAlert(error.message);
  }
};

elements.form.addEventListener('submit', submitForm);
elements.cancelEdit.addEventListener('click', resetForm);
elements.searchForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  state.searchTerm = elements.search.value.trim();
  await loadGames({ track: true });
});
elements.clearSearch.addEventListener('click', async () => {
  elements.search.value = '';
  state.searchTerm = '';
  await loadGames({ track: true });
  elements.search.focus();
});
elements.refreshButton.addEventListener('click', () => loadGames({ track: true }));
elements.notes.addEventListener('input', () => {
  elements.notesCount.textContent = `${elements.notes.value.length} / 240`;
});

['playerName', 'gameTitle', 'partySize', 'status', 'notes'].forEach((fieldName) => {
  elements[fieldName].addEventListener('input', () => clearFieldError(fieldName));
  elements[fieldName].addEventListener('change', () => clearFieldError(fieldName));
});

loadGames();
