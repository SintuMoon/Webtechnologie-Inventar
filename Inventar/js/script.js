document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('inventarForm');
    form.addEventListener('input', validateForm);
});

function validateForm() {
    const itemName = document.getElementById('itemName');
    const itemQuantity = document.getElementById('itemQuantity');
    const itemValue = document.getElementById('itemValue');

    let valid = true;

    if (itemName.value.trim() === '') {
        document.getElementById('itemNameError').innerText = 'Artikelname ist erforderlich.';
        valid = false;
    } else {
        document.getElementById('itemNameError').innerText = '';
    }

    if (itemQuantity.value <= 0) {
        document.getElementById('itemQuantityError').innerText = 'Menge muss größer als 0 sein.';
        valid = false;
    } else {
        document.getElementById('itemQuantityError').innerText = '';
    }

    if (itemValue.value <= 0) {
        document.getElementById('itemValueError').innerText = 'Wert muss größer als 0 sein.';
        valid = false;
    } else {
        document.getElementById('itemValueError').innerText = '';
    }

    return valid;
}

function sendData() {
    if (!validateForm()) {
        return;
    }

    const itemName = document.getElementById('itemName').value;
    const itemQuantity = document.getElementById('itemQuantity').value;
    const itemValue = document.getElementById('itemValue').value;

    const data = {
        itemName: itemName,
        itemQuantity: itemQuantity,
        itemValue: itemValue
    };

    fetch('http://localhost/Inventar/backend.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify(data)
    })
    .then(response => {
        if (!response.ok) {
            throw new Error('Network response was not ok');
        }
        return response.json();
    })
    .then(data => {
        document.getElementById('response').innerText = JSON.stringify(data, null, 2);
        createTable(data);
        drawBarChart(data.items);
        responseData = data;
    })
    .catch(error => {
        document.getElementById('response').innerText = 'Fehler: ' + error.message;
    });
}

function createTable(data) {
    
    var table = document.createElement('table');
    var thead = document.createElement('thead');
    var headerRow = document.createElement('tr');
    ['Artikelname', 'Menge', 'Warenwert'].forEach(function(header) {
        var th = document.createElement('th');
        th.textContent = header;
        headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    
    var tbody = document.createElement('tbody');
    data.items.forEach(function(item) {
        var row = document.createElement('tr');
        [item.itemName, item.itemQuantity, item.totalValue].forEach(function(text) {
            var td = document.createElement('td');
            td.textContent = text;
            row.appendChild(td);
        });
        tbody.appendChild(row);
    });
    table.appendChild(tbody);

    var responseDiv = document.getElementById('response');
    responseDiv.innerHTML = ''; 
    responseDiv.appendChild(table);
}

function drawBarChart(items) {
    const canvas = document.getElementById('myCanvas');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const barWidth = 30;
    const barSpacing = 10;
    const maxBarHeight = canvas.height - 20;
    const maxQuantity = Math.max(...items.map(item => item.itemQuantity));

    items.forEach((item, index) => {
        const barHeight = (item.itemQuantity / maxQuantity) * maxBarHeight;
        const x = index * (barWidth + barSpacing);
        const y = canvas.height - barHeight;

        ctx.fillStyle = '#4CAF50';
        ctx.fillRect(x, y, barWidth, barHeight);

        ctx.fillStyle = '#000';
        ctx.fillText(item.itemQuantity, x, y - 5);

        ctx.fillText(item.itemName, x, canvas.height - 5);;
    });
}

