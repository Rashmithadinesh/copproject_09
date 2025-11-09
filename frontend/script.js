
const form = document.getElementById('campaignForm');
const tableBody = document.querySelector('#campaignTable tbody');
const cancelEditBtn = document.getElementById('cancelEdit');
let editId = null;


function loadCampaigns() {
  fetch('/api/campaigns')
    .then(res => res.json())
    .then(data => {
      tableBody.innerHTML = '';
      data.forEach(c => {
        const row = document.createElement('tr');
        row.innerHTML = `
          <td>${c.id}</td>
          <td>${c.name}</td>
          <td>${c.start_date}</td>
          <td>${c.end_date}</td>
          <td>${c.budget}</td>
          <td>
            <button onclick="editCampaign(${c.id}, '${c.name}', '${c.start_date}', '${c.end_date}', ${c.budget})">Edit</button>
            <button onclick="deleteCampaign(${c.id})">Delete</button>
          </td>
        `;
        tableBody.appendChild(row);
      });
    });
}

form.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('name').value;
  const start_date = document.getElementById('start_date').value;
  const end_date = document.getElementById('end_date').value;
  const budget = document.getElementById('budget').value;

  if (editId) {
    
    fetch(`/api/campaigns/${editId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, start_date, end_date, budget })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      form.reset();
      editId = null;
      cancelEditBtn.style.display = 'none';
      loadCampaigns();
    });
  } else {
    // Add
    fetch('/api/campaigns', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, start_date, end_date, budget })
    })
    .then(res => res.json())
    .then(data => {
      alert(data.message);
      form.reset();
      loadCampaigns();
    });
  }
});

function editCampaign(id, name, start_date, end_date, budget) {
  editId = id;
  document.getElementById('name').value = name;
  document.getElementById('start_date').value = start_date;
  document.getElementById('end_date').value = end_date;
  document.getElementById('budget').value = budget;
  cancelEditBtn.style.display = 'inline';
}

cancelEditBtn.addEventListener('click', () => {
  form.reset();
  editId = null;
  cancelEditBtn.style.display = 'none';
});

function deleteCampaign(id) {
  if (confirm('Are you sure you want to delete this campaign?')) {
    fetch(`/api/campaigns/${id}`, { method: 'DELETE' })
      .then(res => res.json())
      .then(data => {
        alert(data.message);
        loadCampaigns();
      });
  }
}

loadCampaigns();



app.post('/api/login', (req, res) => {
  const { username, password } = req.body;

  if(username && password) {
    return res.status(200).json({
      message: `Login successful! Welcome, ${username}`,
      username: username
    });
  } else {
    return res.status(400).json({ message: 'Please provide username and password' });
  }
});
