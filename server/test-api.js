require('dotenv').config();
const jwt = require('jsonwebtoken');
const axios = require('axios');

const testApi = async () => {
  const ramId = '69efc1c0dec1c719d1ac1818'; // From previous check
  const token = jwt.sign({ id: ramId, role: 'delivery_staff' }, process.env.JWT_SECRET);
  
  try {
    const res = await axios.get('http://localhost:5000/api/delivery/assigned-orders', {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('Success:', res.data);
  } catch (err) {
    console.error('Error:', err.response?.status, err.response?.data);
  }
};

testApi();
