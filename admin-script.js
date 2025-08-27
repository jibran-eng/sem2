// Admin Dashboard JavaScript

let currentFilter = "all"
let currentBookings = []

// Initialize admin dashboard
document.addEventListener("DOMContentLoaded", () => {
  initializeAdmin()
})

function initializeAdmin() {
  loadBookings()
  updateStats()
  setupEventListeners()
  setupRealTimeUpdates()
}

// Setup event listeners
function setupEventListeners() {
  // Search functionality
  const searchInput = document.getElementById("searchInput")
  if (searchInput) {
    searchInput.addEventListener("input", debounce(handleSearch, 300))
  }

  // Filter functionality
  const vaccineFilter = document.getElementById("vaccineFilter")
  const locationFilter = document.getElementById("locationFilter")

  if (vaccineFilter) {
    vaccineFilter.addEventListener("change", handleFilters)
  }

  if (locationFilter) {
    locationFilter.addEventListener("change", handleFilters)
  }

  // Delete confirmation
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn")
  if (confirmDeleteBtn) {
    confirmDeleteBtn.addEventListener("click", handleDeleteConfirm)
  }
}

// Load bookings from localStorage
function loadBookings() {
  if (typeof window.VaxBookAPI !== "undefined") {
    currentBookings = window.VaxBookAPI.getBookings()
  } else {
    currentBookings = JSON.parse(localStorage.getItem("bookings")) || []
  }

  renderBookings(currentBookings)
}

// Update dashboard statistics
function updateStats() {
  let stats

  if (typeof window.VaxBookAPI !== "undefined") {
    stats = window.VaxBookAPI.getStats()
  } else {
    const bookings = JSON.parse(localStorage.getItem("bookings")) || []
    stats = {
      total: bookings.length,
      confirmed: bookings.filter((b) => b.status === "confirmed").length,
      completed: bookings.filter((b) => b.status === "completed").length,
      cancelled: bookings.filter((b) => b.status === "cancelled").length,
    }
  }

  // Update stat cards with animation
  animateCounter("totalBookings", stats.total)
  animateCounter("confirmedBookings", stats.confirmed)
  animateCounter("completedBookings", stats.completed)
  animateCounter("cancelledBookings", stats.cancelled)
}

// Animate counter
function animateCounter(elementId, targetValue) {
  const element = document.getElementById(elementId)
  if (!element) return

  const startValue = 0
  const duration = 1000
  const startTime = performance.now()

  function updateCounter(currentTime) {
    const elapsed = currentTime - startTime
    const progress = Math.min(elapsed / duration, 1)

    const currentValue = Math.floor(startValue + (targetValue - startValue) * progress)
    element.textContent = currentValue

    if (progress < 1) {
      requestAnimationFrame(updateCounter)
    }
  }

  requestAnimationFrame(updateCounter)
}

// Render bookings table
function renderBookings(bookings) {
  const tbody = document.getElementById("bookingsTableBody")
  const noBookings = document.getElementById("noBookings")

  if (!tbody) return

  if (bookings.length === 0) {
    tbody.innerHTML = ""
    if (noBookings) noBookings.style.display = "block"
    return
  }

  if (noBookings) noBookings.style.display = "none"

  tbody.innerHTML = bookings
    .map(
      (booking) => `
        <tr>
            <td><strong>#${booking.id.toString().padStart(4, "0")}</strong></td>
            <td>
                <div>
                    <strong>${booking.firstName} ${booking.lastName}</strong>
                    <br>
                    <small class="text-muted">Age: ${booking.age}, ${booking.gender}</small>
                </div>
            </td>
            <td>
                <div>
                    <i class="fas fa-envelope text-muted me-1"></i>${booking.email}
                    <br>
                    <i class="fas fa-phone text-muted me-1"></i>${booking.phone}
                </div>
            </td>
            <td>
                <span class="badge bg-info">${getVaccineDisplayName(booking.vaccineType)}</span>
            </td>
            <td>
                <div>
                    <i class="fas fa-calendar text-muted me-1"></i>${formatDate(booking.preferredDate)}
                    <br>
                    <i class="fas fa-clock text-muted me-1"></i>${formatTime(booking.preferredTime)}
                </div>
            </td>
            <td>
                <small>${getLocationDisplayName(booking.location)}</small>
            </td>
            <td>
                <span class="status-badge status-${booking.status}">${booking.status}</span>
            </td>
            <td>
                <div class="btn-group" role="group">
                    <button class="btn btn-sm btn-outline-primary" onclick="viewBooking(${booking.id})" title="View Details">
                        <i class="fas fa-eye"></i>
                    </button>
                    <div class="btn-group" role="group">
                        <button class="btn btn-sm btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" title="Change Status">
                            <i class="fas fa-edit"></i>
                        </button>
                        <ul class="dropdown-menu">
                            <li><a class="dropdown-item" href="#" onclick="updateStatus(${booking.id}, 'confirmed')">
                                <i class="fas fa-check text-success me-2"></i>Confirmed
                            </a></li>
                            <li><a class="dropdown-item" href="#" onclick="updateStatus(${booking.id}, 'completed')">
                                <i class="fas fa-syringe text-info me-2"></i>Completed
                            </a></li>
                            <li><a class="dropdown-item" href="#" onclick="updateStatus(${booking.id}, 'cancelled')">
                                <i class="fas fa-times text-danger me-2"></i>Cancelled
                            </a></li>
                        </ul>
                    </div>
                    <button class="btn btn-sm btn-outline-danger" onclick="deleteBooking(${booking.id})" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `,
    )
    .join("")
}

// Filter bookings by status
function filterBookings(status) {
  currentFilter = status

  // Update active button
  document.querySelectorAll(".btn-group .btn").forEach((btn) => {
    btn.classList.remove("active")
  })
  event.target.classList.add("active")

  applyFilters()
}

// Handle search
function handleSearch() {
  applyFilters()
}

// Handle filters
function handleFilters() {
  applyFilters()
}

// Apply all filters
function applyFilters() {
  let filteredBookings = [...currentBookings]

  // Status filter
  if (currentFilter !== "all") {
    filteredBookings = filteredBookings.filter((booking) => booking.status === currentFilter)
  }

  // Search filter
  const searchTerm = document.getElementById("searchInput")?.value.toLowerCase() || ""
  if (searchTerm) {
    filteredBookings = filteredBookings.filter(
      (booking) =>
        booking.firstName.toLowerCase().includes(searchTerm) ||
        booking.lastName.toLowerCase().includes(searchTerm) ||
        booking.email.toLowerCase().includes(searchTerm) ||
        booking.id.toString().includes(searchTerm),
    )
  }

  // Vaccine filter
  const vaccineFilter = document.getElementById("vaccineFilter")?.value || ""
  if (vaccineFilter) {
    filteredBookings = filteredBookings.filter((booking) => booking.vaccineType === vaccineFilter)
  }

  // Location filter
  const locationFilter = document.getElementById("locationFilter")?.value || ""
  if (locationFilter) {
    filteredBookings = filteredBookings.filter((booking) => booking.location === locationFilter)
  }

  renderBookings(filteredBookings)
}

// View booking details
function viewBooking(id) {
  const booking = currentBookings.find((b) => b.id === id)
  if (!booking) return

  const modalBody = document.getElementById("bookingModalBody")
  if (!modalBody) return

  modalBody.innerHTML = `
        <div class="row">
            <div class="col-md-6">
                <h6 class="fw-bold mb-3">Personal Information</h6>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Booking ID:</span>
                    <span class="booking-detail-value">#${booking.id.toString().padStart(4, "0")}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Full Name:</span>
                    <span class="booking-detail-value">${booking.firstName} ${booking.lastName}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Email:</span>
                    <span class="booking-detail-value">${booking.email}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Phone:</span>
                    <span class="booking-detail-value">${booking.phone}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Age:</span>
                    <span class="booking-detail-value">${booking.age} years</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Gender:</span>
                    <span class="booking-detail-value">${booking.gender}</span>
                </div>
            </div>
            <div class="col-md-6">
                <h6 class="fw-bold mb-3">Appointment Details</h6>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Vaccine Type:</span>
                    <span class="booking-detail-value">${getVaccineDisplayName(booking.vaccineType)}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Preferred Date:</span>
                    <span class="booking-detail-value">${formatDate(booking.preferredDate)}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Preferred Time:</span>
                    <span class="booking-detail-value">${formatTime(booking.preferredTime)}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Location:</span>
                    <span class="booking-detail-value">${getLocationDisplayName(booking.location)}</span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Status:</span>
                    <span class="booking-detail-value">
                        <span class="status-badge status-${booking.status}">${booking.status}</span>
                    </span>
                </div>
                <div class="booking-detail-row">
                    <span class="booking-detail-label">Booking Date:</span>
                    <span class="booking-detail-value">${formatDateTime(booking.bookingDate)}</span>
                </div>
            </div>
        </div>
        ${
          booking.medicalHistory
            ? `
            <div class="mt-4">
                <h6 class="fw-bold mb-3">Medical History / Allergies</h6>
                <div class="p-3 bg-light rounded">
                    ${booking.medicalHistory}
                </div>
            </div>
        `
            : ""
        }
    `

  // Check if Bootstrap is available
  if (typeof window.bootstrap === "undefined") {
    // Fallback: show alert if Bootstrap is not loaded
    alert(
      "Booking Details:\n\n" +
        `ID: #${booking.id.toString().padStart(4, "0")}\n` +
        `Name: ${booking.firstName} ${booking.lastName}\n` +
        `Email: ${booking.email}\n` +
        `Phone: ${booking.phone}\n` +
        `Vaccine: ${getVaccineDisplayName(booking.vaccineType)}\n` +
        `Date: ${formatDate(booking.preferredDate)} at ${formatTime(booking.preferredTime)}\n` +
        `Location: ${getLocationDisplayName(booking.location)}\n` +
        `Status: ${booking.status}`,
    )
    return
  }

  const modal = new window.bootstrap.Modal(document.getElementById("bookingModal"))
  modal.show()
}

// Update booking status
function updateStatus(id, newStatus) {
  if (typeof window.VaxBookAPI !== "undefined") {
    if (window.VaxBookAPI.updateBookingStatus(id, newStatus)) {
      loadBookings()
      updateStats()
      showToast("Status updated successfully", "success")
    }
  } else {
    const bookings = JSON.parse(localStorage.getItem("bookings")) || []
    const booking = bookings.find((b) => b.id === id)
    if (booking) {
      booking.status = newStatus
      localStorage.setItem("bookings", JSON.stringify(bookings))
      loadBookings()
      updateStats()
      showToast("Status updated successfully", "success")
    }
  }
}

// Delete booking
let bookingToDelete = null

function deleteBooking(id) {
  bookingToDelete = id

  // Check if Bootstrap is available
  if (typeof window.bootstrap === "undefined") {
    // Fallback: use confirm dialog
    if (confirm("Are you sure you want to delete this booking? This action cannot be undone.")) {
      handleDeleteConfirm()
    }
    return
  }

  const modal = new window.bootstrap.Modal(document.getElementById("deleteModal"))
  modal.show()
}

function handleDeleteConfirm() {
  if (!bookingToDelete) return

  if (typeof window.VaxBookAPI !== "undefined") {
    if (window.VaxBookAPI.deleteBooking(bookingToDelete)) {
      loadBookings()
      updateStats()
      showToast("Booking deleted successfully", "success")
    }
  } else {
    const bookings = JSON.parse(localStorage.getItem("bookings")) || []
    const index = bookings.findIndex((b) => b.id === bookingToDelete)
    if (index !== -1) {
      bookings.splice(index, 1)
      localStorage.setItem("bookings", JSON.stringify(bookings))
      loadBookings()
      updateStats()
      showToast("Booking deleted successfully", "success")
    }
  }

  bookingToDelete = null

  // Close modal if Bootstrap is available
  if (typeof window.bootstrap !== "undefined") {
    const modal = window.bootstrap.Modal.getInstance(document.getElementById("deleteModal"))
    if (modal) modal.hide()
  }
}

// Show toast notification
function showToast(message, type = "info") {
  // Check if Bootstrap is available
  if (typeof window.bootstrap === "undefined") {
    // Fallback: show alert
    alert(message)
    return
  }

  // Create toast element
  const toastHtml = `
        <div class="toast align-items-center text-white bg-${type === "success" ? "success" : "primary"} border-0" role="alert">
            <div class="d-flex">
                <div class="toast-body">
                    <i class="fas fa-${type === "success" ? "check-circle" : "info-circle"} me-2"></i>
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        </div>
    `

  // Add to toast container or create one
  let toastContainer = document.querySelector(".toast-container")
  if (!toastContainer) {
    toastContainer = document.createElement("div")
    toastContainer.className = "toast-container position-fixed top-0 end-0 p-3"
    document.body.appendChild(toastContainer)
  }

  toastContainer.insertAdjacentHTML("beforeend", toastHtml)

  // Show toast
  const toastElement = toastContainer.lastElementChild
  const toast = new window.bootstrap.Toast(toastElement)
  toast.show()

  // Remove toast element after it's hidden
  toastElement.addEventListener("hidden.bs.toast", () => {
    toastElement.remove()
  })
}

// Setup real-time updates
function setupRealTimeUpdates() {
  // Check for updates every 30 seconds
  setInterval(() => {
    loadBookings()
    updateStats()
  }, 30000)
}

// Format date and time for display
function formatDateTime(dateString) {
  const date = new Date(dateString)
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}

// Debounce function for search
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Helper functions (reuse from main script)
function getVaccineDisplayName(value) {
  const vaccines = {
    covid19: "COVID-19",
    flu: "Influenza",
    hepatitis: "Hepatitis B",
    tetanus: "Tetanus",
  }
  return vaccines[value] || value
}

function getLocationDisplayName(value) {
  const locations = {
    downtown: "Downtown Medical Center",
    northside: "Northside Clinic",
    southside: "Southside Hospital",
    westend: "West End Health Center",
  }
  return locations[value] || value
}

function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    weekday: "short",
    year: "numeric",
    month: "short",
    day: "numeric",
  })
}

function formatTime(timeString) {
  const [hours, minutes] = timeString.split(":")
  const date = new Date()
  date.setHours(Number.parseInt(hours), Number.parseInt(minutes))
  return date.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })
}
