const bcrypt = require('bcryptjs');
const {body, validationResult, matchedData} = require('express-validator');
const prisma = require('../lib/prisma');
const passport = require('passport');

const fs = require('fs');
const path = require('path');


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

const validateFolder = [
 body('foldername').trim().isLength({ min: 1 }).withMessage('Folder name cannot be empty')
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

const create_get = async(req, res, next)=>{
  try{
    const folders = await prisma.folder.findMany({
    where: {
      userId: req.user.id
    },
    orderBy: {
      createdAt: 'desc'
    }
  });
  const files = await prisma.file.findMany({
    where: {
      userId: req.user.id,
      folderId: null,
    },
    orderBy:{
      createdAt: 'desc'
    }
  });
  res.render('create', {errors: {}, oldData:{}, folders, files });
  }catch(err){
    next(err);
  }
};


const upload_post = async (req, res, next)=>{
 try{
  if(!req.file){
    return res.status(400).send('No file uploaded'); 
    
  }

  const { folderId } = req.body;

 await prisma.file.create({
  data: {
    name: req.file.originalname,
    size: req.file.size,
    url: `/images/${req.file.filename}`,
    userId: req.user.id,
    folderId: folderId || null,
  }
});

if(folderId){
  return res.redirect(`/folder/${folderId}`);
}

res.redirect('/')


 } catch(err){
  next(err);
  
 }
 

}

const create_folder = [
  validateFolder,
  async (req, res, next)=>{
    const errors = validationResult(req);
    if(!errors.isEmpty()){
      return res.render('create', {errors: errors.mapped(), oldData: req.body});
    }

    try{
      const { foldername } = req.body;
      await prisma.folder.create({
        data: {
          name: foldername,
          userId: req.user.id
        }
      })
    }catch(err){
     next(err); 
    }



    res.redirect('/');

  }
];


const folder_get = async(req, res, next)=>{
  const id = req.params.id;
  const userId = req.user.id;
  try{

    const folders = await prisma.folder.findMany({
    where: {
      userId: req.user.id
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

    const folder = await prisma.folder.findFirst({
      where: {
        id: id,
        userId: userId,
      },
      include: {
        files: true,
      },
    });

    if(!folder){
      return res.status(404).send('Folder not out');
    }

    res.render('folder', {folders, folder,  shareLink: null});

  }catch(err){
    next(err);
  }
}


const logout_get = (req, res, next)=>{
  req.logout((err)=>{
    if(err){
      next(err);
    }

    req.session.destroy((err)=>{
      if(err) return next(err);
      res.clearCookie('connect.sid');
      res.redirect('/log-in');
    });

  });

}

const delete_file_post = async(req, res, next)=>{
  const fileId = req.params.id;
  const userId = req.user.id;
  try{
    
    const file = await prisma.file.findFirst({
    where: {
      id: fileId,
      userId: userId,
    }
    });

    if(!file){
      return res.status(404).send('File not found');
    }

    if(file.url){
      const filePath = path.join(__dirname, '../public', file.url);
      fs.unlink(filePath, (err)=>{
        if(err){
          console.error('File delete error:', err);
        }
      });
    } 


    await prisma.file.delete({
    where: {
      id: fileId
    }
    });

    if(file.folderId){
      return res.redirect(`/folder/${file.folderId}`);
    }

    res.redirect('/');

  }catch(err){
    next(err);
  }
  
}


const delete_folder_post = async(req, res, next)=>{
  const folderId = req.params.id;
  const userId = req.user.id;

  try{

    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId: userId,
      }
    });

    if(!folder){
      return res.status(404).send('Folder not found');
    } 

    const files = await prisma.file.findMany({
      where:{
        folderId: folderId,
        userId: userId,
      }
    });

    for(const file of files){
      if(file.url){
        const filePath = path.join(__dirname, '../public', file.url);
        await fs.promises.unlink(filePath).catch(err =>{
          console.error('File delete error:', err);
        });
      }
    }
  
    await prisma.file.deleteMany({
      where:{
        folderId: folderId
      }
    });

    await prisma.folder.delete({
      where: {
        id: folderId
      }
    });

    res.redirect('/');

  }catch(err){
    next(err);
  }

}


const details_get = async(req, res, next)=>{

  const fileId = req.params.id;  
  const userId = req.user.id

  try{

    const folders = await prisma.folder.findMany({
    where: {
      userId: userId,
    },
    orderBy: {
      createdAt: 'desc'
    }
    });

    const file = await prisma.file.findFirst({
      where: {
        id: fileId,
        userId: userId,
      },
      include: {
        folder: true
      }
    });

    if(!file){
      return res.status(404).send('File not found');
    }

    res.render('details', {folders, file});

  }catch(err){
    next(err);
  }
 
}

const folder_share_post = async (req, res, next)=>{
  try{
    const { folderId, duration } = req.body;
    const days = parseInt(duration);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate()+ days);

    const share = await prisma.share.create({
      data: {
        folderId,
        expiresAt
      }
    });

    const link = `http://localhost:3000/share/${share.id}`;

    const folders = await prisma.folder.findMany({
    where: {
      userId: req.user.id
    },
    orderBy: {
      createdAt: 'desc'
    }
  });

    const folder = await prisma.folder.findFirst({
      where: {
        id: folderId,
        userId: req.user.id,
      },
      include: {
        files: true,
      },
    });
    
    res.render('folder', {folders, folder, shareLink: link});

  }catch(err){
    next(err);
  }
}


module.exports = {
  signUp_get,
  signUp_post,
  logIn_get,
  logIn_post,
  create_get,
  logout_get,
  upload_post,
  create_folder,
  folder_get,
  delete_file_post,
  delete_folder_post,
  details_get,
  folder_share_post,

}