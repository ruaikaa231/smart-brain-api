const handleProfileGet = (req, res, knex) => {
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
}