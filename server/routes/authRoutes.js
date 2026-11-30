import { Router } from 'express'
import { body, validationResult } from 'express-validator'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import User from '../models/User.js'
const router = Router()
const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}
const makeToken = user => jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '12h' })
const publicUser = user => ({ id: user._id, name: user.name, email: user.email, role: user.role })

router.post('/register', [
  body('name').trim().isLength({ min: 2, max: 80 }).withMessage('Name must be 2–80 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email'),
  body('password').isLength({ min: 8, max: 72 }).withMessage('Password must be at least 8 characters')
], validate, async (req, res, next) => {
  try {
    const { name, email, password } = req.body
    if (await User.findOne({ email })) return res.status(409).json({ message: 'An account with this email already exists' })
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 12) })
    res.status(201).json({ message: 'Account created', token: makeToken(user), user: publicUser(user) })
  } catch (err) { next(err) }
})
router.post('/login', [
  body('email').isEmail().normalizeEmail().withMessage('Enter a valid email'),
  body('password').notEmpty().withMessage('Password is required')
], validate, async (req, res, next) => {
  try {
    const user = await User.findOne({ email: req.body.email }).select('+password')
    if (!user || !(await bcrypt.compare(req.body.password, user.password))) return res.status(401).json({ message: 'Invalid email or password' })
    res.json({ message: 'Login successful', token: makeToken(user), user: publicUser(user) })
  } catch (err) { next(err) }
})
router.get('/me', async (req, res, next) => {
  try {
    const header = req.headers.authorization || ''
    const token = header.startsWith('Bearer ') ? header.slice(7) : null
    if (!token) return res.status(401).json({ message: 'Authentication required' })
    const payload = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(payload.id)
    if (!user) return res.status(401).json({ message: 'Account not found' })
    res.json({ user: publicUser(user) })
  } catch (err) { next(err) }
})
export default router
