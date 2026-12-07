const express = require('express');
const views = require('../controllers/viewController');
const auth = require('../controllers/authController');

const router = express.Router();
router.get('/', (req, res) => res.redirect('/dashboard'));
router.get('/signup', auth.readToken, views.signupPage);
router.get('/login', auth.readToken, views.loginPage);
router.get('/dashboard', auth.readToken, views.dashboard);
router.get('/me', auth.protectPage, views.profile);
router.get('/news/new', auth.protectPage, auth.restrictTo('sme'), views.newsEditor);

module.exports = router;
