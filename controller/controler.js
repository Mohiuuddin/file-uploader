const bcrypt = require('bcryptjs');
const {body, validationResult, matchedData} = require('express-validator');
const prisma = require('../lib/prisma');
const passport = require('passport');

const validateUser = [
  body('username').trim().isEmail().withMessage('Invalid email').normalizeEmail(),
  body('password').isStrongPassword({minLength: 8, minLowercase: 1, minUppercase: 1, minNumbers: 1, minSymbols: 1}).withMessage('Password must contain at least 8 characters, including 1 uppercase letter, 1 lowercase letter, 1 number, and 1 symbol'),
  body('confirmPassword').trim().notEmpty().withMessage('Confirm password is required').custom((value, {req})=>{
    if(value !== req.body.password){
      throw new Error('Passwords do not match')
    }
    return true;
  })
];

const validateLogIn = [
  body('username').isEmail().withMessage('Invalid username or password').normalizeEmail(),
  body('password').notEmpty().withMessage('Invalid username or password').trim(),
];

const signUp_get = (req, res)=>{
  res.render('signUp',{
    errors: {},
    oldData: {}
  })
}


const signUp_post = [
  validateUser,
  async (req, res, next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      return res.render('signUp', {errors: errors.mapped(), oldData: req.body});
    }
    try{
    const {username, password} = matchedData(req);
    const hashedPassword = await bcrypt.hash(password, 10);
    await prisma.user.create({
      data: {
        username: username,
        password: hashedPassword
      }
    });
    
    res.redirect('/log-in');

    }catch(err){
      next(err);
    }
    
  }
];

const logIn_get = (req, res)=>{
  res.render('logIn', {errors: {}, oldData: {}});
}

const logIn_post = [
  validateLogIn,
  async(req, res, next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      return res.render('logIn', {errors: errors.mapped(), oldData: req.body});
    }

    next();

  },

  passport.authenticate('local', {
    successRedirect: '/',
    failureRedirect: '/log-in',
  })

];

const index_get = (req, res)=>{
  res.send('User loge in');
}



module.exports = {
  signUp_get,
  signUp_post,
  logIn_get,
  logIn_post,
  index_get

}