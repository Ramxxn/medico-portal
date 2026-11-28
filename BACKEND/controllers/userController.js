import validator from 'validator'
import bcrypt from 'bcrypt'
import userModel from '../models/userModel.js'
import jwt from 'jsonwebtoken'
import { v2 as cloudinary } from 'cloudinary'
import appointmentModel from '../models/appointmentModel.js'
import doctorModel from '../models/doctorModel.js'
import razorpay from 'razorpay'
import contactModel from '../models/contactModel.js'
import crypto from 'crypto'

//API TO REGISTER USER

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body
        if (!name || !password || !email) {
            return res.json({ success: false, message: 'missing Details' })
        }
        console.log("working");
        
        if (!validator.isEmail(email)) {
            return res.json({ success: false, message: 'enter valid email' })
        }

        if (password.length < 8) {
            return res.json({ success: false, message: 'enter strong password' })
        }
        const salt = await bcrypt.genSalt(10)
        const hash = await bcrypt.hash(password, salt)

        const userData = {
            name,
            email,
            password: hash
        }

        const newUser = new userModel(userData)
        const user = await newUser.save()

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET)
        res.json({ success: true, token })


    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}


const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await userModel.findOne({ email });
        if (!user) {
            return res.json({ success: false, message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.json({ success: false, message: 'Invalid credentials' });
        }

        const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);
        res.json({ success: true, token });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


//API TO GET USERS PROFILE DATA
const getProfile = async (req, res) => {
    try {

        const userId = req.userId;
        const userData = await userModel.findById(userId).select('-password')

        res.json({ success: true, userData })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}


//API TO SUBMIT CONTACTUS REQUEST
const submitContactRequest = async (req, res) => {
    try {

        const { name, email, phone, subject, message } = req.body;

        if (!name || !email || !message) {
            return res.json({
                success: false,
                message: "Please fill all required fields."
            });
        }

        await contactModel.create({
            name,
            email,
            phone,
            subject,
            message
        });

        res.json({
            success: true,
            message: "Your request has been submitted successfully."
        });

    } catch (error) {
        res.json({
            success: false,
            message: error.message
        });
    }
};


// API TO UPDATE USER PROFILE DATA
const updateProfile = async (req, res) => {
    try {
        const userId = req.userId;
        const { name, phone, address, dob, gender } = req.body;
        const imageFile = req.file

        if (!name, !phone, !address, !dob, !gender) {
            return res.json({ success: false, message: 'data Missing' })
        }

        await userModel.findByIdAndUpdate(
            userId, { name, phone, address: JSON.parse(address), dob, gender }
        );

        if (imageFile) {
            //upload image to cloudinary
            const imageUpload = await cloudinary.uploader.upload(imageFile.path, { resource_type: 'image' })
            const imageURL = imageUpload.secure_url

            await userModel.findByIdAndUpdate(userId, { image: imageURL })
        }

        res.json({ success: true, message: "profile Updated" })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};



const bookAppointment = async (req, res) => {
    try {
        const { docId, slotDate, slotTime } = req.body
        const userId = req.userId

        const docData = await doctorModel.findById(docId).select('-password')

        if (!docData.available) {
            return res.json({ success: false, message: 'slot not available' })
        }

        let slots_booked = docData.slots_booked

        //checking for slot available
        if (slots_booked[slotDate]) {
            if (slots_booked[slotDate].includes(slotTime)) {
                return res.json({ success: false, message: 'slot not available' })
            } else {
                slots_booked[slotDate].push(slotTime)
            }
        } else {
            slots_booked[slotDate] = []
            slots_booked[slotDate].push(slotTime)
        }

        const userData = await userModel.findById(userId).select('-password')

        delete docData.slots_booked

        const appointmentData = {
            userId,
            docId,
            slotDate,
            slotTime,
            userData,
            docData,
            amount: docData.fees,
            date: Date.now()
        }

        const newAppointment = new appointmentModel(appointmentData)
        await newAppointment.save()

        //save new slot data in docData
        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appointment booked' })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}


const listAppointment = async (req, res) => {
    try {
        const userId = req.userId; // ✅ get from middleware
        const appointments = await appointmentModel.find({ userId });

        res.json({ success: true, appointments });
    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
};


//API TO CANCEL APPOINTMENT
const cancelAppointment = async (req, res) => {
    try {
        const userId = req.userId; // ✅ get from middleware
        const { appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        //verify appointment user
        if (String(appointmentData.userId) !== String(userId)) {
            return res.json({ success: false, message: 'Unauthorized action' })
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, { cancelled: true })

        // REMOVING DOCTOR SLOT
        const { docId, slotDate, slotTime } = appointmentData

        const doctorData = await doctorModel.findById(docId)
        let slots_booked = doctorData.slots_booked

        slots_booked[slotDate] = slots_booked[slotDate].filter(e => e !== slotTime)

        await doctorModel.findByIdAndUpdate(docId, { slots_booked })

        res.json({ success: true, message: 'Appointment cancelled' });

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }
}



const getRazorpayInstance = () => {
    if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) return null
    return new razorpay({
        key_id: process.env.RAZORPAY_KEY_ID,
        key_secret: process.env.RAZORPAY_KEY_SECRET
    })
}

//API TO MAKE PAYMENT OF APPOINTMENT USING RAZORPAY
const paymentRazorpay = async (req, res) => {

    try {

        const { appointmentId } = req.body
        const appointmentData = await appointmentModel.findById(appointmentId)

        if (!appointmentData || appointmentData.cancelled) {
            return res.json({ success: false, message: 'Appointment cancelled or not found' })
        }
        if (String(appointmentData.userId) !== String(req.userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized action' })
        }
        if (appointmentData.payment) {
            return res.json({ success: false, message: 'Appointment is already paid' })
        }
        if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET) {
            return res.status(503).json({ success: false, message: 'Razorpay is not configured' })
        }

        // option for payment
        const options = {
            amount: Math.round(Number(appointmentData.amount) * 100),
            currency: 'INR',
            receipt: `appt_${appointmentId}`,
            notes: { appointmentId: String(appointmentId), userId: req.userId }
        }
        if (!options.amount || options.amount < 100) {
            return res.json({ success: false, message: 'Invalid appointment amount' })
        }
        // order Details
        const razorpayInstance = getRazorpayInstance()
        if (!razorpayInstance) return res.status(503).json({ success: false, message: 'Razorpay is not configured' })
        const order = await razorpayInstance.orders.create(options)
        await appointmentModel.findByIdAndUpdate(appointmentId, { razorpayOrderId: order.id })
        res.json({ success: true, order })

    } catch (error) {
        console.log(error);
        res.json({ success: false, message: error.message });
    }

}

const verifyRazorpayPayment = async (req, res) => {
    try {
        const { appointmentId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body
        if (!appointmentId || !razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({ success: false, message: 'Missing payment verification details' })
        }

        const appointment = await appointmentModel.findById(appointmentId)
        if (!appointment || appointment.cancelled) {
            return res.status(404).json({ success: false, message: 'Appointment not found' })
        }
        if (String(appointment.userId) !== String(req.userId)) {
            return res.status(403).json({ success: false, message: 'Unauthorized action' })
        }
        if (appointment.razorpayOrderId !== razorpay_order_id) {
            return res.status(400).json({ success: false, message: 'Payment order mismatch' })
        }

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(`${razorpay_order_id}|${razorpay_payment_id}`)
            .digest('hex')

        if (expectedSignature.length !== razorpay_signature.length ||
            !crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(razorpay_signature))) {
            return res.status(400).json({ success: false, message: 'Payment verification failed' })
        }

        await appointmentModel.findByIdAndUpdate(appointmentId, {
            payment: true,
            razorpayPaymentId: razorpay_payment_id
        })
        res.json({ success: true, message: 'Payment verified successfully' })
    } catch (error) {
        console.log(error)
        res.status(500).json({ success: false, message: 'Payment verification failed' })
    }
}

const razorpayWebhook = async (req, res) => {
    try {
        const signature = req.headers['x-razorpay-signature']
        const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET
        if (!signature || !webhookSecret) return res.status(400).send('Webhook not configured')

        const expectedSignature = crypto.createHmac('sha256', webhookSecret).update(req.body).digest('hex')
        if (expectedSignature.length !== signature.length ||
            !crypto.timingSafeEqual(Buffer.from(expectedSignature), Buffer.from(signature))) {
            return res.status(400).send('Invalid webhook signature')
        }

        const event = JSON.parse(req.body.toString())
        if (event.event === 'payment.captured') {
            const payment = event.payload?.payment?.entity
            const notes = payment?.notes || {}
            if (notes.appointmentId) {
                await appointmentModel.findByIdAndUpdate(notes.appointmentId, {
                    payment: true,
                    razorpayOrderId: payment.order_id || '',
                    razorpayPaymentId: payment.id || ''
                })
            }
        }
        res.json({ success: true })
    } catch (error) {
        console.error(error)
        res.status(500).send('Webhook processing failed')
    }
}



export { registerUser, loginUser, getProfile, updateProfile, bookAppointment, listAppointment, cancelAppointment, paymentRazorpay, verifyRazorpayPayment, razorpayWebhook, submitContactRequest }