const express = require('express');
const router = express.Router();
const controller = require('../controller/controler');
const multer = require('multer');

const storage = multer.diskStorage({
  destination: function(req, file, cb){
    cb(null, 'public/images');
  },
  filename: function(req, file, cb){
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  }
});

const upload = multer({ storage: storage });


const isAuth = (req, res, next)=>{
  if(req.isAuthenticated()) return next();
  res.redirect('/log-in');
}


router.get('/sign-up', controller.signUp_get);
router.post('/sign-up', controller.signUp_post);

router.get('/log-in', controller.logIn_get);
router.post('/log-in', controller.logIn_post);

router.get('/', isAuth, controller.create_get);

router.post('/upload', isAuth, upload.single('file'), controller.upload_post);

router.post('/create-folder', isAuth, controller.create_folder);
router.get('/folder/:id', isAuth, controller.folder_get);
router.post('/file/:id/delete', isAuth, controller.delete_file_post);
router.post('/folder/:id/delete', isAuth, controller.delete_folder_post);

router.get('/file/:id/details', isAuth, controller.details_get);

router.get('/logout', isAuth, controller.logout_get);




module.exports = router;