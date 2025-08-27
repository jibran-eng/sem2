// VaxBook - Vaccination Booking System JavaScript

// Global variables
const bookings = JSON.parse(localStorage.getItem("bookings")) || []
let bookingIdCounter = Number.parseInt(localStorage.getItem("bookingIdCounter")) || 1

// DOM Content Loaded
document.addEventListener("DOMContentLoaded", () => {
  initializePage()
})

// Initialize page functionality
function initializePage() {
  setMinDate()
  setupFormValidation()
  setupSmoothScrolling()
  setupNavbarScrollEffect()
}

// Set minimum date to today
function setMinDate() {
  const today = new Date().toISOString().split("T")[0]
  const dateInput = document.getElementById("preferredDate")
  if (dateInput) {
    dateInput.min = today
  }
}

// Setup form validation and submission
function setupFormValidation() {
  const form = document.getElementById("bookingForm")
  if (!form) return

  form.addEventListener("submit", (e) => {
    e.preventDefault()

    if (validateForm()) {
      submitBooking()
    }
  })

  // Real-time validation
  const inputs = form.querySelectorAll("input, select, textarea")
  inputs.forEach((input) => {
    input.addEventListener("blur", function () {
      validateField(this)
    })

    input.addEventListener("input", function () {
      clearFieldError(this)
    })
  })
}

// Validate individual field
function validateField(field) {
  const value = field.value.trim()
  let isValid = true
  let errorMessage = ""

  // Clear previous errors
  clearFieldError(field)

  // Required field validation
  if (field.hasAttribute("required") && !value) {
    isValid = false
    errorMessage = "This field is required"
  }

  // Specific field validations
  switch (field.type) {
    case "email":
      if (value && !isValidEmail(value)) {
        isValid = false
        errorMessage = "Please enter a valid email address"
      }
      break
    case "tel":
      if (value && !isValidPhone(value)) {
        isValid = false
        errorMessage = "Please enter a valid phone number"
      }
      break
    case "number":
      if (field.id === "age") {
        const age = Number.parseInt(value)
        if (value && (age < 1 || age > 120)) {
          isValid = false
          errorMessage = "Please enter a valid age (1-120)"
        }
      }
      break
    case "date":
      if (value && new Date(value) < new Date()) {
        isValid = false
        errorMessage = "Please select a future date"
      }
      break
  }

  if (!isValid) {
    showFieldError(field, errorMessage)
  }

  return isValid
}

// Validate entire form
function validateForm() {
  const form = document.getElementById("bookingForm")
  const inputs = form.querySelectorAll("input[required], select[required]")
  let isValid = true

  inputs.forEach((input) => {
    if (!validateField(input)) {
      isValid = false
    }
  })

  // Check terms and conditions
  const termsCheckbox = document.getElementById("terms")
  if (!termsCheckbox.checked) {
    showFieldError(termsCheckbox, "You must agree to the terms and conditions")
    isValid = false
  }

  return isValid
}

// Show field error
function showFieldError(field, message) {
  field.classList.add("is-invalid")

  // Remove existing error message
  const existingError = field.parentNode.querySelector(".invalid-feedback")
  if (existingError) {
    existingError.remove()
  }

  // Add new error message
  const errorDiv = document.createElement("div")
  errorDiv.className = "invalid-feedback"
  errorDiv.textContent = message
  field.parentNode.appendChild(errorDiv)
}

// Clear field error
function clearFieldError(field) {
  field.classList.remove("is-invalid")
  const errorDiv = field.parentNode.querySelector(".invalid-feedback")
  if (errorDiv) {
    errorDiv.remove()
  }
}

// Email validation
function isValidEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Phone validation
function isValidPhone(phone) {
  const phoneRegex = /^[+]?[1-9][\d]{0,15}$/
  return phoneRegex.test(phone.replace(/[\s\-$$$$]/g, ""))
}

// Submit booking
function submitBooking() {
  const form = document.getElementById("bookingForm")
  const submitBtn = form.querySelector('button[type="submit"]')

  // Show loading state
  const originalText = submitBtn.innerHTML
  submitBtn.innerHTML = '<span class="loading"></span> Processing...'
  submitBtn.disabled = true

  // Simulate API call delay
  setTimeout(() => {
    const bookingData = {
      id: bookingIdCounter++,
      firstName: document.getElementById("firstName").value,
      lastName: document.getElementById("lastName").value,
      email: document.getElementById("email").value,
      phone: document.getElementById("phone").value,
      age: document.getElementById("age").value,
      gender: document.getElementById("gender").value,
      vaccineType: document.getElementById("vaccineType").value,
      location: document.getElementById("location").value,
      preferredDate: document.getElementById("preferredDate").value,
      preferredTime: document.getElementById("preferredTime").value,
      medicalHistory: document.getElementById("medicalHistory").value,
      bookingDate: new Date().toISOString(),
      status: "confirmed",
    }

    // Save to localStorage
    bookings.push(bookingData)
    localStorage.setItem("bookings", JSON.stringify(bookings))
    localStorage.setItem("bookingIdCounter", bookingIdCounter.toString())

    // Reset form
    form.reset()

    // Reset button
    submitBtn.innerHTML = originalText
    submitBtn.disabled = false

    // Show success modal
    showSuccessModal(bookingData)
  }, 2000)
}

// Show success modal
function showSuccessModal(bookingData) {
  // Check if Bootstrap is available
  if (typeof window.bootstrap === "undefined") {
    // Fallback: show alert if Bootstrap is not loaded
    alert(
      `Booking Confirmed!\n\nBooking ID: #${bookingData.id.toString().padStart(4, "0")}\nName: ${bookingData.firstName} ${bookingData.lastName}\nVaccine: ${getVaccineDisplayName(bookingData.vaccineType)}\nDate: ${formatDate(bookingData.preferredDate)} at ${formatTime(bookingData.preferredTime)}\nLocation: ${getLocationDisplayName(bookingData.location)}`,
    )
    return
  }

  const modal = new window.bootstrap.Modal(document.getElementById("successModal"))

  // Update booking details in modal
  const detailsDiv = document.getElementById("bookingDetails")
  detailsDiv.innerHTML = `
        <div class="booking-summary">
            <p><strong>Booking ID:</strong> #${bookingData.id.toString().padStart(4, "0")}</p>
            <p><strong>Name:</strong> ${bookingData.firstName} ${bookingData.lastName}</p>
            <p><strong>Vaccine:</strong> ${getVaccineDisplayName(bookingData.vaccineType)}</p>
            <p><strong>Date & Time:</strong> ${formatDate(bookingData.preferredDate)} at ${formatTime(bookingData.preferredTime)}</p>
            <p><strong>Location:</strong> ${getLocationDisplayName(bookingData.location)}</p>
        </div>
    `

  modal.show()
}

// Helper functions for display names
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

// Format date for display
function formatDate(dateString) {
  const date = new Date(dateString)
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  })
}

// Format time for display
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

// Smooth scrolling for navigation
function setupSmoothScrolling() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
      e.preventDefault()
      const target = document.querySelector(this.getAttribute("href"))
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }
    })
  })
}

// Navbar scroll effect
function setupNavbarScrollEffect() {
  const navbar = document.querySelector(".navbar")

  window.addEventListener("scroll", () => {
    if (window.scrollY > 100) {
      navbar.classList.add("navbar-scrolled")
    } else {
      navbar.classList.remove("navbar-scrolled")
    }
  })
}

// Scroll to booking section
function scrollToBooking() {
  const bookingSection = document.getElementById("booking")
  if (bookingSection) {
    bookingSection.scrollIntoView({
      behavior: "smooth",
      block: "start",
    })
  }
}

// Export functions for admin panel
window.VaxBookAPI = {
  getBookings: () => bookings,
  getBookingById: (id) => bookings.find((booking) => booking.id === id),
  updateBookingStatus: (id, status) => {
    const booking = bookings.find((b) => b.id === id)
    if (booking) {
      booking.status = status
      localStorage.setItem("bookings", JSON.stringify(bookings))
      return true
    }
    return false
  },
  deleteBooking: (id) => {
    const index = bookings.findIndex((b) => b.id === id)
    if (index !== -1) {
      bookings.splice(index, 1)
      localStorage.setItem("bookings", JSON.stringify(bookings))
      return true
    }
    return false
  },
  getStats: () => {
    const total = bookings.length
    const confirmed = bookings.filter((b) => b.status === "confirmed").length
    const completed = bookings.filter((b) => b.status === "completed").length
    const cancelled = bookings.filter((b) => b.status === "cancelled").length

    return { total, confirmed, completed, cancelled }
  },
}
