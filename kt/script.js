// =======================
// BIẾN GLOBAL
// =======================
let employees = JSON.parse(localStorage.getItem("employees")) || []
let currentPage = 1
let pageSize = 10
let keyword = ""
let sortType = ""

// =======================
// DOM
// =======================
const inputName = document.getElementById("inputName")
const inputDob = document.getElementById("inputDob")
const inputEmail = document.getElementById("inputEmail")
const inputAddress = document.getElementById("inputAddress")
const btnSubmit = document.getElementById("btnSubmit")
const tableBody = document.getElementById("tableBody")
const searchInput = document.getElementById("searchInput")
const sortSelect = document.getElementById("sortSelect")
const pageSizeSelect = document.getElementById("pageSizeSelect")
const editIdInput = document.getElementById("editId")
const formTitle = document.getElementById("formTitle")

// =======================
// VALIDATE
// =======================
function validate(name, dob, email, id = null) {
  if (!name.trim()) {
    alert("Tên không được để trống")
    return false
  }

  if (!dob) {
    alert("Ngày sinh không được để trống")
    return false
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailRegex.test(email)) {
    alert("Email không hợp lệ")
    return false
  }

  const isDuplicate = employees.some(
    (emp) => emp.email === email && emp.id != id
  )

  if (isDuplicate) {
    alert("Email đã tồn tại")
    return false
  }

  return true
}

// =======================
// FORMAT DATE
// =======================
function formatDate(dateStr) {
  const d = new Date(dateStr)
  return `${String(d.getDate()).padStart(2, "0")}/${String(
    d.getMonth() + 1
  ).padStart(2, "0")}/${d.getFullYear()}`
}

// =======================
// SAVE LOCAL
// =======================
function saveData() {
  localStorage.setItem("employees", JSON.stringify(employees))
}

// =======================
// THÊM / UPDATE
// =======================
btnSubmit.onclick = function () {
  const name = inputName.value
  const dob = inputDob.value
  const email = inputEmail.value
  const address = inputAddress.value
  const editId = editIdInput.value

  if (!validate(name, dob, email, editId)) return

  if (editId) {
    // UPDATE
    const index = employees.findIndex((e) => e.id == editId)
    employees[index] = { id: editId, name, dob, email, address }
    alert("Cập nhật nhân viên thành công!")
  } else {
    // CREATE
    const newEmp = {
      id: employees.length + 1,
      name,
      dob,
      email,
      address,
    }
    employees.push(newEmp)
    alert("Thêm nhân viên thành công!")
  }

  saveData()
  resetForm()
  currentPage = 1
  render()
}

// =======================
// RESET FORM
// =======================
function resetForm() {
  inputName.value = ""
  inputDob.value = ""
  inputEmail.value = ""
  inputAddress.value = ""
  editIdInput.value = ""
  formTitle.innerText = "Thêm nhân viên mới"
  btnSubmit.innerText = "Thêm nhân viên"
}

// =======================
// DELETE
// =======================
function deleteEmployee(id) {
  const emp = employees.find((e) => e.id == id)
  if (confirm(`Xóa ${emp.name}?`)) {
    employees = employees.filter((e) => e.id != id)
    saveData()
    alert("Xóa thành công!")
    currentPage = 1
    render()
  }
}

// =======================
// EDIT
// =======================
function editEmployee(id) {
  const emp = employees.find((e) => e.id == id)

  inputName.value = emp.name
  inputDob.value = emp.dob
  inputEmail.value = emp.email
  inputAddress.value = emp.address
  editIdInput.value = emp.id

  formTitle.innerText = "Cập nhật nhân viên"
  btnSubmit.innerText = "Lưu thay đổi"
}

// =======================
// SEARCH
// =======================
searchInput.oninput = function () {
  keyword = this.value.toLowerCase()
  currentPage = 1
  render()
}

// =======================
// SORT
// =======================
sortSelect.onchange = function () {
  sortType = this.value
  render()
}

// =======================
// PAGE SIZE
// =======================
pageSizeSelect.onchange = function () {
  pageSize = Number(this.value)
  currentPage = 1
  render()
}

// =======================
// FILTER + SORT
// =======================
function getFilteredData() {
  let data = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(keyword) ||
      e.email.toLowerCase().includes(keyword)
  )

  if (sortType === "name_asc") {
    data.sort((a, b) => a.name.localeCompare(b.name))
  } else if (sortType === "name_desc") {
    data.sort((a, b) => b.name.localeCompare(a.name))
  } else if (sortType === "dob_asc") {
    data.sort((a, b) => new Date(a.dob) - new Date(b.dob))
  } else if (sortType === "dob_desc") {
    data.sort((a, b) => new Date(b.dob) - new Date(a.dob))
  }

  return data
}

// =======================
// PAGINATION
// =======================
function renderPagination(totalPages) {
  const pagination = document.getElementById("pagination")
  pagination.innerHTML = ""

  for (let i = 1; i <= totalPages; i++) {
    const btn = document.createElement("button")
    btn.innerText = i
    if (i === currentPage) btn.classList.add("active")

    btn.onclick = () => {
      currentPage = i
      render()
    }

    pagination.appendChild(btn)
  }
}

// =======================
// RENDER
// =======================
function render() {
  const data = getFilteredData()
  const total = data.length

  const start = (currentPage - 1) * pageSize
  const paginated = data.slice(start, start + pageSize)

  tableBody.innerHTML = ""

  if (total === 0) {
    document.getElementById("emptyState").style.display = "block"
    return
  } else {
    document.getElementById("emptyState").style.display = "none"
  }

  paginated.forEach((emp, index) => {
    const row = `
      <tr>
        <td>${start + index + 1}</td>
        <td>${emp.name}</td>
        <td>${formatDate(emp.dob)}</td>
        <td>${emp.email}</td>
        <td>${emp.address}</td>
        <td>
          <button onclick="editEmployee(${emp.id})">Sửa</button>
          <button onclick="deleteEmployee(${emp.id})">Xóa</button>
        </td>
      </tr>
    `
    tableBody.innerHTML += row
  })

  const totalPages = Math.ceil(total / pageSize)
  renderPagination(totalPages)

  document.getElementById(
    "pageInfo"
  ).innerHTML = `Hiển thị <strong>${start + 1} - ${Math.min(
    start + pageSize,
    total
  )}</strong> trong <strong>${total}</strong>`
}

// =======================
// INIT
// =======================
render()