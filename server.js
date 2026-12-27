const express = require('express');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt-nodejs');
const cors = require('cors');
// copied from the knex installation page
const knex = require('knex')({
  client: 'pg',
  connection: {
    // this is the same as localhost
    host: '127.0.0.1',
    // port: 3306,
    user: 'postgres',
    password: '',
    database: 'smart-brain',
  },
});

const app = express();
app.use(bodyParser.json());
app.use(cors());

// /signin
app.post('/signin', (req, res) => {
    knex.select('email', 'hash').from('login')
        .where('email', '=', req.body.email)
        .then(data => {
            const isValid = bcrypt.compareSync(req.body.password, data[0].hash)
            if (isValid) {
                return knex.select('*').from('users')
                    .where('email', '=', req.body.email)
                    .then(user => {
                        res.json(user[0])
                    })
                    .catch(err => res.status(400).json('unable to get user'))
            } else {
                res.status(400).json('wrong credentials')
            }
        })
        .catch(err => res.status(400).json('wrong credentials'))
})
   
// /register
app.post('/register', (req, res) => {
    const {email, name, password } = req.body;
    const hash = bcrypt.hashSync(password);
        knex.transaction(trx => {
            trx.insert({
                hash: hash,
                email: email
            })
            .into('login')
            .returning('email')
            .then(loginEmail => {
                return trx('users')
                    // this returns all the other columns
                    .returning('*')
                    .insert({ 
                        email: loginEmail[0].email,
                        name: name,
                        joined: new Date()
                    })
                .then(user => {
                    res.json(user[0])
                })
            })
            .then(trx.commit)
            .catch(trx.rollback)
        })
    .catch(err => res.status(400).json('unable to register'))
})
    
// /profile/:id
app.get('/profile/:id', (req, res) => {
    const { id } = req.params;
    knex.select('*').from('users')
    // this is the same as id: id
    // because the property and value
    // for id are the same
    .where({id})
    .then(user => {
        if (user.length) {
            res.json(user[0]);
        } else {
            res.status(400).json('Not found')
        }
    })
    .catch(err => res.status(400).json('Error getting user'))
})
        
// /image
app.put('/image', (req, res) => {
    const { id } = req.body;
    knex('users').where('id', '=', id)
    .increment('entries', 1)
    .returning('entries')
    .then(entries => {
        res.json(entries[0].entries);
    })
    .catch(err => res.status(400).json('unable to get entries'))
})
        
app.listen(3000, () => {
    console.log('app is running on port 3000')
});