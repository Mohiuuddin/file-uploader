
const express = require('express');
const app = express();
const path =require('node:path');
const router = require('./routes/routes');
const session = require('express-session');
const {PrismaSessionStore} = require('@quixo3/prisma-session-store');
const passport = require('./config/passport');
const prisma = require('./lib/prisma');


app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');


app.use(express.static(path.join(__dirname, 'public')));
app.use(express.urlencoded({extended: true}));

app.use(session({
  secret: 'secret-key',
  resave: false,
  saveUninitialized: false,
  cookie: {maxAge: 1000 * 60 * 60 * 24},

  store: new PrismaSessionStore(
    prisma,
    {
      checkPeriod: 2 * 60 * 1000,
      dbRecordIdIsSessionId: true,
      dbRecordIdFunction: undefined,

    }
  )

}));


app.use(passport.initialize());
app.use(passport.session());


app.use((req, res, next)=>{
  res.locals.currentUser = req.user;
  next();
})




app.use('/', router);

app.use((err, req, res, next) => {
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.send('File too large. Max 10MB allowed.');
  }

  if (err.message.includes('Only')) {
    return res.send(err.message);
  }

  next(err);
})


app.listen(3000);

