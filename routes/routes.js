const express = require('express');
const router = express.Router();
const controller = require('../controller/controler');

const isAuth = (req, res, next)=>{
  if(req.isAuthenticated()) return next();
  res.redirect('/log-in');
}


router.get('/sign-up', controller.signUp_get);
router.post('/sign-up', controller.signUp_post);

router.get('/log-in', controller.logIn_get);
router.post('/log-in', controller.logIn_post);

router.get('/', isAuth, controller.index_get);


module.exports = router;