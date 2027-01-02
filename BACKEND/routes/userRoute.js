import express from 'express'

import { getProfile, loginUser, registerUser, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpayPayment, submitContactRequest } from '../controllers/userController.js'
import authUser from '../middlewares/authUser.js'
import upload from '../middlewares/multer.js'
import { getPublishedArticleBySlug, listPublishedArticles } from '../controllers/articleController.js'

const Router = express.Router()

Router.post('/register', registerUser)
Router.post('/login', loginUser)

Router.get('/get-profile', authUser, getProfile)
Router.post('/update-profile', upload.single('image'), authUser, updateProfile)
Router.post('/book-appointment', authUser, bookAppointment)
Router.get('/appointments', authUser, listAppointment)
Router.post('/cancel-appointment', authUser, cancelAppointment)
Router.post('/payment-razorpay', authUser, paymentRazorpay)
Router.post('/verify-razorpay-payment', authUser, verifyRazorpayPayment)
Router.post("/contact-us", submitContactRequest);
Router.get('/articles', listPublishedArticles);
Router.get('/articles/:slug', getPublishedArticleBySlug);

export default Router