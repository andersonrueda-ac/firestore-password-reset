const express = require('express');
const app = express();
const port = process.env.PORT || 3000;


app.use('/reset-password', express.static('dist'));


app.use((req, res) => {
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  res.redirect('/reset-password');
});


app.listen(port, () => {
  // console.log(`Servidor iniciado en el puerto ${port}`);
});