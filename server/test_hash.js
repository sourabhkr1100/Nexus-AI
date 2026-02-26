const bcrypt = require('bcryptjs');
const hash = '$2a$10$p5Rj/KPn2bUAVCWZdLgY5.Gm9Kfbt.j7QRFMxBHK/3BmOJJEXcEi';
bcrypt.compare('admin123', hash).then(res => {
    console.log('Match:', res);
});
