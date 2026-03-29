// Simple JS for Gym Management System

function getUser() {
    try {
        return JSON.parse(localStorage.getItem('user')) || null;
    } catch (e) {
        console.warn('Invalid user data in localStorage', e);
        return null;
    }
}

function getToken() {
    return localStorage.getItem('token');
}

function getAuthHeaders() {
    const token = getToken();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
}

// Update Navbar based on login status
function updateNavbar() {
    const user = getUser();
    const loginLink = document.getElementById('login-link');
    const registerLink = document.getElementById('register-link');
    const membershipLink = document.getElementById('membership-link');
    const logoutLink = document.getElementById('logout-link');
    const adminSection = document.getElementById('admin-section');

    const adminLink = document.getElementById('admin-link');

    if (user) {
        if (loginLink) loginLink.style.display = 'none';
        if (registerLink) registerLink.style.display = 'none';
        if (membershipLink) membershipLink.style.display = 'block';
        if (logoutLink) logoutLink.style.display = 'block';
        if (adminSection) adminSection.style.display = user.role === 'admin' ? 'block' : 'none';
        if (adminLink) adminLink.style.display = user.role === 'admin' ? 'block' : 'none';
    } else {
        if (loginLink) loginLink.style.display = 'block';
        if (registerLink) registerLink.style.display = 'block';
        if (membershipLink) membershipLink.style.display = 'none';
        if (logoutLink) logoutLink.style.display = 'none';
        if (adminSection) adminSection.style.display = 'none';
        if (adminLink) adminLink.style.display = 'none';
    }
}


// Logout function
function logout() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    window.location.href = 'index.html';
}

// Register User
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('register-username').value;
        const email = document.getElementById('register-email').value;
        const password = document.getElementById('register-password').value;
        const adminCode = document.getElementById('admin-code')?.value || '';

        const response = await fetch('/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password, adminCode })
        });

        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', data.token);
            const role = data.user?.role || (username === 'admin' ? 'admin' : 'user');
            localStorage.setItem('user', JSON.stringify(data.user || { username, email, role }));
            alert(data.message);
            window.location.href = 'index.html';
        } else {
            alert(data.error);
        }
    });
}

// Login User
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;

        const response = await fetch('/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();
        if (response.ok) {
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
            alert(data.message);
            window.location.href = 'index.html';
        } else {
            alert(data.error);
        }
    });
}

// Load Plans
async function loadPlans() {
    const plansContainer = document.getElementById('plans-container');
    if (!plansContainer) return;

    const response = await fetch('/plans', { headers: getAuthHeaders() });
    const plans = await response.json();

    const currentUser = getUser();
    plansContainer.innerHTML = '';
    plans.forEach(plan => {
        const planCard = document.createElement('div');
        planCard.className = 'plan-card';
        const imageSrc = plan.image_url || `https://picsum.photos/seed/${plan.id}/300/180`;
        const formattedPrice = Number(plan.price).toLocaleString('en-IN', { style: 'currency', currency: 'INR' });
        planCard.innerHTML = `
            <img src="${imageSrc}" alt="${plan.name}" class="plan-image" />
            <h3>${plan.name}</h3>
            <p class="price">${formattedPrice}</p>
            <p><strong>Duration:</strong> ${plan.duration}</p>
            <p><em>${plan.description || 'No description available.'}</em></p>
            ${currentUser ? `<button onclick="joinPlan(${plan.id})">Join Now</button>` : '<p><a href="login.html">Login to join</a></p>'}
            ${currentUser && currentUser.role === 'admin' ? `<button onclick="startEditPlan(${plan.id}, ${JSON.stringify(plan.name)}, ${plan.price}, ${JSON.stringify(plan.duration)}, ${JSON.stringify(plan.description||'')}, ${JSON.stringify(plan.image_url||'')})" style="margin-top:5px;">Edit</button><button onclick="deletePlan(${plan.id})" style="background:red; margin-top:5px;">Delete</button>` : ''}
        `;
        plansContainer.appendChild(planCard);
    });

    if (currentUser && currentUser.role === 'admin') {
        document.getElementById('admin-section').style.display = 'block';
        loadAdminData();
    } else {
        document.getElementById('admin-section').style.display = 'none';
    }
}

// Admin data loaders
async function loadAdminData() {
    const user = getUser();
    if (!user || user.role !== 'admin') {
        return;
    }

    try {
        const [usersRes, membershipsRes, contactsRes] = await Promise.all([
            fetch('/admin/users', { headers: getAuthHeaders() }),
            fetch('/admin/memberships', { headers: getAuthHeaders() }),
            fetch('/admin/contacts', { headers: getAuthHeaders() })
        ]);

        if (!usersRes.ok || !membershipsRes.ok || !contactsRes.ok) {
            console.error('Admin fetch error', usersRes.status, membershipsRes.status, contactsRes.status);
            return;
        }

        const users = await usersRes.json();
        const memberships = await membershipsRes.json();
        const contacts = await contactsRes.json();

        renderAdminUsers(users);
        renderAdminMemberships(memberships);
        renderAdminContacts(contacts);
    } catch (error) {
        console.error('Error loading admin data:', error);
    }
}

function renderAdminUsers(users) {
    const usersList = document.getElementById('users-list');
    if (!usersList) return;

    if (!users.length) {
        usersList.innerHTML = '<p>No users found.</p>';
        return;
    }

    const table = document.createElement('table');
    table.className = 'admin-table';
    table.innerHTML = `
        <thead><tr><th>ID</th><th>Username</th><th>Email</th></tr></thead>
        <tbody>${users.map(u => `<tr><td>${u.id}</td><td>${u.username}</td><td>${u.email}</td></tr>`).join('')}</tbody>
    `;
    usersList.innerHTML = '';
    usersList.appendChild(table);
}

function renderAdminMemberships(memberships) {
    const membershipsList = document.getElementById('memberships-list');
    if (!membershipsList) return;

    if (!memberships.length) {
        membershipsList.innerHTML = '<p>No memberships found.</p>';
        return;
    }

    const table = document.createElement('table');
    table.className = 'admin-table';
    table.innerHTML = `
        <thead><tr><th>ID</th><th>User</th><th>Email</th><th>Plan</th><th>Price</th><th>Duration</th><th>Start</th></tr></thead>
        <tbody>${memberships.map(m => `<tr><td>${m.id}</td><td>${m.user_name}</td><td>${m.user_email}</td><td>${m.plan_name}</td><td>$${m.price}</td><td>${m.duration}</td><td>${m.start_date}</td></tr>`).join('')}</tbody>
    `;
    membershipsList.innerHTML = '';
    membershipsList.appendChild(table);
}

function renderAdminContacts(contacts) {
    const contactsList = document.getElementById('contacts-list');
    if (!contactsList) return;

    const addFormHtml = `
        <div class="admin-add-contact">
            <h4>Add Contact Submission</h4>
            <form id="admin-add-contact-form">
                <input type="text" id="admin-contact-name" placeholder="Name" required>
                <textarea id="admin-contact-message" placeholder="Message" required></textarea>
                <button type="submit">Add Contact</button>
            </form>
        </div>
        <div id="admin-contact-edit-form-container"></div>
    `;

    if (!contacts.length) {
        contactsList.innerHTML = `${addFormHtml}<p>No contacts found.</p>`;
        const form = document.getElementById('admin-add-contact-form');
        if (form) form.addEventListener('submit', handleAdminAddContact);
        return;
    }

    const table = document.createElement('table');
    table.className = 'admin-table';
    table.innerHTML = `
        <thead><tr><th>ID</th><th>Name</th><th>Message</th><th>Actions</th></tr></thead>
        <tbody>${contacts.map(c => `
            <tr>
                <td>${c.id}</td>
                <td>${escapeHtml(c.name)}</td>
                <td>${escapeHtml(c.message)}</td>
                <td>
                    <button onclick="startEditContact(${c.id}, ${JSON.stringify(c.name)}, ${JSON.stringify(c.message)})">Edit</button>
                    <button onclick="deleteContact(${c.id})" style="margin-left: 6px; background: #c0392b;">Delete</button>
                </td>
            </tr>
        `).join('')}</tbody>
    `;

    contactsList.innerHTML = addFormHtml;
    contactsList.appendChild(table);

    const form = document.getElementById('admin-add-contact-form');
    if (form) form.addEventListener('submit', handleAdminAddContact);
}

function escapeHtml(text) {
    if (typeof text !== 'string') return '';
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
}

let contactEditingId = null;

function startEditContact(id, name, message) {
    contactEditingId = id;
    const container = document.getElementById('admin-contact-edit-form-container');
    if (!container) return;

    container.innerHTML = `
        <div class="admin-edit-contact">
            <h4>Edit Contact #${id}</h4>
            <form id="admin-edit-contact-form">
                <input type="text" id="admin-edit-contact-name" value="${escapeHtml(name)}" required>
                <textarea id="admin-edit-contact-message" required>${escapeHtml(message)}</textarea>
                <button type="submit">Save</button>
                <button type="button" id="admin-cancel-edit">Cancel</button>
            </form>
        </div>
    `;

    document.getElementById('admin-edit-contact-form').addEventListener('submit', async (event) => {
        event.preventDefault();
        await updateContact(contactEditingId);
    });

    document.getElementById('admin-cancel-edit').addEventListener('click', () => {
        contactEditingId = null;
        container.innerHTML = '';
    });
}

async function handleAdminAddContact(event) {
    event.preventDefault();
    const name = document.getElementById('admin-contact-name').value;
    const message = document.getElementById('admin-contact-message').value;

    const response = await fetch('/admin/contacts', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders()),
        body: JSON.stringify({ name, message })
    });

    const data = await response.json();
    if (response.ok) {
        alert(data.message);
        document.getElementById('admin-add-contact-form').reset();
        loadAdminData();
    } else {
        alert(data.error || 'Unable to add contact');
    }
}

async function updateContact(id) {
    const name = document.getElementById('admin-edit-contact-name').value;
    const message = document.getElementById('admin-edit-contact-message').value;

    const response = await fetch(`/admin/contacts/${id}`, {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders()),
        body: JSON.stringify({ name, message })
    });

    const data = await response.json();
    if (response.ok) {
        alert(data.message);
        contactEditingId = null;
        document.getElementById('admin-contact-edit-form-container').innerHTML = '';
        loadAdminData();
    } else {
        alert(data.error || 'Unable to update contact');
    }
}

async function deleteContact(id) {
    if (!confirm('Delete this message permanently?')) return;

    const response = await fetch(`/admin/contacts/${id}`, {
        method: 'DELETE',
        headers: getAuthHeaders()
    });

    const data = await response.json();
    if (response.ok) {
        alert(data.message);
        loadAdminData();
    } else {
        alert(data.error || 'Unable to delete contact');
    }
}

// Join Plan
async function joinPlan(planId) {
    const user = getUser();
    if (!user) {
        alert('Please login first');
        return;
    }

    const response = await fetch('/joinPlan', {
        method: 'POST',
        headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders()),
        body: JSON.stringify({ user_id: user.id, plan_id: planId })
    });

    const data = await response.json();
    if (response.ok) {
        alert(data.message);
        window.location.href = 'membership.html';
    } else {
        alert(data.error);
    }
}

// Add Plan (Admin)
const addPlanForm = document.getElementById('add-plan-form');
if (addPlanForm) {
    addPlanForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('plan-name').value;
        const price = document.getElementById('plan-price').value;
        const duration = document.getElementById('plan-duration').value;

        const response = await fetch('/addPlan', {
            method: 'POST',
            headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders()),
            body: JSON.stringify({ name, price, duration })
        });

        const data = await response.json();
        if (response.ok) {
            alert(data.message);
            loadPlans();
        } else {
            alert(data.error);
        }
    });
}

// Delete Plan (Admin)
async function deletePlan(planId) {
    if (!confirm('Are you sure you want to delete this plan?')) return;

    const response = await fetch('/deletePlan', {
        method: 'DELETE',
        headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders()),
        body: JSON.stringify({ id: planId })
    });

    const data = await response.json();
    if (response.ok) {
        alert(data.message);
        loadPlans();
    } else {
        alert(data.error);
    }
}

let planEditingId = null;

function startEditPlan(id, name, price, duration, description, image_url) {
    planEditingId = id;
    const adminSection = document.getElementById('admin-section');
    if (!adminSection) return;

    let editForm = document.getElementById('edit-plan-form');
    if (!editForm) {
        const formHtml = `
            <div id="edit-plan-wrapper" class="admin-edit-plan">
                <h3>Edit Plan</h3>
                <form id="edit-plan-form">
                    <input type="text" id="edit-plan-name" placeholder="Plan Name" required>
                    <input type="number" id="edit-plan-price" placeholder="Price" required>
                    <input type="text" id="edit-plan-duration" placeholder="Duration" required>
                    <input type="text" id="edit-plan-description" placeholder="Description">
                    <input type="text" id="edit-plan-image-url" placeholder="Image URL">
                    <button type="submit">Update Plan</button>
                    <button type="button" id="cancel-edit-plan">Cancel</button>
                </form>
            </div>
        `;
        adminSection.insertAdjacentHTML('beforeend', formHtml);
        editForm = document.getElementById('edit-plan-form');
        document.getElementById('cancel-edit-plan').addEventListener('click', () => {
            planEditingId = null;
            document.getElementById('edit-plan-wrapper').remove();
        });

        editForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            await updatePlan();
        });
    }

    document.getElementById('edit-plan-name').value = name || '';
    document.getElementById('edit-plan-price').value = price;
    document.getElementById('edit-plan-duration').value = duration || '';
    document.getElementById('edit-plan-description').value = description || '';
    document.getElementById('edit-plan-image-url').value = image_url || '';
}

async function updatePlan() {
    if (!planEditingId) {
        alert('No plan selected for editing.');
        return;
    }

    const name = document.getElementById('edit-plan-name').value;
    const price = document.getElementById('edit-plan-price').value;
    const duration = document.getElementById('edit-plan-duration').value;
    const description = document.getElementById('edit-plan-description').value;
    const image_url = document.getElementById('edit-plan-image-url').value;

    const response = await fetch(`/admin/plans/${planEditingId}`, {
        method: 'PUT',
        headers: Object.assign({ 'Content-Type': 'application/json' }, getAuthHeaders()),
        body: JSON.stringify({ name, price, duration, description, image_url })
    });

    const data = await response.json();
    if (response.ok) {
        alert(data.message);
        planEditingId = null;
        const wrapper = document.getElementById('edit-plan-wrapper');
        if (wrapper) wrapper.remove();
        loadPlans();

    } else {
        alert(data.error || 'Unable to update plan');
    }
}

// Load My Membership
async function loadMyMembership() {
    const membershipDetails = document.getElementById('membership-details');
    if (!membershipDetails) return;

    const user = getUser();
    if (!user) {
        membershipDetails.innerHTML = '<p>Please <a href="login.html">login</a> to see your membership.</p>';
        return;
    }

    const response = await fetch(`/myMembership?user_id=${user.id}`, { headers: getAuthHeaders() });
    const memberships = await response.json();

    if (memberships.length === 0) {
        membershipDetails.innerHTML = '<p>You have no active memberships. <a href="plans.html">Join a plan now!</a></p>';
    } else {
        membershipDetails.innerHTML = '';
        memberships.forEach(m => {
            const div = document.createElement('div');
            div.className = 'plan-card';
            div.innerHTML = `
                <h3>${m.plan_name}</h3>
                <p>Price: $${m.price}</p>
                <p>Duration: ${m.duration}</p>
                <p>Joined on: ${m.start_date}</p>
            `;
            membershipDetails.appendChild(div);
        });
    }
}

// Contact Form
const contactForm = document.getElementById('contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const name = document.getElementById('contact-name').value;
        const message = document.getElementById('contact-message').value;

        const response = await fetch('/contact', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, message })
        });

        const data = await response.json();
        if (response.ok) {
            alert(data.message);
            contactForm.reset();
        } else {
            alert(data.error);
        }
    });
}

// Initialize
updateNavbar();
loadPlans();
loadMyMembership();
