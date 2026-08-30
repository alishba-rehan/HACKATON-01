// 1. Initial Data (Array of Objects)
var providersList = [
    { name: "Mario Plumbing", category: "Plumbing", location: "Downtown", exp: "5 Years", price: "$40/hr", rating: "4.8" },
    { name: "Sparky Electrical", category: "Electrical", location: "Westside", exp: "8 Years", price: "$55/hr", rating: "4.9" },
    { name: "Neat Cleaning Co.", category: "Cleaning", location: "Uptown", exp: "3 Years", price: "$30/hr", rating: "4.5" },
    { name: "Pipe Doctors", category: "Plumbing", location: "Eastside", exp: "10 Years", price: "$50/hr", rating: "4.7" },
    { name: "Current Techs", category: "Electrical", location: "Downtown", exp: "4 Years", price: "$45/hr", rating: "4.6" },
    { name: "Fresh Home Services", category: "Cleaning", location: "Southside", exp: "6 Years", price: "$35/hr", rating: "4.9" }
];

var bookingsList = [];
var bootstrapModal;

// Load saved bookings from localStorage on startup
var savedBookings = localStorage.getItem('my_bookings');
if (savedBookings) {
    bookingsList = JSON.parse(savedBookings);
}

// Initialize UI on window load
window.onload = function () {
    bootstrapModal = new bootstrap.Modal(document.getElementById('bookingModal'));
    renderProviders(providersList);
    renderTables();
};

// 2. View Switching Function (Basic DOM Manipulation)
function switchView() {
    var selectedRole = document.getElementById('roleSelector').value;
    var customerDiv = document.getElementById('customerSection');
    var providerDiv = document.getElementById('providerSection');

    if (selectedRole === 'customer') {
        customerDiv.style.display = 'block';
        providerDiv.style.display = 'none';
    } else {
        customerDiv.style.display = 'none';
        providerDiv.style.display = 'block';
    }
}

// 3. Render Cards using Simple For Loop
function renderProviders(dataArray) {
    var grid = document.getElementById('providersGrid');
    grid.innerHTML = '';

    for (var i = 0; i < dataArray.length; i++) {
        var item = dataArray[i];

        var cardHtml =
            '<div class="col-md-4">' +
            '<div class="card card-custom h-100 shadow-sm p-3">' +
            '<div class="card-body d-flex flex-column">' +
            '<div class="d-flex justify-content-between align-items-center mb-2">' +
            '<span class="badge-category">' + item.category + '</span>' +
            '<span class="text-warning fw-bold small"><i class="bi bi-star-fill"></i> ' + item.rating + '</span>' +
            '</div>' +
            '<h5 class="fw-bold mb-1">' + item.name + '</h5>' +
            '<p class="text-muted small mb-2"><i class="bi bi-geo-alt"></i> ' + item.location + ' | ' + item.exp + ' exp</p>' +
            '<h6 class="text-primary fw-bold mt-auto mb-3">' + item.price + '</h6>' +
            '<button class="btn btn-primary-custom text-white btn-sm w-100" onclick="openModal(\'' + item.name + '\')">Book Service</button>' +
            '</div>' +
            '</div>' +
            '</div>';

        grid.innerHTML += cardHtml;
    }
}

// 4. Basic Search & Category Filtering
function filterProviders() {
    var searchText = document.getElementById('searchInput').value.toLowerCase();
    var selectedCat = document.getElementById('categoryFilter').value;
    var filteredArray = [];

    for (var i = 0; i < providersList.length; i++) {
        var p = providersList[i];
        var matchesCategory = (selectedCat === 'All' || p.category === selectedCat);
        var matchesSearch = p.name.toLowerCase().indexOf(searchText) !== -1 || p.category.toLowerCase().indexOf(searchText) !== -1;

        if (matchesCategory && matchesSearch) {
            filteredArray.push(p);
        }
    }

    renderProviders(filteredArray);
}

// 5. Open Booking Modal
function openModal(providerName) {
    document.getElementById('modalProviderName').value = providerName;
    document.getElementById('modalDisplayProvider').value = providerName;
    bootstrapModal.show();
}

// 6. Add Booking with Simple ID & Save to LocalStorage
function addBooking(event) {
    event.preventDefault();

    var randomId = Math.floor(1000 + Math.random() * 9000); // 4-digit ID

    var newBooking = {
        id: 'BK-' + randomId,
        provider: document.getElementById('modalProviderName').value,
        service: document.getElementById('modalService').value,
        date: document.getElementById('modalDate').value,
        time: document.getElementById('modalTime').value,
        location: document.getElementById('modalLocation').value,
        status: 'Pending',
        rating: 0
    };

    bookingsList.push(newBooking);
    saveData();
    renderTables();

    document.getElementById('bookingForm').reset();
    bootstrapModal.hide();
}

// 7. Render Customer & Provider Tables using Simple Loops
function renderTables() {
    var customerTable = document.getElementById('customerBookingsTable');
    var providerTable = document.getElementById('providerBookingsTable');

    customerTable.innerHTML = '';
    providerTable.innerHTML = '';

    for (var i = 0; i < bookingsList.length; i++) {
        var b = bookingsList[i];

        // Determine Status Badge Color
        var statusClass = 'bg-secondary';
        if (b.status === 'Pending') statusClass = 'bg-warning text-dark';
        if (b.status === 'Accepted') statusClass = 'bg-info text-dark';
        if (b.status === 'In Progress') statusClass = 'bg-primary';
        if (b.status === 'Completed') statusClass = 'bg-success';
        if (b.status === 'Rejected') statusClass = 'bg-danger';

        // Rating UI for Customer
        var ratingHtml = '-';
        if (b.status === 'Completed') {
            if (b.rating > 0) {
                ratingHtml = '<span class="text-warning fw-bold"><i class="bi bi-star-fill"></i> ' + b.rating + '/5</span>';
            } else {
                ratingHtml =
                    '<select class="form-select form-select-sm d-inline-block w-auto" onchange="submitReview(' + i + ', this.value)">' +
                    '<option value="0">Rate Service</option>' +
                    '<option value="5">5 Stars</option>' +
                    '<option value="4">4 Stars</option>' +
                    '<option value="3">3 Stars</option>' +
                    '<option value="2">2 Stars</option>' +
                    '<option value="1">1 Star</option>' +
                    '</select>';
            }
        }

        // Customer Row with Trash Delete Button
        customerTable.innerHTML +=
            '<tr>' +
            '<td><span class="fw-bold text-dark">' + b.id + '</span></td>' +
            '<td>' + b.provider + '</td>' +
            '<td>' + b.service + '<br><small class="text-muted">' + b.date + ' @ ' + b.time + '</small></td>' +
            '<td><span class="badge status-badge ' + statusClass + '">' + b.status + '</span></td>' +
            '<td>' + ratingHtml + '</td>' +
            '<td><button class="btn btn-sm btn-outline-danger" onclick="deleteBooking(' + i + ')"><i class="bi bi-trash"></i> Delete</button></td>' +
            '</tr>';

        // Action Buttons for Provider
        var actionBtns = '<span class="text-muted small">No actions available</span>';
        if (b.status === 'Pending') {
            actionBtns =
                '<button class="btn btn-sm btn-success me-1" onclick="changeStatus(' + i + ', \'Accepted\')">Accept</button>' +
                '<button class="btn btn-sm btn-outline-danger" onclick="changeStatus(' + i + ', \'Rejected\')">Reject</button>';
        } else if (b.status === 'Accepted') {
            actionBtns = '<button class="btn btn-sm btn-primary" onclick="changeStatus(' + i + ', \'In Progress\')">Start Job</button>';
        } else if (b.status === 'In Progress') {
            actionBtns = '<button class="btn btn-sm btn-success" onclick="changeStatus(' + i + ', \'Completed\')">Mark Completed</button>';
        }

        // Provider Row
        providerTable.innerHTML +=
            '<tr>' +
            '<td><span class="fw-bold text-dark">' + b.id + '</span></td>' +
            '<td>' + b.location + '</td>' +
            '<td>' + b.service + '<br><small class="text-muted">' + b.date + ' @ ' + b.time + '</small></td>' +
            '<td><span class="badge status-badge ' + statusClass + '">' + b.status + '</span></td>' +
            '<td>' + actionBtns + '</td>' +
            '</tr>';
    }
}

// 8. Update Status Function
function changeStatus(index, newStatus) {
    bookingsList[index].status = newStatus;
    saveData();
    renderTables();
}

// 9. Submit Rating Function
function submitReview(index, ratingValue) {
    if (ratingValue === '0') return;
    bookingsList[index].rating = ratingValue;
    saveData();
    renderTables();
}

// 10. Delete Booking Function
function deleteBooking(index) {
    bookingsList.splice(index, 1);
    saveData();
    renderTables();
}

// 11. Save Data to Browser LocalStorage
function saveData() {
    localStorage.setItem('my_bookings', JSON.stringify(bookingsList));
}