var currentOp = 'compare';

// runs when page loads
document.addEventListener('DOMContentLoaded', function() {
    requireAuth();
    initSelects();
    loadUser();
    loadHistory();
    bindEvents();
});

function bindEvents() {
    document.getElementById('calc-btn').addEventListener('click', calculate);
    document.getElementById('logout-btn').addEventListener('click', logout);
    document.getElementById('clear-history-btn').addEventListener('click', clearHistory);

    document.getElementById('mt1').addEventListener('change', function() {
        filterUnits('mt1', 'u1');
        populateTargetUnit();
    });

    document.getElementById('mt2').addEventListener('change', function() {
        filterUnits('mt2', 'u2');
    });

    document.getElementById('u1').addEventListener('change', function() {
        syncMeasurementType('u1', 'mt1');
    });

    document.getElementById('u2').addEventListener('change', function() {
        syncMeasurementType('u2', 'mt2');
    });

    var opBtns = document.querySelectorAll('.op-btn');
    for (var i = 0; i < opBtns.length; i++) {
        opBtns[i].addEventListener('click', function() {
            setOp(this.dataset.op);
        });
    }
}

// fill measurement type dropdowns
function initSelects() {
    var mt1 = document.getElementById('mt1');
    var mt2 = document.getElementById('mt2');

    for (var i = 0; i < MEASUREMENT_TYPES.length; i++) {
        mt1.innerHTML += '<option value="' + MEASUREMENT_TYPES[i] + '">' + MEASUREMENT_TYPES[i] + '</option>';
        mt2.innerHTML += '<option value="' + MEASUREMENT_TYPES[i] + '">' + MEASUREMENT_TYPES[i] + '</option>';
    }

    filterUnits('mt1', 'u1');
    filterUnits('mt2', 'u2');
    populateTargetUnit();
}

function filterUnits(typeId, unitId) {
    var type  = document.getElementById(typeId).value;
    var sel   = document.getElementById(unitId);
    var units = UNITS[type];
    sel.innerHTML = '';
    for (var i = 0; i < units.length; i++) {
        sel.innerHTML += '<option value="' + units[i] + '">' + units[i] + '</option>';
    }
}

function syncMeasurementType(unitId, typeId) {
    var unit = document.getElementById(unitId).value;
    var type = getTypeForUnit(unit);
    if (type) {
        document.getElementById(typeId).value = type;
    }
}

function populateTargetUnit() {
    var type = document.getElementById('mt1').value;
    var tu   = document.getElementById('target-unit');
    var units = UNITS[type];
    tu.innerHTML = '';
    for (var i = 0; i < units.length; i++) {
        tu.innerHTML += '<option value="' + units[i] + '">' + units[i] + '</option>';
    }
}

// switch operation
function setOp(op) {
    currentOp = op;

    var opBtns = document.querySelectorAll('.op-btn');
    for (var i = 0; i < opBtns.length; i++) {
        if (opBtns[i].dataset.op === op) {
            opBtns[i].classList.add('active');
        } else {
            opBtns[i].classList.remove('active');
        }
    }

    var titles = {
        compare:  'Compare Quantities',
        convert:  'Convert Unit',
        add:      'Add Quantities',
        subtract: 'Subtract Quantities',
        divide:   'Divide Quantities'
    };

    document.getElementById('op-title').textContent = titles[op];
    document.getElementById('op-badge').textContent  = op;

    if (op === 'convert') {
        document.getElementById('second-operand').style.display    = 'none';
        document.getElementById('target-unit-group').style.display = '';
    } else {
        document.getElementById('second-operand').style.display    = '';
        document.getElementById('target-unit-group').style.display = 'none';
    }

    hideResult();
}

// calculate button click
function calculate() {
    var btn = document.getElementById('calc-btn');
    btn.disabled  = true;
    btn.innerHTML = '<span class="spinner"></span> Calculating...';

    var v1  = parseFloat(document.getElementById('v1').value) || 0;
    var u1  = document.getElementById('u1').value;
    var mt1 = document.getElementById('mt1').value;

    var v2  = parseFloat(document.getElementById('v2').value) || 0;
    var u2  = document.getElementById('u2').value;
    var mt2 = document.getElementById('mt2').value;

    var targetUnit = document.getElementById('target-unit').value;

    var url  = API + '/api/QuantityMeasurement/' + currentOp;
    var body = '';

    if (currentOp === 'convert') {
        body = JSON.stringify({
            input:      { value: v1, unit: u1, measurementType: mt1 },
            targetUnit: targetUnit
        });
    } else {
        body = JSON.stringify({
            first:  { value: v1, unit: u1, measurementType: mt1 },
            second: { value: v2, unit: u2, measurementType: mt2 }
        });
    }

    fetch(url, {
        method:  'POST',
        headers: authHeaders(),
        body:    body
    })
    .then(function(res) {
        return res.json().then(function(data) {
            return { ok: res.ok, data: data };
        });
    })
    .then(function(response) {
        if (!response.ok) {
            showResult(response.data.error || 'An error occurred.', 'error');
            return;
        }

        var data = response.data;
        var displayVal = '';
        var cls = '';

        if (currentOp === 'compare') {
            var isEqual = data === true || data.result === true;
            displayVal  = isEqual ? 'EQUAL ✓' : 'NOT EQUAL ✗';
            cls         = isEqual ? 'true-val' : 'false-val';

        } else if (currentOp === 'divide') {
            displayVal = String(typeof data === 'number' ? data : data.result || data.value || data);
            cls        = 'success';

        } else {
            var val  = data.value  || '';
            var unit = data.unit   || '';
            displayVal = val + ' ' + unit;
            cls        = 'success';
        }

        showResult(displayVal, cls);

        // reload history from backend — backend saved it automatically
        loadHistory();
    })
    .catch(function() {
        showResult('Cannot connect to server. Is the backend running?', 'error');
    })
    .finally(function() {
        btn.disabled  = false;
        btn.innerHTML = 'Calculate';
    });
}

// show result box
function showResult(val, cls) {
    var box = document.getElementById('result-box');
    var rv  = document.getElementById('result-value');
    box.classList.add('show');
    rv.className   = 'result-value ' + cls;
    rv.textContent = val;
}

function hideResult() {
    var box = document.getElementById('result-box');
    box.classList.remove('show');
    document.getElementById('result-value').textContent = '';
}

// load history from real backend
function loadHistory() {
    fetch(API + '/api/history', {
        headers: authHeaders()
    })
    .then(function(res) {
        return res.json();
    })
    .then(function(items) {
        renderHistory(items);
    })
    .catch(function() {
        renderHistory([]);
    });
}

// render history list
function renderHistory(items) {
    var list = document.getElementById('history-list');

    if (!items || items.length === 0) {
        list.innerHTML = '<div class="history-empty">No calculations yet</div>';
        return;
    }

    var html = '';
    for (var i = 0; i < items.length; i++) {
        var h = items[i];

        var expr = h.operand1;
        if (h.operand2) {
            expr = expr + '  ' + h.operation + '  ' + h.operand2;
        }

        var time = '';
        if (h.createdAt) {
            var d = new Date(h.createdAt);
            time = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        }

        html += '<div class="history-item">';
        html += '<div class="history-op">'   + h.operation + '</div>';
        html += '<div class="history-expr">' + expr        + '</div>';
        html += '<div class="history-res">'  + h.result    + '</div>';
        html += '<div class="history-time">' + time        + '</div>';
        html += '</div>';
    }

    list.innerHTML = html;
}

// clear history — just clears the UI for now
function clearHistory() {
    renderHistory([]);
}

// load logged in user email into navbar
function loadUser() {
    fetch(API + '/api/Auth/me', {
        headers: authHeaders()
    })
    .then(function(res) {
        return res.json();
    })
    .then(function(data) {
        document.getElementById('nav-email').textContent = data.email || '';
    })
    .catch(function() {
        console.warn('Could not load user info.');
    });
}

function logout() {
    removeToken();
    window.location.href = 'index.html';
}