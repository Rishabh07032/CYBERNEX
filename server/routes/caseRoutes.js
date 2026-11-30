import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { body, validationResult } from 'express-validator'
import Case from '../models/Case.js'
import { protect } from '../middleware/authMiddleware.js'
const router = Router()
router.use(protect)
const validate = (req, res, next) => {
  const errors = validationResult(req)
  if (!errors.isEmpty()) return res.status(400).json({ message: errors.array()[0].msg })
  next()
}
router.get('/', async (req, res, next) => {
  try {
    const cases = await Case.find().populate('createdBy', 'name email').sort({ createdAt: -1 }).limit(300)
    res.json(cases)
  } catch (err) { next(err) }
})
router.post('/', [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters'),
  body('description').trim().isLength({ min: 10, max: 10000 }).withMessage('Description must be at least 10 characters'),
  body('category').optional().isIn(['Phishing', 'Identity Theft', 'Online Fraud', 'Cyberstalking', 'Data Breach', 'Malware', 'Other']),
  body('priority').optional().isIn(['Low', 'Medium', 'High'])
], validate, async (req, res, next) => {
  try {
    const { title, category, description, incidentDate, location, priority } = req.body
    const item = await Case.create({
      caseId: `CNX-${randomUUID().slice(0, 8).toUpperCase()}`,
      title, category, description, incidentDate: incidentDate || null, location, priority,
      createdBy: req.user._id
    })
    res.status(201).json(item)
  } catch (err) { next(err) }
})
router.put('/:id', [
  body('title').trim().isLength({ min: 3, max: 120 }).withMessage('Title must be 3–120 characters'),
  body('description').trim().isLength({ min: 10, max: 10000 }).withMessage('Description must be at least 10 characters'),
  body('category').isIn(['Phishing', 'Identity Theft', 'Online Fraud', 'Cyberstalking', 'Data Breach', 'Malware', 'Other']),
  body('priority').isIn(['Low', 'Medium', 'High'])
], validate, async (req, res, next) => {
  try {
    const item = await Case.findById(req.params.id)
    if (!item) return res.status(404).json({ message: 'Incident not found' })
    if (req.user.role !== 'admin' && String(item.createdBy) !== String(req.user._id)) return res.status(403).json({ message: 'Only the creator or an admin can edit this incident' })
    const { title, category, description, incidentDate, location, priority } = req.body
    Object.assign(item, { title, category, description, incidentDate: incidentDate || null, location, priority })
    await item.save()
    res.json(item)
  } catch (err) { next(err) }
})

router.patch('/:id/status', async (req, res, next) => {
  try {
    const allowed = ['Open', 'Under Investigation', 'Resolved', 'Closed']
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: 'Invalid case status' })
    const item = await Case.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true, runValidators: true })
    if (!item) return res.status(404).json({ message: 'Incident not found' })
    res.json(item)
  } catch (err) { next(err) }
})
router.delete('/:id', async (req, res, next) => {
  try {
    const item = await Case.findById(req.params.id)
    if (!item) return res.status(404).json({ message: 'Incident not found' })
    if (req.user.role !== 'admin' && String(item.createdBy) !== String(req.user._id)) return res.status(403).json({ message: 'Only the creator or an admin can delete this incident' })
    await item.deleteOne()
    res.json({ message: 'Incident deleted' })
  } catch (err) { next(err) }
})
export default router
