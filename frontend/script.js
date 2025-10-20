// API Configuration
const API_BASE_URL = 'http://localhost:3000/api';

// Check Backend Connection
async function checkBackendConnection() {
  try {
    const response = await fetch(`${API_BASE_URL}/rooms`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    });
    
    if (response.ok) {
      console.log('%c✅ Backend Connected Successfully!', 'color: #00ff00; font-size: 16px; font-weight: bold;');
      console.log('%c🔗 Backend URL: ' + API_BASE_URL, 'color: #00aaff; font-size: 14px;');
      console.log('%c📊 Database: Supabase PostgreSQL', 'color: #00aaff; font-size: 14px;');
      console.log('%c✨ All systems operational', 'color: #00ff00; font-size: 14px;');
      return true;
    } else {
      console.error('❌ Backend connection failed:', response.status);
      return false;
    }
  } catch (error) {
    console.error('❌ Backend connection error:', error.message);
    console.warn('⚠️ Please ensure backend is running on port 8080');
    return false;
  }
}

// Application State
let currentUser = null
let currentRole = null
let guests = []
let rooms = []
let invoices = []
let serviceRequests = []
let lostFoundItems = []

// User credentials (removed - now handled by backend)
const reservations = []
let activities = []

// Role-based navigation
const navigationMenus = {
  admin: [
    { id: "dashboard", icon: "fas fa-tachometer-alt", text: "Dashboard" },
    { id: "guestManagement", icon: "fas fa-users", text: "Guest Management" },
    { id: "roomManagement", icon: "fas fa-bed", text: "Room Management" },
    { id: "reservations", icon: "fas fa-calendar", text: "Reservations" },
    { id: "billing", icon: "fas fa-file-invoice-dollar", text: "Billing" },
  ],
  manager: [
    { id: "dashboard", icon: "fas fa-tachometer-alt", text: "Dashboard" },
    { id: "guestManagement", icon: "fas fa-users", text: "Guest Management" },
    { id: "roomManagement", icon: "fas fa-bed", text: "Room Management" },
    { id: "reservations", icon: "fas fa-calendar", text: "Reservations" },
    { id: "billing", icon: "fas fa-file-invoice-dollar", text: "Billing" },
  ],
  receptionist: [
    { id: "dashboard", icon: "fas fa-tachometer-alt", text: "Dashboard" },
    { id: "guestManagement", icon: "fas fa-users", text: "Guest Management" },
    { id: "roomManagement", icon: "fas fa-bed", text: "Room Management" },
    { id: "reservations", icon: "fas fa-calendar", text: "Reservations" },
    { id: "billing", icon: "fas fa-file-invoice-dollar", text: "Billing" },
    { id: "frontDesk", icon: "fas fa-concierge-bell", text: "Front Desk" },
  ]
}

// Initialize Application
document.addEventListener("DOMContentLoaded", () => {
  checkBackendConnection(); // Check backend connection on page load
  initializeApp()
  setupEventListeners()
  setMinimumDates() // Set minimum dates for date inputs
})

// Set minimum dates for all date inputs to prevent past dates
function setMinimumDates() {
  const today = new Date().toISOString().split('T')[0]
  
  const dateInputs = [
    'checkInDate',
    'checkOutDate',
    'reservationCheckIn',
    'reservationCheckOut'
  ]
  
  dateInputs.forEach(inputId => {
    const input = document.getElementById(inputId)
    if (input) {
      input.setAttribute('min', today)
    }
  })
}

function initializeApp() {
  // Show login screen initially
  document.getElementById("loginScreen").classList.remove("hidden")
  document.getElementById("mainApp").classList.add("hidden")
}

function setupEventListeners() {
  // Login form
  document.getElementById("loginForm").addEventListener("submit", handleLogin)

  // Logout button
  document.getElementById("logoutBtn").addEventListener("click", handleLogout)

  // Guest search
  document.getElementById("guestSearch").addEventListener("input", filterGuests)

  // Room filters
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"))
      this.classList.add("active")
      filterRooms(this.dataset.filter)
    })
  })

  // Calendar navigation
  document.getElementById("prevMonth").addEventListener("click", () => navigateMonth(-1))
  document.getElementById("nextMonth").addEventListener("click", () => navigateMonth(1))

  // Guest form
  document.getElementById("guestForm").addEventListener("submit", handleGuestRegistration)
}

// API Functions
async function apiLogin(username, password) {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });
    
    // Check if response is ok (status 200-299)
    if (!response.ok) {
      // Try to parse error response
      try {
        const errorData = await response.json();
        return errorData;
      } catch {
        return { success: false, message: 'Server error' };
      }
    }
    
    return await response.json();
  } catch (error) {
    console.error('Login API error:', error);
    throw error;
  }
}

async function loadGuests() {
  const response = await fetch(`${API_BASE_URL}/guests`);
  guests = await response.json();
  return guests;
}

async function loadRooms() {
  const response = await fetch(`${API_BASE_URL}/rooms`);
  const roomsData = await response.json();
  // Transform backend data to match frontend format
  rooms = roomsData.map(room => ({
    id: room.id,
    number: room.roomNumber,
    type: room.type,
    price: room.price,
    status: room.available ? 'available' : 'occupied',
    guest: null, // Will be populated from guests data
    description: room.description
  }));
  return rooms;
}

async function loadInvoices() {
  try {
    const response = await fetch(`${API_BASE_URL}/invoices`);
    if (response.ok) {
      invoices = await response.json();
      return invoices;
    }
    return [];
  } catch (error) {
    console.error('Error loading invoices:', error);
    return [];
  }
}

async function loadReservations() {
  const response = await fetch(`${API_BASE_URL}/reservations`);
  return response.json();
}

async function createGuest(guestData) {
  const response = await fetch(`${API_BASE_URL}/guests`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(guestData)
  });
  return response.json();
}

async function updateGuest(id, guestData) {
  const response = await fetch(`${API_BASE_URL}/guests/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(guestData)
  });
  return response.json();
}

async function deleteGuest(id) {
  await fetch(`${API_BASE_URL}/guests/${id}`, {
    method: 'DELETE'
  });
}

async function createRoom(roomData) {
  const response = await fetch(`${API_BASE_URL}/rooms`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(roomData)
  });
  return response.json();
}

async function updateRoom(id, roomData) {
  const response = await fetch(`${API_BASE_URL}/rooms/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(roomData)
  });
  return response.json();
}

async function handleLogin(e) {
  e.preventDefault()

  const username = document.getElementById("username").value
  const password = document.getElementById("password").value
  const role = document.getElementById("role").value

  try {
    // Call backend API for authentication
    const response = await apiLogin(username, password);
    
    if (!response.success) {
      alert("Invalid credentials. Please try again.")
      return
    }

    // Check if role matches
    if (response.role.toLowerCase() !== role) {
      alert(`This user is registered as ${response.role}, not ${role}`)
      return
    }

    // Login successful
    currentUser = username
    currentRole = role

    // Update UI
    document.getElementById("currentUser").textContent = `Welcome, ${username}`
    document.getElementById("currentRole").textContent = role

    // Show main app
    document.getElementById("loginScreen").classList.add("hidden")
    document.getElementById("mainApp").classList.remove("hidden")

    // Load data from backend
    await loadGuests();
    await loadRooms();
    await loadInvoices();
    
    // Generate sample activities (could be moved to backend later)
    activities = generateActivitiesFromData();

    // Setup navigation based on role
    setupNavigation()

    // Load dashboard
    showSection("dashboard")
    updateDashboard()

    // Start real-time updates simulation
    startRealTimeUpdates()
  } catch (error) {
    console.error('Login error:', error);
    alert("Login failed. Please make sure the backend server is running.");
  }
}

function generateActivitiesFromData() {
  const acts = [];
  guests.forEach(guest => {
    if (guest.status === 'Checked In') {
      acts.push({
        icon: "fas fa-sign-in-alt",
        text: `${guest.name} checked in to room ${guest.roomNumber}`,
        time: "Recent"
      });
    }
  });
  return acts;
}

function handleLogout() {
  currentUser = null
  currentRole = null

  // Reset form
  document.getElementById("loginForm").reset()

  // Show login screen
  document.getElementById("loginScreen").classList.remove("hidden")
  document.getElementById("mainApp").classList.add("hidden")

  // Stop real-time updates
  stopRealTimeUpdates()
}

function setupNavigation() {
  const navMenu = document.getElementById("navMenu")
  const menuItems = navigationMenus[currentRole] || []

  navMenu.innerHTML = ""

  menuItems.forEach((item) => {
    const li = document.createElement("li")
    li.innerHTML = `
            <a href="#" data-section="${item.id}">
                <i class="${item.icon}"></i>
                ${item.text}
            </a>
        `

    li.querySelector("a").addEventListener("click", (e) => {
      e.preventDefault()
      showSection(item.id)
    })

    navMenu.appendChild(li)
  })
  
  // Show/Hide Admin-only controls
  setupAdminControls()
}

function setupAdminControls() {
  const adminElements = document.querySelectorAll('.admin-only')
  
  if (currentRole === 'admin') {
    // Show admin-only buttons
    adminElements.forEach(el => {
      el.style.display = 'inline-block'
    })
  } else {
    // Hide admin-only buttons for manager and receptionist
    adminElements.forEach(el => {
      el.style.display = 'none'
    })
  }
}

function showSection(sectionId) {
  // Hide all sections
  document.querySelectorAll(".content-section").forEach((section) => {
    section.classList.remove("active")
  })

  // Show selected section
  document.getElementById(sectionId).classList.add("active")

  // Update navigation
  document.querySelectorAll(".nav-menu a").forEach((link) => {
    link.classList.remove("active")
  })

  const activeLink = document.querySelector(`[data-section="${sectionId}"]`)
  if (activeLink) {
    activeLink.classList.add("active")
  }

  // Load section-specific data
  switch (sectionId) {
    case "dashboard":
      updateDashboard()
      break
    case "guestManagement":
      updateGuestTable()
      break
    case "roomManagement":
      updateRoomGrid()
      break
    case "reservations":
      updateCalendar()
      break
    case "billing":
      updateBilling()
      break
    case "frontDesk":
      updateFrontDesk()
      // Load service requests and lost & found items when navigating to this section
      loadServiceRequests()
      loadLostFoundItems()
      break
  }
}

async function updateDashboard() {
  // Update statistics
  const totalRooms = rooms.length
  const occupiedRooms = rooms.filter((room) => room.status === "occupied").length
  const availableRooms = rooms.filter((room) => room.status === "available").length

  document.getElementById("totalRooms").textContent = totalRooms
  document.getElementById("occupiedRooms").textContent = occupiedRooms
  document.getElementById("availableRooms").textContent = availableRooms
  
  // Set maintenance to 0 since we don't use that status anymore
  const maintenanceElement = document.getElementById("maintenanceRooms")
  if (maintenanceElement) {
    maintenanceElement.textContent = "0"
  }

  // Fetch and display total revenue
  try {
    const revenueResponse = await fetch(`${API_BASE_URL}/invoices/revenue/total`);
    if (revenueResponse.ok) {
      const revenueData = await revenueResponse.json();
      const totalRevenue = revenueData.totalRevenue || 0;
      
      // Display revenue in dashboard - you can add a revenue card or update existing element
      const revenueElement = document.getElementById("totalRevenue");
      if (revenueElement) {
        revenueElement.textContent = `₹${totalRevenue.toLocaleString()}`;
      }
    }
  } catch (error) {
    console.error('Error fetching revenue:', error);
  }

  // Update activities
  updateActivities()

  // Update charts
  updateCharts()
}

function updateActivities() {
  const activityList = document.getElementById("activityList")
  activityList.innerHTML = ""

  activities.forEach((activity) => {
    const activityItem = document.createElement("div")
    activityItem.className = "activity-item"
    activityItem.innerHTML = `
            <div class="activity-icon">
                <i class="${activity.icon}"></i>
            </div>
            <div class="activity-content">
                <p>${activity.text}</p>
                <span class="activity-time">${activity.time}</span>
            </div>
        `
    activityList.appendChild(activityItem)
  })
}

// Chart instances (to prevent multiple charts on same canvas)
let occupancyChart = null
let revenueChart = null

function updateCharts() {
  // Occupancy Chart
  const occupancyCtx = document.getElementById("occupancyChart")
  if (occupancyCtx) {
    // Destroy existing chart if it exists
    if (occupancyChart) {
      occupancyChart.destroy()
    }
    
    // Create new chart with 'new' keyword
    occupancyChart = new Chart(occupancyCtx, {
      type: "doughnut",
      data: {
        labels: ["Occupied", "Available"],
        datasets: [
          {
            data: [
              rooms.filter((r) => r.status === "occupied").length,
              rooms.filter((r) => r.status === "available").length,
            ],
            backgroundColor: ["#dc2626", "#10b981"],
          },
        ],
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            labels: {
              color: "#e2e8f0",
            },
          },
        },
      },
    })
  }

  // Revenue Chart
  const revenueCtx = document.getElementById("revenueChart")
  if (revenueCtx) {
    // Destroy existing chart if it exists
    if (revenueChart) {
      revenueChart.destroy()
    }
    
    // Create new chart with 'new' keyword
    revenueChart = new Chart(revenueCtx, {
      type: "line",
      data: {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
          {
            label: "Revenue (Sample Data)",
            data: [0, 0, 0, 0, 0, 0],  // Empty data - admin will generate real revenue over time
            borderColor: "#3b82f6",
            backgroundColor: "rgba(59, 130, 246, 0.1)",
            tension: 0.4,
          },
        ],
      },
      options: {
        responsive: true,
        scales: {
          y: {
            ticks: {
              color: "#e2e8f0",
            },
            grid: {
              color: "#374151",
            },
          },
          x: {
            ticks: {
              color: "#e2e8f0",
            },
            grid: {
              color: "#374151",
            },
          },
        },
        plugins: {
          legend: {
            labels: {
              color: "#e2e8f0",
            },
          },
        },
      },
    })
  }
}

function updateGuestTable() {
  const tbody = document.getElementById("guestTableBody")
  tbody.innerHTML = ""

  guests.forEach((guest) => {
    const row = document.createElement("tr")
    row.innerHTML = `
            <td>${guest.id || 'N/A'}</td>
            <td>${guest.name}</td>
            <td>${guest.roomNumber || 'TBD'}</td>
            <td>${guest.checkIn || 'N/A'}</td>
            <td>${guest.checkOut || 'N/A'}</td>
            <td><span class="status-badge ${(guest.status || '').toLowerCase().replace(' ', '-')}">${guest.status}</span></td>
            <td>
                <button class="btn btn-secondary" onclick="editGuest(${guest.id})">
                    <i class="fas fa-edit"></i>
                </button>
            </td>
        `
    tbody.appendChild(row)
  })
}

function filterGuests() {
  const searchTerm = document.getElementById("guestSearch").value.toLowerCase()
  const rows = document.querySelectorAll("#guestTableBody tr")

  rows.forEach((row) => {
    const text = row.textContent.toLowerCase()
    row.style.display = text.includes(searchTerm) ? "" : "none"
  })
}

function updateRoomGrid() {
  const roomGrid = document.getElementById("roomGrid")
  roomGrid.innerHTML = ""

  if (rooms.length === 0) {
    roomGrid.innerHTML = `
      <div style="grid-column: 1/-1; text-align: center; padding: 2rem; color: #94a3b8;">
        <i class="fas fa-bed" style="font-size: 3rem; margin-bottom: 1rem;"></i>
        <p>No rooms available. ${currentRole === 'admin' ? 'Click "Add Room" to create rooms.' : 'Please contact admin.'}</p>
      </div>
    `
    return
  }

  rooms.forEach((room) => {
    const roomCard = document.createElement("div")
    roomCard.className = `room-card ${room.status}`
    
    const adminButtons = currentRole === 'admin' ? `
      <div class="room-actions" style="margin-top: 0.5rem; display: flex; gap: 0.5rem;">
        <button class="btn btn-sm btn-secondary" onclick="editRoom(${room.id})" style="flex: 1; padding: 0.25rem 0.5rem; font-size: 0.875rem;">
          <i class="fas fa-edit"></i> Edit
        </button>
        <button class="btn btn-sm btn-danger" onclick="deleteRoom(${room.id})" style="flex: 1; padding: 0.25rem 0.5rem; font-size: 0.875rem; background-color: #ef4444;">
          <i class="fas fa-trash"></i> Delete
        </button>
      </div>
    ` : ''
    
    roomCard.innerHTML = `
            <div class="room-number">${room.number}</div>
            <div class="room-type">${room.type}</div>
            <div class="room-price" style="color: #10b981; font-weight: 600; margin: 0.5rem 0;">₹${room.price}/night</div>
            <div class="room-status ${room.status}">${room.status === 'available' ? 'Available' : 'Occupied'}</div>
            ${room.guest ? `<div class="room-guest">${room.guest}</div>` : ""}
            ${adminButtons}
        `

    if (currentRole !== 'admin') {
      roomCard.addEventListener("click", () => selectRoom(room.number))
    }
    
    roomGrid.appendChild(roomCard)
  })
}

function filterRooms(filter) {
  const roomCards = document.querySelectorAll(".room-card")

  roomCards.forEach((card) => {
    if (filter === "all" || card.classList.contains(filter)) {
      card.style.display = "block"
    } else {
      card.style.display = "none"
    }
  })
}

function selectRoom(roomNumber) {
  const room = rooms.find((r) => r.number === roomNumber)
  if (room) {
    alert(
      `Room ${roomNumber} - ${room.type}\nStatus: ${room.status}\n${room.guest ? `Guest: ${room.guest}` : "No guest"}`,
    )
  }
}

// Calendar state
let currentCalendarDate = new Date()

function updateCalendar() {
  const currentMonth = document.getElementById("currentMonth")
  currentMonth.textContent = currentCalendarDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })

  const calendarGrid = document.getElementById("calendarGrid")
  calendarGrid.innerHTML = ""

  // Add day headers
  const dayHeaders = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
  dayHeaders.forEach((day) => {
    const dayHeader = document.createElement("div")
    dayHeader.className = "calendar-day-header"
    dayHeader.textContent = day
    dayHeader.style.padding = "0.5rem"
    dayHeader.style.fontWeight = "600"
    dayHeader.style.textAlign = "center"
    dayHeader.style.backgroundColor = "#374151"
    calendarGrid.appendChild(dayHeader)
  })

  // Get first and last day of the month
  const year = currentCalendarDate.getFullYear()
  const month = currentCalendarDate.getMonth()
  const firstDay = new Date(year, month, 1)
  const lastDay = new Date(year, month + 1, 0)
  
  // Get the starting date (might be from previous month to fill the grid)
  const startDate = new Date(firstDay)
  startDate.setDate(startDate.getDate() - firstDay.getDay())

  // Get today's date for highlighting
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  for (let i = 0; i < 42; i++) {
    const date = new Date(startDate)
    date.setDate(startDate.getDate() + i)

    const dayElement = document.createElement("div")
    dayElement.className = "calendar-day"
    
    // Check if this day is in the current month
    const isCurrentMonth = date.getMonth() === month
    const isToday = date.getTime() === today.getTime()
    
    // Add classes for styling
    if (!isCurrentMonth) {
      dayElement.style.opacity = "0.3"
    }
    if (isToday) {
      dayElement.style.backgroundColor = "#3b82f6"
      dayElement.style.fontWeight = "bold"
    }
    
    dayElement.innerHTML = `
            <div class="calendar-day-number">${date.getDate()}</div>
        `

    // Check for reservations on this date
    guests.forEach(guest => {
      if (guest.checkIn) {
        const checkInDate = new Date(guest.checkIn)
        checkInDate.setHours(0, 0, 0, 0)
        if (checkInDate.getTime() === date.getTime()) {
          const event = document.createElement("div")
          event.className = "calendar-event"
          event.style.backgroundColor = "#10b981"
          event.style.fontSize = "0.7rem"
          event.textContent = `Check-in: ${guest.name.split(' ')[0]}`
          dayElement.appendChild(event)
        }
      }
      if (guest.checkOut) {
        const checkOutDate = new Date(guest.checkOut)
        checkOutDate.setHours(0, 0, 0, 0)
        if (checkOutDate.getTime() === date.getTime()) {
          const event = document.createElement("div")
          event.className = "calendar-event"
          event.style.backgroundColor = "#ef4444"
          event.style.fontSize = "0.7rem"
          event.textContent = `Check-out: ${guest.name.split(' ')[0]}`
          dayElement.appendChild(event)
        }
      }
    })

    calendarGrid.appendChild(dayElement)
  }
}

function navigateMonth(direction) {
  // Move the calendar date by one month
  currentCalendarDate.setMonth(currentCalendarDate.getMonth() + direction)
  updateCalendar()
}

function updateBilling() {
  const pendingPayments = document.getElementById("pendingPayments")
  const recentTransactions = document.getElementById("recentTransactions")

  // Show pending invoices
  const pendingInvoices = invoices.filter(inv => inv.paymentStatus === 'Pending')
  
  if (pendingInvoices.length === 0) {
    pendingPayments.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: #94a3b8;">
        <i class="fas fa-receipt" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
        <p>No pending payments</p>
      </div>
    `
  } else {
    pendingPayments.innerHTML = pendingInvoices.map(invoice => `
      <div class="billing-item">
        <div>
          <div>Room ${invoice.roomNumber} - ${invoice.guestName}</div>
          <div style="font-size: 0.875rem; color: #94a3b8;">Invoice: ${invoice.invoiceNumber}</div>
          <div style="font-size: 0.875rem; color: #94a3b8;">Check-out: ${invoice.checkOut || 'TBD'}</div>
        </div>
        <div class="billing-amount">₹${invoice.totalAmount}</div>
      </div>
    `).join('')
  }

  // Recent transactions - show paid invoices
  const paidInvoices = invoices.filter(inv => inv.paymentStatus === 'Paid').slice(-5).reverse()
  
  if (paidInvoices.length === 0) {
    recentTransactions.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: #94a3b8;">
        <i class="fas fa-history" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
        <p>No recent transactions</p>
      </div>
    `
  } else {
    recentTransactions.innerHTML = paidInvoices.map(invoice => {
      const paidDate = new Date(invoice.paidAt).toLocaleDateString()
      return `
        <div class="billing-item">
          <div>
            <div>${invoice.guestName} - Room ${invoice.roomNumber}</div>
            <div style="font-size: 0.875rem; color: #94a3b8;">Invoice: ${invoice.invoiceNumber}</div>
            <div style="font-size: 0.875rem; color: #94a3b8;">Paid: ${paidDate}</div>
          </div>
          <div style="color: #10b981; font-weight: 600;">₹${invoice.totalAmount}</div>
        </div>
      `
    }).join('')
  }
}

function updateFrontDesk() {
  const serviceRequests = document.getElementById("serviceRequests")
  const lostFoundList = document.getElementById("lostFoundList")
  const keyCardStatus = document.getElementById("keyCardStatus")

  // Remove mock data - show empty state
  serviceRequests.innerHTML = `
    <div style="text-align: center; padding: 2rem; color: #94a3b8;">
      <i class="fas fa-concierge-bell" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
      <p>No service requests</p>
    </div>
  `

  lostFoundList.innerHTML = `
    <div style="text-align: center; padding: 2rem; color: #94a3b8;">
      <i class="fas fa-box-open" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
      <p>No lost & found items</p>
    </div>
  `

  // Key card status - show for checked-in guests only
  const checkedInGuests = guests.filter(g => g.status === 'Checked In')
  
  if (checkedInGuests.length === 0) {
    keyCardStatus.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: #94a3b8;">
        <i class="fas fa-key" style="font-size: 2rem; margin-bottom: 0.5rem;"></i>
        <p>No active key cards</p>
      </div>
    `
  } else {
    keyCardStatus.innerHTML = checkedInGuests.map(guest => `
      <div class="key-card-item" style="padding: 0.75rem; background-color: #374151; border-radius: 0.5rem; margin-bottom: 0.5rem;">
        <div style="display: flex; justify-content: space-between; align-items: center;">
          <div>
            <div style="font-weight: 600;">Room ${guest.roomNumber}</div>
            <div style="font-size: 0.875rem; color: #94a3b8;">${guest.name}</div>
          </div>
          <span style="background-color: #10b981; color: white; padding: 0.25rem 0.5rem; border-radius: 0.25rem; font-size: 0.75rem;">Active</span>
        </div>
      </div>
    `).join('')
  }
}

let editingGuestId = null

function handleGuestRegistration(e) {
  e.preventDefault()

  const guestData = {
    name: document.getElementById("guestName").value,
    email: document.getElementById("guestEmail").value,
    phone: document.getElementById("guestPhone").value,
    roomNumber: document.getElementById("guestRoomNumber").value || null,
    checkIn: document.getElementById("checkInDate").value,
    checkOut: document.getElementById("checkOutDate").value,
    status: document.getElementById("guestStatus").value,
  }

  const guestId = editingGuestId

  // Validation: Check if room is occupied (only for new guests or when changing room)
  if (guestData.roomNumber) {
    const selectedRoom = rooms.find(r => r.number === guestData.roomNumber)
    
    // For new guests, room must be available
    if (!guestId && selectedRoom && selectedRoom.status !== 'available') {
      alert(`❌ Room ${guestData.roomNumber} is already occupied!\n\nPlease select an available room.`)
      return
    }
    
    // For existing guests changing rooms, new room must be available
    if (guestId) {
      const currentGuest = guests.find(g => g.id === guestId)
      if (currentGuest && currentGuest.roomNumber !== guestData.roomNumber) {
        if (selectedRoom && selectedRoom.status !== 'available') {
          alert(`❌ Room ${guestData.roomNumber} is already occupied!\n\nPlease select an available room or keep the current room.`)
          return
        }
      }
    }
  }

  if (guestId) {
    // Update existing guest
    updateGuest(guestId, guestData)
      .then(updatedGuest => {
        const index = guests.findIndex(g => g.id === guestId)
        if (index !== -1) {
          guests[index] = updatedGuest
        }
        updateGuestTable()
        hideModal("guestModal")
        
        // Add activity
        activities.unshift({
          icon: "fas fa-user-edit",
          text: `Guest updated: ${updatedGuest.name}`,
          time: "Just now",
        })
        
        alert("Guest updated successfully!")
        editingGuestId = null
      })
      .catch(error => {
        console.error('Error updating guest:', error);
        alert("Failed to update guest. Please try again.");
      });
  } else {
    // Create new guest
    createGuest(guestData)
      .then(savedGuest => {
        guests.push(savedGuest)
        updateGuestTable()
        hideModal("guestModal")

        // Add activity
        activities.unshift({
          icon: "fas fa-user-plus",
          text: `New guest registered: ${savedGuest.name}`,
          time: "Just now",
        })

        alert("Guest registered successfully!")
      })
      .catch(error => {
        console.error('Error creating guest:', error);
        alert("Failed to register guest. Please try again.");
      });
  }
  
  // Reset form
  e.target.reset()
}

function editGuest(guestId) {
  const guest = guests.find((g) => g.id === guestId)
  if (!guest) {
    alert('Guest not found')
    return
  }
  
  editingGuestId = guestId
  
  // Update modal title and button
  document.getElementById('guestModalTitle').textContent = 'Edit Guest'
  document.getElementById('guestSubmitBtn').textContent = 'Update Guest'
  
  // Populate form fields
  document.getElementById('editGuestId').value = guest.id
  document.getElementById('guestName').value = guest.name
  document.getElementById('guestEmail').value = guest.email
  document.getElementById('guestPhone').value = guest.phone
  document.getElementById('guestIdNumber').value = guest.idNumber || ''
  document.getElementById('checkInDate').value = guest.checkIn || ''
  document.getElementById('checkOutDate').value = guest.checkOut || ''
  document.getElementById('guestStatus').value = guest.status || 'Reserved'
  
  // Populate room dropdown
  populateRoomDropdown('guestRoomNumber')
  document.getElementById('guestRoomNumber').value = guest.roomNumber || ''
  
  // Show modal
  showModal('guestModal')
}

function showModal(modalId) {
  document.getElementById(modalId).classList.add("active")
  
  // Special handling for different modals
  if (modalId === 'invoiceModal') {
    populateInvoiceGuests()
  } else if (modalId === 'guestModal') {
    // Reset for new guest
    if (!editingGuestId) {
      document.getElementById('guestModalTitle').textContent = 'Guest Registration'
      document.getElementById('guestSubmitBtn').textContent = 'Register Guest'
      document.getElementById('guestForm').reset()
      document.getElementById('editGuestId').value = ''
      editingGuestId = null
      // For new guests, only show available rooms
      populateRoomDropdown('guestRoomNumber', true)
    } else {
      // For editing, show all rooms (guest can keep their current room even if occupied)
      populateRoomDropdown('guestRoomNumber')
    }
  } else if (modalId === 'reservationModal') {
    document.getElementById('reservationForm').reset()
    populateRoomDropdown('reservationRoom', true) // Only available rooms
    setupReservationCalculator()
  }
}

function hideModal(modalId) {
  document.getElementById(modalId).classList.remove("active")
  
  // Reset guest editing state
  if (modalId === 'guestModal') {
    editingGuestId = null
  }
}

// Show notification/toast message
function showNotification(message, type = 'success') {
  // Create notification element
  const notification = document.createElement('div')
  notification.className = 'notification'
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 1rem 1.5rem;
    background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
    color: white;
    border-radius: 0.5rem;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.3);
    z-index: 10000;
    animation: slideIn 0.3s ease-out;
    max-width: 400px;
    font-weight: 500;
  `
  
  const icon = type === 'success' ? '✓' : type === 'error' ? '✕' : 'ℹ'
  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 0.75rem;">
      <span style="font-size: 1.25rem;">${icon}</span>
      <span>${message}</span>
    </div>
  `
  
  // Add to body
  document.body.appendChild(notification)
  
  // Auto remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in'
    setTimeout(() => {
      document.body.removeChild(notification)
    }, 300)
  }, 3000)
}

// Populate room dropdown for guest/reservation forms
function populateRoomDropdown(selectId, onlyAvailable = false) {
  const select = document.getElementById(selectId)
  if (!select) return
  
  // Save current value
  const currentValue = select.value
  
  // Clear existing options except first
  select.innerHTML = '<option value="">-- Select Room --</option>'
  
  // Filter rooms
  let availableRooms = rooms
  if (onlyAvailable) {
    availableRooms = rooms.filter(r => r.status === 'available')
  }
  
  if (availableRooms.length === 0) {
    select.innerHTML = '<option value="">No rooms available</option>'
    return
  }
  
  // Add room options
  availableRooms.forEach(room => {
    const option = document.createElement('option')
    option.value = room.number
    option.textContent = `Room ${room.number} - ${room.type} (₹${room.price}/night)`
    select.appendChild(option)
  })
  
  // Restore previous value if it exists
  if (currentValue) {
    select.value = currentValue
  }
}

// ============================================
// RESERVATION FUNCTIONS
// ============================================

function setupReservationCalculator() {
  const checkInInput = document.getElementById('reservationCheckIn')
  const checkOutInput = document.getElementById('reservationCheckOut')
  const roomSelect = document.getElementById('reservationRoom')
  
  if (checkInInput && checkOutInput && roomSelect) {
    checkInInput.addEventListener('change', calculateReservationTotal)
    checkOutInput.addEventListener('change', calculateReservationTotal)
    roomSelect.addEventListener('change', calculateReservationTotal)
  }
}

function calculateReservationTotal() {
  const checkIn = document.getElementById('reservationCheckIn').value
  const checkOut = document.getElementById('reservationCheckOut').value
  const roomNumber = document.getElementById('reservationRoom').value
  const totalElement = document.getElementById('reservationEstimatedTotal')
  
  if (!checkIn || !checkOut || !roomNumber) {
    totalElement.textContent = '₹0.00'
    return
  }
  
  const checkInDate = new Date(checkIn)
  const checkOutDate = new Date(checkOut)
  const nights = Math.ceil((checkOutDate - checkInDate) / (1000 * 60 * 60 * 24))
  
  if (nights <= 0) {
    totalElement.textContent = '₹0.00'
    return
  }
  
  const room = rooms.find(r => r.number === roomNumber)
  if (!room) {
    totalElement.textContent = '₹0.00'
    return
  }
  
  const total = nights * room.price
  totalElement.textContent = `₹${total.toFixed(2)}`
}

// Handle reservation form submission
document.addEventListener('DOMContentLoaded', () => {
  const reservationForm = document.getElementById('reservationForm')
  if (reservationForm) {
    reservationForm.addEventListener('submit', async (e) => {
      e.preventDefault()
      
      const reservationData = {
        guestName: document.getElementById('reservationGuestName').value,
        email: document.getElementById('reservationEmail').value,
        phone: document.getElementById('reservationPhone').value,
        roomNumber: document.getElementById('reservationRoom').value,
        checkIn: document.getElementById('reservationCheckIn').value,
        checkOut: document.getElementById('reservationCheckOut').value,
        status: 'Reserved',
        totalAmount: parseFloat(document.getElementById('reservationEstimatedTotal').textContent.replace('₹', ''))
      }
      
      try {
        const response = await fetch(`${API_BASE_URL}/reservations`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(reservationData)
        })
        
        if (response.ok) {
          const savedReservation = await response.json()
          
          // Also create a guest record
          const guestData = {
            name: reservationData.guestName,
            email: reservationData.email,
            phone: reservationData.phone,
            roomNumber: reservationData.roomNumber,
            checkIn: reservationData.checkIn,
            checkOut: reservationData.checkOut,
            status: 'Reserved'
          }
          
          await createGuest(guestData)
          await loadGuests()
          
          // Add activity
          activities.unshift({
            icon: "fas fa-calendar-check",
            text: `New reservation: ${reservationData.guestName} - Room ${reservationData.roomNumber}`,
            time: "Just now",
          })
          
          updateCalendar()
          hideModal('reservationModal')
          alert(`Reservation created successfully!\n\nGuest: ${reservationData.guestName}\nRoom: ${reservationData.roomNumber}\nCheck-in: ${reservationData.checkIn}\nCheck-out: ${reservationData.checkOut}\nTotal: ${document.getElementById('reservationEstimatedTotal').textContent}`)
        } else {
          alert('Failed to create reservation')
        }
      } catch (error) {
        console.error('Reservation error:', error)
        alert('Failed to create reservation. Please ensure the backend is running.')
      }
    })
  }
})

// ============================================
// INVOICE GENERATION FUNCTIONS
// ============================================

function populateInvoiceGuests() {
  const select = document.getElementById('invoiceGuest')
  select.innerHTML = '<option value="">-- Select Guest --</option>'
  
  // Only show checked-in guests
  const checkedInGuests = guests.filter(g => g.status === 'Checked In')
  
  if (checkedInGuests.length === 0) {
    select.innerHTML = '<option value="">No checked-in guests</option>'
    return
  }
  
  checkedInGuests.forEach(guest => {
    const option = document.createElement('option')
    option.value = guest.id
    option.textContent = `${guest.name} - Room ${guest.roomNumber}`
    select.appendChild(option)
  })
}

// Setup invoice guest selection handler
document.addEventListener('DOMContentLoaded', () => {
  const invoiceGuestSelect = document.getElementById('invoiceGuest')
  if (invoiceGuestSelect) {
    invoiceGuestSelect.addEventListener('change', (e) => {
      const guestId = parseInt(e.target.value)
      if (guestId) {
        const guest = guests.find(g => g.id === guestId)
        if (guest) {
          // Populate invoice fields
          document.getElementById('invoiceRoom').value = guest.roomNumber || ''
          document.getElementById('invoiceCheckIn').value = guest.checkIn || ''
          document.getElementById('invoiceCheckOut').value = guest.checkOut || ''
          
          // Calculate nights
          if (guest.checkIn && guest.checkOut) {
            const checkIn = new Date(guest.checkIn)
            const checkOut = new Date(guest.checkOut)
            const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24))
            document.getElementById('invoiceNights').value = nights
          }
          
          // Find room rate
          const room = rooms.find(r => r.number === guest.roomNumber)
          if (room) {
            document.getElementById('invoiceRoomRate').value = room.price
          }
          
          // Calculate totals
          calculateInvoiceTotals()
        }
      }
    })
  }
  
  // Setup real-time calculation for invoice fields
  const invoiceFields = ['invoiceRoomRate', 'invoiceExtras', 'invoiceTax', 'invoiceNights']
  invoiceFields.forEach(fieldId => {
    const field = document.getElementById(fieldId)
    if (field) {
      field.addEventListener('input', calculateInvoiceTotals)
    }
  })
  
  // Setup invoice form submission
  const invoiceForm = document.getElementById('invoiceForm')
  if (invoiceForm) {
    invoiceForm.addEventListener('submit', handleInvoiceSubmit)
  }
})

function calculateInvoiceTotals() {
  const nights = parseFloat(document.getElementById('invoiceNights').value) || 0
  const roomRate = parseFloat(document.getElementById('invoiceRoomRate').value) || 0
  const extras = parseFloat(document.getElementById('invoiceExtras').value) || 0
  const taxPercent = parseFloat(document.getElementById('invoiceTax').value) || 0
  
  const roomTotal = nights * roomRate
  const subtotal = roomTotal + extras
  const taxAmount = (subtotal * taxPercent) / 100
  const grandTotal = subtotal + taxAmount
  
  document.getElementById('invoiceRoomTotal').textContent = `₹${roomTotal.toFixed(2)}`
  document.getElementById('invoiceExtrasTotal').textContent = `₹${extras.toFixed(2)}`
  document.getElementById('invoiceSubtotal').textContent = `₹${subtotal.toFixed(2)}`
  document.getElementById('invoiceTaxAmount').textContent = `₹${taxAmount.toFixed(2)}`
  document.getElementById('invoiceGrandTotal').textContent = `₹${grandTotal.toFixed(2)}`
}

async function handleInvoiceSubmit(e) {
  e.preventDefault()
  
  const guestId = parseInt(document.getElementById('invoiceGuest').value)
  if (!guestId) {
    alert('Please select a guest')
    return
  }
  
  const guest = guests.find(g => g.id === guestId)
  const serviceCharges = parseFloat(document.getElementById('invoiceExtras').value) || 0
  const paymentMethod = document.getElementById('invoicePaymentMethod').value
  
  try {
    // Generate invoice
    const invoiceData = {
      guestId: guestId,
      serviceCharges: serviceCharges,
      discount: 0,
      notes: `Invoice for ${guest.name} - Room ${guest.roomNumber}`
    }
    
    const response = await fetch(`${API_BASE_URL}/invoices/generate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(invoiceData)
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(error.error || 'Failed to generate invoice')
    }
    
    const invoice = await response.json()
    
    // If payment method is provided, process payment immediately
    if (paymentMethod) {
      const paymentResponse = await fetch(`${API_BASE_URL}/invoices/${invoice.id}/pay`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paymentMethod: paymentMethod })
      })
      
      if (!paymentResponse.ok) {
        const error = await paymentResponse.json()
        throw new Error(error.error || 'Failed to process payment')
      }
      
      const paidInvoice = await paymentResponse.json()
      
      alert(`Invoice Generated and Paid!\n\nInvoice Number: ${paidInvoice.invoiceNumber}\nGuest: ${paidInvoice.guestName}\nRoom: ${paidInvoice.roomNumber}\nTotal Amount: ₹${paidInvoice.totalAmount}\nPayment Method: ${paidInvoice.paymentMethod}\n\nGuest checked out successfully!`)
    } else {
      alert(`Invoice Generated!\n\nInvoice Number: ${invoice.invoiceNumber}\nGuest: ${invoice.guestName}\nRoom: ${invoice.roomNumber}\nTotal Amount: ₹${invoice.totalAmount}\nPayment Status: ${invoice.paymentStatus}`)
    }
    
    // Refresh data
    await loadGuests()
    await loadRooms()
    await loadInvoices()
    
    hideModal('invoiceModal')
    updateBilling()
    updateDashboard()
    
  } catch (error) {
    console.error('Error processing invoice:', error)
    alert('Failed to generate invoice: ' + error.message)
  }
}

function printInvoice() {
  const guestId = parseInt(document.getElementById('invoiceGuest').value)
  if (!guestId) {
    alert('Please select a guest first')
    return
  }
  
  const guest = guests.find(g => g.id === guestId)
  const nights = document.getElementById('invoiceNights').value
  const roomRate = document.getElementById('invoiceRoomRate').value
  const extras = document.getElementById('invoiceExtras').value
  const tax = document.getElementById('invoiceTax').value
  const grandTotal = document.getElementById('invoiceGrandTotal').textContent
  
  // Create a print window
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Invoice - ${guest.name}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 2rem; }
        .header { text-align: center; margin-bottom: 2rem; border-bottom: 2px solid #000; padding-bottom: 1rem; }
        .header h1 { margin: 0; color: #333; }
        .details { margin-bottom: 2rem; }
        .details table { width: 100%; border-collapse: collapse; }
        .details td { padding: 0.5rem; }
        .invoice-table { width: 100%; border-collapse: collapse; margin-bottom: 2rem; }
        .invoice-table th, .invoice-table td { padding: 0.75rem; text-align: left; border-bottom: 1px solid #ddd; }
        .invoice-table th { background-color: #f4f4f4; }
        .total-row { font-weight: bold; font-size: 1.2rem; }
        @media print { button { display: none; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Grand Luxe Hotel</h1>
        <p>Invoice</p>
        <p>Date: ${new Date().toLocaleDateString()}</p>
      </div>
      
      <div class="details">
        <table>
          <tr><td><strong>Guest Name:</strong></td><td>${guest.name}</td></tr>
          <tr><td><strong>Room Number:</strong></td><td>${guest.roomNumber}</td></tr>
          <tr><td><strong>Check-in:</strong></td><td>${guest.checkIn}</td></tr>
          <tr><td><strong>Check-out:</strong></td><td>${guest.checkOut}</td></tr>
        </table>
      </div>
      
      <table class="invoice-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Quantity</th>
            <th>Rate</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Room Charges</td>
            <td>${nights} nights</td>
            <td>₹${roomRate}</td>
            <td>${document.getElementById('invoiceRoomTotal').textContent}</td>
          </tr>
          <tr>
            <td>Additional Charges</td>
            <td>-</td>
            <td>-</td>
            <td>₹${extras}</td>
          </tr>
          <tr>
            <td colspan="3" style="text-align: right;">Subtotal:</td>
            <td>${document.getElementById('invoiceSubtotal').textContent}</td>
          </tr>
          <tr>
            <td colspan="3" style="text-align: right;">Tax (${tax}%):</td>
            <td>${document.getElementById('invoiceTaxAmount').textContent}</td>
          </tr>
          <tr class="total-row">
            <td colspan="3" style="text-align: right;">Grand Total:</td>
            <td>${grandTotal}</td>
          </tr>
        </tbody>
      </table>
      
      <p style="text-align: center; color: #666;">Thank you for staying with Grand Luxe Hotel!</p>
      
      <button onclick="window.print()" style="padding: 0.75rem 2rem; background-color: #3b82f6; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem;">Print Invoice</button>
      <button onclick="window.close()" style="padding: 0.75rem 2rem; background-color: #6b7280; color: white; border: none; border-radius: 4px; cursor: pointer; font-size: 1rem; margin-left: 1rem;">Close</button>
    </body>
    </html>
  `)
  printWindow.document.close()
}

// Real-time updates simulation - DISABLED (was causing random room status changes)
let updateInterval

function startRealTimeUpdates() {
  // DISABLED: This was randomly changing room status every 10 seconds
  // causing database inconsistencies. Room status should ONLY be updated
  // when guests check in/out, not randomly!
  
  // Original problematic code commented out:
  // updateInterval = setInterval(() => {
  //   if (Math.random() > 0.8) {
  //     const randomRoom = rooms[Math.floor(Math.random() * rooms.length)]
  //     const statuses = ["available", "occupied", "cleaning", "maintenance"]
  //     const newStatus = statuses[Math.floor(Math.random() * statuses.length)]
  //     randomRoom.status = newStatus
  //   }
  // }, 10000)
  
  // Instead, we refresh data from backend periodically to stay in sync
  updateInterval = setInterval(async () => {
    // Reload data from backend to ensure accuracy
    await loadRooms()
    await loadGuests()
    
    // Update UI if needed
    const activeSection = document.querySelector(".content-section.active")
    if (activeSection) {
      const sectionId = activeSection.id
      if (sectionId === "dashboard") {
        updateDashboard()
      } else if (sectionId === "roomManagement") {
        updateRoomGrid()
      } else if (sectionId === "guestManagement") {
        updateGuestTable()
      }
    }
  }, 30000) // Refresh every 30 seconds from backend
}

function stopRealTimeUpdates() {
  if (updateInterval) {
    clearInterval(updateInterval)
  }
}

// Close modals when clicking outside
document.addEventListener("click", (e) => {
  if (e.target.classList.contains("modal")) {
    e.target.classList.remove("active")
  }
})

// Keyboard navigation
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    document.querySelectorAll(".modal.active").forEach((modal) => {
      modal.classList.remove("active")
    })
  }
})

// ========================================
// ADMIN-ONLY ROOM MANAGEMENT FUNCTIONS
// ========================================

let editingRoomId = null

function showAddRoomModal() {
  if (currentRole !== 'admin') {
    alert('Only administrators can add rooms')
    return
  }
  
  editingRoomId = null
  document.getElementById('roomModalTitle').textContent = 'Add New Room'
  document.getElementById('roomSubmitBtn').textContent = 'Add Room'
  document.getElementById('roomForm').reset()
  document.getElementById('roomId').value = ''
  document.getElementById('roomModal').classList.add('active')
}

function editRoom(roomId) {
  if (currentRole !== 'admin') {
    alert('Only administrators can edit rooms')
    return
  }
  
  const room = rooms.find(r => r.id === roomId)
  if (!room) {
    alert('Room not found')
    return
  }
  
  editingRoomId = roomId
  document.getElementById('roomModalTitle').textContent = 'Edit Room'
  document.getElementById('roomSubmitBtn').textContent = 'Update Room'
  document.getElementById('roomId').value = room.id
  document.getElementById('roomNumber').value = room.number
  document.getElementById('roomType').value = room.type
  document.getElementById('roomPrice').value = room.price
  document.getElementById('roomAvailable').value = room.status === 'available' ? 'true' : 'false'
  document.getElementById('roomDescription').value = room.description || ''
  
  document.getElementById('roomModal').classList.add('active')
}

async function deleteRoom(roomId) {
  if (currentRole !== 'admin') {
    alert('Only administrators can delete rooms')
    return
  }
  
  const room = rooms.find(r => r.id === roomId)
  if (!room) {
    alert('Room not found')
    return
  }
  
  if (!confirm(`Are you sure you want to delete Room ${room.number}?`)) {
    return
  }
  
  try {
    await fetch(`${API_BASE_URL}/rooms/${roomId}`, {
      method: 'DELETE'
    })
    
    // Remove from local array
    rooms = rooms.filter(r => r.id !== roomId)
    updateRoomGrid()
    alert(`Room ${room.number} deleted successfully`)
  } catch (error) {
    console.error('Delete room error:', error)
    alert('Failed to delete room')
  }
}

function hideRoomModal() {
  document.getElementById('roomModal').classList.remove('active')
  editingRoomId = null
}

// Room Form Submit Handler
document.addEventListener('DOMContentLoaded', () => {
  const roomForm = document.getElementById('roomForm')
  if (roomForm) {
    roomForm.addEventListener('submit', async (e) => {
      e.preventDefault()
      
      if (currentRole !== 'admin') {
        alert('Only administrators can manage rooms')
        return
      }
      
      const roomData = {
        roomNumber: document.getElementById('roomNumber').value,
        type: document.getElementById('roomType').value,
        price: parseFloat(document.getElementById('roomPrice').value),
        available: document.getElementById('roomAvailable').value === 'true',
        description: document.getElementById('roomDescription').value
      }
      
      try {
        let response
        if (editingRoomId) {
          // Update existing room
          response = await fetch(`${API_BASE_URL}/rooms/${editingRoomId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(roomData)
          })
        } else {
          // Create new room
          response = await fetch(`${API_BASE_URL}/rooms`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(roomData)
          })
        }
        
        if (response.ok) {
          const savedRoom = await response.json()
          
          if (editingRoomId) {
            // Update in local array
            const index = rooms.findIndex(r => r.id === editingRoomId)
            if (index !== -1) {
              rooms[index] = {
                id: savedRoom.id,
                number: savedRoom.roomNumber,
                type: savedRoom.type,
                price: savedRoom.price,
                status: savedRoom.available ? 'available' : 'occupied',
                description: savedRoom.description
              }
            }
            alert(`Room ${savedRoom.roomNumber} updated successfully`)
          } else {
            // Add to local array
            rooms.push({
              id: savedRoom.id,
              number: savedRoom.roomNumber,
              type: savedRoom.type,
              price: savedRoom.price,
              status: savedRoom.available ? 'available' : 'occupied',
              description: savedRoom.description
            })
            alert(`Room ${savedRoom.roomNumber} added successfully`)
          }
          
          updateRoomGrid()
          hideRoomModal()
        } else {
          alert('Failed to save room')
        }
      } catch (error) {
        console.error('Save room error:', error)
        alert('Failed to save room')
      }
    })
  }
})

// ============================================
// PERSONNEL MANAGEMENT FUNCTIONS
// ============================================

function showAddPersonnelModal() {
  const modal = document.getElementById('addPersonnelModal')
  modal.classList.remove('hidden')
  modal.classList.add('active')
  document.getElementById('addPersonnelForm').reset()
  document.getElementById('usernameError').classList.add('hidden')
}

function closeAddPersonnelModal() {
  const modal = document.getElementById('addPersonnelModal')
  modal.classList.remove('active')
  modal.classList.add('hidden')
  document.getElementById('addPersonnelForm').reset()
  document.getElementById('usernameError').classList.add('hidden')
}

// Check username availability
async function checkUsernameAvailability(username) {
  try {
    const response = await fetch(`${API_BASE_URL}/users/check-username`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username })
    })
    
    if (response.ok) {
      const data = await response.json()
      return data.exists
    }
  } catch (error) {
    console.error('Check username error:', error)
  }
  return false
}

// Setup Add Personnel button
document.addEventListener('DOMContentLoaded', () => {
  const addPersonnelBtn = document.getElementById('addPersonnelBtn')
  if (addPersonnelBtn) {
    addPersonnelBtn.addEventListener('click', showAddPersonnelModal)
  }

  // Handle username blur event to check availability
  const newUsernameInput = document.getElementById('newUsername')
  if (newUsernameInput) {
    newUsernameInput.addEventListener('blur', async (e) => {
      const username = e.target.value.trim()
      if (username.length > 0) {
        const exists = await checkUsernameAvailability(username)
        const errorElement = document.getElementById('usernameError')
        if (exists) {
          errorElement.classList.remove('hidden')
          errorElement.textContent = 'Username already exists'
        } else {
          errorElement.classList.add('hidden')
        }
      }
    })
  }

  // Handle Add Personnel Form submission
  const addPersonnelForm = document.getElementById('addPersonnelForm')
  if (addPersonnelForm) {
    addPersonnelForm.addEventListener('submit', async (e) => {
      e.preventDefault()

      const username = document.getElementById('newUsername').value.trim()
      const password = document.getElementById('newPassword').value
      const fullName = document.getElementById('newFullName').value.trim()
      const role = document.getElementById('newRole').value
      const email = document.getElementById('newEmail').value.trim()
      const phone = document.getElementById('newPhone').value.trim()

      // Check username availability again before submission
      const exists = await checkUsernameAvailability(username)
      if (exists) {
        document.getElementById('usernameError').classList.remove('hidden')
        document.getElementById('usernameError').textContent = 'Username already exists'
        return
      }

      const userData = {
        username,
        password,
        fullName,
        role,
        email: email || null,
        phone: phone || null
      }

      try {
        const response = await fetch(`${API_BASE_URL}/users`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(userData)
        })

        if (response.ok) {
          const newUser = await response.json()
          alert(`✅ Personnel added successfully!\n\nUsername: ${newUser.username}\nRole: ${newUser.role}\n\nThis account can now be used to login.`)
          closeAddPersonnelModal()
        } else {
          const errorData = await response.json()
          alert(`Failed to add personnel: ${errorData.error || 'Unknown error'}`)
        }
      } catch (error) {
        console.error('Add personnel error:', error)
        alert('Failed to add personnel. Please ensure the backend server is running.')
      }
    })
  }
})

// ============================================
// AI MONTHLY REPORT FUNCTIONS
// ============================================

async function generateMonthlyReport() {
  if (currentRole !== 'admin') {
    alert('Only administrators can generate reports')
    return
  }

  // Show modal with loading state
  document.getElementById('monthlyReportModal').classList.add('active')
  document.getElementById('reportContent').innerHTML = `
    <div style="text-align: center; padding: 3rem; color: #94a3b8;">
      <i class="fas fa-spinner fa-spin" style="font-size: 3rem; margin-bottom: 1rem; color: #3b82f6;"></i>
      <p style="font-size: 1.1rem;">Generating AI-powered monthly report...</p>
      <p style="font-size: 0.9rem; margin-top: 0.5rem;">This may take 10-15 seconds</p>
    </div>
  `

  try {
    // Call backend API to generate report
    const response = await fetch(`${API_BASE_URL}/reports/monthly/current`, {
      method: 'GET',
      headers: { 'Content-Type': 'application/json' }
    })

    if (response.ok) {
      const report = await response.json()
      displayMonthlyReport(report)
    } else {
      document.getElementById('reportContent').innerHTML = `
        <div style="text-align: center; padding: 2rem; color: #ef4444;">
          <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
          <p>Failed to generate report. Please try again.</p>
        </div>
      `
    }
  } catch (error) {
    console.error('Generate report error:', error)
    document.getElementById('reportContent').innerHTML = `
      <div style="text-align: center; padding: 2rem; color: #ef4444;">
        <i class="fas fa-exclamation-triangle" style="font-size: 3rem; margin-bottom: 1rem;"></i>
        <p>Error generating report. Please ensure the backend is running.</p>
      </div>
    `
  }
}

function displayMonthlyReport(report) {
  const reportHtml = `
    <div style="padding: 1.5rem;">
      <!-- Report Header -->
      <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; border-radius: 12px; margin-bottom: 2rem; color: white;">
        <h2 style="margin: 0 0 0.5rem 0; font-size: 1.8rem;">
          <i class="fas fa-calendar-alt"></i> ${report.reportMonth} ${report.reportYear} Report
        </h2>
        <p style="margin: 0; opacity: 0.9; font-size: 0.9rem;">
          <i class="fas fa-robot"></i> AI-Generated Executive Summary | 
          <i class="fas fa-clock"></i> ${new Date(report.generatedAt).toLocaleString()}
        </p>
      </div>

      <!-- Key Metrics Grid -->
      <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem;">
        <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #10b981;">
          <div style="font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.5rem;">Total Revenue</div>
          <div style="font-size: 1.8rem; font-weight: 700; color: #10b981;">₹${report.totalRevenue ? report.totalRevenue.toFixed(2) : '0.00'}</div>
        </div>
        <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #3b82f6;">
          <div style="font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.5rem;">Total Bookings</div>
          <div style="font-size: 1.8rem; font-weight: 700; color: #3b82f6;">${report.totalBookings || 0}</div>
        </div>
        <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #f59e0b;">
          <div style="font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.5rem;">Occupancy Rate</div>
          <div style="font-size: 1.8rem; font-weight: 700; color: #f59e0b;">${report.occupancyRate ? report.occupancyRate.toFixed(1) : '0.0'}%</div>
        </div>
        <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; border-left: 4px solid #8b5cf6;">
          <div style="font-size: 0.875rem; color: #94a3b8; margin-bottom: 0.5rem;">Avg Daily Rate</div>
          <div style="font-size: 1.8rem; font-weight: 700; color: #8b5cf6;">₹${report.averageDailyRate ? report.averageDailyRate.toFixed(2) : '0.00'}</div>
        </div>
      </div>

      <!-- Executive Summary -->
      <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem;">
        <h3 style="margin: 0 0 1rem 0; color: #e2e8f0; font-size: 1.2rem;">
          <i class="fas fa-file-alt"></i> Executive Summary
        </h3>
        <div style="color: #cbd5e1; line-height: 1.8; white-space: pre-wrap;">${report.aiSummary || 'No summary available'}</div>
      </div>

      <!-- Key Insights -->
      <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem;">
        <h3 style="margin: 0 0 1rem 0; color: #e2e8f0; font-size: 1.2rem;">
          <i class="fas fa-lightbulb"></i> Key Insights
        </h3>
        <div style="color: #cbd5e1; line-height: 1.8; white-space: pre-wrap;">${formatBulletPoints(report.keyInsights || 'No insights available')}</div>
      </div>

      <!-- Recommendations -->
      <div style="background-color: #1e293b; padding: 1.5rem; border-radius: 8px; margin-bottom: 1.5rem;">
        <h3 style="margin: 0 0 1rem 0; color: #e2e8f0; font-size: 1.2rem;">
          <i class="fas fa-tasks"></i> Strategic Recommendations
        </h3>
        <div style="color: #cbd5e1; line-height: 1.8; white-space: pre-wrap;">${formatBulletPoints(report.recommendations || 'No recommendations available')}</div>
      </div>

      <!-- Export Button -->
      <div style="text-align: center; padding-top: 1rem; border-top: 1px solid #374151;">
        <button class="btn btn-primary" onclick="exportReportPDF()">
          <i class="fas fa-download"></i> Export as PDF
        </button>
        <button class="btn btn-secondary" onclick="closeReportModal()" style="margin-left: 1rem;">
          <i class="fas fa-times"></i> Close
        </button>
      </div>
    </div>
  `

  document.getElementById('reportContent').innerHTML = reportHtml
}

function formatBulletPoints(text) {
  // Convert bullet points to styled HTML
  return text.split('\n').map(line => {
    if (line.trim().startsWith('-')) {
      return `<div style="padding-left: 1.5rem; margin-bottom: 0.5rem;">
        <i class="fas fa-check-circle" style="color: #10b981; margin-right: 0.5rem;"></i>${line.trim().substring(1).trim()}
      </div>`
    }
    return line
  }).join('\n')
}

function closeReportModal() {
  document.getElementById('monthlyReportModal').classList.remove('active')
}

function exportReportPDF() {
  alert('PDF export feature coming soon! For now, use your browser\'s print function (Ctrl+P) to save as PDF.')
  window.print()
}

// ============================================================================
// Concierge Services & Lost & Found Management
// ============================================================================

// Load service requests and lost & found items from backend
async function loadLocalData() {
  await loadServiceRequests()
  await loadLostFoundItems()
}

// Service Requests Management
async function loadServiceRequests() {
  try {
    console.log('Loading service requests from API...')
    const response = await fetch(`${API_BASE_URL}/service-requests`)
    if (response.ok) {
      serviceRequests = await response.json()
      console.log('Loaded service requests:', serviceRequests.length)
      renderServiceRequests()
    } else {
      console.error('Failed to load service requests:', response.status)
    }
  } catch (error) {
    console.error('Error loading service requests:', error)
  }
}

async function handleServiceSubmit(event) {
  event.preventDefault()
  
  const newRequest = {
    guestName: document.getElementById('serviceGuestName').value,
    roomNumber: document.getElementById('serviceRoomNumber').value,
    serviceType: document.getElementById('serviceType').value,
    description: document.getElementById('serviceDescription').value,
    status: document.getElementById('serviceStatus').value
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/service-requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newRequest)
    })
    
    if (response.ok) {
      await loadServiceRequests()
      hideModal('serviceModal')
      document.getElementById('serviceForm').reset()
      showNotification('Service request added successfully!', 'success')
    } else {
      throw new Error('Failed to create service request')
    }
  } catch (error) {
    console.error('Error creating service request:', error)
    showNotification('Error creating service request', 'error')
  }
}

function renderServiceRequests() {
  const container = document.getElementById('serviceRequests')
  
  if (!container) {
    console.warn('Service requests container not found, will retry when section is visible')
    return
  }
  
  console.log('Rendering service requests:', serviceRequests.length)
  
  if (serviceRequests.length === 0) {
    container.innerHTML = '<p style="color: #94a3b8; text-align: center; padding: 1rem;">No service requests</p>'
    return
  }
  
  container.innerHTML = serviceRequests.map(request => `
    <div class="service-card" style="background: #1e293b; padding: 1rem; border-radius: 0.5rem; margin-bottom: 0.75rem; border-left: 3px solid ${getStatusColor(request.status)};">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
        <div>
          <strong style="color: #f1f5f9;">${request.guestName}</strong>
          <span style="color: #94a3b8; margin-left: 0.5rem;">Room ${request.roomNumber}</span>
        </div>
        <span class="status-badge" style="background: ${getStatusColor(request.status)}20; color: ${getStatusColor(request.status)}; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.75rem;">
          ${request.status}
        </span>
      </div>
      <div style="color: #cbd5e1; font-size: 0.875rem; margin-bottom: 0.5rem;">
        <strong>${request.serviceType}</strong>
      </div>
      <p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 0.75rem;">${request.description}</p>
      <div style="display: flex; gap: 0.5rem;">
        <button onclick="updateServiceStatus(${request.id}, 'Completed')" class="btn-small" style="padding: 0.25rem 0.75rem; background: #10b981; border: none; color: white; border-radius: 0.25rem; cursor: pointer; font-size: 0.75rem;">
          <i class="fas fa-check"></i> Complete
        </button>
        <button onclick="deleteServiceRequest(${request.id})" class="btn-small" style="padding: 0.25rem 0.75rem; background: #ef4444; border: none; color: white; border-radius: 0.25rem; cursor: pointer; font-size: 0.75rem;">
          <i class="fas fa-trash"></i> Delete
        </button>
      </div>
    </div>
  `).join('')
}

async function updateServiceStatus(id, status) {
  try {
    const response = await fetch(`${API_BASE_URL}/service-requests/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    
    if (response.ok) {
      await loadServiceRequests()
      showNotification('Service status updated!', 'success')
    } else {
      throw new Error('Failed to update status')
    }
  } catch (error) {
    console.error('Error updating service status:', error)
    showNotification('Error updating service status', 'error')
  }
}

async function deleteServiceRequest(id) {
  if (confirm('Are you sure you want to delete this service request?')) {
    try {
      const response = await fetch(`${API_BASE_URL}/service-requests/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadServiceRequests()
        showNotification('Service request deleted!', 'success')
      } else {
        throw new Error('Failed to delete service request')
      }
    } catch (error) {
      console.error('Error deleting service request:', error)
      showNotification('Error deleting service request', 'error')
    }
  }
}

// Lost & Found Management
async function loadLostFoundItems() {
  try {
    console.log('Loading lost & found items from API...')
    const response = await fetch(`${API_BASE_URL}/lost-found`)
    if (response.ok) {
      lostFoundItems = await response.json()
      console.log('Loaded lost & found items:', lostFoundItems.length)
      renderLostFoundItems()
    } else {
      console.error('Failed to load lost & found items:', response.status)
    }
  } catch (error) {
    console.error('Error loading lost & found items:', error)
  }
}

async function handleLostFoundSubmit(event) {
  event.preventDefault()
  
  const newItem = {
    itemType: document.getElementById('itemType').value,
    description: document.getElementById('itemDescription').value,
    location: document.getElementById('itemLocation').value,
    reporterName: document.getElementById('itemReporterName').value,
    roomNumber: document.getElementById('itemRoomNumber').value,
    status: document.getElementById('itemStatus').value
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/lost-found`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newItem)
    })
    
    if (response.ok) {
      await loadLostFoundItems()
      hideModal('lostFoundModal')
      document.getElementById('lostFoundForm').reset()
      showNotification('Lost & found item added successfully!', 'success')
    } else {
      throw new Error('Failed to create lost & found item')
    }
  } catch (error) {
    console.error('Error creating lost & found item:', error)
    showNotification('Error creating lost & found item', 'error')
  }
}

function renderLostFoundItems() {
  const container = document.getElementById('lostFoundList')
  
  if (!container) {
    console.warn('Lost & found container not found, will retry when section is visible')
    return
  }
  
  console.log('Rendering lost & found items:', lostFoundItems.length)
  
  if (lostFoundItems.length === 0) {
    container.innerHTML = '<p style="color: #94a3b8; text-align: center; padding: 1rem;">No lost & found items</p>'
    return
  }
  
  container.innerHTML = lostFoundItems.map(item => `
    <div class="lost-found-card" style="background: #1e293b; padding: 1rem; border-radius: 0.5rem; margin-bottom: 0.75rem; border-left: 3px solid ${item.itemType === 'Lost' ? '#f59e0b' : '#3b82f6'};">
      <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 0.5rem;">
        <div>
          <span class="type-badge" style="background: ${item.itemType === 'Lost' ? '#f59e0b' : '#3b82f6'}20; color: ${item.itemType === 'Lost' ? '#f59e0b' : '#3b82f6'}; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.75rem; font-weight: 600;">
            ${item.itemType}
          </span>
        </div>
        <span class="status-badge" style="background: ${getStatusColor(item.status)}20; color: ${getStatusColor(item.status)}; padding: 0.25rem 0.75rem; border-radius: 1rem; font-size: 0.75rem;">
          ${item.status}
        </span>
      </div>
      <p style="color: #f1f5f9; margin-bottom: 0.5rem; font-weight: 500;">${item.description}</p>
      ${item.location ? `<p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 0.25rem;"><i class="fas fa-map-marker-alt"></i> ${item.location}</p>` : ''}
      ${item.reporterName ? `<p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 0.25rem;"><i class="fas fa-user"></i> ${item.reporterName}</p>` : ''}
      ${item.roomNumber ? `<p style="color: #94a3b8; font-size: 0.875rem; margin-bottom: 0.75rem;"><i class="fas fa-door-open"></i> Room ${item.roomNumber}</p>` : '<div style="margin-bottom: 0.75rem;"></div>'}
      <div style="display: flex; gap: 0.5rem;">
        <button onclick="updateLostFoundStatus(${item.id}, 'Claimed')" class="btn-small" style="padding: 0.25rem 0.75rem; background: #10b981; border: none; color: white; border-radius: 0.25rem; cursor: pointer; font-size: 0.75rem;">
          <i class="fas fa-check"></i> Mark Claimed
        </button>
        <button onclick="deleteLostFoundItem(${item.id})" class="btn-small" style="padding: 0.25rem 0.75rem; background: #ef4444; border: none; color: white; border-radius: 0.25rem; cursor: pointer; font-size: 0.75rem;">
          <i class="fas fa-trash"></i> Delete
        </button>
      </div>
    </div>
  `).join('')
}

async function updateLostFoundStatus(id, status) {
  try {
    const response = await fetch(`${API_BASE_URL}/lost-found/${id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    })
    
    if (response.ok) {
      await loadLostFoundItems()
      showNotification('Item status updated!', 'success')
    } else {
      throw new Error('Failed to update status')
    }
  } catch (error) {
    console.error('Error updating lost & found item status:', error)
    showNotification('Error updating item status', 'error')
  }
}

async function deleteLostFoundItem(id) {
  if (confirm('Are you sure you want to delete this item?')) {
    try {
      const response = await fetch(`${API_BASE_URL}/lost-found/${id}`, {
        method: 'DELETE'
      })
      
      if (response.ok) {
        await loadLostFoundItems()
        showNotification('Item deleted!', 'success')
      } else {
        throw new Error('Failed to delete item')
      }
    } catch (error) {
      console.error('Error deleting lost & found item:', error)
      showNotification('Error deleting item', 'error')
    }
  }
}

function getStatusColor(status) {
  const colors = {
    'Pending': '#f59e0b',
    'In Progress': '#3b82f6',
    'Completed': '#10b981',
    'Claimed': '#10b981',
    'Disposed': '#6b7280'
  }
  return colors[status] || '#94a3b8'
}

// Initialize local data on page load
document.addEventListener('DOMContentLoaded', () => {
  loadLocalData()
})

