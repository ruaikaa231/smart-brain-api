const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt-nodejs');
const cors = require('cors');
// copied from the knex installation page
const knex = require('knex')({
  client: 'pg',
  connection: {
    // this is the same as localhost
    host: 'https://smart-brain-api-pd6o.onrender.com',
    // port: 3306,
    user: 'postgres',
    password: '',
    database: 'smart-brain',
  },
});

const register = require('./controllers/register');
const signin = require('./controllers/signin');
const profile = require('./controllers/profile');
const image = require('./controllers/image');

const app = express();
app.use(bodyParser.json());
app.use(cors());

app.post('/signin', (req, res) => { signin.handleSignin(req, res, knex, bcrypt)} )
app.post('/register', (req, res) => { register.handleRegister(req, res, knex, bcrypt)} )  
app.get('/profile/:id', (req, res) => { profile.handleProfileGet(req, res, knex)} )       
app.put('/image', (req, res) => { image.handleImage(req, res, knex)})
     
app.listen(3000, () => {
    console.log('app is running on port 3000')
});