
// ROOMIFY - JavaScript, DOM, jQuery, event handling, array, dan AJAX
"use strict";

const STORAGE_KEY = "roomifyBookings";

let rooms = [];
let schedules = [];
let bookings = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");

const $id = (id) => document.getElementById(id);

const todayISO = () => {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
};

// Menampilkan notifikasi
function showToast(message, duration = 2800) {
    const toast = $id("toast");
    toast.textContent = message;
    toast.classList.add("show");

    window.setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}

// Menyimpan data peminjaman
function saveBookings() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    updateDashboardStats();
}

// Memperbarui statistik dashboard
function updateDashboardStats() {
    $id("totalRooms").textContent = rooms.length;

    $id("totalCapacity").textContent = rooms.reduce(
        (sum, room) => sum + Number(room.capacity || 0), 0
    );

    $id("totalBookings").textContent = bookings.length;

    $id("availableRooms").textContent = rooms.filter(
        room => room.status === "Tersedia"
    ).length;

    $("#recordCount").text(`${bookings.length} pengajuan`);
}

// Mengambil data ruangan dari JSON menggunakan AJAX
function loadRoomData() {
    $("#roomLoadStatus").text("Sedang mengambil data JSON...");

    $.getJSON("./data/ruangan.json")
        .done(function(data) {
            rooms = data.rooms || [];
            schedules = data.schedules || [];

            renderRooms(rooms);
            populateRoomSelect();
            renderSchedules(schedules);
            updateDashboardStats();

            $("#roomLoadStatus").text(
                `Data berhasil dimuat · ${rooms.length} ruangan`
            );

            showToast("Data ruangan berhasil dimuat dari file JSON.");
        })
        .fail(function() {
            $("#roomLoadStatus").text("Data gagal dimuat.");

            $("#roomList").html(`
                <div class="empty-state">
                    Data ruangan tidak dapat dimuat.
                    Pastikan file data/ruangan.json tersedia.
                </div>
            `);

            $("#scheduleTable").html(`
                <tr>
                    <td colspan="5" class="empty-cell">
                        Data jadwal gagal dimuat.
                    </td>
                </tr>
            `);
        });
}

// Menampilkan daftar ruangan
function renderRooms(roomData) {
    const container = $("#roomList");
    container.empty();

    if (!roomData.length) {
        container.html(
            '<div class="empty-state">Ruangan tidak ditemukan.</div>'
        );
        return;
    }

    roomData.forEach((room) => {
        const imagePath = `./images/ruang${escapeHTML(room.id)}.jpg`;

        const card = $(`
            <article class="room-card">
                <div class="room-visual">
                    <img
                        src="${imagePath}"
                        alt="Foto ${escapeHTML(room.name)}"
                        onerror="this.style.display='none';"
                    >
                    <small class="room-status">
                        ${escapeHTML(room.status)}
                    </small>
                </div>

                <div class="room-body">
                    <h3>${escapeHTML(room.name)}</h3>

                    <p>
                        ${escapeHTML(room.building)}
                        ·
                        ${escapeHTML(room.floor)}
                    </p>

                    <div class="room-meta">
                        <span>♙ ${room.capacity} orang</span>
                        <span>▣ ${room.facilities.length} fasilitas</span>
                    </div>

                    <button
                        class="button button-dark choose-room"
                        type="button"
                        data-room="${escapeHTML(room.id)}"
                    >
                        Ajukan Peminjaman →
                    </button>
                </div>
            </article>
        `);

        container.append(card);
    });
}

// Mengisi pilihan ruangan pada form
function populateRoomSelect() {
    const select = $("#roomSelect");

    select.html('<option value="">Pilih ruangan</option>');

    rooms.forEach(room => {
        select.append(`
            <option value="${escapeHTML(room.id)}">
                ${escapeHTML(room.name)} — ${room.capacity} orang
            </option>
        `);
    });
}

// Menampilkan jadwal ruangan
function renderSchedules(scheduleData) {
    const tbody = $("#scheduleTable");
    tbody.empty();

    if (!scheduleData.length) {
        tbody.html(`
            <tr>
                <td colspan="5" class="empty-cell">
                    Belum ada jadwal.
                </td>
            </tr>
        `);
        return;
    }

    scheduleData.forEach(item => {
        const room = rooms.find(r => r.id === item.roomId);

        if (!room) return;

        const statusClass = item.status === "Digunakan"
            ? "status-used"
            : "status-free";

        tbody.append(`
            <tr>
                <td><strong>${escapeHTML(room.name)}</strong></td>
                <td>${formatDate(item.date)}</td>
                <td>${item.start}–${item.end}</td>
                <td>${escapeHTML(item.activity)}</td>
                <td>
                    <span class="status-pill ${statusClass}">
                        ${escapeHTML(item.status)}
                    </span>
                </td>
            </tr>
        `);
    });
}

// Menampilkan data peminjaman
function renderBookings(searchTerm = "") {
    const tbody = $("#bookingTable");
    tbody.empty();

    let shown = 0;
    const keyword = searchTerm.toLowerCase();

    for (let i = 0; i < bookings.length; i++) {
        const booking = bookings[i];

        if (!booking || !booking.id) continue;

        const text = `${booking.name} ${booking.roomName} ${booking.purpose}`.toLowerCase();

        if (keyword && !text.includes(keyword)) continue;

        shown++;

        tbody.append(`
            <tr>
                <td>
                    <strong>${escapeHTML(booking.name)}</strong>
                    <br>
                    <small>${escapeHTML(booking.email)}</small>
                </td>

                <td>${escapeHTML(booking.roomName)}</td>
                <td>${formatDate(booking.date)}</td>
                <td>${booking.start}–${booking.end}</td>
                <td>${escapeHTML(booking.purpose)}</td>

                <td>
                    <button
                        class="delete-btn"
                        type="button"
                        data-id="${escapeHTML(booking.id)}"
                    >
                        Hapus
                    </button>
                </td>
            </tr>
        `);
    }

    if (shown === 0) {
        tbody.html(`
            <tr>
                <td colspan="6" class="empty-cell">
                    ${keyword
                        ? "Data yang dicari tidak ditemukan."
                        : "Belum ada data peminjaman."}
                </td>
            </tr>
        `);
    }

    $("#recordCount").text(
        `${shown} dari ${bookings.length} pengajuan`
    );
}

// Format tanggal Indonesia
function formatDate(dateString) {
    if (!dateString) return "-";

    return new Date(`${dateString}T00:00:00`).toLocaleDateString(
        "id-ID",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );
}

// Mengamankan teks HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

// Menampilkan pesan kesalahan pada form
function setFieldError(fieldId, message) {
    const input = $id(fieldId);

    const errorId = fieldId
        .replace("borrowerName", "name")
        .replace("borrowerEmail", "email")
        .replace("borrowerPhone", "phone")
        .replace("borrowerRole", "role")
        .replace("roomSelect", "room")
        .replace("bookingDate", "date")
        .replace("startTime", "time")
        .replace("endTime", "endTime")
        .replace("purpose", "purpose") + "Error";

    const error = $id(errorId);
    const field = input.closest(".form-field");

    if (field) {
        field.classList.toggle("invalid", Boolean(message));
    }

    if (error) {
        error.textContent = message;
    }
}

// Menghapus semua pesan kesalahan
function clearErrors() {
    document.querySelectorAll(".field-error").forEach(el => {
        el.textContent = "";
    });

    document.querySelectorAll(".form-field").forEach(el => {
        el.classList.remove("invalid");
    });

    $id("formNotice").textContent = "";
}

// Memeriksa bentrokan jadwal
function hasScheduleConflict(roomId, date, start, end) {
    for (const item of schedules) {
        if (
            item.roomId !== roomId ||
            item.date !== date ||
            item.status !== "Digunakan"
        ) continue;

        if (start < item.end && end > item.start) {
            return true;
        }
    }

    for (const item of bookings) {
        if (item.roomId !== roomId || item.date !== date) continue;

        if (start < item.end && end > item.start) {
            return true;
        }
    }

    return false;
}

// Validasi form peminjaman
function validateBooking(data) {
    const errors = {};

    if (data.name.trim().length < 3) {
        errors.borrowerName = "Nama wajib diisi minimal 3 karakter.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(data.email)) {
        errors.borrowerEmail = "Format email belum benar. Contoh: nama@email.com.";
    }

    const digits = data.phone.replace(/[+\s()-]/g, "");

    if (!/^(?:62|0)?[0-9]{8,13}$/.test(digits)) {
        errors.borrowerPhone = "Nomor telepon harus berisi 10–13 digit yang valid.";
    }

    if (data.role.trim().length < 2) {
        errors.borrowerRole = "Program atau unit wajib diisi.";
    }

    if (!data.roomId) {
        errors.roomSelect = "Silakan pilih ruangan.";
    }

    if (!data.date) {
        errors.bookingDate = "Tanggal peminjaman wajib dipilih.";
    } else if (data.date < todayISO()) {
        errors.bookingDate = "Tanggal tidak boleh sebelum hari ini.";
    }

    if (!data.start) {
        errors.startTime = "Waktu mulai wajib dipilih.";
    }

    if (!data.end) {
        errors.endTime = "Waktu selesai wajib dipilih.";
    }

    if (data.start && data.end && data.end <= data.start) {
        errors.endTime = "Waktu selesai harus setelah waktu mulai.";
    }

    if (data.purpose.trim().length < 5) {
        errors.purpose = "Keperluan diisi minimal 5 karakter.";
    }

    if (
        data.roomId &&
        data.date &&
        data.start &&
        data.end &&
        data.end > data.start &&
        hasScheduleConflict(
            data.roomId,
            data.date,
            data.start,
            data.end
        )
    ) {
        errors.startTime = "Jadwal ruangan berbenturan. Pilih waktu lain.";
    }

    return errors;
}

// Proses pengiriman form peminjaman
function handleBookingSubmit(event) {
    event.preventDefault();
    clearErrors();

    const data = {
        name: $id("borrowerName").value,
        email: $id("borrowerEmail").value.trim(),
        phone: $id("borrowerPhone").value.trim(),
        role: $id("borrowerRole").value,
        roomId: $id("roomSelect").value,
        date: $id("bookingDate").value,
        start: $id("startTime").value,
        end: $id("endTime").value,
        purpose: $id("purpose").value
    };

    const errors = validateBooking(data);
    const errorKeys = Object.keys(errors);

    if (errorKeys.length) {
        errorKeys.forEach(key => {
            setFieldError(key, errors[key]);
        });

        $id("formNotice").textContent =
            "Periksa kembali kolom yang ditandai sebelum mengirim pengajuan.";

        $id("formNotice").style.color = "#a33";
        return;
    }

    const selectedRoom = rooms.find(room => room.id === data.roomId);

    const newBooking = {
        id: `RM-${Date.now()}`,
        ...data,
        roomName: selectedRoom
            ? selectedRoom.name
            : "Ruangan tidak diketahui",
        createdAt: new Date().toISOString()
    };

    bookings.push(newBooking);

    saveBookings();
    renderBookings($("#bookingSearch").val());

    $id("bookingSuccessRoom").textContent = newBooking.roomName;

    $id("bookingSuccessSchedule").textContent =
        `${formatDate(newBooking.date)} · ${newBooking.start}–${newBooking.end}`;

    $id("bookingSuccessId").textContent = newBooking.id;
    $id("bookingSuccess").dataset.bookingId = newBooking.id;
    $id("bookingSuccess").hidden = false;

    $id("bookingForm").reset();

    history.replaceState(null, "", "#data-peminjaman");
    showPage("data-peminjaman");
}

// Menghapus satu data peminjaman
function deleteBooking(id) {
    const before = bookings.length;

    bookings = bookings.filter(item => item.id !== id);

    if (bookings.length === before) return;

    if ($id("bookingSuccess").dataset.bookingId === id) {
        $id("bookingSuccess").hidden = true;
    }

    saveBookings();
    renderBookings($("#bookingSearch").val());

    showToast("Data peminjaman berhasil dihapus.");
}

// Berpindah halaman
function showPage(pageId) {
    const target = document.getElementById(pageId);

    if (!target || !target.classList.contains("page-view")) return;

    document.querySelectorAll(".page-view").forEach(page => {
        page.classList.remove("active-view");
    });

    target.classList.add("active-view");

    document.querySelectorAll(".nav-link").forEach(link => {
        link.classList.toggle(
            "active",
            link.getAttribute("href") === `#${pageId}`
        );
    });

    $id("currentSection").textContent =
        target.dataset.title || "Dashboard";

    $id("sidebar").classList.remove("open");

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// Mengatur navigasi halaman
function setupNavigation() {
    document.addEventListener("click", function(event) {
        const link = event.target.closest('a[href^="#"]');

        if (!link) return;

        const pageId = link.getAttribute("href").slice(1);
        const target = document.getElementById(pageId);

        if (!target || !target.classList.contains("page-view")) return;

        event.preventDefault();

        showPage(pageId);
        history.replaceState(null, "", `#${pageId}`);
    });

    const initialPage = location.hash.slice(1);

    showPage(
        initialPage &&
        document.getElementById(initialPage)?.classList.contains("page-view")
            ? initialPage
            : "beranda"
    );
}

// Mengatur semua event
function setupEvents() {
    $id("bookingForm").addEventListener(
        "submit",
        handleBookingSubmit
    );

    // Filter jadwal berdasarkan tanggal
    $id("scheduleDate").addEventListener("change", function() {
        const chosen = this.value;

        const filtered = chosen
            ? schedules.filter(item => item.date === chosen)
            : schedules;

        renderSchedules(filtered);
    });

    $id("bookingDate").min = todayISO();
    $id("scheduleDate").value = todayISO();

    // Pencarian ruangan
    $("#roomSearch").on("keyup", function() {
        const keyword = $(this).val().toLowerCase();
        const capacity = $("#capacityFilter").val();

        const filtered = rooms.filter(room => {
            const matchesText =
                `${room.name} ${room.facilities.join(" ")}`
                    .toLowerCase()
                    .includes(keyword);

            const matchesCapacity =
                capacity === "all" ||
                room.capacity >= Number(capacity);

            return matchesText && matchesCapacity;
        });

        renderRooms(filtered);
    });

    $("#capacityFilter").on("change", function() {
        $("#roomSearch").trigger("keyup");
    });

    // Pencarian data peminjaman
    $("#bookingSearch").on("keyup", function() {
        renderBookings($(this).val());
    });

    // Event focus dan blur
    $(".form-field input, .form-field select, .form-field textarea")
        .on("focus", function() {
            $(this).closest(".form-field").css("background", "#fafafa");
        })
        .on("blur", function() {
            $(this).closest(".form-field").css("background", "transparent");
        });

    // Tombol pengajuan dari kartu ruangan
    $("#roomList").on("click", ".choose-room", function() {
        $("#roomSelect").val($(this).data("room")).trigger("change");

        showPage("peminjaman");

        history.replaceState(null, "", "#peminjaman");

        $("#roomSelect").focus();
    });

    // Menghapus satu pengajuan
    $("#bookingTable").on("click", ".delete-btn", function() {
        const id = String($(this).data("id"));

        if (window.confirm("Hapus pengajuan peminjaman ini?")) {
            $(this).closest("tr").remove();
            deleteBooking(id);
        }
    });

    // Menghapus seluruh pengajuan
    $("#clearBookings").on("click", function() {
        if (!bookings.length) {
            showToast("Belum ada data yang dapat dihapus.");
            return;
        }

        if (window.confirm(
            "Hapus seluruh data peminjaman pada browser ini?"
        )) {
            bookings = [];

            $id("bookingSuccess").hidden = true;

            saveBookings();
            renderBookings();

            showToast("Seluruh data peminjaman berhasil dihapus.");
        }
    });

    // Menu mobile
    $("#mobileMenu").on("click", function() {
        $("#sidebar").toggleClass("open");
    });

    // Reset form
    $("#bookingForm").on("reset", function() {
        window.setTimeout(clearErrors, 0);
    });

    // Efek jQuery slide
    $(".schedule-toolbar h3").on("click", function() {
        $(".table-wrap").stop(true, true).slideToggle(180);
    });
}

// Menjalankan website setelah HTML selesai dimuat
document.addEventListener("DOMContentLoaded", function() {
    setupNavigation();
    setupEvents();
    renderBookings();
    loadRoomData();
});

});
